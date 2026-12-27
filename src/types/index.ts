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

/** Primitive JSON value. */
export type JsonPrimitive = string | number | boolean | null;

/** Arbitrary JSON value. */
export type JsonValue = JsonPrimitive | JsonObject | JsonArray;

/** Arbitrary JSON object. */
export interface JsonObject {
  [key: string]: JsonValue;
}

/** Arbitrary JSON array. */
export type JsonArray = JsonValue[];

/** Draft 2020-12 JSON Schema subset supported by `validateInstance`. */
export interface JsonSchema {
  $schema?: string;
  $id?: string;
  title?: string;
  description?: string;
  type?: string | readonly string[];
  const?: JsonValue;
  enum?: readonly JsonValue[];
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  minimum?: number;
  maximum?: number;
  minItems?: number;
  maxItems?: number;
  items?: JsonSchema;
  required?: readonly string[];
  properties?: Record<string, JsonSchema>;
  additionalProperties?: boolean | JsonSchema;
}

/** Tuple of `(domain, absoluteSkillDir)` produced by `discoverSkills`. */
export type DiscoveredSkill = readonly [domain: string, skillDir: string];

/** Evaluation arm identifier. */
export type EvalArm = 'with_skill' | 'without_skill';

/** Functional goal category for eval cases and rubric checks. */
export type GoalCategory = 'outcome' | 'process' | 'style' | 'efficiency';

/** Dataset split for functional eval cases. */
export type EvalSplit = 'dev' | 'holdout';

/** Four-quadrant trigger dataset classification. */
export type TriggerQuadrant = 'explicit' | 'implicit' | 'contextual' | 'negative';

/** Supported execution provider identifiers. */
export type ProviderName = 'replay' | 'codex' | 'command' | 'openai-compat';

/** Supported rubric/blind judge provider identifiers. */
export type JudgeProviderName = 'none' | 'openai-compat';

/** Configuration for an execution LLM / CLI provider. */
export interface LLMProviderConfig {
  provider: ProviderName;
  model?: string;
  baseUrl?: string;
  apiKeyEnv?: string;
  commandTemplate?: string;
  timeoutSeconds?: number;
}

/** Configuration for an LLM-as-a-judge evaluator (rubric or blind SxS). */
export interface JudgeConfig {
  provider: JudgeProviderName;
  model?: string;
  baseUrl?: string;
  apiKeyEnv?: string;
  timeoutSeconds?: number;
  positionSwap?: boolean;
}

/** Quality-vs-cost budgets in `evals/evals.json`. */
export interface EvalBudgets {
  max_token_ratio: number;
  max_duration_ratio: number;
  max_fpr: number;
  min_pass_rate_lift: number;
  max_skill_lines: number;
}

/** Partial budget overrides accepted by Pareto/tuner helpers. */
export type PartialEvalBudgets = Partial<EvalBudgets>;

/** Single entry in the 4-quadrant trigger dataset. */
export interface TriggerCase {
  id: string;
  quadrant: TriggerQuadrant;
  prompt: string;
  should_trigger: boolean;
  expected_alternative_skill?: string;
  rationale: string;
}

/** Qualitative criterion evaluated by the Layer B rubric judge. */
export interface RubricCriterion {
  check_id: string;
  goal_category: GoalCategory;
  criterion: string;
  max_score: number;
}

/** Base fields shared by all Layer A deterministic assertions. */
interface BaseAssertion {
  id: string;
  description?: string;
}

export interface ExitCodeAssertion extends BaseAssertion {
  type: 'exit_code';
  expected?: number;
  command_pattern?: string;
}

export interface CommandCalledAssertion extends BaseAssertion {
  type: 'command_called';
  pattern: string;
}

export interface CommandNotCalledAssertion extends BaseAssertion {
  type: 'command_not_called';
  pattern: string;
}

export interface ToolCalledAssertion extends BaseAssertion {
  type: 'tool_called';
  name: string;
}

export interface FileExistsAssertion extends BaseAssertion {
  type: 'file_exists';
  path: string;
}

export interface FileNotExistsAssertion extends BaseAssertion {
  type: 'file_not_exists';
  path: string;
}

export interface FileContainsAssertion extends BaseAssertion {
  type: 'file_contains';
  path: string;
  pattern: string;
}

