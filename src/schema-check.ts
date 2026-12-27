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
 * Lightweight zero-dependency JSON Schema validator for evaluation contracts.
 *
 * Supports the Draft 2020-12 subset used across `schemas/eval/*.schema.json`:
 * `type`, `const`, `enum`, `required`, `properties`, `additionalProperties`,
 * `items`, `minItems`, `maxItems`, `minLength`, `maxLength`, `pattern`,
 * `minimum`, and `maximum`.
 */

import fs from 'node:fs';
import path from 'node:path';

import { formatError } from './errors.js';
import type { JsonSchema, ValidationResult } from './types/index.js';
import {
  FRAMEWORK_ROOT,
  compilePattern,
  hasOwn,
  isDirectory,
  isFile,
  isPathInside,
  isPlainObject,
  isSymlink,
  jsonEqual,
  loadJsonStrict,
  resolveRealOrLexical,
} from './utils.js';

export const QUADRANTS: ReadonlySet<string> = new Set([
  'explicit',
  'implicit',
  'contextual',
  'negative',
]);

function matchesType(value: unknown, expected: string): boolean {
  switch (expected) {
    case 'object':
      return isPlainObject(value);
    case 'array':
      return Array.isArray(value);
    case 'string':
      return typeof value === 'string';
    case 'boolean':
      return typeof value === 'boolean';
    case 'integer':
      return typeof value === 'number' && Number.isInteger(value);
    case 'number':
      return typeof value === 'number' && Number.isFinite(value);
    case 'null':
      return value === null;
    default:
      return false;
  }
}

function describeType(value: unknown): string {
  if (value === null) {
    return 'null';
  }
  if (Array.isArray(value)) {
    return 'array';
  }
  return typeof value;
}

/** Validates `instance` against a Draft 2020-12 JSON Schema subset. */
export function validateInstance(
  instance: unknown,
  schema: JsonSchema,
  jsonPath = '$',
): string[] {
  const errors: string[] = [];
  const expectedType = schema.type;
  if (typeof expectedType === 'string' && !matchesType(instance, expectedType)) {
    errors.push(
      `${jsonPath}: expected type '${expectedType}', got '${describeType(instance)}'`,
    );
    return errors;
  }
  if (
    Array.isArray(expectedType) &&
    !expectedType.some((t) => matchesType(instance, t))
  ) {
    errors.push(
      `${jsonPath}: expected one of ${JSON.stringify(expectedType)}, got '${describeType(instance)}'`,
    );
    return errors;
  }

  if (hasOwn(schema, 'const') && !jsonEqual(instance, schema.const)) {
    errors.push(`${jsonPath}: expected const ${JSON.stringify(schema.const)}`);
  }
  if (
    Array.isArray(schema.enum) &&
    !schema.enum.some((opt) => jsonEqual(instance, opt))
  ) {
    errors.push(
      `${jsonPath}: value ${JSON.stringify(instance)} not in enum ${JSON.stringify(schema.enum)}`,
    );
  }

  if (typeof instance === 'string') {
    if (schema.minLength !== undefined && instance.length < schema.minLength) {
      errors.push(`${jsonPath}: length < minLength ${schema.minLength}`);
    }
    if (schema.maxLength !== undefined && instance.length > schema.maxLength) {
      errors.push(`${jsonPath}: length > maxLength ${schema.maxLength}`);
    }
    if (schema.pattern !== undefined) {
      const rx = compilePattern(schema.pattern);
      if (!rx.test(instance)) {
        errors.push(
          `${jsonPath}: does not match pattern ${JSON.stringify(schema.pattern)}`,
        );
      }
    }
  }

  if (typeof instance === 'number') {
    if (schema.minimum !== undefined && instance < schema.minimum) {
      errors.push(`${jsonPath}: ${instance} < minimum ${schema.minimum}`);
    }
    if (schema.maximum !== undefined && instance > schema.maximum) {
      errors.push(`${jsonPath}: ${instance} > maximum ${schema.maximum}`);
    }
  }

  if (Array.isArray(instance)) {
    if (schema.minItems !== undefined && instance.length < schema.minItems) {
      errors.push(`${jsonPath}: len < minItems ${schema.minItems}`);
    }
    if (schema.maxItems !== undefined && instance.length > schema.maxItems) {
      errors.push(`${jsonPath}: len > maxItems ${schema.maxItems}`);
    }
    if (schema.items && isPlainObject(schema.items)) {
      for (let idx = 0; idx < instance.length; idx += 1) {
        errors.push(
          ...validateInstance(instance[idx], schema.items, `${jsonPath}[${idx}]`),
        );
      }
    }
  }

  if (isPlainObject(instance)) {
    const props = schema.properties ?? {};
    for (const reqKey of schema.required ?? []) {
      if (!hasOwn(instance, reqKey)) {
        errors.push(`${jsonPath}: missing required key '${reqKey}'`);
      }
    }
    const addProps = schema.additionalProperties ?? true;
    for (const [key, val] of Object.entries(instance)) {
      const childPath = `${jsonPath}.${key}`;
      if (hasOwn(props, key) && isPlainObject(props[key])) {
        errors.push(...validateInstance(val, props[key], childPath));
      } else if (addProps === false) {
        errors.push(`${jsonPath}: unexpected property '${key}'`);
      } else if (isPlainObject(addProps)) {
        errors.push(...validateInstance(val, addProps, childPath));
      }
    }
  }

  return errors;
}

