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

/**
 * High-level SDK evaluation engine orchestrating isolation, provider execution,
 * dual-layer grading, trigger checks, aggregation, validation, and scoring.
 */

import fs from 'node:fs';
import path from 'node:path';

import { aggregateIteration } from './benchmark.js';
import { ValidationError } from './errors.js';
import {
  gradeTrialDeterministic,
  loadLeakRules,
} from './grader-deterministic.js';
import { gradeTrialRubric } from './grader-rubric.js';
import { prepareTrialEnv } from './isolation.js';
import { runSecurityChecks, scoreSkill } from './maturity.js';
import { loadTrace, providerEnvKeys, runProvider } from './providers.js';
import { validateEvalSuite } from './schema-check.js';
import type {
  BenchmarkReport,
  DiscoveredSkill,
  EvalArm,
  EvalSplit,
  EvalSuite,
  JudgeConfig,
  LLMProviderConfig,
  SecretRule,
  SkillScore,
  SkillValidationEntry,
  TriggerRecord,
  ValidateRepoReport,
} from './types/index.js';
import {
  discoverSkills,
  isDirectory,
  isFile,
  loadJsonStrict,
  resolveSkill,
  writeJson,
} from './utils.js';

/** Resolves a single skill selector or discovers all skills under `root`. */
export function selectSkills(
  root: string,
  skillSelector?: string | null,
  requireEvals = false,
): DiscoveredSkill[] {
  if (skillSelector) {
    const resolved = resolveSkill(root, skillSelector);
    if (resolved === null) {
      throw new ValidationError(`Unknown skill: ${skillSelector}`);
    }
    return [resolved];
  }
  const items = discoverSkills(root);
  if (requireEvals) {
    return items.filter(([, skillDir]) =>
      isFile(path.join(skillDir, 'evals', 'evals.json')),
    );
  }
  return items;
}

/** Options for `validateRepo`. */
export interface ValidateRepoOptions {
  skill?: string | null;
  strict?: boolean;
  security?: boolean;
  securityScript?: string | null;
}

/** Validates `evals/evals.json` contracts for selected or all opted-in skills. */
export function validateRepo(
  root: string,
  options: ValidateRepoOptions = {},
): ValidateRepoReport {
  const {
    skill = null,
    strict = false,
    security = false,
    securityScript = null,
  } = options;
  const targets = selectSkills(root, skill, !skill);
  const results: SkillValidationEntry[] = [];
  let failed = false;
  const secScriptPath = securityScript ? path.resolve(securityScript) : null;

  for (const [domain, skillDir] of targets) {
    const { errors, warnings } = validateEvalSuite(domain, skillDir);
    if (security) {
      const sec = runSecurityChecks(root, skillDir, {
        securityScript: secScriptPath,
      });
      if (!sec.passed) {
        errors.push(...sec.reasons);
      }
    }
    const ok = errors.length === 0 && (warnings.length === 0 || !strict);
    if (!ok) {
      failed = true;
    }
    results.push({
      domain,
      skill: path.basename(skillDir),
      passed: ok,
      errors,
      warnings,
    });
  }
  return { passed: !failed, results };
}

/** Options for `runAndGradeIteration`. */
export interface RunIterationOptions {
  domain: string;
  skillDir: string;
  suite: EvalSuite;
  iterationDir: string;
  iteration: number;
  providerConfig: LLMProviderConfig;
  trials: number;
  split?: EvalSplit | 'all';
  judge?: JudgeConfig;
  seed?: number;
  extraLeakRules?: readonly SecretRule[];
}

