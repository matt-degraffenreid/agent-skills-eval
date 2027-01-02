# Batch Manifest: `09-multi-agent-part2`

- **Category:** `multi-agent` — Multi-agent and orchestration (part2)
- **Project Count:** 14 (deep-dives: 2, archived: 0, unknown license: 2)
- **Source Snapshot:** `RyanAlberts/best-of-Agent-Harnesses` @ `50e8fcd02e9902a95e226ccd979971105f4924c0` (stars captured `2026-12-27`, catalog SHA-256 `1615a9c6d058f1cebbfe71b3fbe9bd670af1ae9dac0f5b136d2afd1ac5c0dd61`)
- **Result Target:** `.audit/results/09-multi-agent-part2.md`

---

## 1. Orkas (`Orkas-AI/Orkas`)
- **Name:** Orkas
- **GitHub ID:** `Orkas-AI/Orkas`
- **URL:** https://github.com/Orkas-AI/Orkas
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 5,495
- **Complexity Tier:** `complex` (rank 4) — complex (desktop multi-agent team, product suite)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** memory, multi-agent, typescript
- **Description:** Local-first desktop AI team. The **harness** is a Commander agent that turns one chat goal into a plan and runs specialist agents in parallel or in sequence, with tool approvals, session checkpoints, tool-round budgets and idle watchdogs for stalled runs, durable per-agent memory, and support for built-in or external agent runtimes.
- **Example:** [Project README](https://github.com/Orkas-AI/Orkas#readme)

## 2. AG2 (`ag2ai/ag2`)
- **Name:** AG2
- **GitHub ID:** `ag2ai/ag2`
- **URL:** https://github.com/ag2ai/ag2
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 5,153
- **Complexity Tier:** `complex` (rank 4) — complex (conversable multi-agent, AgentOS — product suite)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** multi-agent, python
- **Description:** AG2 (formerly AutoGen): the community-governed continuation of the original AutoGen project after Microsoft's fork diverged—conversable multi-agent groups, code execution, and human-in-the-loop under an open-source AgentOS banner. Graduated off the radar this cycle.
- **Example:** [Project README](https://github.com/ag2ai/ag2#readme)

## 3. HarnessRouter (`HarnessRouter/harnessrouter`)
- **Name:** HarnessRouter
- **GitHub ID:** `HarnessRouter/harnessrouter`
- **URL:** https://github.com/HarnessRouter/harnessrouter
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 4,836
- **Complexity Tier:** `complex` (rank 4) — complex (sandbox-per-run router across harnesses, product suite)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** memory, sandbox, python
- **Description:** Self-hostable Community Edition of a unified interface for complete agent harnesses. The **harness** contribution is the layer around them: each task runs a full harness (Codex, Claude Code, Hermes, Pi, DeepSeek Harness, and others) in its own on-demand sandbox, the harness is a request parameter behind an OpenAI Responses-compatible API (the open Unified Harness Protocol), and the layer handles sessions, streaming, files, and traces.
- **Example:** [Same-task benchmark](https://harnessrouter.ai/benchmarks)

## 4. Agent Teams AI (`777genius/agent-teams-ai`)
- **Name:** Agent Teams AI
- **GitHub ID:** `777genius/agent-teams-ai`
- **URL:** https://github.com/777genius/agent-teams-ai
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 2,711
- **Complexity Tier:** `complex` (rank 4) — complex (desktop multi-agent orchestration, product suite)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** multi-agent, ide, typescript
- **Description:** Desktop app that runs a team of coding agents (Claude Code, Codex, OpenCode, Cursor, Copilot, and others) on a kanban board: agents take tasks, message each other, and review each other's work before it is accepted. The **harness** contribution is the team-coordination layer over existing agent CLIs, with per-action approval or full autonomy; the kanban board is the shell.
- **Example:** [Product tour](https://agentteams.live/)

## 5. zeroshot (`the-open-engine/zeroshot`)
- **Name:** zeroshot
- **GitHub ID:** `the-open-engine/zeroshot`
- **URL:** https://github.com/the-open-engine/zeroshot
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 2,473
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (validated agent graph, bounded review loops)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** workflow, cli
- **Description:** Graph engine around existing coding agents (Claude Code, Codex, Copilot CLI, Pi): you declare writer, reviewer, and test steps with bounded loops, and the engine validates the graph before any agent starts. The **harness** contribution is that the engine, not the agent, decides what happens after a review, and failed work is routed back for repair; each agent CLI still owns its loop.
- **Example:** [Project README](https://github.com/the-open-engine/zeroshot#readme)

## 6. Desplega Agent Swarm (`desplega-ai/agent-swarm`)
- **Name:** Desplega Agent Swarm
- **GitHub ID:** `desplega-ai/agent-swarm`
- **URL:** https://github.com/desplega-ai/agent-swarm
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 1,282
- **Complexity Tier:** `complex` (rank 4) — complex (task queue, isolated workers, shared memory)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp, memory, multi-agent, sandbox, typescript
- **Description:** Self-hosted multi-agent orchestration service: a lead agent delegates queued tasks to Claude Code, Codex, and other workers in isolated containers. The **harness** contribution is the lead-to-worker hierarchy, the task queue, shared memory, and review gates, with MCP tools and Slack and GitHub integrations; the workers own their inner loops.
- **Example:** [Project README](https://github.com/desplega-ai/agent-swarm#readme)

## 7. CUGA (`cuga-project/cuga-agent`)
- **Name:** CUGA
- **GitHub ID:** `cuga-project/cuga-agent`
- **URL:** https://github.com/cuga-project/cuga-agent
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 1,222
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (bring tools and policies; the harness runs the loop)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** mcp, multi-agent, sandbox, python
- **Description:** Open-source enterprise agent **harness**: a code-act loop in which the model writes Python that calls MCP, OpenAPI, and LangChain tools as functions inside a restricted sandbox, with results kept as variables, pre-execution verification, reflection, and tool shortlisting; CugaSupervisor coordinates multi-agent teams locally or over A2A, and runtime-enforced policies (intent guards, tool approvals, ToolGuard checks) gate what agents may do. Previously ranked #1 on the AppWorld and WebArena leaderboards; runs on open-weight or hosted models, including air-gapped deployments. Maintained by IBM and open to community contributions.
- **Example:** [Example apps](https://github.com/cuga-project/cuga-apps)

## 8. fractal (`plasma-ai/fractal`)
- **Name:** fractal
- **GitHub ID:** `plasma-ai/fractal`
- **URL:** https://github.com/plasma-ai/fractal
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 808
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (recursive loop tree, worktrees, SQLite state)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** python
- **Description:** Hierarchical coding-agent **harness**: each autonomous loop works in its own git worktree and can delegate separable subtasks to child loops, so the execution tree grows recursively, with five coding-agent CLIs wired into per-node loops, shared SQLite run state, operator controls, and depth, cost, and time limits.
- **Example:** [Getting started](https://docs.plasma.ai/fractal/guide/getting-started.html)

## 9. Claudexor (`razzant/claudexor`)
- **Name:** Claudexor
- **GitHub ID:** `razzant/claudexor`
- **URL:** https://github.com/razzant/claudexor
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 552
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (multi-harness control plane, best-of-N, apply gates)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** multi-agent, sandbox, ide, typescript
- **Description:** Local-first control plane that routes one coding thread across Claude Code, Codex, Cursor, and OpenCode. The **harness** contribution is the layer around those agents: quota-aware rotation across isolated subscription profiles, bounded context handoffs between agents and accounts, best-of-N races, cross-family review, and typed apply gates.
- **Example:** [Quickstart](https://github.com/razzant/claudexor#quickstart)

## 10. Microsoft Agent Framework (`microsoft/agent-framework`)
- **Name:** Microsoft Agent Framework
- **GitHub ID:** `microsoft/agent-framework`
- **URL:** https://github.com/microsoft/agent-framework
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 518
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (Python/.NET SDK, graph workflows)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** multi-agent, workflow, python
- **Description:** Microsoft's convergence of AutoGen and Semantic Kernel: build, orchestrate, and deploy agents and multi-agent workflows in Python and .NET, with graph-based workflows and checkpointing — the designated successor harness for both lines.
- **Example:** [Python samples](https://github.com/microsoft/agent-framework/tree/main/python/samples)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): HostedCodeInterpreterTool is documented as just a marker telling an external service it may execute generated code — actual isolation (e.g. Azure Container Apps Dynamic Sessions/Hyper-V) is delegated to a separate hosted service, not enforced by the OSS framework itself. ([evidence](https://learn.microsoft.com/en-us/python/api/agent-framework-core/agent_framework.hostedcodeinterpretertool?view=agent-framework-python-latest))
  - *Context & Memory* (`strong`, rank 3): Workflow checkpointing captures full executor/message/shared state at each superstep via FileCheckpointStorage or CosmosCheckpointStorage, which persist to disk or Cosmos DB and can rehydrate a new run across process restarts. ([evidence](https://learn.microsoft.com/en-us/agent-framework/workflows/checkpoints))
  - *Lifecycle Hooks* (`full`, rank 3): FunctionMiddleware/AgentMiddleware wrap each call with a call_next() continuation; the documented SecurityAgentMiddleware example blocks a function/agent call entirely by simply not invoking call_next(), overriding the result before execution. ([evidence](https://learn.microsoft.com/en-us/agent-framework/agents/middleware/defining-middleware))
  - *Prompt Optimization* (`configurable`, rank 2): Agents take a free-text instructions parameter set per agent/client; no automatic prompt-tuning or eval-driven optimization loop is documented. ([evidence](https://raw.githubusercontent.com/microsoft/agent-framework/main/README.md))
  - *Build vs Buy* (`2` — blueprint): Ships as a self-hostable, multi-language (Python/.NET/Go) opinionated runtime with graph-based workflows, middleware, and checkpointing that you run yourself; optional 'Foundry Hosted Agents' cloud deployment is named as an alternative, not the primary artifact. ([evidence](https://raw.githubusercontent.com/microsoft/agent-framework/main/README.md))

## 11. AgentRL (`THUDM/AgentRL`)
- **Name:** AgentRL
- **GitHub ID:** `THUDM/AgentRL`
- **URL:** https://github.com/THUDM/AgentRL
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 371
- **Complexity Tier:** `complex` (rank 4) — complex (RL, Ray, train agents — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** training, python
- **Description:** Multitask, multiturn RL for LLM agents; Ray-based scaling, rollout/actor workers—for teams that want to train agents, not just run them.
- **Example:** [Async GRPO trainer](https://github.com/THUDM/AgentRL/blob/main/examples/training/async_trainer.py)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Task workers can run as plain Python processes or, recommended for scaling, inside Docker containers built from a template Dockerfile — but the docs frame this as operational distribution across machines, not security sandboxing, and it isn't the default. ([evidence](https://github.com/THUDM/AgentRL/blob/main/docs/deployment.md))
  - *Context & Memory* (`unknown`, rank 0): Looked for session/cross-run persistence in the README and deployment docs; found only group_id-based trajectory grouping that keeps one multi-turn rollout together during training, not a memory or context-persistence mechanism across sessions.
  - *Lifecycle Hooks* (`unknown`, rank 0): Searched README, deployment.md, and architecture summaries for a hook/callback/middleware system that could intercept or block an agent/tool action; none is documented — the 'plugin registry' reference is about parameter streaming between Ray workers, not action interception.
  - *Prompt Optimization* (`configurable`, rank 2): Each TaskWorker implementation is responsible for constructing the system and user prompts for its environment, so prompt customization happens per-task in code (per docs/tasks.md) rather than via a hardcoded fixed prompt; no automatic prompt-tuning loop is documented. ([evidence](https://github.com/THUDM/AgentRL/blob/main/docs/deployment.md))
  - *Build vs Buy* (`1` — build): Installed as pip packages (trainer/controller/worker) that you wire together yourself — a Ray-based RL training harness and set of primitives for rollout/actor/reference workers, not an opinionated turnkey runtime or hosted service. ([evidence](https://raw.githubusercontent.com/THUDM/AgentRL/main/README.md))

## 12. GraphCode (`scgopi/GraphCode`)
- **Name:** GraphCode
- **GitHub ID:** `scgopi/GraphCode`
- **URL:** https://github.com/scgopi/GraphCode
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 171
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (macOS app + daemon, typed loops, graph edges)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `restricted (FSL-1.1-MIT)`
- **Tags:** memory, workflow, cli
- **Description:** macOS canvas that runs Claude Code, Codex CLI, Copilot CLI, and OpenCode sessions as nodes on a graph. The **harness** is the graph itself: each loop is typed by what ends it (a turn, a shell predicate or declared goal, a cadence, or a sub-graph), hand-off and spawn edges fire when a loop resolves, and a launchd daemon keeps sessions alive across app quits and reboots; the agent CLIs own their inner loops.
- **Example:** [Loop types](https://graphcode.app/#loops)

## 13. Hub (`icons8/hub`)
- **Name:** Hub
- **GitHub ID:** `icons8/hub`
- **URL:** https://github.com/icons8/hub
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 122
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (session dispatcher, event journal, watchdog)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** memory, browser, python
- **Description:** Self-hosted dispatcher for many Claude Code or Codex sessions, written on the Python standard library. Each session is a real agent process that owns its loop; the **harness** contribution is the layer around them: ordered message delivery (an urgent one gets through mid-turn), short-lived executors in their own git worktrees, questions returned as cards in the browser or Telegram, an event journal as the source of truth, and a watchdog that restarts a fallen session with its conversation.
- **Example:** [Project README](https://github.com/icons8/hub#readme)

## 14. Agent Barn (`aai-labs/agent-barn`)
- **Name:** Agent Barn
- **GitHub ID:** `aai-labs/agent-barn`
- **URL:** https://github.com/aai-labs/agent-barn
- **Category:** `multi-agent` / Multi-agent and orchestration
- **Stars:** 122
- **Complexity Tier:** `complex` (rank 4) — complex (Kubernetes control plane, multi-channel, audit, product suite)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** python
- **Description:** Control plane for teams of agents on your own Kubernetes cluster, deployed with Helm. The **harness** contribution is the layer around runtimes such as Hermes and OpenClaw: chat front ends (Slack, Teams, Telegram, Discord, email), tool wiring to Jira, GitHub, and Confluence, a model key per agent, and an audit record of every conversation, tool call, and cost.
- **Example:** [Product site](https://agentbarn.dev)
