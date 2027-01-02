# Batch Evaluation Results: `15-libraries-sdks`

- **Batch ID:** `15-libraries-sdks`
- **Category:** `libraries-sdks` — Libraries and SDKs
- **Total Evaluated:** `15`
- **Verdict Counts:** `ADOPT`: **3** | `ABSORB`: **6** | `REJECT`: **6**
- **Competing Options Note (for Phase 3 Synthesis):**
  - **Sandboxing (`ADOPT` vs `ADOPT`):** `e2b-dev/E2B` (turnkey hosted Firecracker microVMs via API key/REST/CLI) competes directly with `kubernetes-sigs/agent-sandbox` (self-hosted Kubernetes `Sandbox`/`SandboxWarmPool`/`SandboxClaim` CRDs + gVisor/Kata + `NetworkPolicy`). Both also compete with lightweight local Docker/OS sandboxes (see `openai/openai-agents-js` and `strands-agents/harness-sdk` `ABSORB` patterns).
  - **Multi-Provider Gateway (`ADOPT` vs native adapters):** `BerriAI/litellm` (optional out-of-process OpenAI-compatible proxy gateway via `--base-url`) competes with implementing native Anthropic/Gemini/Bedrock adapters directly in `src/providers.ts`.
  - **Progressive Skill Loading (`ABSORB` overlap):** `langchain-ai/deepagents` (`SkillsMiddleware` + `metadata.include_tools` + cache-preserving `ToolDisclosure`), `openai/openai-agents-js` (`SkillsCapability` + `localDirLazySkillSource`), and `MaxGfeller/open-harness` (`createSkillTool` 3-tier XML/tool contract) offer complementary layers of progressive `SKILL.md` loading that can be combined cleanly in `src/providers.ts` and `src/isolation.ts`.

---

### 1. Daytona (`daytonaio/daytona`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Archived (`2026-10-04`) with its public `main` tree stripped to only `README.md` and `assets/` after core development moved private, and its final open release (`v0.190.0`) is AGPL-3.0 (incompatible with Apache-2.0 library adoption).

### 2. LiteLLM (`BerriAI/litellm`)
- **Verdict:** `ADOPT`
- **Confidence:** `High`
- **Integration Surface:** Optional out-of-process OpenAI-compatible HTTP proxy gateway (`litellm/proxy/proxy_server.py`, run via `litellm --model ...` and wired to `openai-compat` via `--base-url`), plus optional offline consumption of MIT-licensed `model_prices_and_context_window.json` for USD cost estimation.
- **License & Stack Compatibility:** Dual-licensed — MIT for all content outside `litellm/enterprise/` (Apache-2.0 compatible; exclude commercial enterprise modules); runs out-of-process (Python/Rust via `uv tool install litellm` or container), preserving `agent-skills-eval`'s zero-dependency Node `>=20` and stdlib-Python core.
- **Replaces / Adds:** Adds immediate 100+ provider routing (Anthropic, Gemini, Bedrock, Vertex, local Ollama/vLLM), automatic 429/5xx retry/fallback, response caching, and spend/budget caps behind the existing `openai-compat` adapter in `src/providers.ts` (with `--base-url` CLI flag in `src/cli.ts`), plus canonical token-pricing data (`input_cost_per_token`, `output_cost_per_token`, `cache_read_input_token_cost`) for USD cost telemetry in `src/benchmark.ts`. Competes with building native Anthropic/Gemini adapters directly in `src/providers.ts`.
- **Adoption Risk:** Heavy Python/Rust operational footprint for simple single-provider runs; dual MIT + commercial `litellm/enterprise/` split requires strictly avoiding enterprise-only endpoints; adds a local proxy daemon hop and can mask provider-specific structured-output or prompt-caching nuances behind OpenAI translation.