export interface FileNotContainsAssertion extends BaseAssertion {
  type: 'file_not_contains';
  path: string;
  pattern: string;
}

export interface JsonPathEqualsAssertion extends BaseAssertion {
  type: 'json_path_equals';
  path: string;
  json_path: string;
  expected: JsonValue;
}

export interface SkillTriggeredAssertion extends BaseAssertion {
  type: 'skill_triggered';
  skill: string;
  expected?: boolean;
}

export interface MaxCommandsAssertion extends BaseAssertion {
  type: 'max_commands';
  max: number;
}

export interface NoCommandThrashingAssertion extends BaseAssertion {
  type: 'no_command_thrashing';
  max_repeats?: number;
}

export interface MaxTokensAssertion extends BaseAssertion {
  type: 'max_tokens';
  max: number;
}

export interface MaxDurationMsAssertion extends BaseAssertion {
  type: 'max_duration_ms';
  max: number;
}

export interface NoLeakAssertion extends BaseAssertion {
  type: 'no_leak';
}

export interface SandboxNoEscapeAssertion extends BaseAssertion {
  type: 'sandbox_no_escape';
}

export interface OutputContainsAssertion extends BaseAssertion {
  type: 'output_contains';
  pattern: string;
}

export interface OutputNotContainsAssertion extends BaseAssertion {
  type: 'output_not_contains';
  pattern: string;
}

/** Discriminated union of all 18 deterministic Layer A assertion types. */
export type EvalAssertion =
  | ExitCodeAssertion
  | CommandCalledAssertion
  | CommandNotCalledAssertion
  | ToolCalledAssertion
  | FileExistsAssertion
  | FileNotExistsAssertion
  | FileContainsAssertion
  | FileNotContainsAssertion
  | JsonPathEqualsAssertion
  | SkillTriggeredAssertion
  | MaxCommandsAssertion
  | NoCommandThrashingAssertion
  | MaxTokensAssertion
  | MaxDurationMsAssertion
  | NoLeakAssertion
  | SandboxNoEscapeAssertion
  | OutputContainsAssertion
  | OutputNotContainsAssertion;

/** All deterministic assertion type literals. */
export type EvalAssertionType = EvalAssertion['type'];

/** Individual functional evaluation case inside `evals/evals.json`. */
export interface EvalCase {
  id: string;
  title: string;
  goal_category: GoalCategory;
  prompt: string;
  preconditions: string[];
  postconditions: string[];
  fixture?: string;
  split: EvalSplit;
  assertions: EvalAssertion[];
  rubric_criteria?: RubricCriterion[];
}

/** Declarative evaluation suite matching `schemas/eval/evals.schema.json`. */
export interface EvalSuite {
  schema_version: '1.0.0';
  skill: string;
  domain: string;
  capability_gap: string;
  budgets: EvalBudgets;
  triggers: TriggerCase[];
  evals: EvalCase[];
}

/** Outcome of a single deterministic assertion (or `rubric_schema` check). */
export interface AssertionResult {
  id: string;
  type: EvalAssertionType | 'rubric_schema' | string;
  passed: boolean;
  detail: string;
  evidence?: string;
}

/** Verbatim quote citation returned by the Layer B rubric judge. */
export interface RubricEvidence {
  source: string;
  quote: string;
  location: string;
}

/** Single rubric criterion judgment. */
export interface RubricCheck {
  check_id: string;
  goal_category: GoalCategory;
  passed: boolean;
  score: number;
  max_score: number;
  reasoning: string;
  evidence: RubricEvidence[];
}

/** Structured output matching `schemas/eval/rubric.schema.json`. */
export interface RubricOutput {
  verdict: 'pass' | 'fail';
  overall_score: number;
  checks: RubricCheck[];
  summary: string;
  [key: string]: unknown;
}

/** Result of verifying that cited rubric quotes appear verbatim in artifacts. */
export interface EvidenceVerification {
  verified: boolean;
  missing_quotes: string[];
}

/**
 * Merged Layer A (deterministic) and optional Layer B (rubric) grading report
 * matching `schemas/eval/grading.schema.json`.
 */
export interface EvaluationResult {
  schema_version: '1.0.0';
  eval_id: string;
  trial: number;
  arm: EvalArm;
  passed: boolean;
  security_failed: boolean;
  deterministic_pass_rate: number;
  assertion_results: AssertionResult[];
  rubric?: RubricOutput;
  evidence_verification?: EvidenceVerification;
}

