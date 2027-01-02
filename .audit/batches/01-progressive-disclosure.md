# Batch Manifest: `01-progressive-disclosure`

- **Category:** `progressive-disclosure` — Progressive disclosure harnesses
- **Project Count:** 7 (deep-dives: 6, archived: 0, unknown license: 1)
- **Source Snapshot:** `RyanAlberts/best-of-Agent-Harnesses` @ `50e8fcd02e9902a95e226ccd979971105f4924c0` (stars captured `2026-12-27`, catalog SHA-256 `1615a9c6d058f1cebbfe71b3fbe9bd670af1ae9dac0f5b136d2afd1ac5c0dd61`)
- **Result Target:** `.audit/results/01-progressive-disclosure.md`

---

## 1. Headroom (`headroomlabs-ai/headroom`)
- **Name:** Headroom
- **GitHub ID:** `headroomlabs-ai/headroom`
- **URL:** https://github.com/headroomlabs-ai/headroom
- **Category:** `progressive-disclosure` / Progressive disclosure harnesses
- **Stars:** 82,663
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (compression library/proxy/MCP server)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp, rag
- **Description:** Compresses tool outputs, logs, files, and RAG chunks with content-aware compressors before they reach the model—claimed 20% fewer tokens for coding agents and 60–95% fewer for JSON, same answers. Ships as a library, HTTP proxy, or MCP server, so it drops in front of whatever harness you already run.
- **Example:** [Project README](https://github.com/headroomlabs-ai/headroom#readme)

## 2. context-mode (`mksglu/context-mode`)
- **Name:** context-mode
- **GitHub ID:** `mksglu/context-mode`
- **URL:** https://github.com/mksglu/context-mode
- **Category:** `progressive-disclosure` / Progressive disclosure harnesses
- **Stars:** 44,832
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (output sandboxing, cross-platform)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `restricted (Elastic-2.0)`
- **Tags:** mcp, memory, sandbox
- **Description:** Context-window optimization layer that sandboxes tool output before it reaches the model (claimed 98% reduction) and persists session memory across 17 agent platforms via MCP and hooks—progressive disclosure applied to tool results, not just instructions.
- **Example:** [Project README](https://github.com/mksglu/context-mode#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): ctx_execute runs tools at the subprocess level so raw output never enters context, and a PreToolUse hook enforces sandbox routing that blocks dangerous commands (e.g. sudo, rm -rf) before execution. ([evidence](https://raw.githubusercontent.com/mksglu/context-mode/HEAD/README.md))
  - *Context & Memory* (`strong`, rank 3): A per-project SQLite database logs every file edit, git operation, task, error, and decision, with PreCompact/SessionStart hooks building an XML snapshot that restores full working state after context compaction on supported platforms. ([evidence](https://raw.githubusercontent.com/mksglu/context-mode/HEAD/README.md))
  - *Lifecycle Hooks* (`full`, rank 3): Registers PreToolUse (blocking, can deny execution), PostToolUse, UserPromptSubmit, PreCompact, and SessionStart hooks across supported platforms (Claude Code, Gemini CLI, VS Code Copilot). ([evidence](https://raw.githubusercontent.com/mksglu/context-mode/HEAD/README.md))
  - *Prompt Optimization* (`none`, rank 1): The project explicitly states it enforces no prose style and never dictates how the model writes its answer, only filtering tool output, not tuning prompts. ([evidence](https://raw.githubusercontent.com/mksglu/context-mode/HEAD/README.md))
  - *Build vs Buy* (`2` — blueprint): Ships as a self-hosted, config/hook-driven layer installed into existing agent platforms (nothing leaves the machine); an optional hosted Insight dashboard at context-mode.com/insight is a secondary add-on. ([evidence](https://raw.githubusercontent.com/mksglu/context-mode/HEAD/README.md))

## 3. awesome-cursorrules (`PatrickJS/awesome-cursorrules`)
- **Name:** awesome-cursorrules
- **GitHub ID:** `PatrickJS/awesome-cursorrules`
- **URL:** https://github.com/PatrickJS/awesome-cursorrules
- **Category:** `progressive-disclosure` / Progressive disclosure harnesses
- **Stars:** 41,281
- **Complexity Tier:** `super simple` (rank 1) — super simple (content bundle)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** ide
- **Description:** Curated .cursorrules and skills that leverage Cursor's index-then-load model; the canonical collection for rules-as-progressive-disclosure in the IDE.
- **Example:** [PyTorch cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/pytorch-scikit-learn-cursorrules-prompt-file.mdc)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): The repo is a curated set of .mdc rule files loaded by Cursor; it contains no tool-execution or sandboxing layer of its own. ([evidence](https://raw.githubusercontent.com/PatrickJS/awesome-cursorrules/HEAD/README.md))
  - *Context & Memory* (`none`, rank 1): Rules are stateless per-project configuration files scoped by glob/alwaysApply toggles, with no session or cross-session persistence documented. ([evidence](https://raw.githubusercontent.com/PatrickJS/awesome-cursorrules/HEAD/README.md))
  - *Lifecycle Hooks* (`none`, rank 1): The .mdc format only exposes glob/alwaysApply scoping metadata for when a rule loads, not before/after tool-call interception. ([evidence](https://raw.githubusercontent.com/PatrickJS/awesome-cursorrules/HEAD/README.md))
  - *Prompt Optimization* (`configurable`, rank 2): The entire project is a library of drop-in .mdc rule files that inject project-specific system-prompt guidance into Cursor, the canonical rules-file customization pattern. ([evidence](https://raw.githubusercontent.com/PatrickJS/awesome-cursorrules/HEAD/README.md))
  - *Build vs Buy* (`2` — blueprint): Users copy config-driven .mdc rule blueprints into .cursor/rules/ rather than importing an SDK or running a hosted service; the runtime is Cursor itself. ([evidence](https://raw.githubusercontent.com/PatrickJS/awesome-cursorrules/HEAD/README.md))

## 4. agents.md (`agentsmd/agents.md`)
- **Name:** agents.md
- **GitHub ID:** `agentsmd/agents.md`
- **URL:** https://github.com/agentsmd/agents.md
- **Category:** `progressive-disclosure` / Progressive disclosure harnesses
- **Stars:** 26,239
- **Complexity Tier:** `super simple` (rank 1) — super simple (format only)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** ide, typescript
- **Description:** Open format for repo-scoped agent briefings; nested AGENTS.md files scope instructions per directory, so agents get a map of what exists and load only what's relevant. Read by 20+ tools including Codex, Cursor, and Copilot.
- **Example:** [Self-hosting AGENTS.md](https://github.com/agentsmd/agents.md/blob/main/AGENTS.md)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): AGENTS.md is a markdown format spec with no execution or isolation mechanism; running test commands it lists is left entirely to the host agent. ([evidence](https://agents.md/))
  - *Context & Memory* (`none`, rank 1): Nested AGENTS.md files are resolved by directory-proximity precedence at read time (closest file wins) with no session state or cross-session persistence. ([evidence](https://agents.md/))
  - *Lifecycle Hooks* (`none`, rank 1): The spec defines no before/after interception points; it only documents static markdown sections an agent reads once per task. ([evidence](https://agents.md/))
  - *Prompt Optimization* (`configurable`, rank 2): AGENTS.md is exactly the rules-file/system-prompt-layering pattern: repo- and directory-scoped instruction files an agent reads for dev/testing/PR guidance. ([evidence](https://raw.githubusercontent.com/agentsmd/agents.md/HEAD/README.md))
  - *Build vs Buy* (`2` — blueprint): It is an open format/config spec (with a reference Next.js site) that projects adopt, not an SDK to import or a hosted runtime. ([evidence](https://raw.githubusercontent.com/agentsmd/agents.md/HEAD/README.md))

## 5. MCP-Zero (`xfey/MCP-Zero`)
- **Name:** MCP-Zero
- **GitHub ID:** `xfey/MCP-Zero`
- **URL:** https://github.com/xfey/MCP-Zero
- **Category:** `progressive-disclosure` / Progressive disclosure harnesses
- **Stars:** 519
- **Complexity Tier:** `complex` (rank 4) — complex (3k tools, full routing)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** tool-discovery
- **Description:** Active tool discovery for autonomous agents: model requests tools by requirement; hierarchical semantic routing over 308 servers / 2,797 tools with ~98% token reduction (APIBank).
- **Example:** [APIBank experiment](https://github.com/xfey/MCP-Zero/blob/master/MCP-zero/experiment_apibank.py)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`unknown`, rank 0): Searched the README, arxiv paper, and repo structure (matcher.py/sampler.py/reformatter.py); MCP-Zero is a tool-discovery/retrieval library with no agent execution loop, so there is nothing to rate for sandboxing.
  - *Context & Memory* (`basic`, rank 2): Hierarchical semantic routing retrieves top-k relevant tool descriptions on demand (~98% token cut on APIBank) - context scoping for tool definitions only, with no session persistence or conversation-context management. ([evidence](https://arxiv.org/html/2506.01056v2))
  - *Lifecycle Hooks* (`unknown`, rank 0): Searched the README, arxiv paper, and repo structure for hooks/callbacks/middleware; found none because the project is a retrieval library rather than an agent loop with before/after interception points.
  - *Prompt Optimization* (`none`, rank 1): Uses one fixed, hardcoded <tool_assistant> prompt template (plus a single in-context example) to trigger tool retrieval; this is not a user-configurable rules layer and there is no automatic prompt-tuning loop. ([evidence](https://arxiv.org/html/2506.01056v2))
  - *Build vs Buy* (`1` — build): Ships as an MIT-licensed Python research library (matcher/sampler/reformatter modules plus a precomputed tool-embedding dataset) meant to be imported into someone else's agent loop, not a runnable agent product or opinionated runtime. ([evidence](https://github.com/xfey/MCP-Zero))

## 6. ToolGen (`Reason-Wang/ToolGen`)
- **Name:** ToolGen
- **GitHub ID:** `Reason-Wang/ToolGen`
- **URL:** https://github.com/Reason-Wang/ToolGen
- **Category:** `progressive-disclosure` / Progressive disclosure harnesses
- **Stars:** 186
- **Complexity Tier:** `complex` (rank 4) — complex (47k+ tools)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** tool-discovery, python
- **Description:** ICLR 2025: unified tool retrieval and calling via generation; 47k+ tools without context stuffing—retrieval and invocation in one generative step.
- **Example:** [Full eval pipeline](https://github.com/Reason-Wang/ToolGen/blob/master/scripts/eval_full_pipeline.sh)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): No isolation layer for tool execution is described; the project is research training code, not an execution harness. ([evidence](https://raw.githubusercontent.com/Reason-Wang/ToolGen/HEAD/README.md))
  - *Context & Memory* (`basic`, rank 2): Tools are virtualized as unique generation tokens so the model retrieves and invokes them directly rather than stuffing 47k tool schemas into context, i.e. retrieval scoped to TOOL DEFINITIONS only. ([evidence](https://raw.githubusercontent.com/Reason-Wang/ToolGen/HEAD/README.md))
  - *Lifecycle Hooks* (`none`, rank 1): No middleware, callback, or before/after interception system is mentioned anywhere in the project docs. ([evidence](https://raw.githubusercontent.com/Reason-Wang/ToolGen/HEAD/README.md))
  - *Prompt Optimization* (`none`, rank 1): The three-stage pipeline (memorization, retrieval, end-to-end tuning) trains model weights on tool tokens; it is not a system-prompt refinement or prompt-tuning mechanism. ([evidence](https://raw.githubusercontent.com/Reason-Wang/ToolGen/HEAD/README.md))
  - *Build vs Buy* (`1` — build): Delivered as open-source research code/model weights on Hugging Face that users must integrate and deploy themselves, with no packaged runtime. ([evidence](https://raw.githubusercontent.com/Reason-Wang/ToolGen/HEAD/README.md))

## 7. ToolRAG (`antl3x/ToolRAG`)
- **Name:** ToolRAG
- **GitHub ID:** `antl3x/ToolRAG`
- **URL:** https://github.com/antl3x/ToolRAG
- **Category:** `progressive-disclosure` / Progressive disclosure harnesses
- **Stars:** 35
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (query-driven retrieval)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp, tool-discovery
- **Description:** Semantic tool retrieval for LLMs; serves only the tools the user query demands (MCP-compatible), unlimited tool sets with zero context penalty.
- **Example:** [MCP server retrieval](https://github.com/antl3x/ToolRAG/blob/main/packages/%40antl3x-toolrag/README.md)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): Tool execution isolation is not addressed anywhere in the documentation; the library only handles which tool schemas get shown to the model. ([evidence](https://raw.githubusercontent.com/antl3x/ToolRAG/HEAD/README.md))
  - *Context & Memory* (`basic`, rank 2): A LibSQL database stores tool definitions and their vector embeddings for semantic tool search, limited to TOOL DEFINITION retrieval rather than conversation or task memory. ([evidence](https://raw.githubusercontent.com/antl3x/ToolRAG/HEAD/README.md))
  - *Lifecycle Hooks* (`none`, rank 1): No interceptor pattern, middleware, or before/after lifecycle hook is described in the project docs. ([evidence](https://raw.githubusercontent.com/antl3x/ToolRAG/HEAD/README.md))
  - *Prompt Optimization* (`none`, rank 1): The project focuses solely on semantic tool selection via vector embeddings, with no prompt engineering or tuning feature documented. ([evidence](https://raw.githubusercontent.com/antl3x/ToolRAG/HEAD/README.md))
  - *Build vs Buy* (`1` — build): Distributed as the @antl3x/toolrag npm package that developers import into their own MCP/agent code, not a self-hosted runtime or managed service. ([evidence](https://raw.githubusercontent.com/antl3x/ToolRAG/HEAD/README.md))
