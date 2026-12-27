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

/** L1–L5 skill certification scorer reusing existing repository gates. */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import { formatError } from './errors.js';
import { buildExtendedSecretRules } from './grader-deterministic.js';
import { loadSchema, validateEvalSuite, validateInstance } from './schema-check.js';
import type {
  CertificationAttestation,
  MaturityTier,
  PartialEvalBudgets,
  SkillScore,
} from './types/index.js';
import {
  isDirectory,
  isFile,
  isPathInside,
  isPlainObject,
  isSymlink,
  loadJsonStrict,
  parseJsonStrict,
  sha256File,
  toPosixPath,
  walkEntriesSorted,
} from './utils.js';

const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const NEG_CUE_RE = /\b(?:do not use|don't use|not for|avoid using)\b/i;

const BINARY_EXTENSIONS: ReadonlySet<string> = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.pdf',
  '.pyc',
]);

const TIER_NAMES: Record<MaturityTier, string> = {
  L0: 'Unverified',
  L1: 'Declared',
  L2: 'Evaluated',
  L3: 'Hardened',
  L4: 'Supported',
  L5: 'SOTA',
};

/** Extracts top-level scalar and block-scalar keys from `SKILL.md` frontmatter. */
export function parseFrontmatter(skillMdPath: string): Record<string, string> {
  const text = fs.readFileSync(skillMdPath, 'utf8');
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!match || match[1] === undefined) {
    return {};
  }
  const data: Record<string, string> = {};
  const lines = match[1].split(/\r?\n/);
  let idx = 0;
  while (idx < lines.length) {
    const line = lines[idx]!;
    const colonIdx = line.indexOf(':');
    if (colonIdx !== -1 && !line.startsWith(' ')) {
      const key = line.slice(0, colonIdx).trim();
      const val = line.slice(colonIdx + 1).trim();
      if (val === '>-' || val === '>' || val === '|' || val === '|-') {
        const parts: string[] = [];
        idx += 1;
        while (idx < lines.length) {
          const nextLine = lines[idx]!;
          if (nextLine.startsWith('  ') || nextLine.trim().length === 0) {
            parts.push(nextLine.trim());
            idx += 1;
          } else {
            break;
          }
        }
        data[key] = parts.filter(Boolean).join(' ');
        continue;
      }
      data[key] = val.replace(/^["']+|["']+$/g, '');
    }
    idx += 1;
  }
  return data;
}

function checkL1(skillDir: string): {
  passed: boolean;
  reasons: string[];
  hasNegCue: boolean;
} {
  const reasons: string[] = [];
  const skillMd = path.join(skillDir, 'SKILL.md');
  if (!isFile(skillMd)) {
    return { passed: false, reasons: ['Missing SKILL.md'], hasNegCue: false };
  }
  const fm = parseFrontmatter(skillMd);
  const name = fm.name ?? '';
  const desc = fm.description ?? '';
  const dirName = path.basename(skillDir);
  if (!name || name !== dirName) {
    reasons.push(`Frontmatter name '${name}' != '${dirName}'`);
  }
  if (name && (!NAME_RE.test(name) || name.length > 64)) {
    reasons.push('Name must be kebab-case <= 64 chars');
  }
  if (!desc) {
    reasons.push('Missing description');
  } else if (desc.length > 1024) {
    reasons.push(`Description length ${desc.length} > 1024`);
  }
  return {
    passed: reasons.length === 0,
    reasons,
    hasNegCue: NEG_CUE_RE.test(desc),
  };
}

function checkL2(
  root: string,
  domain: string,
  skillDir: string,
): { passed: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const evalsFile = path.join(skillDir, 'evals', 'evals.json');
  if (!isFile(evalsFile)) {
    return { passed: false, reasons: ['Missing evals/evals.json'] };
  }
  const { errors, warnings } = validateEvalSuite(domain, skillDir);
  reasons.push(...errors, ...warnings);

  const scriptsDir = path.join(skillDir, 'scripts');
  if (isDirectory(scriptsDir)) {
    const scripts = fs
      .readdirSync(scriptsDir)
      .filter((name) => name.endsWith('.py') && !name.startsWith('_'))
      .sort();
    const skillName = path.basename(skillDir);
    for (const scriptName of scripts) {
      const repoTest = path.join(root, 'tests', `test_${scriptName}`);
      const localTest = path.join(skillDir, 'tests', `test_${scriptName}`);
      if (!isFile(repoTest) && !isFile(localTest)) {
        reasons.push(
          `Missing unit test for bundled script: tests/test_${scriptName} or ` +
            `${skillName}/tests/test_${scriptName}`,
        );
      }
    }
  }
  return { passed: reasons.length === 0, reasons };
}

/** Options for `runSecurityChecks`. */
export interface SecurityCheckOptions {
  runAstGate?: boolean;
  securityScript?: string | null;
}

/** Runs symlink audit, extended secret scan, and optional `check_agent_security.py`. */
export function runSecurityChecks(
  root: string,
  skillDir: string,
  options: SecurityCheckOptions = {},
): { passed: boolean; reasons: string[] } {
  const { runAstGate = true, securityScript = null } = options;
  const reasons: string[] = [];
  const skillResolved = fs.realpathSync(skillDir);

  // 1. Symlink & path-traversal audit inside skill directory.
  for (const entry of walkEntriesSorted(skillDir)) {
    if (isSymlink(entry)) {
      const rel = toPosixPath(path.relative(skillDir, entry));
      try {
        const target = fs.realpathSync(entry);
        if (!isPathInside(target, skillResolved)) {
          reasons.push(`Symlink escapes skill dir: ${rel}`);
        }
      } catch {
        reasons.push(`Symlink escapes skill dir: ${rel}`);
      }
    }
  }

  // 2. Extended secret scan on skill text files.
  const secretRules = buildExtendedSecretRules();
  for (const entry of walkEntriesSorted(skillDir)) {
    if (isSymlink(entry) || !isFile(entry)) {
      continue;
    }
    if (BINARY_EXTENSIONS.has(path.extname(entry).toLowerCase())) {
      continue;
    }
    const text = fs.readFileSync(entry, 'utf8');
    for (const rule of secretRules) {
      if (rule.pattern.test(text)) {
        const rel = toPosixPath(path.relative(skillDir, entry));
        reasons.push(`Extended secret rule ${rule.name} matched in ${rel}`);
      }
    }
  }

  // 3. Optional external Python AST security gate.
  let secScript: string | null = null;
  if (securityScript !== null) {
    if (!isFile(securityScript)) {
      reasons.push(`Security script not found: ${securityScript}`);
      return { passed: false, reasons };
    }
    secScript = securityScript;
  } else {
    const defaultScript = path.join(
      root,
      'agent-architecture',
      'skills',
      'agentic-security-boundaries',
      'scripts',
      'check_agent_security.py',
    );
    if (isFile(defaultScript)) {
      secScript = defaultScript;
    }
  }

  if (runAstGate && secScript !== null) {
    const proc = spawnSync(
      'python3',
      ['-B', secScript, '--repo', skillDir, '--strict', '--json'],
      {
        encoding: 'utf8',
        timeout: 60_000,
        shell: false,
      },
    );
    if (proc.error) {
      reasons.push(`check_agent_security failed to run: ${proc.error.message}`);
    } else if ((proc.status ?? 1) !== 0) {
      try {
        const payload = parseJsonStrict<unknown>(proc.stdout ?? '');
        if (isPlainObject(payload)) {
          const count =
            Math.trunc(Number(payload.error_count ?? 0)) +
            Math.trunc(Number(payload.warning_count ?? 0));
          reasons.push(`check_agent_security failed (${count} finding(s))`);
        } else {
          reasons.push(`check_agent_security exited ${proc.status ?? 1}`);
        }
      } catch {
        reasons.push(`check_agent_security exited ${proc.status ?? 1}`);
      }
    }
  }

  return { passed: reasons.length === 0, reasons };
}

function parseIsoUtc(raw: string): Date | null {
  const normalized = /([zZ]|[+-]\d{2}:?\d{2})$/.test(raw) ? raw : `${raw}Z`;
  const ms = Date.parse(normalized);
  if (Number.isNaN(ms)) {
    return null;
  }
  return new Date(ms);
}

function checkL4L5(
  skillDir: string,
  now: Date,
): {
  l4Ok: boolean;
  l4Reasons: string[];
  l5Ok: boolean;
  l5Reasons: string[];
} {
  const certPath = path.join(skillDir, 'evals', 'certification.json');
  if (!isFile(certPath)) {
    return {
      l4Ok: false,
      l4Reasons: ['Missing evals/certification.json'],
      l5Ok: false,
      l5Reasons: ['Requires L4 certification'],
    };
  }

  let certRaw: unknown;
  try {
    certRaw = loadJsonStrict<unknown>(certPath);
  } catch (err: unknown) {
    const msg = `Invalid certification.json: ${formatError(err)}`;
    return { l4Ok: false, l4Reasons: [msg], l5Ok: false, l5Reasons: [msg] };
  }

  const schema = loadSchema('certification.schema.json');
  const errs = validateInstance(certRaw, schema);
  if (errs.length > 0 || !isPlainObject(certRaw)) {
    return { l4Ok: false, l4Reasons: errs, l5Ok: false, l5Reasons: errs };
  }

  const cert = certRaw as unknown as CertificationAttestation;
  const l4Reasons: string[] = [];
  const l5Reasons: string[] = [];
  const dirName = path.basename(skillDir);

  if (cert.skill !== dirName) {
    l4Reasons.push(`certification.json skill '${cert.skill}' != '${dirName}'`);
  }
  const currentSha = sha256File(path.join(skillDir, 'SKILL.md'));
  if (cert.skill_sha256 !== currentSha) {
    l4Reasons.push('certification.json skill_sha256 does not match SKILL.md');
  }

  let budgets: PartialEvalBudgets = {};
  const suitePath = path.join(skillDir, 'evals', 'evals.json');
  if (isFile(suitePath)) {
    try {
      const suite = loadJsonStrict<Record<string, unknown>>(suitePath);
      if (isPlainObject(suite.budgets)) {
        budgets = suite.budgets as PartialEvalBudgets;
      }
    } catch {
      // Ignore invalid suite here; L2 already validates it.
    }
  }
  const maxTokR = Number(budgets.max_token_ratio ?? 1.35);
  const maxDurR = Number(budgets.max_duration_ratio ?? 1.4);

  const passingFamilies = new Set<string>();
  for (const res of cert.model_results) {
    const ok =
      Math.trunc(Number(res.trials)) >= 5 &&
      Number(res.delta_pass_rate) >= 0.1 &&
      Number(res.p_value) < 0.05 &&
      Number(res.trigger_f1) >= 0.85 &&
      Number(res.trigger_fpr) <= 0.1 &&
      Number(res.token_ratio) <= maxTokR &&
      Number(res.duration_ratio) <= maxDurR;
    if (ok) {
      passingFamilies.add(String(res.model_family));
    }
  }

  if (passingFamilies.size < 2) {
    l4Reasons.push(
      `Need >= 2 qualifying model families; found ${passingFamilies.size}`,
    );
  }

  const l4Ok = l4Reasons.length === 0;
  if (!l4Ok) {
    return { l4Ok: false, l4Reasons, l5Ok: false, l5Reasons: ['Requires L4'] };
  }

  const certDt = parseIsoUtc(String(cert.certified_at));
  if (certDt === null) {
    l5Reasons.push('Unparseable certified_at timestamp');
  } else {
    const ageDays = Math.floor(
      (now.getTime() - certDt.getTime()) / 86_400_000,
    );
    if (ageDays > 90) {
      l5Reasons.push(`Certification age ${ageDays}d exceeds 90-day limit`);
    }
  }
  if (passingFamilies.size < 3) {
    l5Reasons.push(
      `L5 requires >= 3 qualifying model families; found ${passingFamilies.size}`,
    );
  }
  if (
    !cert.blind_sxs ||
    Number(cert.blind_sxs.win_or_tie_rate ?? 0) < 0.5
  ) {
    l5Reasons.push('Missing blind_sxs with win_or_tie_rate >= 0.50');
  }
  if (!cert.tuning_provenance) {
    l5Reasons.push('Missing tuning_provenance');
  }

  return { l4Ok, l4Reasons, l5Ok: l5Reasons.length === 0, l5Reasons };
}

/** Options for `scoreSkill`. */
export interface ScoreSkillOptions extends SecurityCheckOptions {
  now?: Date;
}

/** Computes the L0–L5 maturity record for a single skill. */
export function scoreSkill(
  root: string,
  domain: string,
  skillDir: string,
  options: ScoreSkillOptions = {},
): SkillScore {
  const { runAstGate = true, now = new Date(), securityScript = null } = options;

  const l1 = checkL1(skillDir);
  const l2 = l1.passed
    ? checkL2(root, domain, skillDir)
    : { passed: false, reasons: ['Requires L1'] };
  const l3 = l2.passed
    ? runSecurityChecks(root, skillDir, { runAstGate, securityScript })
    : { passed: false, reasons: ['Requires L2'] };

  let l4Ok = false;
  let l4Reasons = ['Requires L3'];
  let l5Ok = false;
  let l5Reasons = ['Requires L4'];
  if (l3.passed) {
    const l45 = checkL4L5(skillDir, now);
    l4Ok = l45.l4Ok;
    l4Reasons = l45.l4Reasons;
    l5Ok = l45.l5Ok;
    l5Reasons = l45.l5Reasons;
  }

  let tier: MaturityTier = 'L0';
  const ladder: ReadonlyArray<readonly [MaturityTier, boolean]> = [
    ['L1', l1.passed],
    ['L2', l2.passed],
    ['L3', l3.passed],
    ['L4', l4Ok],
    ['L5', l5Ok],
  ];
  for (const [candidate, ok] of ladder) {
    if (ok) {
      tier = candidate;
    } else {
      break;
    }
  }

  return {
    domain,
    skill: path.basename(skillDir),
    tier,
    tier_name: TIER_NAMES[tier],
    has_negative_routing_cue: l1.hasNegCue,
    gates: {
      L1: { passed: l1.passed, reasons: l1.reasons },
      L2: { passed: l2.passed, reasons: l2.reasons },
      L3: { passed: l3.passed, reasons: l3.reasons },
      L4: { passed: l4Ok, reasons: l4Reasons },
      L5: { passed: l5Ok, reasons: l5Reasons },
    },
  };
}
