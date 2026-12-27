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

/** Clean per-arm/trial workspace and environment isolation. */

import fs from 'node:fs';
import path from 'node:path';

import { ValidationError } from './errors.js';
import type { EvalArm, TrialEnvironment } from './types/index.js';
import {
  isDirectory,
  isPathInside,
  isSymlink,
  resolveRealOrLexical,
  walkEntriesSorted,
} from './utils.js';

export const DEFAULT_ENV_ALLOWLIST: ReadonlySet<string> = new Set([
  'PATH',
  'LANG',
  'LC_ALL',
  'TZ',
  'TERM',
  'USER',
  'LOGNAME',
  'SYSTEMROOT',
]);

const EXACT_IGNORED_NAMES: ReadonlySet<string> = new Set([
  '__pycache__',
  '.pytest_cache',
  '.git',
  '.eval-workspaces',
  'evals',
]);

function shouldIgnoreSkillEntry(name: string): boolean {
  if (EXACT_IGNORED_NAMES.has(name)) {
    return true;
  }
  if (name.endsWith('.pyc') || name.endsWith('-workspace')) {
    return true;
  }
  return false;
}

function copySkillTree(srcDir: string, dstDir: string): void {
  // Use a manual recursive walk instead of `fs.cpSync` because Node throws
  // ERR_FS_CP_EINVAL when `dstDir` sits inside an ignored subdirectory of
  // `srcDir` (e.g., single-skill repos running with `.eval-workspaces/`).
  const dstResolved = path.resolve(dstDir);
  const visit = (currentSrc: string, currentDst: string): void => {
    fs.mkdirSync(currentDst, { recursive: true });
    const entries = fs.readdirSync(currentSrc, { withFileTypes: true });
    entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const entry of entries) {
      if (shouldIgnoreSkillEntry(entry.name)) {
        continue;
      }
      const nextSrc = path.join(currentSrc, entry.name);
      const nextDst = path.join(currentDst, entry.name);
      if (isPathInside(dstResolved, path.resolve(nextSrc))) {
        continue;
      }
      if (entry.isSymbolicLink()) {
        fs.symlinkSync(fs.readlinkSync(nextSrc), nextDst);
      } else if (entry.isDirectory()) {
        visit(nextSrc, nextDst);
      } else {
        fs.copyFileSync(nextSrc, nextDst);
      }
    }
  };
  visit(path.resolve(srcDir), dstResolved);
}

/**
 * Copies fixture contents into `workdir` while rejecting any fixture directory
 * or symlink (including broken symlinks) escaping `skillRoot`.
 */
export function copyFixtureSafely(
  fixtureDir: string,
  workdir: string,
  skillRoot: string,
): void {
  const skillResolved = fs.realpathSync(skillRoot);
  const fixtureResolved = fs.realpathSync(fixtureDir);
  if (!isPathInside(fixtureResolved, skillResolved)) {
    throw new ValidationError(`Fixture escapes skill directory: ${fixtureDir}`);
  }
  for (const entry of walkEntriesSorted(fixtureDir)) {
    const rel = path.relative(fixtureDir, entry);
    const dest = path.join(workdir, rel);
    if (isSymlink(entry)) {
      let target: string;
      try {
        target = fs.realpathSync(entry);
      } catch {
        throw new ValidationError(`Broken fixture symlink: ${entry}`);
      }
      if (!isPathInside(target, skillResolved)) {
        throw new ValidationError(
          `Fixture symlink escapes skill directory: ${entry}`,
        );
      }
      continue;
    }
    if (isDirectory(entry)) {
      fs.mkdirSync(dest, { recursive: true });
    } else {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(entry, dest);
    }
  }
}

