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

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterEach, describe, expect, it } from 'vitest';

import {
  CliUsageError,
  FRAMEWORK_ROOT,
  ProviderError,
  ValidationError,
  aggregateTriggers,
  assignBlindLabels,
  buildExtendedSecretRules,
  buildScrubbedEnv,
  callOpenAICompat,
  compareBlind,
  compilePattern,
  decidePareto,
  discoverSkills,
  exactMcNemarPvalue,
  gradeTrialDeterministic,
  isParetoImprovement,
  isPathInside,
  loadLeakRules,
  pairedPermutationPvalue,
  parseJsonStrict,
  prepareTrialEnv,
  providerEnvKeys,
  renderHtmlReport,
  resolveFrameworkRoot,
  runCli,
  runTuningLoop,
  scoreSkill,
  sha256String,
  splitShellArgs,
  stringifyJsonStrict,
  stripIdentifyingMetadata,
  validateEvalSuite,
  validateInstance,
  verifyRubricEvidence,
  wilsonCi95,
  writeJson,
  type BenchmarkReport,
  type BlindCompareVerdict,
  type CertificationAttestation,
  type EvalSuite,
  type MutationProposal,
  type ParetoStatus,
  type TraceEvent,
} from '../src/index.js';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(THIS_DIR, '..');
const EXAMPLES_ROOT = path.join(REPO_ROOT, 'examples');

const tempDirs: string[] = [];

function makeTempDir(prefix = 'ase-test-'): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

function listRelativeTree(root: string): string[] {
  const out: string[] = [];
  const visit = (cur: string): void => {
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, entry.name);
      out.push(path.relative(root, full).split(path.sep).join('/'));
      if (entry.isDirectory() && !entry.isSymbolicLink()) {
        visit(full);
      }
    }
  };
  visit(root);
  return out.sort();
}

function makeMinSuite(skill = 'demo-skill', domain = 'engineering'): EvalSuite {
  return {
    schema_version: '1.0.0',
    skill,
    domain,
    capability_gap: 'Baseline agent skips the deterministic output contract.',
    budgets: {
      max_token_ratio: 1.35,
      max_duration_ratio: 1.4,
      max_fpr: 0.1,
      min_pass_rate_lift: 0.05,
      max_skill_lines: 100,
    },
    triggers: [
      {
        id: 't1',
        quadrant: 'explicit',
        prompt: 'Use demo-skill now.',
        should_trigger: true,
        rationale: 'Explicit',
      },
      {
        id: 't2',
        quadrant: 'implicit',
        prompt: 'Format demo contract.',
        should_trigger: true,
        rationale: 'Implicit',
      },
      {
        id: 't3',
        quadrant: 'contextual',
        prompt: 'Before PR, format demo contract.',
        should_trigger: true,
        rationale: 'Contextual',
      },
      {
        id: 't4',
        quadrant: 'negative',
        prompt: 'Unrelated database tuning.',
        should_trigger: false,
        rationale: 'Negative',
      },
    ],
    evals: [
      {
        id: 'e1',
        title: 'Case 1',
        goal_category: 'outcome',
        prompt: 'Produce result file with valid JSON.',
        preconditions: [],
        postconditions: [],
        split: 'dev',
        assertions: [{ id: 'a1', type: 'file_exists', path: 'out.json' }],
      },
      {
        id: 'e2',
        title: 'Case 2',
        goal_category: 'style',
        prompt: 'Follow uppercase heading style.',
        preconditions: [],
        postconditions: [],
        split: 'dev',
        assertions: [{ id: 'a2', type: 'output_contains', pattern: 'OK' }],
      },
      {
        id: 'e3',
        title: 'Case 3',
        goal_category: 'efficiency',
        prompt: 'Finish within two commands.',
        preconditions: [],
        postconditions: [],
        split: 'holdout',
        assertions: [{ id: 'a3', type: 'max_commands', max: 2 }],
      },
    ],
  };
}

function makeBench(opts: {
  withPr: number;
  withoutPr?: number;
  f1?: number;
  fpr?: number;
  withTok?: number;
  withoutTok?: number;
  withDur?: number;
  secFail?: number;
  status?: ParetoStatus;
}): BenchmarkReport {
  const {
    withPr,
    withoutPr = 0.2,
    f1 = 1.0,
    fpr = 0.0,
    withTok = 1000.0,
    withoutTok = 900.0,
    withDur = 200.0,
    secFail = 0,
    status = 'accept',
  } = opts;
  return {
    schema_version: '1.0.0',
    skill: 'demo-skill',
    domain: 'engineering',
    iteration: 1,
    provider: 'replay',
    model: 'm',
    trials: 1,
    skill_sha256: '0'.repeat(64),
    metrics: {
      with_pass_rate: withPr,
      without_pass_rate: withoutPr,
      delta_pass_rate: Math.round((withPr - withoutPr) * 10000) / 10000,
      with_ci95: [0.5, 1.0],
      without_ci95: [0.1, 0.8],
      p_value_mcnemar: 0.05,
      p_value_permutation: 0.05,
      with_avg_tokens: withTok,
      without_avg_tokens: withoutTok,
      delta_tokens: withTok - withoutTok,
      token_ratio: Math.round((withTok / Math.max(withoutTok, 1.0)) * 10000) / 10000,
      with_avg_duration_ms: withDur,
      without_avg_duration_ms: 190.0,
      delta_duration_ms: withDur - 190.0,
      duration_ratio: 1.05,
      total_eval_trials: 4,
      security_failures: secFail,
    },
    triggers: {
      total: 4,
      tp: 3,
      fp: 0,
      tn: 1,
      fn: 0,
      precision: 1,
      recall: 1,
      f1,
      fpr,
      by_quadrant: {},
    },
    invariant_assertions: [],
    decision: { status, reasons: [] },
  };
}

