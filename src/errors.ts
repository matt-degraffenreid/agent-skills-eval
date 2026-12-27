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

/** Base domain error for `agent-skills-eval`. */
export class EvalError extends Error {
  public readonly code: string;

  constructor(message: string, code = 'EVAL_ERROR', options?: ErrorOptions) {
    super(message, options);
    this.name = new.target.name;
    this.code = code;
  }
}

/** Raised when input data, schemas, fixtures, or paths fail validation. */
export class ValidationError extends EvalError {
  public readonly details: readonly string[];

  constructor(
    message: string,
    details: readonly string[] = [],
    options?: ErrorOptions,
  ) {
    super(message, 'VALIDATION_ERROR', options);
    this.details = details;
  }
}

/** Raised when an execution or judge provider fails (config, HTTP, credentials). */
export class ProviderError extends EvalError {
  constructor(message: string, options?: ErrorOptions) {
    super(message, 'PROVIDER_ERROR', options);
  }
}

/** Raised when CLI arguments or options are invalid. */
export class CliUsageError extends EvalError {
  constructor(message: string, options?: ErrorOptions) {
    super(message, 'CLI_USAGE_ERROR', options);
  }
}

/** Safely extracts a human-readable message from an unknown caught value. */
export function formatError(err: unknown): string {
  if (err instanceof Error) {
    return err.message;
  }
  if (typeof err === 'string') {
    return err;
  }
  try {
    return JSON.stringify(err);
  } catch {
    return String(err);
  }
}
