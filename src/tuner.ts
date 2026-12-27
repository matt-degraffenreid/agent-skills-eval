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

/** Closed-loop `SKILL.md` prompt tuner with Pareto gating and auto-rollback. */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import { loadSchema, validateInstance } from './schema-check.js';
import type {
  BenchmarkReport,
  EvalSplit,
  FailingAssertionEntry,
  FailureDigest,
  MutationProposal,
  PartialEvalBudgets,
  TriggerRecord,
  TuningResult,
} from './types/index.js';
import {
  isDirectory,
  isFile,
  loadJsonStrict,
  stringifyJsonStrict,
} from './utils.js';

function appendJsonl(filePath: string, record: Record<string, unknown>): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.appendFileSync(filePath, `${stringifyJsonStrict(record)}\n`, 'utf8');
}

/** Extracts maximization vector `[passRate, triggerF1, -tokens, -duration]`. */
export function paretoKey(
  benchmark: BenchmarkReport,
): readonly [number, number, number, number] {
  const m = benchmark.metrics;
  const t = benchmark.triggers;
  return [
    Number(m.with_pass_rate),
    Number(t.f1),
    -Number(m.with_avg_tokens),
    -Number(m.with_avg_duration_ms),
  ];
}

/** Returns `{ improved: true, reason }` iff `candidate` weakly dominates and improves. */
export function isParetoImprovement(
  baseline: BenchmarkReport,
  candidate: BenchmarkReport,
  budgets: PartialEvalBudgets = {},
): { improved: boolean; reason: string } {
  const cm = candidate.metrics;
  const ct = candidate.triggers;
  if (Math.trunc(Number(cm.security_failures ?? 0)) > 0) {
    return {
      improved: false,
      reason: 'Candidate introduced security assertion failures.',
    };
  }
  const maxFpr = Number(budgets.max_fpr ?? 0.1);
  if (ct.total > 0 && Number(ct.fpr) > maxFpr) {
    return {
      improved: false,
      reason: `Candidate FPR ${ct.fpr} > max_fpr ${maxFpr}`,
    };
  }
  const maxTokR = Number(budgets.max_token_ratio ?? 1.35);
  if (Number(cm.token_ratio) > maxTokR) {
    return {
      improved: false,
      reason: `Candidate token_ratio ${cm.token_ratio} > ${maxTokR}`,
    };
  }
  const maxDurR = Number(budgets.max_duration_ratio ?? 1.4);
  if (Number(cm.duration_ratio) > maxDurR) {
    return {
      improved: false,
      reason: `Candidate duration_ratio ${cm.duration_ratio} > ${maxDurR}`,
    };
  }

  const bVec = paretoKey(baseline);
  const cVec = paretoKey(candidate);
  if (cVec[0] < bVec[0] || cVec[1] < bVec[1]) {
    return {
      improved: false,
      reason:
        `Regression: pass_rate ${bVec[0]}->${cVec[0]}, ` +
        `trigger_f1 ${bVec[1]}->${cVec[1]}`,
    };
  }
  const qualityImproved = cVec[0] > bVec[0] || cVec[1] > bVec[1];
  if (qualityImproved) {
    return {
      improved: true,
      reason: `Pareto improvement (quality): ${JSON.stringify(bVec)} -> ${JSON.stringify(cVec)}`,
    };
  }
  if (
    cVec[2] >= bVec[2] &&
    cVec[3] >= bVec[3] &&
    (cVec[2] > bVec[2] || cVec[3] > bVec[3])
  ) {
    return {
      improved: true,
      reason: `Pareto improvement (efficiency): ${JSON.stringify(bVec)} -> ${JSON.stringify(cVec)}`,
    };
  }
  return { improved: false, reason: 'No strict Pareto improvement over baseline.' };
}

