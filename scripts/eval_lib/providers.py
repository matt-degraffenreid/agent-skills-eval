# Copyright 2026 agent-skills-eval contributors
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#     http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.
"""Pluggable provider adapters: replay, codex, command, and openai-compat."""

from __future__ import annotations

import dataclasses
import json
import os
import pathlib
import shlex
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from typing import Any

from eval_lib import parse_json_strict, write_json
from eval_lib.isolation import TrialEnvironment, _copy_fixture_safely

sys.dont_write_bytecode = True


@dataclasses.dataclass(frozen=True)
class RunResult:
    """Normalized execution summary returned by a provider adapter."""

    duration_ms: float
    input_tokens: int
    output_tokens: int
    total_tokens: int
    exit_code: int
    model: str


def _extract_usage(events: list[dict[str, Any]]) -> tuple[int, int, int]:
    """Sums token usage across normalized JSONL trace events."""
    inp = 0
    out = 0
    total = 0
    for ev in events:
        if ev.get('type') == 'usage':
            e_in = int(ev.get('input_tokens', 0))
            e_out = int(ev.get('output_tokens', 0))
            e_tot = int(ev.get('total_tokens', e_in + e_out))
            inp += e_in
            out += e_out
            total += e_tot
    return inp, out, total


def _write_trace(
    trace_path: pathlib.Path,
    events: list[dict[str, Any]],
) -> None:
    """Writes normalized JSONL events to disk."""
    trace_path.parent.mkdir(parents=True, exist_ok=True)
    lines = [json.dumps(ev, allow_nan=False) for ev in events]
    trace_path.write_text('\n'.join(lines) + ('\n' if lines else ''), encoding='utf-8')


def load_trace(trace_path: pathlib.Path) -> list[dict[str, Any]]:
    """Reads a normalized JSONL trace file."""
    if not trace_path.is_file():
        return []
    events: list[dict[str, Any]] = []
    for raw in trace_path.read_text(encoding='utf-8').splitlines():
        line = raw.strip()
        if not line:
            continue
        events.append(parse_json_strict(line))
    return events


def _materialize_replay_outputs(
    events: list[dict[str, Any]],
    outputs_dir: pathlib.Path,
) -> None:
    """Writes safe inline replay `file_write` payloads into `outputs_dir`."""
    root = outputs_dir.resolve()
    for ev in events:
        if ev.get('type') != 'file_write' or 'content' not in ev:
            continue
        rel = str(ev.get('path', ''))
        if not rel or pathlib.Path(rel).is_absolute():
            continue
        dest = (root / rel).resolve()
        if not dest.is_relative_to(root):
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(str(ev['content']), encoding='utf-8')


def run_replay(
    skill_dir: pathlib.Path,
    eval_id: str,
    trial_env: TrialEnvironment,
    model: str = 'replay-fixture',
) -> RunResult:
    """Plays back offline `evals/replay/<eval_id>.<arm>.jsonl` fixtures."""
    replay_dir = skill_dir / 'evals' / 'replay'
    candidates = (
        replay_dir / f'{eval_id}.{trial_env.arm}.jsonl',
        replay_dir / f'{eval_id}.jsonl',
    )
    fixture_trace = next((p for p in candidates if p.is_file()), None)
    events = load_trace(fixture_trace) if fixture_trace else []
    _write_trace(trial_env.trace_path, events)

    fixture_out = replay_dir / f'{eval_id}.{trial_env.arm}.outputs'
    if fixture_out.is_dir():
        _copy_fixture_safely(fixture_out, trial_env.outputs_dir, skill_dir)
    _materialize_replay_outputs(events, trial_env.outputs_dir)

    inp, out, total = _extract_usage(events)
    timestamps = [
        float(ev['ts_ms']) for ev in events if isinstance(ev.get('ts_ms'), (int, float))
    ]
    duration_ms = (
        max(timestamps) - min(timestamps) if len(timestamps) >= 2 else 1.0
    )
    result = RunResult(
        duration_ms=duration_ms,
        input_tokens=inp,
        output_tokens=out,
        total_tokens=total,
        exit_code=0,
        model=model,
    )
    write_json(trial_env.timing_path, dataclasses.asdict(result))
    return result


