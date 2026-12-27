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

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { EvalError, ValidationError, formatError } from './errors.js';
import type { DiscoveredSkill, JsonValue } from './types/index.js';

export const DEFAULT_WORKSPACE_DIR = '.eval-workspaces';

const SKIP_DIRS: ReadonlySet<string> = new Set([
  'node_modules',
  '__pycache__',
  'venv',
  'dist',
  'build',
]);

function getCurrentDir(): string {
  return path.dirname(fs.realpathSync(fileURLToPath(import.meta.url)));
}

/**
 * Walks upward from `startDir` (or this module's directory) until the
 * package's built-in `schemas/eval/evals.schema.json` is located.
 */
export function resolveFrameworkRoot(startDir?: string): string {
  let cursor = fs.realpathSync(startDir ?? getCurrentDir());
  for (let depth = 0; depth <= 5; depth += 1) {
    const marker = path.join(cursor, 'schemas', 'eval', 'evals.schema.json');
    if (isFile(marker)) {
      return cursor;
    }
    const parent = path.dirname(cursor);
    if (parent === cursor) {
      break;
    }
    cursor = parent;
  }
  throw new EvalError(
    `Could not locate built-in schemas/eval/evals.schema.json starting from ${startDir ?? getCurrentDir()}`,
    'FRAMEWORK_ROOT_NOT_FOUND',
  );
}

/** Resolved root directory of the installed `agent-skills-eval` package. */
export const FRAMEWORK_ROOT: string = resolveFrameworkRoot();

