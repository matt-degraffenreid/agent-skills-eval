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

/** Pluggable provider adapters: replay, codex, command, and openai-compat. */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

import { ProviderError, ValidationError, formatError } from './errors.js';
import { copyFixtureSafely } from './isolation.js';
import type {
  LLMProviderConfig,
  ProviderName,
  RunResult,
  TokenUsage,
  TraceEvent,
  TrialEnvironment,
} from './types/index.js';
import {
  isDirectory,
  isFile,
  isPathInside,
  isPlainObject,
  parseJsonStrict,
  roundTo,
  splitShellArgs,
  stringifyJsonStrict,
  writeJson,
} from './utils.js';

const KNOWN_TRACE_TYPES: ReadonlySet<string> = new Set([
  'skill_loaded',
  'command_execution',
  'tool_call',
  'file_write',
  'assistant_message',
  'usage',
]);

const LOOPBACK_HOSTS: ReadonlySet<string> = new Set([
  '127.0.0.1',
  'localhost',
  '::1',
  '[::1]',
]);

function extractUsage(events: readonly TraceEvent[]): TokenUsage {
  let inputTokens = 0;
  let outputTokens = 0;
  let totalTokens = 0;
  for (const ev of events) {
    if (ev.type === 'usage') {
      const eIn = Math.trunc(Number(ev.input_tokens ?? 0));
      const eOut = Math.trunc(Number(ev.output_tokens ?? 0));
      const eTot = Math.trunc(Number(ev.total_tokens ?? eIn + eOut));
      inputTokens += eIn;
      outputTokens += eOut;
      totalTokens += eTot;
    }
  }
  return {
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    total_tokens: totalTokens,
  };
}

function writeTrace(tracePath: string, events: readonly TraceEvent[]): void {
  fs.mkdirSync(path.dirname(tracePath), { recursive: true });
  const lines = events.map((ev) => stringifyJsonStrict(ev));
  const body = lines.length > 0 ? `${lines.join('\n')}\n` : '';
  fs.writeFileSync(tracePath, body, 'utf8');
}

/** Reads a normalized JSONL trace file. */
export function loadTrace(tracePath: string): TraceEvent[] {
  if (!isFile(tracePath)) {
    return [];
  }
  const events: TraceEvent[] = [];
  const rawText = fs.readFileSync(tracePath, 'utf8');
  for (const raw of rawText.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      continue;
    }
    const parsed = parseJsonStrict<unknown>(line);
    if (isPlainObject(parsed)) {
      events.push(parsed as TraceEvent);
    }
  }
  return events;
}

function materializeReplayOutputs(
  events: readonly TraceEvent[],
  outputsDir: string,
): void {
  const root = fs.realpathSync(outputsDir);
  for (const ev of events) {
    if (ev.type !== 'file_write' || ev.content === undefined) {
      continue;
    }
    const rel = String(ev.path ?? '');
    if (!rel || path.isAbsolute(rel)) {
      continue;
    }
    const dest = path.resolve(root, rel);
    if (!isPathInside(dest, root)) {
      continue;
    }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, String(ev.content), 'utf8');
  }
}

/** Plays back offline `evals/replay/<evalId>.<arm>.jsonl` fixtures. */
export function runReplay(
  skillDir: string,
  evalId: string,
  trialEnv: TrialEnvironment,
  model = 'replay-fixture',
): RunResult {
  const replayDir = path.join(skillDir, 'evals', 'replay');
  const candidates = [
    path.join(replayDir, `${evalId}.${trialEnv.arm}.jsonl`),
    path.join(replayDir, `${evalId}.jsonl`),
  ];
  const fixtureTrace = candidates.find((p) => isFile(p));
  const events = fixtureTrace ? loadTrace(fixtureTrace) : [];
  writeTrace(trialEnv.tracePath, events);

  const fixtureOut = path.join(replayDir, `${evalId}.${trialEnv.arm}.outputs`);
  if (isDirectory(fixtureOut)) {
    copyFixtureSafely(fixtureOut, trialEnv.outputsDir, skillDir);
  }
  materializeReplayOutputs(events, trialEnv.outputsDir);

  const usage = extractUsage(events);
  const timestamps: number[] = [];
  for (const ev of events) {
    if (typeof ev.ts_ms === 'number' && Number.isFinite(ev.ts_ms)) {
      timestamps.push(ev.ts_ms);
    }
  }
  const durationMs =
    timestamps.length >= 2
      ? Math.max(...timestamps) - Math.min(...timestamps)
      : 1.0;

  const result: RunResult = {
    duration_ms: durationMs,
    input_tokens: usage.input_tokens,
    output_tokens: usage.output_tokens,
    total_tokens: usage.total_tokens,
    exit_code: 0,
    model,
  };
  writeJson(trialEnv.timingPath, result);
  return result;
}