def _normalize_codex_stream(raw_stdout: str) -> list[dict[str, Any]]:
    """Translates Codex CLI JSONL events into the normalized trace schema."""
    events: list[dict[str, Any]] = []
    for raw in raw_stdout.splitlines():
        line = raw.strip()
        if not line:
            continue
        try:
            obj = parse_json_strict(line)
        except ValueError:
            continue
        if not isinstance(obj, dict):
            continue
        ev_type = str(obj.get('type', ''))
        if ev_type in (
            'skill_loaded',
            'command_execution',
            'tool_call',
            'file_write',
            'assistant_message',
            'usage',
        ):
            events.append(obj)
        elif ev_type == 'item.completed' and isinstance(obj.get('item'), dict):
            item = obj['item']
            itype = item.get('type')
            if itype == 'command_execution':
                events.append({
                    'type': 'command_execution',
                    'command': str(item.get('command', '')),
                    'exit_code': int(item.get('exit_code', 0)),
                    'stdout': str(item.get('aggregated_output', '')),
                    'stderr': '',
                })
            elif itype == 'agent_message':
                events.append({
                    'type': 'assistant_message',
                    'content': str(item.get('text', '')),
                })
        elif ev_type == 'turn.completed' and isinstance(obj.get('usage'), dict):
            usage = obj['usage']
            events.append({
                'type': 'usage',
                'input_tokens': int(usage.get('input_tokens', 0)),
                'output_tokens': int(usage.get('output_tokens', 0)),
                'total_tokens': int(
                    usage.get('total_tokens', 0)
                    or int(usage.get('input_tokens', 0))
                    + int(usage.get('output_tokens', 0))
                ),
            })
    return events


def run_codex(
    prompt: str,
    trial_env: TrialEnvironment,
    model: str = '',
    output_schema: pathlib.Path | None = None,
    timeout_s: int = 300,
) -> RunResult:
    """Executes the OpenAI Codex CLI (`codex exec --json`) in the isolated env."""
    cmd = ['codex', 'exec', '--json', '--skip-git-repo-check']
    if model:
        cmd.extend(['--model', model])
    if output_schema is not None:
        cmd.extend(['--output-schema', str(output_schema)])
    cmd.append(prompt)
    started = time.monotonic()
    proc = subprocess.run(
        cmd,
        cwd=str(trial_env.workdir),
        env=trial_env.env,
        capture_output=True,
        text=True,
        timeout=timeout_s,
        check=False,
    )
    elapsed_ms = (time.monotonic() - started) * 1000.0
    events = _normalize_codex_stream(proc.stdout)
    _write_trace(trial_env.trace_path, events)
    inp, out, total = _extract_usage(events)
    result = RunResult(
        duration_ms=round(elapsed_ms, 2),
        input_tokens=inp,
        output_tokens=out,
        total_tokens=total,
        exit_code=proc.returncode,
        model=model or 'codex-default',
    )
    write_json(trial_env.timing_path, dataclasses.asdict(result))
    return result


def run_command(
    command_template: str,
    prompt: str,
    trial_env: TrialEnvironment,
    model: str = 'custom-command',
    timeout_s: int = 300,
) -> RunResult:
    """Runs an external CLI command (list-argv, no shell) capturing JSONL trace."""
    argv = shlex.split(command_template)
    env = dict(trial_env.env)
    env['EVAL_PROMPT'] = prompt
    env['EVAL_ARM'] = trial_env.arm
    env['EVAL_WORKDIR'] = str(trial_env.workdir)
    env['EVAL_OUTPUTS_DIR'] = str(trial_env.outputs_dir)
    env['EVAL_SKILLS_DIR'] = str(trial_env.skills_dir)
    env['EVAL_TRACE_PATH'] = str(trial_env.trace_path)
    started = time.monotonic()
    proc = subprocess.run(
        argv,
        cwd=str(trial_env.workdir),
        env=env,
        capture_output=True,
        text=True,
        timeout=timeout_s,
        check=False,
    )
    elapsed_ms = (time.monotonic() - started) * 1000.0
    if not trial_env.trace_path.is_file():
        events = _normalize_codex_stream(proc.stdout)
        _write_trace(trial_env.trace_path, events)
    else:
        events = load_trace(trial_env.trace_path)
    inp, out, total = _extract_usage(events)
    result = RunResult(
        duration_ms=round(elapsed_ms, 2),
        input_tokens=inp,
        output_tokens=out,
        total_tokens=total,
        exit_code=proc.returncode,
        model=model,
    )
    write_json(trial_env.timing_path, dataclasses.asdict(result))
    return result


