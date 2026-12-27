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

/** Unified CLI for validating, running, grading, benchmarking, and tuning skills. */

import fs from 'node:fs';
import path from 'node:path';
import { type ParseArgsConfig, parseArgs } from 'node:util';

import { buildBlindJudgePrompt, compareBlind } from './blind-compare.js';
import { CliUsageError, formatError } from './errors.js';
import {
  benchmarkIteration,
  gradeIteration,
  runAndGradeIteration,
  runSkillEval,
  scoreRepo,
  validateRepo,
} from './evaluator.js';
import { callOpenAICompat } from './providers.js';
import { loadSchema } from './schema-check.js';
import { runTuningLoop } from './tuner.js';
import type {
  BlindCompareVerdict,
  EvalSplit,
  EvalSuite,
  JudgeProviderName,
  MutationProposal,
  ProviderName,
} from './types/index.js';
import {
  DEFAULT_WORKSPACE_DIR,
  isDirectory,
  loadJsonStrict,
  parseJsonStrict,
  resolveSkill,
  stringifyJsonStrict,
} from './utils.js';

/** Optional I/O and working-directory overrides for embedding/testing `runCli`. */
export interface CliIo {
  stdout?: (chunk: string) => void;
  stderr?: (chunk: string) => void;
  cwd?: string;
}

const MAIN_HELP = `Usage: agent-skills-eval [--repo <dir>] <command> [options]

Agent skill evaluation, lift benchmarking, and L1-L5 scoring.

Commands:
  validate   Validate evals/evals.json schemas (and optional L3 security checks)
  run        Execute side-by-side eval arms (with_skill vs without_skill)
  grade      Re-grade an existing iteration directory
  benchmark  Aggregate benchmark.json + report.html
  compare    Blind side-by-side comparison between two trial directories
  score      Compute L0-L5 maturity scorecard
  tune       Closed-loop SKILL.md prompt tuner with Pareto rollback

Global options:
  --repo <dir>   Target skill repository root (defaults to current working directory)
  -h, --help     Show help
`;

function emit(
  writeOut: (chunk: string) => void,
  payload: unknown,
  asJson: boolean,
  text: string,
): void {
  if (asJson) {
    writeOut(`${stringifyJsonStrict(payload, 2)}\n`);
  } else {
    writeOut(`${text.replace(/\n+$/, '')}\n`);
  }
}

function parseSubArgs<T extends NonNullable<ParseArgsConfig['options']>>(
  args: readonly string[],
  options: T,
) {
  try {
    return parseArgs({
      args: [...args],
      options: {
        ...options,
        help: { type: 'boolean', short: 'h', default: false },
      },
      strict: true,
      allowPositionals: false,
    });
  } catch (err: unknown) {
    throw new CliUsageError(formatError(err), { cause: err });
  }
}

function requireString(value: string | boolean | undefined, flag: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new CliUsageError(`Missing required option: ${flag}`);
  }
  return value;
}

function parseIntFlag(
  value: string | boolean | undefined,
  flag: string,
  fallback: number,
): number {
  if (value === undefined) {
    return fallback;
  }
  if (typeof value !== 'string' || !/^-?\d+$/.test(value.trim())) {
    throw new CliUsageError(`${flag} must be an integer, got: ${String(value)}`);
  }
  return Number.parseInt(value.trim(), 10);
}

function parseChoice<T extends string>(
  value: string | boolean | undefined,
  flag: string,
  choices: readonly T[],
  fallback: T,
): T {
  if (value === undefined) {
    return fallback;
  }
  if (typeof value === 'string' && (choices as readonly string[]).includes(value)) {
    return value as T;
  }
  throw new CliUsageError(
    `${flag} must be one of ${choices.join(', ')}; got ${String(value)}`,
  );
}