/** Translates Codex CLI JSONL events into the normalized trace schema. */
export function normalizeCodexStream(rawStdout: string): TraceEvent[] {
  const events: TraceEvent[] = [];
  for (const raw of rawStdout.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      continue;
    }
    let obj: unknown;
    try {
      obj = parseJsonStrict<unknown>(line);
    } catch {
      continue;
    }
    if (!isPlainObject(obj)) {
      continue;
    }
    const evType = String(obj.type ?? '');
    if (KNOWN_TRACE_TYPES.has(evType)) {
      events.push(obj as TraceEvent);
    } else if (evType === 'item.completed' && isPlainObject(obj.item)) {
      const item = obj.item;
      const itemType = item.type;
      if (itemType === 'command_execution') {
        events.push({
          type: 'command_execution',
          command: String(item.command ?? ''),
          exit_code: Math.trunc(Number(item.exit_code ?? 0)),
          stdout: String(item.aggregated_output ?? ''),
          stderr: '',
        });
      } else if (itemType === 'agent_message') {
        events.push({
          type: 'assistant_message',
          content: String(item.text ?? ''),
        });
      }
    } else if (evType === 'turn.completed' && isPlainObject(obj.usage)) {
      const usage = obj.usage;
      const inp = Math.trunc(Number(usage.input_tokens ?? 0));
      const out = Math.trunc(Number(usage.output_tokens ?? 0));
      const tot = Math.trunc(Number(usage.total_tokens ?? 0)) || inp + out;
      events.push({
        type: 'usage',
        input_tokens: inp,
        output_tokens: out,
        total_tokens: tot,
      });
    }
  }
  return events;
}

/** Executes the OpenAI Codex CLI (`codex exec --json`) in the isolated env. */
export function runCodex(
  prompt: string,
  trialEnv: TrialEnvironment,
  model = '',
  outputSchema?: string | null,
  timeoutSeconds = 300,
): RunResult {
  const args = ['exec', '--json', '--skip-git-repo-check'];
  if (model) {
    args.push('--model', model);
  }
  if (outputSchema) {
    args.push('--output-schema', outputSchema);
  }
  args.push(prompt);

  const started = performance.now();
  const proc = spawnSync('codex', args, {
    cwd: trialEnv.workdir,
    env: trialEnv.env,
    encoding: 'utf8',
    timeout: timeoutSeconds * 1000,
    shell: false,
  });
  if (proc.error) {
    throw new ProviderError(`Failed to execute codex CLI: ${proc.error.message}`, {
      cause: proc.error,
    });
  }
  const elapsedMs = performance.now() - started;
  const events = normalizeCodexStream(proc.stdout ?? '');
  writeTrace(trialEnv.tracePath, events);
  const usage = extractUsage(events);

  const result: RunResult = {
    duration_ms: roundTo(elapsedMs, 2),
    input_tokens: usage.input_tokens,
    output_tokens: usage.output_tokens,
    total_tokens: usage.total_tokens,
    exit_code: proc.status ?? 1,
    model: model || 'codex-default',
  };
  writeJson(trialEnv.timingPath, result);
  return result;
}