/** Returns true if `value` is a non-null, non-array object. */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Safe `Object.prototype.hasOwnProperty` check. */
export function hasOwn(obj: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

/** Deep JSON equality without treating booleans as numbers. */
export function jsonEqual(left: unknown, right: unknown): boolean {
  if (typeof left === 'boolean' || typeof right === 'boolean') {
    return left === right;
  }
  if (left === right) {
    return true;
  }
  if (left === null || right === null) {
    return false;
  }
  if (typeof left !== typeof right) {
    return false;
  }
  if (Array.isArray(left) && Array.isArray(right)) {
    if (left.length !== right.length) {
      return false;
    }
    for (let i = 0; i < left.length; i += 1) {
      if (!jsonEqual(left[i], right[i])) {
        return false;
      }
    }
    return true;
  }
  if (isPlainObject(left) && isPlainObject(right)) {
    const leftKeys = Object.keys(left);
    const rightKeys = Object.keys(right);
    if (leftKeys.length !== rightKeys.length) {
      return false;
    }
    for (const key of leftKeys) {
      if (!hasOwn(right, key) || !jsonEqual(left[key], right[key])) {
        return false;
      }
    }
    return true;
  }
  return false;
}

/** Parses a JSON string using RFC-8259 semantics (rejects NaN/Infinity). */
export function parseJsonStrict<T = JsonValue>(text: string): T {
  try {
    return JSON.parse(text) as T;
  } catch (err: unknown) {
    throw new ValidationError(`Invalid JSON: ${formatError(err)}`, [], {
      cause: err,
    });
  }
}

/** Loads and strictly parses a UTF-8 JSON file. */
export function loadJsonStrict<T = JsonValue>(filePath: string): T {
  try {
    const text = fs.readFileSync(filePath, 'utf8');
    return parseJsonStrict<T>(text);
  } catch (err: unknown) {
    if (err instanceof ValidationError) {
      throw err;
    }
    throw new EvalError(`Failed to read JSON file ${filePath}: ${formatError(err)}`, 'IO_ERROR', {
      cause: err,
    });
  }
}

/** Serializes a value to RFC-8259 JSON, rejecting `NaN`, `Infinity`, and `-Infinity`. */
export function stringifyJsonStrict(payload: unknown, space?: number): string {
  return JSON.stringify(
    payload,
    (_key: string, value: unknown) => {
      if (typeof value === 'number' && !Number.isFinite(value)) {
        throw new ValidationError(`Non-RFC-8259 JSON number: ${String(value)}`);
      }
      return value;
    },
    space,
  );
}

/** Writes deterministic UTF-8 JSON with 2-space indentation and trailing newline. */
export function writeJson(filePath: string, payload: unknown): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${stringifyJsonStrict(payload, 2)}\n`, 'utf8');
}

/** Returns lowercase hex SHA-256 digest of a file. */
export function sha256File(filePath: string): string {
  const bytes = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

/** Returns lowercase hex SHA-256 digest of a UTF-8 string. */
export function sha256String(text: string): string {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

/** Returns true if `targetPath` exists and is a regular file (following symlinks). */
export function isFile(targetPath: string): boolean {
  try {
    return fs.statSync(targetPath).isFile();
  } catch {
    return false;
  }
}

/** Returns true if `targetPath` exists and is a directory (following symlinks). */
export function isDirectory(targetPath: string): boolean {
  try {
    return fs.statSync(targetPath).isDirectory();
  } catch {
    return false;
  }
}

/** Returns true if `targetPath` is itself a symbolic link (even if broken). */
export function isSymlink(targetPath: string): boolean {
  try {
    return fs.lstatSync(targetPath).isSymbolicLink();
  } catch {
    return false;
  }
}

/** Resolves symlinks if possible; falls back to `path.resolve` if non-existent. */
export function resolveRealOrLexical(targetPath: string): string {
  try {
    return fs.realpathSync(targetPath);
  } catch {
    return path.resolve(targetPath);
  }
}

/** Returns true iff `childPath` equals or resides inside `parentPath`. */
export function isPathInside(childPath: string, parentPath: string): boolean {
  const rel = path.relative(parentPath, childPath);
  return (
    rel === '' ||
    (rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel))
  );
}

/**
 * Recursively lists all entries under `dir` (without following symlinks)
 * in lexicographical order.
 */
export function walkEntriesSorted(dir: string): string[] {
  if (!isDirectory(dir)) {
    return [];
  }
  const results: string[] = [];
  const visit = (current: string): void => {
    const entries = fs.readdirSync(current, { withFileTypes: true });
    entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      results.push(full);
      if (entry.isDirectory() && !entry.isSymbolicLink()) {
        visit(full);
      }
    }
  };
  visit(dir);
  return results;
}

/** Converts a relative/OS path to POSIX forward slashes. */
export function toPosixPath(filePath: string): string {
  return filePath.split(path.sep).join('/');
}

/**
 * Compiles a regular expression, translating Python-style leading inline flags
 * such as `(?i)`, `(?m)`, `(?s)`, or `(?ims)` into JavaScript `RegExp` flags.
 *
 * Never sets the `g` flag so returned instances are safe to reuse with `.test()`.
 */
export function compilePattern(pattern: string, defaultFlags = ''): RegExp {
  const flagSet = new Set<string>();
  for (const ch of defaultFlags) {
    if (ch !== 'g' && ch !== 'y') {
      flagSet.add(ch);
    }
  }
  let body = pattern;
  const leadingFlagRe = /^\(\?([imsx]+)\)/;
  while (true) {
    const match = leadingFlagRe.exec(body);
    if (!match) {
      break;
    }
    const inlineFlags = match[1] ?? '';
    for (const ch of inlineFlags) {
      if (ch === 'x') {
        throw new SyntaxError(
          `Unsupported Python inline regex flag (?x) in pattern: ${pattern}`,
        );
      }
      flagSet.add(ch);
    }
    body = body.slice(match[0].length);
  }
  const flags = Array.from(flagSet).sort().join('');
  return new RegExp(body, flags);
}

/**
 * POSIX-subset command-line splitter (analogous to Python `shlex.split`).
 * Supports single quotes, double quotes, and backslash escapes; rejects empty
 * templates, unclosed quotes, and trailing backslashes.
 */
export function splitShellArgs(template: string): string[] {
  const args: string[] = [];
  let current = '';
  let inToken = false;
  let quote: "'" | '"' | null = null;

  for (let i = 0; i < template.length; i += 1) {
    const ch = template[i]!;
    if (quote === "'") {
      if (ch === "'") {
        quote = null;
      } else {
        current += ch;
      }
      continue;
    }
    if (quote === '"') {
      if (ch === '"') {
        quote = null;
      } else if (ch === '\\') {
        if (i + 1 >= template.length) {
          throw new ValidationError('Trailing backslash in command template');
        }
        const next = template[i + 1]!;
        if (next === '"' || next === '\\' || next === '$' || next === '`') {
          current += next;
          i += 1;
        } else {
          current += ch;
        }
      } else {
        current += ch;
      }
      continue;
    }
    if (/\s/.test(ch)) {
      if (inToken) {
        args.push(current);
        current = '';
        inToken = false;
      }
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      inToken = true;
      continue;
    }
    if (ch === '\\') {
      if (i + 1 >= template.length) {
        throw new ValidationError('Trailing backslash in command template');
      }
      current += template[i + 1]!;
      inToken = true;
      i += 1;
      continue;
    }
    current += ch;
    inToken = true;
  }

  if (quote !== null) {
    throw new ValidationError(`Unclosed quote (${quote}) in command template`);
  }
  if (inToken) {
    args.push(current);
  }
  if (args.length === 0) {
    throw new ValidationError('Command template must not be empty');
  }
  return args;
}

