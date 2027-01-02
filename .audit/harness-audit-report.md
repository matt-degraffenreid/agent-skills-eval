# Agent Harness Audit Report: `agent-skills-eval`

> **Target Repository:** `@degraffenreid.io/agent-skills-eval` (`v0.1.0`, `Apache-2.0`, zero-runtime-dependency TypeScript 5.9 / Node `>=20` + pure-stdlib Python `3.11+` reference mirror)
> **Catalog Audited:** `RyanAlberts/best-of-Agent-Harnesses` (`harnesses.json`, pinned commit `50e8fcd02e9902a95e226ccd979971105f4924c0`, SHA-256 `1615a9c6d058f1cebbfe71b3fbe9bd670af1ae9dac0f5b136d2afd1ac5c0dd61`)
> **Scope:** All **198 live projects** across **12 categories** (15 Phase 2 evaluation batches; excludes 6 graveyard and 67 radar entries)
> **Methodology:** Two-pass filter against `.audit/repo-profile.md` (Pass 1 metadata/license/ecosystem screening; Pass 2 live GitHub repo, license, and source-file verification for every surviving candidate)

---

## Executive Summary

Across all **198** curated agent harnesses in `best-of-Agent-Harnesses`, **12** projects merit optional out-of-process or peer-plugin **`ADOPT`**, **83** contribute concrete live-verified patterns worth **`ABSORB`**-ing directly into `src/*.ts`, and **103** are **`REJECT`**-ed due to ecosystem/domain mismatch, redundancy with existing capabilities, archival/404 status, or incompatible licensing without unique transferable designs.

### Overall Verdict Totals

| Verdict | Count | Share | Decision Standard |
|---|---:|---:|---|
| **`ADOPT`** | **12** | **6.1%** | Permissively licensed (`Apache-2.0` / `MIT` core) optional external CLI, sandbox runtime, OTLP backend, gateway, or optional peer plugin leaving the zero-dependency core intact. |
| **`ABSORB`** | **83** | **41.9%** | Concrete, live-verified pattern, algorithm, schema, or protocol mapped to specific `src/*.ts` target module(s) (includes **2** explicitly flagged **clean-room design-only** entries under `Elastic-2.0` / `FSL-1.1-ALv2`). |
| **`REJECT`** | **103** | **52.0%** | Wrong domain (RAG/chatbot/browser/low-code UI), duplicates already-built grading/stats/schema logic, archived/404/abandoned, or license-incompatible without unique patterns. |
| **Total** | **198** | **100.0%** | **100% catalog coverage (0 missing, 0 duplicates).** |

### Category-Level Verdict Breakdown

| # | Category ID | Category Title | Total | ADOPT | ABSORB | REJECT |
|---:|---|---|---:|---:|---:|---:|
| 1 | `progressive-disclosure` | Progressive disclosure harnesses | 7 | 0 | 3 | 4 |
| 2 | `coding-agent-products` | Coding agent products (IDEs, CLIs, full suites) | 32 | 3 | 14 | 15 |
| 3 | `coding-harness-configs` | Coding harness configs and SDKs | 20 | 1 | 11 | 8 |
| 4 | `personal-agent-runtimes` | Personal agent runtimes | 14 | 0 | 8 | 6 |
| 5 | `frameworks` | Frameworks | 27 | 1 | 8 | 18 |
| 6 | `multi-agent` | Multi-agent and orchestration | 29 | 1 | 9 | 19 |
| 7 | `plugins-mcp-cli` | Plugins, MCPs, CLI tools | 18 | 1 | 5 | 12 |
| 8 | `memory` | Memory and state | 7 | 0 | 3 | 4 |
| 9 | `evaluation` | Evaluation and benchmarking harnesses | 19 | 0 | 11 | 8 |
| 10 | `observability` | Observability and eval-ops | 4 | 2 | 1 | 1 |
| 11 | `research-task` | Research and task-specific harnesses | 6 | 0 | 4 | 2 |
| 12 | `libraries-sdks` | Libraries and SDKs | 15 | 3 | 6 | 6 |
| | **Total** | **All 12 Categories (15 Batches)** | **198** | **12** | **83** | **103** |

### Key Live-Verification Corrections (Pass 1 / Pass 2)

Live inspection of GitHub repositories, `LICENSE` files, and source trees surfaced critical corrections against the static catalog snapshot:

