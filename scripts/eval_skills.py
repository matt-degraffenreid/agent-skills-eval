#!/usr/bin/env python3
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
"""Unified CLI for validating, running, grading, benchmarking, and tuning skills.

Typical usage:

    python3 -B scripts/eval_skills.py validate --repo examples --strict
    python3 -B scripts/eval_skills.py run --repo examples \
        --skill atomic-conventional-commits --provider replay --trials 1
    python3 -B scripts/eval_skills.py score --repo /path/to/skills-repo --all --json
"""

from __future__ import annotations

import sys

sys.dont_write_bytecode = True

import argparse
import collections
from collections.abc import Sequence
import json
import pathlib
from typing import Any

_SCRIPTS_DIR = pathlib.Path(__file__).resolve().parent
if str(_SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(_SCRIPTS_DIR))

from eval_lib import (  # noqa: E402
    DEFAULT_WORKSPACE_DIR,
    discover_skills,
    load_json_strict,
    parse_json_strict,
    resolve_skill,
    write_json,
)
from eval_lib.benchmark import aggregate_iteration  # noqa: E402
from eval_lib.blind_compare import (  # noqa: E402
    compare_blind,
    load_blind_judge_prompt,
)
from eval_lib.grader_deterministic import (  # noqa: E402
    grade_trial_deterministic,
    load_leak_rules,
)
from eval_lib.grader_rubric import grade_trial_rubric  # noqa: E402
from eval_lib.isolation import prepare_trial_env  # noqa: E402
from eval_lib.maturity import run_security_checks, score_skill  # noqa: E402
from eval_lib.providers import (  # noqa: E402
    call_openai_compat,
    load_trace,
    run_provider,
)
from eval_lib.schema_check import load_schema, validate_eval_suite  # noqa: E402
from eval_lib.tuner import run_tuning_loop  # noqa: E402


def _emit(payload: Any, as_json: bool, text: str) -> None:
    """Writes JSON or plain text output to stdout."""
    if as_json:
        sys.stdout.write(json.dumps(payload, indent=2) + '\n')
    else:
        sys.stdout.write(text.rstrip('\n') + '\n')


def _select_skills(
    root: pathlib.Path,
    skill_arg: str | None,
    require_evals: bool = False,
) -> list[tuple[str, pathlib.Path]]:
    """Resolves a single skill or all discovered skills."""
    if skill_arg:
        resolved = resolve_skill(root, skill_arg)
        if resolved is None:
            raise SystemExit(f'Unknown skill: {skill_arg}')
        return [resolved]
    items = discover_skills(root)
    if require_evals:
        return [
            (d, p) for d, p in items if (p / 'evals' / 'evals.json').is_file()
        ]
    return items


def _cmd_validate(args: argparse.Namespace, root: pathlib.Path) -> int:
    """Validates `evals/evals.json` contracts for selected or all opted-in skills."""
    targets = _select_skills(root, args.skill, require_evals=not args.skill)
    report: list[dict[str, Any]] = []
    failed = False
    sec_script = (
        pathlib.Path(args.security_script).resolve()
        if args.security_script
        else None
    )
    for domain, sdir in targets:
        errors, warnings = validate_eval_suite(domain, sdir)
        if args.security:
            sec_ok, sec_reasons = run_security_checks(
                root, sdir, security_script=sec_script
            )
            if not sec_ok:
                errors.extend(sec_reasons)
        ok = not errors and (not warnings or not args.strict)
        if not ok:
            failed = True
        report.append({
            'domain': domain,
            'skill': sdir.name,
            'passed': ok,
            'errors': errors,
            'warnings': warnings,
        })
    lines = [f'Validated {len(report)} skill eval suite(s).']
    for item in report:
        tag = 'PASS' if item['passed'] else 'FAIL'
        lines.append(f'  [{tag}] {item["domain"]}/{item["skill"]}')
        for err in item['errors']:
            lines.append(f'    ERROR: {err}')
        for warn in item['warnings']:
            lines.append(f'    WARN:  {warn}')
    _emit({'passed': not failed, 'results': report}, args.as_json, '\n'.join(lines))
    return 1 if failed else 0


