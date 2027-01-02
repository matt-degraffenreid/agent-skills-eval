# Batch Evaluation Results: `02-coding-agent-products-part1`

- **Batch ID:** `02-coding-agent-products-part1`
- **Category:** `coding-agent-products` — Coding agent products (IDEs, CLIs, full suites) (part 1)
- **Total Evaluated:** `16`
- **Verdict Counts:** `ADOPT: 2` | `ABSORB: 7` | `REJECT: 7`
- **Baseline Profile:** `.audit/repo-profile.md` (`agent-skills-eval`, Apache-2.0, zero-dep TS/Node `>=20` + pure-stdlib Python `3.11+`)
- **Pass 1 / Pass 2 Audit Date:** `2026-12-31` (live GitHub verification via `gh repo view` and `gh api`)

---

### 1. DeepSeek Harness (`deepseek-ai/deepseek-harness`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Two concrete runtime seams: (1) a layered tool-execution pipeline where `tools/pre-execute` runs hooks/permissions/sandbox checks, followed by registered **monotonic guards** that can only deny or abstain (identity-protected so later hooks cannot silently re-allow a denied call), a fail-closed one-shot approval gate, and a `tools/execute` around-dispatch waterfall for timeout, retry, and metrics; and (2) a credential-reference indirection layer (`credentials/`) that keeps secret values out of config files and resolves rotated credentials dynamically at request time, paired with a unified cross-platform process-confinement policy seam (`read-only` / `workspace-write` / `danger-full-access`).
- **Where to Look:** `docs/tool-execution-pipeline.md`, `packages/sandbox/README.md`, `packages/credentials/README.md`, `docs/architecture.md` (live-verified MIT, TypeScript, `master` branch)
- **Target Module in Our Repo:** `src/providers.ts` (around-dispatch tool-loop execution wrapper for timeout, retry, and metrics) and `src/isolation.ts` (unified confinement policy seam + credential-reference indirection keeping API keys out of config/child envs)