/** Runs an external CLI command (list-argv, shell-free) capturing JSONL trace. */
export function runCommand(
  commandTemplate: string,
  prompt: string,
  trialEnv: TrialEnvironment,
  model = 'custom-command',
  timeoutSeconds = 300,
): RunResult {
  const argv = splitShellArgs(commandTemplate);
  const executable = argv[0]!;
  const args = argv.slice(1);
  const env: Record<string, string> = {
    ...trialEnv.env,
    EVAL_PROMPT: prompt,
    EVAL_ARM: trialEnv.arm,
    EVAL_WORKDIR: trialEnv.workdir,
    EVAL_OUTPUTS_DIR: trialEnv.outputsDir,
    EVAL_SKILLS_DIR: trialEnv.skillsDir,
    EVAL_TRACE_PATH: trialEnv.tracePath,
  };

  const started = performance.now();
  const proc = spawnSync(executable, args, {
    cwd: trialEnv.workdir,
    env,
    encoding: 'utf8',
    timeout: timeoutSeconds * 1000,
    shell: false,
  });
  if (proc.error) {
    throw new ProviderError(
      `Failed to execute command '${executable}': ${proc.error.message}`,
      { cause: proc.error },
    );
  }
  const elapsedMs = performance.now() - started;
  let events: TraceEvent[];
  if (!isFile(trialEnv.tracePath)) {
    events = normalizeCodexStream(proc.stdout ?? '');
    writeTrace(trialEnv.tracePath, events);
  } else {
    events = loadTrace(trialEnv.tracePath);
  }
  const usage = extractUsage(events);

  const result: RunResult = {
    duration_ms: roundTo(elapsedMs, 2),
    input_tokens: usage.input_tokens,
    output_tokens: usage.output_tokens,
    total_tokens: usage.total_tokens,
    exit_code: proc.status ?? 1,
    model,
  };
  writeJson(trialEnv.timingPath, result);
  return result;
}

/** Options for `callOpenAICompat`. */
export interface OpenAICompatOptions {
  systemPrompt: string;
  userPrompt: string;
  model: string;
  baseUrl?: string | null;
  apiKeyEnv?: string;
  timeoutSeconds?: number;
}

/** Calls an OpenAI-compatible chat-completions endpoint using built-in `fetch`. */
export async function callOpenAICompat(
  options: OpenAICompatOptions,
): Promise<{ content: string; usage: TokenUsage }> {
  const {
    systemPrompt,
    userPrompt,
    model,
    baseUrl = null,
    apiKeyEnv = 'EVAL_API_KEY',
    timeoutSeconds = 120,
  } = options;

  const endpoint =
    baseUrl ||
    process.env.EVAL_API_BASE_URL ||
    'https://api.openai.com/v1/chat/completions';

  let parsed: URL;
  try {
    parsed = new URL(endpoint);
  } catch (err: unknown) {
    throw new ValidationError(`Invalid endpoint URL: ${endpoint}`, [], {
      cause: err,
    });
  }

  const isHttps = parsed.protocol === 'https:' && parsed.hostname.length > 0;
  const isLoopback =
    parsed.protocol === 'http:' && LOOPBACK_HOSTS.has(parsed.hostname);
  if (!isHttps && !isLoopback) {
    throw new ValidationError(`Refusing non-HTTPS remote endpoint: ${endpoint}`);
  }

  const token = process.env[apiKeyEnv];
  if (!token) {
    throw new ProviderError(`Missing required credential env var: ${apiKeyEnv}`);
  }

  const body = stringifyJsonStrict({
    model,
    temperature: 0,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  });

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body,
      signal: AbortSignal.timeout(timeoutSeconds * 1000),
    });
  } catch (err: unknown) {
    throw new ProviderError(
      `OpenAI-compatible request failed: ${formatError(err)}`,
      { cause: err },
    );
  }

  const rawText = await response.text();
  if (!response.ok) {
    throw new ProviderError(
      `OpenAI-compatible endpoint returned HTTP ${response.status}: ${rawText.slice(0, 300)}`,
    );
  }

  const data = parseJsonStrict<unknown>(rawText);
  if (!isPlainObject(data) || !Array.isArray(data.choices) || data.choices.length === 0) {
    throw new ProviderError('OpenAI-compatible response missing choices[0]');
  }
  const firstChoice = data.choices[0];
  if (!isPlainObject(firstChoice) || !isPlainObject(firstChoice.message)) {
    throw new ProviderError('OpenAI-compatible response missing message object');
  }
  const content = String(firstChoice.message.content ?? '');
  const usageObj = isPlainObject(data.usage) ? data.usage : {};
  const promptTokens = Math.trunc(Number(usageObj.prompt_tokens ?? 0));
  const completionTokens = Math.trunc(Number(usageObj.completion_tokens ?? 0));
  const totalTokens =
    Math.trunc(Number(usageObj.total_tokens ?? 0)) ||
    promptTokens + completionTokens;

  return {
    content,
    usage: {
      input_tokens: promptTokens,
      output_tokens: completionTokens,
      total_tokens: totalTokens,
    },
  };
}