def _provider_env_keys(provider: str) -> tuple[str, ...]:
    """Returns minimal credential env vars required by a subprocess provider."""
    if provider == 'codex':
        return ('OPENAI_API_KEY', 'OPENAI_BASE_URL', 'CODEX_API_KEY')
    if provider == 'command':
        return (
            'OPENAI_API_KEY',
            'OPENAI_BASE_URL',
            'EVAL_API_KEY',
            'EVAL_API_BASE_URL',
        )
    return ()


def _run_and_grade_iteration(
    root: pathlib.Path,
    domain: str,
    skill_dir: pathlib.Path,
    suite: dict[str, Any],
    iteration_dir: pathlib.Path,
    iteration: int,
    provider: str,
    model: str,
    trials: int,
    split: str,
    command_template: str,
    judge_provider: str,
    judge_model: str,
    seed: int,
) -> dict[str, Any]:
    """Executes both arms, grades every trial, and builds benchmark.json."""
    iteration_dir.mkdir(parents=True, exist_ok=True)
    leak_rules = load_leak_rules(root)
    cases = [
        c
        for c in suite['evals']
        if split == 'all' or c.get('split') == split
    ]

    extra_env = _provider_env_keys(provider)
    for case in cases:
        eid = str(case['id'])
        fixture_rel = case.get('fixture')
        fixture_dir = (
            skill_dir / 'evals' / 'fixtures' / fixture_rel
            if fixture_rel
            else None
        )
        for trial in range(1, trials + 1):
            for arm in ('without_skill', 'with_skill'):
                tenv = prepare_trial_env(
                    iteration_dir=iteration_dir,
                    eval_id=eid,
                    trial=trial,
                    arm=arm,
                    skill_dir=skill_dir,
                    fixture_dir=fixture_dir,
                    extra_env_keys=extra_env,
                )
                run_provider(
                    provider=provider,
                    skill_dir=skill_dir,
                    eval_id=eid,
                    prompt=str(case['prompt']),
                    trial_env=tenv,
                    model=model,
                    command_template=command_template,
                )
                grading = grade_trial_deterministic(
                    case, trial, arm, tenv.trial_dir, leak_rules
                )
                rubric_fixture = (
                    skill_dir / 'evals' / 'replay' / f'{eid}.{arm}.rubric.json'
                )
                rubric, ev_check, r_errs = grade_trial_rubric(
                    skill_dir=skill_dir,
                    eval_case=case,
                    trial_dir=tenv.trial_dir,
                    judge_provider=judge_provider,
                    judge_model=judge_model,
                    fixture_rubric_path=(
                        rubric_fixture if provider == 'replay' else None
                    ),
                )
                if rubric is not None:
                    grading['rubric'] = rubric
                if ev_check is not None:
                    grading['evidence_verification'] = ev_check
                if r_errs:
                    grading['passed'] = False
                    grading['assertion_results'].append({
                        'id': 'rubric_schema',
                        'type': 'rubric_schema',
                        'passed': False,
                        'detail': '; '.join(r_errs),
                    })
                elif rubric is not None:
                    if rubric.get('verdict') != 'pass' or (
                        ev_check and not ev_check.get('verified')
                    ):
                        grading['passed'] = False
                write_json(tenv.grading_path, grading)

    # Trigger evaluation.
    trig_records: list[dict[str, Any]] = []
    if provider == 'replay':
        trig_fixture = skill_dir / 'evals' / 'replay' / 'triggers.json'
        if trig_fixture.is_file():
            trig_records = load_json_strict(trig_fixture)
    elif provider in ('codex', 'command'):
        for trig in suite.get('triggers', []):
            tenv = prepare_trial_env(
                iteration_dir=iteration_dir / '_triggers',
                eval_id=str(trig['id']),
                trial=1,
                arm='with_skill',
                skill_dir=skill_dir,
                extra_env_keys=extra_env,
            )
            run_provider(
                provider=provider,
                skill_dir=skill_dir,
                eval_id=str(trig['id']),
                prompt=str(trig['prompt']),
                trial_env=tenv,
                model=model,
                command_template=command_template,
            )
            events = load_trace(tenv.trace_path)
            triggered = any(
                ev.get('type') == 'skill_loaded'
                and ev.get('skill') == skill_dir.name
                for ev in events
            )
            trig_records.append({
                'id': trig['id'],
                'quadrant': trig['quadrant'],
                'should_trigger': trig['should_trigger'],
                'triggered': triggered,
            })
    write_json(iteration_dir / 'trigger-results.json', trig_records)

    return aggregate_iteration(
        skill_dir=skill_dir,
        domain=domain,
        suite=suite,
        iteration_dir=iteration_dir,
        iteration=iteration,
        provider=provider,
        model=model or provider,
        trials=trials,
        seed=seed,
    )


