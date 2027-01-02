# Batch Evaluation Results: `01-progressive-disclosure`

- **Batch ID:** `01-progressive-disclosure`
- **Category:** `progressive-disclosure` (Progressive disclosure harnesses)
- **Total Evaluated:** 7
- **Verdict Counts:** `ADOPT`: 0 | `ABSORB`: 3 | `REJECT`: 4

---

### 1. Headroom (`headroomlabs-ai/headroom`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Two deterministic, lossless-pointer compaction mechanisms (Apache-2.0; rejected for `ADOPT` because proxying the evaluated agent would distort benchmark token/prompt fidelity and require a Python 3.13 + Rust/ONNX daemon): (1) **Content-routed trace & log compaction** (`ContentRouter` dispatching to `LogCompressor` and `SmartCrusher`) using a language-aware stack-trace state machine (preserving blank lines inside Python tracebacks), conservative error dedupe (splitting on the first `:`/`=` and normalizing only trailing variable spans so distinct error types never collapse), and priority error/anomaly line scoring (`error`/`fail`/`timeout`/`abort`/`denied`); and (2) **Reversible CCR sentinels** (`<<ccr:HASH,KIND,SIZE>>` and `_ccr_dropped` markers) that replace repetitive JSON/log spans with content-addressed pointers back to cached originals so Layer B rubric judges preserve tail failures and exact verbatim quotes instead of blind 16k/8k-char truncation.
- **Where to Look:** `headroom/transforms/content_router.py`, `headroom/transforms/log_compressor.py`, `crates/headroom-core/src/transforms/log_compressor.rs`, `headroom/transforms/smart_crusher.py`, `crates/headroom-core/src/transforms/smart_crusher/`, `headroom/transforms/error_detection.py`, `crates/headroom-core/src/signals/`, `headroom/ccr/marker_resolution.py` (https://github.com/headroomlabs-ai/headroom)
- **Target Module in Our Repo:** `src/grader-rubric.ts` (`buildRubricPrompt` replacing hard `.slice(0, 16000)` / `.slice(0, 8000)` truncation while keeping `verifyRubricEvidence` verbatim quote verification intact), `src/blind-compare.ts` (`collectArtifactText` token-aware compaction), and `src/providers.ts` (future multi-turn tool-output budgeting)

### 2. context-mode (`mksglu/context-mode`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three clean-room architectural patterns *(verified license is `Elastic-2.0` / ELv2, which strictly disqualifies `ADOPT` and forbids code copying — reimplement the designs from scratch)*: (1) **Declarative multi-agent adapter table** (`ADAPTERS`: frozen `AdapterRow[]` mapping canonical tool names, lifecycle hook events, skill staging directories, and `decode`/`encode` codecs across Claude Code, Codex, Gemini CLI, OpenCode, and Copilot CLI); (2) **Zero-dependency `node:sqlite` WAL + FTS5 run/event store** using Node's built-in `DatabaseSync` with `PRAGMA busy_timeout` + `PRAGMA journal_mode = WAL`, append-only versioned migrations, a normalized `events` table with a partial unique cost-dedup index, and `porter unicode61` FTS5 chunk indexing; and (3) **Subprocess env & shell-policy hardening** via case-insensitive stripping of Node/Bun/Deno preload vars (`NODE_*_OPTIONS`, `NODE_REPL_EXTERNAL_MODULE`, `NODE_V8_COVERAGE`, `BUN_OPTIONS`, `DENO_OPTIONS`), code-point-safe UTF-8 byte capping with `node:string_decoder`, and shell-lexing command inspection (detecting inline interpreter flags like `python -c`/`node -e` and enforcing containment roots).
- **Where to Look:** `src/adapters/table.ts` (and `src/adapters/claude-code.ts`, `codex.ts`, `gemini.ts`, `opencode.ts`), `src/core/store/schema.ts`, `src/core/store/fts.ts`, `src/core/sandbox/env.ts`, `src/core/sandbox/cap.ts`, `src/core/policy/decide.ts`, `src/core/policy/lexer.ts` (https://github.com/mksglu/context-mode)
- **Target Module in Our Repo:** `src/providers.ts` (declarative adapter registry for Claude Code, Gemini CLI, OpenCode, Codex), `src/isolation.ts` (preload-var env scrubbing, containment-root checks, UTF-8-safe output caps), `src/grader-deterministic.ts` (shell-lexing policy assertions), and `src/evaluator.ts` & `src/benchmark.ts` (zero-dep `node:sqlite` WAL run-history store for cross-iteration `diff`)

### 3. awesome-cursorrules (`PatrickJS/awesome-cursorrules`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** CC0-1.0 static content bundle of Cursor `.mdc`/`.cursorrules` prompt files with no runtime, evaluation engine, or progressive-loading code; redundant with our existing 3-layout `SKILL.md` discovery and trigger contracts.

### 4. agents.md (`agentsmd/agents.md`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** MIT-licensed prose format convention and Next.js marketing/docs site with no parser, runtime, or algorithmic mechanism; `agent-skills-eval` already targets the `agentskills.io` `SKILL.md` spec and stages skills into `.agents`/`.codex`/`.claude`.

### 5. MCP-Zero (`xfey/MCP-Zero`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Two MIT-licensed progressive-disclosure and routing-benchmark patterns (Python research scripts + Azure OpenAI embeddings preclude `ADOPT`): (1) **Active agent-initiated two-stage hierarchical discovery** where the model emits structured capability requests (`<tool_assistant> server: ... tool: ... </tool_assistant>`) on demand, Stage 1 filters top-K skill/server candidates via `max(desc_sim, summary_sim)`, and Stage 2 ranks inner resources/scripts/tools via the joint multiplicative score `(server_score * tool_score) * max(server_score, tool_score)` (adaptable to zero-dep BM25/TF-IDF or optional embeddings for 3-tier `SKILL.md` + `references/`/`scripts/`/`assets/` loading); and (2) **Position-controlled needle-in-a-haystack distractor routing evaluation**, which varies distractor pool size (`sample_size`) and target `position_index` to measure skill routing precision/recall and position bias under competing sibling skills.
- **Where to Look:** `MCP-zero/matcher.py` (`extract_tool_assistant`, `match_servers`, `match_tools`), `MCP-zero/prompt_guide/system_ours_mcptools.prompt`, `MCP-zero/experiment_mcptools.py`, `MCP-zero/sampler.py` (https://github.com/xfey/MCP-Zero)
- **Target Module in Our Repo:** `src/providers.ts` (3-tier progressive `SKILL.md` + on-demand `references/`/`scripts/`/`assets/` loading in `openai-compat`), `src/isolation.ts` (staging competing sibling `extraSkills`), and `src/evaluator.ts` (live trigger & negative-control routing evals with randomized distractor pool positions)

### 6. ToolGen (`Reason-Wang/ToolGen`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Unlicensed (`licenseInfo: null`, no `LICENSE` file) academic LLM weight fine-tuning pipeline that virtualizes 47k tools into learned vocabulary tokens; incompatible paradigm with evaluating off-the-shelf models/CLIs against `SKILL.md` prompts.

### 7. ToolRAG (`antl3x/ToolRAG`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Stale `0.0.2-beta.2` prototype (last committed Mar 2025, `"test": "echo \"No tests yet\""`, committed binary `toolreg.db`) pulling 9 heavy runtime dependencies (`@libsql/client`, `sqlite-vec`, `sqlite3`, `openai`, `@google-cloud/vertexai`, `winston`, `zod`) for flat cosine tool search; violates zero-dep core and offers no pattern beyond `MCP-Zero`.

---

## Batch Triage Summary Table

| Project | GitHub ID | Category | Verdict | 1-line Rationale |
|---|---|---|---|---|
| Headroom | `headroomlabs-ai/headroom` | `progressive-disclosure` | `ABSORB` | Absorb content-routed log/JSON compaction + reversible CCR markers into `src/grader-rubric.ts` & `src/blind-compare.ts` to replace blind 16k/8k-char truncation. |
| context-mode | `mksglu/context-mode` | `progressive-disclosure` | `ABSORB` | Elastic-2.0 blocks ADOPT/copying; clean-room absorb declarative multi-CLI adapter table, zero-dep `node:sqlite` WAL+FTS5 store, and env/shell-lexing sandbox hardening. |
| awesome-cursorrules | `PatrickJS/awesome-cursorrules` | `progressive-disclosure` | `REJECT` | Static CC0-1.0 collection of Cursor `.mdc` rule files with no runtime or mechanism beyond our existing `SKILL.md` discovery. |
| agents.md | `agentsmd/agents.md` | `progressive-disclosure` | `REJECT` | Prose format spec + Next.js docs site with no executable parser or algorithm; redundant with our `SKILL.md` staging. |
| MCP-Zero | `xfey/MCP-Zero` | `progressive-disclosure` | `ABSORB` | Absorb active `<tool_assistant>` 2-stage hierarchical skill/resource discovery and position-controlled distractor-pool routing evals into `src/providers.ts` & `src/evaluator.ts`. |
| ToolGen | `Reason-Wang/ToolGen` | `progressive-disclosure` | `REJECT` | Unlicensed academic LLM weight-training pipeline (tool-token fine-tuning); incompatible with evaluating off-the-shelf models/CLIs. |
| ToolRAG | `antl3x/ToolRAG` | `progressive-disclosure` | `REJECT` | Abandoned `0.0.2-beta.2` prototype with zero tests and 9 heavy native/cloud runtime deps for basic flat embedding search; superseded by `MCP-Zero`. |