function extractRepoArg(argv: readonly string[]): {
  repoArg: string | null;
  rest: string[];
} {
  let repoArg: string | null = null;
  const rest: string[] = [];
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]!;
    if (token === '--repo') {
      if (i + 1 >= argv.length) {
        throw new CliUsageError('--repo requires a directory path');
      }
      repoArg = argv[i + 1]!;
      i += 1;
    } else if (token.startsWith('--repo=')) {
      repoArg = token.slice('--repo='.length);
    } else {
      rest.push(token);
    }
  }
  return { repoArg, rest };
}

function formatPct(value: number, signed = false): string {
  const pct = (value * 100).toFixed(2);
  return signed && value >= 0 ? `+${pct}%` : `${pct}%`;
}

function cmdValidate(
  args: readonly string[],
  root: string,
  writeOut: (chunk: string) => void,
): number {
  const { values } = parseSubArgs(args, {
    skill: { type: 'string' },
    strict: { type: 'boolean', default: false },
    security: { type: 'boolean', default: false },
    'security-script': { type: 'string', default: '' },
    json: { type: 'boolean', default: false },
  });
  if (values.help) {
    writeOut(
      'Usage: agent-skills-eval validate [--repo <dir>] [--skill <name>] [--strict] [--security] [--security-script <path>] [--json]\n',
    );
    return 0;
  }
  const report = validateRepo(root, {
    skill: values.skill ?? null,
    strict: Boolean(values.strict),
    security: Boolean(values.security),
    securityScript: values['security-script'] || null,
  });
  const lines = [`Validated ${report.results.length} skill eval suite(s).`];
  for (const item of report.results) {
    const tag = item.passed ? 'PASS' : 'FAIL';
    lines.push(`  [${tag}] ${item.domain}/${item.skill}`);
    for (const err of item.errors) {
      lines.push(`    ERROR: ${err}`);
    }
    for (const warn of item.warnings) {
      lines.push(`    WARN:  ${warn}`);
    }
  }
  emit(writeOut, report, Boolean(values.json), lines.join('\n'));
  return report.passed ? 0 : 1;
}

async function cmdRun(
  args: readonly string[],
  root: string,
  defaultWorkspaceRoot: string,
  writeOut: (chunk: string) => void,
): Promise<number> {
  const { values } = parseSubArgs(args, {
    skill: { type: 'string' },
    provider: { type: 'string', default: 'replay' },
    model: { type: 'string', default: '' },
    trials: { type: 'string', default: '1' },
    iteration: { type: 'string', default: '1' },
    split: { type: 'string', default: 'all' },
    'workspace-root': { type: 'string', default: defaultWorkspaceRoot },
    'command-template': { type: 'string', default: '' },
    'judge-provider': { type: 'string', default: 'none' },
    'judge-model': { type: 'string', default: '' },
    seed: { type: 'string', default: '42' },
    json: { type: 'boolean', default: false },
  });
  if (values.help) {
    writeOut(
      'Usage: agent-skills-eval run --skill <name> [--repo <dir>] [--provider replay|codex|command|openai-compat] [--model <id>] [--trials 1] [--iteration 1] [--split all|dev|holdout] [--workspace-root <dir>] [--command-template <cmd>] [--judge-provider none|openai-compat] [--judge-model <id>] [--seed 42] [--json]\n',
    );
    return 0;
  }

  const skill = requireString(values.skill, '--skill');
  const provider = parseChoice<ProviderName>(
    values.provider,
    '--provider',
    ['replay', 'codex', 'command', 'openai-compat'],
    'replay',
  );
  const split = parseChoice<EvalSplit | 'all'>(
    values.split,
    '--split',
    ['all', 'dev', 'holdout'],
    'all',
  );
  const judgeProvider = parseChoice<JudgeProviderName>(
    values['judge-provider'],
    '--judge-provider',
    ['none', 'openai-compat'],
    'none',
  );
  const trials = parseIntFlag(values.trials, '--trials', 1);
  const iteration = parseIntFlag(values.iteration, '--iteration', 1);
  const seed = parseIntFlag(values.seed, '--seed', 42);
  if (trials < 1) {
    throw new CliUsageError('--trials must be >= 1');
  }
  if (iteration < 0) {
    throw new CliUsageError('--iteration must be >= 0');
  }

  const { domain, skillDir, iterationDir, report } = await runSkillEval({
    root,
    skill,
    workspaceRoot: values['workspace-root'] ?? defaultWorkspaceRoot,
    providerConfig: {
      provider,
      model: values.model || undefined,
      commandTemplate: values['command-template'] || undefined,
    },
    trials,
    iteration,
    split,
    judge: {
      provider: judgeProvider,
      model: values['judge-model'] || undefined,
    },
    seed,
  });

  const m = report.metrics;
  const summary =
    `[${report.decision.status.toUpperCase()}] ${domain}/${path.basename(skillDir)} ` +
    `with=${formatPct(m.with_pass_rate)} without=${formatPct(m.without_pass_rate)} ` +
    `delta=${formatPct(m.delta_pass_rate, true)} tokens=${m.token_ratio}x ` +
    `f1=${report.triggers.f1} fpr=${report.triggers.fpr}\n` +
    `Report: ${path.join(iterationDir, 'report.html')}`;
  emit(writeOut, report, Boolean(values.json), summary);
  return report.decision.status === 'reject' ? 1 : 0;
}

