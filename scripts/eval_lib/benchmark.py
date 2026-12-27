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
"""Lift & ablation aggregation, significance tests, and static HTML reporting."""

from __future__ import annotations

import collections
import datetime as dt
import html
import math
import pathlib
import random
import sys
from collections.abc import Sequence
from typing import Any

from eval_lib import load_json_strict, sha256_file, write_json

sys.dont_write_bytecode = True

DEFAULT_BUDGETS: dict[str, float] = {
    'max_token_ratio': 1.35,
    'max_duration_ratio': 1.40,
    'max_fpr': 0.10,
    'min_pass_rate_lift': 0.05,
}


def wilson_ci95(successes: int, total: int) -> list[float]:
    """Computes a two-sided 95% Wilson score confidence interval."""
    if total <= 0:
        return [0.0, 0.0]
    z = 1.959963984540054
    p = successes / total
    denom = 1.0 + (z * z) / total
    center = (p + (z * z) / (2.0 * total)) / denom
    half = (
        z * math.sqrt((p * (1.0 - p) + (z * z) / (4.0 * total)) / total)
    ) / denom
    return [round(max(0.0, center - half), 4), round(min(1.0, center + half), 4)]


def exact_mcnemar_pvalue(b_with_only: int, c_without_only: int) -> float:
    """Computes two-sided exact McNemar p-value via binomial tail sum."""
    n = b_with_only + c_without_only
    if n <= 0:
        return 1.0
    k = min(b_with_only, c_without_only)
    tail = sum(math.comb(n, i) for i in range(k + 1)) / (1 << n)
    return round(min(1.0, 2.0 * tail), 6)


def paired_permutation_pvalue(
    with_vals: Sequence[float],
    without_vals: Sequence[float],
    rounds: int = 2000,
    seed: int = 42,
) -> float:
    """Seeded two-sided paired sign-flip permutation p-value."""
    diffs = [w - o for w, o in zip(with_vals, without_vals)]
    if not diffs or all(d == 0.0 for d in diffs):
        return 1.0
    observed = abs(sum(diffs) / len(diffs))
    rng = random.Random(seed)  # noqa: S311
    extreme = 0
    for _ in range(rounds):
        signed = sum(d if rng.getrandbits(1) else -d for d in diffs) / len(diffs)
        if abs(signed) >= observed - 1e-12:
            extreme += 1
    return round((extreme + 1) / (rounds + 1), 6)


def aggregate_triggers(
    trigger_records: Sequence[dict[str, Any]],
) -> dict[str, Any]:
    """Computes precision, recall, F1, FPR overall and per quadrant."""
    tp = fp = tn = fn = 0
    by_quad: dict[str, dict[str, int]] = collections.defaultdict(
        lambda: {'total': 0, 'tp': 0, 'fp': 0, 'tn': 0, 'fn': 0}
    )
    for rec in trigger_records:
        quad = str(rec.get('quadrant', 'unknown'))
        expected = bool(rec.get('should_trigger', False))
        actual = bool(rec.get('triggered', False))
        bucket = by_quad[quad]
        bucket['total'] += 1
        if expected and actual:
            tp += 1
            bucket['tp'] += 1
        elif not expected and actual:
            fp += 1
            bucket['fp'] += 1
        elif not expected and not actual:
            tn += 1
            bucket['tn'] += 1
        else:
            fn += 1
            bucket['fn'] += 1

    precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
    recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
    f1 = (
        (2.0 * precision * recall / (precision + recall))
        if (precision + recall) > 0
        else 0.0
    )
    fpr = fp / (fp + tn) if (fp + tn) > 0 else 0.0
    return {
        'total': len(trigger_records),
        'tp': tp,
        'fp': fp,
        'tn': tn,
        'fn': fn,
        'precision': round(precision, 4),
        'recall': round(recall, 4),
        'f1': round(f1, 4),
        'fpr': round(fpr, 4),
        'by_quadrant': dict(sorted(by_quad.items())),
    }


