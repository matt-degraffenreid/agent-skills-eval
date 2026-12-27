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

/** Seeded blind side-by-side comparison with optional position-swap check. */

import fs from 'node:fs';
import path from 'node:path';

import { ValidationError } from './errors.js';
import { loadSchema, validateInstance } from './schema-check.js';
import type {
  BlindCompareMapping,
  BlindCompareResult,
  BlindCompareVerdict,
  BlindWinner,
  JsonSchema,
} from './types/index.js';
import {
  isDirectory,
  isFile,
  isPlainObject,
  isSymlink,
  mulberry32,
  parseJsonStrict,
  toPosixPath,
  walkEntriesSorted,
  writeJson,
} from './utils.js';

const REDACT_PATTERNS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\b[0-9a-f]{40}\b/g, '<REDACTED_SHA>'],
  [/\b[0-9a-f]{64}\b/g, '<REDACTED_SHA256>'],
  [
    /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?/g,
    '<REDACTED_TS>',
  ],
  [/\b(?:with_skill|without_skill)\b/g, '<REDACTED_ARM>'],
];

/** Removes revision SHAs, ISO timestamps, and arm labels before judging. */
export function stripIdentifyingMetadata(text: string): string {
  let cleaned = text;
  for (const [pattern, replacement] of REDACT_PATTERNS) {
    cleaned = cleaned.replace(pattern, replacement);
  }
  return cleaned;
}

/** Deterministically maps anonymized labels `A`/`B` to revision labels. */
export function assignBlindLabels(
  leftLabel: string,
  rightLabel: string,
  seed: number,
): BlindCompareMapping {
  const rng = mulberry32(seed);
  if (rng() < 0.5) {
    return { A: leftLabel, B: rightLabel };
  }
  return { A: rightLabel, B: leftLabel };
}

function collectArtifactText(trialDir: string): string {
  const parts: string[] = [];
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
        const body = fs.readFileSync(entry, 'utf8');
        parts.push(`### ${rel}\n${body}`);
      }
    }
  }
  const tracePath = path.join(trialDir, 'trace.jsonl');
  if (isFile(tracePath)) {
    const rawText = fs.readFileSync(tracePath, 'utf8');
    for (const raw of rawText.split(/\r?\n/)) {
      const line = raw.trim();
      if (!line) {
        continue;
      }
      let ev: unknown;
      try {
        ev = parseJsonStrict<unknown>(line);
      } catch {
        continue;
      }
      if (isPlainObject(ev) && ev.type === 'assistant_message') {
        const content = String(ev.content ?? '');
        if (content) {
          parts.push(content);
        }
      }
    }
  }
  return stripIdentifyingMetadata(parts.join('\n\n'));
}

function unblindWinner(
  winner: BlindWinner,
  mapping: BlindCompareMapping,
): string {
  if (winner === 'A') {
    return mapping.A;
  }
  if (winner === 'B') {
    return mapping.B;
  }
  return 'tie';
}

/** Callback invoked to judge two anonymized candidate outputs. */
export type BlindJudgeFn = (
  textA: string,
  textB: string,
) => BlindCompareVerdict | Promise<BlindCompareVerdict>;

/** Options for `compareBlind`. */
export interface CompareBlindOptions {
  leftLabel: string;
  leftDir: string;
  rightLabel: string;
  rightDir: string;
  outDir: string;
  seed: number;
  judgeFn: BlindJudgeFn;
  positionSwap?: boolean;
  schemaRoot?: string;
}

/** Runs blinded A/B comparison, writes `mapping.json` separately, and unblinds. */
export async function compareBlind(
  options: CompareBlindOptions,
): Promise<BlindCompareResult> {
  const {
    leftLabel,
    leftDir,
    rightLabel,
    rightDir,
    outDir,
    seed,
    judgeFn,
    positionSwap = true,
    schemaRoot,
  } = options;

  if (leftLabel === rightLabel) {
    throw new ValidationError('leftLabel and rightLabel must differ');
  }
  const schema = loadSchema('blind-compare.schema.json', schemaRoot);
  const texts: Record<string, string> = {
    [leftLabel]: collectArtifactText(leftDir),
    [rightLabel]: collectArtifactText(rightDir),
  };
  const mapping = assignBlindLabels(leftLabel, rightLabel, seed);
  writeJson(path.join(outDir, 'mapping.json'), { seed, mapping });

  const verdict1 = await judgeFn(texts[mapping.A] ?? '', texts[mapping.B] ?? '');
  const errs1 = validateInstance(verdict1, schema);
  if (errs1.length > 0) {
    throw new ValidationError(
      `Invalid blind judge output (pass 1): ${errs1.join('; ')}`,
      errs1,
    );
  }
  const winner1 = unblindWinner(verdict1.winner, mapping);

  const result: BlindCompareResult = {
    seed,
    left: leftLabel,
    right: rightLabel,
    pass_1: {
      mapping,
      raw_winner: verdict1.winner,
      unblinded_winner: winner1,
      verdict: verdict1,
    },
    final_winner: winner1,
    position_consistent: true,
  };

  if (positionSwap) {
    const swapped: BlindCompareMapping = { A: mapping.B, B: mapping.A };
    const verdict2 = await judgeFn(texts[swapped.A] ?? '', texts[swapped.B] ?? '');
    const errs2 = validateInstance(verdict2, schema);
    if (errs2.length > 0) {
      throw new ValidationError(
        `Invalid blind judge output (pass 2): ${errs2.join('; ')}`,
        errs2,
      );
    }
    const winner2 = unblindWinner(verdict2.winner, swapped);
    const consistent = winner1 === winner2;
    result.pass_2 = {
      mapping: swapped,
      raw_winner: verdict2.winner,
      unblinded_winner: winner2,
      verdict: verdict2,
    };
    result.position_consistent = consistent;
    if (!consistent) {
      result.final_winner = 'inconclusive';
    }
  }

  writeJson(path.join(outDir, 'comparison.json'), result);
  return result;
}

/** Formats anonymized judge messages for live blind comparison. */
export function buildBlindJudgePrompt(
  textA: string,
  textB: string,
  taskPrompt: string,
  schema: JsonSchema,
): { systemPrompt: string; userPrompt: string } {
  const systemPrompt =
    'You are an impartial evaluator comparing two anonymized agent outputs ' +
    '(A and B). Return ONLY valid JSON matching the schema.';
  const userPrompt =
    `## Task\n${taskPrompt}\n\n` +
    `## Candidate A\n${textA.slice(0, 12000)}\n\n` +
    `## Candidate B\n${textB.slice(0, 12000)}\n\n` +
    `## Schema\n\`\`\`json\n${JSON.stringify(schema, null, 2)}\n\`\`\`\n`;
  return { systemPrompt, userPrompt };
}