- **License Reclassifications (Permissive Resolved):**
  - `mastra-ai/mastra` core packages outside `ee/` are **`Apache-2.0`** (catalog's `Elastic-2.0` signal was stale).
  - `langgenius/dify` (`Apache-2.0`), `scgopi/GraphCode` (`MIT`), and `Infisical/agent-vault` (100% `MIT` Expat, no `ee/` dir) were more permissive live than catalog notes implied (though `agent-vault` is deprecated in its README).
  - Resolved catalog `unknown` licenses to **`MIT`** for `earendil-works/pi`, `Kilo-Org/kilocode`, `1jehuang/jcode`, `PrimeIntellect-ai/prime-agent`, `TencentCloudADP/youtu-agent`, `the-open-engine/zeroshot`, and `aiming-lab/AutoResearchClaw`, and to **`Apache-2.0`** for `QwenLM/qwen-code`, `openai/symphony`, `ag2ai/ag2`, and `MiroMindAI/MiroThinker`.
  - `anthropics/skills` is mixed: document skills (`docx/`, `pdf/`) are source-available, whereas `skills/skill-creator/` is explicitly **`Apache-2.0`** (`skills/skill-creator/LICENSE.txt`).
- **License Restrictions & Clean-Room Boundaries Discovered:**
  - **`mksglu/context-mode`** is **`Elastic-2.0`** and **`vostride/agent-qa`** (redirected to **`vostride/vostride`**) is governed by **`FSL-1.1-ALv2`** (`package.json`, `LICENSE.md`, `NOTICE.md`, despite GitHub detecting future-conversion Apache-2.0 text). Both are strictly disqualified from `ADOPT` and code copying; only **clean-room architectural reimplementation** is permitted.
  - **`Arize-ai/phoenix`** server (`src/phoenix/**`) and Python `phoenix-evals` are **`Elastic-2.0`** with explicit U.S. patent claims (`IP_NOTICE`) → `REJECT`.
  - Non-OSI / incompatible licenses blocked adoption for `code-yeongyu/oh-my-openagent` (`Sustainable Use License 1.0`), `777genius/agent-teams-ai` (`AGPL-3.0`, listed as `open-source` in catalog), `orbi-build/orbi` (`AGPL-3.0`), `charmbracelet/crush` (`FSL-1.1-MIT`), `sandbox-quantum/switch` (`Apache-2.0 + Commons Clause v1.0`), `NanmiCoder/cc-haha` (`cc-haha Community Source License 1.1` / "No Claude"), `OpenAgentsInc/openagents` (`MITNC-1.0` / "NO CLAUDE"), `ajhcs/Better-OpenCodeMCP` (`MIT Non-Commercial`), and `proxysoul/Empryo` (`Empryo License 1.0` / `BUSL-1.1`).
  - Four repos had no `LICENSE` file (`licenseInfo: null`): `Reason-Wang/ToolGen`, `HarnessLab/claw-code-agent`, `QuantaAlpha/RepoMaster`, and `awelist/awesome-ai-agents`.
  - **`anthropics/claude-agent-sdk-python`** is **`MIT`**, but its auto-bundled `_bundled/` Claude Code CLI binary is governed by **Anthropic Commercial Terms**, and sibling `anthropics/claude-agent-sdk-typescript` is proprietary Commercial Terms (must NOT be adopted).
- **404s, Archives, Deprecations & Upstream Refactors:**
  - **HTTP 404:** `proliferate-ai/proliferate` could not be resolved live on GitHub → `REJECT`.
  - **Archived / Discontinued / Stubbed:** `RooCodeInc/Roo-Code` (archived), `FlowiseAI/Flowise` (archived `2026-08-16`), `daytonaio/daytona` (archived `2026-10-04`, repo stripped to `README.md` + `assets/`), `microsoft/autogen` (archived `2026-11-22`), `continuedev/continue` (discontinued after `2.0.0`), `BloopAI/vibe-kanban` (officially sunsetting), `letta-ai/letta` (`main` is now a docs stub; active code moved to `letta-ai/letta-code`), and `Infisical/agent-vault` (README deprecates standalone binary).
  - **Material Upstream Refactors:** `RyanAlberts/pmstack` `v2.1.0` evolved into a zero-dep Node `20+` ESM Eval Studio (`docs/studio/lib/`); `Kilo-Org/kilocode` now ships `packages/kilo-sandbox` and `packages/http-recorder`; `openinterpreter/openinterpreter` is a downstream `openai/codex` fork (`codex-rs/`); `aden-hive/hive` deprecated its older graph-rewriting evolution loop; `razzant/claudexor` retired outer Seatbelt confinement (`docs/DELEGATED_CONFINEMENT.md`); `PrimeIntellect-ai/prime-agent` and `yylo-dev/yylo` are Rust (despite `typescript` catalog tags); `HarnessLab/claw-code-agent` declares `fastapi`/`uvicorn`/`pydantic` in `pyproject.toml` despite claiming zero dependencies.

---

## 1. Top ADOPT Candidates

All **12 `ADOPT`** candidates are ranked below by **impact vs. integration effort** against `.audit/repo-profile.md`'s Priority Gaps while preserving `agent-skills-eval`'s **zero-runtime-dependency core** (`Apache-2.0`, Node `>=20` + pure-stdlib Python `3.11+`).

### Ranked Adoption Summary Table

| Rank | Project (`github_id`) | Integration Surface | Verified License | Impact / Effort | Primary Gaps Closed | Competes With |
|---:|---|---|---|---|---|---|
| **1** | **Gemini CLI** (`google-gemini/gemini-cli`) | Optional external CLI (`gemini -p ... --output-format stream-json`) | `Apache-2.0` | **Very High / Low** | Gap #2 (native adapter + `activate_skill` 3-tier testbed), Gap #1 (`-s` sandbox), Gap #5 (OTEL) | `HarnessRouter`, `LiteLLM` |
| **2** | **opencode** (`anomalyco/opencode`) | Optional external CLI (`opencode run --format json`) | `MIT` | **High / Low** | Gap #2 (native provider-agnostic OpenCode CLI adapter) | `HarnessRouter`, `LiteLLM` |
| **3** | **MLflow** (`mlflow/mlflow`) | Optional external OTLP/HTTP server (`mlflow server --backend-store-uri sqlite:///mlflow.db`) | `Apache-2.0` | **Very High / Low–Med** | Gaps #4 & #5 (zero-Docker SQLite run/trace UI, CLI OTEL translators, cost & paired comparison) | **`Langfuse`** *(mutually exclusive)* |
| **4** | **MCP TypeScript SDK** (`modelcontextprotocol/typescript-sdk`) | Optional peer plugin (`@modelcontextprotocol/server`, `/client`, `/core/ext/skills`) via dynamic `import()` | `Apache-2.0` | **High / Low–Med** | Gap #6 (`src/mcp.ts` server & mock MCP harness), Gap #2 (MCP client), SEP-2640 skills schemas | *None (orthogonal protocol layer)* |
| **5** | **LiteLLM** (`BerriAI/litellm`) | Optional out-of-process HTTP proxy (`--base-url`) + MIT pricing JSON | `MIT` *(excl. `litellm/enterprise/`)* | **High / Low** | Gap #2 (100+ providers via `openai-compat`), Gap #3 (retries), Gap #5 (USD pricing) | Native adapters, `HarnessRouter` |
| **6** | **Claude Agent SDK** (`anthropics/claude-agent-sdk-python`) | Optional external Python/CLI adapter (`provider=command` or Python mirror) | `MIT` *(⚠️ bundled CLI = Commercial Terms)* | **High / Medium** | Gaps #1, #2, #5 (native Claude Code, Seatbelt/`bwrap`, hooks, `SKILL.md` loading, `total_cost_usd`) | `HarnessRouter`, raw `claude -p` |
| **7** | **HarnessRouter** (`HarnessRouter/harnessrouter`) | Optional self-hosted Docker/HTTP UHP (`2026-10-19`) gateway (`127.0.0.1:3000`) | `Apache-2.0` | **Very High / Med–High** | Gaps #1, #2, #5 (37 harnesses, Linux UID + BPF seccomp no-network, native `SKILL.md` staging) | CLI adapters, `LiteLLM`, `E2B`, `AgentBox`, `Agent Sandbox`, `Ailoy` |
| **8** | **Langfuse** (`langfuse/langfuse`) | Optional external OTLP/HTTP backend (`POST /api/public/otel/v1/traces`) | `MIT` *(excl. `ee/`)* | **High / Med–High** | Gaps #4 & #5 (TS-native OTLP UI, tiered cache USD pricing, `skillsAvailable`/`skillsResourceLoaded`) | **`MLflow`** *(mutually exclusive)* |
| **9** | **E2B** (`e2b-dev/E2B`) | Optional external Firecracker microVM sandbox (REST `fetch()`, `e2b` CLI, or peer JS SDK) | `Apache-2.0` (`js-sdk`: `MIT`) | **High / Medium** | Gap #1 (hardware Firecracker microVM isolation replacing host dir scrubbing) | `Agent Sandbox`, `AgentBox`, `Ailoy`, `HarnessRouter`, native OS sandbox |
| **10** | **AgentBox** (`madarco/agentbox`) | Optional external CLI sandbox runner (`@madarco/agentbox`) | `MIT` | **Med–High / Medium** | Gap #1 (Docker/VZ/cloud sandboxes + HMAC split-proxy), Gap #3 (image checkpoints) | `E2B`, `Agent Sandbox`, `Ailoy`, `HarnessRouter`, native OS sandbox |
| **11** | **Ailoy** (`brekkylab/ailoy`) | Optional Node NAPI plugin (`@brekkylab/ailoy` + `@brekkylab/virtx`) | `Apache-2.0` | **Med–High / Med–High** | Gap #1 (Docker-free per-trial microVMs via `virtx`), Gap #2 (`SKILL.md` disclosure & hooks) | `E2B`, `Agent Sandbox`, `AgentBox`, `HarnessRouter`, native OS sandbox |
| **12** | **Agent Sandbox** (`kubernetes-sigs/agent-sandbox`) | Optional self-hosted K8s CRD backend (`Sandbox`/`SandboxWarmPool`/`SandboxClaim` via `sandbox-router`) | `Apache-2.0` | **High (CI fleet) / High** | Gap #1 (gVisor/Kata + `NetworkPolicy`), Gap #3 (warm-pooled high-concurrency CI matrices) | `E2B`, `AgentBox`, `Ailoy`, `HarnessRouter`, native OS sandbox |

---

### Per-Candidate Integration Rationale & Risks

1. **Gemini CLI (`google-gemini/gemini-cli`)** — *Rank #1 (`Apache-2.0`, High confidence)*
   - **Integration Surface & Stack:** Out-of-process CLI (`gemini -p "<prompt>" --output-format stream-json`) wrapped in a new provider adapter in `src/providers.ts`. Exact `Apache-2.0` match; zero core dependencies.
   - **Replaces / Adds:** Closes Priority Gap #2 with a first-party Gemini CLI JSONL stream normalizer (`init`, `message`, `tool_use`, `tool_result`, `error`, `result` + exit codes `0`/`1`/`42`/`53`), gives `agent-skills-eval` a live `agentskills.io` testbed exercising real 3-tier `activate_skill` progressive loading (`docs/cli/skills.md`), and offers opt-in `-s` Seatbelt/Docker/Podman/gVisor sandboxing (`docs/cli/sandbox.md`) plus OTEL export (`docs/cli/telemetry.md`).
   - **Adoption Risk:** Sandboxing is off by default (adapter must explicitly pass `-s` / `GEMINI_SANDBOX` or wrap with `src/isolation.ts`); non-interactive runs need auto-approve flags so `activate_skill` consent prompts do not block; stream-JSON schemas need CLI version guards.

2. **opencode (`anomalyco/opencode`)** — *Rank #2 (`MIT`, High confidence)*
   - **Integration Surface & Stack:** Out-of-process CLI (`opencode run --format json`) invoked via a dedicated adapter in `src/providers.ts` mirroring `runCodex`. `MIT` license; zero core dependencies.
   - **Replaces / Adds:** Directly closes Priority Gap #2's missing native OpenCode adapter, enabling `SKILL.md` benchmarking across Claude, OpenAI, Gemini, and local models via a single open-source coding CLI.
   - **Adoption Risk:** Active `dev` branch TS/Rust CLI churn (`packages/cli/src/run/noninteractive.ts` vs. `packages/cli-rs/`) may alter JSON event fields; runs tools on the host without an OS/container sandbox, so untrusted evals must still be confined by `src/isolation.ts`.

3. **MLflow (`mlflow/mlflow`)** — *Rank #3 (`Apache-2.0`, High confidence)*
   - **Integration Surface & Stack:** Optional local-first external OTLP/HTTP server (`mlflow server --backend-store-uri sqlite:///mlflow.db`, `POST /v1/traces` with `x-mlflow-experiment-id` / `x-mlflow-run-id` via Node native `fetch()`). Pure `Apache-2.0` (no commercial/EE split); zero core deps.
   - **Replaces / Adds:** Closes Priority Gaps #4 and #5 (supporting Gap #2) with zero-Docker SQLite run/trace storage, interactive cost explorer (`CostUtils.ts`), cross-run diffing, paired statistical comparison (`paired_comparison.py`), built-in OTEL translators for `claude-code`, `codex_cli_rs`, `gemini-cli`, and `qwen-code` (`mlflow/server/otel_api.py`), and an emerging `SKILL.md` registry (`mlflow/genai/skills.py`).
   - **Adoption Risk:** Users enabling the optional backend must install Python `mlflow` (heavy transitive Python tree unless isolated with `uvx`/venv); includes legacy ML UI clutter; OTLP JSON ingestion enforces `MLFLOW_OTLP_MAX_SPANS_PER_REQUEST` batch ceilings.

4. **MCP TypeScript SDK (`modelcontextprotocol/typescript-sdk`)** — *Rank #4 (`Apache-2.0`, High confidence)*
   - **Integration Surface & Stack:** Optional peer plugin (`@modelcontextprotocol/server`, `@modelcontextprotocol/client`, `@modelcontextprotocol/core/ext/skills`, `v2.6.0`, `Apache-2.0`, `engines.node >= 20`) wired behind `peerDependenciesMeta.*.optional = true` + dynamic `import()`. Keeps zero-dep core untouched.
   - **Replaces / Adds:** Closes Priority Gap #6 (`src/mcp.ts` exposing `eval`/`benchmark`/`certify` over stdio/Streamable HTTP plus deterministic mock/record-replay MCP tool servers), Gap #2 (native MCP client adapter in `src/providers.ts`), Gap #5 (server OTEL span hooks), and first-class wire schemas for **SEP-2640 (`io.modelcontextprotocol/skills`)** (`skills/list`, `skills/get`, `resources/directory/read`, `SKILL_LIMITS`, `SKILL_DIGEST_PATTERN`).
   - **Adoption Risk:** The v2 monorepo (`2.0.0-alpha.0` root / `2.6.0` split packages using `zod/v4`) is actively evolving relative to v1; pin semver ranges carefully and track SEP-2640 schema evolution before freezing public `src/mcp.ts` contracts.

5. **LiteLLM (`BerriAI/litellm`)** — *Rank #5 (`MIT` outside `litellm/enterprise/`, High confidence)*
   - **Integration Surface & Stack:** Optional out-of-process OpenAI-compatible HTTP proxy (`litellm --model ...`) wired into existing `openai-compat` via `--base-url` (`src/providers.ts` / `src/cli.ts`), plus optional offline import of MIT `model_prices_and_context_window.json` into `src/benchmark.ts`. Zero core runtime deps.
   - **Replaces / Adds:** Unlocks 100+ providers (Anthropic, Gemini, Bedrock, Vertex, Ollama/vLLM), built-in 429/5xx retries/fallbacks, caching, and spend caps immediately behind `openai-compat`, plus canonical token/cache pricing tables.
   - **Adoption Risk:** Heavy Python/Rust operational footprint for simple runs; strict boundary required to stay outside commercial `litellm/enterprise/`; OpenAI translation can smooth over provider-specific structured-output or prompt-caching semantics.

6. **Claude Agent SDK (`anthropics/claude-agent-sdk-python`)** — *Rank #6 (`MIT` SDK / Commercial Terms bundled CLI, Medium confidence)*
   - **Integration Surface & Stack:** Optional external Python/CLI adapter invoked via `provider=command` from TS or as an optional runner alongside the Python `3.11+` mirror. Zero runtime deps added to TS `src/` or Python `scripts/` core.
   - **Replaces / Adds:** Adds native Claude Code execution (`src/providers.ts`), kernel-enforced `SandboxSettings` (macOS Seatbelt / Linux Bubblewrap), native `SKILL.md` progressive loading (`setting_sources`), `PreToolUse`/`PostToolUse` hooks, MCP attachment, structured `output_format`, and `total_cost_usd` telemetry (closing Gaps #1, #2, #5 for Claude targets).
   - **Adoption Risk:** **Critical licensing boundary:** while `anthropics/claude-agent-sdk-python` itself is `MIT`, its auto-bundled `_bundled/` Claude Code CLI binary is governed by **Anthropic's Commercial Terms of Service**, and the sibling `anthropics/claude-agent-sdk-typescript` repo is **proprietary Commercial Terms and MUST NOT be adopted** into our Apache-2.0 package. Also introduces a Python subprocess hop for TS users and couples to upstream CLI releases.

7. **HarnessRouter (`HarnessRouter/harnessrouter`)** — *Rank #7 (`Apache-2.0`, High confidence)*
   - **Integration Surface & Stack:** Out-of-process self-hosted Docker service (`harnessrouter/harnessrouter`, `127.0.0.1:3000`) implementing the open **Unified Harness Protocol (UHP `2026-10-19`)**, called via Node native `fetch()` as an optional `provider=uhp` adapter. Pure `Apache-2.0`; zero core deps.
   - **Replaces / Adds:** Simultaneously closes Gaps #1, #2, and #5: plug-and-play access to **37 coding-agent harnesses** behind one typed streaming/artifact/cancellation contract, per-session Linux UID + classic-BPF seccomp network/syscall lockdown (`runner/no_network.py` blocking non-`AF_UNIX` sockets, `io_uring`, `ptrace`, `pidfd_getfd`), shared read-only dependency snapshots (`/env/<slug>`), and native `agentskills.io` `SKILL.md` staging/progressive disclosure.
   - **Adoption Risk:** Heavy local footprint (~12 GB Docker image + named volume, Linux-only seccomp, root container entrypoint for UID management) and UHP `2026-10-19` is still Draft—pin protocol versions in `src/providers.ts`.

8. **Langfuse (`langfuse/langfuse`)** — *Rank #8 (`MIT` core outside `ee/`, High confidence)*
   - **Integration Surface & Stack:** Optional external OTLP/HTTP observability backend (`POST /api/public/otel/v1/traces` via native Node `fetch()` — do NOT pull `@langfuse/*` SDKs into core). Core outside `ee/` is `MIT`.
   - **Replaces / Adds:** Closes Gaps #4 and #5 with interactive trace drilldown, cross-run experiment comparison, automatic tiered cache-aware USD pricing (`calculateModelUsageCosts.ts`), and native `skillsAvailable` / `skillsResourceLoaded` trace extraction directly tailored to `SKILL.md` progressive disclosure.
   - **Adoption Risk:** Self-hosting Langfuse v3+ requires a **7-container Docker stack** (`langfuse-web`, `langfuse-worker`, `langfuse-ai-gateway`, `clickhouse`, `postgres`, `redis`, `minio`), making local solo setup much heavier than MLflow unless using Langfuse Cloud or shared team infrastructure; must remain strictly outside `ee/` commercial boundaries.

9. **E2B (`e2b-dev/E2B`)** — *Rank #9 (`Apache-2.0` / `js-sdk` `MIT`, High confidence)*
   - **Integration Surface & Stack:** Optional external Firecracker microVM sandbox backend in `src/isolation.ts` invoked via REST (`spec/openapi.yml` + Node 20 native `fetch()`), `e2b` CLI, or optional peer JS SDK. Zero core deps.
   - **Replaces / Adds:** Replaces host-level directory scrubbing and post-hoc self-reported `sandbox_no_escape` checks with hardware-virtualized Firecracker microVM isolation.
   - **Adoption Risk:** Managed cloud default requires `E2B_API_KEY`, per-minute usage billing, and outbound internet (self-hosting Firecracker infra is heavy); per-trial microVM boot/upload latency adds overhead unless pooled; provider API keys must still be brokered outside the VM.

10. **AgentBox (`madarco/agentbox`)** — *Rank #10 (`MIT`, Medium confidence)*
    - **Integration Surface & Stack:** Optional external CLI sandbox runner (`@madarco/agentbox`: `create`, `claude|codex|opencode`, `checkpoint`) invoked out-of-process from `src/isolation.ts` / `src/providers.ts`. `MIT`; zero core deps.
    - **Replaces / Adds:** Closes Gaps #1 and #3 via container/VM backends (Docker, macOS Virtualization.framework, E2B, Daytona), in-container `git worktree add`, image-based checkpoints, and an HMAC-SHA256 credential-isolating CONNECT split-proxy (`llm-split-proxy.ts`).
    - **Adoption Risk:** Requires Docker (~1 GB `agentbox/box:dev` base image) or paid cloud accounts, enforces `Node >= 22.12` (above our `>=20` floor), and routes through a local hub daemon (`POST /api/v1/boxes`), making it heavier than native OS sandboxes for high-fan-out unit evals.

11. **Ailoy (`brekkylab/ailoy`)** — *Rank #11 (`Apache-2.0`, Medium confidence)*
    - **Integration Surface & Stack:** Optional Node.js NAPI-RS peer plugin (`@brekkylab/ailoy` + `@brekkylab/virtx`) or out-of-process wrapper. Both repos live-verified `Apache-2.0`.
    - **Replaces / Adds:** Closes Gaps #1 and #2 simultaneously with Docker-free per-trial Linux microVMs (`@brekkylab/virtx`) plus an optional sandboxed multi-turn provider with native `SKILL.md` progressive disclosure, `ToolPreHook`/`ToolPostHook`/`TurnHook` hooks, and cache-aware `TokenUsage`.
    - **Adoption Risk:** Pre-1.0 (`v0.4.0`, 345 stars, explicit breaking-change warning), requires `Node >= 22` and host virtualization (`/dev/kvm`, Hypervisor.framework, or WHPX — unavailable in unprivileged nested CI containers); runs its own agent loop, so benchmarking unmodified external CLIs requires targeting `@brekkylab/virtx` directly.

12. **Agent Sandbox (`kubernetes-sigs/agent-sandbox`)** — *Rank #12 (`Apache-2.0`, Medium confidence)*
    - **Integration Surface & Stack:** Optional self-hosted Kubernetes backend (`agents.x-k8s.io/v1beta1` `Sandbox`/`SandboxTemplate`/`SandboxWarmPool`/`SandboxClaim` CRDs) called via `sandbox-router` HTTP API (`fetch()`), `kubectl`, or optional peer TS client. Pure `Apache-2.0`; zero core deps.
    - **Replaces / Adds:** Adds cluster-scale kernel/VM isolation (gVisor/Kata `RuntimeClass`), cluster-enforced `NetworkPolicy` egress firewalls, and pre-warmed `SandboxWarmPool` allocation for high-concurrency CI evaluation matrices in `src/isolation.ts` and `src/evaluator.ts`.
    - **Adoption Risk:** High operational overhead requiring a Kubernetes cluster with gVisor or Kata `RuntimeClass` (unsuitable for standalone local developer runs); `v1beta1` CRDs are evolving; application-layer credential brokering is still required above the sandbox.

---

### Explicit Callout: Mutually Exclusive & Competing Options

Do **not** adopt all 12 candidates simultaneously. Several solve the exact same architectural layer and compete directly:

1. **Observability / OTLP Backends (Mutually Exclusive): `mlflow/mlflow` vs. `langfuse/langfuse`**
   - *Architectural decoupling:* Emit **vendor-neutral OpenTelemetry OTLP/HTTP JSON (`gen_ai.*`)** via Node's native `fetch()` gated behind `--otlp-endpoint` (zero runtime deps), making the backend purely a user runtime choice.
   - *Decision guidance:* Default documentation and local/CI workflows to **MLflow** (pure `Apache-2.0`, single-process zero-Docker SQLite, built-in `claude-code`/`codex_cli_rs`/`gemini-cli` translators). Recommend **Langfuse** for TypeScript-native teams already running ClickHouse/Docker or Langfuse Cloud who prioritize its tiered cache-pricing UI and `skillsAvailable`/`skillsResourceLoaded` views.

2. **Sandboxes / Isolation Runtimes (5-Way Competing `ADOPT` + 1 Core `ABSORB` Tier):**
   - `e2b-dev/E2B` vs. `kubernetes-sigs/agent-sandbox` vs. `madarco/agentbox` vs. `brekkylab/ailoy` (`@brekkylab/virtx`) vs. `HarnessRouter/harnessrouter` — **all five compete** as out-of-process isolation runtimes, and all five contrast with **absorbing zero-dependency native OS sandboxing (macOS Seatbelt `.sbpl` + Linux Bubblewrap/seccomp from `openai/codex`, `mastra-ai/mastra`, `HKUDS/nanobot`, `omnigent-ai/omnigent`) directly into `src/isolation.ts`**.
   - *Decision guidance:* Define a single pluggable `SandboxEnvironment` / `SandboxClient` seam in `src/isolation.ts` (absorbed from `inspect_ai` & `openai-agents-js`) and tier backends cleanly by operational environment:
     - **Default local / zero-setup:** *Absorbed* native Seatbelt (`sandbox-exec`) + Linux `bwrap`/seccomp (no Docker, no cloud keys, works on `Node >= 20`).
     - **Local microVM (Docker-free, host KVM/Hypervisor available):** `@brekkylab/virtx` (from `Ailoy`) when `Node >= 22` and virtualization exist.
     - **Local Docker developer isolation:** `AgentBox` (lightweight ~1 GB image + split-proxy + checkpoints) *or* `HarnessRouter` (~12 GB image, only if you also want its 37-harness UHP matrix + BPF seccomp).
     - **Turnkey cloud CI isolation:** `E2B` (managed Firecracker microVMs, zero K8s ops, pay-per-minute).
     - **Enterprise self-hosted CI fleets:** `kubernetes-sigs/agent-sandbox` (gVisor/Kata + `SandboxWarmPool` + `NetworkPolicy`).

3. **Multi-Provider / Multi-Harness Gateways vs. Native CLI Adapters:**
   - `BerriAI/litellm` vs. `HarnessRouter/harnessrouter` vs. native adapters (`google-gemini/gemini-cli`, `anomalyco/opencode`, `anthropics/claude-agent-sdk-python`).
   - *Decision guidance:*
     - For **API model matrices** (`openai-compat` across Anthropic/Gemini/Bedrock/local models), add `--base-url` + optional **LiteLLM** proxy rather than maintaining 10 vendor HTTP SDKs.
     - For **evaluating real coding-agent CLIs**, ship thin first-class adapters for **Gemini CLI** and **opencode** (alongside existing `codex`). For Claude Code, note the licensing tradeoff: **Claude Agent SDK (`claude-agent-sdk-python`)** is `MIT` with rich hooks/sandbox support, *but* bundles a **Commercial Terms** CLI binary and requires Python—teams wanting strict open-only TS wiring can instead absorb the PTY-free `claude -p --output-format stream-json` adapter pattern from `anthropics/skills`, `icons8/hub`, and `vercel/ai` against a user-installed CLI.
     - Adopt **HarnessRouter** only when you want a single Dockerized UHP gateway to fan out benchmarks across 37 heterogeneous harnesses without maintaining per-CLI stream parsers.

4. **Orthogonal Protocol Layer (Non-Competing): `modelcontextprotocol/typescript-sdk`**
   - Does not compete with any sandbox, observability, or CLI adapter above. Integrate strictly as an optional peer plugin (`src/mcp.ts`) to expose `agent-skills-eval` as an MCP server, drive deterministic mock/record-replay MCP tool servers during skill trials, and adopt SEP-2640 (`io.modelcontextprotocol/skills`) schemas.

---

## 2. Top ABSORB Patterns (Grouped by Architectural Concern)

The **83 `ABSORB`** repositories cluster into **7 concrete architectural concerns** directly mapping onto `agent-skills-eval`'s Priority Gaps and `src/*.ts` modules. All source file paths below are live-verified from Phase 2 batch results.

> **⚠️ Clean-Room Legal Boundary Notice:** Two absorbed repositories carry non-Apache-compatible source-available licenses:
> - **`mksglu/context-mode`** (`Elastic-2.0` / ELv2)
> - **`vostride/agent-qa` → `vostride/vostride`** (`FSL-1.1-ALv2`)
>
> **Do NOT copy code or adopt packages from either repository.** Only their high-level architectural concepts (flagged inline below) may be reimplemented from scratch in a clean room. All other cited repositories are live-verified `MIT`, `Apache-2.0`, or `BSD` (with `anthropics/skills` scoped strictly to `Apache-2.0` `skills/skill-creator/`).

---

### 2.1 Context, Progressive Disclosure & Skill Loading
*Closes Priority Gaps #2 & #5 — Target modules: `src/providers.ts`, `src/isolation.ts`, `src/evaluator.ts`, `src/grader-rubric.ts`, `src/blind-compare.ts`*

1. **Spec-Compliant 3-Tier Progressive `SKILL.md` Loading (Replacing Flat Prompt Dumps):**
   - **Pattern:** Advertise only compact `(name, description)` metadata at Tier 1 (`MAX_NAME_LENGTH = 64`, `MAX_DESCRIPTION_LENGTH = 1024`), expose a `load_skill`/`skill` tool at Tier 2 returning the full `SKILL.md` body plus an enumerated directory index of `references/`/`scripts/`/`assets/`, and expose a containment-checked Tier 3 resource reader (`read_skill_resource`) with per-session deduplication, payload caps (`16 MiB`), and cache-preserving mid-conversation `ToolDisclosure` (anchoring newly disclosed tools to a message index instead of mutating the front `tools` prefix and busting KV prompt caches).
   - **Sources & Verified Paths:**
     - `earendil-works/pi` (`MIT`): `packages/coding-agent/src/core/skills.ts`, `packages/coding-agent/docs/skills.md`
     - `NousResearch/hermes-agent` (`MIT`): `tools/skills_tool.py`, `tools/skills_tool_dedup.py`
     - `google/adk-python` (`Apache-2.0`): `src/google/adk/tools/skill_toolset.py`, `src/google/adk/skills/models.py`, `src/google/adk/skills/prompt.py`
     - `microsoft/agent-framework` (`MIT`): `python/packages/core/agent_framework/_skills.py`
     - `mastra-ai/mastra` (`Apache-2.0` core): `packages/core/src/workspace/skills/tools.ts`
     - `openai/openai-agents-js` (`MIT`): `packages/agents-core/src/sandbox/capabilities/skills.ts`, `packages/agents-core/src/sandbox/localSkills.ts`
     - `openai/openai-agents-python` (`MIT`): `src/agents/skills/_instructions.py`, `src/agents/skills/_selection.py`, `src/agents/sandbox/capabilities/skills.py`
     - `MaxGfeller/open-harness` (`MIT`): `packages/core/src/tools/skill.ts`
     - `Primordial-Order/Tianshu-harness` (`Apache-2.0`): `src/skills/skill-loader.ts`
     - `langchain-ai/deepagents` (`MIT`): `libs/deepagents/deepagents/middleware/skills.py`, `libs/deepagents/deepagents/middleware/_skill_tools.py`, `libs/deepagents/deepagents/middleware/_tool_disclosure.py`
     - `deepset-ai/haystack` (`Apache-2.0`): `haystack/dataclasses/skill_info.py`, `haystack/skill_stores/file_system/skill_store.py`
   - **Maps to:** `src/providers.ts` (multi-turn `openai-compat` progressive skill tool loop) & `src/isolation.ts` (read-only skill root vs. writable trial workdir, symlink-free lazy skill loading).

2. **Active 2-Stage Discovery & Sibling-Skill Distractor Routing Evaluation:**
   - **Pattern:** Combine zero-token deterministic Tier-2 catalog routing (scoring every trigger prompt against *all* sibling `extraSkills`, flagging pairwise description cosine collisions, and enforcing a `--min-rank1` CI ratchet) with active two-stage `<tool_assistant>` capability discovery (`(server_score * tool_score) * max(server_score, tool_score)`) and position-controlled needle-in-a-haystack distractor-pool routing tests (`top1_keyword_rate`, `topk_keyword_rate`, `mrr`).
   - **Sources & Verified Paths:**
     - `addyosmani/agent-skills` (`MIT`): `scripts/run-evals.js`, `evals/README.md`, `scripts/validate-reference-links.js`
     - `xfey/MCP-Zero` (`MIT`): `MCP-zero/matcher.py`, `MCP-zero/sampler.py`, `MCP-zero/experiment_mcptools.py`
     - `EverMind-AI/Raven` (`Apache-2.0`): `benchmarks/skill_evals/run_eval.py`
   - **Maps to:** `src/evaluator.ts` (live & offline trigger routing with competing `extraSkills` distractor pools), `src/isolation.ts` (staging sibling skills), `src/cli.ts` (`--min-rank1` ratchet).

3. **Token-Aware, Reversible Trace & Context Compaction (Replacing Hard `16k`/`8k`/`12k` Char Slicing):**
   - **Pattern:** Replace naive `.slice(0, 16000)` truncation in judges and multi-turn loops with: (a) content-routed log/JSON compaction preserving stack-trace state machines, priority error/anomaly lines, and reversible content-addressed `<<ccr:HASH,KIND,SIZE>>` pointers so `verifyRubricEvidence` verbatim quotes remain resolvable; (b) atomic message-group compaction that never splits `tool_call`/`tool_result` pairs; (c) measured whole-section priority shedding (drop narratives → summary details → halve titles); and (d) recency-windowed tool-result elision (`keep_tool_result`) applied only to shallow LLM request copies while keeping the canonical trace log 100% intact.
   - **Sources & Verified Paths:**
     - `headroomlabs-ai/headroom` (`Apache-2.0`): `headroom/transforms/content_router.py`, `headroom/transforms/log_compressor.py`, `headroom/transforms/smart_crusher.py`, `headroom/ccr/marker_resolution.py`
     - `microsoft/agent-framework` (`MIT`): `python/packages/core/agent_framework/_compaction.py`
     - `thedotmack/claude-mem` (`Apache-2.0`): `src/services/context/ContextBudget.ts`, `src/services/context/ContextBuilder.ts`
     - `MiroMindAI/MiroThinker` (`Apache-2.0`): `apps/miroflow-agent/src/llm/base_client.py`, `apps/miroflow-agent/src/llm/providers/openai_client.py`
     - `SWE-agent/SWE-agent` (`MIT`): `sweagent/agent/history_processors.py`
     - `aiming-lab/AutoHarness` (`MIT`): `autoharness/context/microcompact.py`
     - `langchain-ai/langchain` (`MIT`): `libs/langchain_v1/langchain/agents/middleware/summarization.py`
     - `i-am-bee/beeai-framework` (`Apache-2.0`): `typescript/src/memory/tokenMemory.ts`
     - `MaxGfeller/open-harness` (`MIT`): `packages/core/src/middleware/compaction.ts`
     - `Kilo-Org/kilocode` (`MIT`): `packages/opencode/src/session/compaction.ts`
   - **Maps to:** `src/grader-rubric.ts`, `src/blind-compare.ts`, and `src/providers.ts`.

---

### 2.2 Sandboxing, Egress Control & Credential Brokering
*Closes Priority Gap #1 — Target modules: `src/isolation.ts`, `src/providers.ts`, `src/grader-deterministic.ts`*

1. **Zero-Container Native OS Sandboxing (macOS Seatbelt + Linux Bubblewrap/seccomp) & Truthful Probing:**
   - **Pattern:** Provide zero-dependency native OS sandboxing behind a declarative `SandboxPolicy` / `SandboxClass` (`READ_ONLY`, `WORKSPACE_WRITE`, `UNRESTRICTED`) seam: composable macOS Seatbelt `.sbpl` profiles (via mode-`0600` tempfiles to hide policies from `ps aux`, canonicalized via `realpathSync`, stripping `mach-priv-host-port`/`iokit-open`) and Linux `bwrap` + seccomp (`--new-session --die-with-parent`, read-only `/usr`/`/bin`, never mounting `$HOME`, tmpfs-masking cwd dotfiles, `clone3 -> ENOSYS` glibc fallback). Probe `/usr/bin/sandbox-exec` and `/usr/bin/bwrap` at startup to attest the verified active wrapper (`macos-seatbelt` | `linux-bwrap` | `none`) and parse structured sandbox violations rather than trusting self-reported escape checks.
   - **Sources & Verified Paths:**
     - `openai/codex` (`Apache-2.0`): `codex-rs/sandboxing/src/seatbelt_base_policy.sbpl`, `codex-rs/sandboxing/src/seatbelt_network_policy.sbpl`, `codex-rs/sandboxing/src/violation.rs`, `codex-rs/linux-sandbox/src/bwrap.rs`, `codex-rs/linux-sandbox/src/seccomp.rs`
     - `mastra-ai/mastra` (`Apache-2.0` core): `packages/core/src/workspace/sandbox/native-sandbox/seatbelt.ts`, `packages/core/src/workspace/sandbox/native-sandbox/bubblewrap.ts`, `packages/core/src/workspace/sandbox/local-sandbox.ts`
     - `HKUDS/nanobot` (`MIT`): `nanobot/execution/sandbox.py`, `nanobot/security/sandbox_launcher.py`
     - `omnigent-ai/omnigent` (`Apache-2.0`): `omnigent/inner/bwrap_sandbox.py`, `omnigent/inner/seatbelt_sandbox.py`
     - `Kilo-Org/kilocode` (`MIT`): `packages/kilo-sandbox/src/backend.ts`, `packages/kilo-sandbox/src/bubblewrap.ts`, `packages/kilo-sandbox/src/seatbelt.ts`
     - `codewhale-hq/Codewhale` (`MIT`): `docs/SANDBOX.md`
     - `HKUDS/OpenHarness` (`MIT`): `src/openharness/sandbox/adapter.py`, `src/openharness/permissions/checker.py`
     - `Q00/ouroboros` (`MIT`): `src/ouroboros/sandbox.py`
     - `deepseek-ai/deepseek-harness` (`MIT`): `packages/sandbox/README.md`
   - **Maps to:** `src/isolation.ts` & `src/grader-deterministic.ts`.

2. **Hardened Container Backends, Pluggable `SandboxEnvironment` & Post-Setup Network Cutoff:**
   - **Pattern:** Standardize a pluggable `SandboxEnvironment`/`SandboxClient` interface with a portable conformance self-check suite (`self_check.py`) across local/Docker/remote backends; harden Docker runs (`--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--read-only`, `--network=none`, `--pids-limit=256`, `resolveTimeoutMs` guarding against `timeout: 0`/`NaN`); support 3-phase `setup_only` containers (Phase 0 deps → Phase 1 fixtures → fail-closed `iptables OUTPUT DROP` before Phase 2 agent execution); and validate mount paths against `/etc`, `/proc`, `/sys`, `docker.sock`, `.ssh`, `.aws`, `.gnupg`.
   - **Sources & Verified Paths:**
     - `UKGovernmentBEIS/inspect_ai` (`MIT`): `src/inspect_ai/util/_sandbox/environment.py`, `src/inspect_ai/util/_sandbox/self_check.py`
     - `microsoft/agent-governance-toolkit` (`MIT`): `agent-governance-typescript/src/sandbox.ts`
     - `strands-agents/harness-sdk` (`Apache-2.0`): `strands-ts/src/sandbox/docker.ts`, `strands-ts/src/sandbox/posix-shell.ts`
     - `openai/openai-agents-js` (`MIT`): `packages/agents-core/src/sandbox/client.ts`, `packages/agents-core/src/sandbox/sandboxes/docker.ts`, `packages/agents-core/src/sandbox/mountSecurity.ts`
     - `SWE-agent/SWE-agent` (`MIT`): `sweagent/environment/swe_env.py`
     - `SWE-bench/SWE-bench` (`MIT`): `swebench/harness/docker_utils.py`
     - `aiming-lab/AutoResearchClaw` (`MIT`): `researchclaw/experiment/docker_sandbox.py`, `researchclaw/docker/entrypoint.sh`
     - `openclaw/openclaw` (`MIT`): `src/agents/sandbox/validate-sandbox-security.ts`
     - `NousResearch/hermes-agent` (`MIT`): `terminal_backends/docker_egress.py`, `terminal_backends/docker_mount_guard.py`
   - **Maps to:** `src/isolation.ts`.

3. **Host-Side Credential-Brokering Egress Proxy & DNS-Pinned SSRF / SNI Firewalls:**
   - **Pattern:** Eliminate raw API keys from child process environments (`buildScrubbedEnv`) by injecting sealed sentinel placeholders (e.g., `__anthropic_api_key__`) and routing child requests through a host-side Node `http`/`https`/Unix-socket egress broker that substitutes real credentials on the streaming wire *only* for exact `(host, method, pathPrefix)` policies, enforces DNS-pinned `node:net` `BlockList` SSRF/cloud-metadata checks (`169.254.0.0/16`, `fd00:ec2::254`, RFC-1918, `redirect: 'error'`), inspects TLS ClientHello SNI on `CONNECT`, closes DNS exfiltration in containers (`iptables`/`ip6tables` permitting IPv4 TCP solely to the host proxy), and intercepts side-effecting outbound commit-intent requests as a dual safety gate + Stage-1 verifier.
   - **Sources & Verified Paths:**
     - `openclaw/openclaw` (`MIT`): `src/secrets/job-egress.ts`, `src/secrets/model-egress.ts`, `src/secrets/egress-proxy/stream-substitution.ts`, `src/secrets/egress-proxy/proxy-server.ts`
     - `yc-software/qm` (`MIT`): `src/egress-authz-main.ts`, `src/resolution/egress-policy.ts`, `src/credentials/credential-injection.ts`
     - `can1357/oh-my-pi` (`MIT`): `docs/auth-broker-gateway.md`, `packages/ai/src/auth-broker/`, `packages/ai/src/auth-gateway/`
     - `Infisical/agent-vault` (`MIT`): `internal/brokercore/substitution.go`, `internal/isolation/assets/init-firewall.sh`, `internal/netguard/netguard.go`
     - `openai/codex` (`Apache-2.0`): `codex-rs/network-proxy/src/credential_broker.rs`, `codex-rs/network-proxy/src/secret_substitution.rs`, `codex-rs/network-proxy/src/domain_matcher.rs`
     - `Kilo-Org/kilocode` (`MIT`): `packages/kilo-sandbox/src/kilo-sandbox-network-relay.ts`, `packages/kilo-sandbox/src/tls-client-hello.ts`
     - `QwenLM/qwen-code` (`Apache-2.0`): `packages/network-policy/src/network-policy.ts`
     - `omnigent-ai/omnigent` (`Apache-2.0`): `omnigent/inner/tcp_egress.py`, `omnigent/inner/tcp_egress_policy.py`
     - `bytedance/deer-flow` (`MIT`): `backend/packages/harness/deerflow/community/aio_sandbox/network_proxy.py`, `backend/packages/harness/deerflow/sandbox/env_policy.py`
     - `open-multi-agent/open-multi-agent` (`MIT`): `docs/egress-policy.md`
     - `TIGER-AI-Lab/ClawBench` (`Apache-2.0`): `eval/scoring.md`
     - `pydantic/pydantic-ai` (`MIT`): `pydantic_ai_slim/pydantic_ai/_egress.py`
     - `socai-io/jev-social` (`MIT`): `src/decision-provider.js`
     - `deepseek-ai/deepseek-harness` (`MIT`): `packages/credentials/README.md`
   - **Maps to:** `src/isolation.ts` & `src/providers.ts`.

4. **TOCTOU-Safe Descriptor-Anchored FS Containment, Preload Env Scrubbing & Active Escape Verification:**
   - **Pattern:** Upgrade single-point `lstat` symlink checks to descriptor-anchored file operations plus cross-platform path validation (rejecting Windows NTFS ADS `:stream`, reserved device names, trailing-dot/space aliases, case-insensitive APFS/NTFS globs); scrub Node/Bun/Deno/Python/LD preload and credential-pointer env vars (`NODE_*_OPTIONS`, `BUN_OPTIONS`, `LD_*`, `PYTHONSTARTUP`, `*_ASKPASS`, `SSH_AUTH_SOCK`, `PGPASSFILE`); and prove enforcement actively via loopback fake-API ban matrices (asserting refusal delivery + unchanged file SHA-256 + live bait process survival) and separate-environment verifiers mounting only declared `outputs/`.
   - **Sources & Verified Paths:**
     - `modelcontextprotocol/servers` (`MIT`/`Apache-2.0`): `src/filesystem/pinned-directory.ts`, `src/filesystem/path-validation.ts`
     - `icons8/hub` (`Apache-2.0`): `evals/engines_matrix.py`
     - `harbor-framework/terminal-bench` (`Apache-2.0`): `docs/SEPARATE_VERIFIER_CONVERSION.md`, `docs/task-template.toml`
     - `yylo-dev/yylo` (`MIT`): `yylo-cli/src/safeguards.rs`
     - `vercel/ai` (`Apache-2.0`): `packages/harness-claude-code/src/claude-code-process.ts`
     - **⚠️ Clean-Room Design Only (`Elastic-2.0`):** `mksglu/context-mode` — conceptual preload-var scrubbing (`src/core/sandbox/env.ts`), UTF-8 code-point byte capping (`src/core/sandbox/cap.ts`), and shell-lexing command containment (`src/core/policy/lexer.ts`).
     - **⚠️ Clean-Room Design Only (`FSL-1.1-ALv2`):** `vostride/agent-qa` → `vostride/vostride` — conceptual leaf-walking outbound prompt secret-masking middleware (`packages/safety/src/egress/masking-middleware.ts`, `packages/safety/src/egress/map-prompt-leaves.ts`).
   - **Maps to:** `src/isolation.ts` & `src/grader-deterministic.ts`.

---

### 2.3 Orchestration, Concurrency, Retries & Checkpointing
*Closes Priority Gap #3 — Target modules: `src/evaluator.ts`, `src/providers.ts`, `src/isolation.ts`*

1. **Bounded Concurrency Pools, Separate Execution/Judge Semaphores & Flat Task Expansion:**
   - **Pattern:** Expand `cases × trials × arms` into a flat `(case, variant, repetition)` task queue executed with bounded global + per-state slot caps (`available_slots = max(max_concurrent - running, 0)`), separate concurrency pools for agent execution vs. Layer B LLM judging, zero-daemon cross-process lock-file semaphores (`slot-0.lock`..`slot-N.lock`), hard `--budget <usd>` spend ceilings, typed workspace lifecycle hooks (`after_create`, `before_run`, `after_run`, `before_remove`), and collision-resistant 64-bit-hashed `evalId` directory sanitization.
   - **Sources & Verified Paths:**
     - `openai/symphony` (`Apache-2.0`): `SPEC.md` (§8.3, §8.4, §9.4, §9.5)
     - `TencentCloudADP/youtu-agent` (`MIT`): `utu/eval/benchmarks/base_benchmark.py`
     - `earendil-works/pi` (`MIT`): `packages/evals/src/plan.ts`, `packages/evals/src/docker.ts`
     - `arcprize/arc-agi-benchmarking` (`MIT`): `src/arc_agi_benchmarking/utils/concurrency_limiter.py`, `src/arc_agi_benchmarking/utils/preflight.py`
     - `SWE-agent/SWE-agent` (`MIT`): `sweagent/run/run_batch.py`
     - `MiroMindAI/MiroThinker` (`Apache-2.0`): `apps/miroflow-agent/benchmarks/common_benchmark.py`
     - `garrytan/gstack` (`MIT`): `scripts/judge-calibration.ts`
     - `open-jarvis/OpenJarvis` (`Apache-2.0`): `src/openjarvis/evals/skill_benchmark.py`
   - **Maps to:** `src/evaluator.ts`, `src/isolation.ts`, `src/cli.ts`.

2. **Resilient 429/5xx Retry Ladders, Circuit Breakers, Dual Timeouts & Tool-Loop Recovery:**
   - **Pattern:** Separate transient transport/rate-limit recovery (`Retry-After` / `retry-after-ms` header-aware jittered exponential backoff capped at 60s, fail-fast on non-retryable 4xx except 408/409/429, pre-output stream retry guard, 3-state `CLOSED`/`OPEN`/`HALF_OPEN` circuit breaker + token-bucket rate limiter) cleanly from context-overflow compaction; enforce dual wall-clock `run_timeout` + progress-refreshed `idle_timeout` with process-group cleanup (replacing blocking `spawnSync`); repair dangling `AIMessage` tool calls inline before strict-provider HTTP 400s; cap repeated tool-call loops with structured `stop_reason`; and bump `max_tokens` / roll back on `finish_reason == "length"` or repetition loops.
   - **Sources & Verified Paths:**
     - `vercel/ai` (`Apache-2.0`): `packages/ai/src/util/retry-with-exponential-backoff.ts`
     - `open-multi-agent/open-multi-agent` (`MIT`): `packages/core/src/orchestrator/retry.ts`
     - `arcprize/arc-agi-benchmarking` (`MIT`): `src/arc_agi_benchmarking/resilience/circuit_breaker.py`, `src/arc_agi_benchmarking/utils/rate_limiter.py`
     - `thefalconry/talon` (`Apache-2.0`): `src/backend/runtime/turn/model-retry.ts`
     - `can1357/oh-my-pi` (`MIT`): `docs/non-compaction-retry-policy.md`, `packages/coding-agent/src/session/turn-recovery.ts`
     - `openai/openai-agents-python` (`MIT`): `src/agents/retry.py`
     - `langchain-ai/langgraph` (`MIT`): `libs/langgraph/langgraph/types.py`, `libs/langgraph/langgraph/pregel/_retry.py`
     - `i-am-bee/beeai-framework` (`Apache-2.0`): `typescript/src/internals/helpers/retryable.ts`
     - `langchain-ai/langchain` (`MIT`): `libs/langchain_v1/langchain/agents/middleware/model_retry.py`, `libs/langchain_v1/langchain/agents/middleware/_retry.py`
     - `MaxGfeller/open-harness` (`MIT`): `packages/core/src/middleware/retry.ts`
     - `bytedance/deer-flow` (`MIT`): `backend/packages/harness/deerflow/agents/middlewares/dangling_tool_call_middleware.py`, `backend/packages/harness/deerflow/agents/middlewares/loop_detection_middleware.py`
     - `deepseek-ai/deepseek-harness` (`MIT`): `docs/tool-execution-pipeline.md`
     - `deepset-ai/haystack` (`Apache-2.0`): `haystack/hooks/budget/hooks.py`
     - `MiroMindAI/MiroThinker` (`Apache-2.0`): `apps/miroflow-agent/src/core/orchestrator.py`
     - `stanford-iris-lab/meta-harness` (`MIT`): `template/proposer.py`
   - **Maps to:** `src/providers.ts` & `src/evaluator.ts`.

3. **Crash-Safe Checkpointing, Delta Resume & Replay-Safe Metric Deduplication:**
   - **Pattern:** Stop unconditionally wiping `trialDir` on restart. Persist per-`(eval, trial, arm)` completion via SQLite tracker rows ("resume by construction") or ACK-gated append-only JSONL/patch-journal checkpoints (truncating torn power-cut tail lines on load, compacting patches when delta size exceeds snapshot size, and marking orphaned `running` runs as `status: "interrupted"` on startup), validate saved checkpoints against the current suite manifest before resuming, and track `executed` vs. `replayed` span tallies so resumed runs never double-count tokens or USD cost.
   - **Sources & Verified Paths:**
     - `langchain-ai/langgraph` (`MIT`): `libs/checkpoint-sqlite/langgraph/checkpoint/sqlite/__init__.py`, `libs/checkpoint-sqlite/langgraph/checkpoint/sqlite/_delta.py`
     - `mastra-ai/mastra` (`Apache-2.0` core): `packages/core/src/workflows/run-journal.ts`
     - `bigfish1913/pi-rust` (`MIT`): `crates/rpi-durable/src/storage/jsonl.rs`, `crates/rpi-durable/src/storage/sqlite.rs`, `docs/architecture/native-durable-session.md`
     - `aden-hive/hive` (`Apache-2.0`): `docs/key_concepts/coordination.md`, `core/framework/orchestrator/checkpoint_config.py`
     - `UKGovernmentBEIS/inspect_ai` (`MIT`): `src/inspect_ai/_eval/evalset.py`, `src/inspect_ai/_eval/eval_set_manifest.py`
     - `microsoft/agent-framework` (`MIT`): `python/packages/core/agent_framework/_workflows/_checkpoint.py`
     - `deepset-ai/haystack` (`Apache-2.0`): `haystack/core/pipeline/breakpoint.py`
     - `icons8/hub` (`Apache-2.0`): `core/journal.py`, `core/restart.py`
     - `socai-io/jev-social` (`MIT`): `src/runs.js`
     - `yc-software/qm` (`MIT`): `src/harness/harness-sessions.ts`
     - `pydantic/pydantic-ai` (`MIT`): `pydantic_ai_slim/pydantic_ai/_durable_replay.py`
   - **Maps to:** `src/evaluator.ts`, `src/isolation.ts`, `src/benchmark.ts`.

---

### 2.4 Caching, VCR Record/Replay & Run History / State
*Closes Priority Gap #4 — Target modules: `src/providers.ts`, `src/evaluator.ts`, `src/benchmark.ts`, `src/types/index.ts`, `src/cli.ts`*

1. **Content-Addressed VCR Cassettes, Secret Redaction, Replay-Drift Detection & Offline Rescoring:**
   - **Pattern:** Implement `--record` live-to-replay capture and deterministic offline caching via: (a) deep-sorted canonical JSON request hashing (`canonicalContentHash`) paired with Merkle Git-OID input-closure receipts (`git cat-file --batch-check`) for 0 ms cache hits when skill + case inputs are unchanged; (b) automatic scrubbing of auth headers, query secrets, and env secret values before persisting cassettes; (c) symlink-safe cache path checks + atomic writes; (d) explicit `recordedHash` vs. `recomputedHash` replay-drift surfacing; (e) optional local OpenAI-compat capture proxy for unmodified external CLIs plus scripted offline `faux` streaming providers for deterministic unit testing; and (f) decoupled `--rescore` re-evaluating recorded traces under updated rubrics without re-running agents.
   - **Sources & Verified Paths:**
     - `Kilo-Org/kilocode` (`MIT`): `packages/http-recorder/src/cassette.ts`, `packages/http-recorder/src/matching.ts`, `packages/http-recorder/src/redaction.ts`, `packages/http-recorder/src/recorder.ts`
     - `UKGovernmentBEIS/inspect_ai` (`MIT`): `src/inspect_ai/model/_cache.py`
     - `yylo-dev/yylo` (`MIT`): `yylo-flow-rs/src/receipt.rs`
     - `i-am-bee/beeai-framework` (`Apache-2.0`): `typescript/src/context.ts`, `typescript/src/cache/fileCache.ts`
     - `bigfish1913/pi-rust` (`MIT`): `crates/rpi-ai/src/providers/faux.rs`
     - `microsoft/agent-lightning` (`MIT`): `agentlightning/server/proxy.py`
     - `google/adk-python` (`Apache-2.0`): `src/google/adk/evaluation/request_intercepter_plugin.py`
     - `TIGER-AI-Lab/ClawBench` (`Apache-2.0`): `src/clawbench/eval/rescore.py`, `src/clawbench/eval/reproduce.py`, `src/clawbench/runner/run_support/provenance.py`
     - **⚠️ Clean-Room Design Only (`FSL-1.1-ALv2`):** `vostride/agent-qa` → `vostride/vostride` — conceptual 4-leg cassette (`input`/`sidecar`/`label`/`receipt`) and canonical SHA-256 `recordedHash` vs. `recomputedHash` replay-drift detection (`packages/eval/src/cassette/cassette.ts`, `packages/eval/src/replay/drift.ts`, `packages/eval/src/canonical-json.ts`).
   - **Maps to:** `src/providers.ts`, `src/evaluator.ts`, `src/cli.ts` (`record`, `--rescore`).

2. **Zero-Dependency `node:sqlite` WAL / Verifiable JSONL Run-History Store & Cross-Iteration `diff`:**
   - **Pattern:** Replace ephemeral `.eval-workspaces/` with a zero-dependency persistent store using Node's built-in `node:sqlite` (`DatabaseSync` with `WAL`, context-tiered `busyWaitMs`, `PRAGMA user_version` monotonic writer-compatibility guard preventing older CLIs from clobbering newer schemas, bounded `64 KiB` `tool_uses` side index, and normalized `runs → iters → steps → events` tables) or an append-only verifiable `JsonlRunJournal` (`verifyRun()` returning `ok | inconclusive | failure`) mirrored to git-reviewable Markdown/NDJSON; layer versioned run-snapshot diffing (`improved | regressed | unchanged | changed | added | removed`), content-addressed trial series flake ranking, and recursive denylist scrubbing (`cookie`, `authorization`, `api_key`, `local_path`) + `pinnedModel` validation on publishable rows.
   - **Sources & Verified Paths:**
     - `kitfunso/hippo-memory` (`MIT`): `src/db/sqlite.ts`, `src/db/open.ts`, `src/db/migrate.ts`, `src/base/memory/markdown.ts`
     - `thedotmack/claude-mem` (`Apache-2.0`): `src/services/sqlite/connection.ts`, `src/services/sqlite/tool-uses.ts`
     - `plasma-ai/fractal` (`Apache-2.0`): `fractal/core/schema.sql`
     - `open-multi-agent/open-multi-agent` (`MIT`): `packages/core/src/journal/hash.ts`, `packages/core/src/journal/verify.ts`, `docs/run-journal.md`
     - `garrytan/gstack` (`MIT`): `test/helpers/eval-store.ts`, `scripts/eval-compare.ts`, `scripts/eval-trial-series.ts`, `scripts/eval-flake-rank.ts`
     - `agno-agi/agno` (`Apache-2.0`): `libs/agno/agno/eval/comparison.py`
     - `socai-io/jev-social` (`MIT`): `benchmark/schema.js`, `benchmark/run.js`, `benchmark/summary.js`
     - `Q00/ouroboros` (`MIT`): `src/ouroboros/persistence/event_store.py`
     - **⚠️ Clean-Room Design Only (`Elastic-2.0`):** `mksglu/context-mode` — conceptual `node:sqlite` WAL + partial unique cost-dedup index + `porter unicode61` FTS5 indexing (`src/core/store/schema.ts`, `src/core/store/fts.ts`).
   - **Maps to:** `src/evaluator.ts`, `src/benchmark.ts`, `src/types/index.ts`, `src/cli.ts` (`diff`).

---

### 2.5 Closed-Loop Prompt Optimization & Rejected-Mutation Memory
*Closes Priority Gap #3 — Target modules: `src/tuner.ts`, `src/isolation.ts`, `src/benchmark.ts`*

1. **Non-Destructive Shadow Worktrees, Sidecar Overlays & Hash-Bound Apply Gates:**
   - **Pattern:** Eliminate live in-place `SKILL.md` mutation in `src/tuner.ts`. Stage candidate mutations in either (a) a file-locked temporary git worktree (`git worktree lock --reason`, pinned baseline `m0_tree`, preserved `failed_update_ref` on rollback, zero-checkout `git merge-tree --write-tree` pre-validation) or (b) non-destructive sidecar `SkillOverlay` files (`optimized.toml`) plus versioned `candidates/` & `iterations/iter_NNN/` directories with crash-safe `pending_eval.json`; enforce a single-owner SHA-256 hash-bound `ApplyGate` with protected-path guards and `refinement_history.jsonl` ID-addressed rollback (`refine_<timestamp>`).
   - **Sources & Verified Paths:**
     - `stanford-iris-lab/meta-harness` (`MIT`): `template/meta_harness.py`
     - `razzant/ouroboros` (`MIT`): `supervisor/update_merge.py`, `supervisor/update_candidate.py`
     - `open-jarvis/OpenJarvis` (`Apache-2.0`): `src/openjarvis/skills/overlay.py`
     - `yylo-dev/yylo` (`MIT`): `yylo-flow-rs/src/merge.rs`
     - `razzant/claudexor` (`MIT`): `packages/delivery/src/gate.ts`, `packages/policy/src/policy.ts`
     - `icons8/hub` (`Apache-2.0`): `hosts/worktree.py`
     - `plasma-ai/fractal` (`Apache-2.0`): `fractal/core/worktree.py`
     - `Primordial-Order/Tianshu-harness` (`Apache-2.0`): `src/agent/checkpoint.ts`
     - `PrimeIntellect-ai/prime-agent` (`MIT`): `crates/pa-core/src/refinement/mod.rs`, `crates/pa-core/src/refinement/planner.rs`, `crates/pa-core/src/refinement/executor.rs`
   - **Maps to:** `src/tuner.ts` & `src/isolation.ts`.

2. **Rejected-Mutation Tombstones, Repeat-Failure Fingerprinting & Error Taxonomy Filtering:**
   - **Pattern:** Prevent hill-climbing cycles by persisting normalized SHA-256 `rejected_values` tombstones (NFC → lowercase → collapse whitespace while keeping punctuation) for O(1) duplicate-proposal blocking, normalizing volatile numbers/hex hashes into canonical `failureHash`/`frictionHash` signatures + error→fix pairs (`FixPair`) with loss-aversion weighting (`2.0x` negative valence), and classifying failures with a 3-branch, 20-category error taxonomy (*Reasoning* vs. *System Execution* vs. *Planning*) so the tuner **never mutates `SKILL.md` in response to transient API/environment faults**.
   - **Sources & Verified Paths:**
     - `kitfunso/hippo-memory` (`MIT`): `src/base/records/rejection-digest.ts`, `src/store/sqlite/review/rejection.ts`, `src/base/records/failure-repeats.ts`, `src/base/memory/strength.ts`, `src/domain/learn/invalidation.ts`
     - `razzant/ouroboros` (`MIT`): `ouroboros/evolution_fingerprint.py`
     - `vshulcz/deja-vu` (`MIT`): `internal/index/friction.go`, `internal/index/fixpair.go`, `internal/index/commandfails.go`
     - `patronus-ai/trail-benchmark` (`MIT`): `benchmarking/run_eval.py`, `benchmarking/calculate_scores.py`
     - `Q00/ouroboros` (`MIT`): `src/ouroboros/evolution/loop.py`
   - **Maps to:** `src/tuner.ts` (`runTuningLoop`, `buildFailureDigest`).

3. **Reflective / Beam / Contrastive / Sealed-Holdout Evolution Loops & Tolerant Patching:**
   - **Pattern:** Upgrade greedy 1-edit hill-climbing to: (a) **trace-accessible beam/GEPA/Training-Free GRPO evolution** (mining contrastive advantages from *partially correct* rollout groups `0 < avg_score < 1`, hierarchical batch root-cause synthesis `HRPO`, `Observe -> Evolve -> Gate` pre-execution mutation screening, and Best-of-N tournaments); (b) **sealed-but-logged holdout splits** computing `retention_rate = test_lift / train_lift` to detect overfitting knees, paired with a `K=1` cheap screen → `K=3` confirmation funnel, Gate-b activation-ledger proof that the mutated skill actually fired before crediting lift, and explicit dev-budget stopping (`/artifacts/cost_budget.json`); and (c) **cascading tolerant `SEARCH/REPLACE` patching** (exact → whitespace-normalized → relative-indentation → ellipsis split) so LLM formatting drift never aborts valid `SKILL.md` edits.
   - **Sources & Verified Paths:**
     - `EverMind-AI/Raven` (`Apache-2.0`): `docs/specs/self-evolution-loop-sop.md`, `evolver/activation/audit.py`
     - `microsoft/agent-lightning` (`MIT`): `agentlightning/algorithm/apo/apo.py` (branch `v0.x`), `skills/agent-opt/SKILL.md`
     - `TencentCloudADP/youtu-agent` (`MIT`): `utu/practice/training_free_grpo.py`, `utu/practice/experience_updater.py`
     - `google/adk-python` (`Apache-2.0`): `src/google/adk/optimization/gepa_root_agent_prompt_optimizer.py`
     - `open-jarvis/OpenJarvis` (`Apache-2.0`): `src/openjarvis/learning/optimize/llm_optimizer.py`, `src/openjarvis/learning/optimize/optimizer.py`, `src/openjarvis/learning/optimize/store.py`
     - `comet-ml/opik` (`Apache-2.0`): `sdks/opik_optimizer/src/opik_optimizer/algorithms/hierarchical_reflective_optimizer/rootcause_ops.py`
     - `aiming-lab/AutoResearchClaw` (`MIT`): `researchclaw/evolution_aevolve.py`, `researchclaw/pipeline/tournament.py`
     - `anthropics/skills` (`Apache-2.0` `skill-creator/`): `skills/skill-creator/scripts/run_loop.py`, `skills/skill-creator/scripts/improve_description.py`
     - `Aider-AI/aider` (`Apache-2.0`): `aider/coders/editblock_coder.py`, `aider/coders/search_replace.py`
   - **Maps to:** `src/tuner.ts` & `src/benchmark.ts`.

---

### 2.6 Evaluation Rigor, Grading, Statistics, Cost & Observability (OTEL)
*Closes Priority Gap #5 — Target modules: `src/grader-deterministic.ts`, `src/grader-rubric.ts`, `src/blind-compare.ts`, `src/benchmark.ts`, `src/types/index.ts`, `src/schema-check.ts`, `src/cli.ts`*

1. **Self-Healing Structured Outputs, Fence Stripping & Judge Hardening:**
   - **Pattern:** Guarantee reliable JSON outputs from Layer B judges and the tuner via: (a) a 3-layer provider JSON Schema compatibility engine (`Prevention` dialect keyword stripping + `additionalProperties: false` strict rewriting, `Recovery` HTTP 400 error parsing + retry, `Memory` learned provider quirks); (b) `ProviderStrategy` → `ToolStrategy` fallback + markdown code-fence stripping (`StructuredOutputHook`) with bounded (`MAX_ATTEMPTS = 3`) validation-error self-correction; (c) per-call cryptographic nonce fencing (`secrets.token_hex(16)`) around untrusted agent transcripts so evaluated skills cannot prompt-inject judges; (d) overlapping sliding-window rubric grading for long trajectories + premature-termination short-circuiting (`0.0` on `MAX_STEPS`/`TOO_MANY_ERRORS` without burning judge tokens); and (e) planted-defect rubric regression fixtures (`fail-rubric-*`) testing Layer B judge recall in CI.
   - **Sources & Verified Paths:**
     - `1jehuang/jcode` (`MIT`): `crates/jcode-schema-dialect/src/lib.rs`
     - `bigfish1913/pi-rust` (`MIT`): `crates/rpi-ai/src/strict_schema.rs`
     - `langchain-ai/langchain` (`MIT`): `libs/langchain_v1/langchain/agents/structured_output.py`
     - `deepset-ai/haystack` (`Apache-2.0`): `haystack/hooks/structured_output/hooks.py`
     - `letta-ai/letta-evals` (`Apache-2.0`): `letta_evals/graders/rubric.py`, `letta_evals/extractors/builtin.py`
     - `agno-agi/agno` (`Apache-2.0`): `libs/agno/agno/scorer/_fence.py`, `libs/agno/agno/scorer/judge.py`
     - `meituan-longcat/vitabench` (`MIT`): `src/vita/evaluator/evaluator_traj.py`, `src/vita/evaluator/evaluator.py`
     - `harbor-framework/terminal-bench` (`Apache-2.0`): `scripts/rubric-regression/generate.py`
   - **Maps to:** `src/grader-rubric.ts`, `src/blind-compare.ts`, `src/providers.ts`, `src/schema-check.ts`.

2. **Tool-Trajectory & Argument Matchers, Freshness Audits & Mechanical-Only Approval Authority:**
   - **Pattern:** Upgrade flat `tool_called` assertions to full execution-matched trajectory & parameter validation (`EXACT` / `IN_ORDER` / `ANY_ORDER`, `forceAtStep`, `onlyBefore`, `onlyAfter`, `minInvocations`, `maxInvocations`, `onlySuccessInvocations`, matching clean non-errored executions so recovered retries still pass); add freshness-aware claim-to-evidence auditing (failing closed if source/test files mutated after the last verification event); and enforce **mechanical-only approval authority** (deterministic checks are the sole grant of approval; LLM judges/consensus can only withhold).
   - **Sources & Verified Paths:**
     - `agno-agi/agno` (`Apache-2.0`): `libs/agno/agno/eval/reliability.py`, `libs/agno/agno/tools/_mocks.py`
     - `google/adk-python` (`Apache-2.0`): `src/google/adk/evaluation/trajectory_evaluator.py`, `src/google/adk/evaluation/_tool_parameter_match_evaluator.py`
     - `i-am-bee/beeai-framework` (`Apache-2.0`): `typescript/src/agents/requirement/requirements/conditional.ts`
     - `pydantic/pydantic-ai` (`MIT`): `pydantic_evals/pydantic_evals/evaluators/agentic.py`, `pydantic_evals/pydantic_evals/otel/span_tree.py`
     - `Primordial-Order/Tianshu-harness` (`Apache-2.0`): `src/agent/claim-audit.ts`
     - `Q00/ouroboros` (`MIT`): `src/ouroboros/evaluation/pipeline.py`, `src/ouroboros/evaluation/trigger.py`
   - **Maps to:** `src/grader-deterministic.ts` & `src/grader-rubric.ts`.

3. **Unbiased `pass@k`/`pass^k`, Multi-Judge Calibration, Infra-Failure Separation & Interactive Static HTML Viewers:**
   - **Pattern:** Add unbiased `pass@k` (Chen 2021), draw-without-replacement `pass^k`, and `average@n` reducers; calibrate LLM judges via Krippendorff's α, Rogan-Gladen TPR/TNR bias-corrected 95% bootstrap CIs with strict `examples` vs. `validation` split isolation, CJE oracle-vs-fast judge diagnostics, 3-panel calibration with strict error taxonomy (`refusal`/`truncation`/`parse`/`schema`/`transport` never counted as verdicts), and sealed cross-family finding deduplication; classify environment/OOM/DNS faults with a two-tier advisory infra-failure scanner preserving a **fixed scoring denominator** and distinct CI exit codes (`0` pass, `1` eval fail, `2` runner/timeout error); version eval suites with two-axis `N-X` (`comparability-interface`) semantics; and upgrade static `report.html` to a zero-dep interactive HTML/SVG trace & funnel viewer.
   - **Sources & Verified Paths:**
     - `UKGovernmentBEIS/inspect_ai` (`MIT`): `src/inspect_ai/scorer/_reducer/reducer.py`, `src/inspect_ai/scorer/_metrics/krippendorff.py`
     - `RyanAlberts/pmstack` (`MIT`, zero-dep Node `20+`): `docs/studio/lib/metrics.mjs`, `docs/studio/lib/judge.mjs`, `docs/studio/lib/labels.mjs`, `docs/studio/lib/funnel-svg.mjs`, `bin/pmstack.mjs`
     - `UKGovernmentBEIS/inspect_evals` (`MIT`): `tools/judge_calibration_diagnostics.py`, `TASK_VERSIONING.md`, `adr/0002-versioning-metadata.md`
     - `garrytan/gstack` (`MIT`): `scripts/judge-calibration.ts`, `scripts/eval-flake-rank.ts`
     - `SWE-bench/SWE-bench` (`MIT`): `swebench/harness/infra_failure.py`
     - `open-multi-agent/open-multi-agent` (`MIT`): `packages/core/src/eval/gate.ts`
     - `intentic/intentic` (`MIT`): `_sandbox/gate/src/cli.ts`
     - `razzant/claudexor` (`MIT`): `packages/review/src/reviewEngine.ts`, `packages/review/src/findings.ts`
     - `meituan-longcat/vitabench` (`MIT`): `src/vita/metrics/agent_metrics.py`
     - `anthropics/skills` (`Apache-2.0` `skill-creator/`): `skills/skill-creator/eval-viewer/viewer.html`
   - **Maps to:** `src/benchmark.ts`, `src/grader-rubric.ts`, `src/blind-compare.ts`, `src/maturity.ts`, `src/cli.ts`.

4. **Layered Offline USD Pricing, Honest Tri-State Cost Evidence & Zero-Dep OTEL `gen_ai.*` Spans:**
   - **Pattern:** Account for execution + judge tokens (including cache-read, cache-creation, and `>200k` tiers) using a layered pricing resolver (`USER_OVERRIDE > BUILT_IN > METADATA`) with date/version-suffix stripping (`-YYYY-MM-DD`, `-YYYYMMDD`, `:N`), **honest tri-state `CostEvidence`** (`unknown` | `estimated` | `measured`, emitting `null` instead of fabricating `$0.00`), and chronological Execution Receipts with explicit `"Not recorded"` disclosures. Emit OpenTelemetry `gen_ai.*` v1.41 spans via a zero-dep Node `diagnostics_channel` bridge or no-op-by-default `OTEL_TRACES_EXPORTER` (`otlp` | `console` | `none`, off when unset so CLI exits never stall) with automatic credential/content attribute scrubbing and optional SQLite span persistence.
   - **Sources & Verified Paths:**
     - `comet-ml/opik` (`Apache-2.0`): `apps/opik-backend/src/main/java/com/comet/opik/domain/cost/ModelPriceResolver.java`, `apps/opik-backend/src/main/java/com/comet/opik/domain/cost/CostService.java`, `apps/opik-backend/src/main/resources/model_prices_overrides.json`
     - `razzant/claudexor` (`MIT`): `packages/budget/src/cost-evidence.ts`
     - `letta-ai/letta-evals` (`Apache-2.0`): `letta_evals/pricing.py`, `letta_evals/metrics.py`
     - `Aider-AI/aider` (`Apache-2.0`): `aider/resources/model-metadata.json`
     - `codewhale-hq/Codewhale` (`MIT`): `docs/RECEIPTS.md`, `docs/SKILL_EVALUATION.md`
     - `plasma-ai/fractal` (`Apache-2.0`): `fractal/core/cost.py`, `fractal/core/pricing.py`
     - `mastra-ai/mastra` (`Apache-2.0` core): `observability/otel-exporter/src/gen-ai-semantics.ts`
     - `aiming-lab/AutoHarness` (`MIT`): `autoharness/observability/tracing.py`, `autoharness/session/cost.py`
     - `vercel/ai` (`Apache-2.0`): `packages/ai/src/telemetry/tracing-channel-publisher.ts`, `packages/ai/src/telemetry/redact-telemetry-credentials.ts`
     - `strands-agents/harness-sdk` (`Apache-2.0`): `harness-ts/src/telemetry.ts`
     - `google/adk-python` (`Apache-2.0`): `src/google/adk/telemetry/sqlite_span_exporter.py`, `src/google/adk/telemetry/_stable_semconv.py`
     - `open-multi-agent/open-multi-agent` (`MIT`): `packages/otel/src/mapping.ts`
     - `MiroMindAI/MiroThinker` (`Apache-2.0`): `apps/miroflow-agent/src/logging/summary_time_cost.py`
   - **Maps to:** `src/benchmark.ts`, `src/types/index.ts`, `src/providers.ts`, `src/cli.ts`.

---

### 2.7 Multi-CLI Adapters, Protocol Conformance & Security Scanning
*Closes Priority Gaps #2, #5 & #6 — Target modules: `src/providers.ts`, `src/isolation.ts`, `src/maturity.ts`, `src/grader-deterministic.ts`, `src/schema-check.ts`, new `src/mcp.ts`*

1. **Unified Multi-CLI Adapters, Stream Normalization, Early-Exit Triggers & Pure Harness Translation:**
   - **Pattern:** Unify Claude Code, Codex, Gemini CLI, OpenCode, and `openai-compat` behind an orthogonal capability-slot `Backend` contract (`AgentEvent` / ACP `session/update` normalizer, non-generative CLI/auth readiness probes, executable adapter `DRIFT` conformance suite, `_ROUTING_KEYS` env hygiene preventing `ANTHROPIC_BASE_URL` bleed, bounded stderr/NDJSON line caps + `STDOUT_DRAIN_MS` flush, and PTY-free `claude -p --output-format stream-json` with `can_use_tool` interception and streaming early-exit trigger termination on the first skill-invocation event); decouple multi-harness skill staging into a pure in-memory `Canon → Target-Harness` translator + isolated `DiskSink` supporting 9 coding harnesses beyond hardcoded `.agents`/`.codex`/`.claude`.
   - **Sources & Verified Paths:**
     - `thefalconry/talon` (`Apache-2.0`): `src/core/agent-runtime/capabilities.ts`, `src/backend/runtime/turn/stream-state.ts`, `docs/backends.md`
     - `vercel/ai` (`Apache-2.0`): `packages/harness-claude-code/src/claude-code-process.ts`, `packages/harness-claude-code/src/claude-code-skills.ts`, `packages/harness-codex/src/codex-skills.ts`
     - `intentic/intentic` (`MIT`): `_sandbox/acp-events/src/events.ts`, `_sandbox/acp-events/src/usage.ts`
     - `vshulcz/deja-vu` (`MIT`): `internal/sources/claude_decode.go`, `internal/sources/codex.go`, `internal/sources/gemini.go`, `internal/sources/opencode.go`
     - `icons8/hub` (`Apache-2.0`): `hosts/streamjson.py`
     - `anthropics/skills` (`Apache-2.0` `skill-creator/`): `skills/skill-creator/scripts/run_eval.py`
     - `ai-driven-dev/framework` (`MIT`): `cli/src/contexts/translate/domain/engine.ts`, `cli/src/contexts/translate/domain/canon-format.ts`
     - `plasma-ai/fractal` (`Apache-2.0`): `fractal/core/agent.py`, `fractal/impl/claude.py`
     - `razzant/claudexor` (`MIT`): `packages/core/src/adapter.ts`
     - `omnigent-ai/omnigent` (`Apache-2.0`): `docs/harness-bench-design.md`, `omnigent/harnesses/codex_egress.py`
     - **⚠️ Clean-Room Design Only (`Elastic-2.0`):** `mksglu/context-mode` — conceptual frozen declarative `ADAPTERS` table (`src/adapters/table.ts`).
   - **Maps to:** `src/providers.ts` & `src/isolation.ts`.

2. **SEP-2640 Skill Conformance, MCP Test Harnesses & Static Security / Secret / AST Certification Gates:**
   - **Pattern:** Harden `L0`–`L5` certification (`src/maturity.ts`) and Layer A grading (`src/grader-deterministic.ts`) with: (a) SEP-2640 structured `(code, severity)` conformance checks catching "lying listings", stale/undeclared manifest files, resource-graph missing/escaping/orphan links, NFKC name rules, and `512` files / `16 MiB` limits, backed by adversarial skill fixtures and a config-driven composable mock MCP test server + detached MCP job manager; (b) static `SKILL.md` supply-chain & AST scanners (`SkillScan`) detecting hidden Unicode/steganographic chars, bundled binaries, download-and-execute one-liners, prompt-override phrases, Python dynamic/shell exec & sensitive-path→network exfiltration, MCP `tool_poisoning`/`typosquatting`/`rug_pull`, and project-repo trust gating (`trusted_repos.json`); (c) upgrade `no_leak` beyond 8 regexes using Shannon-entropy (`>= 4.5` bits) + path false-positive suppression, checksum-validated PII/ID detectors, compound shell-expansion secret-read guards (`$(...)`, `git show`, `eval`), and blast-radius shell risk classification; and (d) SHA-256 hash-chained tamper-evident certification logs.
   - **Sources & Verified Paths:**
     - `modelcontextprotocol/inspector` (`MIT`/`Apache-2.0`): `core/extension/skills/conformance.ts`, `core/extension/skills/skillFile.ts`, `core/extension/skills/verification.ts`, `test-servers/src/skills.ts`, `test-servers/src/composable-test-server.ts`
     - `bytedance/deer-flow` (`MIT`): `backend/packages/harness/deerflow/skills/review/resource_graph.py`, `backend/packages/harness/deerflow/skills/skillscan/orchestrator.py`
     - `microsoft/agent-governance-toolkit` (`MIT`): `agent-governance-typescript/src/mcp.ts`, `agent-governance-typescript/src/audit.ts`, `agent-governance-codex-cli/hooks/pre-tool-use.mjs`
     - `wshobson/agents` (`MIT`): `tools/check_plugin_safety.py`, `evals/static-score-snapshot.json`, `scorecards/result.schema.json`
     - `open-gsd/gsd-core` (`MIT`): `hooks/gsd-secret-read-guard.js`, `hooks/gsd-read-injection-scanner.js`
     - `1jehuang/jcode` (`MIT`): `crates/jcode-command-risk/src/lib.rs`, `docs/HARNESS_TOOL_POLICY.md`
     - `vshulcz/deja-vu` (`MIT`): `internal/redact/redact.go`, `internal/redact/entropy.go`, `internal/redact/scan.go`
     - `intentic/intentic` (`MIT`): `_sandbox/privacy-detect/src/detect.ts`, `_sandbox/privacy-detect/src/checksums.ts`
     - `thefalconry/talon` (`Apache-2.0`): `src/core/secrets/redact.ts`
     - `aden-hive/hive` (`Apache-2.0`): `core/framework/skills/trust.py`, `core/framework/skills/tool_gating.py`
     - `agno-agi/agno` (`Apache-2.0`): `libs/agno/agno/skills/validator.py`
     - `Q00/ouroboros` (`MIT`): `src/ouroboros/mcp/job_manager.py`
     - `UKGovernmentBEIS/inspect_ai` (`MIT`): `src/inspect_ai/log/_tamper_evident/`
     - **⚠️ Clean-Room Design Only (`FSL-1.1-ALv2`):** `vostride/agent-qa` → `vostride/vostride` — conceptual declarative `conformance-baseline.yaml` (`packages/mcp/conformance-baseline.yaml`).
   - **Maps to:** `src/maturity.ts`, `src/grader-deterministic.ts`, `src/schema-check.ts`, `src/blind-compare.ts`, and new `src/mcp.ts`.

---

## 3. Recommended Next 5 Deep Dives

Ranked **#1–#5** by engineering leverage across Priority Gaps #1–#6, TypeScript/Node `>=20` transferability, and permissive license cleanliness (`MIT` / `Apache-2.0` core — zero clean-room legal friction):

### 1. Mastra (`mastra-ai/mastra`) — *Apache-2.0 core (outside `ee/`), TypeScript*
- **Why #1:** Single highest-leverage TypeScript reference in the entire 198-repo catalog, simultaneously unlocking **four Priority Gaps (#1, #2, #3, #5)** in idiomatic TypeScript that maps almost 1:1 onto our zero-dep Node `>=20` modules.
- **Unlocks (`src/*.ts`):** Native zero-container macOS Seatbelt + Linux Bubblewrap sandboxing (`src/isolation.ts`), stateless 3-tier progressive `SKILL.md` + `references/`/`scripts/`/`assets/` tools (`src/providers.ts`), OpenTelemetry `gen_ai.*` v1.41 span & cache/reasoning token mapping (`src/benchmark.ts`, `src/types/index.ts`), and incremental patch-journal checkpointing (`src/evaluator.ts`).
- **Files to Inspect First:** `packages/core/src/workspace/sandbox/native-sandbox/seatbelt.ts`, `packages/core/src/workspace/sandbox/native-sandbox/bubblewrap.ts`, `packages/core/src/workspace/skills/tools.ts`, `observability/otel-exporter/src/gen-ai-semantics.ts`, `packages/core/src/workflows/run-journal.ts`.

### 2. OpenClaw (`openclaw/openclaw`) — *MIT, TypeScript*
- **Why #2:** Solves the hardest unresolved security problem in **Priority Gap #1** — keeping real provider API keys completely out of sandboxed child environments — in clean, streaming TypeScript easily portable onto Node's built-in `node:http`/`node:tls`/`node:stream` with zero external packages.
- **Unlocks (`src/*.ts`):** Sentinel-substituting HTTPS egress credential-broker proxy (`sealSecretSentinel`, `allowedHosts` enforcement, `createRedactingStreamWriter`) and pre-flight mount/seccomp security validation in `src/isolation.ts`, `src/providers.ts`, and `src/grader-deterministic.ts`.
- **Files to Inspect First:** `src/secrets/job-egress.ts`, `src/secrets/model-egress.ts`, `src/secrets/egress-proxy/stream-substitution.ts`, `src/secrets/egress-proxy/proxy-server.ts`, `src/agents/sandbox/validate-sandbox-security.ts`.

### 3. inspect_ai (`UKGovernmentBEIS/inspect_ai`) — *MIT, Python*
- **Why #3:** The cleanest, battle-tested evaluation-engine architecture in the catalog, closing **Priority Gaps #1, #3, #4, and #5** with mathematically rigorous implementations that port cleanly to both our TypeScript core and pure-stdlib Python `scripts/` mirror.
- **Unlocks (`src/*.ts`):** Unbiased `pass@k` & `pass^k` reducers and Krippendorff's α multi-judge agreement (`src/benchmark.ts`), pluggable `SandboxEnvironment` interface + portable conformance self-check suite (`src/isolation.ts`), resumable `eval_set` + atomic symlink-safe response cache (`src/evaluator.ts`, `src/providers.ts`), and tamper-evident certification logs (`src/maturity.ts`).
- **Files to Inspect First:** `src/inspect_ai/scorer/_reducer/reducer.py`, `src/inspect_ai/scorer/_metrics/krippendorff.py`, `src/inspect_ai/util/_sandbox/environment.py`, `src/inspect_ai/util/_sandbox/self_check.py`, `src/inspect_ai/_eval/evalset.py`, `src/inspect_ai/model/_cache.py`, `src/inspect_ai/log/_tamper_evident/`.

### 4. Meta-Harness (`stanford-iris-lab/meta-harness`) — *MIT, Zero-Dep Stdlib Python*
- **Why #4:** Directly replaces our greedy in-place 1-edit `SKILL.md` tuner (**Priority Gap #3**) with a minimal, zero-dependency, trace-accessible shadow evolution architecture that preserves full historical traces, rejected candidates, and crash-recovery state.
- **Unlocks (`src/*.ts`):** Isolated `candidates/` versioning, full-trace `iterations/iter_NNN/` (`traces.jsonl`) proposer feedback, `frontier_val.json` frontier tracking, crash-safe `pending_eval.json` (`src/tuner.ts`), and async CLI proposer execution with full child process-group timeout cleanup replacing `spawnSync` (`src/providers.ts`). *(Pair with `kitfunso/hippo-memory`'s `src/base/records/rejection-digest.ts` for SHA-256 rejected-mutation tombstones.)*
- **Files to Inspect First:** `template/meta_harness.py`, `template/proposer.py`.

### 5. pmstack (`RyanAlberts/pmstack`) — *MIT, Zero-Dep Node `20+` ESM*
- **Why #5:** Shares `agent-skills-eval`'s **exact zero-dependency Node `20+` ESM constraint**, giving immediate copy-level design clarity for **Priority Gap #5** across judge calibration statistics, bias-corrected confidence intervals, and interactive static HTML reporting without introducing any build/runtime dependency.
- **Unlocks (`src/*.ts`):** Rogan-Gladen TPR/TNR bias-corrected true failure-rate estimation with 95% bootstrap CIs (`src/benchmark.ts`), critique-first binary judging with strict `examples`/`validation` split isolation (`src/grader-rubric.ts`, `src/blind-compare.ts`), and a zero-dependency interactive HTML/SVG trace-review & funnel viewer replacing our minimal static `report.html` (`src/benchmark.ts`).
- **Files to Inspect First:** `docs/studio/lib/metrics.mjs`, `docs/studio/lib/judge.mjs`, `docs/studio/lib/labels.mjs`, `docs/studio/lib/funnel-svg.mjs`, `bin/pmstack.mjs`.

---

## 4. Full Triage Appendix (All 198 Projects)

Complete canonical triage across all **198** live projects in `RyanAlberts/best-of-Agent-Harnesses` (`50e8fcd02e9902a95e226ccd979971105f4924c0`), preserving exact catalog order across all 12 categories (`12 ADOPT`, `83 ABSORB`, `103 REJECT`). Every `Project` cell includes its unique `github_id` to prevent name collisions (e.g., `wshobson/agents` vs. `cloudflare/agents`, `Q00/ouroboros` vs. `razzant/ouroboros`).

| Project | Category | Verdict | 1-line Rationale |
|---|---|---|---|
| Headroom (`headroomlabs-ai/headroom`) | `progressive-disclosure` | `ABSORB` | Absorb content-routed log/JSON compaction + reversible CCR markers into `src/grader-rubric.ts` & `src/blind-compare.ts` to replace blind 16k/8k-char truncation. |
| context-mode (`mksglu/context-mode`) | `progressive-disclosure` | `ABSORB` | Elastic-2.0 blocks ADOPT/copying; clean-room absorb declarative multi-CLI adapter table, zero-dep `node:sqlite` WAL+FTS5 store, and env/shell-lexing sandbox hardening. |
| awesome-cursorrules (`PatrickJS/awesome-cursorrules`) | `progressive-disclosure` | `REJECT` | Static CC0-1.0 collection of Cursor `.mdc` rule files with no runtime or mechanism beyond our existing `SKILL.md` discovery. |
| agents.md (`agentsmd/agents.md`) | `progressive-disclosure` | `REJECT` | Prose format spec + Next.js docs site with no executable parser or algorithm; redundant with our `SKILL.md` staging. |
| MCP-Zero (`xfey/MCP-Zero`) | `progressive-disclosure` | `ABSORB` | Absorb active `<tool_assistant>` 2-stage hierarchical skill/resource discovery and position-controlled distractor-pool routing evals into `src/providers.ts` & `src/evaluator.ts`. |
| ToolGen (`Reason-Wang/ToolGen`) | `progressive-disclosure` | `REJECT` | Unlicensed academic LLM weight-training pipeline (tool-token fine-tuning); incompatible with evaluating off-the-shelf models/CLIs. |
| ToolRAG (`antl3x/ToolRAG`) | `progressive-disclosure` | `REJECT` | Abandoned `0.0.2-beta.2` prototype with zero tests and 9 heavy native/cloud runtime deps for basic flat embedding search; superseded by `MCP-Zero`. |
| DeepSeek Harness (`deepseek-ai/deepseek-harness`) | `coding-agent-products` | `ABSORB` | Monotonic pre-execute guard waterfall, around-dispatch timeout/retry wrapper, and credential-reference indirection (MIT, TS). |
| opencode (`anomalyco/opencode`) | `coding-agent-products` | `ADOPT` | MIT-licensed provider-agnostic CLI (`opencode run --format json`) directly closing our missing native OpenCode adapter gap in `src/providers.ts`. |
| Codex (`openai/codex`) | `coding-agent-products` | `ABSORB` | CLI already adopted; absorb Apache-2.0 Seatbelt `.sbpl`, Linux `bwrap`/seccomp, violation parsing, and credential-substituting egress proxy for `src/isolation.ts`. |
| pi (`earendil-works/pi`) | `coding-agent-products` | `ABSORB` | MIT TypeScript `agentskills.io` progressive skill loader (`skills.ts`) and Dockerized `(case, variant, repetition)` paired lift eval planner. |
| Gemini CLI (`google-gemini/gemini-cli`) | `coding-agent-products` | `ADOPT` | Apache-2.0 first-party CLI (`--output-format stream-json`, native `activate_skill` progressive disclosure, `-s` sandbox, OTEL) closing Priority Gap #2. |
| OpenHands (`OpenHands/OpenHands`) | `coding-agent-products` | `REJECT` | Heavyweight multi-backend Agent Canvas suite with enterprise multi-license boundaries; Docker isolation and skills loading are cleaner in leaner peers. |
| Cline (`cline/cline`) | `coding-agent-products` | `REJECT` | IDE/desktop human-in-the-loop product with host-only execution (no built-in OS sandbox) and partially disabled Layer 2 smoke evals. |
| Open Interpreter (`openinterpreter/openinterpreter`) | `coding-agent-products` | `REJECT` | Downstream `openai/codex` fork (`codex-rs/`) adding prompt presets; sandboxing and CLI loop are redundant with upstream Codex (#3). |
| goose (`aaif-goose/goose`) | `coding-agent-products` | `REJECT` | Rust MCP/ACP agent with host-only `permission.yaml` (no OS/container sandbox) and no programmable tool hooks; superseded by Gemini CLI / OpenCode. |
| oh-my-pi (`can1357/oh-my-pi`) | `coding-agent-products` | `ABSORB` | MIT local forward-proxy auth gateway (keeping API keys out of child env) and `TurnRecovery` transient 429/5xx retry/backoff state machine. |
| Codewhale (`codewhale-hq/Codewhale`) | `coding-agent-products` | `ABSORB` | MIT runtime Seatbelt/`bwrap` capability probe, chronological execution Receipts with `"Not recorded"` disclosures, and strict cache-hit/USD skill-eval design. |
| qwen-code (`QwenLM/qwen-code`) | `coding-agent-products` | `ABSORB` | CLI is a redundant Gemini CLI fork, but `packages/network-policy` is a zero-dep Apache-2.0 Node DNS-pinned SSRF/egress validator (`BlockList`). |
| crush (`charmbracelet/crush`) | `coding-agent-products` | `REJECT` | Incompatible non-OSI `FSL-1.1-MIT` license, host-only execution without OS sandboxing, and no unique pattern over MIT/Apache-2.0 peers. |
| vibe-kanban (`BloopAI/vibe-kanban`) | `coding-agent-products` | `REJECT` | Officially sunsetting UI Kanban wrapper around external CLIs with Git worktrees only and no security sandbox or eval primitives. |
| Symphony (`openai/symphony`) | `coding-agent-products` | `ABSORB` | Apache-2.0 RFC-2119 `SPEC.md` for global/per-state concurrency pools, capped exponential backoff dedup, workspace lifecycle hooks, and 64-bit-hashed key sanitization. |
| Grok Build (`xai-org/grok-build`) | `coding-agent-products` | `REJECT` | xAI-authenticated monorepo snapshot whose opt-in Landlock/Seatbelt sandbox and egress proxy duplicate more active, provider-agnostic peers (`openai/codex`). |
| Kilo Code (`Kilo-Org/kilocode`) | `coding-agent-products` | `ABSORB` | MIT TS monorepo with Bubblewrap/Seatbelt + TLS SNI egress relay (`kilo-sandbox`), canonical secret-redacting VCR (`http-recorder`), and token compaction. |
| Roo Code (`RooCodeInc/Roo-Code`) | `coding-agent-products` | `REJECT` | Archived VS Code extension (host-only, no lifecycle hooks) superseded by active MIT successor `Kilo-Org/kilocode`. |
| jcode (`1jehuang/jcode`) | `coding-agent-products` | `ABSORB` | MIT Rust harness with 3-layer provider JSON Schema dialect recovery (`jcode-schema-dialect`), blast-radius shell risk gate, and immutable tool ceilings. |
| Prime Agent (`PrimeIntellect-ai/prime-agent`) | `coding-agent-products` | `ABSORB` | MIT Continual Harness with turn-boundary structured skill/prompt refinement proposals, `refinement_history.jsonl`, ID rollback, and evidence-slice rules. |
| Orchestrator (`OrchestratorInc/agent-orchestrator`) | `coding-agent-products` | `REJECT` | Go + Electron/mobile PR-fleet supervisor focused on PR review/CI routing; Go-coupled bindings duplicate lighter TS/ACP patterns. |
| eigent (`eigent-ai/eigent`) | `coding-agent-products` | `REJECT` | Bloated Electron/CAMEL-AI desktop multi-agent workforce GUI suite unrelated to skill evaluation or zero-dep harnesses. |
| cc-haha (`NanmiCoder/cc-haha`) | `coding-agent-products` | `REJECT` | Bloated desktop workspace suite with chat-app bridges under non-OSI `cc-haha Community Source License 1.1` incompatible with Apache-2.0. |
| Empryo (`proxysoul/Empryo`) | `coding-agent-products` | `REJECT` | Source-available (`Empryo License 1.0` / `BUSL-1.1`) AST/LSP coding agent incompatible with Apache-2.0 and outside eval/sandboxing scope. |
| Tianshu Harness (`Primordial-Order/Tianshu-harness`) | `coding-agent-products` | `ABSORB` | Apache-2.0 TS runtime with 2-tier progressive `SKILL.md` loader, freshness-gated claim-to-evidence auditor, and concurrency-safe git checkpoints. |
| AgentBox (`madarco/agentbox`) | `coding-agent-products` | `ADOPT` | MIT optional external CLI sandbox runner adding Docker/cloud-VM isolation, checkpoints, and HMAC split-proxy credential isolation with zero core deps. |
| claw-code-agent (`HarnessLab/claw-code-agent`) | `coding-agent-products` | `REJECT` | Unlicensed repo contradicting its zero-dep claim (`fastapi`/`uvicorn`/`pydantic`) with host-only permission flags and no unique patterns. |
| Proliferate (`proliferate-ai/proliferate`) | `coding-agent-products` | `REJECT` | Returns HTTP 404 live on GitHub (unverifiable); catalog also recorded an AGPL-3.0 multi-service IDE control plane. |
| rpi (`bigfish1913/pi-rust`) | `coding-agent-products` | `ABSORB` | MIT runtime with `strict_schema` sanitizer, ACK-gated JSONL/SQLite delta-resumable `ProgressState<F>`, and deterministic `faux` streaming provider. |
| Orbi (`orbi-build/orbi`) | `coding-agent-products` | `REJECT` | AGPL-3.0 `systemd`/`launchd` runner automating GitHub-issue-to-PR releases on Pi; incompatible license and outside eval scope. |
| intentic (`intentic/intentic`) | `coding-agent-products` | `ABSORB` | MIT TS workspace with pure ACP/vendor-dialect event & cost normalizer (`acp-events`), checksum-validated PII gate (`privacy-detect`), and CI exit contract. |
| YYLO (`yylo-dev/yylo`) | `coding-agent-products` | `ABSORB` | MIT zero-dep Rust CLI with Merkle Git-OID validation receipts (`receipt.rs`), zero-checkout `git merge-tree` verification, and case-aware path safeguards. |
| superpowers (`obra/superpowers`) | `coding-harness-configs` | `REJECT` | Markdown skill pack whose bash `claude -p` + `grep` smoke tests are strictly weaker than our existing grading engine. |
| Anthropic Skills (`anthropics/skills`) | `coding-harness-configs` | `ABSORB` | Apache-2.0 `skills/skill-creator/` offers streaming early-exit trigger evals, stratified holdout description tuning, and a zero-dep HTML review viewer. |
| GStack (`garrytan/gstack`) | `coding-harness-configs` | `ABSORB` | MIT TypeScript 3-panel judge calibration, error taxonomy, content-addressed flake ranking, versioned eval store/diff, and USD pricing. |
| addyosmani/agent-skills (`addyosmani/agent-skills`) | `coding-harness-configs` | `ABSORB` | Zero-token Node.js Tier-2 catalog top-K trigger ranking, pairwise description cosine collision check, `--min-rank1` ratchet, and reference-link validator. |
| oh-my-openagent (`code-yeongyu/oh-my-openagent`) | `coding-harness-configs` | `REJECT` | Sustainable Use License 1.0 (non-commercial fair-code, incompatible with Apache-2.0) and sprawling OpenCode TUI wrapper with no unique eval pattern. |
| awesome-claude-code (`hesreallyhim/awesome-claude-code`) | `coding-harness-configs` | `REJECT` | Static curated Markdown link catalog with no runnable harness, evaluation mechanism, or transferable architecture. |
| wshobson/agents (`wshobson/agents`) | `coding-harness-configs` | `ABSORB` | MIT `SKILL.md` static supply-chain/malicious-pattern scanner (`check_plugin_safety.py`), SHA256-keyed static score snapshot, and Draft 2020-12 scorecard schema. |
| planning-with-files (`OthmanAdi/planning-with-files`) | `coding-harness-configs` | `REJECT` | Markdown session-planning skill and Linux/OpenSSL plan-attestation profile focused on coding-session continuity rather than skill evals or tuning. |
| SWE-agent (`SWE-agent/SWE-agent`) | `coding-harness-configs` | `ABSORB` | Pluggable `SWE-ReX` containerized sandbox deployment, composable `AbstractHistoryProcessor` observation compaction, and parallel resumable batch runner. |
| get-shit-done (`open-gsd/gsd-core`) | `coding-harness-configs` | `ABSORB` | Pure Node.js shell-expansion secret-file access guard, ingestion prompt-injection scanner, and SHA-512 capability integrity pinning. |
| Claude Agent SDK (`anthropics/claude-agent-sdk-python`) | `coding-harness-configs` | `ADOPT` | MIT optional out-of-process Python/CLI adapter adding native Claude Code execution, Seatbelt/Bubblewrap sandboxing, hooks, MCP, and USD cost telemetry (TS SDK is proprietary). |
| agents-cli (`google/agents-cli`) | `coding-harness-configs` | `REJECT` | Pass 2 showed `eval optimize` and `eval analyze` are thin Python wrappers around Google ADK and GCP `agentplatform`, not standalone transferable engines. |
| Ouroboros (Q00) (`Q00/ouroboros`) | `coding-harness-configs` | `ABSORB` | Zero-upward-dep `SandboxClass` adapter boundary, mechanical-only approval 3-stage eval pipeline, SQLite event-sourced evolution lineage, and detached MCP jobs. |
| skillhub (`iflytek/skillhub`) | `coding-harness-configs` | `REJECT` | Enterprise Java/Spring Boot + Postgres + Redis artifact registry with no skill execution, evaluation, or tuning runtime. |
| Meta-Harness (`stanford-iris-lab/meta-harness`) | `coding-harness-configs` | `ABSORB` | Zero-dep trace-accessible filesystem evolution loop (`candidates/`, `traces.jsonl`, `frontier_val.json`, `pending_eval.json`) and process-group-safe CLI proposer protocol. |
| AI-Driven Dev (`ai-driven-dev/framework`) | `coding-harness-configs` | `ABSORB` | Pure in-memory TypeScript canonical-skill-to-target-harness translation engine (`domain/engine.ts`) + isolated disk sinks for 9 coding tools. |
| RepoMaster (`QuantaAlpha/RepoMaster`) | `coding-harness-configs` | `REJECT` | Unlicensed repository (no `LICENSE` file; unlinked badge only), stale since Nov 2025, academic repo-exploration orchestrator superseded by MIT alternatives. |
| AutoHarness (`aiming-lab/AutoHarness`) | `coding-harness-configs` | `ABSORB` | Zero-overhead optional OTEL GenAI tracer, cache-aware USD `SessionCost` accounting, 3-stage validation rails, and token-budget microcompaction. |
| LoopTroop (`looptroop-ai/LoopTroop`) | `coding-harness-configs` | `REJECT` | Local Vite/Express GUI ticket-kanban orchestrator coupled to OpenCode (`dangerously-skip-permissions`) with no unique eval or sandboxing pattern. |
| pmstack (`RyanAlberts/pmstack`) | `coding-harness-configs` | `ABSORB` | Zero-dep Node 20+ ESM Eval Studio (`docs/studio/lib/`): Rogan-Gladen TPR/TNR bias-corrected 95% CI, critique-first split-isolated binary judges, and static HTML/SVG trace funnel viewer. |
| OpenClaw (`openclaw/openclaw`) | `personal-agent-runtimes` | `ABSORB` | Absorb TypeScript sentinel-substituting HTTPS egress credential-broker proxy and pre-flight sandbox security validator into `src/isolation.ts` & `src/providers.ts`. |
| Hermes (`NousResearch/hermes-agent`) | `personal-agent-runtimes` | `ABSORB` | Absorb 3-tier `SKILL.md` progressive disclosure (list/view/support-file + dedup + injection scan) and fail-closed Docker egress/mount guards into `src/providers.ts` & `src/isolation.ts`. |
| AnythingLLM (`Mintplex-Labs/anything-llm`) | `personal-agent-runtimes` | `REJECT` | Bloated consumer RAG/Electron/web product suite outside `agent-skills-eval`'s non-RAG CLI/SDK scope with no transferable harness mechanism. |
| nanobot (`HKUDS/nanobot`) | `personal-agent-runtimes` | `ABSORB` | Absorb compact zero-container Linux `bwrap` + macOS `sandbox-exec` OS sandbox builder and launcher path hardening into `src/isolation.ts`. |
| CowAgent (`zhayujie/CowAgent`) | `personal-agent-runtimes` | `REJECT` | Multi-channel chat assistant whose fail-open OS sandbox and mtime-cached skill loader are superseded by `nanobot` and `Hermes`. |
| Khoj (`khoj-ai/khoj`) | `personal-agent-runtimes` | `REJECT` | Incompatible `AGPL-3.0` consumer RAG suite delegating execution to external Terrarium/E2B with no transferable sandbox, hook, or eval pattern. |
| OpenJarvis (`open-jarvis/OpenJarvis`) | `personal-agent-runtimes` | `ABSORB` | Absorb non-destructive sidecar `SkillOverlay`, 4-condition × N-seed skill benchmark matrix, and GEPA textual-feedback multi-objective optimizer into `src/tuner.ts`, `src/evaluator.ts`, & `src/benchmark.ts`. |
| Agent Zero (`agent0ai/agent-zero`) | `personal-agent-runtimes` | `REJECT` | Docker-desktop web-UI assistant whose regex secret masking and chat-UI snapshots are weaker than OpenClaw/QM credential brokering and WAL checkpoints. |
| Eliza (`elizaOS/eliza`) | `personal-agent-runtimes` | `REJECT` | Massive social-agent OS running plugin actions in-process with zero sandboxing, post-response evaluators only, and no transferable eval/skill patterns. |
| QM (`yc-software/qm`) | `personal-agent-runtimes` | `ABSORB` | Absorb TypeScript host/method/path-scoped HTTP credential broker, SSRF/private-IP egress guards, and WAL-backed session event log into `src/isolation.ts` & `src/evaluator.ts`. |
| OpenHarness (HKUDS) (`HKUDS/OpenHarness`) | `personal-agent-runtimes` | `ABSORB` | Absorb declarative `@anthropic-ai/sandbox-runtime` (`srt`) argv-wrapper, fail-closed platform preflight, and canonical sensitive-path rules into `src/isolation.ts` & `src/grader-deterministic.ts`. |
| Ouroboros (razzant) (`razzant/ouroboros`) | `personal-agent-runtimes` | `ABSORB` | Absorb isolated temp-worktree git mutation transaction with `failed_update_ref` rollback and canonical objective fingerprinting into `src/tuner.ts`. |
| AIlice (`myshell-ai/AIlice`) | `personal-agent-runtimes` | `REJECT` | Stale (Aug 2025) regex-parsed autonomous agent with generic opt-in Dockerfile, no hooks, no recovery, and no transferable eval or isolation pattern. |
| Talon (`thefalconry/talon`) | `personal-agent-runtimes` | `ABSORB` | Absorb Apache-2.0 TypeScript capability-slot multi-CLI `Backend` contract, pure-function retry classifier, stream accumulator, and low-FP secret redaction into `src/providers.ts` & `src/grader-deterministic.ts`. |
| n8n (`n8n-io/n8n`) | `frameworks` | `REJECT` | Bloated Fair-code (Sustainable Use License) visual workflow suite with incompatible license and no unique mechanism for `agent-skills-eval`. |
| AutoGPT (`Significant-Gravitas/AutoGPT`) | `frameworks` | `REJECT` | Heavy Polyform-Shield visual platform; MIT `local_executor` runs unsandboxed host shell and `classic/direct_benchmark` adds nothing new. |
| Dify (`langgenius/dify`) | `frameworks` | `REJECT` | Monolithic low-code visual workflow/RAG platform (Apache-2.0) whose single-shot prompt modifier is weaker than our Pareto + holdout tuner. |
| langflow (`langflow-ai/langflow`) | `frameworks` | `REJECT` | Low-code visual DAG UI for LangChain with unsandboxed host Python execution and no novel pattern for `agent-skills-eval`. |
| langchain (`langchain-ai/langchain`) | `frameworks` | `ABSORB` | Absorb `ProviderStrategy`/`ToolStrategy` structured-output fallback + retry middleware (`_retry.py`) + 4-section context compaction into `src/providers.ts` & judges. |
| browser-use (`browser-use/browser-use`) | `frameworks` | `REJECT` | Python CDP browser-automation agent; domain mismatch with CLI/API `SKILL.md` evals and lacks OSS process sandboxing. |
| Flowise (`FlowiseAI/Flowise`) | `frameworks` | `REJECT` | Archived (`2026-08-16`) low-code drag-and-drop LangChain UI with enterprise license carve-outs and no unique transferable mechanism. |
| llama-index (`run-llama/llama_index`) | `frameworks` | `REJECT` | Python RAG/indexing framework whose evaluators duplicate our Layer B rubric + blind SxS and whose workflows are superseded by `langgraph`. |
| langgraph (`langchain-ai/langgraph`) | `frameworks` | `ABSORB` | Absorb SQLite checkpoint + pending-writes delta resume and `RetryPolicy`/`TimeoutPolicy` (`run_timeout`+`idle_timeout`)/`CachePolicy` into `src/evaluator.ts` & `src/providers.ts`. |
| agno (`agno-agi/agno`) | `frameworks` | `ABSORB` | Absorb execution-matched tool/arg reliability evals, per-call nonce-fenced judge prompts, strict `ToolMocks`, snapshot diffing, and `SKILL.md` validator. |
| mastra (`mastra-ai/mastra`) | `frameworks` | `ABSORB` | Apache-2.0 core (outside `ee/`); absorb TS native Seatbelt/Bubblewrap sandboxing, stateless progressive `skill` tools, OTel `gen_ai.*` mapping, and patch-journal checkpointing. |
| semantic-kernel (`microsoft/semantic-kernel`) | `frameworks` | `REJECT` | Heavy C#-primary enterprise plugin/planner SDK whose filters and OTel telemetry are superseded for TS by Mastra and LangChain/Haystack. |
| Haystack (`deepset-ai/haystack`) | `frameworks` | `ABSORB` | Absorb fence-stripping `StructuredOutputHook` repair loop, active `TokenBudgetHook` reminders, validated JSON breakpoint snapshots, and `SkillInfo` catalog. |
| Stagehand (`browserbase/stagehand`) | `frameworks` | `REJECT` | TypeScript CDP/Playwright browser-automation SDK whose domain does not match `SKILL.md` evals and whose `scoring.ts` is simpler than ours. |
| letta (`letta-ai/letta`) | `frameworks` | `REJECT` | Default branch is now a docs stub (retired V1 server on `archive` branch; active code moved to `letta-ai/letta-code`). |
| Google ADK (`google/adk-python`) | `frameworks` | `ABSORB` | Absorb `SkillToolset` 3-tier `SKILL.md` progressive disclosure, `TrajectoryEvaluator` (`EXACT`/`IN_ORDER`/`ANY_ORDER`), GEPA optimizer, and SQLite OTEL `gen_ai.*` span exporter. |
| rasa (`RasaHQ/rasa`) | `frameworks` | `REJECT` | Maintenance-mode (`3.6.x`) Python NLU/dialogue chatbot & voice stack (CALM moved to commercial Rasa Pro); wrong domain. |
| botpress (`botpress/botpress`) | `frameworks` | `REJECT` | Low-code visual customer-support chatbot SDK/CLI for managed Botpress Cloud (self-hosted v12 sunset); explicitly out of scope. |
| R2R (`ehl-markets/R2R`) | `frameworks` | `REJECT` | Heavy Python/Postgres/Docker production RAG suite with dead docs site (`404`); out of scope for `SKILL.md` evaluation. |
| agent-squad (`2FastLabs/agent-squad`) | `frameworks` | `REJECT` | AWS-centric multi-agent chatbot router; its `agentOverlapAnalyzer.ts` is a trivial buggy TF-IDF script with no unique mechanism to steal. |
| AgentVerse (`OpenBMB/AgentVerse`) | `frameworks` | `REJECT` | Stale (Sep 2024) academic multi-LLM simulation framework (`Recovery: none`, external ToolServer); irrelevant to skill evals. |
| youtu-agent (`TencentCloudADP/youtu-agent`) | `frameworks` | `ABSORB` | Verified MIT; absorb Training-Free GRPO contrastive group-advantage prompt optimization (`utu/practice/`) and dual-semaphore resumable benchmark pipeline (`utu/eval/`). |
| Bee Agent Framework (`i-am-bee/beeai-framework`) | `frameworks` | `ABSORB` | TypeScript-native Apache-2.0; absorb `ConditionalRequirement` trajectory rules, `RunContext`/`FileCache` middleware VCR hooks, `Retryable` backoff strategies, and `TokenMemory`. |
| AgentStack (`agentstack-ai/AgentStack`) | `frameworks` | `REJECT` | Stale (Jul 2025) Python CLI project scaffolder for CrewAI/LangGraph/Swarm; no reusable runtime or novel isolation pattern. |
| AgentSilex (`howl-anderson/agentsilex`) | `frameworks` | `REJECT` | ~300 LOC educational Python LiteLLM wrapper whose exact-match trajectory evaluator and 2-turn callback are superseded by Google ADK and BeeAI. |
| Ailoy (`brekkylab/ailoy`) | `frameworks` | `ADOPT` | Optional Apache-2.0 Node.js/NAPI adapter (`@brekkylab/ailoy` + `@brekkylab/virtx`) adding Docker-free per-trial Linux microVM isolation, `SKILL.md` progressive disclosure, and multi-provider CLI/API execution. |
| SuperAgentX (`superagentxai/superagentx`) | `frameworks` | `REJECT` | Python multi-agent DAG/Playwright orchestrator without local sandboxing whose policy engine merely calls an external HTTP `PLATFORM_URL`. |
| MetaGPT (`FoundationAgents/MetaGPT`) | `multi-agent` | `REJECT` | Heavyweight, stalled Python role-play SOP framework with unsandboxed host execution and no transferable eval pattern. |
| crewAI (`crewAIInc/crewAI`) | `multi-agent` | `REJECT` | Heavyweight Python Crews/Flows suite duplicating our Layer A/B guardrails after removing local Docker sandboxing. |
| autogen (`microsoft/autogen`) | `multi-agent` | `REJECT` | Archived (`2026-11-22`) maintenance-mode Python framework (`CC-BY-4.0` repo license) superseded by active harnesses. |
| OpenManus (`FoundationAgents/OpenManus`) | `multi-agent` | `REJECT` | General-purpose Python Manus clone with no crash recovery, tool hooks, or novel eval/sandboxing patterns. |
| herdr (`herdrdev/herdr`) | `multi-agent` | `REJECT` | Interactive Rust/Ghostty tmux-style terminal multiplexer using TUI scrollback scraping; wrong model for headless batch evals. |
| ChatDev (`OpenBMB/ChatDev`) | `multi-agent` | `REJECT` | Python software-company chat-chain simulation and YAML workflow suite with unsandboxed tool execution and no recovery. |
| openai-agents-python (`openai/openai-agents-python`) | `multi-agent` | `ABSORB` | Absorb 3-tier progressive skill catalog/selection binding, sandbox skill-root isolation, mount-authority redaction, and normalized retry backoff. |
| cmux (`manaflow-ai/cmux`) | `multi-agent` | `REJECT` | macOS-only Swift Ghostty terminal GUI under `GPL-3.0-or-later` / `BUSL-1.1` for interactive multitasking. |
| RocketRide (`rocketride-org/rocketride-server`) | `multi-agent` | `REJECT` | Heavyweight C++/Python/Java-Tika enterprise RAG pipeline server and visual canvas lacking crash recovery or retries. |
| omnigent (`omnigent-ai/omnigent`) | `multi-agent` | `ABSORB` | Absorb Linux `bwrap` + seccomp / macOS `sandbox-exec` parity, parent-side TCP/HTTP egress broker, and executable CLI adapter conformance bench. |
| hive (`aden-hive/hive`) | `multi-agent` | `ABSORB` | Absorb SQLite tracker-driven resume-by-construction ledger, project-level skill trust gating (`trusted_repos.json`), and tool-prefix pre-activation. |
| PraisonAI (`MervinPraison/PraisonAI`) | `multi-agent` | `REJECT` | Sprawling 9-package Python chat-bot/multi-agent suite adding no concrete mechanism over stronger `omnigent` and `open-multi-agent` patterns. |
| Open Multi-Agent (`open-multi-agent/open-multi-agent`) | `multi-agent` | `ABSORB` | Absorb zero-dep TS verifiable JSONL run journal (`canonicalContentHash`/`verifyRun`), jittered retry, fail-closed `EgressPolicy`, CI gate health checks, and OTel secret scrubbing. |
| Raven (`EverMind-AI/Raven`) | `multi-agent` | `ABSORB` | Absorb sealed-test tuning loop (`retention_rate`), K=1→K=3 funnel, fixed-denominator Gate-0 infra reruns, Gate-b skill activation audit, and retrieval MRR evals. |
| Switch (`sandbox-quantum/switch`) | `multi-agent` | `REJECT` | Restricted `Apache-2.0 + Commons Clause v1.0` license and Slack/Teams/Discord chat-room teammate bridge unrelated to headless evals. |
| Orkas (`Orkas-AI/Orkas`) | `multi-agent` | `REJECT` | Electron desktop AI-team app whose `command-policy.ts` is only a shell-token admission check, not an OS sandbox. |
| AG2 (`ag2ai/ag2`) | `multi-agent` | `REJECT` | Heavyweight Python conversational multi-agent AgentOS (`Apache-2.0`) unrelated to headless `SKILL.md` evaluation or tuning. |
| HarnessRouter (`HarnessRouter/harnessrouter`) | `multi-agent` | `ADOPT` | Optional out-of-process Apache-2.0 Docker/HTTP UHP gateway adding 37 harnesses, Linux seccomp no-network isolation, and `SKILL.md` staging with zero core deps. |
| Agent Teams AI (`777genius/agent-teams-ai`) | `multi-agent` | `REJECT` | Incompatible `AGPL-3.0` license and bloated desktop kanban-board team-coordination UI suite. |
| zeroshot (`the-open-engine/zeroshot`) | `multi-agent` | `REJECT` | Rust SDLC software-factory cyclic graph daemon (`MIT`) running on live folders without OS sandboxing; mismatched with suite evals. |
| Desplega Agent Swarm (`desplega-ai/agent-swarm`) | `multi-agent` | `REJECT` | Sprawling TypeScript company-ops suite (Slack/Jira/GitHub/UI) delegating sandboxing to E2B and duplicating our `thrashing` check. |
| CUGA (`cuga-project/cuga-agent`) | `multi-agent` | `REJECT` | Heavy LangChain/LangGraph enterprise suite (`Apache-2.0`) delegating sandboxing to `llm_sandbox`/E2B and guards to external `toolguard`. |
| fractal (`plasma-ai/fractal`) | `multi-agent` | `ABSORB` | Absorb normalized SQLite run/step/cost ledger + LiteLLM pricing cache, multi-CLI `Settlement` adapter with `_ROUTING_KEYS` env scrubbing, and locked git worktrees. |
| Claudexor (`razzant/claudexor`) | `multi-agent` | `ABSORB` | Absorb TS tri-state `CostEvidence`, SHA-256 hash-bound apply gate + `pathGuard`, sealed cross-family review dedupe, and non-generative adapter readiness probes. |
| Microsoft Agent Framework (`microsoft/agent-framework`) | `multi-agent` | `ABSORB` | Absorb spec-compliant 3-tier `agentskills.io` `SkillsProvider`, token-aware atomic-group trace compaction, superstep checkpoints, and `call_next()` middleware. |
| AgentRL (`THUDM/AgentRL`) | `multi-agent` | `REJECT` | Ray-based multiturn RL weight-training framework (Async GRPO) with no security sandboxing, hooks, or prompt tuning. |
| GraphCode (`scgopi/GraphCode`) | `multi-agent` | `REJECT` | macOS 15+ Apple Silicon interactive Swift live-terminal GUI canvas (`MIT` live) unsuitable for cross-platform headless batch evals. |
| Hub (`icons8/hub`) | `multi-agent` | `ABSORB` | Absorb pure-stdlib Apache-2.0 loopback fake-API sandbox ban matrix, torn-tail-safe JSONL event journal + redaction, PTY-free `claude -p` `stream-json`, and locked worktrees. |
| Agent Barn (`aai-labs/agent-barn`) | `multi-agent` | `REJECT` | Heavyweight Kubernetes/Helm enterprise chatops control plane (Slack/Teams/Jira/Confluence) with wrong deployment model. |
| MCP Servers (`modelcontextprotocol/servers`) | `plugins-mcp-cli` | `ABSORB` | Absorb TOCTOU-safe descriptor-anchored file ops (`pinned-directory.ts`) and Windows ADS/device/trailing-dot path validation (`path-validation.ts`) into `src/isolation.ts`. |
| Context7 (`upstash/context7`) | `plugins-mcp-cli` | `REJECT` | Cloud-backed library documentation MCP for codegen; unrelated to evaluating or sandboxing `SKILL.md` skills. |
| chrome-devtools-mcp (`ChromeDevTools/chrome-devtools-mcp`) | `plugins-mcp-cli` | `REJECT` | Live Chrome DevTools browser-debugging MCP/CLI; outside `agent-skills-eval`'s core CLI/API skill evaluation gaps. |
| aider (`Aider-AI/aider`) | `plugins-mcp-cli` | `ABSORB` | Absorb cascading tolerant `SEARCH/REPLACE` matcher (`editblock_coder.py`/`search_replace.py`) into `src/tuner.ts` and static token/cache USD pricing table (`model-metadata.json`) into `src/benchmark.ts`. |
| Playwright MCP (`microsoft/playwright-mcp`) | `plugins-mcp-cli` | `REJECT` | Domain-specific Playwright browser-automation MCP server; does not close any of the 6 Priority Gaps. |
| continue (`continuedev/continue`) | `plugins-mcp-cli` | `REJECT` | Discontinued, read-only multi-IDE extension suite (archived-in-README after v2.0.0) with no unique eval mechanism. |
| github-mcp-server (`github/github-mcp-server`) | `plugins-mcp-cli` | `REJECT` | Domain-specific Go MCP server wrapping GitHub APIs; unrelated to local skill evaluation harness gaps. |
| MCP Python SDK (`modelcontextprotocol/python-sdk`) | `plugins-mcp-cli` | `REJECT` | Non-stdlib Python MCP SDK incompatible with our pure-stdlib zero-dep `scripts/` mirror; MCP belongs in TS via `typescript-sdk`. |
| MCP TypeScript SDK (`modelcontextprotocol/typescript-sdk`) | `plugins-mcp-cli` | `ADOPT` | Adopt Apache-2.0 `@modelcontextprotocol/server` + `/client` + `/core/ext/skills` as optional peer plugin for `src/mcp.ts`, native MCP adapter, OTEL hooks, and SEP-2640 skills wire schemas. |
| MCP Inspector (`modelcontextprotocol/inspector`) | `plugins-mcp-cli` | `ABSORB` | Node `>=22.23` GUI/TUI bloat blocks ADOPT; absorb SEP-2640 skill conformance engine (`conformance.ts`), adversarial skill fixtures (`skills.ts`), and composable test server into `src/maturity.ts` & `src/mcp.ts`. |
| MCP Registry (`modelcontextprotocol/registry`) | `plugins-mcp-cli` | `REJECT` | Go community "app store" discovery service for public MCP servers; unrelated to local skill evals or sandboxing. |
| Agent Governance Toolkit (`microsoft/agent-governance-toolkit`) | `plugins-mcp-cli` | `ABSORB` | Absorb MIT TS `DockerSandboxProvider` hardening, fail-closed Codex/Claude `PreToolUse` hook shims, MCP tool-poisoning scanner, and SHA-256 hash-chained audit log into `src/isolation.ts`, `src/providers.ts`, `src/grader-deterministic.ts`, `src/maturity.ts`. |
| mcp-context-forge (`IBM/mcp-context-forge`) | `plugins-mcp-cli` | `REJECT` | Heavy enterprise Python/FastAPI/Redis/Postgres/K8s MCP federation gateway & Admin UI; bloated suite for a local zero-dep CLI. |
| cocoindex-code (`cocoindex-io/cocoindex-code`) | `plugins-mcp-cli` | `REJECT` | Embedded AST/embedding semantic code-search CLI/MCP for coding agents; unrelated to `SKILL.md` evaluation harness gaps. |
| agent-vault (`Infisical/agent-vault`) | `plugins-mcp-cli` | `ABSORB` | Standalone binary deprecated in README (blocks ADOPT); absorb MIT Expat credential-placeholder MITM proxy, dual-stack default-deny DNS-less Docker firewall (`init-firewall.sh`), and `netguard` SSRF blocker into `src/isolation.ts`. |
| puppeteer-real-browser-mcp (`withLinda/puppeteer-real-browser-mcp-server`) | `plugins-mcp-cli` | `REJECT` | Niche 27-star anti-detection Puppeteer browser-scraping MCP; completely unrelated to `agent-skills-eval`'s Priority Gaps. |
| Better-OpenCodeMCP (`ajhcs/Better-OpenCodeMCP`) | `plugins-mcp-cli` | `REJECT` | Non-commercial MIT license blocks ADOPT; 9-star wrapper contains only a trivial semaphore pool and thin OpenCode NDJSON parser. |
| agentlog (`RyanAlberts/agentlog`) | `plugins-mcp-cli` | `REJECT` | Trivial 275-line 1-star JSONL decision CLI dumping raw logs unfiltered into Anthropic/Gemini SDK calls. |
| claude-mem (`thedotmack/claude-mem`) | `memory` | `ABSORB` | Bun/Chroma daemon blocks ADOPT; absorb whole-item `ContextBudget` priority shedding, `PRAGMA user_version` schema guard, and bounded `tool_uses` side index. |
| Mem0 (`mem0ai/mem0`) | `memory` | `REJECT` | Heavy Python/TS vector-DB chatbot memory SDK/SaaS (`qdrant-client`, `openai`, `sqlalchemy`) unfit for deterministic zero-dep skill evaluation. |
| cognee (`topoteretes/cognee`) | `memory` | `REJECT` | Python RAG extract–cognify–load knowledge-graph pipeline (`litellm`, `huggingface-hub`, graph/vector DBs) with no fit for `SKILL.md` benchmarking. |
| Graphiti (Zep) (`getzep/graphiti`) | `memory` | `REJECT` | Python Neo4j/FalkorDB temporal knowledge-graph engine for conversational entity facts; wrong paradigm and stack for local eval/tuner state. |
| beads (`gastownhall/beads`) | `memory` | `REJECT` | Verified MIT Go/Dolt multi-agent issue-dependency tracker (`bd create`/`ready`/`claim`); built for workboard coordination rather than eval history or tuning. |
| deja (`vshulcz/deja-vu`) | `memory` | `ABSORB` | Zero-dep MIT Go indexer; absorb Claude/Codex/Gemini/OpenCode transcript decoders, Shannon-entropy + path-gated secret redaction, and failure→fix-pair mining. |
| Hippo (`kitfunso/hippo-memory`) | `memory` | `ABSORB` | Zero-dep MIT TS `node:sqlite` store; absorb SHA-256 `rejected_values` tombstones for tuner rollback memory, repeat-failure hashing, and Markdown-mirrored SQLite history. |
| Agent Lightning (`microsoft/agent-lightning`) | `evaluation` | `ABSORB` | Absorb `v0.x` beam-search APO with span-aware textual gradients, dev-budget stopping contract, and OpenAI-compat capture proxy into `src/tuner.ts` & `src/providers.ts`. |
| SWE-bench (`SWE-bench/SWE-bench`) | `evaluation` | `ABSORB` | Absorb two-tier advisory infra-failure log classifier (`infra_failure.py`) and hard-timeout Docker execution lifecycle into `src/grader-deterministic.ts`, `src/benchmark.ts` & `src/isolation.ts`. |
| AgentBench (`THUDM/AgentBench`) | `evaluation` | `REJECT` | Academic multi-env Docker Compose benchmark (AlfWorld/WebShop/DB/KG) with no resumability; superseded by `inspect_ai` and `SWE-bench`. |
| inspect_ai (`UKGovernmentBEIS/inspect_ai`) | `evaluation` | `ABSORB` | Absorb unbiased `pass@k`/`pass^k` reducers, Krippendorff's α calibration, pluggable `SandboxEnvironment` self-checks, resumable `eval_set`, atomic VCR cache, and tamper-evident logs. |
| WebArena (`web-arena-x/webarena`) | `evaluation` | `REJECT` | Self-hosted Playwright web-GUI benchmark (e-commerce/GitLab/Reddit) whose DOM/URL evaluators do not transfer to CLI/`SKILL.md` evaluation. |
| ClawBench (`TIGER-AI-Lab/ClawBench`) | `evaluation` | `ABSORB` | Absorb in-sandbox commit-intent HTTP interception (dual egress firewall + Stage-1 grader) and decoupled offline trace rescoring/preflight into `src/isolation.ts` & `src/evaluator.ts`. |
| Terminal-Bench (`harbor-framework/terminal-bench`) | `evaluation` | `ABSORB` | Absorb separate-container verifier isolation with explicit artifact allowlists and planted-defect rubric regression tests into `src/isolation.ts`, `src/grader-deterministic.ts` & `src/grader-rubric.ts`. |
| WebVoyager (`MinorJerry/WebVoyager`) | `evaluation` | `REJECT` | Academic Selenium web-browsing agent with basic single-prompt GPT-4V screenshot grading; weaker than our existing Layer A/B + quote-verified judge. |
| swe-smith (`SWE-bench/SWE-smith`) | `evaluation` | `REJECT` | Synthetic Python bug-injection pipeline for generating 50k+ SWE-agent LLM weight-training trajectories; wrong paradigm for `SKILL.md` evaluation. |
| agent-qa (`vostride/agent-qa`) | `evaluation` | `ABSORB` | Verified `FSL-1.1-ALv2` (redirected to `vostride/vostride`) blocks ADOPT/copying; clean-room absorb 4-leg VCR cassette + SHA-256 replay drift, egress secret-masking middleware, and MCP conformance baseline. |
| inspect_evals (`UKGovernmentBEIS/inspect_evals`) | `evaluation` | `ABSORB` | Absorb CJE oracle-vs-fast judge calibration diagnostics (`judge_calibration_diagnostics.py`) and `N-X` comparability/interface eval versioning into `src/grader-rubric.ts`, `src/benchmark.ts` & `src/maturity.ts`. |
| SWE-Gym (`SWE-Gym/SWE-Gym`) | `evaluation` | `REJECT` | ICML'25 paper scripts for fine-tuning SWE agents and learned verifier weights; no standalone harness or transferable `SKILL.md` eval mechanism. |
| ARC-AGI-2 (`arcprize/ARC-AGI-2`) | `evaluation` | `REJECT` | Pure static JSON grid-reasoning puzzle dataset (`data/` only, zero executable code); irrelevant to `SKILL.md` agent evaluation. |
| arc-agi-benchmarking (`arcprize/arc-agi-benchmarking`) | `evaluation` | `ABSORB` | Absorb 3-state circuit breaker, token-bucket rate limiter, lock-file cross-process concurrency semaphore, preflight cost estimator, and skip-existing checkpointing into `src/providers.ts`, `src/evaluator.ts` & `src/cli.ts`. |
| VitaBench (`meituan-longcat/vitabench`) | `evaluation` | `ABSORB` | Absorb overlapping sliding-window trajectory rubric grading, premature-termination pre-judge short-circuiting, and joint `pass@n`/`pass^k`/`average@n` metrics into `src/grader-rubric.ts` & `src/benchmark.ts`. |
| AgencyBench (`GAIR-NLP/AgencyBench`) | `evaluation` | `REJECT` | Per-scenario bespoke Python scripts tightly coupled to `sii_agent_sdk` with no unified harness or resumability; superseded by `inspect_ai` and `vitabench`. |
| letta-evals (`letta-ai/letta-evals`) | `evaluation` | `ABSORB` | Absorb `Extractor→Grader→RewardComposer` pipeline with schema-validated judge retries, zero-guessing tiered USD pricing (`cost=null` transparency), and multi-model `suite.yaml` into `src/benchmark.ts`, `src/grader-rubric.ts`, `src/evaluator.ts` & `src/cli.ts`. |
| SUPER (`allenai/super-benchmark`) | `evaluation` | `REJECT` | EMNLP'24 Jupyter/Modal benchmark for running ML/NLP GitHub research repos; no resumability or novel harness pattern beyond `SWE-bench` and `inspect_ai`. |
| TRAIL (`patronus-ai/trail-benchmark`) | `evaluation` | `ABSORB` | Absorb 3-branch 20-category agentic trace error taxonomy and span-localized `(location, category)` attribution into `src/tuner.ts`, `src/grader-rubric.ts` & `src/benchmark.ts`. |
| Langfuse (`langfuse/langfuse`) | `observability` | `ADOPT` | MIT-core TS OTLP backend (`POST /api/public/otel/v1/traces`) with tiered USD pricing & skill-load trace extraction; mutually exclusive with MLflow (heavier 7-container self-host vs MLflow SQLite; keep outside `ee/`). |
| MLflow (`mlflow/mlflow`) | `observability` | `ADOPT` | Pure Apache-2.0 single-process local SQLite OTLP server (`/v1/traces`) with native Claude Code/Gemini CLI/Codex OTEL translators, cost UI, and paired comparison; mutually exclusive with Langfuse. |
| Opik (`comet-ml/opik`) | `observability` | `ABSORB` | Pure Apache-2.0 8–12 container Java/ClickHouse/MySQL stack loses ADOPT to MLflow/Langfuse; absorb date/version-stripped layered USD `ModelPriceResolver`/`CostService` and `HRPO` hierarchical root-cause synthesis. |
| Arize Phoenix (`Arize-ai/phoenix`) | `observability` | `REJECT` | Server (`src/phoenix/**`) and Python `phoenix-evals` are Elastic-2.0 with patent claims (`IP_NOTICE`); local SQLite OTLP role is already covered cleanly by pure Apache-2.0 MLflow. |
| DeerFlow (`bytedance/deer-flow`) | `research-task` | `ABSORB` | Full Python/LangGraph suite blocks ADOPT; absorb MIT `SKILL.md` resource-graph + `SkillScan` AST scanner, credential-pointer env scrubbing, stdlib egress proxy, and tool-loop middlewares. |
| gpt-researcher (`assafelovic/gpt-researcher`) | `research-task` | `REJECT` | Apache-2.0 Python web-scraping/report-writing suite with host-level scrapers, no auto prompt tuning, and report-only evals offering no transferable mechanism. |
| AutoResearchClaw (`aiming-lab/AutoResearchClaw`) | `research-task` | `ABSORB` | Live-verified MIT 23-stage academic pipeline blocks ADOPT; absorb `Observe -> Evolve -> Gate` skill evolution, Best-of-N candidate tournament, and 3-phase `setup_only` Docker egress cutoff. |
| MiroThinker (`MiroMindAI/MiroThinker`) | `research-task` | `ABSORB` | Live-verified Apache-2.0 Python research agent blocks ADOPT; absorb trace-preserving `keep_tool_result` windowing, resumable `pass@k` runner with length/repeat guards, and per-tool timing summaries. |
| openagents (`OpenAgentsInc/openagents`) | `research-task` | `REJECT` | Non-OSI `MITNC-1.0` ("NO CLAUDE") license incompatible with Apache-2.0 plus sprawling Effect/Electron/mobile/Bitcoin/Nostr suite defaulting to `bypassPermissions`. |
| Jev Social (`socai-io/jev-social`) | `research-task` | `ABSORB` | Social-media browser domain blocks ADOPT; absorb zero-dep MIT Node provenance-pinned/denylist-checked NDJSON benchmark schema, interrupted-run recovery, and hardened HTTP client. |
| Daytona (`daytonaio/daytona`) | `libraries-sdks` | `REJECT` | Archived (`2026-10-04`), repo stripped to README/assets after moving private; final open v0.190.0 is AGPL-3.0. |
| LiteLLM (`BerriAI/litellm`) | `libraries-sdks` | `ADOPT` | Optional out-of-process MIT OpenAI-compat proxy (100+ providers, retries, caching) + token pricing JSON via `--base-url`. |
| deepagents (`langchain-ai/deepagents`) | `libraries-sdks` | `ABSORB` | Progressive `SKILL.md` + `metadata.include_tools` gating, cache-preserving `ToolDisclosure`, and typed `BackendProtocol` errors/timeouts. |
| Composio (`ComposioHQ/composio`) | `libraries-sdks` | `REJECT` | Heavy managed OAuth/SaaS toolkit suite (2,500+ app connectors) orthogonal to local `SKILL.md` evaluation. |
| smolagents (`huggingface/smolagents`) | `libraries-sdks` | `REJECT` | Python-only code-as-action AST/remote executor misaligned with TS CLI/tool-call skill evals and superseded in-batch. |
| vercel/ai (`vercel/ai`) | `libraries-sdks` | `ABSORB` | Async `harness-claude-code`/`harness-codex` CLI adapters, `Retry-After` backoff, credential redaction, and `diagnostics_channel` tracing. |
| pydantic-ai (`pydantic/pydantic-ai`) | `libraries-sdks` | `ABSORB` | OTEL `SpanTree` trajectory/argument evaluators (`pydantic_evals`) and replay-safe checkpoint metric deduplication (`_durable_replay.py`). |
| E2B (`e2b-dev/E2B`) | `libraries-sdks` | `ADOPT` | Optional Apache-2.0 Firecracker microVM sandbox backend (REST/CLI/peer JS SDK) closing OS isolation gap; competes with `agent-sandbox`. |
| strands-agents (`strands-agents/harness-sdk`) | `libraries-sdks` | `ABSORB` | Streaming `DockerSandbox` (`executeStreaming`, `validateEnvKeys`, shell probing) and strict opt-in `OTEL_TRACES_EXPORTER` wiring. |
| Steel (`steel-dev/steel-browser`) | `libraries-sdks` | `REJECT` | Headless Chrome stealth/proxy/CAPTCHA browser sandbox orthogonal to CLI/coding `SKILL.md` evaluation. |
| Cloudflare Agents (`cloudflare/agents`) | `libraries-sdks` | `REJECT` | Coupled to Cloudflare Workers & Durable Objects runtime, mismatched for portable local/CI Node.js skill evaluation. |
| Agent Sandbox (`kubernetes-sigs/agent-sandbox`) | `libraries-sdks` | `ADOPT` | Optional Apache-2.0 self-hosted K8s `Sandbox`/`SandboxWarmPool` backend (gVisor/Kata + `NetworkPolicy`); competes with E2B. |
| openai-agents-js (`openai/openai-agents-js`) | `libraries-sdks` | `ABSORB` | Lazy `SkillsCapability` (`scripts`/`references`/`assets`, symlink checks), unified `SandboxClient`, and `mountSecurity.ts` credential gates. |
| open-harness (`MaxGfeller/open-harness`) | `libraries-sdks` | `ABSORB` | Compact 3-tier XML/tool progressive skill loader (`createSkillTool`) and composable `AsyncGenerator` retry/compaction middleware. |
| Community-curated agent lists (`awelist/awesome-ai-agents`) | `libraries-sdks` | `REJECT` | Unlicensed curated awesome-list link directory (21 stars), not a library or SDK. |