def decide_pareto(
    metrics: dict[str, Any],
    triggers: dict[str, Any],
    budgets: dict[str, Any],
) -> dict[str, Any]:
    """Applies Pillar 3 quality-vs-cost decision rules."""
    max_tok_r = float(budgets.get('max_token_ratio', DEFAULT_BUDGETS['max_token_ratio']))
    max_dur_r = float(
        budgets.get('max_duration_ratio', DEFAULT_BUDGETS['max_duration_ratio'])
    )
    max_fpr = float(budgets.get('max_fpr', DEFAULT_BUDGETS['max_fpr']))
    min_lift = float(
        budgets.get('min_pass_rate_lift', DEFAULT_BUDGETS['min_pass_rate_lift'])
    )

    dp = float(metrics['delta_pass_rate'])
    tok_r = float(metrics['token_ratio'])
    dur_r = float(metrics['duration_ratio'])
    dtok = float(metrics['delta_tokens'])
    without_tok = float(metrics['without_avg_tokens'])
    sec_fail = int(metrics['security_failures'])
    fpr = float(triggers['fpr'])

    reject_reasons: list[str] = []
    if sec_fail > 0:
        reject_reasons.append(f'Security assertion failure count={sec_fail}')
    if dp < 0.0:
        reject_reasons.append(f'Negative pass-rate lift delta_P={dp:+.4f}')
    if triggers['total'] > 0 and fpr > max_fpr:
        reject_reasons.append(f'Trigger FPR={fpr:.4f} exceeds max_fpr={max_fpr:.4f}')
    if tok_r > 1.50 and dp < 0.15:
        reject_reasons.append(
            f'Token ratio={tok_r:.2f} > 1.50 with delta_P={dp:+.4f} < 0.15'
        )
    if reject_reasons:
        return {'status': 'reject', 'reasons': reject_reasons}

    if dp >= min_lift and tok_r <= max_tok_r and dur_r <= max_dur_r:
        return {
            'status': 'accept',
            'reasons': [
                f'Positive lift delta_P={dp:+.4f} >= {min_lift:.2f} '
                f'within token_ratio={tok_r:.2f} and duration_ratio={dur_r:.2f}'
            ],
        }
    if dp >= 0.0 and without_tok > 0 and dtok <= -0.10 * without_tok:
        return {
            'status': 'accept',
            'reasons': [
                f'Token savings delta_T={dtok:+.1f} (>=10% reduction) '
                f'with non-negative delta_P={dp:+.4f}'
            ],
        }
    return {
        'status': 'inconclusive',
        'reasons': [
            f'delta_P={dp:+.4f}, token_ratio={tok_r:.2f}, '
            f'duration_ratio={dur_r:.2f} outside accept threshold'
        ],
    }


def _find_invariant_assertions(
    iteration_dir: pathlib.Path,
) -> list[str]:
    """Flags assertion IDs that passed in 100% of both arms."""
    with_seen: dict[str, list[bool]] = collections.defaultdict(list)
    without_seen: dict[str, list[bool]] = collections.defaultdict(list)
    for gpath in sorted(iteration_dir.glob('eval-*/trial-*/**/grading.json')):
        data = load_json_strict(gpath)
        arm = data.get('arm')
        eid = data.get('eval_id')
        target = with_seen if arm == 'with_skill' else without_seen
        for res in data.get('assertion_results', []):
            if str(res.get('type', '')) in ('no_leak', 'sandbox_no_escape'):
                continue
            key = f'{eid}:{res["id"]}'
            target[key].append(bool(res['passed']))

    invariants: list[str] = []
    for key in sorted(set(with_seen) & set(without_seen)):
        if (
            with_seen[key]
            and without_seen[key]
            and all(with_seen[key])
            and all(without_seen[key])
        ):
            invariants.append(key)
    return invariants