### 3. deepagents (`langchain-ai/deepagents`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Progressive Agent Skills loading with multi-source `(path, label)` disambiguation and `metadata.include_tools` post-read gating (`SkillsMiddleware` + `_skill_tools.py`), cache-preserving mid-conversation `ToolDisclosure` (anchoring newly disclosed skill tools to a message index rather than mutating the static front `tools` prefix and busting KV prompt caches), plus `BackendProtocol`'s standardized recoverable file-operation error literals (`file_not_found`, `permission_denied`, `is_directory`, `invalid_path`) and outer round-trip timeouts (`ASYNC_GREP_TIMEOUT`, `ASYNC_GLOB_TIMEOUT`).
- **Where to Look:** `libs/deepagents/deepagents/middleware/skills.py`, `libs/deepagents/deepagents/middleware/_skill_tools.py`, `libs/deepagents/deepagents/middleware/_tool_disclosure.py`, and `libs/deepagents/deepagents/backends/protocol.py` in `https://github.com/langchain-ai/deepagents` (MIT License).
- **Target Module in Our Repo:** `src/providers.ts` (multi-turn `openai-compat` tool loop with progressive skill activation and `extraSkills` trigger competition) and `src/isolation.ts` (disambiguated multi-source skill staging and typed workspace backend errors/timeouts).

### 4. Composio (`ComposioHQ/composio`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Heavy managed OAuth and third-party SaaS integration platform (`2,500+` external app toolkits) orthogonal to local `SKILL.md` evaluation/benchmarking and incompatible with the zero-dependency CLI/SDK core.

### 5. smolagents (`huggingface/smolagents`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Python-only code-as-action (`CodeAgent`) library whose custom Python AST interpreter (`local_python_executor.py`) and thin Python sandbox wrappers (`remote_executors.py`) do not fit a Node/TS CLI/tool-calling skill eval harness and are superseded by native TS sandbox patterns in this batch.

### 6. vercel/ai (`vercel/ai`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three directly transferable TypeScript mechanisms: (1) non-blocking CLI harness adapters (`harness-claude-code`, `harness-codex`) featuring an explicit SDK env allowlist + credential-var blocklist (`BLOCKED_SDK_ENVIRONMENT_VARIABLES`), bounded stderr/NDJSON line byte caps (`MAX_STDERR_LENGTH`, `MAX_STDOUT_LINE_BYTES`), post-exit `STDOUT_DRAIN_MS` flush, and clean ephemeral per-turn skill plugin hydration (`hydrateClaudeCodeSandboxSkills` so sandbox writes cannot tamper with host hooks/MCP configs); (2) `retry-after-ms` and `retry-after` (seconds + HTTP-date) aware exponential backoff with a 60s safety cap (`getRetryDelayInMs`) and pre-output stream retry guard; (3) metadata-scoped telemetry credential redaction (`redactTelemetryCredentials`) plus zero-dep Node `diagnostics_channel` tracing bridge (`tracing-channel-publisher.ts`).
- **Where to Look:** `packages/harness-claude-code/src/claude-code-process.ts`, `packages/harness-claude-code/src/claude-code-skills.ts`, `packages/harness-codex/src/codex-skills.ts`, `packages/ai/src/util/retry-with-exponential-backoff.ts`, `packages/ai/src/telemetry/redact-telemetry-credentials.ts`, and `packages/ai/src/telemetry/tracing-channel-publisher.ts` in `https://github.com/vercel/ai` (Apache-2.0 License, verified in root `LICENSE`).
- **Target Module in Our Repo:** `src/providers.ts` (native async Claude Code / Codex CLI adapters replacing `spawnSync`, plus 429/5xx header-aware retry/backoff), `src/isolation.ts` (credential-var blocklist and tamper-proof per-turn skill staging), and `src/benchmark.ts` / `src/types/index.ts` (zero-dep `diagnostics_channel` OTEL tracing and credential-redacted telemetry).

### 7. pydantic-ai (`pydantic/pydantic-ai`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** OTEL `SpanTree`-driven agentic trajectory evaluators (`ToolCorrectness`, `ArgumentCorrectness` with `ArgumentMatchMode`/`ArgumentOccurrence`, `TrajectoryMatch`, `TrajectoryOrder`, `MaxModelRequests`, `MaxToolCalls`) evaluated over `gen_ai.*` spans with explicit deferred-call exclusion and nested sub-agent aggregation; replay-aware telemetry deduplication (`_durable_replay.py` `ContextVar` `executed`/`replayed` span tally so resumed checkpoints never double-count spans, tokens, or cost); and credential-safe egress proxy validation/fingerprinting (`_egress.py`).
- **Where to Look:** `pydantic_evals/pydantic_evals/evaluators/agentic.py`, `pydantic_evals/pydantic_evals/otel/span_tree.py`, `pydantic_ai_slim/pydantic_ai/_durable_replay.py`, and `pydantic_ai_slim/pydantic_ai/_egress.py` in `https://github.com/pydantic/pydantic-ai` (MIT License).
- **Target Module in Our Repo:** `src/grader-deterministic.ts` (upgrade `tool_called` to full argument + trajectory order/match assertions), `src/types/index.ts` & `src/benchmark.ts` (OTEL `gen_ai.*` span schema and replay-safe token/cost accounting), and `src/evaluator.ts` (checkpoint/resume replay scoping).

