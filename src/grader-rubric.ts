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

/** Layer B qualitative rubric judge and verbatim evidence verifier. */

import fs from 'node:fs';
import path from 'node:path';

import { formatError } from './errors.js';
import { callOpenAICompat } from './providers.js';
import { loadSchema, validateInstance } from './schema-check.js';
import type {
  EvalCase,
  EvidenceVerification,
  JsonSchema,
  JudgeConfig,
  RubricOutput,
} from './types/index.js';
import {
  isDirectory,
  isFile,
  isPathInside,
  isPlainObject,
  isSymlink,
  loadJsonStrict,
  parseJsonStrict,
  resolveRealOrLexical,
  toPosixPath,
  walkEntriesSorted,
} from './utils.js';

function normalizeWhitespace(text: string): string {
  return text.trim().split(/\s+/).filter(Boolean).join(' ');
}

/** Confirms every cited quote appears in its claimed trial artifact. */
export function verifyRubricEvidence(
  rubricOutput: Readonly<Record<string, unknown>>,
  trialDir: string,
): EvidenceVerification {
  const trialResolved = fs.realpathSync(trialDir);
  const missing: string[] = [];
  const cache = new Map<string, string>();

  const checks = Array.isArray(rubricOutput.checks)
    ? (rubricOutput.checks as Array<Record<string, unknown>>)
    : [];

  for (const check of checks) {
    const cid = String(check.check_id ?? '?');
    const evidenceList = Array.isArray(check.evidence)
      ? (check.evidence as Array<Record<string, unknown>>)
      : [];
    for (const item of evidenceList) {
      const source = String(item.source ?? '');
      const quote = String(item.quote ?? '');
      const normQuote = normalizeWhitespace(quote);
      if (!source || !normQuote) {
        missing.push(`${cid}: empty source or quote`);
        continue;
      }
      const srcPath = resolveRealOrLexical(path.resolve(trialResolved, source));
      if (!isPathInside(srcPath, trialResolved) || !isFile(srcPath)) {
        missing.push(`${cid}: source not found (${source})`);
        continue;
      }
      let cached = cache.get(source);
      if (cached === undefined) {
        cached = normalizeWhitespace(fs.readFileSync(srcPath, 'utf8'));
        cache.set(source, cached);
      }
      if (!cached.includes(normQuote)) {
        missing.push(
          `${cid}: quote not found in ${source}: ${JSON.stringify(quote.slice(0, 80))}`,
        );
      }
    }
  }

  return { verified: missing.length === 0, missing_quotes: missing };
}

/** Builds `(systemPrompt, userPrompt)` for the rubric judge. */
export function buildRubricPrompt(
  evalCase: Pick<EvalCase, 'prompt' | 'rubric_criteria'>,
  trialDir: string,
  schema: JsonSchema,
): { systemPrompt: string; userPrompt: string } {
  const tracePath = path.join(trialDir, 'trace.jsonl');
  const traceText = isFile(tracePath) ? fs.readFileSync(tracePath, 'utf8') : '';

  const outputSnippets: string[] = [];
  for (const base of [
    path.join(trialDir, 'outputs'),
    path.join(trialDir, 'workdir', 'outputs'),
  ]) {
    if (!isDirectory(base)) {
      continue;
    }
    for (const entry of walkEntriesSorted(base)) {
      if (!isSymlink(entry) && isFile(entry)) {
        const rel = toPosixPath(path.relative(trialDir, entry));
        const body = fs.readFileSync(entry, 'utf8').slice(0, 8000);
        outputSnippets.push(`### ${rel}\n\`\`\`\n${body}\n\`\`\``);
      }
    }
  }

  const systemPrompt =
    'You are a strict evaluation judge. Return ONLY valid JSON matching the ' +
    'provided JSON Schema. Every check MUST cite at least one exact ' +
    'verbatim quote copied directly from trace.jsonl or an outputs/ file.';

  const criteriaJson = JSON.stringify(evalCase.rubric_criteria ?? [], null, 2);
  const schemaJson = JSON.stringify(schema, null, 2);
  const userPrompt =
    `## Task Prompt\n${evalCase.prompt}\n\n` +
    `## Rubric Criteria\n\`\`\`json\n${criteriaJson}\n\`\`\`\n\n` +
    `## trace.jsonl\n\`\`\`jsonl\n${traceText.slice(0, 16000)}\n\`\`\`\n\n` +
    `## Outputs\n${outputSnippets.join('')}\n\n` +
    `## Required Output JSON Schema\n\`\`\`json\n${schemaJson}\n\`\`\`\n`;

  return { systemPrompt, userPrompt };
}