def _cmd_run(args: argparse.Namespace, root: pathlib.Path) -> int:
    """Runs side-by-side evals for a skill and writes benchmark artifacts."""
    if args.trials < 1:
        raise SystemExit('--trials must be >= 1')
    if args.iteration < 0:
        raise SystemExit('--iteration must be >= 0')
    resolved = resolve_skill(root, args.skill)
    if resolved is None:
        raise SystemExit(f'Unknown skill: {args.skill}')
    domain, sdir = resolved
    errors, _ = validate_eval_suite(domain, sdir)
    if errors:
        raise SystemExit(f'Invalid eval suite for {args.skill}: {errors}')
    suite = load_json_strict(sdir / 'evals' / 'evals.json')
    ws_root = pathlib.Path(args.workspace_root)
    iter_dir = (
        ws_root
        / domain
        / f'{sdir.name}-workspace'
        / f'iteration-{args.iteration}'
    )
    report = _run_and_grade_iteration(
        root=root,
        domain=domain,
        skill_dir=sdir,
        suite=suite,
        iteration_dir=iter_dir,
        iteration=args.iteration,
        provider=args.provider,
        model=args.model,
        trials=args.trials,
        split=args.split,
        command_template=args.command_template,
        judge_provider=args.judge_provider,
        judge_model=args.judge_model,
        seed=args.seed,
    )
    m = report['metrics']
    summary = (
        f'[{report["decision"]["status"].upper()}] {domain}/{sdir.name} '
        f'with={m["with_pass_rate"]:.2%} without={m["without_pass_rate"]:.2%} '
        f'delta={m["delta_pass_rate"]:+.2%} tokens={m["token_ratio"]}x '
        f'f1={report["triggers"]["f1"]} fpr={report["triggers"]["fpr"]}\n'
        f'Report: {iter_dir / "report.html"}'
    )
    _emit(report, args.as_json, summary)
    return 1 if report['decision']['status'] == 'reject' else 0


def _cmd_grade(args: argparse.Namespace, root: pathlib.Path) -> int:
    """Re-grades an existing iteration directory."""
    resolved = resolve_skill(root, args.skill)
    if resolved is None:
        raise SystemExit(f'Unknown skill: {args.skill}')
    _, sdir = resolved
    suite = load_json_strict(sdir / 'evals' / 'evals.json')
    cases = {str(c['id']): c for c in suite['evals']}
    iter_dir = pathlib.Path(args.iteration_dir)
    leak_rules = load_leak_rules(root)
    graded = 0
    for eval_dir in sorted(iter_dir.glob('eval-*')):
        eid = eval_dir.name.removeprefix('eval-')
        case = cases.get(eid)
        if not case:
            continue
        for trial_dir in sorted(eval_dir.glob('trial-*')):
            try:
                trial_num = int(trial_dir.name.removeprefix('trial-'))
            except ValueError:
                continue
            for arm in ('without_skill', 'with_skill'):
                arm_dir = trial_dir / arm
                if not arm_dir.is_dir():
                    continue
                res = grade_trial_deterministic(
                    case, trial_num, arm, arm_dir, leak_rules
                )
                write_json(arm_dir / 'grading.json', res)
                graded += 1
    _emit({'graded_trials': graded}, args.as_json, f'Graded {graded} trial(s).')
    return 0


def _cmd_benchmark(args: argparse.Namespace, root: pathlib.Path) -> int:
    """Aggregates an already-graded iteration directory into benchmark.json."""
    if args.trials < 1:
        raise SystemExit('--trials must be >= 1')
    if args.iteration < 0:
        raise SystemExit('--iteration must be >= 0')
    resolved = resolve_skill(root, args.skill)
    if resolved is None:
        raise SystemExit(f'Unknown skill: {args.skill}')
    domain, sdir = resolved
    suite = load_json_strict(sdir / 'evals' / 'evals.json')
    report = aggregate_iteration(
        skill_dir=sdir,
        domain=domain,
        suite=suite,
        iteration_dir=pathlib.Path(args.iteration_dir),
        iteration=args.iteration,
        provider=args.provider,
        model=args.model,
        trials=args.trials,
        seed=args.seed,
    )
    _emit(
        report,
        args.as_json,
        f'Benchmark written for {domain}/{sdir.name}: {report["decision"]["status"]}',
    )
    return 0


