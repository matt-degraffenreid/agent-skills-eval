# Batch Manifest: `05-personal-agent-runtimes`

- **Category:** `personal-agent-runtimes` — Personal agent runtimes
- **Project Count:** 14 (deep-dives: 8, archived: 0, unknown license: 3)
- **Source Snapshot:** `RyanAlberts/best-of-Agent-Harnesses` @ `50e8fcd02e9902a95e226ccd979971105f4924c0` (stars captured `2026-12-27`, catalog SHA-256 `1615a9c6d058f1cebbfe71b3fbe9bd670af1ae9dac0f5b136d2afd1ac5c0dd61`)
- **Result Target:** `.audit/results/05-personal-agent-runtimes.md`

---

## 1. OpenClaw (`openclaw/openclaw`)
- **Name:** OpenClaw
- **GitHub ID:** `openclaw/openclaw`
- **URL:** https://github.com/openclaw/openclaw
- **Category:** `personal-agent-runtimes` / Personal agent runtimes
- **Stars:** 396,925
- **Complexity Tier:** `complex` (rank 4) — complex (always-on runtime, channels, skill ecosystem — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** typescript, multi-agent
- **Description:** Self-hosted, always-on personal agent (formerly Clawdbot/Moltbot): a gateway + event-loop runtime that treats messages, heartbeats, crons, and webhooks as one input queue, persists state to local files, and lives in your chat apps (WhatsApp, Telegram, Slack, Discord). 13,700+ community skills; the fastest-growing repo in GitHub history.
- **Example:** [Agent runtime architecture](https://github.com/openclaw/openclaw/blob/main/docs/agent-runtime-architecture.md)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): A Docker-backed sandbox with tiered workspace mount access (none/ro/rw), blocked system/credential paths, and default-deny private-network access ships in the runtime but is opt-in via agents.defaults.sandbox.mode - default tool execution is on the host gateway. ([evidence](https://docs.openclaw.ai/gateway/security))
  - *Context & Memory* (`strong`, rank 3): Durable memory lives in on-disk MEMORY.md and dated memory/*.md files retrieved via a hybrid vector+keyword memory_search tool, with automatic pre-compaction reminders and an optional 'dreaming' consolidation pass into long-term memory. ([evidence](https://docs.openclaw.ai/concepts/memory))
  - *Lifecycle Hooks* (`full`, rank 3): The plugin hook before_tool_call can return block: true, rewritten params, or requireApproval to stop or alter a tool call before it runs, alongside observation-only hooks like after_tool_call. ([evidence](https://docs.openclaw.ai/plugins/hooks))
  - *Prompt Optimization* (`configurable`, rank 2): The system prompt is assembled from workspace bootstrap files (AGENTS.md, SOUL.md, TOOLS.md, etc.) with configurable per-file and total character budgets; composition is manual/config-driven with no automatic prompt tuning. ([evidence](https://docs.openclaw.ai/concepts/system-prompt))
  - *Build vs Buy* (`2` — blueprint): OpenClaw installs as a self-hosted npm/daemon Gateway runtime you configure with workspace files, plugins, and sandbox settings; optional companion apps (Windows Hub, macOS, iOS/Android nodes) are additional surfaces, not a required hosted execution stack. ([evidence](https://raw.githubusercontent.com/openclaw/openclaw/main/README.md))

## 2. Hermes (`NousResearch/hermes-agent`)
- **Name:** Hermes
- **GitHub ID:** `NousResearch/hermes-agent`
- **URL:** https://github.com/NousResearch/hermes-agent
- **Category:** `personal-agent-runtimes` / Personal agent runtimes
- **Stars:** 276,645
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (lean runtime, learning loop, disk-first memory)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** memory, python, provider-agnostic
- **Description:** Nous Research's self-improving agent: a learning loop turns experience into reusable skills, builds a persistent user model across sessions, and checkpoints state to disk with rollback; lean enough for a $5 VPS, driven from chat, and model-agnostic (Nous Portal, OpenRouter, OpenAI, or any endpoint).
- **Example:** [Built-in skills](https://github.com/NousResearch/hermes-agent/tree/main/skills)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Local backend runs tool commands directly on the host by default (approval prompts plus a dangerous-command blocklist), with container/VM isolation (Docker, Singularity, Modal, Daytona) only enforced when the user opts into those backends. ([evidence](https://hermes-agent.nousresearch.com/docs/user-guide/security))
  - *Context & Memory* (`strong`, rank 3): Persistent MEMORY.md and USER.md files on disk are re-injected into the system prompt every session, plus FTS5 full-text session search and Honcho-based dialectic user modeling for cross-session recall. ([evidence](https://hermes-agent.nousresearch.com/docs/user-guide/features/memory))
  - *Lifecycle Hooks* (`full`, rank 3): User-definable pre_tool_call shell/plugin hooks can return an action:block result to veto a tool call before it executes, alongside post_tool_call, pre_llm_call, and a dozen other lifecycle events. ([evidence](https://hermes-agent.nousresearch.com/docs/user-guide/features/hooks))
  - *Prompt Optimization* (`configurable`, rank 2): Behavior is customized via user-editable MEMORY.md/USER.md instruction files and a skills system injected into the prompt, while automatic DSPy+GEPA prompt/skill evolution lives in a separate, unmerged experimental repo (hermes-agent-self-evolution) that generates PRs rather than being built into the core agent. ([evidence](https://github.com/NousResearch/hermes-agent-self-evolution))
  - *Build vs Buy* (`2` — blueprint): The published artifact is a self-hostable, MIT-licensed agent runtime installed via curl script and configured through config.yaml/backends/skills/plugins that you run yourself (VPS, Docker, GPU box); Nous Portal's 'Hermes Cloud' is the managed hosted alternative. ([evidence](https://github.com/NousResearch/hermes-agent/blob/main/README.md))

## 3. AnythingLLM (`Mintplex-Labs/anything-llm`)
- **Name:** AnythingLLM
- **GitHub ID:** `Mintplex-Labs/anything-llm`
- **URL:** https://github.com/Mintplex-Labs/anything-llm
- **Category:** `personal-agent-runtimes` / Personal agent runtimes
- **Stars:** 69,690
- **Complexity Tier:** `complex` (rank 4) — complex (server + desktop + multi-user; product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** rag, typescript
- **Description:** Self-hosted "AI second brain" **harness**: chat with your documents, run built-in agent skills (web search, code execution, browsing), and manage multi-user workspaces with a bundled vector DB, so there is no separate RAG stack to wire up.
- **Example:** [Project README](https://github.com/Mintplex-Labs/anything-llm#readme)

## 4. nanobot (`HKUDS/nanobot`)
- **Name:** nanobot
- **GitHub ID:** `HKUDS/nanobot`
- **URL:** https://github.com/HKUDS/nanobot
- **Category:** `personal-agent-runtimes` / Personal agent runtimes
- **Stars:** 51,035
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (lightweight daemon, chat/MCP)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** mcp, memory, local, python
- **Description:** Ultra-lightweight, self-hosted personal agent framework: the **harness** is a Python daemon wiring tools, memory, and MCP into chat/webhook front ends (Telegram, Discord, web); minimal footprint alternative to heavier personal-runtime stacks.
- **Example:** [Project README](https://github.com/HKUDS/nanobot#readme)

## 5. CowAgent (`zhayujie/CowAgent`)
- **Name:** CowAgent
- **GitHub ID:** `zhayujie/CowAgent`
- **URL:** https://github.com/zhayujie/CowAgent
- **Category:** `personal-agent-runtimes` / Personal agent runtimes
- **Stars:** 48,537
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (multi-channel, self-evolving)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** memory, python
- **Description:** Self-hosted **harness** (formerly chatgpt-on-wechat) that plans tasks, runs tools/skills, and self-evolves via memory; multi-model, multi-channel (WeChat, Telegram, etc.), one-line install.
- **Example:** [Project README](https://github.com/zhayujie/CowAgent#readme)

## 6. Khoj (`khoj-ai/khoj`)
- **Name:** Khoj
- **GitHub ID:** `khoj-ai/khoj`
- **URL:** https://github.com/khoj-ai/khoj
- **Category:** `personal-agent-runtimes` / Personal agent runtimes
- **Stars:** 38,552
- **Complexity Tier:** `complex` (rank 4) — complex (server + clients — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** python
- **Description:** Self-hostable "AI second brain": answers over your docs and the web, custom agents, scheduled automations, and multi-client reach (web, Obsidian, Emacs, WhatsApp). A personal-agent harness with retrieval at the core.
- **Example:** [Feature tour](https://github.com/khoj-ai/khoj#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): Python code the assistant generates is run in an isolated sandbox, not the host process: either Cohere's Terrarium as a local Docker container, or E2B as a remote sandbox — "both approaches isolate code execution rather than running it directly on the server." ([evidence](https://docs.khoj.dev/features/code_execution))
  - *Context & Memory* (`strong`, rank 3): Persistent, indexed document retrieval across sessions (PDFs, Markdown, Notion, Word, org-mode) backing semantic search over "your docs," i.e. file/vector-backed memory that survives the process. ([evidence](https://github.com/khoj-ai/khoj#readme))
  - *Lifecycle Hooks* (`none`, rank 1): The only related feature, Automations, is a scheduler that runs saved queries on a cron-like cadence and emails results — a trigger, not a pre/post interception point on tool calls. ([evidence](https://docs.khoj.dev/category/features))
  - *Prompt Optimization* (`configurable`, rank 2): "You can use agents to setup custom system prompts with Khoj" — server admins define reusable agent personas with their own system prompts that all users can select, with no automatic tuning. ([evidence](https://docs.khoj.dev/category/features))
  - *Build vs Buy* (`2` — blueprint): "Open-source, self-hostable. Always" is the primary artifact the repo installs; a hosted Khoj Cloud app is offered as an optional convenience alternative rather than the required execution surface. ([evidence](https://github.com/khoj-ai/khoj#readme))

## 7. OpenJarvis (`open-jarvis/OpenJarvis`)
- **Name:** OpenJarvis
- **GitHub ID:** `open-jarvis/OpenJarvis`
- **URL:** https://github.com/open-jarvis/OpenJarvis
- **Category:** `personal-agent-runtimes` / Personal agent runtimes
- **Stars:** 24,321
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (local-first runtime, scheduled and continuous agents)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** memory, local, python
- **Description:** Stanford Hazy Research's local-first personal AI **harness**: on-device model inference (Ollama built in), agent execution, memory, and learning as shared primitives, with on-demand, scheduled, and continuous agents and evaluations that count energy, latency, and dollars alongside accuracy; a cloud model can tune the local configuration once so run time stays on your own hardware.
- **Example:** [YC Paper Club talk (37:20)](https://www.youtube.com/watch?v=n9xKblqyQ28&t=2240s)

## 8. Agent Zero (`agent0ai/agent-zero`)
- **Name:** Agent Zero
- **GitHub ID:** `agent0ai/agent-zero`
- **URL:** https://github.com/agent0ai/agent-zero
- **Category:** `personal-agent-runtimes` / Personal agent runtimes
- **Stars:** 20,241
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (prompt-defined, Docker + web UI)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `unknown`
- **Tags:** memory, multi-agent, browser, sandbox, python
- **Description:** Organic, prompt-defined personal agent framework: hierarchical sub-agents, persistent memory, browser and code tools, and self-modifying behavior; runs in Docker with a web UI.
- **Example:** [Framework tour](https://github.com/agent0ai/agent-zero#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): The framework's default operating mode is a Dockerized Linux desktop — "keep it running inside Docker or another isolated environment" — with the container as the execution surface for shell/code tools and per-project workspace volumes, not host-level execution by default. ([evidence](https://raw.githubusercontent.com/agent0ai/agent-zero/HEAD/README.md))
  - *Context & Memory* (`strong`, rank 3): Projects keep "files, instructions, secrets, memories, repositories, and model-preset choices isolated per project," and a Time Travel feature gives the agent's `/a0/usr` workspace "snapshot history, diff inspection, travel, and revert" — persistent, cross-session state. ([evidence](https://raw.githubusercontent.com/agent0ai/agent-zero/HEAD/README.md))
  - *Lifecycle Hooks* (`partial`, rank 2): An Extension Framework provides directory-discovered hook points across the agent lifecycle (agent_init, before_main_llm_call, message_loop_start/end, system_prompt, etc.) to "modify or enhance" behavior, but the docs describe modification/observation, not a confirmed veto/block of a tool call before it executes. ([evidence](https://www.agent-zero.ai/p/docs/extensions/))
  - *Prompt Optimization* (`configurable`, rank 2): Prompts are plain files under `prompts/` the operator can edit directly, plus a `system_prompt` extension hook point and support for "custom prompts" via plugins/MCP — first-class prompt customization with no automatic tuning loop documented. ([evidence](https://raw.githubusercontent.com/agent0ai/agent-zero/HEAD/README.md))
  - *Build vs Buy* (`2` — blueprint): Self-hosted, Docker-run framework (subordinate agents, projects, plugins/MCP/custom tools) you configure and operate yourself — no managed backend is offered or required. ([evidence](https://raw.githubusercontent.com/agent0ai/agent-zero/HEAD/README.md))

## 9. Eliza (`elizaOS/eliza`)
- **Name:** Eliza
- **GitHub ID:** `elizaOS/eliza`
- **URL:** https://github.com/elizaOS/eliza
- **Category:** `personal-agent-runtimes` / Personal agent runtimes
- **Stars:** 20,016
- **Complexity Tier:** `complex` (rank 4) — complex (runtime + plugin ecosystem — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** memory, multi-agent, typescript
- **Description:** Open "agentic operating system" (elizaOS): persistent multi-agent runtime with character files, a plugin ecosystem, and social/platform integrations — the harness behind a large share of autonomous social agents.
- **Example:** [Agent quickstart](https://github.com/elizaOS/eliza#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): Plugin actions (services/providers/evaluators) load and run in-process; the character-interface and plugin-management docs describe conditional loading by environment variable but no isolation, container, or restricted-filesystem mechanism for action/tool execution. ([evidence](https://docs.elizaos.ai/agents/character-interface))
  - *Context & Memory* (`strong`, rank 3): Memories (full text, embeddings, metadata, relationships) are persisted through an IDatabaseAdapter (SQLite/Postgres/Mongo/Supabase) with automatic embedding generation and semantic similarity search, so agents "maintain continuous context across conversations" beyond the live process. ([evidence](https://docs.elizaos.ai/agents/memory-and-state))
  - *Lifecycle Hooks* (`partial`, rank 2): Plugins register actions, providers, services, and evaluators, where evaluators do "post-response work" — an after-the-fact hook, not a documented pre-execution blocking mechanism for actions. ([evidence](https://raw.githubusercontent.com/elizaOS/eliza/HEAD/README.md))
  - *Prompt Optimization* (`configurable`, rank 2): Character files expose a `system` field to "override the default system prompt to fine-tune agent behavior" plus a `templates` object (messageTemplate, thoughtTemplate, actionTemplate, custom keys) for per-operation prompt customization — no automatic tuning loop. ([evidence](https://docs.elizaos.ai/agents/character-interface))
  - *Build vs Buy* (`2` — blueprint): "An open-source, local-first operating system" you self-host and configure via plugins/character files is the primary artifact; "Eliza Cloud is optional" and "never required — local-only is first-class," so the managed offering is a named alternative, not the base tier. ([evidence](https://raw.githubusercontent.com/elizaOS/eliza/HEAD/README.md))

## 10. QM (`yc-software/qm`)
- **Name:** QM
- **GitHub ID:** `yc-software/qm`
- **URL:** https://github.com/yc-software/qm
- **Category:** `personal-agent-runtimes` / Personal agent runtimes
- **Stars:** 16,721
- **Complexity Tier:** `complex` (rank 4) — complex (multi-tenant runtime, Postgres state, sandboxes; product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `durable` (rank 4)
- **License Status:** `open-source`
- **Tags:** memory, sandbox, typescript
- **Description:** Y Combinator's multiplayer agent **harness** for work, open-sourced from months of internal use: every person and room gets scoped memory, files, credentials, permissions, crons, web apps, and a durable sandbox; sessions, memory, and the work queue live in Postgres, sandboxes are a resource the agent reaches for rather than the place it lives, and Pi, OpenCode, Codex, or Claude Code can drive the same core. Slack and the web app are the shells.
- **Example:** [YC Paper Club talk (45:30)](https://www.youtube.com/watch?v=n9xKblqyQ28&t=2730s)

## 11. OpenHarness (HKUDS) (`HKUDS/OpenHarness`)
- **Name:** OpenHarness (HKUDS)
- **GitHub ID:** `HKUDS/OpenHarness`
- **URL:** https://github.com/HKUDS/OpenHarness
- **Category:** `personal-agent-runtimes` / Personal agent runtimes
- **Stars:** 16,363
- **Complexity Tier:** `complex` (rank 4) — complex (personal agent + multi-channel — product suite)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** memory, multi-agent
- **Description:** Open agent harness with a built-in personal agent ("Ohmo") that runs across Feishu, Slack, Telegram, and Discord; core tool-use, skills, memory, multi-agent coordination with auto-compaction for multi-day sessions.
- **Example:** [harness-eval skill](https://github.com/HKUDS/OpenHarness/blob/main/.claude/skills/harness-eval/SKILL.md)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): Enforced restriction shipped in the harness itself: path-level allow/deny rules in `settings.json` (e.g. patterns like "/etc/*") and a `denied_commands` list that explicitly rejects patterns like "DROP TABLE *", on top of a Plan Mode that "blocks all writes" outright. ([evidence](https://github.com/HKUDS/OpenHarness#readme))
  - *Context & Memory* (`strong`, rank 3): "Auto-Compaction preserves task state and channel logs across context compression — agents can run multi-day sessions without manual compact/clear," plus a MEMORY.md persistent-memory subsystem and CLAUDE.md discovery/injection for durable knowledge across sessions. ([evidence](https://github.com/HKUDS/OpenHarness#readme))
  - *Lifecycle Hooks* (`full`, rank 3): PreToolUse/PostToolUse event hooks combine with Multi-Level Permission Modes — Default ("ask before write/execute") and Plan Mode ("block all writes") — plus a denied_commands list, giving genuine before-execution blocking alongside after-the-fact audit hooks. ([evidence](https://github.com/HKUDS/OpenHarness#readme))
  - *Prompt Optimization* (`configurable`, rank 2): "CLAUDE.md Discovery & Injection" is listed under the Context & Memory subsystem as a project-level system-prompt customization mechanism, with no automatic tuning loop described. ([evidence](https://github.com/HKUDS/OpenHarness#readme))
  - *Build vs Buy* (`2` — blueprint): Self-hosted Python framework installed via `pip install openharness-ai`, running the bundled Ohmo agent on your existing Claude Code/Codex subscription — an opinionated runtime you configure and run, not a managed service. ([evidence](https://github.com/HKUDS/OpenHarness#readme))

## 12. Ouroboros (razzant) (`razzant/ouroboros`)
- **Name:** Ouroboros (razzant)
- **GitHub ID:** `razzant/ouroboros`
- **URL:** https://github.com/razzant/ouroboros
- **Category:** `personal-agent-runtimes` / Personal agent runtimes
- **Stars:** 1,851
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (self-modifying runtime, desktop + headless)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** memory, multi-agent, browser, cli, python
- **Description:** Self-modifying personal agent that keeps its identity, durable memory, and history across tasks and restarts. The **harness** owns the agent loop, tool execution, and specialist-subagent coordination, and it changes its own code only through review gates, with restart checks and rollback kept in git history; the desktop app and headless CLI are interfaces to the same runtime.
- **Example:** [Benchmarks](https://ouroboros-agent.ai/benchmarks/)

## 13. AIlice (`myshell-ai/AIlice`)
- **Name:** AIlice
- **GitHub ID:** `myshell-ai/AIlice`
- **URL:** https://github.com/myshell-ai/AIlice
- **Category:** `personal-agent-runtimes` / Personal agent runtimes
- **Stars:** 1,425
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (autonomous, one binary)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** sandbox, python
- **Description:** Fully autonomous general-purpose agent; one binary, Docker-ready, for when you want "set goal and walk away" without a framework.
- **Example:** [Task showcase](https://github.com/myshell-ai/AIlice#cool-things-we-can-do)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Docker is offered as an optional "sandbox run" (`docker build -t ailice . && docker run ...`), but the primary, documented install path is native (`pip install -e .`) with the agent's shell/code tools running directly on the host — isolation is opt-in, not the default. ([evidence](https://github.com/myshell-ai/AIlice#readme))
  - *Context & Memory* (`strong`, rank 3): A long-term memory module performs local embedding-model computation for semantic storage/retrieval (with a roadmap item to replace the vector database with a knowledge graph for better long-text/code comprehension), beyond plain chat-history logging. ([evidence](https://github.com/myshell-ai/AIlice#readme))
  - *Lifecycle Hooks* (`none`, rank 1): The interpreter framework executes pattern-matched actions from LLM output immediately; no pre-execution blocking/veto point is documented, only a mid-run "interrupt" mode for the user to inject new prompts. ([evidence](https://github.com/myshell-ai/AIlice#readme))
  - *Prompt Optimization* (`unknown`, rank 0): Looked for user-configurable system prompts or persona/rules files distinct from the internal "highly dynamic prompt construction" (a loop-avoidance mechanism, not a user-facing customization surface); none documented in the README.
  - *Build vs Buy* (`2` — blueprint): A standalone, self-hosted autonomous agent (pip install or Docker, configured via CLI flags like `--contextWindowRatio`), not a library you import into another application. ([evidence](https://github.com/myshell-ai/AIlice#readme))

## 14. Talon (`thefalconry/talon`)
- **Name:** Talon
- **GitHub ID:** `thefalconry/talon`
- **URL:** https://github.com/thefalconry/talon
- **Category:** `personal-agent-runtimes` / Personal agent runtimes
- **Stars:** 79
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (multi-platform, pluggable backends, MCP)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** mcp, memory, cli, typescript
- **Description:** Multi-platform personal agent living in Telegram, Discord, Teams, and the terminal. The **harness** is a pluggable-backend loop (Claude, Kilo, OpenCode, Codex, OpenAI Agents) with full MCP tool access and persistent background agents (Goals, Heartbeat, Dream); the chat apps are shells.
- **Example:** [Multi-platform setup](https://github.com/thefalconry/talon#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Config-level allowlist via disabledToolTags/disabledTools and an MCP-process boundary for external tool servers, but no container/VM isolation or restricted filesystem enforced by default. ([evidence](https://raw.githubusercontent.com/thefalconry/talon/HEAD/README.md))
  - *Context & Memory* (`strong`, rank 3): Persistent cross-session memory via pluggable MemPalace (local vector search) or mem0 (durable semantic fact extraction) backends, plus a Dream agent that runs background memory consolidation and a storage layer that persists sessions/history across restarts. ([evidence](https://raw.githubusercontent.com/thefalconry/talon/HEAD/README.md))
  - *Lifecycle Hooks* (`partial`, rank 2): Plugins expose a handleAction() callback and the internal event bus is a pub-sub spine for task/turn lifecycle events, but this is post-event logging/subscription rather than a documented pre-tool-call blocking or rewriting hook. ([evidence](https://github.com/thefalconry/talon/tree/main/docs))
  - *Prompt Optimization* (`configurable`, rank 2): System prompt is assembled at session start from editable templates in prompts/ and plugins can append content via getSystemPromptAddition(), but there is no automatic/self-tuning prompt optimization loop. ([evidence](https://raw.githubusercontent.com/thefalconry/talon/HEAD/README.md))
  - *Build vs Buy* (`2` — blueprint): Self-hosted, config-driven TypeScript harness (pluggable model backends, memory backends, plugin system) that the user runs as a daemon/binary rather than a hosted service. ([evidence](https://raw.githubusercontent.com/thefalconry/talon/HEAD/README.md))