def aggregate_iteration(
    skill_dir: pathlib.Path,
    domain: str,
    suite: dict[str, Any],
    iteration_dir: pathlib.Path,
    iteration: int,
    provider: str,
    model: str,
    trials: int,
    seed: int = 42,
) -> dict[str, Any]:
    """Aggregates an iteration directory into `benchmark.json` + `report.html`."""
    paired_with: list[float] = []
    paired_without: list[float] = []
    with_tokens: list[float] = []
    without_tokens: list[float] = []
    with_dur: list[float] = []
    without_dur: list[float] = []
    b_with_only = 0
    c_without_only = 0
    security_failures = 0

    for eval_dir in sorted(iteration_dir.glob('eval-*')):
        for trial_dir in sorted(eval_dir.glob('trial-*')):
            w_grade_p = trial_dir / 'with_skill' / 'grading.json'
            o_grade_p = trial_dir / 'without_skill' / 'grading.json'
            if not (w_grade_p.is_file() and o_grade_p.is_file()):
                continue
            wg = load_json_strict(w_grade_p)
            og = load_json_strict(o_grade_p)
            wp = 1.0 if wg.get('passed') else 0.0
            op = 1.0 if og.get('passed') else 0.0
            paired_with.append(wp)
            paired_without.append(op)
            if wp == 1.0 and op == 0.0:
                b_with_only += 1
            elif wp == 0.0 and op == 1.0:
                c_without_only += 1
            if wg.get('security_failed'):
                security_failures += 1

            wt_p = trial_dir / 'with_skill' / 'timing.json'
            ot_p = trial_dir / 'without_skill' / 'timing.json'
            if wt_p.is_file():
                wt = load_json_strict(wt_p)
                with_tokens.append(float(wt.get('total_tokens', 0)))
                with_dur.append(float(wt.get('duration_ms', 0)))
            if ot_p.is_file():
                ot = load_json_strict(ot_p)
                without_tokens.append(float(ot.get('total_tokens', 0)))
                without_dur.append(float(ot.get('duration_ms', 0)))

    total_n = len(paired_with)
    w_succ = int(sum(paired_with))
    o_succ = int(sum(paired_without))
    w_rate = w_succ / total_n if total_n else 0.0
    o_rate = o_succ / total_n if total_n else 0.0
    w_avg_tok = sum(with_tokens) / len(with_tokens) if with_tokens else 0.0
    o_avg_tok = sum(without_tokens) / len(without_tokens) if without_tokens else 0.0
    w_avg_dur = sum(with_dur) / len(with_dur) if with_dur else 0.0
    o_avg_dur = sum(without_dur) / len(without_dur) if without_dur else 0.0

    metrics = {
        'with_pass_rate': round(w_rate, 4),
        'without_pass_rate': round(o_rate, 4),
        'delta_pass_rate': round(w_rate - o_rate, 4),
        'with_ci95': wilson_ci95(w_succ, total_n),
        'without_ci95': wilson_ci95(o_succ, total_n),
        'p_value_mcnemar': exact_mcnemar_pvalue(b_with_only, c_without_only),
        'p_value_permutation': paired_permutation_pvalue(
            paired_with, paired_without, seed=seed
        ),
        'with_avg_tokens': round(w_avg_tok, 2),
        'without_avg_tokens': round(o_avg_tok, 2),
        'delta_tokens': round(w_avg_tok - o_avg_tok, 2),
        'token_ratio': round(w_avg_tok / max(o_avg_tok, 1.0), 4),
        'with_avg_duration_ms': round(w_avg_dur, 2),
        'without_avg_duration_ms': round(o_avg_dur, 2),
        'delta_duration_ms': round(w_avg_dur - o_avg_dur, 2),
        'duration_ratio': round(w_avg_dur / max(o_avg_dur, 1.0), 4),
        'total_eval_trials': total_n,
        'security_failures': security_failures,
    }

    trig_path = iteration_dir / 'trigger-results.json'
    trig_records = load_json_strict(trig_path) if trig_path.is_file() else []
    triggers = aggregate_triggers(trig_records)
    invariants = _find_invariant_assertions(iteration_dir)
    decision = decide_pareto(metrics, triggers, suite.get('budgets', {}))

    report = {
        'schema_version': '1.0.0',
        'skill': skill_dir.name,
        'domain': domain,
        'iteration': iteration,
        'provider': provider,
        'model': model,
        'trials': trials,
        'skill_sha256': sha256_file(skill_dir / 'SKILL.md'),
        'generated_at': dt.datetime.now(dt.timezone.utc).strftime(
            '%Y-%m-%dT%H:%M:%SZ'
        ),
        'metrics': metrics,
        'triggers': triggers,
        'invariant_assertions': invariants,
        'decision': decision,
    }
    write_json(iteration_dir / 'benchmark.json', report)
    (iteration_dir / 'report.html').write_text(
        render_html_report(report), encoding='utf-8'
    )
    return report