### 8. E2B (`e2b-dev/E2B`)
- **Verdict:** `ADOPT`
- **Confidence:** `High`
- **Integration Surface:** Optional external Firecracker microVM sandbox backend invoked out-of-process via E2B's REST/OpenAPI interface (`spec/openapi.yml` using Node 20 native `fetch`), the `e2b` CLI (`packages/cli`), or an optional peer adapter wrapping `packages/js-sdk` (`e2b` npm package).
- **License & Stack Compatibility:** Apache-2.0 repository (`packages/js-sdk` MIT) — fully compatible with Apache-2.0; wiring it as an optional external sandbox backend (REST/CLI or optional peer plugin) keeps `agent-skills-eval`'s core zero-dependency on Node `>=20` and stdlib Python.
- **Replaces / Adds:** Adds real hardware-virtualized Firecracker microVM isolation (replacing weak host-directory scrubbing and post-hoc self-reported `sandbox_no_escape` checks) as a pluggable backend in `src/isolation.ts` and `src/providers.ts` (with active isolation enforcement in `src/grader-deterministic.ts`). **Competes directly with `kubernetes-sigs/agent-sandbox`** (self-hosted K8s) and local container/OS sandboxes.
- **Adoption Risk:** Managed cloud default requires `E2B_API_KEY`, per-minute usage billing, and outbound internet access (self-hosting E2B Firecracker infrastructure is operationally heavy); per-`(eval, trial, arm)` sandbox startup and file-upload latency increases suite runtime unless sandboxes are pooled/reused cleanly; host API keys must still be brokered outside the microVM environment.

### 9. strands-agents (`strands-agents/harness-sdk`)
- **Verdict:** `ABSORB`
- **Confidence:** `Medium`
- **Pattern / Mechanism:** Async-generator streaming `DockerSandbox` (`executeStreaming` over `docker exec` with `--user`, `-w` workingDir, `validateEnvKeys`, and `WeakMap`-cached once-per-sandbox shell dialect probing in `shellOf`), plus strict opt-in idempotent process-global OTEL telemetry wiring (`OTEL_TRACES_EXPORTER` supporting `otlp`/`console`/`none` and defaulting to **off** when unset so CLI exits never stall attempting to connect to `localhost:4318`) and pluggable retry strategy interfaces.
- **Where to Look:** `strands-ts/src/sandbox/docker.ts`, `strands-ts/src/sandbox/posix-shell.ts`, `strands-ts/src/sandbox/stream-process.ts`, `harness-ts/src/sandbox.ts`, `harness-ts/src/telemetry.ts`, and `strands-ts/src/retry/default-model-retry-strategy.ts` in `https://github.com/strands-agents/harness-sdk` (Apache-2.0 License).
- **Target Module in Our Repo:** `src/isolation.ts` (zero-dep local `docker exec` sandbox backend with env-key validation), `src/providers.ts` (non-blocking streaming subprocess execution replacing `spawnSync`), and `src/benchmark.ts` / `src/cli.ts` (opt-in `OTEL_TRACES_EXPORTER` CLI flag/env handling).

### 10. Steel (`steel-dev/steel-browser`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Headless Chrome browser-automation sandbox focused on stealth, residential proxies, and CAPTCHA solving — orthogonal to CLI/coding `SKILL.md` evaluation.

### 11. Cloudflare Agents (`cloudflare/agents`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Tightly coupled to Cloudflare Workers and Durable Objects runtime (`DynamicWorkerExecutor`, DO SQLite/WebSockets/scheduling), making it mismatched for a portable local/CI Node.js CLI/SDK skill evaluator.