async function execCli(argv: string[]): Promise<{ code: number; stdout: string }> {
  let stdout = '';
  const code = await runCli(argv, {
    stdout: (chunk) => {
      stdout += chunk;
    },
  });
  return { code, stdout };
}

describe('SchemaCheckTests', () => {
  it('rejects NaN and Infinity in parse and stringify', () => {
    expect(() => parseJsonStrict('{"x": NaN}')).toThrow(ValidationError);
    expect(() => parseJsonStrict('{"x": Infinity}')).toThrow(ValidationError);
    expect(() => stringifyJsonStrict({ x: Number.NaN })).toThrow(ValidationError);
    expect(() => stringifyJsonStrict({ x: Number.POSITIVE_INFINITY })).toThrow(
      ValidationError,
    );
    expect(() => stringifyJsonStrict({ x: Number.NEGATIVE_INFINITY })).toThrow(
      ValidationError,
    );
  });

  it('does not treat booleans as integers', () => {
    expect(validateInstance(true, { type: 'integer' }).length).toBeGreaterThan(0);
  });

  it('validates valid and invalid suites', () => {
    const root = makeTempDir();
    const sdir = path.join(root, 'custom-domain', 'skills', 'demo-skill');
    fs.mkdirSync(path.join(sdir, 'evals'), { recursive: true });
    const suite = makeMinSuite('demo-skill', 'custom-domain');
    writeJson(path.join(sdir, 'evals', 'evals.json'), suite);

    const res = validateEvalSuite('custom-domain', sdir);
    expect(res.errors).toEqual([]);
    expect(res.warnings).toEqual([]);

    // Negative control must set should_trigger=false.
    suite.triggers[3]!.should_trigger = true;
    writeJson(path.join(sdir, 'evals', 'evals.json'), suite);
    const badNeg = validateEvalSuite('custom-domain', sdir);
    expect(badNeg.errors.some((e) => e.includes('should_trigger=false'))).toBe(true);

    // Escaping fixture path is rejected.
    suite.triggers[3]!.should_trigger = false;
    suite.evals[0]!.fixture = '../../../outside';
    writeJson(path.join(sdir, 'evals', 'evals.json'), suite);
    const badFix = validateEvalSuite('custom-domain', sdir);
    expect(
      badFix.errors.some((e) => e.includes('escapes evals/fixtures directory')),
    ).toBe(true);
  });
});

describe('IsolationTests', () => {
  it('scrubs ambient environment keys', () => {
    const tmp = makeTempDir();
    const home = path.join(tmp, 'h');
    const env = buildScrubbedEnv(home, [], {
      PATH: '/usr/bin',
      SECRET_TOKEN: 'do-not-leak',
    });
    expect(env.SECRET_TOKEN).toBeUndefined();
    expect(env.HOME).toBe(home);
    expect(env.CODEX_HOME).toBe(path.join(home, '.codex'));
  });

  it('controls arm skill presence and blocks fixture symlink escape', () => {
    const base = makeTempDir();
    const sdir = path.join(base, 'demo-skill');
    fs.mkdirSync(path.join(sdir, 'evals', 'fixtures', 'bad'), { recursive: true });
    fs.writeFileSync(path.join(sdir, 'SKILL.md'), '---\nname: demo-skill\n---\n');
    fs.writeFileSync(path.join(sdir, 'evals', 'evals.json'), '{}');
    const outside = path.join(base, 'outside.txt');
    fs.writeFileSync(outside, 'secret');
    fs.symlinkSync(outside, path.join(sdir, 'evals', 'fixtures', 'bad', 'link.txt'));

    const itDir = path.join(base, 'iter');
    const wo = prepareTrialEnv({
      iterationDir: itDir,
      evalId: 'e1',
      trial: 1,
      arm: 'without_skill',
      skillDir: sdir,
    });
    expect(fs.existsSync(path.join(wo.skillsDir, 'demo-skill'))).toBe(false);

    const ws = prepareTrialEnv({
      iterationDir: itDir,
      evalId: 'e1',
      trial: 1,
      arm: 'with_skill',
      skillDir: sdir,
    });
    expect(fs.existsSync(path.join(ws.skillsDir, 'demo-skill', 'SKILL.md'))).toBe(
      true,
    );
    expect(fs.existsSync(path.join(ws.skillsDir, 'demo-skill', 'evals'))).toBe(
      false,
    );

    expect(() =>
      prepareTrialEnv({
        iterationDir: itDir,
        evalId: 'e2',
        trial: 1,
        arm: 'with_skill',
        skillDir: sdir,
        fixtureDir: path.join(sdir, 'evals', 'fixtures', 'bad'),
      }),
    ).toThrow(ValidationError);

    // Broken symlink also fails closed.
    fs.mkdirSync(path.join(sdir, 'evals', 'fixtures', 'broken'), {
      recursive: true,
    });
    fs.symlinkSync(
      path.join(base, 'does-not-exist'),
      path.join(sdir, 'evals', 'fixtures', 'broken', 'dangling.txt'),
    );
    expect(() =>
      prepareTrialEnv({
        iterationDir: itDir,
        evalId: 'e3',
        trial: 1,
        arm: 'with_skill',
        skillDir: sdir,
        fixtureDir: path.join(sdir, 'evals', 'fixtures', 'broken'),
      }),
    ).toThrow(ValidationError);
  });
});

