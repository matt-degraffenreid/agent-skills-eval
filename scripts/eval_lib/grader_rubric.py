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
"""Layer B qualitative rubric judge and verbatim evidence verifier."""

from __future__ import annotations

import json
import pathlib
import sys
from typing import Any

from eval_lib import load_json_strict, parse_json_strict
from eval_lib.providers import call_openai_compat
from eval_lib.schema_check import load_schema, validate_instance

sys.dont_write_bytecode = True


def _normalize_ws(text: str) -> str:
    """Collapses whitespace for resilient verbatim substring checks."""
    return ' '.join(text.split())


def verify_rubric_evidence(
    rubric_output: dict[str, Any],
    trial_dir: pathlib.Path,
) -> dict[str, Any]:
    """Confirms every cited quote appears in its claimed trial artifact."""
    trial_resolved = trial_dir.resolve()
    missing: list[str] = []
    cache: dict[str, str] = {}

    for check in rubric_output.get('checks', []):
        cid = str(check.get('check_id', '?'))
        for item in check.get('evidence', []):
            source = str(item.get('source', ''))
            quote = str(item.get('quote', ''))
            norm_quote = _normalize_ws(quote)
            if not source or not norm_quote:
                missing.append(f'{cid}: empty source or quote')
                continue
            src_path = (trial_resolved / source).resolve()
            if not src_path.is_relative_to(trial_resolved) or not src_path.is_file():
                missing.append(f'{cid}: source not found ({source})')
                continue
            if source not in cache:
                cache[source] = _normalize_ws(
                    src_path.read_text(encoding='utf-8', errors='replace')
                )
            if norm_quote not in cache[source]:
                missing.append(
                    f'{cid}: quote not found in {source}: {quote[:80]!r}'
                )

    return {'verified': not missing, 'missing_quotes': missing}


def build_rubric_prompt(
    eval_case: dict[str, Any],
    trial_dir: pathlib.Path,
    schema: dict[str, Any],
) -> tuple[str, str]:
    """Builds `(system_prompt, user_prompt)` for the rubric judge."""
    trace_path = trial_dir / 'trace.jsonl'
    trace_text = (
        trace_path.read_text(encoding='utf-8', errors='replace')
        if trace_path.is_file()
        else ''
    )
    output_snippets: list[str] = []
    for base in (trial_dir / 'outputs', trial_dir / 'workdir' / 'outputs'):
        if base.is_dir():
            for entry in sorted(base.rglob('*')):
                if entry.is_file() and not entry.is_symlink():
                    rel = entry.relative_to(trial_dir).as_posix()
                    body = entry.read_text(encoding='utf-8', errors='replace')[:8000]
                    output_snippets.append(f'### {rel}\n```\n{body}\n```')

    system = (
        'You are a strict evaluation judge. Return ONLY valid JSON matching the '
        'provided JSON Schema. Every check MUST cite at least one exact '
        'verbatim quote copied directly from trace.jsonl or an outputs/ file.'
    )
    criteria_json = json.dumps(eval_case.get('rubric_criteria', []), indent=2)
    schema_json = json.dumps(schema, indent=2)
    user = (
        f'## Task Prompt\n{eval_case["prompt"]}\n\n'
        f'## Rubric Criteria\n```json\n{criteria_json}\n```\n\n'
        f'## trace.jsonl\n```jsonl\n{trace_text[:16000]}\n```\n\n'
        f'## Outputs\n{"".join(output_snippets)}\n\n'
        f'## Required Output JSON Schema\n```json\n{schema_json}\n```\n'
    )
    return system, user


def grade_trial_rubric(
    skill_dir: pathlib.Path,
    eval_case: dict[str, Any],
    trial_dir: pathlib.Path,
    judge_provider: str = 'none',
    judge_model: str = '',
    fixture_rubric_path: pathlib.Path | None = None,
    schema_root: pathlib.Path | None = None,
) -> tuple[dict[str, Any] | None, dict[str, Any] | None, list[str]]:
    """Evaluates Layer B rubric via judge fixture or live endpoint.

    Returns:
        `(rubric_output, evidence_verification, schema_errors)`
    """
    if not eval_case.get('rubric_criteria'):
        return None, None, []

    override = skill_dir / 'evals' / 'rubric.schema.json'
    schema = (
        load_json_strict(override)
        if override.is_file()
        else load_schema('rubric.schema.json', schema_root=schema_root)
    )

    raw_output: dict[str, Any] | None = None
    if fixture_rubric_path is not None and fixture_rubric_path.is_file():
        raw_output = load_json_strict(fixture_rubric_path)
    elif judge_provider == 'none':
        return None, None, []
    elif judge_provider == 'openai-compat':
        if not judge_model:
            return None, None, ['judge_model is required for openai-compat']
        system, user = build_rubric_prompt(eval_case, trial_dir, schema)
        content, _ = call_openai_compat(system, user, model=judge_model)
        try:
            raw_output = parse_json_strict(content)
        except ValueError as err:
            return (
                None,
                {'verified': False, 'missing_quotes': []},
                [f'Invalid judge JSON: {err}'],
            )
    else:
        return None, None, [f'Unsupported judge_provider: {judge_provider!r}']

    schema_errors = validate_instance(raw_output, schema)
    if schema_errors:
        return raw_output, {'verified': False, 'missing_quotes': []}, schema_errors

    ev_check = verify_rubric_evidence(raw_output, trial_dir)
    return raw_output, ev_check, []
