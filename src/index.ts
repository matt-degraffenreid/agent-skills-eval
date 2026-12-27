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

/** Public SDK exports for `@matt-degraffenreid/agent-skills-eval`. */

export * from './types/index.js';
export {
  CliUsageError,
  EvalError,
  ProviderError,
  ValidationError,
  formatError,
} from './errors.js';
export {
  DEFAULT_WORKSPACE_DIR,
  FRAMEWORK_ROOT,
  compilePattern,
  discoverSkills,
  isPathInside,
  jsonEqual,
  loadJsonStrict,
  mulberry32,
  parseJsonStrict,
  resolveFrameworkRoot,
  resolveSkill,
  roundTo,
  sha256File,
  sha256String,
  splitShellArgs,
  stringifyJsonStrict,
  writeJson,
} from './utils.js';
export {
  QUADRANTS,
  loadSchema,
  validateEvalSuite,
  validateInstance,
} from './schema-check.js';
export {
  DEFAULT_ENV_ALLOWLIST,
  buildScrubbedEnv,
  copyFixtureSafely,
  prepareTrialEnv,
  type PrepareTrialEnvOptions,
} from './isolation.js';
export {
  callOpenAICompat,
  loadTrace,
  normalizeCodexStream,
  providerEnvKeys,
  runCodex,
  runCommand,
  runProvider,
  runReplay,
  type OpenAICompatOptions,
  type RunProviderOptions,
} from './providers.js';
export {
  SECURITY_ASSERTION_TYPES,
  buildExtendedSecretRules,
  evaluateAssertion,
  gradeTrialDeterministic,
  loadLeakRules,
  resolveJsonPath,
  type GradeableEvalCase,
} from './grader-deterministic.js';
export {
  buildRubricPrompt,
  gradeTrialRubric,
  verifyRubricEvidence,
  type GradeTrialRubricOptions,
  type RubricGradeResult,
} from './grader-rubric.js';
export {
  assignBlindLabels,
  buildBlindJudgePrompt,
  compareBlind,
  stripIdentifyingMetadata,
  type BlindJudgeFn,
  type CompareBlindOptions,
} from './blind-compare.js';
export {
  DEFAULT_BUDGETS,
  aggregateIteration,
  aggregateTriggers,
  decidePareto,
  exactMcNemarPvalue,
  pairedPermutationPvalue,
  renderHtmlReport,
  wilsonCi95,
  type AggregateIterationOptions,
  type ParetoMetricsInput,
  type ParetoTriggersInput,
} from './benchmark.js';
export {
  parseFrontmatter,
  runSecurityChecks,
  scoreSkill,
  type ScoreSkillOptions,
  type SecurityCheckOptions,
} from './maturity.js';
export {
  buildFailureDigest,
  isParetoImprovement,
  paretoKey,
  runTuningLoop,
  type RunTuningLoopOptions,
  type TuningEvaluateFn,
  type TuningProposeFn,
} from './tuner.js';
export {
  benchmarkIteration,
  gradeIteration,
  runAndGradeIteration,
  runSkillEval,
  scoreRepo,
  selectSkills,
  validateRepo,
  type RunIterationOptions,
  type RunSkillEvalOptions,
  type ScoreRepoOptions,
  type ValidateRepoOptions,
} from './evaluator.js';
export { runCli, type CliIo } from './cli.js';