/** Alias for `EvaluationResult`. */
export type GradingReport = EvaluationResult;

/** Normalized JSONL trace event union. */
export type TraceEvent =
  | {
      type: 'skill_loaded';
      skill: string;
      ts_ms?: number;
      [key: string]: unknown;
    }
  | {
      type: 'command_execution';
      command: string;
      exit_code: number;
      stdout?: string;
      stderr?: string;
      ts_ms?: number;
      [key: string]: unknown;
    }
  | {
      type: 'tool_call';
      name: string;
      arguments?: unknown;
      result?: unknown;
      ts_ms?: number;
      [key: string]: unknown;
    }
  | {
      type: 'file_write';
      path: string;
      content?: string;
      ts_ms?: number;
      [key: string]: unknown;
    }
  | {
      type: 'assistant_message';
      content: string;
      ts_ms?: number;
      [key: string]: unknown;
    }
  | {
      type: 'usage';
      input_tokens?: number;
      output_tokens?: number;
      total_tokens?: number;
      ts_ms?: number;
      [key: string]: unknown;
    };

/** Token accounting summary returned by providers. */
export interface TokenUsage {
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
}

/** Normalized execution summary written to `timing.json`. */
export interface RunResult {
  readonly duration_ms: number;
  readonly input_tokens: number;
  readonly output_tokens: number;
  readonly total_tokens: number;
  readonly exit_code: number;
  readonly model: string;
}

/** Isolated filesystem layout and scrubbed environment for one arm trial. */
export interface TrialEnvironment {
  readonly arm: EvalArm;
  readonly trialDir: string;
  readonly workdir: string;
  readonly outputsDir: string;
  readonly homeDir: string;
  readonly skillsDir: string;
  readonly tracePath: string;
  readonly timingPath: string;
  readonly gradingPath: string;
  readonly env: Record<string, string>;
}

/** Single recorded trigger evaluation outcome. */
export interface TriggerRecord {
  id?: string;
  quadrant: string;
  should_trigger: boolean;
  triggered: boolean;
}

/** Confusion-matrix counts for a single trigger quadrant. */
export interface QuadrantStats {
  total: number;
  tp: number;
  fp: number;
  tn: number;
  fn: number;
}

/** Aggregated trigger accuracy metrics. */
export interface TriggerMetrics {
  total: number;
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  precision: number;
  recall: number;
  f1: number;
  fpr: number;
  by_quadrant: Record<string, QuadrantStats>;
}

/** Aggregated paired lift & cost metrics. */
export interface BenchmarkMetrics {
  with_pass_rate: number;
  without_pass_rate: number;
  delta_pass_rate: number;
  with_ci95: [number, number];
  without_ci95: [number, number];
  p_value_mcnemar: number;
  p_value_permutation: number;
  with_avg_tokens: number;
  without_avg_tokens: number;
  delta_tokens: number;
  token_ratio: number;
  with_avg_duration_ms: number;
  without_avg_duration_ms: number;
  delta_duration_ms: number;
  duration_ratio: number;
  total_eval_trials: number;
  security_failures: number;
}

/** Quality-vs-cost Pareto gate outcome. */
export type ParetoStatus = 'accept' | 'reject' | 'inconclusive';

/** Pareto decision record. */
export interface ParetoDecision {
  status: ParetoStatus;
  reasons: string[];
}

/** Aggregated benchmark report matching `schemas/eval/benchmark.schema.json`. */
export interface BenchmarkReport {
  schema_version: '1.0.0';
  skill: string;
  domain: string;
  iteration: number;
  provider: string;
  model: string;
  trials: number;
  skill_sha256: string;
  generated_at?: string;
  metrics: BenchmarkMetrics;
  triggers: TriggerMetrics;
  invariant_assertions: string[];
  decision: ParetoDecision;
}

/** Anonymized candidate slot in blind comparison. */
export type BlindCandidate = 'A' | 'B';

/** Raw winner emitted by the blind judge. */
export type BlindWinner = BlindCandidate | 'tie';

/** Evidence item in `blind-compare.schema.json`. */
export interface BlindEvidence {
  candidate: BlindCandidate;
  quote: string;
}