/** Returns minimal credential env vars forwarded to a subprocess provider. */
export function providerEnvKeys(provider: ProviderName | string): readonly string[] {
  if (provider === 'codex') {
    return ['OPENAI_API_KEY', 'OPENAI_BASE_URL', 'CODEX_API_KEY'];
  }
  if (provider === 'command') {
    return [
      'OPENAI_API_KEY',
      'OPENAI_BASE_URL',
      'EVAL_API_KEY',
      'EVAL_API_BASE_URL',
    ];
  }
  return [];
}

/** Options for `runProvider`. */
export interface RunProviderOptions extends LLMProviderConfig {
  skillDir: string;
  evalId: string;
  prompt: string;
  trialEnv: TrialEnvironment;
}

/** Dispatches a single trial execution to the requested provider. */
export async function runProvider(
  options: RunProviderOptions,
): Promise<RunResult> {
  const {
    provider,
    skillDir,
    evalId,
    prompt,
    trialEnv,
    model = '',
    baseUrl,
    apiKeyEnv,
    commandTemplate = '',
    timeoutSeconds,
  } = options;

  if (provider === 'replay') {
    return runReplay(skillDir, evalId, trialEnv, model || 'replay-fixture');
  }
  if (provider === 'codex') {
    return runCodex(prompt, trialEnv, model, null, timeoutSeconds);
  }
  if (provider === 'command') {
    if (!commandTemplate) {
      throw new ValidationError('--command-template is required for provider=command');
    }
    return runCommand(
      commandTemplate,
      prompt,
      trialEnv,
      model || 'command',
      timeoutSeconds,
    );
  }
  if (provider === 'openai-compat') {
    if (!model) {
      throw new ValidationError('--model is required for provider=openai-compat');
    }
    let systemPrompt = 'You are an AI coding assistant.';
    if (trialEnv.arm === 'with_skill') {
      const skillText = fs.readFileSync(path.join(skillDir, 'SKILL.md'), 'utf8');
      systemPrompt = `${systemPrompt}\n\nFollow this skill:\n\n${skillText}`;
    }
    const started = performance.now();
    const { content, usage } = await callOpenAICompat({
      systemPrompt,
      userPrompt: prompt,
      model,
      baseUrl,
      apiKeyEnv,
      timeoutSeconds,
    });
    const elapsedMs = performance.now() - started;
    const events: TraceEvent[] = [];
    if (trialEnv.arm === 'with_skill') {
      events.push({ type: 'skill_loaded', skill: path.basename(skillDir) });
    }
    events.push({ type: 'assistant_message', content });
    events.push({ type: 'usage', ...usage });
    writeTrace(trialEnv.tracePath, events);
    fs.writeFileSync(path.join(trialEnv.outputsDir, 'response.md'), content, 'utf8');

    const result: RunResult = {
      duration_ms: roundTo(elapsedMs, 2),
      input_tokens: usage.input_tokens,
      output_tokens: usage.output_tokens,
      total_tokens: usage.total_tokens,
      exit_code: 0,
      model,
    };
    writeJson(trialEnv.timingPath, result);
    return result;
  }

  throw new ValidationError(`Unknown provider: ${String(provider)}`);
}