def _cmd_compare(args: argparse.Namespace, root: pathlib.Path) -> int:
    """Runs blinded side-by-side comparison between two trial directories."""
    schema = load_schema('blind-compare.schema.json')

    def _judge(text_a: str, text_b: str) -> dict[str, Any]:
        if args.judge_provider == 'openai-compat':
            if not args.judge_model:
                raise SystemExit('--judge-model is required for openai-compat')
            sys_p, usr_p = load_blind_judge_prompt(
                text_a, text_b, args.task_prompt, schema
            )
            content, _ = call_openai_compat(sys_p, usr_p, model=args.judge_model)
            return parse_json_strict(content)
        # Offline deterministic length/completeness tie fallback for dry runs.
        winner = 'tie'
        return {
            'winner': winner,
            'confidence': 0.5,
            'score_a': 0.5,
            'score_b': 0.5,
            'rationale': 'Dry-run judge (no live judge provider configured).',
            'evidence': [
                {'candidate': 'A', 'quote': (text_a or 'empty')[:40]},
                {'candidate': 'B', 'quote': (text_b or 'empty')[:40]},
            ],
        }

    result = compare_blind(
        left_label=args.left_label,
        left_dir=pathlib.Path(args.left_dir),
        right_label=args.right_label,
        right_dir=pathlib.Path(args.right_dir),
        out_dir=pathlib.Path(args.out_dir),
        seed=args.seed,
        judge_fn=_judge,
        position_swap=not args.no_swap,
    )
    _emit(
        result,
        args.as_json,
        f'Winner: {result["final_winner"]} '
        f'(consistent={result["position_consistent"]})',
    )
    return 0


def _cmd_score(args: argparse.Namespace, root: pathlib.Path) -> int:
    """Scores selected or all skills on the L0-L5 certification ladder."""
    targets = _select_skills(root, args.skill, require_evals=False)
    sec_script = (
        pathlib.Path(args.security_script).resolve()
        if args.security_script
        else None
    )
    scores = [
        score_skill(
            root,
            d,
            p,
            run_ast_gate=not args.skip_ast_gate,
            security_script=sec_script,
        )
        for d, p in targets
    ]
    counts = dict(sorted(collections.Counter(s['tier'] for s in scores).items()))
    payload = {'total': len(scores), 'tier_counts': counts, 'skills': scores}

    if args.markdown:
        lines = [
            '## Skill Certification Scorecard (L1–L5)',
            '',
            f'Total: **{len(scores)}** | '
            + ' | '.join(f'{k}: **{v}**' for k, v in counts.items()),
            '',
            '| Domain | Skill | Tier | Neg Cue | Next Gate Blocker |',
            '|---|---|---|---|---|',
        ]
        for s in scores:
            blocker = '—'
            for t in ('L1', 'L2', 'L3', 'L4', 'L5'):
                if not s['gates'][t]['passed']:
                    blocker = f'{t}: {s["gates"][t]["reasons"][0]}'.replace(
                        '|', '\\|'
                    )
                    break
            cue = 'yes' if s['has_negative_routing_cue'] else 'no'
            lines.append(
                f'| `{s["domain"]}` | `{s["skill"]}` | '
                f'**{s["tier"]}** ({s["tier_name"]}) | {cue} | {blocker} |'
            )
        _emit(payload, False, '\n'.join(lines))
        return 0

    lines = [f'Scored {len(scores)} skill(s): {counts}']
    for s in scores:
        lines.append(
            f'  {s["tier"]} ({s["tier_name"]:10s}) {s["domain"]}/{s["skill"]}'
        )
    _emit(payload, args.as_json, '\n'.join(lines))
    return 0