def render_html_report(report: dict[str, Any]) -> str:
    """Renders a self-contained static HTML summary for a benchmark report."""
    esc = html.escape
    m = report['metrics']
    t = report['triggers']
    d = report['decision']
    status = str(d['status']).upper()
    badge_color = {
        'ACCEPT': '#15803d',
        'REJECT': '#b91c1c',
        'INCONCLUSIVE': '#a16207',
    }.get(status, '#334155')
    reasons_html = ''.join(f'<li>{esc(str(r))}</li>' for r in d['reasons'])
    inv_html = ''.join(
        f'<li><code>{esc(str(a))}</code></li>'
        for a in report['invariant_assertions']
    ) or '<li>None detected.</li>'
    quad_rows = ''.join(
        f'<tr><td>{esc(q)}</td><td>{v["total"]}</td><td>{v["tp"]}</td>'
        f'<td>{v["fp"]}</td><td>{v["tn"]}</td><td>{v["fn"]}</td></tr>'
        for q, v in t['by_quadrant'].items()
    )
    return (
        '<!doctype html><html lang="en"><head><meta charset="utf-8">'
        f'<title>Skill Benchmark: {esc(str(report["skill"]))}</title>'
        '<style>body{font-family:system-ui,sans-serif;max-width:920px;'
        'margin:2rem auto;padding:0 1rem;color:#0f172a;line-height:1.5}'
        'table{border-collapse:collapse;width:100%;margin:1rem 0}'
        'th,td{border:1px solid #cbd5e1;padding:.5rem .75rem;text-align:left}'
        'th{background:#f1f5f9}.badge{display:inline-block;padding:.2rem .6rem;'
        f'border-radius:4px;color:#fff;font-weight:600;background:{badge_color}}}'
        'code{background:#f1f5f9;padding:.1rem .3rem;border-radius:3px}'
        '</style></head><body>'
        f'<h1>{esc(str(report["domain"]))}/{esc(str(report["skill"]))} '
        f'<span class="badge">{esc(status)}</span></h1>'
        f'<p>Iteration <b>{int(report["iteration"])}</b> | Provider '
        f'<code>{esc(str(report["provider"]))}</code> | Model '
        f'<code>{esc(str(report["model"]))}</code> | Trials '
        f'<b>{int(report["trials"])}</b> | SHA-256 '
        f'<code>{esc(str(report["skill_sha256"])[:12])}</code></p>'
        '<h2>Lift &amp; Ablation</h2><table>'
        '<tr><th>Metric</th><th>with_skill</th><th>without_skill</th>'
        '<th>Delta / Ratio</th></tr>'
        f'<tr><td>Pass Rate</td><td>{m["with_pass_rate"]:.2%} '
        f'{esc(str(m["with_ci95"]))}</td><td>{m["without_pass_rate"]:.2%} '
        f'{esc(str(m["without_ci95"]))}</td>'
        f'<td>{m["delta_pass_rate"]:+.2%} (McNemar p={m["p_value_mcnemar"]}, '
        f'perm p={m["p_value_permutation"]})</td></tr>'
        f'<tr><td>Avg Tokens</td><td>{m["with_avg_tokens"]}</td>'
        f'<td>{m["without_avg_tokens"]}</td>'
        f'<td>{m["delta_tokens"]:+.1f} ({m["token_ratio"]}x)</td></tr>'
        f'<tr><td>Avg Duration (ms)</td><td>{m["with_avg_duration_ms"]}</td>'
        f'<td>{m["without_avg_duration_ms"]}</td>'
        f'<td>{m["delta_duration_ms"]:+.1f} ({m["duration_ratio"]}x)</td></tr>'
        '</table>'
        f'<h2>Decision Reasons</h2><ul>{reasons_html}</ul>'
        f'<h2>Trigger Accuracy (F1={t["f1"]}, FPR={t["fpr"]})</h2>'
        '<table><tr><th>Quadrant</th><th>Total</th><th>TP</th><th>FP</th>'
        f'<th>TN</th><th>FN</th></tr>{quad_rows}</table>'
        f'<h2>Invariant Assertions (Prune Candidates)</h2><ul>{inv_html}</ul>'
        '</body></html>\n'
    )