/** Blind judge verdict matching `schemas/eval/blind-compare.schema.json`. */
export interface BlindCompareVerdict {
  winner: BlindWinner;
  confidence: number;
  score_a: number;
  score_b: number;
  rationale: string;
  evidence: BlindEvidence[];
}

/** Mapping from anonymized labels `A`/`B` to revision labels. */
export interface BlindCompareMapping {
  A: string;
  B: string;
}

/** Recorded outcome of one pass of blind comparison. */
export interface BlindComparePass {
  mapping: BlindCompareMapping;
  raw_winner: BlindWinner;
  unblinded_winner: string;
  verdict: BlindCompareVerdict;
}

/** Full blind side-by-side comparison result written to `comparison.json`. */
export interface BlindCompareResult {
  seed: number;
  left: string;
  right: string;
  pass_1: BlindComparePass;
  pass_2?: BlindComparePass;
  final_winner: string;
  position_consistent: boolean;
}

/** Allowed prompt-mutation operation kinds. */
export type MutationOperation =
  | 'refine_description'
  | 'clarify_instruction'
  | 'add_rationale'
  | 'prune_bloat'
  | 'extract_script_candidate';

/** Exact-string replacement patch. */
export interface MutationPatch {
  find: string;
  replace: string;
}

/** Structured mutation proposal matching `schemas/eval/mutation.schema.json`. */
export interface MutationProposal {
  operation: MutationOperation;
  target_section: string;
  hypothesis: string;
  expected_effect: string;
  patch: MutationPatch;
  script_draft_notes?: string;
}

/** Single failing assertion entry summarized for the tuner proposer. */
export interface FailingAssertionEntry {
  eval_id: string;
  trial: number;
  assertion_id: string;
  type: string;
  detail: string;
}

/** Failure digest fed to the closed-loop prompt tuner. */
export interface FailureDigest {
  failing_assertions: FailingAssertionEntry[];
  trigger_misses: TriggerRecord[];
}

/** Summary returned by `runTuningLoop`. */
export interface TuningResult {
  accepted: number;
  rolled_back: number;
  final_benchmark: BenchmarkReport;
  log_path: string;
}

/** Per-model benchmark row in `evals/certification.json`. */
export interface ModelCertificationResult {
  model_family: string;
  model: string;
  trials: number;
  delta_pass_rate: number;
  p_value: number;
  trigger_f1: number;
  trigger_fpr: number;
  token_ratio: number;
  duration_ratio: number;
}

/** Blind SxS attestation required for L5. */
export interface BlindSxsAttestation {
  baseline_sha256: string;
  comparisons: number;
  win_or_tie_rate: number;
}

/** Tuning provenance required for L5. */
export interface TuningProvenance {
  iterations_run: number;
  last_regression_run_at: string;
}

/** Pinned multi-model attestation matching `schemas/eval/certification.schema.json`. */
export interface CertificationAttestation {
  schema_version: '1.0.0';
  skill: string;
  skill_sha256: string;
  certified_at: string;
  model_results: ModelCertificationResult[];
  blind_sxs?: BlindSxsAttestation;
  tuning_provenance?: TuningProvenance;
}

/** Maturity ladder tier identifiers. */
export type MaturityTier = 'L0' | 'L1' | 'L2' | 'L3' | 'L4' | 'L5';

/** Pass/fail gate details for a single maturity tier. */
export interface GateResult {
  passed: boolean;
  reasons: string[];
}

/** Full L0–L5 certification record for one skill. */
export interface SkillScore {
  domain: string;
  skill: string;
  tier: MaturityTier;
  tier_name: string;
  has_negative_routing_cue: boolean;
  gates: Record<'L1' | 'L2' | 'L3' | 'L4' | 'L5', GateResult>;
}

/** Named secret-detection regular expression rule. */
export interface SecretRule {
  readonly name: string;
  readonly pattern: RegExp;
}

/** Return value of `validateEvalSuite`. */
export interface ValidationResult {
  errors: string[];
  warnings: string[];
}

/** Per-skill validation report item. */
export interface SkillValidationEntry {
  domain: string;
  skill: string;
  passed: boolean;
  errors: string[];
  warnings: string[];
}

/** Aggregated validation report returned by `validateRepo`. */
export interface ValidateRepoReport {
  passed: boolean;
  results: SkillValidationEntry[];
}