function cmdGrade(
  args: readonly string[],
  root: string,
  writeOut: (chunk: string) => void,
): number {
  const { values } = parseSubArgs(args, {
    skill: { type: 'string' },
    'iteration-dir': { type: 'string' },
    json: { type: 'boolean', default: false },
  });
  if (values.help) {
    writeOut(
      'Usage: agent-skills-eval grade --skill <name> --iteration-dir <dir> [--repo <dir>] [--json]\n',
    );
    return 0;
  }
  const skill = requireString(values.skill, '--skill');
  const iterationDir = requireString(values['iteration-dir'], '--iteration-dir');
  const graded = gradeIteration(root, skill, iterationDir);
  emit(writeOut, { graded_trials: graded }, Boolean(values.json), `Graded ${graded} trial(s).`);
  return 0;
}

function cmdBenchmark(
  args: readonly string[],
  root: string,
  writeOut: (chunk: string) => void,
): number {
  const { values } = parseSubArgs(args, {
    skill: { type: 'string' },
    'iteration-dir': { type: 'string' },
    iteration: { type: 'string', default: '1' },
    provider: { type: 'string', default: 'replay' },
    model: { type: 'string', default: 'unknown' },
    trials: { type: 'string', default: '1' },
    seed: { type: 'string', default: '42' },
    json: { type: 'boolean', default: false },
  });
  if (values.help) {
    writeOut(
      'Usage: agent-skills-eval benchmark --skill <name> --iteration-dir <dir> [--repo <dir>] [--iteration 1] [--provider replay] [--model unknown] [--trials 1] [--seed 42] [--json]\n',
    );
    return 0;
  }
  const skill = requireString(values.skill, '--skill');
  const iterationDir = requireString(values['iteration-dir'], '--iteration-dir');
  const trials = parseIntFlag(values.trials, '--trials', 1);
  const iteration = parseIntFlag(values.iteration, '--iteration', 1);
  const seed = parseIntFlag(values.seed, '--seed', 42);
  if (trials < 1) {
    throw new CliUsageError('--trials must be >= 1');
  }
  if (iteration < 0) {
    throw new CliUsageError('--iteration must be >= 0');
  }
  const report = benchmarkIteration({
    root,
    skill,
    iterationDir,
    iteration,
    provider: values.provider ?? 'replay',
    model: values.model ?? 'unknown',
    trials,
    seed,
  });
  emit(
    writeOut,
    report,
    Boolean(values.json),
    `Benchmark written for ${report.domain}/${report.skill}: ${report.decision.status}`,
  );
  return 0;
}

