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
"""Closed-loop SKILL.md prompt tuner with Pareto gating and auto-rollback."""

from __future__ import annotations

import json
import pathlib
import subprocess
import sys
from collections.abc import Callable
from typing import Any

from eval_lib import load_json_strict
from eval_lib.schema_check import load_schema, validate_instance

sys.dont_write_bytecode = True


def _append_jsonl(path: pathlib.Path, record: dict[str, Any]) -> None:
    """Appends one JSON line to `mutation_log.jsonl`."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open('a', encoding='utf-8') as handle:
        handle.write(json.dumps(record, allow_nan=False) + '\n')


def pareto_key(benchmark: dict[str, Any]) -> tuple[float, float, float, float]:
    """Extracts maximization vector `(pass_rate, trigger_f1, -tokens, -dur)`."""
    m = benchmark['metrics']
    t = benchmark['triggers']
    return (
        float(m['with_pass_rate']),
        float(t['f1']),
        -float(m['with_avg_tokens']),
        -float(m['with_avg_duration_ms']),
    )


def is_pareto_improvement(
    baseline: dict[str, Any],
    candidate: dict[str, Any],
    budgets: dict[str, Any],
) -> tuple[bool, str]:
    """Returns `(True, reason)` iff candidate weakly dominates baseline and improves."""
    cm = candidate['metrics']
    ct = candidate['triggers']
    if int(cm.get('security_failures', 0)) > 0:
        return False, 'Candidate introduced security assertion failures.'
    max_fpr = float(budgets.get('max_fpr', 0.10))
    if ct['total'] > 0 and float(ct['fpr']) > max_fpr:
        return False, f'Candidate FPR {ct["fpr"]} > max_fpr {max_fpr}'
    max_tok_r = float(budgets.get('max_token_ratio', 1.35))
    if float(cm['token_ratio']) > max_tok_r:
        return False, f'Candidate token_ratio {cm["token_ratio"]} > {max_tok_r}'
    max_dur_r = float(budgets.get('max_duration_ratio', 1.40))
    if float(cm['duration_ratio']) > max_dur_r:
        return False, f'Candidate duration_ratio {cm["duration_ratio"]} > {max_dur_r}'

    b_vec = pareto_key(baseline)
    c_vec = pareto_key(candidate)
    # Require no regression on pass_rate or trigger_f1.
    if c_vec[0] < b_vec[0] or c_vec[1] < b_vec[1]:
        return (
            False,
            f'Regression: pass_rate {b_vec[0]}->{c_vec[0]}, '
            f'trigger_f1 {b_vec[1]}->{c_vec[1]}',
        )
    quality_improved = c_vec[0] > b_vec[0] or c_vec[1] > b_vec[1]
    if quality_improved:
        return True, f'Pareto improvement (quality): {b_vec} -> {c_vec}'
    # With flat quality, require weak dominance on cost and strict gain on one.
    if c_vec[2] >= b_vec[2] and c_vec[3] >= b_vec[3] and (
        c_vec[2] > b_vec[2] or c_vec[3] > b_vec[3]
    ):
        return True, f'Pareto improvement (efficiency): {b_vec} -> {c_vec}'
    return False, 'No strict Pareto improvement over baseline.'


def build_failure_digest(iteration_dir: pathlib.Path) -> dict[str, Any]:
    """Collects failing assertions, thrashing, and missed triggers."""
    failing_assertions: list[dict[str, Any]] = []
    for gpath in sorted(iteration_dir.glob('eval-*/trial-*/with_skill/grading.json')):
        data = load_json_strict(gpath)
        for res in data.get('assertion_results', []):
            if not res.get('passed'):
                failing_assertions.append({
                    'eval_id': data['eval_id'],
                    'trial': data['trial'],
                    'assertion_id': res['id'],
                    'type': res['type'],
                    'detail': res['detail'],
                })
    trig_misses: list[dict[str, Any]] = []
    trig_path = iteration_dir / 'trigger-results.json'
    if trig_path.is_file():
        for rec in load_json_strict(trig_path):
            if bool(rec.get('should_trigger')) != bool(rec.get('triggered')):
                trig_misses.append(rec)
    return {
        'failing_assertions': failing_assertions,
        'trigger_misses': trig_misses,
    }


def _validate_candidate_skill(
    root: pathlib.Path,
    skill_md: pathlib.Path,
    max_lines: int,
) -> tuple[bool, str]:
    """Checks line budget and runs repository strict validator if present."""
    line_count = len(skill_md.read_text(encoding='utf-8').splitlines())
    if line_count > max_lines:
        return False, f'SKILL.md line count {line_count} exceeds max {max_lines}'
    val_script = root / 'scripts' / 'validate_skills.py'
    if val_script.is_file():
        proc = subprocess.run(
            [sys.executable, '-B', str(val_script), '--strict'],
            cwd=str(root),
            capture_output=True,
            text=True,
            timeout=60,
            check=False,
        )
        if proc.returncode != 0:
            return False, f'validate_skills --strict failed: {proc.stderr[:160]}'
    return True, 'ok'


def run_tuning_loop(
    root: pathlib.Path,
    skill_dir: pathlib.Path,
    workspace_dir: pathlib.Path,
    budgets: dict[str, Any],
    max_iterations: int,
    evaluate_fn: Callable[[int, str], dict[str, Any]],
    propose_fn: Callable[[int, str, dict[str, Any]], dict[str, Any]],
) -> dict[str, Any]:
    """Executes mutate -> validate -> benchmark -> Pareto rollback loop.

    Args:
        root: Target repository root (used to invoke optional `scripts/validate_skills.py`).
        skill_dir: Target skill directory.
        workspace_dir: `<skill>-workspace/` directory for logs and iterations.
        budgets: Budget dictionary from `evals.json`.
        max_iterations: Maximum mutation attempts after baseline iteration 0.
        evaluate_fn: `(iteration, split) -> benchmark_dict`.
        propose_fn: `(iteration, skill_text, digest) -> mutation_dict`.
    """
    skill_md = skill_dir / 'SKILL.md'
    log_path = workspace_dir / 'mutation_log.jsonl'
    schema = load_schema('mutation.schema.json')
    max_lines = int(budgets.get('max_skill_lines', 250))

    best_bench = evaluate_fn(0, 'dev')
    best_iteration = 0
    _append_jsonl(
        log_path,
        {'iteration': 0, 'action': 'baseline', 'benchmark': best_bench},
    )
    accepted = 0
    rolled_back = 0

    for step in range(1, max_iterations + 1):
        original_text = skill_md.read_text(encoding='utf-8')
        digest = build_failure_digest(
            workspace_dir / f'iteration-{best_iteration}'
        )
        proposal = propose_fn(step, original_text, digest)
        errs = validate_instance(proposal, schema)
        if errs:
            _append_jsonl(
                log_path,
                {'iteration': step, 'action': 'invalid_proposal', 'errors': errs},
            )
            continue

        if proposal['operation'] == 'extract_script_candidate':
            draft_path = workspace_dir / f'iteration-{step}-script-draft.md'
            draft_path.write_text(
                f'# Script Extraction Draft (Iteration {step})\n\n'
                f'Hypothesis: {proposal["hypothesis"]}\n\n'
                f'{proposal.get("script_draft_notes", "")}\n',
                encoding='utf-8',
            )
            _append_jsonl(
                log_path,
                {
                    'iteration': step,
                    'action': 'draft_emitted',
                    'draft_path': str(draft_path),
                    'proposal': proposal,
                },
            )
            continue

        find_str = str(proposal['patch']['find'])
        replace_str = str(proposal['patch']['replace'])
        if find_str not in original_text:
            _append_jsonl(
                log_path,
                {
                    'iteration': step,
                    'action': 'patch_not_found',
                    'proposal': proposal,
                },
            )
            continue

        candidate_text = original_text.replace(find_str, replace_str, 1)
        skill_md.write_text(candidate_text, encoding='utf-8')
        committed = False
        try:
            valid, v_reason = _validate_candidate_skill(root, skill_md, max_lines)
            if not valid:
                skill_md.write_text(original_text, encoding='utf-8')
                rolled_back += 1
                _append_jsonl(
                    log_path,
                    {
                        'iteration': step,
                        'action': 'rollback_validation',
                        'reason': v_reason,
                        'proposal': proposal,
                    },
                )
                continue

            cand_dev = evaluate_fn(step, 'dev')
            ok_dev, reason = is_pareto_improvement(best_bench, cand_dev, budgets)
            if not ok_dev:
                skill_md.write_text(original_text, encoding='utf-8')
                rolled_back += 1
                _append_jsonl(
                    log_path,
                    {
                        'iteration': step,
                        'action': 'rollback_pareto',
                        'reason': reason,
                        'candidate_metrics': cand_dev['metrics'],
                        'proposal': proposal,
                    },
                )
                continue

            # Check holdout split before finalizing acceptance.
            cand_holdout = evaluate_fn(step, 'holdout')
            if cand_holdout['decision']['status'] == 'reject':
                skill_md.write_text(original_text, encoding='utf-8')
                rolled_back += 1
                _append_jsonl(
                    log_path,
                    {
                        'iteration': step,
                        'action': 'rollback_holdout',
                        'reasons': cand_holdout['decision']['reasons'],
                        'proposal': proposal,
                    },
                )
                continue

            best_bench = cand_dev
            best_iteration = step
            accepted += 1
            committed = True
            _append_jsonl(
                log_path,
                {
                    'iteration': step,
                    'action': 'accepted',
                    'reason': reason,
                    'candidate_metrics': cand_dev['metrics'],
                    'proposal': proposal,
                },
            )
        except BaseException:
            if not committed:
                skill_md.write_text(original_text, encoding='utf-8')
            raise

    return {
        'accepted': accepted,
        'rolled_back': rolled_back,
        'final_benchmark': best_bench,
        'log_path': str(log_path),
    }