/** Executes both arms, grades every trial, and writes `benchmark.json` + HTML. */
export async function runAndGradeIteration(
  options: RunIterationOptions,
): Promise<BenchmarkReport> {
  const {
    domain,
    skillDir,
    suite,
    iterationDir,
    iteration,
    providerConfig,
    trials,
    split = 'all',
    judge = { provider: 'none' },
    seed = 42,
    extraLeakRules = [],
  } = options;

  if (trials < 1) {
    throw new ValidationError('--trials must be >= 1');
  }
  if (iteration < 0) {
    throw new ValidationError('--iteration must be >= 0');
  }

  fs.mkdirSync(iterationDir, { recursive: true });
  const leakRules = loadLeakRules(extraLeakRules);
  const cases = suite.evals.filter(
    (c) => split === 'all' || c.split === split,
  );
  const extraEnv = providerEnvKeys(providerConfig.provider);
  const arms: readonly EvalArm[] = ['without_skill', 'with_skill'];

  for (const evalCase of cases) {
    const fixtureDir = evalCase.fixture
      ? path.join(skillDir, 'evals', 'fixtures', evalCase.fixture)
      : null;
    for (let trial = 1; trial <= trials; trial += 1) {
      for (const arm of arms) {
        const trialEnv = prepareTrialEnv({
          iterationDir,
          evalId: evalCase.id,
          trial,
          arm,
          skillDir,
          fixtureDir,
          extraEnvKeys: extraEnv,
        });

        await runProvider({
          ...providerConfig,
          skillDir,
          evalId: evalCase.id,
          prompt: evalCase.prompt,
          trialEnv,
        });

        const grading = gradeTrialDeterministic(
          evalCase,
          trial,
          arm,
          trialEnv.trialDir,
          leakRules,
        );

        const rubricFixture = path.join(
          skillDir,
          'evals',
          'replay',
          `${evalCase.id}.${arm}.rubric.json`,
        );
        const { rubric, evidenceVerification, schemaErrors } =
          await gradeTrialRubric({
            skillDir,
            evalCase,
            trialDir: trialEnv.trialDir,
            judge,
            fixtureRubricPath:
              providerConfig.provider === 'replay' ? rubricFixture : null,
          });

        if (rubric !== null) {
          grading.rubric = rubric;
        }
        if (evidenceVerification !== null) {
          grading.evidence_verification = evidenceVerification;
        }
        if (schemaErrors.length > 0) {
          grading.passed = false;
          grading.assertion_results.push({
            id: 'rubric_schema',
            type: 'rubric_schema',
            passed: false,
            detail: schemaErrors.join('; '),
          });
        } else if (rubric !== null) {
          if (
            rubric.verdict !== 'pass' ||
            (evidenceVerification !== null && !evidenceVerification.verified)
          ) {
            grading.passed = false;
          }
        }
        writeJson(trialEnv.gradingPath, grading);
      }
    }
  }

  // Trigger evaluation.
  let triggerRecords: TriggerRecord[] = [];
  if (providerConfig.provider === 'replay') {
    const trigFixture = path.join(skillDir, 'evals', 'replay', 'triggers.json');
    if (isFile(trigFixture)) {
      triggerRecords = loadJsonStrict<TriggerRecord[]>(trigFixture);
    }
  } else if (
    providerConfig.provider === 'codex' ||
    providerConfig.provider === 'command'
  ) {
    const skillName = path.basename(skillDir);
    for (const trig of suite.triggers ?? []) {
      const trialEnv = prepareTrialEnv({
        iterationDir: path.join(iterationDir, '_triggers'),
        evalId: trig.id,
        trial: 1,
        arm: 'with_skill',
        skillDir,
        extraEnvKeys: extraEnv,
      });
      await runProvider({
        ...providerConfig,
        skillDir,
        evalId: trig.id,
        prompt: trig.prompt,
        trialEnv,
      });
      const events = loadTrace(trialEnv.tracePath);
      const triggered = events.some(
        (ev) => ev.type === 'skill_loaded' && ev.skill === skillName,
      );
      triggerRecords.push({
        id: trig.id,
        quadrant: trig.quadrant,
        should_trigger: trig.should_trigger,
        triggered,
      });
    }
  }
  writeJson(path.join(iterationDir, 'trigger-results.json'), triggerRecords);

  return aggregateIteration({
    skillDir,
    domain,
    suite,
    iterationDir,
    iteration,
    provider: providerConfig.provider,
    model: providerConfig.model || providerConfig.provider,
    trials,
    seed,
  });
}

/** Options for `runSkillEval`. */
export interface RunSkillEvalOptions {
  root: string;
  skill: string;
  workspaceRoot: string;
  providerConfig: LLMProviderConfig;
  trials?: number;
  iteration?: number;
  split?: EvalSplit | 'all';
  judge?: JudgeConfig;
  seed?: number;
  extraLeakRules?: readonly SecretRule[];
}

/** Validates, resolves, executes, and benchmarks a single skill in `root`. */
export async function runSkillEval(
  options: RunSkillEvalOptions,
): Promise<{
  domain: string;
  skillDir: string;
  iterationDir: string;
  report: BenchmarkReport;
}> {
  const {
    root,
    skill,
    workspaceRoot,
    providerConfig,
    trials = 1,
    iteration = 1,
    split = 'all',
    judge,
    seed = 42,
    extraLeakRules,
  } = options;

  if (trials < 1) {
    throw new ValidationError('--trials must be >= 1');
  }
  if (iteration < 0) {
    throw new ValidationError('--iteration must be >= 0');
  }
  const resolved = resolveSkill(root, skill);
  if (resolved === null) {
    throw new ValidationError(`Unknown skill: ${skill}`);
  }
  const [domain, skillDir] = resolved;
  const { errors } = validateEvalSuite(domain, skillDir);
  if (errors.length > 0) {
    throw new ValidationError(
      `Invalid eval suite for ${skill}: ${JSON.stringify(errors)}`,
      errors,
    );
  }
  const suite = loadJsonStrict<EvalSuite>(
    path.join(skillDir, 'evals', 'evals.json'),
  );
  const iterationDir = path.join(
    workspaceRoot,
    domain,
    `${path.basename(skillDir)}-workspace`,
    `iteration-${iteration}`,
  );
  const report = await runAndGradeIteration({
    domain,
    skillDir,
    suite,
    iterationDir,
    iteration,
    providerConfig,
    trials,
    split,
    judge,
    seed,
    extraLeakRules,
  });
  return { domain, skillDir, iterationDir, report };
}