/** Collects failing assertions and missed triggers from an iteration directory. */
export function buildFailureDigest(iterationDir: string): FailureDigest {
  const failingAssertions: FailingAssertionEntry[] = [];
  if (isDirectory(iterationDir)) {
    const evalDirs = fs
      .readdirSync(iterationDir)
      .filter((n) => n.startsWith('eval-'))
      .sort();
    for (const evalName of evalDirs) {
      const evalPath = path.join(iterationDir, evalName);
      if (!isDirectory(evalPath)) {
        continue;
      }
      const trialDirs = fs
        .readdirSync(evalPath)
        .filter((n) => n.startsWith('trial-'))
        .sort();
      for (const trialName of trialDirs) {
        const gpath = path.join(evalPath, trialName, 'with_skill', 'grading.json');
        if (!isFile(gpath)) {
          continue;
        }
        const data = loadJsonStrict<{
          eval_id: string;
          trial: number;
          assertion_results?: Array<{
            id: string;
            type: string;
            passed: boolean;
            detail: string;
          }>;
        }>(gpath);
        for (const res of data.assertion_results ?? []) {
          if (!res.passed) {
            failingAssertions.push({
              eval_id: data.eval_id,
              trial: data.trial,
              assertion_id: res.id,
              type: res.type,
              detail: res.detail,
            });
          }
        }
      }
    }
  }

  const triggerMisses: TriggerRecord[] = [];
  const trigPath = path.join(iterationDir, 'trigger-results.json');
  if (isFile(trigPath)) {
    const records = loadJsonStrict<TriggerRecord[]>(trigPath);
    for (const rec of records) {
      if (Boolean(rec.should_trigger) !== Boolean(rec.triggered)) {
        triggerMisses.push(rec);
      }
    }
  }
  return {
    failing_assertions: failingAssertions,
    trigger_misses: triggerMisses,
  };
}

function validateCandidateSkill(
  root: string,
  skillMd: string,
  maxLines: number,
): { valid: boolean; reason: string } {
  const raw = fs.readFileSync(skillMd, 'utf8');
  const lineCount = raw.length === 0 ? 0 : raw.replace(/\r?\n$/, '').split(/\r?\n/).length;
  if (lineCount > maxLines) {
    return {
      valid: false,
      reason: `SKILL.md line count ${lineCount} exceeds max ${maxLines}`,
    };
  }
  const valScript = path.join(root, 'scripts', 'validate_skills.py');
  if (isFile(valScript)) {
    const proc = spawnSync('python3', ['-B', valScript, '--strict'], {
      cwd: root,
      encoding: 'utf8',
      timeout: 60_000,
      shell: false,
    });
    if (proc.error) {
      return {
        valid: false,
        reason: `validate_skills --strict failed to execute: ${proc.error.message}`,
      };
    }
    if ((proc.status ?? 1) !== 0) {
      return {
        valid: false,
        reason: `validate_skills --strict failed: ${(proc.stderr ?? '').slice(0, 160)}`,
      };
    }
  }
  return { valid: true, reason: 'ok' };
}

/** Evaluator callback invoked by `runTuningLoop`. */
export type TuningEvaluateFn = (
  iteration: number,
  split: EvalSplit,
) => BenchmarkReport | Promise<BenchmarkReport>;

/** Proposer callback invoked by `runTuningLoop`. */
export type TuningProposeFn = (
  iteration: number,
  skillText: string,
  digest: FailureDigest,
) => MutationProposal | Promise<MutationProposal>;

/** Options for `runTuningLoop`. */
export interface RunTuningLoopOptions {
  root: string;
  skillDir: string;
  workspaceDir: string;
  budgets?: PartialEvalBudgets;
  maxIterations: number;
  evaluateFn: TuningEvaluateFn;
  proposeFn: TuningProposeFn;
  schemaRoot?: string;
}

