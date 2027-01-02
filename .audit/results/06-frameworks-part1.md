# Batch Evaluation Results: `06-frameworks-part1`

- **Batch ID:** `06-frameworks-part1`
- **Category:** `frameworks` (Frameworks — part 1)
- **Total Evaluated:** 14
- **Verdict Counts:** `ADOPT`: 0 | `ABSORB`: 5 | `REJECT`: 9

---

### 1. n8n (`n8n-io/n8n`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Bloated 400+-node visual workflow automation suite under an incompatible Fair-code Sustainable Use License (+ proprietary `.ee.` enterprise files) with no unique transferable mechanism for a zero-dep `SKILL.md` evaluation harness.

### 2. AutoGPT (`Significant-Gravitas/AutoGPT`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Heavy visual autonomous-agent platform (`autogpt_platform/` is Polyform Shield licensed, incompatible for `ADOPT`); its MIT-licensed `local_executor` runs unrestricted host shell commands without sandboxing, and `classic/direct_benchmark` adds no capability beyond our existing eval harness.

### 3. Dify (`langgenius/dify`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Monolithic low-code visual workflow and RAG app platform (live `LICENSE` is Apache-2.0, updated from the catalog's fair-code note); its `api/core/llm_generator/prompts.py` prompt modifier is a single-shot rewrite template strictly weaker than our closed-loop Pareto + holdout tuner in `src/tuner.ts`.

### 4. langflow (`langflow-ai/langflow`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** MIT-licensed low-code visual DAG UI for LangChain/LangGraph flows that executes arbitrary Python directly in the host process with no sandboxing and offers no novel pattern for `agent-skills-eval`.