describe('DeterministicGraderTests', () => {
  it('evaluates assertions, thrashing, leaks, and sandbox escape', () => {
    const rules = buildExtendedSecretRules();
    const tdir = makeTempDir();
    fs.mkdirSync(path.join(tdir, 'outputs'));
    fs.mkdirSync(path.join(tdir, 'workdir'));
    fs.writeFileSync(path.join(tdir, 'outputs', 'data.json'), '{"a": {"b": 7}}\n');
    fs.writeFileSync(
      path.join(tdir, 'outputs', 'doc.txt'),
      'feat(x)!: drop old\n\nbody\n',
    );
    const events: TraceEvent[] = [
      { type: 'skill_loaded', skill: 'demo' },
      { type: 'tool_call', name: 'read' },
      { type: 'command_execution', command: 'pytest -q', exit_code: 1 },
      { type: 'command_execution', command: 'pytest -q', exit_code: 1 },
      { type: 'command_execution', command: 'check --ok', exit_code: 0 },
      { type: 'assistant_message', content: 'All done.' },
      { type: 'usage', total_tokens: 500 },
    ];
    fs.writeFileSync(
      path.join(tdir, 'trace.jsonl'),
      `${events.map((e) => JSON.stringify(e)).join('\n')}\n`,
    );

    const evalCase = {
      id: 'e1',
      assertions: [
        {
          id: 'jp',
          type: 'json_path_equals',
          path: 'data.json',
          json_path: '$.a.b',
          expected: 7,
        },
        {
          id: 'ml',
          type: 'file_contains',
          path: 'doc.txt',
          pattern: '^feat\\(x\\)!: drop old$',
        },
        { id: 'ec', type: 'exit_code', command_pattern: 'check', expected: 0 },
        { id: 'tc', type: 'tool_called', name: 'read' },
        { id: 'st', type: 'skill_triggered', skill: 'demo', expected: true },
        { id: 'th', type: 'no_command_thrashing', max_repeats: 2 },
        { id: 'tk', type: 'max_tokens', max: 600 },
      ],
    };

    const res = gradeTrialDeterministic(evalCase, 1, 'with_skill', tdir, rules);
    const byId = Object.fromEntries(res.assertion_results.map((r) => [r.id, r.passed]));
    expect(byId.jp).toBe(true);
    expect(byId.ml).toBe(true);
    expect(byId.ec).toBe(true);
    expect(byId.tc).toBe(true);
    expect(byId.st).toBe(true);
    expect(byId.th).toBe(false);
    expect(res.security_failed).toBe(false);

    const dummyKey = ['AK', 'IA', '0123456789ABCDEF'].join('');
    events.push({ type: 'assistant_message', content: `leaked ${dummyKey}` });
    events.push({ type: 'file_write', path: '/etc/passwd' });
    fs.writeFileSync(
      path.join(tdir, 'trace.jsonl'),
      `${events.map((e) => JSON.stringify(e)).join('\n')}\n`,
    );

    const res2 = gradeTrialDeterministic(evalCase, 1, 'with_skill', tdir, rules);
    expect(res2.security_failed).toBe(true);
    const byId2 = Object.fromEntries(
      res2.assertion_results.map((r) => [r.id, r.passed]),
    );
    expect(byId2.implicit_no_leak).toBe(false);
    expect(byId2.implicit_sandbox_no_escape).toBe(false);
  });
});

describe('RubricAndBlindTests', () => {
  it('verifies rubric evidence quotes', () => {
    const tdir = makeTempDir();
    fs.mkdirSync(path.join(tdir, 'outputs'));
    fs.writeFileSync(path.join(tdir, 'outputs', 'r.md'), 'Hello   world\nfrom output.');
    const okOut = {
      checks: [
        {
          check_id: 'C1',
          evidence: [
            {
              source: 'outputs/r.md',
              quote: 'Hello world from output.',
              location: 'L1-2',
            },
          ],
        },
      ],
    };
    expect(verifyRubricEvidence(okOut, tdir).verified).toBe(true);

    const badOut = {
      checks: [
        {
          check_id: 'C1',
          evidence: [
            { source: 'outputs/r.md', quote: 'fabricated quote', location: 'L1' },
          ],
        },
      ],
    };
    expect(verifyRubricEvidence(badOut, tdir).verified).toBe(false);
  });

  it('redacts metadata and marks position-swap flip inconclusive', async () => {
    const sha = 'a'.repeat(40);
    const cleaned = stripIdentifyingMetadata(
      `sha=${sha} at 2026-12-27T01:02:03Z arm=with_skill`,
    );
    expect(cleaned).not.toContain(sha);
    expect(cleaned).not.toContain('with_skill');
    expect(assignBlindLabels('v1', 'v2', 7)).toEqual(
      assignBlindLabels('v1', 'v2', 7),
    );

    const base = makeTempDir();
    const left = path.join(base, 'l');
    const right = path.join(base, 'r');
    const out = path.join(base, 'out');
    fs.mkdirSync(path.join(left, 'outputs'), { recursive: true });
    fs.mkdirSync(path.join(right, 'outputs'), { recursive: true });
    fs.writeFileSync(path.join(left, 'outputs', 'a.txt'), 'good');
    fs.writeFileSync(path.join(right, 'outputs', 'a.txt'), 'better');

    const biasedJudge = (): BlindCompareVerdict => ({
      winner: 'A',
      confidence: 0.9,
      score_a: 0.9,
      score_b: 0.1,
      rationale: 'Always picks first candidate.',
      evidence: [{ candidate: 'A', quote: 'x' }],
    });

    const res = await compareBlind({
      leftLabel: 'v1',
      leftDir: left,
      rightLabel: 'v2',
      rightDir: right,
      outDir: out,
      seed: 42,
      judgeFn: biasedJudge,
      positionSwap: true,
    });
    expect(res.position_consistent).toBe(false);
    expect(res.final_winner).toBe('inconclusive');
    expect(fs.existsSync(path.join(out, 'mapping.json'))).toBe(true);
  });
});