def _cmd_tune(args: argparse.Namespace, root: pathlib.Path) -> int:
    """Runs the closed-loop prompt tuner with automatic Pareto rollback."""
    if args.trials < 1:
        raise SystemExit('--trials must be >= 1')
    if args.max_iterations < 0:
        raise SystemExit('--max-iterations must be >= 0')
    resolved = resolve_skill(root, args.skill)
    if resolved is None:
        raise SystemExit(f'Unknown skill: {args.skill}')
    domain, sdir = resolved
    suite = load_json_strict(sdir / 'evals' / 'evals.json')
    ws_dir = pathlib.Path(args.workspace_root) / domain / f'{sdir.name}-workspace'
    schema = load_schema('mutation.schema.json')

    def _eval(iteration: int, split: str) -> dict[str, Any]:
        suffix = '' if split in ('all', 'dev') else f'-{split}'
        iter_dir = ws_dir / f'iteration-{iteration}{suffix}'
        return _run_and_grade_iteration(
            root=root,
            domain=domain,
            skill_dir=sdir,
            suite=suite,
            iteration_dir=iter_dir,
            iteration=iteration,
            provider=args.provider,
            model=args.model,
            trials=args.trials,
            split=split,
            command_template='',
            judge_provider='none',
            judge_model='',
            seed=42,
        )

    def _propose(
        iteration: int,
        skill_text: str,
        digest: dict[str, Any],
    ) -> dict[str, Any]:
        if not args.proposer_model:
            raise SystemExit(
                '--proposer-model is required for live closed-loop tuning'
            )
        sys_p = (
            'Propose ONE minimal, high-signal edit to SKILL.md to fix the '
            'failures in the digest. Return ONLY valid JSON matching the schema.'
        )
        usr_p = (
            f'Iteration: {iteration}\n\n'
            f'## Digest\n```json\n{json.dumps(digest, indent=2)}\n```\n\n'
            f'## SKILL.md\n```markdown\n{skill_text}\n```\n\n'
            f'## Schema\n```json\n{json.dumps(schema, indent=2)}\n```\n'
        )
        content, _ = call_openai_compat(sys_p, usr_p, model=args.proposer_model)
        return parse_json_strict(content)

    result = run_tuning_loop(
        root=root,
        skill_dir=sdir,
        workspace_dir=ws_dir,
        budgets=suite.get('budgets', {}),
        max_iterations=args.max_iterations,
        evaluate_fn=_eval,
        propose_fn=_propose,
    )
    _emit(
        result,
        args.as_json,
        f'Tuning complete: accepted={result["accepted"]} '
        f'rolled_back={result["rolled_back"]} log={result["log_path"]}',
    )
    return 0


