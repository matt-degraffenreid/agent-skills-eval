# Repo Profile: `agent-skills-eval`
- **Identity:** `@degraffenreid.io/agent-skills-eval` v0.1.0 — CLI (`agent-skills-eval`) + dual ESM/CJS SDK for evaluating, benchmarking, certifying (`L0`–`L5`), and prompt-tuning `agentskills.io` / `SKILL.md` skills. **NOT** a general chatbot, low-code UI builder, or RAG app.
- **Stack & Zero-Dep Invariant:** TypeScript 5.9 (`ES2022`/`NodeNext`/`strict`), Node `>=20`, `npm`, `tsup` 9, `vitest` 5 (`src/`: 16 files, 6.3k LOC) + pure-stdlib Python `3.11+` reference mirror (`scripts/`: 11 files, 3.6k LOC). **Zero runtime dependencies** in both TS and Python (devDeps only). Any `ADOPT` must leave the zero-dep core intact (optional external CLI via `provider=command`, sandbox runner, MCP server, OTEL collector/viewer, or optional dev/peer plugin).
- **License (`Apache-2.0`):**
  - *ADOPT/ABSORB compatible:* MIT, BSD-2/3, ISC, Apache-2.0, 0BSD, Unlicense, CC0.
  - *Boundary-only (unmodified external tool/dep, no code copy):* MPL-2.0, LGPL, EPL.
  - *Incompatible for library/code ADOPT:* GPL-2/3, AGPL-3.0, SSPL, BSL, Elastic, FSL, Polyform, Fair-code, Commons Clause, CC-BY-NC, unlicensed (GPL/AGPL allowed only as out-of-process CLI/container runner; verify `unknown` licenses via GitHub before ADOPT).

## Already Built — REJECT Redundant Tools
- **Schema & Discovery:** 3-layout skill discovery (`single`, `flat`, `multi-domain`); custom Draft 2020-12 JSON Schema subset validator + 7 built-in schemas (`schemas/eval/*.schema.json`) + 4-quadrant trigger contracts (`explicit`, `implicit`, `contextual`, `negative`).
- **Isolation & Providers:** Per-`(eval,trial,arm)` `workdir/`/`outputs/`/`sandbox_home/`, 8-var env allowlist, `.agents`/`.codex`/`.claude` skill staging, symlink-escape rejection; 4 adapters (`replay`, `codex` CLI, generic `command` argv template, single-shot `openai-compat`).
- **Dual-Layer Grading & SxS:** Layer A = 18 deterministic assertions (exit/cmd/tool/file/JSONPath/thrashing/tokens/duration) + auto-injected `no_leak` (8 regexes) & `sandbox_no_escape`; Layer B = schema-validated LLM rubric judge with mandatory verbatim quote verification; seeded Mulberry32 blind A/B SxS with metadata redaction & position-swap check.
- **Benchmarking, Certification & Tuning:** Paired lift stats (95% Wilson CI, exact BigInt McNemar, paired permutation), trigger P/R/F1/FPR, Pareto decision gate, invariant assertion pruning, static `report.html`; sequential `L0`–`L5` certification scorer (SHA-256 pin, 90d freshness); closed-loop `SKILL.md` mutator (`FailureDigest` → 1 `find`/`replace` → `dev` Pareto + `holdout` gate → auto-rollback + `mutation_log.jsonl`).