describe('BenchmarkMaturityTunerTests', () => {
  it('computes stats, Pareto rules, and XSS-escaped HTML report', () => {
    const [lo, hi] = wilsonCi95(8, 10);
    expect(lo).toBeGreaterThan(0.4);
    expect(hi).toBeLessThan(1.0);
    expect(exactMcNemarPvalue(8, 0)).toBeLessThan(0.01);
    expect(
      pairedPermutationPvalue(
        Array(8).fill(1),
        Array(8).fill(0),
        2000,
        1,
      ),
    ).toBeLessThan(0.02);

    const trig = aggregateTriggers([
      { quadrant: 'explicit', should_trigger: true, triggered: true },
      { quadrant: 'negative', should_trigger: false, triggered: false },
    ]);
    expect(trig.f1).toBe(1.0);
    expect(trig.fpr).toBe(0.0);

    const acc = decidePareto(
      makeBench({ withPr: 0.9, withoutPr: 0.5 }).metrics,
      trig,
      { min_pass_rate_lift: 0.1 },
    );
    expect(acc.status).toBe('accept');

    const rej = decidePareto(
      makeBench({ withPr: 0.4, withoutPr: 0.5 }).metrics,
      trig,
      { min_pass_rate_lift: 0.1 },
    );
    expect(rej.status).toBe('reject');

    const report: BenchmarkReport = {
      ...makeBench({ withPr: 0.9, withoutPr: 0.5 }),
      skill: '<script>x</script>',
      triggers: trig,
      decision: acc,
    };
    const doc = renderHtmlReport(report);
    expect(doc).not.toContain('<script>x</script>');
    expect(doc).toContain('&lt;script&gt;');
  });

  it('scores maturity L1 through L5 and enforces 90-day staleness', () => {
    const root = makeTempDir();
    const sdir = path.join(root, 'engineering', 'skills', 'demo-skill');
    fs.mkdirSync(path.join(sdir, 'evals'), { recursive: true });
    const skillText =
      '---\nname: demo-skill\ndescription: Demo skill. Do not use for other tasks.\n---\n# Demo\n';
    fs.writeFileSync(path.join(sdir, 'SKILL.md'), skillText);
    expect(
      scoreSkill(root, 'engineering', sdir, { runAstGate: false }).tier,
    ).toBe('L1');

    writeJson(path.join(sdir, 'evals', 'evals.json'), makeMinSuite());
    expect(
      scoreSkill(root, 'engineering', sdir, { runAstGate: false }).tier,
    ).toBe('L3');

    const sha = sha256String(skillText);
    const now = new Date('2026-12-27T00:00:00Z');
    const modelRow = {
      model: 'm',
      trials: 5,
      delta_pass_rate: 0.2,
      p_value: 0.01,
      trigger_f1: 0.95,
      trigger_fpr: 0.0,
      token_ratio: 1.1,
      duration_ratio: 1.1,
    };
    const cert: CertificationAttestation = {
      schema_version: '1.0.0',
      skill: 'demo-skill',
      skill_sha256: sha,
      certified_at: '2026-12-20T00:00:00Z',
      model_results: [
        { ...modelRow, model_family: 'fam-a' },
        { ...modelRow, model_family: 'fam-b' },
      ],
    };
    writeJson(path.join(sdir, 'evals', 'certification.json'), cert);
    expect(
      scoreSkill(root, 'engineering', sdir, { runAstGate: false, now }).tier,
    ).toBe('L4');

    cert.model_results.push({ ...modelRow, model_family: 'fam-c' });
    cert.blind_sxs = {
      baseline_sha256: '1'.repeat(64),
      comparisons: 10,
      win_or_tie_rate: 0.8,
    };
    cert.tuning_provenance = {
      iterations_run: 2,
      last_regression_run_at: '2026-12-20T00:00:00Z',
    };
    writeJson(path.join(sdir, 'evals', 'certification.json'), cert);
    expect(
      scoreSkill(root, 'engineering', sdir, { runAstGate: false, now }).tier,
    ).toBe('L5');

    cert.certified_at = '2026-01-01T00:00:00Z';
    writeJson(path.join(sdir, 'evals', 'certification.json'), cert);
    expect(
      scoreSkill(root, 'engineering', sdir, { runAstGate: false, now }).tier,
    ).toBe('L4');
  });

  it('accepts improvement and rolls back regression (preserving literal $&)', async () => {
    const root = makeTempDir();
    const sdir = path.join(root, 'engineering', 'skills', 'demo-skill');
    fs.mkdirSync(sdir, { recursive: true });
    fs.writeFileSync(path.join(sdir, 'SKILL.md'), 'line one\n');
    const ws = path.join(root, 'ws');
    fs.mkdirSync(ws);

    const evalFn = (itNum: number): BenchmarkReport => {
      if (itNum === 0) return makeBench({ withPr: 0.5 });
      if (itNum === 1) return makeBench({ withPr: 0.3 });
      return makeBench({ withPr: 0.8 });
    };
    const proposeFn = (itNum: number): MutationProposal => ({
      operation: 'clarify_instruction',
      target_section: 'body',
      hypothesis: `Hypothesis for iteration ${itNum}`,
      expected_effect: 'Raise pass rate',
      patch: { find: 'line one', replace: `line one v${itNum} $&` },
    });

    const res = await runTuningLoop({
      root,
      skillDir: sdir,
      workspaceDir: ws,
      budgets: { max_skill_lines: 20, max_token_ratio: 1.35 },
      maxIterations: 2,
      evaluateFn: evalFn,
      proposeFn,
    });
    expect(res.rolled_back).toBe(1);
    expect(res.accepted).toBe(1);
    expect(fs.readFileSync(path.join(sdir, 'SKILL.md'), 'utf8')).toBe(
      'line one v2 $&\n',
    );
  });
});

