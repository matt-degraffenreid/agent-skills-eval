# Batch Evaluation Results: `07-frameworks-part2`

- **Batch ID:** `07-frameworks-part2`
- **Category:** `frameworks` (Frameworks — part2)
- **Total Evaluated:** 13
- **Verdict Counts:** `ADOPT`: 1 | `ABSORB`: 3 | `REJECT`: 9

---

### 1. letta (`letta-ai/letta`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Live inspection shows the default `main` branch is now a documentation stub with no source code (the retired V1 stateful-agent server moved to the `archive` branch and active harness development moved to `letta-ai/letta-code`); also targets persistent chatbot memory servers rather than `SKILL.md` evaluation.

### 2. Google ADK (`google/adk-python`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Four directly transferable Apache-2.0 mechanisms (Python SDK + Google/Vertex ecosystem dependencies preclude `ADOPT`): (1) **3-tier `agentskills.io` progressive disclosure toolset** (`SkillToolset` exposing `ListSkillsTool`, `SearchSkillsTool`, `LoadSkillTool`, `UnloadSkillTool`, `LoadSkillResourceTool` with `_validate_relative_resource_path` traversal validation, and `RunSkillScriptTool` with `_SkillScriptCodeExecutor`, 300s default timeout, and 16 MiB `_MAX_SKILL_PAYLOAD_BYTES` cap, paired with strict kebab/snake `Frontmatter` L1 validation); (2) **Tool-trajectory & multi-run evaluation engine** (`TrajectoryEvaluator` comparing tool call sequences via `EXACT`, `IN_ORDER`, and `ANY_ORDER` match types with an `ignore_args` toggle, `_tool_parameter_match_evaluator.py`, multi-run aggregation in `_multi_run_aggregation_methods.py`, and `request_intercepter_plugin.py` for capture/replay); (3) **GEPA reflective prompt optimizer** (`GepaRootAgentPromptOptimizer` + `_gepa_utils.py` + `LocalEvalSampler`) replacing greedy 1-edit hill-climbing with reflective Pareto optimization; and (4) **Local SQLite OTEL `gen_ai.*` span exporter** (`SqliteSpanExporter` + `_stable_semconv.py` / `_experimental_semconv.py`).
- **Where to Look:** `src/google/adk/tools/skill_toolset.py`, `src/google/adk/skills/models.py`, `src/google/adk/skills/prompt.py`, `src/google/adk/skills/_utils.py`, `src/google/adk/evaluation/trajectory_evaluator.py`, `src/google/adk/evaluation/_tool_parameter_match_evaluator.py`, `src/google/adk/evaluation/_multi_run_aggregation_methods.py`, `src/google/adk/evaluation/request_intercepter_plugin.py`, `src/google/adk/optimization/gepa_root_agent_prompt_optimizer.py`, `src/google/adk/telemetry/sqlite_span_exporter.py`, `src/google/adk/telemetry/_stable_semconv.py` (https://github.com/google/adk-python)
- **Target Module in Our Repo:** `src/providers.ts` (3-tier progressive `SKILL.md` + `references/`/`scripts/`/`assets/` tool loop and request interception), `src/grader-deterministic.ts` (`EXACT`/`IN_ORDER`/`ANY_ORDER` tool trajectory + argument matchers), `src/benchmark.ts` & `src/types/index.ts` (multi-run aggregation + OTEL `gen_ai.*` SQLite span storage), `src/tuner.ts` (GEPA-style reflective Pareto prompt optimization), and `src/maturity.ts` (strict L1 frontmatter validation)

### 3. rasa (`RasaHQ/rasa`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Maintenance-mode (`3.6.x`) Apache-2.0 Python NLU/dialogue-management chatbot and voice stack (forward CALM development lives in proprietary Rasa Pro); completely mismatched conversational-bot paradigm with no transferable `SKILL.md` eval or harness mechanisms.

### 4. botpress (`botpress/botpress`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** MIT-licensed CLI/SDK and integration kit for the managed Botpress Cloud visual customer-support chatbot platform (self-hosted v12 officially sunset); our repo explicitly excludes low-code visual bot builders and hosted chatbot suites.

### 5. R2R (`ehl-markets/R2R`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** MIT-licensed Python/Postgres/Docker production RAG ingestion and hybrid vector/knowledge-graph retrieval suite with broken documentation (`404` site-wide); explicitly out of scope for a zero-dep `SKILL.md` evaluation harness.

### 6. agent-squad (`2FastLabs/agent-squad`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Apache-2.0 multi-agent chatbot intent-routing framework (AWS Bedrock/Lex/Lambda/DynamoDB focus); live inspection of `typescript/src/agentOverlapAnalyzer.ts` and `typescript/src/classifiers/classifier.ts` shows its only potentially relevant utility is a trivial ~80-line `natural`/`stopword` TF-IDF overlap script containing an index-shift bug (`otherDescriptions.indexOf(...)` indexed into `agentNames`), offering no unique mechanism worth absorbing.

### 7. AgentVerse (`OpenBMB/AgentVerse`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Stale (last pushed Sep 2024) Apache-2.0 academic multi-LLM role-play simulation framework (`Recovery: none`, delegates tools to external XAgent ToolServer) with no sandboxing, eval, or prompt-tuning pattern applicable to `SKILL.md` benchmarking.

### 8. youtu-agent (`TencentCloudADP/youtu-agent`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Two verified pure-MIT patterns (`LICENSE` is standard MIT with a Tencent copyright header, resolving the catalog's `unknown` flag; Python-only runtime with heavy eval/DB stack precludes `ADOPT`): (1) **Training-Free GRPO prompt/experience optimization** (`TrainingFreeGRPO` + `ExperienceUpdater`), which runs multiple rollouts per task, filters exclusively to *partially correct* rollout groups (`0 < avg_score < 1`) where both succeeding and failing trajectories exist, summarizes each trajectory (`_single_rollout_summary`), extracts contrastive group-relative semantic advantages (`_group_advantage`), and applies structured batch edits (`_group_update` → `_batch_update`) to a persistent experiential instruction bank with zero weight updates; and (2) **Decoupled 4-stage resumable benchmark execution** (`BaseBenchmark`: `preprocess → rollout → judge → stat`) using separate `asyncio.Semaphore` pools for execution (`config.concurrency`) vs. LLM judging (`config.judge_concurrency`) persisted per-sample via `DBDataManager`.
- **Where to Look:** `utu/practice/training_free_grpo.py`, `utu/practice/experience_updater.py`, `utu/practice/rollout_manager.py`, `utu/practice/README.md`, `utu/eval/benchmarks/base_benchmark.py`, `utu/eval/data/db_data_manager.py` (https://github.com/TencentCloudADP/youtu-agent)
- **Target Module in Our Repo:** `src/tuner.ts` (contrastive multi-trial group-advantage prompt mutation with persistent experience/rejected-mutation memory replacing greedy 1-edit hill-climbing) and `src/evaluator.ts` (separate bounded concurrency pools for trial execution vs. Layer B LLM judging with per-sample checkpoint/resume)

### 9. Bee Agent Framework (`i-am-bee/beeai-framework`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three TypeScript-native Apache-2.0 mechanisms (full multi-agent framework pulling `remeda`, `zod`, and provider SDKs precludes `ADOPT` into our zero-dep core): (1) **Declarative tool-trajectory constraint rules** (`ConditionalRequirement` supporting `forceAtStep`, `onlyBefore`, `onlyAfter`, `forceAfter`, `minInvocations`, `maxInvocations`, `onlySuccessInvocations`, `consecutiveAllowed`, and `customChecks`) directly adaptable as Layer A declarative trajectory assertions beyond flat `tool_called`; (2) **Middleware-interceptable `RunContext` (`AsyncLocalStorage` + `AbortController` + `start`/`success`/`error` event hooks + `FileCache`)** allowing middleware to short-circuit execution with cached/mocked outputs or abort mid-stream — a clean TypeScript blueprint for VCR record/replay and mock tool harnesses; and (3) **Coordinated `Retryable` with `RunStrategy` (`THROW_IMMEDIATELY`, `SETTLE_ROUND`, `SETTLE_ALL`) and `TokenMemory`** for group-cancellable 429/5xx exponential-backoff retries and token-budgeted message trimming.
- **Where to Look:** `typescript/src/agents/requirement/requirements/conditional.ts`, `typescript/src/context.ts`, `typescript/src/middleware/trajectory.ts`, `typescript/src/cache/fileCache.ts`, `typescript/src/internals/helpers/retryable.ts`, `typescript/src/memory/tokenMemory.ts` (https://github.com/i-am-bee/beeai-framework)
- **Target Module in Our Repo:** `src/grader-deterministic.ts` (declarative ordering/cardinality/success-only tool trajectory assertions), `src/providers.ts` & `src/evaluator.ts` (`Retryable` backoff with `AbortSignal` pool strategies + middleware VCR record/replay hooks), and `src/grader-rubric.ts` (`TokenMemory`-style token-aware compaction)

### 10. AgentStack (`agentstack-ai/AgentStack`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Stale (last pushed Jul 2025) MIT Python CLI project scaffolder generating boilerplate for CrewAI/LangGraph/Swarm with `agents.yaml`/`tasks.yaml` and AgentOps templates; adds no reusable evaluation runtime or novel isolation mechanism.

### 11. AgentSilex (`howl-anderson/agentsilex`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Minimal ~300 LOC MIT educational Python loop on top of LiteLLM; live inspection of `src/agentsilex/evaluation/metric_evaluators/tool_trajectory_evaluator.py` and `src/agentsilex/callbacks.py` confirms its exact-match trajectory check and 2-turn dialog slicer are strictly superseded by `google/adk-python` and `i-am-bee/beeai-framework`.

### 12. Ailoy (`brekkylab/ailoy`)
- **Verdict:** `ADOPT`
- **Confidence:** `Medium`
- **Integration Surface:** Optional Node.js native plugin / external provider & sandbox adapter (`@brekkylab/ailoy` + `@brekkylab/virtx` loaded lazily via optional peer dependency or out-of-process `provider=command` wrapper, keeping the zero-dep core intact).
- **License & Stack Compatibility:** Both `brekkylab/ailoy` and its microVM runtime `brekkylab/virtx` are live-verified `Apache-2.0` (fully compatible with our `Apache-2.0` repo). Ships prebuilt NAPI-RS Node.js binaries (`@brekkylab/ailoy` v0.4.0) for Linux x86_64/arm64, macOS arm64, and Windows x86_64; note `bindings/node/package.json` requires `engines.node >= 22` (vs. our `>= 20` core), reinforcing optional-adapter isolation.
- **Replaces / Adds:** Closes Priority Gap #1 and Priority Gap #2 simultaneously: adds Docker-free per-trial Linux microVM isolation via `@brekkylab/virtx` in `src/isolation.ts` (replacing host-only directory/env scrubbing for untrusted skill trials) and adds an optional sandboxed multi-turn provider in `src/providers.ts` with native `SKILL.md` frontmatter progressive disclosure (`src/agent/skill.rs` rendering `<available_skills>` XML for Anthropic models and Markdown otherwise), `ToolPreHook`/`ToolPostHook`/`TurnHook` trajectory interception, cache-aware `TokenUsage`, and Claude/Codex/Gemini CLI-login + direct API backends.
- **Adoption Risk:** Early pre-1.0 maturity (`v0.4.0`, 345 stars, explicit README warning of breaking API changes after the `0.2→0.3` rewrite), requires `Node >= 22` and host virtualization (`/dev/kvm` on Linux, Hypervisor.framework on macOS, WHPX on Windows — unavailable in unprivileged nested CI containers), and runs its own agent loop (evaluating unmodified external CLIs like `claude`/`codex` verbatim inside a microVM requires adopting `@brekkylab/virtx` directly as the sandbox layer).

### 13. SuperAgentX (`superagentxai/superagentx`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** MIT Python multi-agent DAG/Playwright orchestrator with no local execution sandboxing whose touted policy governance (`superagentx/policy/client.py`) merely HTTP-POSTs payloads to an external `PLATFORM_URL/api/v1/evaluate` service; offers no transferable mechanism for `agent-skills-eval`.

---

## Batch Triage Summary Table

| Project | GitHub ID | Category | Verdict | 1-line Rationale |
|---|---|---|---|---|
| letta | `letta-ai/letta` | `frameworks` | `REJECT` | Default branch is now a docs stub (retired V1 server on `archive` branch; active code moved to `letta-ai/letta-code`). |
| Google ADK | `google/adk-python` | `frameworks` | `ABSORB` | Absorb `SkillToolset` 3-tier `SKILL.md` progressive disclosure, `TrajectoryEvaluator` (`EXACT`/`IN_ORDER`/`ANY_ORDER`), GEPA optimizer, and SQLite OTEL `gen_ai.*` span exporter. |
| rasa | `RasaHQ/rasa` | `frameworks` | `REJECT` | Maintenance-mode (`3.6.x`) Python NLU/dialogue chatbot & voice stack (CALM moved to commercial Rasa Pro); wrong domain. |
| botpress | `botpress/botpress` | `frameworks` | `REJECT` | Low-code visual customer-support chatbot SDK/CLI for managed Botpress Cloud (self-hosted v12 sunset); explicitly out of scope. |
| R2R | `ehl-markets/R2R` | `frameworks` | `REJECT` | Heavy Python/Postgres/Docker production RAG suite with dead docs site (`404`); out of scope for `SKILL.md` evaluation. |
| agent-squad | `2FastLabs/agent-squad` | `frameworks` | `REJECT` | AWS-centric multi-agent chatbot router; its `agentOverlapAnalyzer.ts` is a trivial buggy TF-IDF script with no unique mechanism to steal. |
| AgentVerse | `OpenBMB/AgentVerse` | `frameworks` | `REJECT` | Stale (Sep 2024) academic multi-LLM simulation framework (`Recovery: none`, external ToolServer); irrelevant to skill evals. |
| youtu-agent | `TencentCloudADP/youtu-agent` | `frameworks` | `ABSORB` | Verified MIT; absorb Training-Free GRPO contrastive group-advantage prompt optimization (`utu/practice/`) and dual-semaphore resumable benchmark pipeline (`utu/eval/`). |
| Bee Agent Framework | `i-am-bee/beeai-framework` | `frameworks` | `ABSORB` | TypeScript-native Apache-2.0; absorb `ConditionalRequirement` trajectory rules, `RunContext`/`FileCache` middleware VCR hooks, `Retryable` backoff strategies, and `TokenMemory`. |
| AgentStack | `agentstack-ai/AgentStack` | `frameworks` | `REJECT` | Stale (Jul 2025) Python CLI project scaffolder for CrewAI/LangGraph/Swarm; no reusable runtime or novel isolation pattern. |
| AgentSilex | `howl-anderson/agentsilex` | `frameworks` | `REJECT` | ~300 LOC educational Python LiteLLM wrapper whose exact-match trajectory evaluator and 2-turn callback are superseded by Google ADK and BeeAI. |
| Ailoy | `brekkylab/ailoy` | `frameworks` | `ADOPT` | Optional Apache-2.0 Node.js/NAPI adapter (`@brekkylab/ailoy` + `@brekkylab/virtx`) adding Docker-free per-trial Linux microVM isolation, `SKILL.md` progressive disclosure, and multi-provider CLI/API execution. |
| SuperAgentX | `superagentxai/superagentx` | `frameworks` | `REJECT` | Python multi-agent DAG/Playwright orchestrator without local sandboxing whose policy engine merely calls an external HTTP `PLATFORM_URL`. |