async function cmdCompare(
  args: readonly string[],
  writeOut: (chunk: string) => void,
): Promise<number> {
  const { values } = parseSubArgs(args, {
    'left-label': { type: 'string' },
    'left-dir': { type: 'string' },
    'right-label': { type: 'string' },
    'right-dir': { type: 'string' },
    'out-dir': { type: 'string' },
    seed: { type: 'string', default: '42' },
    'no-swap': { type: 'boolean', default: false },
    'judge-provider': { type: 'string', default: 'none' },
    'judge-model': { type: 'string', default: '' },
    'task-prompt': {
      type: 'string',
      default: 'Compare the two candidate outputs.',
    },
    json: { type: 'boolean', default: false },
  });
  if (values.help) {
    writeOut(
      'Usage: agent-skills-eval compare --left-label <l> --left-dir <d> --right-label <r> --right-dir <d> --out-dir <d> [--seed 42] [--no-swap] [--judge-provider none|openai-compat] [--judge-model <id>] [--task-prompt <text>] [--json]\n',
    );
    return 0;
  }

  const leftLabel = requireString(values['left-label'], '--left-label');
  const leftDir = requireString(values['left-dir'], '--left-dir');
  const rightLabel = requireString(values['right-label'], '--right-label');
  const rightDir = requireString(values['right-dir'], '--right-dir');
  const outDir = requireString(values['out-dir'], '--out-dir');
  const seed = parseIntFlag(values.seed, '--seed', 42);
  const judgeProvider = parseChoice<JudgeProviderName>(
    values['judge-provider'],
    '--judge-provider',
    ['none', 'openai-compat'],
    'none',
  );
  const judgeModel = values['judge-model'] ?? '';
  const taskPrompt = values['task-prompt'] ?? 'Compare the two candidate outputs.';
  const schema = loadSchema('blind-compare.schema.json');

  const judgeFn = async (
    textA: string,
    textB: string,
  ): Promise<BlindCompareVerdict> => {
    if (judgeProvider === 'openai-compat') {
      if (!judgeModel) {
        throw new CliUsageError('--judge-model is required for openai-compat');
      }
      const { systemPrompt, userPrompt } = buildBlindJudgePrompt(
        textA,
        textB,
        taskPrompt,
        schema,
      );
      const { content } = await callOpenAICompat({
        systemPrompt,
        userPrompt,
        model: judgeModel,
      });
      return parseJsonStrict<BlindCompareVerdict>(content);
    }
    return {
      winner: 'tie',
      confidence: 0.5,
      score_a: 0.5,
      score_b: 0.5,
      rationale: 'Dry-run judge (no live judge provider configured).',
      evidence: [
        { candidate: 'A', quote: (textA || 'empty').slice(0, 40) },
        { candidate: 'B', quote: (textB || 'empty').slice(0, 40) },
      ],
    };
  };

  const result = await compareBlind({
    leftLabel,
    leftDir,
    rightLabel,
    rightDir,
    outDir,
    seed,
    judgeFn,
    positionSwap: !values['no-swap'],
  });
  emit(
    writeOut,
    result,
    Boolean(values.json),
    `Winner: ${result.final_winner} (consistent=${result.position_consistent})`,
  );
  return 0;
}