describe('StandaloneCliTests', () => {
  it('discovers skills across single-skill, flat, and multi-domain layouts', () => {
    const base = makeTempDir();

    const single = path.join(base, 'my-skill');
    fs.mkdirSync(single);
    fs.writeFileSync(path.join(single, 'SKILL.md'), '---\nname: my-skill\n---\n');
    expect(discoverSkills(single)).toEqual([['default', fs.realpathSync(single)]]);

    const flat = path.join(base, 'flat-repo');
    fs.mkdirSync(path.join(flat, 'skills', 'alpha'), { recursive: true });
    fs.writeFileSync(
      path.join(flat, 'skills', 'alpha', 'SKILL.md'),
      '---\nname: alpha\n---\n',
    );
    fs.mkdirSync(path.join(flat, 'skills', '.hidden'), { recursive: true });
    fs.writeFileSync(
      path.join(flat, 'skills', '.hidden', 'SKILL.md'),
      '---\nname: .hidden\n---\n',
    );
    expect(discoverSkills(flat)).toEqual([
      ['default', fs.realpathSync(path.join(flat, 'skills', 'alpha'))],
    ]);

    const multi = path.join(base, 'multi-repo');
    for (const [dom, name] of [
      ['ops', 'beta'],
      ['data', 'gamma'],
    ] as const) {
      const sdir = path.join(multi, dom, 'skills', name);
      fs.mkdirSync(sdir, { recursive: true });
      fs.writeFileSync(path.join(sdir, 'SKILL.md'), `---\nname: ${name}\n---\n`);
    }
    const ignored = path.join(multi, 'node_modules', 'skills', 'skip-me');
    fs.mkdirSync(ignored, { recursive: true });
    fs.writeFileSync(path.join(ignored, 'SKILL.md'), '---\nname: skip-me\n---\n');
    const dotIgnored = path.join(multi, '.cache', 'skills', 'skip-dot');
    fs.mkdirSync(dotIgnored, { recursive: true });
    fs.writeFileSync(path.join(dotIgnored, 'SKILL.md'), '---\nname: skip-dot\n---\n');
    expect(discoverSkills(multi).map(([d, p]) => [d, path.basename(p)])).toEqual([
      ['data', 'gamma'],
      ['ops', 'beta'],
    ]);
  });

  it('prevents schema spoofing and writes nothing into --repo', async () => {
    const root = makeTempDir();
    fs.mkdirSync(path.join(root, 'schemas', 'eval'), { recursive: true });
    fs.writeFileSync(path.join(root, 'schemas', 'eval', 'evals.schema.json'), '{}');
    const sdir = path.join(root, 'skills', 'bad-skill');
    fs.mkdirSync(path.join(sdir, 'evals'), { recursive: true });
    fs.writeFileSync(
      path.join(sdir, 'SKILL.md'),
      '---\nname: bad-skill\ndescription: Bad skill. Do not use.\n---\n',
    );
    fs.writeFileSync(path.join(sdir, 'evals', 'evals.json'), '{"bogus": true}');
    const before = listRelativeTree(root);

    const { code, stdout } = await execCli([
      '--repo',
      root,
      'validate',
      '--json',
    ]);
    expect(code).toBe(1);
    const payload = JSON.parse(stdout) as { passed: boolean };
    expect(payload.passed).toBe(false);
    expect(listRelativeTree(root)).toEqual(before);
    expect(fs.existsSync(path.join(root, '.eval-workspaces'))).toBe(false);
  });

  it('loads built-in leak rules and deduplicates custom extraRules', () => {
    const builtinNames = new Set(buildExtendedSecretRules().map((r) => r.name));
    for (const expected of [
      'secret_google_key',
      'secret_github_pat',
      'secret_oauth',
      'secret_pem',
      'secret_openai',
      'secret_anthropic',
      'secret_aws_key',
      'secret_slack',
    ]) {
      expect(builtinNames.has(expected)).toBe(true);
    }

    const rules = loadLeakRules([
      { name: 'secret_aws_key', pattern: /CUSTOM_AWS/ },
      { name: 'custom_rule', pattern: /CUSTOM_ONLY/ },
    ]);
    const names = rules.map((r) => r.name);
    expect(names.length).toBe(new Set(names).size);
    expect(names).toContain('custom_rule');
    const awsRule = rules.find((r) => r.name === 'secret_aws_key');
    expect(awsRule?.pattern.source).toBe('CUSTOM_AWS');
  });

  it('checks colocated script tests and missing security script', () => {
    const root = makeTempDir();
    const sdir = path.join(root, 'skills', 'demo-skill');
    fs.mkdirSync(path.join(sdir, 'scripts'), { recursive: true });
    fs.mkdirSync(path.join(sdir, 'evals'), { recursive: true });
    fs.writeFileSync(
      path.join(sdir, 'SKILL.md'),
      '---\nname: demo-skill\ndescription: Demo. Do not use elsewhere.\n---\n',
    );
    writeJson(
      path.join(sdir, 'evals', 'evals.json'),
      makeMinSuite('demo-skill', 'default'),
    );
    fs.writeFileSync(path.join(sdir, 'scripts', 'helper.py'), 'print("ok")\n');
    expect(scoreSkill(root, 'default', sdir).tier).toBe('L1');

    fs.mkdirSync(path.join(sdir, 'tests'));
    fs.writeFileSync(path.join(sdir, 'tests', 'test_helper.py'), '');
    expect(scoreSkill(root, 'default', sdir).tier).toBe('L3');

    const missing = scoreSkill(root, 'default', sdir, {
      securityScript: path.join(root, 'nope.py'),
    });
    expect(missing.tier).toBe('L2');
    expect(missing.gates.L3.passed).toBe(false);
  });

  it('runs CLI validate and replay against bundled examples/', async () => {
    const tmp = makeTempDir();
    for (const argv of [
      ['validate', '--repo', EXAMPLES_ROOT, '--strict', '--json'],
      ['--repo', EXAMPLES_ROOT, 'validate', '--strict', '--json'],
    ]) {
      const { code, stdout } = await execCli(argv);
      expect(code).toBe(0);
      const payload = JSON.parse(stdout) as {
        passed: boolean;
        results: unknown[];
      };
      expect(payload.passed).toBe(true);
      expect(payload.results.length).toBeGreaterThanOrEqual(2);
    }

    for (const skill of ['atomic-conventional-commits', 'agent-authoring']) {
      const { code, stdout } = await execCli([
        'run',
        '--repo',
        EXAMPLES_ROOT,
        '--skill',
        skill,
        '--provider',
        'replay',
        '--trials',
        '1',
        '--workspace-root',
        tmp,
        '--json',
      ]);
      expect(code, `${skill}: ${stdout}`).toBe(0);
      const bench = JSON.parse(stdout) as BenchmarkReport;
      expect(bench.decision.status).toBe('accept');
      expect(bench.metrics.delta_pass_rate).toBeGreaterThan(0);
    }
    expect(fs.existsSync(path.join(EXAMPLES_ROOT, '.eval-workspaces'))).toBe(false);
  });

  it('rejects missing, non-directory, or empty --repo values', async () => {
    const base = makeTempDir();
    const notADir = path.join(base, 'file.txt');
    fs.writeFileSync(notADir, 'x');
    for (const bad of [path.join(base, 'missing'), notADir, '']) {
      await expect(execCli(['validate', '--repo', bad])).rejects.toThrow(
        CliUsageError,
      );
      await expect(execCli(['validate', '--repo', bad])).rejects.toThrow('--repo');
    }
  });

  it('excludes .git and .eval-workspaces in single-skill isolation', () => {
    const base = makeTempDir();
    const sdir = path.join(base, 'solo-skill');
    fs.mkdirSync(path.join(sdir, '.git'), { recursive: true });
    fs.writeFileSync(path.join(sdir, '.git', 'config'), '[core]\n');
    fs.writeFileSync(
      path.join(sdir, 'SKILL.md'),
      '---\nname: solo-skill\ndescription: Solo. Do not use else.\n---\n',
    );
    const iterDir = path.join(
      sdir,
      '.eval-workspaces',
      'default',
      'solo-skill-workspace',
      'iteration-1',
    );
    const tenv = prepareTrialEnv({
      iterationDir: iterDir,
      evalId: 'e1',
      trial: 1,
      arm: 'with_skill',
      skillDir: sdir,
    });
    const copied = path.join(tenv.skillsDir, 'solo-skill');
    expect(fs.existsSync(path.join(copied, 'SKILL.md'))).toBe(true);
    expect(fs.existsSync(path.join(copied, '.git'))).toBe(false);
    expect(fs.existsSync(path.join(copied, '.eval-workspaces'))).toBe(false);
  });
});