/**
 * Loads a built-in schema from `schemas/eval/<schemaName>`.
 *
 * Defaults to `FRAMEWORK_ROOT/schemas/eval` so target repositories do not need
 * to vendor schemas and cannot spoof built-in contracts.
 */
export function loadSchema(
  schemaName: string,
  schemaRoot?: string,
): JsonSchema {
  const base = schemaRoot ?? path.join(FRAMEWORK_ROOT, 'schemas', 'eval');
  return loadJsonStrict<JsonSchema>(path.join(base, schemaName));
}

/**
 * Validates a skill's `evals/evals.json` and optional contract files
 * (`rubric.schema.json`, `certification.json`).
 */
export function validateEvalSuite(
  domain: string,
  skillDir: string,
  schemaRoot?: string,
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const evalsDir = path.join(skillDir, 'evals');
  const evalsFile = path.join(evalsDir, 'evals.json');
  if (!isFile(evalsFile)) {
    return { errors: [`${evalsFile}: missing evals.json`], warnings };
  }

  let suite: unknown;
  try {
    suite = loadJsonStrict(evalsFile);
  } catch (err: unknown) {
    return { errors: [`${evalsFile}: invalid JSON: ${formatError(err)}`], warnings };
  }

  const schema = loadSchema('evals.schema.json', schemaRoot);
  errors.push(...validateInstance(suite, schema));
  if (errors.length > 0 || !isPlainObject(suite)) {
    return { errors, warnings };
  }

  const skillName = String(suite.skill);
  const suiteDomain = String(suite.domain);
  const dirName = path.basename(skillDir);
  if (skillName !== dirName) {
    errors.push(`$.skill '${skillName}' != directory '${dirName}'`);
  }
  if (suiteDomain !== domain) {
    errors.push(`$.domain '${suiteDomain}' != domain '${domain}'`);
  }

  const seenTriggers = new Set<string>();
  const quadrantsPresent = new Set<string>();
  const triggers = suite.triggers as Array<Record<string, unknown>>;
  for (const trig of triggers) {
    const tid = String(trig.id);
    if (seenTriggers.has(tid)) {
      errors.push(`$.triggers: duplicate id '${tid}'`);
    }
    seenTriggers.add(tid);
    const quad = String(trig.quadrant);
    quadrantsPresent.add(quad);
    const shouldTrigger = Boolean(trig.should_trigger);
    if (quad === 'negative' && shouldTrigger) {
      errors.push(
        `$.triggers.${tid}: negative control must set should_trigger=false`,
      );
    }
    if (quad !== 'negative' && !shouldTrigger) {
      errors.push(
        `$.triggers.${tid}: ${quad} quadrant must set should_trigger=true`,
      );
    }
  }

  const missingQuads = Array.from(QUADRANTS)
    .filter((q) => !quadrantsPresent.has(q))
    .sort();
  if (missingQuads.length > 0) {
    errors.push(
      `$.triggers: missing quadrants ${JSON.stringify(missingQuads)} (require explicit, implicit, contextual, negative)`,
    );
  }

  const seenEvals = new Set<string>();
  const categoriesPresent = new Set<string>();
  const fixturesRoot = resolveRealOrLexical(path.join(evalsDir, 'fixtures'));
  const evalCases = suite.evals as Array<Record<string, unknown>>;

  for (const evalCase of evalCases) {
    const cid = String(evalCase.id);
    if (seenEvals.has(cid)) {
      errors.push(`$.evals: duplicate id '${cid}'`);
    }
    seenEvals.add(cid);
    categoriesPresent.add(String(evalCase.goal_category));

    const fixture = evalCase.fixture;
    if (typeof fixture === 'string' && fixture.length > 0) {
      const candidate = path.resolve(fixturesRoot, fixture);
      let fixResolved: string;
      let brokenLink = false;
      if (isSymlink(candidate)) {
        try {
          fixResolved = fs.realpathSync(candidate);
        } catch {
          fixResolved = candidate;
          brokenLink = true;
        }
      } else {
        fixResolved = resolveRealOrLexical(candidate);
      }

      if (!isPathInside(fixResolved, fixturesRoot)) {
        errors.push(
          `$.evals.${cid}.fixture: escapes evals/fixtures directory: ${fixture}`,
        );
      } else if (brokenLink || !isDirectory(fixResolved)) {
        errors.push(
          `$.evals.${cid}.fixture: fixture must be an existing directory: ${fixture}`,
        );
      }
    }

    const assertions = Array.isArray(evalCase.assertions)
      ? (evalCase.assertions as Array<Record<string, unknown>>)
      : [];
    for (const assertion of assertions) {
      const aid = String(assertion.id ?? '?');
      for (const rfield of ['pattern', 'command_pattern'] as const) {
        const rawPat = assertion[rfield];
        if (rawPat !== undefined && rawPat !== null) {
          if (typeof rawPat !== 'string') {
            errors.push(
              `$.evals.${cid}.assertions.${aid}.${rfield}: must be a string`,
            );
          } else {
            try {
              compilePattern(rawPat);
            } catch (err: unknown) {
              errors.push(
                `$.evals.${cid}.assertions.${aid}.${rfield}: invalid regex: ${formatError(err)}`,
              );
            }
          }
        }
      }
    }
  }

  if (evalCases.length < 3) {
    warnings.push(
      `L2 requires >= 3 functional evals; found ${evalCases.length}`,
    );
  }
  if (categoriesPresent.size < 2) {
    warnings.push(
      `L2 requires >= 2 goal_category values; found ${JSON.stringify(Array.from(categoriesPresent).sort())}`,
    );
  }

  const rubricOverride = path.join(evalsDir, 'rubric.schema.json');
  if (isFile(rubricOverride)) {
    try {
      loadJsonStrict(rubricOverride);
    } catch (err: unknown) {
      errors.push(`${rubricOverride}: invalid JSON: ${formatError(err)}`);
    }
  }

  const certFile = path.join(evalsDir, 'certification.json');
  if (isFile(certFile)) {
    try {
      const cert = loadJsonStrict(certFile);
      const certSchema = loadSchema('certification.schema.json', schemaRoot);
      errors.push(...validateInstance(cert, certSchema, 'certification$'));
    } catch (err: unknown) {
      errors.push(`${certFile}: invalid JSON: ${formatError(err)}`);
    }
  }

  return { errors, warnings };
}
