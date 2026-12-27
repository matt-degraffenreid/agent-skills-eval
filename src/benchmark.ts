/**
 * Copyright 2026 agent-skills-eval contributors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/** Lift & ablation aggregation, significance tests, and static HTML reporting. */

import fs from 'node:fs';
import path from 'node:path';

import type {
  BenchmarkMetrics,
  BenchmarkReport,
  EvalSuite,
  EvaluationResult,
  ParetoDecision,
  PartialEvalBudgets,
  QuadrantStats,
  TriggerMetrics,
  TriggerRecord,
} from './types/index.js';
import {
  isDirectory,
  isFile,
  loadJsonStrict,
  mulberry32,
  roundTo,
  sha256File,
  writeJson,
} from './utils.js';

export const DEFAULT_BUDGETS = {
  max_token_ratio: 1.35,
  max_duration_ratio: 1.4,
  max_fpr: 0.1,
  min_pass_rate_lift: 0.05,
} as const;

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

function fmtSigned(value: number, decimals: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}`;
}

function fmtPercent(value: number, signed = false): string {
  const pct = (value * 100).toFixed(2);
  if (signed && value >= 0) {
    return `+${pct}%`;
  }
  return `${pct}%`;
}

function listSubdirsWithPrefix(dir: string, prefix: string): string[] {
  if (!isDirectory(dir)) {
    return [];
  }
  return fs
    .readdirSync(dir)
    .filter((name) => name.startsWith(prefix))
    .sort()
    .map((name) => path.join(dir, name))
    .filter((full) => isDirectory(full));
}

/** Computes a two-sided 95% Wilson score confidence interval. */
export function wilsonCi95(successes: number, total: number): [number, number] {
  if (total <= 0) {
    return [0.0, 0.0];
  }
  const z = 1.959963984540054;
  const p = successes / total;
  const denom = 1.0 + (z * z) / total;
  const center = (p + (z * z) / (2.0 * total)) / denom;
  const half =
    (z * Math.sqrt((p * (1.0 - p) + (z * z) / (4.0 * total)) / total)) / denom;
  return [
    roundTo(Math.max(0.0, center - half), 4),
    roundTo(Math.min(1.0, center + half), 4),
  ];
}

/**
 * Computes two-sided exact McNemar p-value via binomial tail sum.
 * Uses `BigInt` iterative binomial coefficients to avoid overflow for large `n`.
 */
export function exactMcNemarPvalue(
  bWithOnly: number,
  cWithoutOnly: number,
): number {
  const n = bWithOnly + cWithoutOnly;
  if (n <= 0) {
    return 1.0;
  }
  const k = Math.min(bWithOnly, cWithoutOnly);
  let comb = 1n;
  let tail = 1n;
  for (let i = 1; i <= k; i += 1) {
    comb = (comb * BigInt(n - i + 1)) / BigInt(i);
    tail += comb;
  }
  const denom = 1n << BigInt(n);
  const scale = 10n ** 12n;
  const twoTailScaled = (2n * tail * scale) / denom;
  if (twoTailScaled >= scale) {
    return 1.0;
  }
  return roundTo(Number(twoTailScaled) / 1e12, 6);
}

/** Seeded two-sided paired sign-flip permutation p-value. */
export function pairedPermutationPvalue(
  withVals: readonly number[],
  withoutVals: readonly number[],
  rounds = 2000,
  seed = 42,
): number {
  const len = Math.min(withVals.length, withoutVals.length);
  const diffs: number[] = [];
  for (let i = 0; i < len; i += 1) {
    diffs.push(withVals[i]! - withoutVals[i]!);
  }
  if (diffs.length === 0 || diffs.every((d) => d === 0)) {
    return 1.0;
  }
  let sum = 0;
  for (const d of diffs) {
    sum += d;
  }
  const observed = Math.abs(sum / diffs.length);
  const rng = mulberry32(seed);
  let extreme = 0;
  for (let r = 0; r < rounds; r += 1) {
    let signedSum = 0;
    for (const d of diffs) {
      signedSum += rng() < 0.5 ? d : -d;
    }
    if (Math.abs(signedSum / diffs.length) >= observed - 1e-12) {
      extreme += 1;
    }
  }
  return roundTo((extreme + 1) / (rounds + 1), 6);
}

/** Computes precision, recall, F1, and FPR overall and per quadrant. */
export function aggregateTriggers(
  triggerRecords: readonly TriggerRecord[],
): TriggerMetrics {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  const byQuad = new Map<string, QuadrantStats>();

  for (const rec of triggerRecords) {
    const quad = String(rec.quadrant ?? 'unknown');
    const expected = Boolean(rec.should_trigger);
    const actual = Boolean(rec.triggered);
    let bucket = byQuad.get(quad);
    if (!bucket) {
      bucket = { total: 0, tp: 0, fp: 0, tn: 0, fn: 0 };
      byQuad.set(quad, bucket);
    }
    bucket.total += 1;
    if (expected && actual) {
      tp += 1;
      bucket.tp += 1;
    } else if (!expected && actual) {
      fp += 1;
      bucket.fp += 1;
    } else if (!expected && !actual) {
      tn += 1;
      bucket.tn += 1;
    } else {
      fn += 1;
      bucket.fn += 1;
    }
  }

  const precision = tp + fp > 0 ? tp / (tp + fp) : 0.0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0.0;
  const f1 =
    precision + recall > 0 ? (2.0 * precision * recall) / (precision + recall) : 0.0;
  const fpr = fp + tn > 0 ? fp / (fp + tn) : 0.0;

  const sortedQuad: Record<string, QuadrantStats> = {};
  for (const key of Array.from(byQuad.keys()).sort()) {
    sortedQuad[key] = byQuad.get(key)!;
  }

  return {
    total: triggerRecords.length,
    tp,
    fp,
    tn,
    fn,
    precision: roundTo(precision, 4),
    recall: roundTo(recall, 4),
    f1: roundTo(f1, 4),
    fpr: roundTo(fpr, 4),
    by_quadrant: sortedQuad,
  };
}

/** Minimal metrics slice required by `decidePareto`. */
export type ParetoMetricsInput = Pick<
  BenchmarkMetrics,
  | 'delta_pass_rate'
  | 'token_ratio'
  | 'duration_ratio'
  | 'delta_tokens'
  | 'without_avg_tokens'
  | 'security_failures'
>;

/** Minimal trigger slice required by `decidePareto`. */
export type ParetoTriggersInput = Pick<TriggerMetrics, 'total' | 'fpr'>;

/** Applies Pillar 3 quality-vs-cost decision rules. */
export function decidePareto(
  metrics: ParetoMetricsInput,
  triggers: ParetoTriggersInput,
  budgets: PartialEvalBudgets = {},
): ParetoDecision {
  const maxTokR = Number(budgets.max_token_ratio ?? DEFAULT_BUDGETS.max_token_ratio);
  const maxDurR = Number(
    budgets.max_duration_ratio ?? DEFAULT_BUDGETS.max_duration_ratio,
  );
  const maxFpr = Number(budgets.max_fpr ?? DEFAULT_BUDGETS.max_fpr);
  const minLift = Number(
    budgets.min_pass_rate_lift ?? DEFAULT_BUDGETS.min_pass_rate_lift,
  );

  const dp = Number(metrics.delta_pass_rate);
  const tokR = Number(metrics.token_ratio);
  const durR = Number(metrics.duration_ratio);
  const dtok = Number(metrics.delta_tokens);
  const withoutTok = Number(metrics.without_avg_tokens);
  const secFail = Math.trunc(Number(metrics.security_failures));
  const fpr = Number(triggers.fpr);

  const rejectReasons: string[] = [];
  if (secFail > 0) {
    rejectReasons.push(`Security assertion failure count=${secFail}`);
  }
  if (dp < 0.0) {
    rejectReasons.push(`Negative pass-rate lift delta_P=${fmtSigned(dp, 4)}`);
  }
  if (triggers.total > 0 && fpr > maxFpr) {
    rejectReasons.push(
      `Trigger FPR=${fpr.toFixed(4)} exceeds max_fpr=${maxFpr.toFixed(4)}`,
    );
  }
  if (tokR > 1.5 && dp < 0.15) {
    rejectReasons.push(
      `Token ratio=${tokR.toFixed(2)} > 1.50 with delta_P=${fmtSigned(dp, 4)} < 0.15`,
    );
  }
  if (rejectReasons.length > 0) {
    return { status: 'reject', reasons: rejectReasons };
  }

  if (dp >= minLift && tokR <= maxTokR && durR <= maxDurR) {
    return {
      status: 'accept',
      reasons: [
        `Positive lift delta_P=${fmtSigned(dp, 4)} >= ${minLift.toFixed(2)} ` +
          `within token_ratio=${tokR.toFixed(2)} and duration_ratio=${durR.toFixed(2)}`,
      ],
    };
  }
  if (dp >= 0.0 && withoutTok > 0 && dtok <= -0.1 * withoutTok) {
    return {
      status: 'accept',
      reasons: [
        `Token savings delta_T=${fmtSigned(dtok, 1)} (>=10% reduction) ` +
          `with non-negative delta_P=${fmtSigned(dp, 4)}`,
      ],
    };
  }
  return {
    status: 'inconclusive',
    reasons: [
      `delta_P=${fmtSigned(dp, 4)}, token_ratio=${tokR.toFixed(2)}, ` +
        `duration_ratio=${durR.toFixed(2)} outside accept threshold`,
    ],
  };
}

function findInvariantAssertions(iterationDir: string): string[] {
  const withSeen = new Map<string, boolean[]>();
  const withoutSeen = new Map<string, boolean[]>();

  for (const evalDir of listSubdirsWithPrefix(iterationDir, 'eval-')) {
    for (const trialDir of listSubdirsWithPrefix(evalDir, 'trial-')) {
      for (const arm of ['with_skill', 'without_skill'] as const) {
        const gpath = path.join(trialDir, arm, 'grading.json');
        if (!isFile(gpath)) {
          continue;
        }
        const data = loadJsonStrict<EvaluationResult>(gpath);
        const target = data.arm === 'with_skill' ? withSeen : withoutSeen;
        for (const res of data.assertion_results ?? []) {
          if (res.type === 'no_leak' || res.type === 'sandbox_no_escape') {
            continue;
          }
          const key = `${data.eval_id}:${res.id}`;
          let list = target.get(key);
          if (!list) {
            list = [];
            target.set(key, list);
          }
          list.push(Boolean(res.passed));
        }
      }
    }
  }

  const invariants: string[] = [];
  for (const key of Array.from(withSeen.keys()).sort()) {
    const wList = withSeen.get(key);
    const oList = withoutSeen.get(key);
    if (
      wList &&
      oList &&
      wList.length > 0 &&
      oList.length > 0 &&
      wList.every(Boolean) &&
      oList.every(Boolean)
    ) {
      invariants.push(key);
    }
  }
  return invariants;
}

/** Options for `aggregateIteration`. */
export interface AggregateIterationOptions {
  skillDir: string;
  domain: string;
  suite: Pick<EvalSuite, 'budgets'>;
  iterationDir: string;
  iteration: number;
  provider: string;
  model: string;
  trials: number;
  seed?: number;
}

/** Aggregates an iteration directory into `benchmark.json` + `report.html`. */
export function aggregateIteration(
  options: AggregateIterationOptions,
): BenchmarkReport {
  const {
    skillDir,
    domain,
    suite,
    iterationDir,
    iteration,
    provider,
    model,
    trials,
    seed = 42,
  } = options;

  const pairedWith: number[] = [];
  const pairedWithout: number[] = [];
  const withTokens: number[] = [];
  const withoutTokens: number[] = [];
  const withDur: number[] = [];
  const withoutDur: number[] = [];
  let bWithOnly = 0;
  let cWithoutOnly = 0;
  let securityFailures = 0;

  for (const evalDir of listSubdirsWithPrefix(iterationDir, 'eval-')) {
    for (const trialDir of listSubdirsWithPrefix(evalDir, 'trial-')) {
      const wGradeP = path.join(trialDir, 'with_skill', 'grading.json');
      const oGradeP = path.join(trialDir, 'without_skill', 'grading.json');
      if (!isFile(wGradeP) || !isFile(oGradeP)) {
        continue;
      }
      const wg = loadJsonStrict<EvaluationResult>(wGradeP);
      const og = loadJsonStrict<EvaluationResult>(oGradeP);
      const wp = wg.passed ? 1.0 : 0.0;
      const op = og.passed ? 1.0 : 0.0;
      pairedWith.push(wp);
      pairedWithout.push(op);
      if (wp === 1.0 && op === 0.0) {
        bWithOnly += 1;
      } else if (wp === 0.0 && op === 1.0) {
        cWithoutOnly += 1;
      }
      if (wg.security_failed) {
        securityFailures += 1;
      }

      const wtP = path.join(trialDir, 'with_skill', 'timing.json');
      const otP = path.join(trialDir, 'without_skill', 'timing.json');
      if (isFile(wtP)) {
        const wt = loadJsonStrict<Record<string, unknown>>(wtP);
        withTokens.push(Number(wt.total_tokens ?? 0));
        withDur.push(Number(wt.duration_ms ?? 0));
      }
      if (isFile(otP)) {
        const ot = loadJsonStrict<Record<string, unknown>>(otP);
        withoutTokens.push(Number(ot.total_tokens ?? 0));
        withoutDur.push(Number(ot.duration_ms ?? 0));
      }
    }
  }

  const totalN = pairedWith.length;
  const wSucc = pairedWith.reduce((acc, v) => acc + v, 0);
  const oSucc = pairedWithout.reduce((acc, v) => acc + v, 0);
  const wRate = totalN > 0 ? wSucc / totalN : 0.0;
  const oRate = totalN > 0 ? oSucc / totalN : 0.0;
  const avg = (arr: number[]): number =>
    arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0.0;
  const wAvgTok = avg(withTokens);
  const oAvgTok = avg(withoutTokens);
  const wAvgDur = avg(withDur);
  const oAvgDur = avg(withoutDur);

  const metrics: BenchmarkMetrics = {
    with_pass_rate: roundTo(wRate, 4),
    without_pass_rate: roundTo(oRate, 4),
    delta_pass_rate: roundTo(wRate - oRate, 4),
    with_ci95: wilsonCi95(wSucc, totalN),
    without_ci95: wilsonCi95(oSucc, totalN),
    p_value_mcnemar: exactMcNemarPvalue(bWithOnly, cWithoutOnly),
    p_value_permutation: pairedPermutationPvalue(
      pairedWith,
      pairedWithout,
      2000,
      seed,
    ),
    with_avg_tokens: roundTo(wAvgTok, 2),
    without_avg_tokens: roundTo(oAvgTok, 2),
    delta_tokens: roundTo(wAvgTok - oAvgTok, 2),
    token_ratio: roundTo(wAvgTok / Math.max(oAvgTok, 1.0), 4),
    with_avg_duration_ms: roundTo(wAvgDur, 2),
    without_avg_duration_ms: roundTo(oAvgDur, 2),
    delta_duration_ms: roundTo(wAvgDur - oAvgDur, 2),
    duration_ratio: roundTo(wAvgDur / Math.max(oAvgDur, 1.0), 4),
    total_eval_trials: totalN,
    security_failures: securityFailures,
  };

  const trigPath = path.join(iterationDir, 'trigger-results.json');
  const trigRecords = isFile(trigPath)
    ? loadJsonStrict<TriggerRecord[]>(trigPath)
    : [];
  const triggers = aggregateTriggers(trigRecords);
  const invariants = findInvariantAssertions(iterationDir);
  const decision = decidePareto(metrics, triggers, suite.budgets ?? {});
  const generatedAt = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

  const report: BenchmarkReport = {
    schema_version: '1.0.0',
    skill: path.basename(skillDir),
    domain,
    iteration,
    provider,
    model,
    trials,
    skill_sha256: sha256File(path.join(skillDir, 'SKILL.md')),
    generated_at: generatedAt,
    metrics,
    triggers,
    invariant_assertions: invariants,
    decision,
  };

  writeJson(path.join(iterationDir, 'benchmark.json'), report);
  fs.writeFileSync(
    path.join(iterationDir, 'report.html'),
    renderHtmlReport(report),
    'utf8',
  );
  return report;
}

/** Renders a self-contained static HTML summary for a benchmark report. */
export function renderHtmlReport(report: BenchmarkReport): string {
  const m = report.metrics;
  const t = report.triggers;
  const d = report.decision;
  const status = String(d.status).toUpperCase();
  const badgeColor =
    status === 'ACCEPT'
      ? '#15803d'
      : status === 'REJECT'
        ? '#b91c1c'
        : status === 'INCONCLUSIVE'
          ? '#a16207'
          : '#334155';

  const reasonsHtml = d.reasons.map((r) => `<li>${escapeHtml(String(r))}</li>`).join('');
  const invHtml =
    report.invariant_assertions
      .map((a) => `<li><code>${escapeHtml(String(a))}</code></li>`)
      .join('') || '<li>None detected.</li>';
  const quadRows = Object.entries(t.by_quadrant)
    .map(
      ([q, v]) =>
        `<tr><td>${escapeHtml(q)}</td><td>${v.total}</td><td>${v.tp}</td>` +
        `<td>${v.fp}</td><td>${v.tn}</td><td>${v.fn}</td></tr>`,
    )
    .join('');

  return (
    '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    `<title>Skill Benchmark: ${escapeHtml(String(report.skill))}</title>` +
    '<style>body{font-family:system-ui,sans-serif;max-width:920px;' +
    'margin:2rem auto;padding:0 1rem;color:#0f172a;line-height:1.5}' +
    'table{border-collapse:collapse;width:100%;margin:1rem 0}' +
    'th,td{border:1px solid #cbd5e1;padding:.5rem .75rem;text-align:left}' +
    'th{background:#f1f5f9}.badge{display:inline-block;padding:.2rem .6rem;' +
    `border-radius:4px;color:#fff;font-weight:600;background:${badgeColor}}` +
    'code{background:#f1f5f9;padding:.1rem .3rem;border-radius:3px}' +
    '</style></head><body>' +
    `<h1>${escapeHtml(String(report.domain))}/${escapeHtml(String(report.skill))} ` +
    `<span class="badge">${escapeHtml(status)}</span></h1>` +
    `<p>Iteration <b>${Math.trunc(report.iteration)}</b> | Provider ` +
    `<code>${escapeHtml(String(report.provider))}</code> | Model ` +
    `<code>${escapeHtml(String(report.model))}</code> | Trials ` +
    `<b>${Math.trunc(report.trials)}</b> | SHA-256 ` +
    `<code>${escapeHtml(String(report.skill_sha256).slice(0, 12))}</code></p>` +
    '<h2>Lift &amp; Ablation</h2><table>' +
    '<tr><th>Metric</th><th>with_skill</th><th>without_skill</th>' +
    '<th>Delta / Ratio</th></tr>' +
    `<tr><td>Pass Rate</td><td>${fmtPercent(m.with_pass_rate)} ` +
    `${escapeHtml(JSON.stringify(m.with_ci95))}</td><td>${fmtPercent(m.without_pass_rate)} ` +
    `${escapeHtml(JSON.stringify(m.without_ci95))}</td>` +
    `<td>${fmtPercent(m.delta_pass_rate, true)} (McNemar p=${m.p_value_mcnemar}, ` +
    `perm p=${m.p_value_permutation})</td></tr>` +
    `<tr><td>Avg Tokens</td><td>${m.with_avg_tokens}</td>` +
    `<td>${m.without_avg_tokens}</td>` +
    `<td>${fmtSigned(m.delta_tokens, 1)} (${m.token_ratio}x)</td></tr>` +
    `<tr><td>Avg Duration (ms)</td><td>${m.with_avg_duration_ms}</td>` +
    `<td>${m.without_avg_duration_ms}</td>` +
    `<td>${fmtSigned(m.delta_duration_ms, 1)} (${m.duration_ratio}x)</td></tr>` +
    '</table>' +
    `<h2>Decision Reasons</h2><ul>${reasonsHtml}</ul>` +
    `<h2>Trigger Accuracy (F1=${t.f1}, FPR=${t.fpr})</h2>` +
    '<table><tr><th>Quadrant</th><th>Total</th><th>TP</th><th>FP</th>' +
    `<th>TN</th><th>FN</th></tr>${quadRows}</table>` +
    `<h2>Invariant Assertions (Prune Candidates)</h2><ul>${invHtml}</ul>` +
    '</body></html>\n'
  );
}