def call_openai_compat(
    system_prompt: str,
    user_prompt: str,
    model: str,
    base_url: str | None = None,
    api_key_env: str = 'EVAL_API_KEY',
    timeout_s: int = 120,
) -> tuple[str, dict[str, int]]:
    """Calls an OpenAI-compatible chat-completions endpoint using stdlib only."""
    endpoint = (
        base_url
        or os.environ.get('EVAL_API_BASE_URL')
        or 'https://api.openai.com/v1/chat/completions'
    )
    parsed = urllib.parse.urlparse(endpoint)
    is_https = parsed.scheme == 'https' and bool(parsed.hostname)
    is_loopback = parsed.scheme == 'http' and parsed.hostname in (
        '127.0.0.1',
        'localhost',
        '::1',
    )
    if not (is_https or is_loopback):
        raise ValueError(f'Refusing non-HTTPS remote endpoint: {endpoint}')
    token = os.environ.get(api_key_env)
    if not token:
        raise RuntimeError(f'Missing required credential env var: {api_key_env}')
    body = json.dumps({
        'model': model,
        'temperature': 0,
        'messages': [
            {'role': 'system', 'content': system_prompt},
            {'role': 'user', 'content': user_prompt},
        ],
    }).encode('utf-8')
    req = urllib.request.Request(
        endpoint,
        data=body,
        headers={
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {token}',
        },
        method='POST',
    )
    with urllib.request.urlopen(req, timeout=timeout_s) as resp:  # noqa: S310
        data = parse_json_strict(resp.read().decode('utf-8'))
    content = str(data['choices'][0]['message']['content'])
    usage = data.get('usage', {})
    p_tok = int(usage.get('prompt_tokens', 0))
    c_tok = int(usage.get('completion_tokens', 0))
    t_tok = int(usage.get('total_tokens', 0)) or (p_tok + c_tok)
    return content, {
        'input_tokens': p_tok,
        'output_tokens': c_tok,
        'total_tokens': t_tok,
    }


def run_provider(
    provider: str,
    skill_dir: pathlib.Path,
    eval_id: str,
    prompt: str,
    trial_env: TrialEnvironment,
    model: str = '',
    command_template: str = '',
) -> RunResult:
    """Dispatches a single trial execution to the requested provider."""
    if provider == 'replay':
        return run_replay(skill_dir, eval_id, trial_env, model or 'replay-fixture')
    if provider == 'codex':
        return run_codex(prompt, trial_env, model=model)
    if provider == 'command':
        if not command_template:
            raise ValueError('--command-template is required for provider=command')
        return run_command(command_template, prompt, trial_env, model=model or 'command')
    if provider == 'openai-compat':
        if not model:
            raise ValueError('--model is required for provider=openai-compat')
        system = 'You are an AI coding assistant.'
        if trial_env.arm == 'with_skill':
            skill_text = (skill_dir / 'SKILL.md').read_text(encoding='utf-8')
            system = f'{system}\n\nFollow this skill:\n\n{skill_text}'
        started = time.monotonic()
        content, usage = call_openai_compat(system, prompt, model=model)
        elapsed_ms = (time.monotonic() - started) * 1000.0
        events = [
            {'type': 'assistant_message', 'content': content},
            {'type': 'usage', **usage},
        ]
        if trial_env.arm == 'with_skill':
            events.insert(0, {'type': 'skill_loaded', 'skill': skill_dir.name})
        _write_trace(trial_env.trace_path, events)
        (trial_env.outputs_dir / 'response.md').write_text(
            content, encoding='utf-8'
        )
        result = RunResult(
            duration_ms=round(elapsed_ms, 2),
            input_tokens=usage['input_tokens'],
            output_tokens=usage['output_tokens'],
            total_tokens=usage['total_tokens'],
            exit_code=0,
            model=model,
        )
        write_json(trial_env.timing_path, dataclasses.asdict(result))
        return result
    raise ValueError(f'Unknown provider: {provider!r}')
