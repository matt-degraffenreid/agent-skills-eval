# Batch Manifest: `11-memory`

- **Category:** `memory` — Memory and state
- **Project Count:** 7 (deep-dives: 4, archived: 0, unknown license: 1)
- **Source Snapshot:** `RyanAlberts/best-of-Agent-Harnesses` @ `50e8fcd02e9902a95e226ccd979971105f4924c0` (stars captured `2026-12-27`, catalog SHA-256 `1615a9c6d058f1cebbfe71b3fbe9bd670af1ae9dac0f5b136d2afd1ac5c0dd61`)
- **Result Target:** `.audit/results/11-memory.md`

---

## 1. claude-mem (`thedotmack/claude-mem`)
- **Name:** claude-mem
- **GitHub ID:** `thedotmack/claude-mem`
- **URL:** https://github.com/thedotmack/claude-mem
- **Category:** `memory` / Memory and state
- **Stars:** 124,313
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (session capture + compression)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** memory
- **Description:** Session-memory plugin for Claude Code, Codex, OpenClaw, Gemini, Copilot, and more: captures everything an agent does during a session, AI-compresses it, and injects the relevant context into future sessions. Session-to-session memory as a drop-in.
- **Example:** [Lifecycle hooks config](https://github.com/thedotmack/claude-mem/blob/main/plugin/hooks/hooks.json)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): claude-mem only observes; its hooks documentation describes every hook (SessionStart, UserPromptSubmit, PostToolUse, Stop, SessionEnd) as non-blocking fire-and-forget calls that never intercept or restrict what the host agent's tools do. ([evidence](https://docs.claude-mem.ai/architecture/hooks))
  - *Context & Memory* (`strong`, rank 3): A local SQLite database stores sessions/observations/summaries and a Chroma vector store enables hybrid semantic+keyword search, so compressed context from past sessions is retrieved and re-injected into future sessions rather than being lost when the process ends. ([evidence](https://raw.githubusercontent.com/thedotmack/claude-mem/main/README.md))
  - *Lifecycle Hooks* (`partial`, rank 2): All 5 lifecycle hooks (SessionStart, UserPromptSubmit, PostToolUse, Stop, SessionEnd) are documented as observer-only, fire-and-forget HTTP calls with 2-second timeouts — none can block or veto a tool call before it executes. ([evidence](https://docs.claude-mem.ai/architecture/hooks))
  - *Prompt Optimization* (`none`, rank 1): Configuration only covers claude-mem's own behavior (workflow mode, observation language, which model compresses observations, what gets injected as additionalContext) — there is no mechanism to customize or auto-tune the host agent's own system prompt. ([evidence](https://docs.claude-mem.ai/configuration))
  - *Build vs Buy* (`2` — blueprint): Installs as a self-hosted local service (Bun-managed worker, SQLite + Chroma storage, hook scripts) via a single npx command that you run on your own machine; optional cmem.ai cloud backup exists as a sync convenience, not the primary artifact. ([evidence](https://raw.githubusercontent.com/thedotmack/claude-mem/main/README.md))

## 2. Mem0 (`mem0ai/mem0`)
- **Name:** Mem0
- **GitHub ID:** `mem0ai/mem0`
- **URL:** https://github.com/mem0ai/mem0
- **Category:** `memory` / Memory and state
- **Stars:** 71,040
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (memory layer, multi-platform)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** memory, python
- **Description:** Universal memory layer for AI agents: stores user/org/session memory, retrieves on demand. Apache-2.0; the de-facto memory primitive paired with most harnesses in 2026.
- **Example:** [Next.js memory demo](https://github.com/mem0ai/mem0/tree/main/examples/mem0-demo)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): Mem0 is purely a memory storage/retrieval API (add, extract, recall) and does not execute tools, code, or actions on behalf of an agent, so there is nothing to sandbox. ([evidence](https://docs.mem0.ai/overview))
  - *Context & Memory* (`strong`, rank 3): Memories persist across sessions in a vector store with a parallel per-collection entity index, retrieved via multi-signal hybrid search (semantic + BM25 keyword + entity matching). ([evidence](https://docs.mem0.ai/open-source/graph_memory/overview))
  - *Lifecycle Hooks* (`partial`, rank 2): Hosted-Platform webhooks send an HTTP POST notification after memory_add/update/delete/categorize events, but the documentation confirms they cannot block or modify the underlying memory operation. ([evidence](https://docs.mem0.ai/platform/features/webhooks))
  - *Prompt Optimization* (`configurable`, rank 2): custom_instructions (superseding custom_fact_extraction_prompt/custom_update_memory_prompt) let developers hand-write and version their own fact-extraction and update prompts, with no automatic optimization of them. ([evidence](https://docs.mem0.ai/open-source/features/custom-update-memory-prompt))
  - *Build vs Buy* (`1` — build): The mem0ai/mem0 pip and npm packages are a Memory() client library you import into your own app with no opinionated runtime process; Mem0 Platform at app.mem0.ai is the fully managed hosted alternative. ([evidence](https://raw.githubusercontent.com/mem0ai/mem0/main/README.md))

## 3. cognee (`topoteretes/cognee`)
- **Name:** cognee
- **GitHub ID:** `topoteretes/cognee`
- **URL:** https://github.com/topoteretes/cognee
- **Category:** `memory` / Memory and state
- **Stars:** 34,225
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (graph + vector memory)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** memory, rag, workflow, python
- **Description:** Open-source memory layer for agents: an extract–cognify–load pipeline that turns your data into a queryable knowledge graph plus vector store, so agents recall facts and relationships across sessions instead of re-reading context.
- **Example:** [Quickstart](https://github.com/topoteretes/cognee#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): Pipeline Tasks execute in-process as sequential chained function calls; the pipelines guide documents error propagation (PipelineRunErrored) but no container/VM isolation or restricted execution environment for task code. ([evidence](https://docs.cognee.ai/guides/custom-tasks-pipelines))
  - *Context & Memory* (`strong`, rank 3): remember()/improve() persist extracted entities into a self-hosted knowledge graph plus vector store, with session-scoped memory (session_id, fast cache) explicitly designed to sync into the permanent graph in the background — memory survives past the single conversation. ([evidence](https://raw.githubusercontent.com/topoteretes/cognee/main/README.md))
  - *Lifecycle Hooks* (`partial`, rank 2): The Claude Code integration hooks SessionStart/UserPromptSubmit/PostToolUse/Stop/PreCompact/SessionEnd to capture context and sync memory, but these only observe and inject context after the fact — there is no documented PreToolUse-style hook that can veto a tool call before it runs. ([evidence](https://docs.cognee.ai/guides/custom-tasks-pipelines))
  - *Prompt Optimization* (`configurable`, rank 2): cognify()/remember() accept a custom_prompt parameter that lets a user manually override the default entity/relationship-extraction system prompt; the docs confirm this is a manual override with no automatic tuning or iterative refinement. ([evidence](https://docs.cognee.ai/guides/custom-prompts))
  - *Build vs Buy* (`2` — blueprint): Primary artifact is the self-hosted, pip-installable knowledge-graph memory engine you run yourself (Docker/CLI, Postgres+pgvector option); Cognee Cloud is named as an alternative fully-managed option, not the repo's core deliverable. ([evidence](https://raw.githubusercontent.com/topoteretes/cognee/main/README.md))

## 4. Graphiti (Zep) (`getzep/graphiti`)
- **Name:** Graphiti (Zep)
- **GitHub ID:** `getzep/graphiti`
- **URL:** https://github.com/getzep/graphiti
- **Category:** `memory` / Memory and state
- **Stars:** 33,966
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (temporal knowledge graph)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** memory, rag, workflow, python
- **Description:** Zep's open-source memory engine: real-time temporal knowledge graphs that track how facts about users and entities change over time, so agents can answer "what was true when." The layer behind Zep's hosted memory platform.
- **Example:** [Temporal graph quickstart](https://github.com/getzep/graphiti#readme)

## 5. beads (`gastownhall/beads`)
- **Name:** beads
- **GitHub ID:** `gastownhall/beads`
- **URL:** https://github.com/gastownhall/beads
- **Category:** `memory` / Memory and state
- **Stars:** 29,892
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (portable memory store)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** memory
- **Description:** Portable persistent-memory layer for coding agents: tracks decisions and task state outside the harness's own context window so it survives session resets and model swaps.
- **Example:** [Project README](https://github.com/gastownhall/beads#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): Beads is a CLI task/memory tracker backed by a Dolt database; no code execution, containerization, or permission-based isolation is documented anywhere in the README or architecture docs. ([evidence](https://raw.githubusercontent.com/gastownhall/beads/main/README.md))
  - *Context & Memory* (`strong`, rank 3): bd remember stores project insights and bd prime injects them back into context; all state lives in an embedded or remote Dolt (versioned SQL) database (.beads/embeddeddolt/) that persists across CLI invocations, sessions, and even model/agent swaps rather than living in one conversation's context window. ([evidence](https://raw.githubusercontent.com/gastownhall/beads/main/README.md))
  - *Lifecycle Hooks* (`partial`, rank 2): bd setup claude installs a SessionStart hook that auto-injects workflow context (and auto-installs the bd CLI) at session start; this and the optional git hooks (bd hooks install, auto-commit on write) are observational/context-injection only, with no documented PreToolUse-style veto of a tool call. ([evidence](https://github.com/gastownhall/beads/tree/main/integrations/claude-code))
  - *Prompt Optimization* (`configurable`, rank 2): bd setup codex/claude writes or updates an AGENTS.md/CLAUDE.md-style instruction file that teaches the agent beads commands (bd prime, bd ready, bd claim, bd close) — first-class rules-file layering, but no automatic prompt-tuning loop. ([evidence](https://raw.githubusercontent.com/gastownhall/beads/main/README.md))
  - *Build vs Buy* (`2` — blueprint): Self-hosted CLI tool (Homebrew/npm/script install) that runs its own Dolt-backed database and multi-agent workflow conventions locally; no hosted/SaaS version is offered — you install and run it yourself. ([evidence](https://raw.githubusercontent.com/gastownhall/beads/main/README.md))

## 6. deja (`vshulcz/deja-vu`)
- **Name:** deja
- **GitHub ID:** `vshulcz/deja-vu`
- **URL:** https://github.com/vshulcz/deja-vu
- **Category:** `memory` / Memory and state
- **Stars:** 2,026
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (single Go binary, local index, hooks + MCP)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp, ide
- **Description:** Memory layer built from the session transcripts that Claude Code, Codex, Cursor, and 39 other agents already write to disk, so recall starts with history from before it was installed. It wires recall into each **harness** the way that harness supports: hooks at session start, before an edit or command, and after a command fails, plus an MCP tool; local BM25 search in one Go binary, with credentials redacted as the index is built.
- **Example:** [Project README](https://github.com/vshulcz/deja-vu#readme)

## 7. Hippo (`kitfunso/hippo-memory`)
- **Name:** Hippo
- **GitHub ID:** `kitfunso/hippo-memory`
- **URL:** https://github.com/kitfunso/hippo-memory
- **Category:** `memory` / Memory and state
- **Stars:** 810
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (per-repo SQLite store, hooks + MCP)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp, memory, ide
- **Description:** Local memory layer for coding agents: one SQLite store per repo with markdown copies you can commit and review, written without a model call on the default path. It wires that store into each **harness** the way the harness allows: hooks in Claude Code (rules at session start, matching memories on each prompt, a snapshot before compaction), AGENTS.md plus hooks in Codex, a rule plus MCP tools in Cursor, and an MCP server for any other client.
- **Example:** [Follow one memory](https://github.com/kitfunso/hippo-memory#follow-one-memory)