/** Options for `gradeTrialRubric`. */
export interface GradeTrialRubricOptions {
  skillDir: string;
  evalCase: Pick<EvalCase, 'prompt' | 'rubric_criteria'>;
  trialDir: string;
  judge?: JudgeConfig;
  fixtureRubricPath?: string | null;
  schemaRoot?: string;
}

/** Result returned by `gradeTrialRubric`. */
export interface RubricGradeResult {
  rubric: RubricOutput | null;
  evidenceVerification: EvidenceVerification | null;
  schemaErrors: string[];
}

/** Evaluates Layer B rubric via judge fixture or live endpoint. */
export async function gradeTrialRubric(
  options: GradeTrialRubricOptions,
): Promise<RubricGradeResult> {
  const {
    skillDir,
    evalCase,
    trialDir,
    judge = { provider: 'none' },
    fixtureRubricPath = null,
    schemaRoot,
  } = options;

  if (!evalCase.rubric_criteria || evalCase.rubric_criteria.length === 0) {
    return { rubric: null, evidenceVerification: null, schemaErrors: [] };
  }

  const override = path.join(skillDir, 'evals', 'rubric.schema.json');
  const schema = isFile(override)
    ? loadJsonStrict<JsonSchema>(override)
    : loadSchema('rubric.schema.json', schemaRoot);

  let rawOutput: unknown = null;
  if (fixtureRubricPath && isFile(fixtureRubricPath)) {
    rawOutput = loadJsonStrict<unknown>(fixtureRubricPath);
  } else if (judge.provider === 'none') {
    return { rubric: null, evidenceVerification: null, schemaErrors: [] };
  } else if (judge.provider === 'openai-compat') {
    if (!judge.model) {
      return {
        rubric: null,
        evidenceVerification: null,
        schemaErrors: ['judge model is required for openai-compat'],
      };
    }
    const { systemPrompt, userPrompt } = buildRubricPrompt(
      evalCase,
      trialDir,
      schema,
    );
    const { content } = await callOpenAICompat({
      systemPrompt,
      userPrompt,
      model: judge.model,
      baseUrl: judge.baseUrl,
      apiKeyEnv: judge.apiKeyEnv,
      timeoutSeconds: judge.timeoutSeconds,
    });
    try {
      rawOutput = parseJsonStrict<unknown>(content);
    } catch (err: unknown) {
      return {
        rubric: null,
        evidenceVerification: { verified: false, missing_quotes: [] },
        schemaErrors: [`Invalid judge JSON: ${formatError(err)}`],
      };
    }
  } else {
    return {
      rubric: null,
      evidenceVerification: null,
      schemaErrors: [`Unsupported judge provider: '${String(judge.provider)}'`],
    };
  }

  const schemaErrors = validateInstance(rawOutput, schema);
  if (schemaErrors.length > 0 || !isPlainObject(rawOutput)) {
    return {
      rubric: isPlainObject(rawOutput) ? (rawOutput as RubricOutput) : null,
      evidenceVerification: { verified: false, missing_quotes: [] },
      schemaErrors,
    };
  }

  const evidenceVerification = verifyRubricEvidence(rawOutput, trialDir);
  return {
    rubric: rawOutput as RubricOutput,
    evidenceVerification,
    schemaErrors: [],
  };
}