## Priority Gaps — High-Value ADOPT / ABSORB Targets
1. **Sandboxing (`src/isolation.ts`, `src/providers.ts`, `src/grader-deterministic.ts`):** Host-level dir/env scrubbing + post-hoc self-reported escape check only; no OS/container/microVM/Bubblewrap/Seatbelt isolation, no network egress firewall, no credential-broker proxy (API keys exposed to child env).
2. **Execution, Progressive Skill Loading & Adapters (`src/providers.ts`, `src/evaluator.ts`, `src/isolation.ts`):** `openai-compat` is single-turn only (no tool-calling loop), dumps full `SKILL.md` flat (ignoring `references/`/`scripts/`/`assets/` & 3-tier progressive disclosure), skips live trigger evals, never passes sibling `extraSkills` for negative-control routing competition; blocking `spawnSync`; lacks native Claude Code/Gemini CLI/OpenCode/Anthropic/Gemini/MCP adapters.
3. **Concurrency, Retries, Checkpointing & Tuner (`src/evaluator.ts`, `src/providers.ts`, `src/tuner.ts`, `src/cli.ts`):** Strictly sequential `cases×trials×arms` loops (no concurrency pool), zero 429/5xx retry/backoff, `trialDir` wiped unconditionally (no checkpoint/resume); tuner mutates live `SKILL.md` in-place with greedy 1-edit hill-climbing & no rejected-mutation memory, CLI `tune` disables Layer B judge; no multi-model matrix or `certify` command.
4. **Caching & Run History (`src/providers.ts`, `src/evaluator.ts`, `src/benchmark.ts`):** No content-addressed VCR cache or `--record` live-to-replay capture; ephemeral `.eval-workspaces/` only (no SQLite/JSONL run store or cross-iteration `diff`); missing `seed`/`system_fingerprint` provenance; TS/Python PRNG & leak-rule drift.
5. **Eval Rigor, Telemetry, OTEL & Cost (`src/grader-*.ts`, `src/blind-compare.ts`, `src/benchmark.ts`, `src/types/index.ts`):** No `response_format` JSON schema enforcement/fence-stripping for judges/tuner; hard char truncation (16k/8k/12k chars); blind compare lacks quote verification & suite aggregation; `tool_called` ignores args/order (no trajectory checks); no `pass@k`/`pass^k`, multi-judge calibration, USD cost or judge-token accounting; flat 6-event trace (no OTEL `gen_ai.*` spans); minimal HTML report (no trace/diff drilldown); subset JSON Schema & minimal YAML frontmatter parser (`src/schema-check.ts`, `src/maturity.ts`).
6. **MCP & DX (`src/cli.ts`, new `src/mcp.ts`):** No MCP server exposing eval commands or deterministic mock/record-replay MCP tool server; missing CLI flags (`--base-url`, `--api-key-env`, `--timeout`, `--concurrency`), config file, and `init`/`record`/`certify`/`diff` commands.

## Target `src/*.ts` Module Map (Cite for ABSORB / ADOPT)
- `src/providers.ts` — Execution adapters (`replay`/`codex`/`command`/`openai-compat`), stream normalization, tool loop, progressive loading, retries, structured outputs.
- `src/isolation.ts` — Workspace/env isolation, real sandbox backends, credential brokering, checkpoint preservation, sibling `extraSkills`.
- `src/evaluator.ts` — Orchestrator, bounded concurrency pool, checkpoint/resume, VCR caching, trigger routing, multi-model matrix.
- `src/grader-deterministic.ts` — Layer A assertions, trajectory/tool-arg matchers, secret/policy scanning, active sandbox verification.
- `src/grader-rubric.ts` & `src/blind-compare.ts` — Layer B rubric & blind SxS judges, token-aware trace compaction, quote verification, calibration.
- `src/benchmark.ts` & `src/types/index.ts` — Stats (`pass@k`/`pass^k`), USD cost/latency telemetry, OTEL span trace schema, run history/diff, interactive HTML viewer.
- `src/tuner.ts` & `src/maturity.ts` — Shadow-worktree prompt optimization (reflection/evolutionary/beam + history), YAML frontmatter, security/AST gates, `certify`.
- `src/schema-check.ts` & `src/cli.ts` (+ `src/bin/cli.ts`, `src/utils.ts`, `src/errors.ts`, `src/index.ts`) — Full JSON Schema validation, CLI UX/config, MCP server/mock harness.

## Verdict Decision Bar
- **REJECT:** Wrong ecosystem with no transferable mechanism, duplicates "Already Built", bloated low-code/UI suite, archived/dead with no novel pattern, or incompatible license for ADOPT without a unique pattern to steal.
- **ADOPT:** Permissively licensed (Apache-2.0 compatible) optional external adapter, sandbox, CLI runner, MCP server, or observability/eval tool that closes a Priority Gap without adding core runtime dependencies.
- **ABSORB:** Concrete, self-contained pattern, algorithm, schema, or protocol directly closing a Priority Gap and mapped to specific `src/*.ts` target module(s) (with verified file/doc pointers in the source repo).
