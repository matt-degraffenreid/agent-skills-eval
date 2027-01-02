# Batch Manifest: `08-multi-agent-part1`

- **Category:** `multi-agent` — Multi-agent and orchestration (part1)
- **Project Count:** 15 (deep-dives: 8, archived: 1, unknown license: 4)
- **Source Snapshot:** `RyanAlberts/best-of-Agent-Harnesses` @ `50e8fcd02e9902a95e226ccd979971105f4924c0` (stars captured `2026-12-27`, catalog SHA-256 `1615a9c6d058f1cebbfe71b3fbe9bd670af1ae9dac0f5b136d2afd1ac5c0dd61`)
- **Result Target:** `.audit/results/08-multi-agent-part1.md`

---

## 1. MetaGPT (`FoundationAgents/MetaGPT`)
- **Name:** MetaGPT
- **GitHub ID:** `FoundationAgents/MetaGPT`
- **URL:** https://github.com/FoundationAgents/MetaGPT
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 71,872
- **Complexity Tier:** `complex` (rank 4) — complex (role pipeline, SOPs — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** multi-agent, python
- **Description:** The "AI software company" multi-agent framework: role-played PM, architect, and engineer agents turn a one-line requirement into specs, designs, and code along an SOP assembly line. The landmark of the genre; development pace has slowed in 2026.
- **Example:** [Build a customized agent](https://github.com/FoundationAgents/MetaGPT/blob/main/examples/build_customized_agent.py)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): Code/shell tools execute directly in the host Python process via exec() and subprocess.run() (e.g. shell.py, terminal.py's persistent host shell with only a bypassable command blocklist), with an open issue proposing to add microVM sandboxing because none exists today. ([evidence](https://github.com/FoundationAgents/MetaGPT/issues/1956))
  - *Context & Memory* (`strong`, rank 3): Beyond per-run Memory (a list of observed Messages), MetaGPT's own paper describes a cross-project long-term memory where each role's 'handover feedback action' summarizes prior-project experience into long-term memory that is inherited by future constraint-prompt updates. ([evidence](https://arxiv.org/html/2308.00352v6))
  - *Lifecycle Hooks* (`unknown`, rank 0): Looked for a before/after tool-call interception system beyond the core message-pool 'Environment' that roles observe; found no documented callback/middleware/hook API for blocking or tracing individual tool calls.
  - *Prompt Optimization* (`configurable`, rank 2): Agent roles and their prompt/action templates are user-definable (custom agents per the Agent 101 guide); the paper's self-improvement mechanism that auto-updates role constraint prompts is not a documented feature of the installable package. ([evidence](https://raw.githubusercontent.com/FoundationAgents/MetaGPT/HEAD/README.md))
  - *Build vs Buy* (`2` — blueprint): Self-hosted, pip-installed, role-based SOP framework (PM/Architect/Engineer roles configured via ~/.metagpt/config2.yaml) you run yourself; MGX (mgx.dev), 'the world's first AI agent development team,' is a separate managed cloud product built on the same ideas. ([evidence](https://raw.githubusercontent.com/FoundationAgents/MetaGPT/main/README.md))

## 2. crewAI (`crewAIInc/crewAI`)
- **Name:** crewAI
- **GitHub ID:** `crewAIInc/crewAI`
- **URL:** https://github.com/crewAIInc/crewAI
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 62,309
- **Complexity Tier:** `complex` (rank 4) — complex (roles, Flows, production — product suite)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** python
- **Description:** Role-based agents (roles, goals, backstories) in Crews; Flows add event-driven and hierarchical control for production.
- **Example:** [Trip planner crew](https://github.com/crewAIInc/crewAI-examples/blob/main/crews/trip_planner/trip_agents.py)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): The former CodeInterpreterTool ran Python in an isolated Docker container by default but has been removed from crewai-tools in favor of delegating code execution to external sandbox services (E2B, Modal); other tools run directly on the host. ([evidence](https://docs.crewai.com/en/tools/ai-ml/codeinterpretertool))
  - *Context & Memory* (`strong`, rank 3): A unified Memory class persists across sessions using LanceDB vector storage by default, retrieving via composite scoring of semantic similarity, recency decay, and LLM-assigned importance. ([evidence](https://docs.crewai.com/en/concepts/memory))
  - *Lifecycle Hooks* (`partial`, rank 2): Task guardrails reject/transform task output with automatic retries and before/after_kickoff callbacks modify crew-level inputs/outputs - observation and post-hoc transformation, without per-tool-call pre-execution blocking. ([evidence](https://docs.crewai.com/en/concepts/tasks))
  - *Prompt Optimization* (`configurable`, rank 2): Agents are customized via role/goal/backstory plus optional system_template/prompt_template/response_template overrides, with no automatic prompt tuning or eval-driven search documented. ([evidence](https://docs.crewai.com/en/concepts/agents))
  - *Build vs Buy* (`2` — blueprint): The pip-installed crewai package is a self-hosted Python agent framework (agents, tasks, Flows) you configure and run yourself, with CrewAI AMP/Enterprise at app.crewai.com as the optional hosted control plane. ([evidence](https://raw.githubusercontent.com/crewAIInc/crewAI/main/README.md))

## 3. autogen (`microsoft/autogen`)
- **Name:** autogen
- **GitHub ID:** `microsoft/autogen`
- **URL:** https://github.com/microsoft/autogen
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 62,044
- **Complexity Tier:** `complex` (rank 4) — complex (group chat, code exec, AG2 — product suite)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source` [NOTE: upstream CC-BY / maintenance mode]
- **Tags:** multi-agent, python
- **Archived:** `2026-11-22` [NOTE: upstream CC-BY / maintenance mode]
- **Description:** Conversable agents and group chats; code execution and human-in-the-loop; Microsoft origin, AG2 ecosystem. ⚠️ In maintenance mode since late 2025: no new features, and Microsoft directs new users to Agent Framework.
- **Example:** [Distributed group chat](https://github.com/microsoft/autogen/tree/main/python/samples/core_distributed-group-chat)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): DockerCommandLineCodeExecutor (autogen-ext[docker]) creates a Docker container and runs all generated code/shell commands inside it, and is the documented recommendation for production over the host-executing LocalCommandLineCodeExecutor. ([evidence](https://microsoft.github.io/autogen/stable//user-guide/core-user-guide/components/command-line-code-executors.html))
  - *Context & Memory* (`strong`, rank 3): ChromaDBVectorMemory persists agent memory to a local folder (persistence_path/PersistentChromaDBVectorMemoryConfig) or a remote ChromaDB server, retrievable by similarity across sessions, in addition to in-process ListMemory. ([evidence](https://microsoft.github.io/autogen/dev//reference/python/autogen_ext.memory.chromadb.html))
  - *Lifecycle Hooks* (`full`, rank 3): The core-user-guide's Intervention Handler implements on_send to catch FunctionCall messages between the tool-use agent and tool executor and, on user denial, raises a ToolException that prevents the tool from ever executing -- a genuine pre-execution veto, not just logging. ([evidence](https://microsoft.github.io/autogen/stable//user-guide/core-user-guide/cookbook/tool-use-with-intervention.html))
  - *Prompt Optimization* (`configurable`, rank 2): Agents take a first-class system_message parameter for custom instructions (e.g. system_message='You are a math expert'); no automatic prompt-tuning loop is documented. ([evidence](https://raw.githubusercontent.com/microsoft/autogen/main/README.md))
  - *Build vs Buy* (`2` — blueprint): Self-hosted, pip-installed multi-agent conversation framework (group chats, code execution, human-in-the-loop) you configure and run locally; the README itself states AutoGen is 'now in maintenance mode' with Microsoft Agent Framework recommended for new projects, and AutoGen Studio is a local no-code GUI, not a managed cloud service. ([evidence](https://raw.githubusercontent.com/microsoft/autogen/main/README.md))

## 4. OpenManus (`FoundationAgents/OpenManus`)
- **Name:** OpenManus
- **GitHub ID:** `FoundationAgents/OpenManus`
- **URL:** https://github.com/FoundationAgents/OpenManus
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 59,120
- **Complexity Tier:** `complex` (rank 4) — complex (multi-agent + tools)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** multi-agent, python
- **Description:** Open, invite-free general agent from the MetaGPT team: planning plus tool use over a multi-agent loop, aimed at reproducing Manus-style autonomous task completion on your own keys.
- **Example:** [Quickstart](https://github.com/FoundationAgents/OpenManus#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Ships its own Docker-based [sandbox] execution mode (image, memory/cpu limits, network settings in config.toml) but it is opt-in and disabled by default (`#use_sandbox = false`, commented out), so tool execution runs on the host by default; a separate open issue proposes extending sandboxing to cover all tool operations by default. ([evidence](https://raw.githubusercontent.com/FoundationAgents/OpenManus/main/config/config.example.toml))
  - *Context & Memory* (`basic`, rank 2): Agents add results to an in-process memory/context object during a single interactive task loop; no database or file-based persistence across separate sessions is documented. ([evidence](https://llmmultiagents.com/en/blogs/OpenManus_Technical_Analysis))
  - *Lifecycle Hooks* (`unknown`, rank 0): Looked for a before/after tool-call callback or middleware system beyond the BaseAgent/ReActAgent/ToolCallAgent class hierarchy; found no documented interception API for blocking or tracing individual tool calls.
  - *Prompt Optimization* (`configurable`, rank 2): Agent system_prompt/next_step_prompt were moved out of code and into config.toml so users can adjust agent behavior (e.g. Manus/PlanningAgent prompts) without code changes. ([evidence](https://raw.githubusercontent.com/FoundationAgents/OpenManus/main/README.md))
  - *Build vs Buy* (`2` — blueprint): Self-hosted, MIT-licensed, config.toml-driven agent framework (conda/uv local install) positioned as an open alternative to invite-only Manus; only a HuggingFace Spaces demo exists, no managed hosted offering. ([evidence](https://raw.githubusercontent.com/FoundationAgents/OpenManus/main/README.md))

## 5. herdr (`herdrdev/herdr`)
- **Name:** herdr
- **GitHub ID:** `herdrdev/herdr`
- **URL:** https://github.com/herdrdev/herdr
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 56,620
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (terminal runtime for parallel CLI agents)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** cli
- **Description:** Terminal runtime for running many coding agents in parallel: the **harness** is whichever CLI agent you run (Claude Code, Codex, etc.), and herdr supplies the session, pane, and orchestration shell around them.
- **Example:** [Project README](https://github.com/herdrdev/herdr#readme)

## 6. ChatDev (`OpenBMB/ChatDev`)
- **Name:** ChatDev
- **GitHub ID:** `OpenBMB/ChatDev`
- **URL:** https://github.com/OpenBMB/ChatDev
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 35,014
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (chat-chain simulation)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** python
- **Description:** Multi-agent software-company simulation (CEO, CTO, programmer, tester) built on chat chains with communicative dehallucination; ChatDev 2.0 continues the line. MetaGPT's conversational sibling.
- **Example:** [Company simulation quickstart](https://github.com/OpenBMB/ChatDev#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Python/function tool nodes execute in a per-session code_workspace/ directory with timeout/env config, but the docs describe no enforced container or VM isolation for individual tool calls — Docker Compose only wraps the whole backend/frontend app. ([evidence](https://github.com/OpenBMB/ChatDev/blob/main/docs/user_guide/en/workflow_authoring.md))
  - *Context & Memory* (`strong`, rank 3): Pluggable memory stores (SimpleMemory with FAISS + optional JSON disk persistence, Mem0Memory fully cloud-managed) persist agent memory across runs and sessions, not just within one conversation. ([evidence](https://github.com/OpenBMB/ChatDev/blob/main/docs/user_guide/en/modules/memory.md))
  - *Lifecycle Hooks* (`partial`, rank 2): Workflows support a human-node review mode where a person can inspect intermediate artifacts and give feedback mid-run, but no documented pre-tool-call hook can block/rewrite an action before execution. ([evidence](https://github.com/OpenBMB/ChatDev/blob/main/README.md))
  - *Prompt Optimization* (`configurable`, rank 2): Agent nodes take a prompt_template field with {{variable}} interpolation and YAML-defined role/phase/ChatChain settings, but no automatic prompt-tuning loop is documented. ([evidence](https://github.com/OpenBMB/ChatDev/blob/main/docs/user_guide/en/workflow_authoring.md))
  - *Build vs Buy* (`2` — blueprint): Ships as a self-hostable, YAML-configured multi-agent workflow runtime (DAG of model/python/tooling/human nodes) you run yourself via Docker Compose; an older hosted SaaS at chatdev.modelbest.cn is referenced as historical, not the primary artifact. ([evidence](https://github.com/OpenBMB/ChatDev/blob/main/README.md))

## 7. openai-agents-python (`openai/openai-agents-python`)
- **Name:** openai-agents-python
- **GitHub ID:** `openai/openai-agents-python`
- **URL:** https://github.com/openai/openai-agents-python
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 31,610
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (minimal surface)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** python
- **Description:** Handoffs, guardrails, and multi-LLM routing; minimal surface so you own the loop.
- **Example:** [Airline customer service handoffs](https://github.com/openai/openai-agents-python/blob/main/examples/customer_service/main.py)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): Ships a Sandbox Agents execution harness with built-in UnixLocalSandboxClient and DockerSandboxClient backends that handle file staging, filesystem tools, shell access, and sandbox lifecycle for the agent. ([evidence](https://openai.github.io/openai-agents-python/sandbox_agents/))
  - *Context & Memory* (`strong`, rank 3): Sessions persist conversation history to SQLite/SQLAlchemy/Redis/MongoDB/Dapr backends across process restarts, and OpenAIResponsesCompactionSession auto-compacts long histories via the Responses API. ([evidence](https://openai.github.io/openai-agents-python/sessions/))
  - *Lifecycle Hooks* (`full`, rank 3): Tool guardrails run before a function tool executes and can skip the call, replace its output, or raise a tripwire, and blocking-mode input guardrails prevent the agent from starting at all. ([evidence](https://openai.github.io/openai-agents-python/guardrails/))
  - *Prompt Optimization* (`configurable`, rank 2): Agents are configured with a free-text instructions field per agent/handoff, but no automatic prompt-tuning or eval-driven prompt search is documented. ([evidence](https://raw.githubusercontent.com/openai/openai-agents-python/main/README.md))
  - *Build vs Buy* (`1` — build): Installed via pip as an SDK where you write and own the Runner loop, agents, and tool wiring; OpenAIConversationsSession and hosted sandbox providers exist as optional managed backends but aren't required to run it. ([evidence](https://raw.githubusercontent.com/openai/openai-agents-python/main/README.md))

## 8. cmux (`manaflow-ai/cmux`)
- **Name:** cmux
- **GitHub ID:** `manaflow-ai/cmux`
- **URL:** https://github.com/manaflow-ai/cmux
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 29,336
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (terminal shell, macOS)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** cli
- **Description:** Ghostty-based macOS terminal with vertical tabs and notifications for running many coding agents side by side. Pure UI shell: the agent **harness** is whichever CLI (Claude Code, Codex, Gemini, OpenCode) you launch inside it.
- **Example:** [Project README](https://github.com/manaflow-ai/cmux#readme)

## 9. RocketRide (`rocketride-org/rocketride-server`)
- **Name:** RocketRide
- **GitHub ID:** `rocketride-org/rocketride-server`
- **URL:** https://github.com/rocketride-org/rocketride-server
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 19,780
- **Complexity Tier:** `complex` (rank 4) — complex (C++ pipeline runtime, canvas + SDKs + MCP)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp, cli, ide, python, typescript
- **Description:** C++ pipeline engine in which agent nodes (CrewAI, LangChain, LlamaIndex, Deep Agents, or its own agent) call other nodes as tools in a loop, alongside non-agent steps such as OCR, PII redaction, and vector stores, with every node traced for tokens, calls, and latency. The **harness** is the engine that runs the pipeline file; the VS Code canvas is the shell, and the same file runs from the CLI, the Python and TypeScript SDKs, or the built-in MCP server.
- **Example:** [RAG pipeline example](https://docs.rocketride.ai/examples/rag-pipeline/)

## 10. omnigent (`omnigent-ai/omnigent`)
- **Name:** omnigent
- **GitHub ID:** `omnigent-ai/omnigent`
- **URL:** https://github.com/omnigent-ai/omnigent
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 11,952
- **Complexity Tier:** `complex` (rank 4) — complex (meta-harness, policy + sandboxing — product suite)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** sandbox, ide, python
- **Description:** Open-source meta-**harness**: orchestrates Claude Code, Codex, Cursor, Pi, and custom agents behind one policy/sandboxing layer so teams swap harnesses without rewriting workflows.
- **Example:** [Project README](https://github.com/omnigent-ai/omnigent#readme)

## 11. hive (`aden-hive/hive`)
- **Name:** hive
- **GitHub ID:** `aden-hive/hive`
- **URL:** https://github.com/aden-hive/hive
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 11,250
- **Complexity Tier:** `complex` (rank 4) — complex (multi-agent, human-in-the-loop — product suite)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `unknown`
- **Tags:** multi-agent, python
- **Description:** Self-hosted multi-agent **harness** aimed at production workloads: human-in-the-loop checkpoints and a self-improving agent loop, distinct from single-session coding-agent shells.
- **Example:** [Project README](https://github.com/aden-hive/hive#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Tool calls dispatch through a plain tool_executor callable with no documented OS-level container/VM isolation; the only execution-time guard found is content validation on SharedMemory writes, plus optional human-in-the-loop approval gates. ([evidence](https://deepwiki.com/aden-hive/hive/3.2-graph-executor-and-node-execution))
  - *Context & Memory* (`strong`, rank 3): CheckpointStore snapshots graph state (memory, paused_at, execution_path, node_visit_counts) to state.json in the session directory at node boundaries, enabling resume after a process crash, alongside role-based memory that persists project context. ([evidence](https://deepwiki.com/aden-hive/hive/3.2-graph-executor-and-node-execution))
  - *Lifecycle Hooks* (`partial`, rank 2): HITL nodes pause the graph at node boundaries via pause_nodes/approval_callback and route based on human response, but the docs describe this as pausing whole node execution rather than vetoing a specific tool call before it runs. ([evidence](https://docs.adenhq.com/building/human-in-the-loop.md))
  - *Prompt Optimization* (`native`, rank 3): An automatic execute-evaluate-diagnose-regenerate evolution loop refines a node's system prompt based on diagnosed production failures without manual human editing — 'the most common fix' per the docs. ([evidence](https://github.com/aden-hive/hive/blob/main/docs/key_concepts/evolution.md))
  - *Build vs Buy* (`2` — blueprint): Apache-2.0 self-hosted graph-based agent runtime you deploy on your own infrastructure per the Self-Hosting Guide, with no managed hosted alternative advertised as the primary offering. ([evidence](https://raw.githubusercontent.com/aden-hive/hive/main/README.md))

## 12. PraisonAI (`MervinPraison/PraisonAI`)
- **Name:** PraisonAI
- **GitHub ID:** `MervinPraison/PraisonAI`
- **URL:** https://github.com/MervinPraison/PraisonAI
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 10,634
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (single entry, minimal config)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** multi-agent, python
- **Description:** Autonomous multi-agent teams with a single entry point; emphasis on minimal config.
- **Example:** [Orchestrator-workers pattern](https://github.com/MervinPraison/PraisonAI/blob/main/examples/python/general/orchestrator-workers.py)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): CLI sandbox execution (command validation, resource limits, filesystem/network restrictions) is only activated via an explicit --sandbox flag — by default commands run unsandboxed on the host. ([evidence](https://praison.ai/docs/cli/sandbox-execution))
  - *Context & Memory* (`strong`, rank 3): Graph Memory persists agent-derived entities/relationships to an external Neo4j or Memgraph database, surviving across process restarts and sessions rather than living only in the conversation. ([evidence](https://praison.ai/docs/features/graph-memory))
  - *Lifecycle Hooks* (`full`, rank 3): A documented BEFORE_TOOL hook can validate arguments and raise an exception to veto a tool call before it executes (e.g. blocking an unconfirmed delete_file call), with a separate AFTER_TOOL hook for result logging/transformation. ([evidence](https://praison.ai/docs/concepts/hooks))
  - *Prompt Optimization* (`configurable`, rank 2): Agents take a free-text instructions parameter and YAML-defined role/goal/backstory config; guardrails only validate output post-generation with retry, and no automatic prompt-tuning loop is documented. ([evidence](https://praison.ai/docs/concepts/guardrails))
  - *Build vs Buy* (`2` — blueprint): Self-hosted, pip/npm-installed opinionated agent runtime with YAML-configured agents, built-in sessions/memory backends, and a CLI — you run the process yourself; third-party integrations (Langfuse, Tavily) are optional add-ons, not a required managed control plane. ([evidence](https://raw.githubusercontent.com/MervinPraison/PraisonAI/main/README.md))

## 13. Open Multi-Agent (`open-multi-agent/open-multi-agent`)
- **Name:** Open Multi-Agent
- **GitHub ID:** `open-multi-agent/open-multi-agent`
- **URL:** https://github.com/open-multi-agent/open-multi-agent
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 7,203
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (TypeScript runtime, task DAGs, durable approvals)
- **Autonomy:** `checkpoint-gated` (rank 2)
- **Recovery:** `durable` (rank 4)
- **License Status:** `open-source`
- **Tags:** multi-agent, low-code, workflow, typescript
- **Description:** Self-hosted TypeScript multi-agent runtime. The **harness** is a coordinator that plans a task DAG from one goal at runtime and a deterministic scheduler that runs specialized agents, with durable approvals that pause before a plan, task, or tool call, PostgreSQL-backed checkpoints for restart recovery, and a verifiable run journal for replay; `runTasks()` keeps the graph fixed when the topology must not change.
- **Example:** [Quick start](https://open-multi-agent.com/getting-started/quick-start/)

## 14. Raven (`EverMind-AI/Raven`)
- **Name:** Raven
- **GitHub ID:** `EverMind-AI/Raven`
- **URL:** https://github.com/EverMind-AI/Raven
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 6,494
- **Complexity Tier:** `complex` (rank 4) — complex (host agent, multi-agent DAGs, ACP/MCP, product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** mcp, memory, multi-agent, cli, python
- **Description:** EverMind's host agent, with its loop split into memory, planning, capability, and action modules. The **harness** plans complex tasks as DAGs and orchestrates built-in research, coding, design, and on-call agents plus third-party agents (Claude Code, Codex, OpenClaw, Hermes Agent) over ACP, CLI, or OpenAI-compatible APIs, with long-term memory; labeled pre-alpha, with tagged releases since v0.1.0.
- **Example:** [Documentation](https://evermind-ai.github.io/Raven/)

## 15. Switch (`sandbox-quantum/switch`)
- **Name:** Switch
- **GitHub ID:** `sandbox-quantum/switch`
- **URL:** https://github.com/sandbox-quantum/switch
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 5,548
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (chat-room layer for agent CLIs)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `restricted (Commons Clause)`
- **Tags:** mcp, cli, ide
- **Description:** Self-hosted AI teammates that join Slack, Teams, Discord, Telegram, or Mattermost channels over a WebSocket bridge, so people and several agents share one channel and its history. The **harness** contribution is the room layer (room tools over MCP, an ACP adapter for Cursor and Antigravity); each agent CLI still owns its loop.
- **Example:** [Project README](https://github.com/sandbox-quantum/switch#readme)