function cmdScore(
  args: readonly string[],
  root: string,
  writeOut: (chunk: string) => void,
): number {
  const { values } = parseSubArgs(args, {
    skill: { type: 'string' },
    all: { type: 'boolean', default: false },
    'skip-ast-gate': { type: 'boolean', default: false },
    'security-script': { type: 'string', default: '' },
    markdown: { type: 'boolean', default: false },
    json: { type: 'boolean', default: false },
  });
  if (values.help) {
    writeOut(
      'Usage: agent-skills-eval score [--repo <dir>] [--skill <name> | --all] [--skip-ast-gate] [--security-script <path>] [--markdown] [--json]\n',
    );
    return 0;
  }
  const payload = scoreRepo(root, {
    skill: values.skill ?? null,
    skipAstGate: Boolean(values['skip-ast-gate']),
    securityScript: values['security-script'] || null,
  });

  if (values.markdown) {
    const countParts = Object.entries(payload.tier_counts).map(
      ([k, v]) => `${k}: **${v}**`,
    );
    const lines = [
      '## Skill Certification Scorecard (L1–L5)',
      '',
      `Total: **${payload.total}** | ${countParts.join(' | ')}`,
      '',
      '| Domain | Skill | Tier | Neg Cue | Next Gate Blocker |',
      '|---|---|---|---|---|',
    ];
    for (const s of payload.skills) {
      let blocker = '—';
      for (const tier of ['L1', 'L2', 'L3', 'L4', 'L5'] as const) {
        if (!s.gates[tier].passed) {
          const firstReason = s.gates[tier].reasons[0] ?? 'failed';
          blocker = `${tier}: ${firstReason}`.replace(/\|/g, '\\|');
          break;
        }
      }
      const cue = s.has_negative_routing_cue ? 'yes' : 'no';
      lines.push(
        `| \`${s.domain}\` | \`${s.skill}\` | **${s.tier}** (${s.tier_name}) | ${cue} | ${blocker} |`,
      );
    }
    emit(writeOut, payload, false, lines.join('\n'));
    return 0;
  }

  const lines = [
    `Scored ${payload.total} skill(s): ${JSON.stringify(payload.tier_counts)}`,
  ];
  for (const s of payload.skills) {
    lines.push(
      `  ${s.tier} (${s.tier_name.padEnd(10)}) ${s.domain}/${s.skill}`,
    );
  }
  emit(writeOut, payload, Boolean(values.json), lines.join('\n'));
  return 0;
}

async function cmdTune(
  args: readonly string[],
  root: string,
  defaultWorkspaceRoot: string,
  writeOut: (chunk: string) => void,
): Promise<number> {
  const { values } = parseSubArgs(args, {
    skill: { type: 'string' },
    provider: { type: 'string', default: 'replay' },
    model: { type: 'string', default: '' },
    'proposer-model': { type: 'string', default: '' },
    'max-iterations': { type: 'string', default: '3' },
    trials: { type: 'string', default: '1' },
    'workspace-root': { type: 'string', default: defaultWorkspaceRoot },
    json: { type: 'boolean', default: false },
  });
  if (values.help) {
    writeOut(
      'Usage: agent-skills-eval tune --skill <name> [--repo <dir>] [--provider replay|codex|openai-compat] [--model <id>] [--proposer-model <id>] [--max-iterations 3] [--trials 1] [--workspace-root <dir>] [--json]\n',
    );
    return 0;
  }
  const skill = requireString(values.skill, '--skill');
  const provider = parseChoice<'replay' | 'codex' | 'openai-compat'>(
    values.provider,
    '--provider',
    ['replay', 'codex', 'openai-compat'],
    'replay',
  );
  const trials = parseIntFlag(values.trials, '--trials', 1);
  const maxIterations = parseIntFlag(values['max-iterations'], '--max-iterations', 3);
  if (trials < 1) {
    throw new CliUsageError('--trials must be >= 1');
  }
  if (maxIterations < 0) {
    throw new CliUsageError('--max-iterations must be >= 0');
  }

  const resolved = resolveSkill(root, skill);
  if (resolved === null) {
    throw new CliUsageError(`Unknown skill: ${skill}`);
  }
  const [domain, skillDir] = resolved;
  const suite = loadJsonStrict<EvalSuite>(
    path.join(skillDir, 'evals', 'evals.json'),
  );
  const wsDir = path.join(
    values['workspace-root'] ?? defaultWorkspaceRoot,
    domain,
    `${path.basename(skillDir)}-workspace`,
  );
  const schema = loadSchema('mutation.schema.json');
  const proposerModel = values['proposer-model'] ?? '';

  const result = await runTuningLoop({
    root,
    skillDir,
    workspaceDir: wsDir,
    budgets: suite.budgets,
    maxIterations,
    evaluateFn: (iteration, split) => {
      const suffix = split === 'dev' ? '' : `-${split}`;
      return runAndGradeIteration({
        domain,
        skillDir,
        suite,
        iterationDir: path.join(wsDir, `iteration-${iteration}${suffix}`),
        iteration,
        providerConfig: { provider, model: values.model || undefined },
        trials,
        split,
        judge: { provider: 'none' },
        seed: 42,
      });
    },
    proposeFn: async (iteration, skillText, digest) => {
      if (!proposerModel) {
        throw new CliUsageError(
          '--proposer-model is required for live closed-loop tuning',
        );
      }
      const systemPrompt =
        'Propose ONE minimal, high-signal edit to SKILL.md to fix the ' +
        'failures in the digest. Return ONLY valid JSON matching the schema.';
      const userPrompt =
        `Iteration: ${iteration}\n\n` +
        `## Digest\n\`\`\`json\n${JSON.stringify(digest, null, 2)}\n\`\`\`\n\n` +
        `## SKILL.md\n\`\`\`markdown\n${skillText}\n\`\`\`\n\n` +
        `## Schema\n\`\`\`json\n${JSON.stringify(schema, null, 2)}\n\`\`\`\n`;
      const { content } = await callOpenAICompat({
        systemPrompt,
        userPrompt,
        model: proposerModel,
      });
      return parseJsonStrict<MutationProposal>(content);
    },
  });

  emit(
    writeOut,
    result,
    Boolean(values.json),
    `Tuning complete: accepted=${result.accepted} rolled_back=${result.rolled_back} log=${result.log_path}`,
  );
  return 0;
}