/** Executes the mutate -> validate -> benchmark -> Pareto rollback loop. */
export async function runTuningLoop(
  options: RunTuningLoopOptions,
): Promise<TuningResult> {
  const {
    root,
    skillDir,
    workspaceDir,
    budgets = {},
    maxIterations,
    evaluateFn,
    proposeFn,
    schemaRoot,
  } = options;

  const skillMd = path.join(skillDir, 'SKILL.md');
  const logPath = path.join(workspaceDir, 'mutation_log.jsonl');
  const schema = loadSchema('mutation.schema.json', schemaRoot);
  const maxLines = Math.trunc(Number(budgets.max_skill_lines ?? 250));

  let bestBench = await evaluateFn(0, 'dev');
  let bestIteration = 0;
  appendJsonl(logPath, {
    iteration: 0,
    action: 'baseline',
    benchmark: bestBench,
  });

  let accepted = 0;
  let rolledBack = 0;

  for (let step = 1; step <= maxIterations; step += 1) {
    const originalText = fs.readFileSync(skillMd, 'utf8');
    const digest = buildFailureDigest(
      path.join(workspaceDir, `iteration-${bestIteration}`),
    );
    const proposal = await proposeFn(step, originalText, digest);
    const errs = validateInstance(proposal, schema);
    if (errs.length > 0) {
      appendJsonl(logPath, {
        iteration: step,
        action: 'invalid_proposal',
        errors: errs,
      });
      continue;
    }

    if (proposal.operation === 'extract_script_candidate') {
      const draftPath = path.join(
        workspaceDir,
        `iteration-${step}-script-draft.md`,
      );
      fs.mkdirSync(workspaceDir, { recursive: true });
      fs.writeFileSync(
        draftPath,
        `# Script Extraction Draft (Iteration ${step})\n\n` +
          `Hypothesis: ${proposal.hypothesis}\n\n` +
          `${proposal.script_draft_notes ?? ''}\n`,
        'utf8',
      );
      appendJsonl(logPath, {
        iteration: step,
        action: 'draft_emitted',
        draft_path: draftPath,
        proposal,
      });
      continue;
    }

    const findStr = String(proposal.patch.find);
    const replaceStr = String(proposal.patch.replace);
    if (!originalText.includes(findStr)) {
      appendJsonl(logPath, {
        iteration: step,
        action: 'patch_not_found',
        proposal,
      });
      continue;
    }

    // Use a replacer callback so `$&`, `$$`, etc. are treated literally.
    const candidateText = originalText.replace(findStr, () => replaceStr);
    fs.writeFileSync(skillMd, candidateText, 'utf8');
    let committed = false;

    try {
      const validation = validateCandidateSkill(root, skillMd, maxLines);
      if (!validation.valid) {
        fs.writeFileSync(skillMd, originalText, 'utf8');
        rolledBack += 1;
        appendJsonl(logPath, {
          iteration: step,
          action: 'rollback_validation',
          reason: validation.reason,
          proposal,
        });
        continue;
      }

      const candDev = await evaluateFn(step, 'dev');
      const { improved, reason } = isParetoImprovement(
        bestBench,
        candDev,
        budgets,
      );
      if (!improved) {
        fs.writeFileSync(skillMd, originalText, 'utf8');
        rolledBack += 1;
        appendJsonl(logPath, {
          iteration: step,
          action: 'rollback_pareto',
          reason,
          candidate_metrics: candDev.metrics,
          proposal,
        });
        continue;
      }

      const candHoldout = await evaluateFn(step, 'holdout');
      if (candHoldout.decision.status === 'reject') {
        fs.writeFileSync(skillMd, originalText, 'utf8');
        rolledBack += 1;
        appendJsonl(logPath, {
          iteration: step,
          action: 'rollback_holdout',
          reasons: candHoldout.decision.reasons,
          proposal,
        });
        continue;
      }

      bestBench = candDev;
      bestIteration = step;
      accepted += 1;
      committed = true;
      appendJsonl(logPath, {
        iteration: step,
        action: 'accepted',
        reason,
        candidate_metrics: candDev.metrics,
        proposal,
      });
    } catch (err: unknown) {
      if (!committed) {
        fs.writeFileSync(skillMd, originalText, 'utf8');
      }
      throw err;
    }
  }

  return {
    accepted,
    rolled_back: rolledBack,
    final_benchmark: bestBench,
    log_path: logPath,
  };
}