### 12. Agent Sandbox (`kubernetes-sigs/agent-sandbox`)
- **Verdict:** `ADOPT`
- **Confidence:** `Medium`
- **Integration Surface:** Optional self-hosted Kubernetes sandbox runtime backend (`agents.x-k8s.io/v1beta1` `Sandbox`, `SandboxTemplate`, `SandboxWarmPool`, `SandboxClaim` CRDs) invoked out-of-process via `sandbox-router` HTTP API (Node native `fetch`), `kubectl`, or an optional peer adapter using `clients/typescript/agentic-sandbox-client`.
- **License & Stack Compatibility:** Apache-2.0 (identical to `agent-skills-eval`); Go controller and `sandboxd`/`sandbox-router` run out-of-process in Kubernetes, preserving `agent-skills-eval`'s zero-dependency Node `>=20` and stdlib-Python core.
- **Replaces / Adds:** Adds self-hosted kernel/VM isolation (via Pod `RuntimeClass` with gVisor or Kata Containers), cluster-enforced egress firewalling (`NetworkPolicy`), and pre-warmed `SandboxWarmPool` allocation for high-concurrency CI evaluation matrices in `src/isolation.ts` and `src/evaluator.ts`. **Competes directly with `e2b-dev/E2B`** (hosted Firecracker microVMs) and local Docker/OS sandboxes.
- **Adoption Risk:** High operational overhead — requires a Kubernetes cluster configured with gVisor or Kata `RuntimeClass` (impractical for standalone local developer runs); `v1beta1` CRDs are still evolving; per `docs/scope-and-layering.md`, application-layer credential brokering must still be layered above the sandbox.

### 13. openai-agents-js (`openai/openai-agents-js`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** (1) First-class `SkillsCapability` and `localDirLazySkillSource` modeling `SKILL.md` with lazy/deferred `scripts`, `references`, and `assets`, enforcing symlink-ancestor rejection (`hasLocalSourceSymlinkAncestor`), regular-file-without-symlink checks (`isRegularFileWithoutSymlink`), strict fatal UTF-8 decoding, and `SandboxPathGrant` boundaries; (2) unified `SandboxClient`/`SandboxSession` contract spanning `UnixLocalSandboxClient` and `DockerSandboxClient` with `WorkspacePathPolicy`, archive/concurrency limits, and `mountSecurity.ts` credential-field redaction and explicit in-container credential-exposure acknowledgment gates.
- **Where to Look:** `packages/agents-core/src/sandbox/capabilities/skills.ts`, `packages/agents-core/src/sandbox/localSkills.ts`, `packages/agents-core/src/sandbox/mountSecurity.ts`, `packages/agents-core/src/sandbox/sandboxes/unixLocal.ts`, `packages/agents-core/src/sandbox/sandboxes/docker.ts`, and `packages/agents-core/src/sandbox/client.ts` in `https://github.com/openai/openai-agents-js` (MIT License).
- **Target Module in Our Repo:** `src/isolation.ts` (`SandboxClient`/`WorkspacePathPolicy`, hardened symlink-free skill discovery/staging, and credential-exposure guardrails) and `src/providers.ts` (lazy/progressive loading of `SKILL.md` plus `references/`/`scripts/`/`assets/`).

### 14. open-harness (`MaxGfeller/open-harness`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Compact 3-tier progressive skill-loading tool contract (`createSkillTool`: exposes only XML `<available_skills><skill><name>/<description>` metadata in the tool description, then returns `<skill_content>` body + base directory + `<skill_files>` auxiliary file index via `scanSkillFiles` on invocation), paired with composable `AsyncGenerator<AgentEvent>` runner middleware (`withRetry` guarding against retrying after `text.delta`/`tool.start` output, and `withCompaction` triggering token-budget compaction from `step.done` `lastInputTokens`).
- **Where to Look:** `packages/core/src/tools/skill.ts`, `packages/core/src/middleware/retry.ts`, `packages/core/src/middleware/compaction.ts`, and `packages/core/src/runner.ts` in `https://github.com/MaxGfeller/open-harness` (MIT License).
- **Target Module in Our Repo:** `src/providers.ts` (multi-turn `openai-compat` progressive skill tool + sibling `extraSkills` routing competition + composable retry middleware) and `src/grader-rubric.ts` / `src/blind-compare.ts` (token-aware compaction strategy replacing hard char truncation).