/** Main CLI entrypoint returning an exit code (`0` = success, `1` = failure). */
export async function runCli(
  argv: readonly string[],
  io: CliIo = {},
): Promise<number> {
  const writeOut = io.stdout ?? ((chunk: string) => process.stdout.write(chunk));
  const cwd = fs.realpathSync(io.cwd ?? process.cwd());
  const defaultWorkspaceRoot = path.join(cwd, DEFAULT_WORKSPACE_DIR);

  const { repoArg, rest } = extractRepoArg(argv);
  if (rest.length === 0 || rest[0] === '-h' || rest[0] === '--help') {
    writeOut(MAIN_HELP);
    return 0;
  }

  let targetRoot = cwd;
  if (repoArg !== null) {
    const resolvedRepo = path.resolve(cwd, repoArg);
    if (repoArg.trim().length === 0 || !isDirectory(resolvedRepo)) {
      throw new CliUsageError(
        `--repo must be an existing directory: ${JSON.stringify(repoArg)}`,
      );
    }
    targetRoot = fs.realpathSync(resolvedRepo);
  }

  const command = rest[0]!;
  const subArgs = rest.slice(1);

  switch (command) {
    case 'validate':
      return cmdValidate(subArgs, targetRoot, writeOut);
    case 'run':
      return cmdRun(subArgs, targetRoot, defaultWorkspaceRoot, writeOut);
    case 'grade':
      return cmdGrade(subArgs, targetRoot, writeOut);
    case 'benchmark':
      return cmdBenchmark(subArgs, targetRoot, writeOut);
    case 'compare':
      return cmdCompare(subArgs, writeOut);
    case 'score':
      return cmdScore(subArgs, targetRoot, writeOut);
    case 'tune':
      return cmdTune(subArgs, targetRoot, defaultWorkspaceRoot, writeOut);
    default:
      throw new CliUsageError(
        `Unknown command: '${command}'. Run with --help to see available commands.`,
      );
  }
}