/** Constructs a minimal scrubbed environment pointing agent homes locally. */
export function buildScrubbedEnv(
  homeDir: string,
  extraAllowlist: readonly string[] = [],
  baseEnv?: Readonly<Record<string, string | undefined>>,
): Record<string, string> {
  const source = baseEnv ?? process.env;
  const allowed = new Set<string>(DEFAULT_ENV_ALLOWLIST);
  for (const key of extraAllowlist) {
    allowed.add(key);
  }
  const cleaned: Record<string, string> = {};
  for (const [key, val] of Object.entries(source)) {
    if (allowed.has(key) && val !== undefined) {
      cleaned[key] = val;
    }
  }
  cleaned.HOME = homeDir;
  cleaned.XDG_CONFIG_HOME = path.join(homeDir, '.config');
  cleaned.XDG_CACHE_HOME = path.join(homeDir, '.cache');
  cleaned.CODEX_HOME = path.join(homeDir, '.codex');
  cleaned.CLAUDE_CONFIG_DIR = path.join(homeDir, '.claude');
  cleaned.TMPDIR = path.join(homeDir, 'tmp');
  cleaned.PYTHONDONTWRITEBYTECODE = '1';
  return cleaned;
}

/** Options for `prepareTrialEnv`. */
export interface PrepareTrialEnvOptions {
  iterationDir: string;
  evalId: string;
  trial: number;
  arm: EvalArm;
  skillDir: string;
  fixtureDir?: string | null;
  extraSkills?: readonly string[];
  extraEnvKeys?: readonly string[];
}

/** Creates a clean isolated workspace for `(evalId, trial, arm)`. */
export function prepareTrialEnv(
  options: PrepareTrialEnvOptions,
): TrialEnvironment {
  const {
    iterationDir,
    evalId,
    trial,
    arm,
    skillDir,
    fixtureDir = null,
    extraSkills = [],
    extraEnvKeys = [],
  } = options;

  if (arm !== 'with_skill' && arm !== 'without_skill') {
    throw new ValidationError(`Unsupported arm: ${String(arm)}`);
  }

  const trialDir = path.join(
    iterationDir,
    `eval-${evalId}`,
    `trial-${trial}`,
    arm,
  );
  if (fs.existsSync(trialDir)) {
    fs.rmSync(trialDir, { recursive: true, force: true });
  }

  const workdir = path.join(trialDir, 'workdir');
  const outputsDir = path.join(trialDir, 'outputs');
  const homeDir = path.join(trialDir, 'sandbox_home');
  const skillsDir = path.join(homeDir, '.agents', 'skills');

  const dirsToCreate = [
    workdir,
    outputsDir,
    path.join(homeDir, '.config'),
    path.join(homeDir, '.cache'),
    path.join(homeDir, '.codex', 'skills'),
    path.join(homeDir, '.claude', 'skills'),
    path.join(homeDir, 'tmp'),
    skillsDir,
  ];
  for (const dir of dirsToCreate) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (fixtureDir !== null) {
    if (isSymlink(fixtureDir) && !isDirectory(fixtureDir)) {
      throw new ValidationError(`Broken fixture symlink: ${fixtureDir}`);
    }
    if (isDirectory(fixtureDir)) {
      copyFixtureSafely(fixtureDir, workdir, skillDir);
    }
  }

  const skillTargets = [
    skillsDir,
    path.join(homeDir, '.codex', 'skills'),
    path.join(homeDir, '.claude', 'skills'),
  ];
  const skillResolved = resolveRealOrLexical(skillDir);
  const skillBase = path.basename(skillDir);

  for (const extra of extraSkills) {
    if (resolveRealOrLexical(extra) === skillResolved && arm === 'without_skill') {
      continue;
    }
    const extraBase = path.basename(extra);
    for (const targetDir of skillTargets) {
      copySkillTree(extra, path.join(targetDir, extraBase));
    }
  }

  if (arm === 'with_skill') {
    for (const targetDir of skillTargets) {
      const dst = path.join(targetDir, skillBase);
      if (fs.existsSync(dst)) {
        fs.rmSync(dst, { recursive: true, force: true });
      }
      copySkillTree(skillDir, dst);
    }
  }

  const env = buildScrubbedEnv(homeDir, extraEnvKeys);
  return {
    arm,
    trialDir,
    workdir,
    outputsDir,
    homeDir,
    skillsDir,
    tracePath: path.join(trialDir, 'trace.jsonl'),
    timingPath: path.join(trialDir, 'timing.json'),
    gradingPath: path.join(trialDir, 'grading.json'),
    env,
  };
}