### 15. Community-curated agent lists (`awelist/awesome-ai-agents`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Unlicensed (`licenseInfo: null`) curated awesome-list Markdown directory (21 stars), not an executable library, SDK, or reusable architectural pattern.

---

## Batch Triage Summary Table

| Project | GitHub ID | Category | Verdict | 1-line Rationale |
|---|---|---|---|---|
| Daytona | `daytonaio/daytona` | `libraries-sdks` | `REJECT` | Archived (`2026-10-04`), repo stripped to README/assets after moving private; final open v0.190.0 is AGPL-3.0. |
| LiteLLM | `BerriAI/litellm` | `libraries-sdks` | `ADOPT` | Optional out-of-process MIT OpenAI-compat proxy (100+ providers, retries, caching) + token pricing JSON via `--base-url`. |
| deepagents | `langchain-ai/deepagents` | `libraries-sdks` | `ABSORB` | Progressive `SKILL.md` + `metadata.include_tools` gating, cache-preserving `ToolDisclosure`, and typed `BackendProtocol` errors/timeouts. |
| Composio | `ComposioHQ/composio` | `libraries-sdks` | `REJECT` | Heavy managed OAuth/SaaS toolkit suite (2,500+ app connectors) orthogonal to local `SKILL.md` evaluation. |
| smolagents | `huggingface/smolagents` | `libraries-sdks` | `REJECT` | Python-only code-as-action AST/remote executor misaligned with TS CLI/tool-call skill evals and superseded in-batch. |
| vercel/ai | `vercel/ai` | `libraries-sdks` | `ABSORB` | Async `harness-claude-code`/`harness-codex` CLI adapters, `Retry-After` backoff, credential redaction, and `diagnostics_channel` tracing. |
| pydantic-ai | `pydantic/pydantic-ai` | `libraries-sdks` | `ABSORB` | OTEL `SpanTree` trajectory/argument evaluators (`pydantic_evals`) and replay-safe checkpoint metric deduplication (`_durable_replay.py`). |
| E2B | `e2b-dev/E2B` | `libraries-sdks` | `ADOPT` | Optional Apache-2.0 Firecracker microVM sandbox backend (REST/CLI/peer JS SDK) closing OS isolation gap; competes with `agent-sandbox`. |
| strands-agents | `strands-agents/harness-sdk` | `libraries-sdks` | `ABSORB` | Streaming `DockerSandbox` (`executeStreaming`, `validateEnvKeys`, shell probing) and strict opt-in `OTEL_TRACES_EXPORTER` wiring. |
| Steel | `steel-dev/steel-browser` | `libraries-sdks` | `REJECT` | Headless Chrome stealth/proxy/CAPTCHA browser sandbox orthogonal to CLI/coding `SKILL.md` evaluation. |
| Cloudflare Agents | `cloudflare/agents` | `libraries-sdks` | `REJECT` | Coupled to Cloudflare Workers & Durable Objects runtime, mismatched for portable local/CI Node.js skill evaluation. |
| Agent Sandbox | `kubernetes-sigs/agent-sandbox` | `libraries-sdks` | `ADOPT` | Optional Apache-2.0 self-hosted K8s `Sandbox`/`SandboxWarmPool` backend (gVisor/Kata + `NetworkPolicy`); competes with E2B. |
| openai-agents-js | `openai/openai-agents-js` | `libraries-sdks` | `ABSORB` | Lazy `SkillsCapability` (`scripts`/`references`/`assets`, symlink checks), unified `SandboxClient`, and `mountSecurity.ts` credential gates. |
| open-harness | `MaxGfeller/open-harness` | `libraries-sdks` | `ABSORB` | Compact 3-tier XML/tool progressive skill loader (`createSkillTool`) and composable `AsyncGenerator` retry/compaction middleware. |
| Community-curated agent lists | `awelist/awesome-ai-agents` | `libraries-sdks` | `REJECT` | Unlicensed curated awesome-list link directory (21 stars), not a library or SDK. |