/** Re-grades an existing iteration directory deterministically. */
export function gradeIteration(
  root: string,
  skill: string,
  iterationDir: string,
  extraLeakRules: readonly SecretRule[] = [],
): number {
  const resolved = resolveSkill(root, skill);
  if (resolved === null) {
    throw new ValidationError(`Unknown skill: ${skill}`);
  }
  const [, skillDir] = resolved;
  const suite = loadJsonStrict<EvalSuite>(
    path.join(skillDir, 'evals', 'evals.json'),
  );
  const casesById = new Map(suite.evals.map((c) => [c.id, c]));
  const leakRules = loadLeakRules(extraLeakRules);
  let graded = 0;

  if (!isDirectory(iterationDir)) {
    return 0;
  }

  for (const evalName of fs.readdirSync(iterationDir).sort()) {
    if (!evalName.startsWith('eval-')) {
      continue;
    }
    const evalPath = path.join(iterationDir, evalName);
    if (!isDirectory(evalPath)) {
      continue;
    }
    const evalCase = casesById.get(evalName.slice('eval-'.length));
    if (!evalCase) {
      continue;
    }
    for (const trialName of fs.readdirSync(evalPath).sort()) {
      if (!trialName.startsWith('trial-')) {
        continue;
      }
      const trialPath = path.join(evalPath, trialName);
      if (!isDirectory(trialPath)) {
        continue;
      }
      const trialStr = trialName.slice('trial-'.length);
      if (!/^\d+$/.test(trialStr)) {
        continue;
      }
      const trialNum = Number.parseInt(trialStr, 10);
      for (const arm of ['without_skill', 'with_skill'] as const) {
        const armDir = path.join(trialPath, arm);
        if (!isDirectory(armDir)) {
          continue;
        }
        const res = gradeTrialDeterministic(
          evalCase,
          trialNum,
          arm,
          armDir,
          leakRules,
        );
        writeJson(path.join(armDir, 'grading.json'), res);
        graded += 1;
      }
    }
  }
  return graded;
}

/** Aggregates an already-graded iteration directory for a skill. */
export function benchmarkIteration(options: {
  root: string;
  skill: string;
  iterationDir: string;
  iteration?: number;
  provider?: string;
  model?: string;
  trials?: number;
  seed?: number;
}): BenchmarkReport {
  const {
    root,
    skill,
    iterationDir,
    iteration = 1,
    provider = 'replay',
    model = 'unknown',
    trials = 1,
    seed = 42,
  } = options;
  if (trials < 1) {
    throw new ValidationError('--trials must be >= 1');
  }
  if (iteration < 0) {
    throw new ValidationError('--iteration must be >= 0');
  }
  const resolved = resolveSkill(root, skill);
  if (resolved === null) {
    throw new ValidationError(`Unknown skill: ${skill}`);
  }
  const [domain, skillDir] = resolved;
  const suite = loadJsonStrict<EvalSuite>(
    path.join(skillDir, 'evals', 'evals.json'),
  );
  return aggregateIteration({
    skillDir,
    domain,
    suite,
    iterationDir,
    iteration,
    provider,
    model,
    trials,
    seed,
  });
}

/** Options for `scoreRepo`. */
export interface ScoreRepoOptions {
  skill?: string | null;
  skipAstGate?: boolean;
  securityScript?: string | null;
  now?: Date;
}

/** Scores selected or all skills in `root` on the L0–L5 certification ladder. */
export function scoreRepo(
  root: string,
  options: ScoreRepoOptions = {},
): { total: number; tier_counts: Record<string, number>; skills: SkillScore[] } {
  const {
    skill = null,
    skipAstGate = false,
    securityScript = null,
    now,
  } = options;
  const targets = selectSkills(root, skill, false);
  const secScriptPath = securityScript ? path.resolve(securityScript) : null;
  const scores = targets.map(([domain, skillDir]) =>
    scoreSkill(root, domain, skillDir, {
      runAstGate: !skipAstGate,
      securityScript: secScriptPath,
      now,
    }),
  );
  const countMap = new Map<string, number>();
  for (const s of scores) {
    countMap.set(s.tier, (countMap.get(s.tier) ?? 0) + 1);
  }
  const tierCounts: Record<string, number> = {};
  for (const tier of Array.from(countMap.keys()).sort()) {
    tierCounts[tier] = countMap.get(tier)!;
  }
  return { total: scores.length, tier_counts: tierCounts, skills: scores };
}