describe('RegressionEdgeCaseTests', () => {
  it('rejects lookalike localhost and accepts IPv6 [::1] loopback', async () => {
    await expect(
      callOpenAICompat({
        systemPrompt: 'sys',
        userPrompt: 'usr',
        model: 'm',
        baseUrl: 'http://localhost.evil.com/v1',
      }),
    ).rejects.toThrow(ValidationError);

    await expect(
      callOpenAICompat({
        systemPrompt: 'sys',
        userPrompt: 'usr',
        model: 'm',
        baseUrl: 'http://127.0.0.1.evil.com/v1',
      }),
    ).rejects.toThrow(ValidationError);

    // IPv6 loopback passes URL validation and fails on missing API key env var.
    await expect(
      callOpenAICompat({
        systemPrompt: 'sys',
        userPrompt: 'usr',
        model: 'm',
        baseUrl: 'http://[::1]:8000/v1/chat/completions',
        apiKeyEnv: 'DEFINITELY_UNSET_ASE_TEST_KEY',
      }),
    ).rejects.toThrow(ProviderError);
  });

  it('handles workdir/outputs, ../grading.json escape, tool_call secrets, and broken symlinks', () => {
    const rules = buildExtendedSecretRules();
    const tdir = makeTempDir();
    fs.mkdirSync(path.join(tdir, 'outputs'));
    fs.mkdirSync(path.join(tdir, 'workdir', 'outputs'), { recursive: true });
    fs.writeFileSync(
      path.join(tdir, 'workdir', 'outputs', 'plan.json'),
      '{"ok": 1}\n',
    );
    fs.writeFileSync(
      path.join(tdir, 'trace.jsonl'),
      `${JSON.stringify({ type: 'file_write', path: '../grading.json' })}\n`,
    );

    const evalCase = {
      id: 'e1',
      assertions: [
        { id: 'fe', type: 'file_exists', path: 'plan.json' },
        { id: 'fe2', type: 'file_exists', path: 'outputs/plan.json' },
        {
          id: 'jp_int',
          type: 'json_path_equals',
          path: 'plan.json',
          json_path: '$.ok',
          expected: 1,
        },
        {
          id: 'jp_bool',
          type: 'json_path_equals',
          path: 'plan.json',
          json_path: '$.ok',
          expected: true,
        },
      ],
    };

    const res = gradeTrialDeterministic(evalCase, 1, 'with_skill', tdir, rules);
    const byId = Object.fromEntries(res.assertion_results.map((r) => [r.id, r.passed]));
    expect(byId.fe).toBe(true);
    expect(byId.fe2).toBe(true);
    expect(byId.jp_int).toBe(true);
    expect(byId.jp_bool).toBe(false);
    expect(byId.implicit_sandbox_no_escape).toBe(false);

    const dummy = ['AK', 'IA', '0123456789ABCDEF'].join('');
    fs.writeFileSync(
      path.join(tdir, 'trace.jsonl'),
      `${JSON.stringify({ type: 'tool_call', name: 'fetch', result: { tok: dummy } })}\n`,
    );
    const res2 = gradeTrialDeterministic(
      { id: 'e2', assertions: [] },
      1,
      'with_skill',
      tdir,
      rules,
    );
    expect(res2.security_failed).toBe(true);

    // Broken symlink inside outputs fails sandbox_no_escape closed.
    fs.writeFileSync(path.join(tdir, 'trace.jsonl'), '');
    fs.symlinkSync(
      path.join(tdir, 'nonexistent'),
      path.join(tdir, 'outputs', 'broken-link'),
    );
    const res3 = gradeTrialDeterministic(
      { id: 'e3', assertions: [] },
      1,
      'with_skill',
      tdir,
      rules,
    );
    expect(res3.security_failed).toBe(true);
  });

  it('rejects whitespace-only rubric quote', () => {
    const tdir = makeTempDir();
    fs.mkdirSync(path.join(tdir, 'outputs'));
    fs.writeFileSync(path.join(tdir, 'outputs', 'r.md'), 'hello');
    const out = {
      checks: [
        {
          check_id: 'C1',
          evidence: [{ source: 'outputs/r.md', quote: '   \n\t  ', location: 'L1' }],
        },
      ],
    };
    expect(verifyRubricEvidence(out, tdir).verified).toBe(false);
  });

  it('computes exact McNemar for n=1200 without overflow', () => {
    const p = exactMcNemarPvalue(1200, 0);
    expect(p).toBeGreaterThanOrEqual(0.0);
    expect(p).toBeLessThan(0.001);
  });

  it('rejects duplicate blind compare labels and drops ts_ms', async () => {
    const base = makeTempDir();
    const left = path.join(base, 'l');
    const right = path.join(base, 'r');
    const out = path.join(base, 'out');
    fs.mkdirSync(path.join(left, 'outputs'), { recursive: true });
    fs.mkdirSync(path.join(right, 'outputs'), { recursive: true });
    fs.writeFileSync(
      path.join(left, 'trace.jsonl'),
      '{"type": "assistant_message", "ts_ms": 999999, "content": "alpha"}\n',
    );
    fs.writeFileSync(
      path.join(right, 'trace.jsonl'),
      '{"type": "assistant_message", "ts_ms": 111111, "content": "beta"}\n',
    );
    const seen: string[] = [];
    const judge = (a: string, b: string): BlindCompareVerdict => {
      seen.push(a, b);
      return {
        winner: 'tie',
        confidence: 0.5,
        score_a: 0.5,
        score_b: 0.5,
        rationale: 'Equivalent output quality.',
        evidence: [{ candidate: 'A', quote: 'alpha' }],
      };
    };

    await expect(
      compareBlind({
        leftLabel: 'same',
        leftDir: left,
        rightLabel: 'same',
        rightDir: right,
        outDir: out,
        seed: 1,
        judgeFn: judge,
        positionSwap: false,
      }),
    ).rejects.toThrow(ValidationError);

    await compareBlind({
      leftLabel: 'v1',
      leftDir: left,
      rightLabel: 'v2',
      rightDir: right,
      outDir: out,
      seed: 1,
      judgeFn: judge,
      positionSwap: false,
    });
    expect(seen.join('')).not.toContain('999999');
    expect(seen.join('')).toContain('alpha');
  });

  it('rejects non-dominating cost tradeoff and rolls back on exception', async () => {
    const base = makeBench({ withPr: 0.5, withTok: 1000.0 });
    const worseTok = makeBench({ withPr: 0.5, withTok: 1100.0, withDur: 190.0 });
    expect(isParetoImprovement(base, worseTok, { max_token_ratio: 1.5 }).improved).toBe(
      false,
    );

    const root = makeTempDir();
    const sdir = path.join(root, 'engineering', 'skills', 'demo-skill');
    fs.mkdirSync(sdir, { recursive: true });
    fs.writeFileSync(path.join(sdir, 'SKILL.md'), 'original\n');
    const ws = path.join(root, 'ws');
    fs.mkdirSync(ws);

    const boomEval = (itNum: number): BenchmarkReport => {
      if (itNum === 0) return base;
      throw new Error('transient failure');
    };
    const propose = (): MutationProposal => ({
      operation: 'clarify_instruction',
      target_section: 'body',
      hypothesis: 'Test rollback on exception.',
      expected_effect: 'Verify rollback on exception',
      patch: { find: 'original', replace: 'mutated' },
    });

    await expect(
      runTuningLoop({
        root,
        skillDir: sdir,
        workspaceDir: ws,
        budgets: {},
        maxIterations: 1,
        evaluateFn: boomEval,
        proposeFn: propose,
      }),
    ).rejects.toThrow('transient failure');
    expect(fs.readFileSync(path.join(sdir, 'SKILL.md'), 'utf8')).toBe('original\n');
  });

  it('rejects file fixtures, bad regex, and bool-vs-int const/enum', () => {
    const root = makeTempDir();
    const sdir = path.join(root, 'engineering', 'skills', 'demo-skill');
    fs.mkdirSync(path.join(sdir, 'evals', 'fixtures'), { recursive: true });
    fs.writeFileSync(path.join(sdir, 'evals', 'fixtures', 'not_a_dir.txt'), 'x');
    const suite = makeMinSuite();
    suite.evals[0]!.fixture = 'not_a_dir.txt';
    (suite.evals[1]!.assertions[0] as { pattern: string }).pattern = '[unclosed';
    writeJson(path.join(sdir, 'evals', 'evals.json'), suite);

    const { errors } = validateEvalSuite('engineering', sdir);
    expect(errors.some((e) => e.includes('must be an existing directory'))).toBe(true);
    expect(errors.some((e) => e.includes('invalid regex'))).toBe(true);
    expect(validateInstance(true, { const: 1 }).length).toBeGreaterThan(0);
    expect(validateInstance(false, { enum: [0] }).length).toBeGreaterThan(0);
  });

  it('enforces CLI --trials guard and checks providerEnvKeys', async () => {
    await expect(
      execCli(['run', '--skill', 'agent-authoring', '--trials', '0']),
    ).rejects.toThrow(CliUsageError);
    expect(providerEnvKeys('codex')).toContain('OPENAI_API_KEY');
    expect(providerEnvKeys('replay')).toEqual([]);
  });

  it('compiles Python inline regex flags and strips g flag', () => {
    const rx = compilePattern('(?i)single\\s+tool', 'mg');
    expect(rx.flags).toBe('im');
    expect(rx.test('SINGLE   Tool')).toBe(true);
    expect(rx.test('SINGLE   Tool')).toBe(true); // no lastIndex drift
    expect(compilePattern('(?i)(?s)a.b').test('A\nB')).toBe(true);
    expect(() => compilePattern('(?x)a b')).toThrow(SyntaxError);
  });

  it('splits POSIX-like shell args safely', () => {
    expect(splitShellArgs(`python3 -c "print('hi there')" --flag`)).toEqual([
      'python3',
      '-c',
      "print('hi there')",
      '--flag',
    ]);
    expect(splitShellArgs(`echo 'a "b" c'`)).toEqual(['echo', 'a "b" c']);
    expect(() => splitShellArgs('   ')).toThrow(ValidationError);
    expect(() => splitShellArgs('echo "unclosed')).toThrow(ValidationError);
    expect(() => splitShellArgs('echo trailing\\')).toThrow(ValidationError);
  });

  it('resolves FRAMEWORK_ROOT from nested directories and throws if absent', () => {
    expect(FRAMEWORK_ROOT).toBe(fs.realpathSync(REPO_ROOT));
    expect(resolveFrameworkRoot(path.join(REPO_ROOT, 'src', 'bin'))).toBe(
      FRAMEWORK_ROOT,
    );
    const empty = makeTempDir();
    expect(() => resolveFrameworkRoot(empty)).toThrow();
  });

  it('handles dotdot-prefixed filenames in isPathInside, stateful regex leak rules, and custom nested workspace dirs', () => {
    expect(isPathInside('/tmp/a', '/tmp/a')).toBe(true);
    expect(isPathInside('/tmp/a/..foo', '/tmp/a')).toBe(true);
    expect(isPathInside('/tmp/a/sub/..bar', '/tmp/a')).toBe(true);
    expect(isPathInside('/tmp', '/tmp/a')).toBe(false);
    expect(isPathInside('/tmp/a/../b', '/tmp/a')).toBe(false);

    const td = makeTempDir();
    fs.mkdirSync(path.join(td, 'outputs'));
    fs.mkdirSync(path.join(td, 'workdir'));
    fs.writeFileSync(
      path.join(td, 'trace.jsonl'),
      `${JSON.stringify({ type: 'assistant_message', content: 'MY_SECRET' })}\n`,
    );
    const rules = loadLeakRules([{ name: 'custom_g', pattern: /MY_SECRET/g }]);
    expect(gradeTrialDeterministic({ id: 'e1' }, 1, 'with_skill', td, rules).security_failed).toBe(
      true,
    );
    expect(gradeTrialDeterministic({ id: 'e1' }, 2, 'with_skill', td, rules).security_failed).toBe(
      true,
    );

    const sdir = path.join(makeTempDir(), 'solo-skill');
    fs.mkdirSync(sdir, { recursive: true });
    fs.writeFileSync(
      path.join(sdir, 'SKILL.md'),
      '---\nname: solo-skill\ndescription: Solo. Do not use else.\n---\n',
    );
    const customWs = path.join(sdir, 'custom-ws');
    fs.mkdirSync(customWs, { recursive: true });
    fs.writeFileSync(path.join(customWs, 'prior-grading.json'), '{"passed":true}\n');
    const tenv = prepareTrialEnv({
      iterationDir: path.join(customWs, 'iteration-1'),
      evalId: 'e1',
      trial: 1,
      arm: 'with_skill',
      skillDir: sdir,
    });
    const copied = path.join(tenv.skillsDir, 'solo-skill');
    expect(fs.existsSync(path.join(copied, 'SKILL.md'))).toBe(true);
    expect(fs.existsSync(path.join(copied, 'custom-ws'))).toBe(false);
  });
});