def _build_parser(default_workspace_root: pathlib.Path) -> argparse.ArgumentParser:
    """Constructs the CLI argument parser."""
    repo_parent = argparse.ArgumentParser(add_help=False)
    repo_parent.add_argument(
        '--repo',
        default=argparse.SUPPRESS,
        help='Target skill repository root (defaults to current working directory).',
    )

    parser = argparse.ArgumentParser(
        parents=[repo_parent],
        description='Agent skill evaluation, lift benchmarking, and L1-L5 scoring.',
    )
    sub = parser.add_subparsers(dest='command', required=True)

    p_val = sub.add_parser(
        'validate', parents=[repo_parent], help='Validate evals/evals.json schemas.'
    )
    p_val.add_argument('--skill', help='Single skill name or domain/skill.')
    p_val.add_argument('--strict', action='store_true', help='Fail on warnings.')
    p_val.add_argument(
        '--security', action='store_true', help='Also run L3 security checks.'
    )
    p_val.add_argument(
        '--security-script',
        default='',
        help='Optional path to an external check_agent_security.py gate script.',
    )
    p_val.add_argument('--json', action='store_true', dest='as_json')

    p_run = sub.add_parser(
        'run', parents=[repo_parent], help='Execute side-by-side eval arms.'
    )
    p_run.add_argument('--skill', required=True)
    p_run.add_argument(
        '--provider',
        choices=('replay', 'codex', 'command', 'openai-compat'),
        default='replay',
    )
    p_run.add_argument('--model', default='')
    p_run.add_argument('--trials', type=int, default=1)
    p_run.add_argument('--iteration', type=int, default=1)
    p_run.add_argument(
        '--split', choices=('all', 'dev', 'holdout'), default='all'
    )
    p_run.add_argument(
        '--workspace-root', default=str(default_workspace_root)
    )
    p_run.add_argument('--command-template', default='')
    p_run.add_argument(
        '--judge-provider', choices=('none', 'openai-compat'), default='none'
    )
    p_run.add_argument('--judge-model', default='')
    p_run.add_argument('--seed', type=int, default=42)
    p_run.add_argument('--json', action='store_true', dest='as_json')

    p_grd = sub.add_parser(
        'grade', parents=[repo_parent], help='Re-grade an iteration directory.'
    )
    p_grd.add_argument('--skill', required=True)
    p_grd.add_argument('--iteration-dir', required=True)
    p_grd.add_argument('--json', action='store_true', dest='as_json')

    p_ben = sub.add_parser(
        'benchmark', parents=[repo_parent], help='Aggregate benchmark.json + HTML.'
    )
    p_ben.add_argument('--skill', required=True)
    p_ben.add_argument('--iteration-dir', required=True)
    p_ben.add_argument('--iteration', type=int, default=1)
    p_ben.add_argument('--provider', default='replay')
    p_ben.add_argument('--model', default='unknown')
    p_ben.add_argument('--trials', type=int, default=1)
    p_ben.add_argument('--seed', type=int, default=42)
    p_ben.add_argument('--json', action='store_true', dest='as_json')

    p_cmp = sub.add_parser(
        'compare', parents=[repo_parent], help='Blind SxS comparison between two dirs.'
    )
    p_cmp.add_argument('--left-label', required=True)
    p_cmp.add_argument('--left-dir', required=True)
    p_cmp.add_argument('--right-label', required=True)
    p_cmp.add_argument('--right-dir', required=True)
    p_cmp.add_argument('--out-dir', required=True)
    p_cmp.add_argument('--seed', type=int, default=42)
    p_cmp.add_argument('--no-swap', action='store_true')
    p_cmp.add_argument(
        '--judge-provider', choices=('none', 'openai-compat'), default='none'
    )
    p_cmp.add_argument('--judge-model', default='')
    p_cmp.add_argument('--task-prompt', default='Compare the two candidate outputs.')
    p_cmp.add_argument('--json', action='store_true', dest='as_json')

    p_scr = sub.add_parser(
        'score', parents=[repo_parent], help='Compute L1-L5 maturity scorecard.'
    )
    p_scr.add_argument('--skill', help='Single skill name or domain/skill.')
    p_scr.add_argument('--all', action='store_true', help='Score all skills.')
    p_scr.add_argument('--skip-ast-gate', action='store_true')
    p_scr.add_argument(
        '--security-script',
        default='',
        help='Optional path to an external check_agent_security.py gate script.',
    )
    p_scr.add_argument('--markdown', action='store_true')
    p_scr.add_argument('--json', action='store_true', dest='as_json')

    p_tun = sub.add_parser(
        'tune', parents=[repo_parent], help='Closed-loop SKILL.md prompt tuner.'
    )
    p_tun.add_argument('--skill', required=True)
    p_tun.add_argument(
        '--provider',
        choices=('replay', 'codex', 'openai-compat'),
        default='replay',
    )
    p_tun.add_argument('--model', default='')
    p_tun.add_argument('--proposer-model', default='')
    p_tun.add_argument('--max-iterations', type=int, default=3)
    p_tun.add_argument('--trials', type=int, default=1)
    p_tun.add_argument(
        '--workspace-root', default=str(default_workspace_root)
    )
    p_tun.add_argument('--json', action='store_true', dest='as_json')

    return parser


def main(argv: Sequence[str] | None = None) -> int:
    """CLI entrypoint."""
    cwd = pathlib.Path.cwd().resolve()
    parser = _build_parser(cwd / DEFAULT_WORKSPACE_DIR)
    args = parser.parse_args(argv)
    repo_arg = getattr(args, 'repo', None)
    if repo_arg is not None:
        target_root = pathlib.Path(repo_arg).resolve()
        if not repo_arg.strip() or not target_root.is_dir():
            raise SystemExit(
                f'--repo must be an existing directory: {repo_arg!r}'
            )
    else:
        target_root = cwd
    dispatch = {
        'validate': _cmd_validate,
        'run': _cmd_run,
        'grade': _cmd_grade,
        'benchmark': _cmd_benchmark,
        'compare': _cmd_compare,
        'score': _cmd_score,
        'tune': _cmd_tune,
    }
    return dispatch[args.command](args, target_root)


if __name__ == '__main__':
    raise SystemExit(main())