/**
 * Deterministic 32-bit PRNG (Mulberry32) returning values in `[0, 1)`.
 * Note: sequences are deterministic in JS/TS and differ from Python's MT19937.
 */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Rounds a finite number to `decimals` fractional digits (half-away-from-zero). */
export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  const rounded = Math.round((value + Math.sign(value) * Number.EPSILON) * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Returns sorted `(domain, skillDir)` tuples for all skills under `root`.
 *
 * Supports three repository layouts:
 *   1. Single-skill: `<root>/SKILL.md` -> `['default', root]`
 *   2. Flat: `<root>/skills/<skill>/SKILL.md` -> `['default', skillDir]`
 *   3. Multi-domain: `<root>/<domain>/skills/<skill>/SKILL.md`
 */
export function discoverSkills(root: string): DiscoveredSkill[] {
  if (!isDirectory(root)) {
    return [];
  }
  const resolved = fs.realpathSync(root);
  if (isFile(path.join(resolved, 'SKILL.md'))) {
    return [['default', resolved]];
  }

  const found: Array<[string, string]> = [];
  const flatRoot = path.join(resolved, 'skills');
  if (isDirectory(flatRoot)) {
    for (const name of fs.readdirSync(flatRoot).sort()) {
      if (name.startsWith('.')) {
        continue;
      }
      const entry = path.join(flatRoot, name);
      if (isDirectory(entry) && isFile(path.join(entry, 'SKILL.md'))) {
        found.push(['default', entry]);
      }
    }
  }

  for (const domainName of fs.readdirSync(resolved).sort()) {
    if (domainName.startsWith('.') || SKIP_DIRS.has(domainName)) {
      continue;
    }
    const domainDir = path.join(resolved, domainName);
    if (!isDirectory(domainDir)) {
      continue;
    }
    const skillsRoot = path.join(domainDir, 'skills');
    if (!isDirectory(skillsRoot)) {
      continue;
    }
    for (const skillName of fs.readdirSync(skillsRoot).sort()) {
      if (skillName.startsWith('.')) {
        continue;
      }
      const entry = path.join(skillsRoot, skillName);
      if (isDirectory(entry) && isFile(path.join(entry, 'SKILL.md'))) {
        found.push([domainName, entry]);
      }
    }
  }

  found.sort((a, b) => {
    if (a[0] !== b[0]) {
      return a[0] < b[0] ? -1 : 1;
    }
    const nameA = path.basename(a[1]);
    const nameB = path.basename(b[1]);
    return nameA < nameB ? -1 : nameA > nameB ? 1 : 0;
  });
  return found;
}

/** Finds a skill by directory name or `domain/skill` selector. */
export function resolveSkill(
  root: string,
  skillName: string,
): DiscoveredSkill | null {
  for (const [domain, skillDir] of discoverSkills(root)) {
    const base = path.basename(skillDir);
    if (base === skillName || `${domain}/${base}` === skillName) {
      return [domain, skillDir];
    }
  }
  return null;
}