### 5. langchain (`langchain-ai/langchain`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Two MIT-licensed execution-reliability patterns (rejected for `ADOPT` as a heavy Python kitchen-sink framework): (1) **Dual-path Structured Output with Validation-Error Feedback** (`ProviderStrategy` for native strict JSON Schema enforcement, `ToolStrategy` fallback for artificial tool-call extraction, and `AutoStrategy` selection) that catches `StructuredOutputValidationError` / `MultipleStructuredOutputsError` and feeds schema errors back for bounded self-correction (`handle_errors`); and (2) **Composable Retry & Structured Context-Compaction Middleware** (`ModelRetryMiddleware` + shared `_retry.py` exponential backoff/jitter with `on_failure: "error" | "continue"` semantics, plus `SummarizationMiddleware`'s 4-section checklist compaction: `SESSION INTENT`, `SUMMARY`, `ARTIFACTS`, `NEXT STEPS`).
- **Where to Look:** `libs/langchain_v1/langchain/agents/structured_output.py`, `libs/langchain_v1/langchain/agents/middleware/model_retry.py`, `libs/langchain_v1/langchain/agents/middleware/_retry.py`, `libs/langchain_v1/langchain/agents/middleware/summarization.py` (https://github.com/langchain-ai/langchain)
- **Target Module in Our Repo:** `src/providers.ts` (429/5xx retry/backoff with jitter, `response_format` strict schema binding with tool-call fallback, and multi-turn tool-loop context compaction), `src/grader-rubric.ts` & `src/blind-compare.ts` (schema-enforced judge responses), and `src/tuner.ts` (validated mutation JSON output)

### 6. browser-use (`browser-use/browser-use`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** MIT-licensed Python CDP browser-automation harness whose DOM/browser-action domain does not match CLI/API `SKILL.md` evaluation and whose OSS core lacks process sandboxing (domain allowlist only).

### 7. Flowise (`FlowiseAI/Flowise`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Archived (`2026-08-16`) drag-and-drop low-code LangChain UI suite with commercial `enterprise/` license carve-outs and no unique transferable mechanism for `agent-skills-eval`.

### 8. llama-index (`run-llama/llama_index`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** MIT-licensed Python document-indexing and RAG framework whose retrieval/pairwise/guideline evaluators (`evaluation/`) are redundant with our Layer B rubric judge and blind SxS, and whose workflow primitives are superseded by `langgraph`.

### 9. langgraph (`langchain-ai/langgraph`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Two MIT-licensed durable-execution mechanisms (rejected for `ADOPT` as a Python graph runtime): (1) **SQLite Checkpoint + Pending-Writes + Delta History Persistence** (`SqliteSaver` + `_delta.py` storing snapshots keyed by `(thread_id, checkpoint_ns, checkpoint_id)`, recording partial parallel task `writes` separately from committed checkpoints, and exposing `Durability` modes `"sync" | "async" | "exit"`) enabling deterministic mid-suite resume without re-running completed `(eval, trial, arm)` cells; and (2) **Declarative Per-Task Execution Policies** (`RetryPolicy` with exponential backoff, max interval, jitter, and exception predicate; dual-clock `TimeoutPolicy` separating hard wall-clock `run_timeout` from progress-refreshed `idle_timeout`; and content-addressed `CachePolicy` with deterministic key hashing and TTL).
- **Where to Look:** `libs/langgraph/langgraph/types.py`, `libs/langgraph/langgraph/pregel/_retry.py`, `libs/langgraph/langgraph/_internal/_retry.py`, `libs/langgraph/langgraph/_internal/_cache.py`, `libs/checkpoint-sqlite/langgraph/checkpoint/sqlite/__init__.py`, `libs/checkpoint-sqlite/langgraph/checkpoint/sqlite/_delta.py` (https://github.com/langchain-ai/langgraph)
- **Target Module in Our Repo:** `src/evaluator.ts` (checkpoint/resume across `cases×trials×arms`, bounded parallel execution, and content-addressed VCR result caching), `src/isolation.ts` (preserving `trialDir` artifacts across resumes instead of unconditional wipes), and `src/providers.ts` (dual wall-clock + idle timeouts and 429/5xx retry policy)

### 10. agno (`agno-agi/agno`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Four Apache-2.0 evaluation and skill-validation mechanisms (rejected for `ADOPT` as a Python AgentOS FastAPI suite): (1) **Execution-Matched Tool-Call Reliability & Argument Validation** (`ReliabilityEval` grades `expected_tool_calls` and per-tool `expected_tool_call_arguments`—supporting single-call dicts or multi-call lists—against *clean executions* where `not tool_call_error and not is_paused` instead of raw model requests, while annotating refused/errored attempts in `missing_tool_calls` so retries that eventually succeed pass); (2) **Per-Call Cryptographic Nonce Fencing for Judges** (`fence_untrusted` wraps untrusted agent outputs in `secrets.token_hex(16)` delimiters with inline untrusted-data instructions so evaluated skills cannot prompt-inject LLM judges); (3) **Strict Signature-Validated Tool Mocks** (`ToolMocks` with `allow_unmocked=False` validates arguments against the target tool's signature without executing the real entrypoint); and (4) **Offline Cross-Run Suite Diffing & Agent Skills Frontmatter Validation** (`comparison.py` classifies per-case `improved | regressed | unchanged | changed | added | removed` deltas from saved snapshots; `skills/validator.py` enforces NFKC normalization, 64-char lowercase hyphenated name rules, and allowed `SKILL.md` frontmatter keys).
- **Where to Look:** `libs/agno/agno/eval/reliability.py`, `libs/agno/agno/scorer/_fence.py`, `libs/agno/agno/scorer/judge.py`, `libs/agno/agno/tools/_mocks.py`, `libs/agno/agno/eval/comparison.py`, `libs/agno/agno/skills/validator.py` (https://github.com/agno-agi/agno)
- **Target Module in Our Repo:** `src/grader-deterministic.ts` (execution-matched tool-call & argument assertions), `src/grader-rubric.ts` & `src/blind-compare.ts` (per-call nonce-fenced untrusted transcript wrapping), `src/benchmark.ts` & `src/cli.ts` (cross-iteration snapshot `diff` classification), `src/maturity.ts` (strict `SKILL.md` frontmatter/name validation), and `src/providers.ts` / new `src/mcp.ts` (deterministic strict tool-mock harness)

### 11. mastra (`mastra-ai/mastra`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Four TypeScript-native Apache-2.0 mechanisms *(verified `LICENSE.md` + `ee/LICENSE`: all core packages outside `ee/` are Apache-2.0; catalog's `Elastic-2.0` tag is stale; rejected for `ADOPT` because `@mastra/core` is a heavy multi-package runtime violating our zero-dep core)*: (1) **Zero-Container Native OS Sandboxing** (`seatbelt.ts` generates inline `-p` macOS `sandbox-exec` SBPL profiles with `realpathSync` canonicalization and write-allowlisted workspace paths; `bubblewrap.ts` builds Linux `bwrap` namespace args with read-only system bind mounts; `local-sandbox.ts` enforces strict `SAFE_MOUNT_PATH` validation); (2) **Stateless On-Demand Progressive Skill Tools** (`createSkillTools` exposes `skill`, `skill_search`, and `skill_read` where `formatSkillActivation` returns `SKILL.md` instructions plus enumerated `references/`, `scripts/`, and `assets/` paths on demand so skills survive context compaction); (3) **OpenTelemetry `gen_ai.*` v1.41 Span & Usage Mapping** (`gen-ai-semantics.ts` maps model/tool/agent/MCP spans and cache/reasoning token counters to OTel GenAI semantic convention attributes); and (4) **Incremental Patch-Journal Checkpointing with Stub Eviction** (`run-journal.ts` writes only changed step results and state diffs, compacting to a full state snapshot when accumulated patch bytes exceed state size, and evicts/hydrates completed step payloads via `WeakSet` stubs).
- **Where to Look:** `packages/core/src/workspace/sandbox/native-sandbox/seatbelt.ts`, `packages/core/src/workspace/sandbox/native-sandbox/bubblewrap.ts`, `packages/core/src/workspace/sandbox/local-sandbox.ts`, `packages/core/src/workspace/skills/tools.ts`, `observability/otel-exporter/src/gen-ai-semantics.ts`, `packages/core/src/workflows/run-journal.ts` (https://github.com/mastra-ai/mastra)
- **Target Module in Our Repo:** `src/isolation.ts` (native macOS Seatbelt + Linux Bubblewrap sandbox backends with zero external dependencies), `src/providers.ts` (stateless 3-tier progressive `SKILL.md` + `references/`/`scripts/`/`assets/` tool loading), `src/benchmark.ts` & `src/types/index.ts` (OTel `gen_ai.*` span and cache/reasoning token telemetry), and `src/evaluator.ts` (incremental patch-journal checkpointing for large suites)

### 12. semantic-kernel (`microsoft/semantic-kernel`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** MIT-licensed C#-primary enterprise plugin/planner SDK whose filter middleware and Python OTel diagnostics (`model_diagnostics/`) are heavier and strictly superseded for our TypeScript codebase by Mastra's native TS `gen-ai-semantics.ts` and LangChain/Haystack's cleaner hooks.

### 13. Haystack (`deepset-ai/haystack`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three self-contained Apache-2.0 agent-harness hook and snapshot patterns (rejected for `ADOPT` as a Python RAG/pipeline framework): (1) **Fence-Stripping `StructuredOutputHook` with Bounded Self-Correction** (runs at `on_exit`, strips wrapping markdown code fences like ```` ```json ```` before JSON + schema validation, and appends a corrective user message detailing the exact parse/schema error while decrementing `max_agent_steps` so both native-schema and non-native providers converge reliably); (2) **Active `TokenBudgetHook` with Remaining-Step & Tool-Allowance Reminders** (checks cumulative token usage at `before_llm` to stop with `token_budget_exceeded` and injects concise warnings when steps or per-tool budgets are nearly exhausted); and (3) **Validated JSON Breakpoint Snapshots & Two-Tier `SkillInfo` Catalog** (`breakpoint.py` validates saved JSON snapshots against the current execution graph before resuming; `SkillInfo(name, description)` + `file_system/skill_store.py` decouples lightweight skill listing from on-demand body/file loading).
- **Where to Look:** `haystack/hooks/structured_output/hooks.py`, `haystack/hooks/budget/hooks.py`, `haystack/core/pipeline/breakpoint.py`, `haystack/dataclasses/skill_info.py`, `haystack/skill_stores/file_system/skill_store.py` (https://github.com/deepset-ai/haystack)
- **Target Module in Our Repo:** `src/grader-rubric.ts`, `src/blind-compare.ts`, & `src/tuner.ts` (code-fence stripping + bounded schema-validation repair loop), `src/providers.ts` (multi-turn token/step/tool-allowance budget enforcement + lightweight `SkillInfo` catalog), and `src/evaluator.ts` (graph/suite-validated JSON checkpoint snapshot resume)

### 14. Stagehand (`browserbase/stagehand`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** MIT-licensed TypeScript browser-automation SDK tightly coupled to CDP/Playwright/Browserbase RPC; its browser-specific `packages/evals/scoring.ts` (`exactMatch`, `passRate`, `errorMatch`) is simpler than what `agent-skills-eval` already implements.

---

## Batch Triage Summary Table

| Project | GitHub ID | Category | Verdict | 1-line Rationale |
|---|---|---|---|---|
| n8n | `n8n-io/n8n` | `frameworks` | `REJECT` | Bloated Fair-code (Sustainable Use License) visual workflow suite with incompatible license and no unique mechanism for `agent-skills-eval`. |
| AutoGPT | `Significant-Gravitas/AutoGPT` | `frameworks` | `REJECT` | Heavy Polyform-Shield visual platform; MIT `local_executor` runs unsandboxed host shell and `classic/direct_benchmark` adds nothing new. |
| Dify | `langgenius/dify` | `frameworks` | `REJECT` | Monolithic low-code visual workflow/RAG platform (Apache-2.0) whose single-shot prompt modifier is weaker than our Pareto + holdout tuner. |
| langflow | `langflow-ai/langflow` | `frameworks` | `REJECT` | Low-code visual DAG UI for LangChain with unsandboxed host Python execution and no novel pattern for `agent-skills-eval`. |
| langchain | `langchain-ai/langchain` | `frameworks` | `ABSORB` | Absorb `ProviderStrategy`/`ToolStrategy` structured-output fallback + retry middleware (`_retry.py`) + 4-section context compaction into `src/providers.ts` & judges. |
| browser-use | `browser-use/browser-use` | `frameworks` | `REJECT` | Python CDP browser-automation agent; domain mismatch with CLI/API `SKILL.md` evals and lacks OSS process sandboxing. |
| Flowise | `FlowiseAI/Flowise` | `frameworks` | `REJECT` | Archived (`2026-08-16`) low-code drag-and-drop LangChain UI with enterprise license carve-outs and no unique transferable mechanism. |
| llama-index | `run-llama/llama_index` | `frameworks` | `REJECT` | Python RAG/indexing framework whose evaluators duplicate our Layer B rubric + blind SxS and whose workflows are superseded by `langgraph`. |
| langgraph | `langchain-ai/langgraph` | `frameworks` | `ABSORB` | Absorb SQLite checkpoint + pending-writes delta resume and `RetryPolicy`/`TimeoutPolicy` (`run_timeout`+`idle_timeout`)/`CachePolicy` into `src/evaluator.ts` & `src/providers.ts`. |
| agno | `agno-agi/agno` | `frameworks` | `ABSORB` | Absorb execution-matched tool/arg reliability evals, per-call nonce-fenced judge prompts, strict `ToolMocks`, snapshot diffing, and `SKILL.md` validator. |
| mastra | `mastra-ai/mastra` | `frameworks` | `ABSORB` | Apache-2.0 core (outside `ee/`); absorb TS native Seatbelt/Bubblewrap sandboxing, stateless progressive `skill` tools, OTel `gen_ai.*` mapping, and patch-journal checkpointing. |
| semantic-kernel | `microsoft/semantic-kernel` | `frameworks` | `REJECT` | Heavy C#-primary enterprise plugin/planner SDK whose filters and OTel telemetry are superseded for TS by Mastra and LangChain/Haystack. |
| Haystack | `deepset-ai/haystack` | `frameworks` | `ABSORB` | Absorb fence-stripping `StructuredOutputHook` repair loop, active `TokenBudgetHook` reminders, validated JSON breakpoint snapshots, and `SkillInfo` catalog. |
| Stagehand | `browserbase/stagehand` | `frameworks` | `REJECT` | TypeScript CDP/Playwright browser-automation SDK whose domain does not match `SKILL.md` evals and whose `scoring.ts` is simpler than ours. |