### 2. opencode (`anomalyco/opencode`)
- **Verdict:** `ADOPT`
- **Confidence:** `High`
- **Integration Surface:** Optional external CLI runner (`opencode run --format json`) invoked out-of-process via a dedicated provider adapter in `src/providers.ts` (paralleling `runCodex`)
- **License & Stack Compatibility:** Live-verified `MIT` (`LICENSE` on `dev` branch), compatible with `Apache-2.0`; runs strictly out-of-process via `child_process`, preserving our zero-runtime-dependency Node `>=20` / Python core (repo itself is a Rust/TypeScript monorepo).
- **Replaces / Adds:** Adds a native, provider-agnostic OpenCode execution adapter and JSON event stream normalizer to `src/providers.ts` (directly closing Priority Gap #2, which calls out missing native OpenCode support), enabling `agent-skills-eval` to benchmark `SKILL.md` skills across Claude, OpenAI, Gemini, and local models through one OSS coding-agent harness.
- **Adoption Risk:** Active `dev` branch with ongoing TS/Rust CLI churn (`packages/cli/src/run/noninteractive.ts` vs `packages/cli-rs/`) may change JSON event field shapes across versions; additionally, OpenCode executes tools on the host by default with no OS/container sandbox, so untrusted evals must still wrap execution with `src/isolation.ts`.

### 3. Codex (`openai/codex`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** `agent-skills-eval` already adopts `codex exec --json` in `src/providers.ts`, so the remaining high-leverage value to absorb is Codex's production OS-level sandboxing and host-side network/credential proxy architecture: (1) composable macOS Seatbelt `.sbpl` policy fragments (`base`, `network`, `read-only`, `preferences`) and Linux Bubblewrap + seccomp + PID/network namespace isolation; (2) structured sandbox-violation detection (`violation.rs`) to move beyond self-reported post-hoc escape checks; and (3) a host-side HTTP/MITM egress proxy (`network-proxy`) that enforces domain allowlists and performs secret/credential substitution (`credential_broker.rs`, `secret_substitution.rs`) so API keys never enter the sandboxed child process.
- **Where to Look:** `codex-rs/sandboxing/src/seatbelt_base_policy.sbpl`, `codex-rs/sandboxing/src/seatbelt_network_policy.sbpl`, `codex-rs/sandboxing/src/seatbelt.rs`, `codex-rs/sandboxing/src/violation.rs`, `codex-rs/linux-sandbox/src/bwrap.rs`, `codex-rs/linux-sandbox/src/seccomp.rs`, `codex-rs/network-proxy/src/credential_broker.rs`, `codex-rs/network-proxy/src/secret_substitution.rs`, `codex-rs/network-proxy/src/domain_matcher.rs` (live-verified `Apache-2.0`, Rust)
- **Target Module in Our Repo:** `src/isolation.ts` (Seatbelt `.sbpl` + Linux `bwrap`/seccomp OS sandbox backends and host-side credential-substituting egress proxy) and `src/grader-deterministic.ts` (active sandbox violation parsing for `sandbox_no_escape`)

### 4. pi (`earendil-works/pi`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three directly transferable TypeScript designs: (1) spec-compliant `agentskills.io` progressive skill discovery & lazy loading (`MAX_NAME_LENGTH = 64`, `MAX_DESCRIPTION_LENGTH = 1024`, `.gitignore`/`.ignore`-aware traversal, advertising only skill names and descriptions at startup and loading `SKILL.md` bodies plus `references/`/`scripts/`/`assets/` on demand); (2) a Dockerized paired-arm documentation-lift evaluation planner that expands cases into `(case, variant, repetition)` tasks across isolated `without_docs`/`with_docs` containers; and (3) a branching JSONL session-tree format alongside `--mode json` event streaming.
- **Where to Look:** `packages/coding-agent/src/core/skills.ts`, `packages/coding-agent/docs/skills.md`, `packages/evals/README.md`, `packages/evals/src/plan.ts`, `packages/evals/src/docker.ts`, `packages/evals/src/report.ts`, `packages/coding-agent/docs/session-format.md`, `packages/coding-agent/docs/cli.md` (live-verified `MIT`, TypeScript — resolving catalog `unknown` license)
- **Target Module in Our Repo:** `src/providers.ts` (3-tier progressive `SKILL.md` disclosure & sibling skill catalog advertising instead of flat prompt dumps), `src/evaluator.ts` (`(case, variant, repetition)` flat task-plan expansion for bounded concurrency & resume), and `src/isolation.ts` (containerized paired-arm workspace execution pattern)

### 5. Gemini CLI (`google-gemini/gemini-cli`)
- **Verdict:** `ADOPT`
- **Confidence:** `High`
- **Integration Surface:** Optional external CLI runner (`gemini -p "<prompt>" --output-format stream-json`) invoked out-of-process via a dedicated provider adapter in `src/providers.ts` (with opt-in `-s` sandboxing and OpenTelemetry export)
- **License & Stack Compatibility:** Live-verified `Apache-2.0` (`LICENSE`), exact match with `agent-skills-eval`'s `Apache-2.0` license; invoked strictly as an optional out-of-process CLI binary so zero npm runtime dependencies are added to our core.
- **Replaces / Adds:** Adds a first-party Gemini CLI provider adapter and JSONL stream normalizer (`init`, `message`, `tool_use`, `tool_result`, `error`, `result` + exit codes `0`/`1`/`42`/`53`) to `src/providers.ts` (directly closing Priority Gap #2), and gives us a live `agentskills.io`-compliant testbed that exercises real 3-tier skill discovery and `activate_skill` progressive activation (`docs/cli/skills.md`) plus native Seatbelt/Docker/Podman/gVisor sandboxing (`docs/cli/sandbox.md`) and OpenTelemetry export (`docs/cli/telemetry.md`).
- **Adoption Risk:** Sandboxing is off by default (our adapter must explicitly pass `-s` / `GEMINI_SANDBOX` or enforce `src/isolation.ts`), non-interactive skill activation requires explicit approval/auto-approve flags to avoid blocking on the `activate_skill` consent prompt, and upstream stream-JSON schema changes across CLI releases require version checks in `src/providers.ts`.

### 6. OpenHands (`OpenHands/OpenHands`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Heavyweight multi-backend engineering control-center product suite (now pivoted to OpenHands Agent Canvas with cloud/enterprise multi-license boundaries); its Docker isolation and `.agents/skills/` injection are better sourced from leaner, single-license peers (`openai/codex`, `google-gemini/gemini-cli`, `earendil-works/pi`).

### 7. Cline (`cline/cline`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Primarily an IDE/desktop human-in-the-loop coding product with host-only execution (no built-in OS/container sandbox; docs delegate YOLO containment to an external VM) and an in-transition eval smoke runner (`evals/ARCHITECTURE.md`), offering no headless eval advantage over `google-gemini/gemini-cli` or `anomalyco/opencode`.

### 8. Open Interpreter (`openinterpreter/openinterpreter`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Confirmed downstream fork of `openai/codex` (`codex-rs/`, `FORK_DELTA.md`) adding `/harness` prompt-emulation presets for open-weight models; its Seatbelt/Bubblewrap sandboxing, hooks, and CLI loop are redundant with upstream `openai/codex` (already wrapped in `src/providers.ts` and audited in #3).

### 9. goose (`aaif-goose/goose`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Rust desktop/CLI agent with host-only execution (`permission.yaml` policy with no OS/container sandbox) and no programmable pre/post tool-call hooks; its MCP/ACP recipes add no unique evaluation capability over `google-gemini/gemini-cli` and `anomalyco/opencode`.

### 10. oh-my-pi (`can1357/oh-my-pi`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Two focused architectural mechanisms directly closing Priority Gaps #1 and #3: (1) a decoupled **Auth Broker + Forward-Proxy Auth Gateway** (`omp auth-broker` / `omp auth-gateway` / `stdio` mode) where sandboxed/containerized agents send standard OpenAI/Anthropic API requests to a local proxy that injects resolved credentials without ever exposing API keys or OAuth refresh tokens to the child process environment; and (2) a dedicated **non-compaction auto-retry policy** (`TurnRecovery`) separating transient 429/5xx error classification, exponential backoff, credential rotation, and model fallback cleanly from context-overflow handling.
- **Where to Look:** `docs/auth-broker-gateway.md`, `packages/ai/src/auth-broker/`, `packages/ai/src/auth-gateway/`, `docs/non-compaction-retry-policy.md`, `packages/coding-agent/src/session/turn-recovery.ts`, `crates/iso/` (live-verified `MIT`, TypeScript + Rust)
- **Target Module in Our Repo:** `src/isolation.ts` (local HTTP credential-broker proxy so API keys are stripped from `buildScrubbedEnv` child processes) and `src/providers.ts` (transient 429/5xx retry classification, backoff, and recovery state machine)

### 11. Codewhale (`codewhale-hq/Codewhale`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three crisp verification and auditability mechanisms closing Priority Gaps #1 and #5: (1) **startup runtime sandbox probing & truthful confinement reporting**, which runs a minimal probe against `/usr/bin/sandbox-exec` or `/usr/bin/bwrap` at launch and records the verified active wrapper (`macos-seatbelt` | `linux-bwrap` | `none`) rather than reporting configured intent; (2) **chronological Execution Receipts**, producing a deterministic summary of files changed (`+N −M`), commands + exit codes + durations, MCP/web calls, approval/denial decisions, token/USD cost totals, and an explicit `"Not recorded"` disclosure section for uncaptured side effects; and (3) **skill-eval measurement rigor** requiring stable system/tool prefixes within a trial, pinned baseline/candidate skill hashes, and provider-reported cache hits/misses (never inferred from prompt length) plus route-priced USD cost.
- **Where to Look:** `docs/SANDBOX.md`, `docs/RECEIPTS.md`, `docs/SKILL_EVALUATION.md`, `docs/rate-limit-retries.md` (live-verified `MIT`, Rust)
- **Target Module in Our Repo:** `src/isolation.ts` & `src/grader-deterministic.ts` (runtime OS sandbox capability probe + verified active-wrapper attestation in trial metadata) and `src/benchmark.ts` & `src/types/index.ts` (structured execution receipts, provider-reported cache-hit & USD cost accounting, explicit unrecorded-telemetry disclosures)

### 12. qwen-code (`QwenLM/qwen-code`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** While the full CLI is a `gemini-cli` fork (redundant for `ADOPT`), its standalone `network-policy` package is a compact, **zero-dependency Node.js (`node:dns` + `node:net` `BlockList`) SSRF and egress-target validator** that resolves hostnames, rejects private/link-local/CGNAT/reserved IPv4 & IPv6 CIDRs plus cloud metadata endpoints (`169.254.0.0/16`, `fd00:ec2::254`), and returns a DNS-pinned `lookup: LookupFunction` to prevent DNS rebinding attacks.
- **Where to Look:** `packages/network-policy/src/network-policy.ts`, `packages/network-policy/src/network-policy.test.ts` (live-verified `Apache-2.0`, TypeScript — resolving catalog `unknown` license)
- **Target Module in Our Repo:** `src/providers.ts` (replacing the minimal 4-host `LOOPBACK_HOSTS` check on `openai-compat` `--base-url` and judge endpoints with DNS-pinned egress/SSRF validation) and `src/isolation.ts` (reusable zero-dep network allowlist/blocklist helper)

### 13. crush (`charmbracelet/crush`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Licensed under non-OSI `FSL-1.1-MIT` (live-verified in `LICENSE.md`, incompatible per `.audit/repo-profile.md`), runs tools on the host without OS/container sandboxing, and its Go Bubble Tea TUI + SQLite session/hook design offers no unique mechanism unavailable in MIT/Apache-2.0 peers.

### 14. vibe-kanban (`BloopAI/vibe-kanban`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Officially sunsetting (`README.md`: "Vibe Kanban is sunsetting") and is a UI Kanban board wrapper over external coding-agent CLIs using Git worktrees only (live-verified `Apache-2.0`, Rust), providing no security sandbox, agent loop, or evaluation primitive.

### 15. Symphony (`openai/symphony`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** A language-agnostic RFC-2119 orchestration specification defining four mechanisms directly closing Priority Gap #3: (1) **bounded global and per-state concurrency slot control** (`available_slots = max(max_concurrent - running, 0)` with per-state caps); (2) **capped exponential failure backoff with single-timer deduplication** (`delay = min(10000 * 2^(attempt - 1), max_retry_backoff_ms)`); (3) **typed workspace lifecycle hooks** (`after_create`, `before_run`, `after_run`, `before_remove`) with explicit timeout and fatal-vs-non-fatal failure contracts; and (4) **collision-resistant workspace key sanitization** (`[A-Za-z0-9._-]` plus a ≥64-bit hash suffix whenever characters are normalized) paired with strict root-prefix confinement invariants.
- **Where to Look:** `SPEC.md` (§8.3 Concurrency Control, §8.4 Retry and Backoff, §9.4 Workspace Hooks, §9.5 Safety Invariants) (live-verified `Apache-2.0`, Elixir reference + language-agnostic spec — resolving catalog `unknown` license)
- **Target Module in Our Repo:** `src/evaluator.ts` (bounded concurrency pool and capped exponential retry/backoff queue across `cases×trials×arms`) and `src/isolation.ts` (collision-resistant `evalId` directory sanitization and configurable fatal/non-fatal trial workspace hooks)

### 16. Grok Build (`xai-org/grok-build`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Monorepo snapshot (`Apache-2.0`, Rust, requiring DotSlash/protoc and xAI browser auth) whose opt-in Seatbelt/Landlock sandbox (`18-sandbox.md`), egress proxy (`xai-grok-egress-proxy`), and headless mode (`14-headless-mode.md`) duplicate more actively maintained, provider-agnostic peers (`openai/codex`, `google-gemini/gemini-cli`, `anomalyco/opencode`).

---

## Batch Triage Summary Table

| Project | GitHub ID | Category | Verdict | 1-line Rationale |
|---|---|---|---|---|
| DeepSeek Harness | `deepseek-ai/deepseek-harness` | `coding-agent-products` | `ABSORB` | Monotonic pre-execute guard waterfall, around-dispatch timeout/retry wrapper, and credential-reference indirection (MIT, TS). |
| opencode | `anomalyco/opencode` | `coding-agent-products` | `ADOPT` | MIT-licensed provider-agnostic CLI (`opencode run --format json`) directly closing our missing native OpenCode adapter gap in `src/providers.ts`. |
| Codex | `openai/codex` | `coding-agent-products` | `ABSORB` | CLI already adopted; absorb Apache-2.0 Seatbelt `.sbpl`, Linux `bwrap`/seccomp, violation parsing, and credential-substituting egress proxy for `src/isolation.ts`. |
| pi | `earendil-works/pi` | `coding-agent-products` | `ABSORB` | MIT TypeScript `agentskills.io` progressive skill loader (`skills.ts`) and Dockerized `(case, variant, repetition)` paired lift eval planner. |
| Gemini CLI | `google-gemini/gemini-cli` | `coding-agent-products` | `ADOPT` | Apache-2.0 first-party CLI (`--output-format stream-json`, native `activate_skill` progressive disclosure, `-s` sandbox, OTEL) closing Priority Gap #2. |
| OpenHands | `OpenHands/OpenHands` | `coding-agent-products` | `REJECT` | Heavyweight multi-backend Agent Canvas suite with enterprise multi-license boundaries; Docker isolation and skills loading are cleaner in leaner peers. |
| Cline | `cline/cline` | `coding-agent-products` | `REJECT` | IDE/desktop human-in-the-loop product with host-only execution (no built-in OS sandbox) and partially disabled Layer 2 smoke evals. |
| Open Interpreter | `openinterpreter/openinterpreter` | `coding-agent-products` | `REJECT` | Downstream `openai/codex` fork (`codex-rs/`) adding prompt presets; sandboxing and CLI loop are redundant with upstream Codex (#3). |
| goose | `aaif-goose/goose` | `coding-agent-products` | `REJECT` | Rust MCP/ACP agent with host-only `permission.yaml` (no OS/container sandbox) and no programmable tool hooks; superseded by Gemini CLI / OpenCode. |
| oh-my-pi | `can1357/oh-my-pi` | `coding-agent-products` | `ABSORB` | MIT local forward-proxy auth gateway (keeping API keys out of child env) and `TurnRecovery` transient 429/5xx retry/backoff state machine. |
| Codewhale | `codewhale-hq/Codewhale` | `coding-agent-products` | `ABSORB` | MIT runtime Seatbelt/`bwrap` capability probe, chronological execution Receipts with `"Not recorded"` disclosures, and strict cache-hit/USD skill-eval design. |
| qwen-code | `QwenLM/qwen-code` | `coding-agent-products` | `ABSORB` | CLI is a redundant Gemini CLI fork, but `packages/network-policy` is a zero-dep Apache-2.0 Node DNS-pinned SSRF/egress validator (`BlockList`). |
| crush | `charmbracelet/crush` | `coding-agent-products` | `REJECT` | Incompatible non-OSI `FSL-1.1-MIT` license, host-only execution without OS sandboxing, and no unique pattern over MIT/Apache-2.0 peers. |
| vibe-kanban | `BloopAI/vibe-kanban` | `coding-agent-products` | `REJECT` | Officially sunsetting UI Kanban wrapper around external CLIs with Git worktrees only and no security sandbox or eval primitives. |
| Symphony | `openai/symphony` | `coding-agent-products` | `ABSORB` | Apache-2.0 RFC-2119 `SPEC.md` for global/per-state concurrency pools, capped exponential backoff dedup, workspace lifecycle hooks, and 64-bit-hashed key sanitization. |
| Grok Build | `xai-org/grok-build` | `coding-agent-products` | `REJECT` | xAI-authenticated monorepo snapshot whose opt-in Landlock/Seatbelt sandbox and egress proxy duplicate more active, provider-agnostic peers (`openai/codex`). |
