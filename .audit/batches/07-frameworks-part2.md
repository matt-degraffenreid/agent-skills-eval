# Batch Manifest: `07-frameworks-part2`

- **Category:** `frameworks` — Frameworks (part2)
- **Project Count:** 13 (deep-dives: 12, archived: 0, unknown license: 1)
- **Source Snapshot:** `RyanAlberts/best-of-Agent-Harnesses` @ `50e8fcd02e9902a95e226ccd979971105f4924c0` (stars captured `2026-12-27`, catalog SHA-256 `1615a9c6d058f1cebbfe71b3fbe9bd670af1ae9dac0f5b136d2afd1ac5c0dd61`)
- **Result Target:** `.audit/results/07-frameworks-part2.md`

---

## 1. letta (`letta-ai/letta`)
- **Name:** letta
- **GitHub ID:** `letta-ai/letta`
- **URL:** https://github.com/letta-ai/letta
- **Category:** `frameworks` / Frameworks
- **Stars:** 25,837
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (lean API)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `durable` (rank 4)
- **License Status:** `open-source`
- **Tags:** memory, python
- **Description:** Python agent runtime with tool use and control flow; lean API; stateful agents with long-horizon memory.
- **Example:** [Loop .af agent file](https://github.com/letta-ai/agent-file/tree/main/agents/%40letta-ai/loop)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Tool execution runs unsandboxed by default; secure sandboxed execution requires opting into the third-party E2B service via an E2B_API_KEY rather than being enforced by the harness itself. ([evidence](https://docs.letta.com/guides/agents/tool-execution-sandbox/))
  - *Context & Memory* (`strong`, rank 3): An OS-inspired memory model pins editable, persistent 'memory blocks' (core memory) in the context window across all sessions and offloads unlimited facts to a semantically-searchable archival memory store queried on demand. ([evidence](https://docs.letta.com/guides/core-concepts/memory/memory-blocks))
  - *Lifecycle Hooks* (`partial`, rank 2): Tools flagged default_requires_approval pause execution for an explicit approve/deny before the tool runs - a built-in human-approval gate rather than a programmable pre-execution hook (the sibling Letta Code CLI has a richer PreToolUse/PostToolUse hook system, out of scope for this repo). ([evidence](https://docs.letta.com/guides/agents/human-in-the-loop/))
  - *Prompt Optimization* (`configurable`, rank 2): The Agent Development Environment exposes a manually-edited 'System Instructions' panel plus editable persona/human memory blocks; no automatic prompt tuning or eval-driven optimization loop is documented for the core agent server. ([evidence](https://docs.letta.com/guides/ade/settings/))
  - *Build vs Buy* (`2` — blueprint): The published artifact is an open-source, self-hostable stateful-agent server you deploy via Docker and configure through the ADE (memory blocks, tools, personas); Letta's 'Constellation' is the managed hosted agent-cloud alternative. ([evidence](https://docs.letta.com/guides/selfhosting))

## 2. Google ADK (`google/adk-python`)
- **Name:** Google ADK
- **GitHub ID:** `google/adk-python`
- **URL:** https://github.com/google/adk-python
- **Category:** `frameworks` / Frameworks
- **Stars:** 22,853
- **Complexity Tier:** `complex` (rank 4) — complex (official Google SDK, eval, deploy — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** evals, sandbox, python
- **Description:** Google's official Agent Development Kit: code-first Python toolkit for building, evaluating, and deploying agents. Optimized for Gemini but model-agnostic; deploys to Cloud Run / Vertex AI; ships a dev UI with eval and a code-execution sandbox.
- **Example:** [Travel concierge agent](https://github.com/google/adk-samples/tree/main/python/agents/travel-concierge)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): Ships a GkeCodeExecutor that runs LLM-generated code in gVisor-sandboxed, non-root, read-only ephemeral pods (or Agent Sandbox instances) on GKE, plus a BuiltInCodeExecutor sandbox with no package installs and no network access. ([evidence](https://raw.githubusercontent.com/google/adk-docs/main/docs/integrations/gke-code-executor.md))
  - *Context & Memory* (`strong`, rank 3): VertexAiMemoryBankService provides persistent, semantically-searchable memory across sessions distinct from short-term session state, retrieved on demand via load_memory/preload_memory/search_memory. ([evidence](https://adk.dev/sessions/memory/))
  - *Lifecycle Hooks* (`full`, rank 3): before_tool_callback (and before_agent_callback/before_model_callback) can return a replacement value that skips the actual tool/model call entirely, with matching after_* callbacks for post-execution handling. ([evidence](https://adk.dev/callbacks/))
  - *Prompt Optimization* (`configurable`, rank 2): Agents take a first-class `instruction` (plus global_instruction) parameter for per-agent system prompt customization; no automatic prompt-tuning loop is documented. ([evidence](https://raw.githubusercontent.com/google/adk-python/main/README.md))
  - *Build vs Buy* (`2` — blueprint): Primary artifact is the open-source, code-first Python/multi-language agent framework (Agent/Runner/workflow-agent classes) you self-host via `adk run`/`adk web`; Vertex AI Agent Engine exists as a separate fully-managed deployment target for the same agents. ([evidence](https://raw.githubusercontent.com/google/adk-python/main/README.md))

## 3. rasa (`RasaHQ/rasa`)
- **Name:** rasa
- **GitHub ID:** `RasaHQ/rasa`
- **URL:** https://github.com/RasaHQ/rasa
- **Category:** `frameworks` / Frameworks
- **Stars:** 21,424
- **Complexity Tier:** `complex` (rank 4) — complex (full stack — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** voice, python
- **Description:** Conversational AI stack (NLU, dialogue, actions); long-standing OSS choice for chat and voice bots.
- **Example:** [Sara conversational demo](https://github.com/RasaHQ/rasa-demo)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Custom actions execute on a separate action server over an HTTP /webhook contract - architectural process separation (often deployed as its own container) rather than enforced isolation of what the action code can do. ([evidence](https://rasa.com/docs/action-server/))
  - *Context & Memory* (`strong`, rank 3): Tracker stores persist each conversation's full event/slot history outside the process via SQLTrackerStore, RedisTrackerStore, MongoTrackerStore, or DynamoTrackerStore, maintaining context across sessions rather than defaulting to in-memory-only state. ([evidence](https://rasa.com/docs/reference/integrations/tracker-stores/))
  - *Lifecycle Hooks* (`partial`, rank 2): CALM validates LLM-generated commands against allowed flows before execution via the deterministic Flow Policy state machine, blocking unauthorized actions - structural policy enforcement, not a registerable pre/post hook interface. ([evidence](https://rasa.com/docs/learn/concepts/calm/))
  - *Prompt Optimization* (`configurable`, rank 2): Business logic and conversational structure are authored as user-defined Flows (with built-in reusable "patterns" for common repair situations); this is rules/flow-file configuration rather than an automatic prompt-tuning loop. ([evidence](https://rasa.com/docs/reference/primitives/flows/))
  - *Build vs Buy* (`2` — blueprint): The OSS repo (now in maintenance mode) installs a self-hosted dialogue-management framework; forward-looking CALM development lives in Rasa Pro, a separate license tier, with the Rasa Platform as a named hosted/managed option for scaling. ([evidence](https://raw.githubusercontent.com/RasaHQ/rasa/HEAD/README.md))

## 4. botpress (`botpress/botpress`)
- **Name:** botpress
- **GitHub ID:** `botpress/botpress`
- **URL:** https://github.com/botpress/botpress
- **Category:** `frameworks` / Frameworks
- **Stars:** 15,035
- **Complexity Tier:** `complex` (rank 4) — complex (visual builder, multi-channel — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** low-code, typescript
- **Description:** Visual bot builder and runtime; multi-channel, open-source alternative to commercial bot platforms.
- **Example:** [Inter-bot delegation](https://github.com/botpress/v12/tree/master/examples/interbot)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`unknown`, rank 0): Looked for how Execute Code cards/hooks/actions actually run (sandboxed container/VM vs. same process as bot server); the Studio 'use-code' guide documents the API surface but discloses no isolation mechanism.
  - *Context & Memory* (`strong`, rank 3): Variables have a persistent 'User' scope that follows a user across all their conversations (distinct from single-conversation/session scopes), and Autonomous Nodes retrieve from Knowledge Bases on demand. ([evidence](https://botpress.com/docs/studio/concepts/variables/overview/))
  - *Lifecycle Hooks* (`partial`, rank 2): Before/After Incoming and Before Outgoing hooks run custom JS that can inspect and modify event data (e.g. translate a message before further processing), but the docs describe them as event callbacks at fixed pipeline stages, not an enforced pre-tool-call veto mechanism. ([evidence](https://botpress.com/docs/studio/concepts/hooks))
  - *Prompt Optimization* (`configurable`, rank 2): The Autonomous Node's Instructions field is a first-class, freely-editable system prompt (plus a separate Personality agent), with no automatic prompt-tuning loop documented. ([evidence](https://botpress.com/docs/studio/concepts/nodes/autonomous-node))
  - *Build vs Buy* (`3` — managed): Botpress v12/self-hosted has been officially sunset ('no longer available for purchase, download, or new deployments'); the current botpress/botpress repo is CLI/SDK tooling for building integrations and bots that run on the managed Botpress Cloud platform. ([evidence](https://botpress.com/docs/studio/guides/advanced/v12))

## 5. R2R (`ehl-markets/R2R`)
- **Name:** R2R
- **GitHub ID:** `ehl-markets/R2R`
- **URL:** https://github.com/ehl-markets/R2R
- **Category:** `frameworks` / Frameworks
- **Stars:** 8,155
- **Complexity Tier:** `complex` (rank 4) — complex (production RAG — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `retry` (rank 2)
- **License Status:** `open-source`
- **Tags:** vision, rag, workflow, python
- **Description:** RAG-first: hybrid search, knowledge graphs, multimodal; the framework for "production RAG" when you care more about retrieval than chat UI.
- **Example:** [hello_r2r RAG example](https://github.com/ehl-markets/R2R/blob/main/py/core/examples/hello_r2r.py)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`unknown`, rank 0): The research agent ships a python_executor tool (alongside rag/reasoning/critique) per r2r.toml, but no source file or doc describing its isolation mechanism (container/subprocess/none) could be located; the r2r-docs.sciphi.ai docs site returns 404 site-wide.
  - *Context & Memory* (`strong`, rank 3): Core function is persistent vector/knowledge-graph retrieval over ingested documents (search_file_knowledge tool) plus a Conversations API that threads and retrieves multi-turn chat by conversation_id, backed by the Postgres service in its Docker compose stack. ([evidence](https://github.com/SciPhi-AI/R2R/blob/main/py/r2r/r2r.toml))
  - *Lifecycle Hooks* (`unknown`, rank 0): Looked for pre-ingestion/pre-request middleware or before/after tool-call hooks; found none in the r2r.toml config, README, or search results, and the docs site (r2r-docs.sciphi.ai) is entirely down (404 on every page including root).
  - *Prompt Optimization* (`configurable`, rank 2): r2r.toml exposes named, swappable system-prompt templates per agent (rag_agent_static_prompt/rag_agent_dynamic_prompt) with no automatic tuning loop found. ([evidence](https://github.com/SciPhi-AI/R2R/blob/main/py/r2r/r2r.toml))
  - *Build vs Buy* (`2` — blueprint): Primary published artifact is the self-hosted, Docker/pip-installed RAG framework configured via r2r.toml rather than a hand-rolled loop; SciPhi Cloud exists as a separate managed serverless deployment of the same system with a free tier and enterprise plans. ([evidence](https://raw.githubusercontent.com/SciPhi-AI/R2R/main/py/README.md))

## 6. agent-squad (`2FastLabs/agent-squad`)
- **Name:** agent-squad
- **GitHub ID:** `2FastLabs/agent-squad`
- **URL:** https://github.com/2FastLabs/agent-squad
- **Category:** `frameworks` / Frameworks
- **Stars:** 7,824
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (squad orchestration)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** multi-agent
- **Description:** AWS-originated orchestrator (now under 2FastLabs): intent classification, streaming, SupervisorAgent; "agent-as-tools" so one agent delegates to a squad.
- **Example:** [E-commerce support sim](https://github.com/2FastLabs/agent-squad/tree/main/examples/ecommerce-support-simulator)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`unknown`, rank 0): README and docs describe tool integration (native functions, HTTP tools, MCP servers) but never address execution isolation, sandboxing, or containment for tool calls.
  - *Context & Memory* (`strong`, rank 3): ChatStorage is a pluggable interface with InMemoryChatStorage for dev and DynamoDbChatStorage/SqlChatStorage for production, persisting and fetching conversation history across sessions via save_chat_message()/fetch_chat(). ([evidence](https://github.com/2FastLabs/agent-squad))
  - *Lifecycle Hooks* (`partial`, rank 2): Agents accept an optional AgentCallbacks object for lifecycle events like new tokens in streaming responses; the docs describe it as event/observation handling (streaming), not a pre-execution veto mechanism. ([evidence](https://2fastlabs.github.io/agent-squad/agents/overview/))
  - *Prompt Optimization* (`configurable`, rank 2): Agent descriptions and the classifier's system prompt are user-editable to fix misrouting, and classifiers can be fully replaced by extending the abstract Classifier class, but no automatic tuning loop is documented. ([evidence](https://github.com/2FastLabs/agent-squad/blob/main/docs/src/content/docs/classifiers/overview.mdx))
  - *Build vs Buy* (`2` — blueprint): Open-source (Apache 2.0), self-hosted orchestration framework (Python/TypeScript/Swift) you run yourself on Lambda, containers, or on-device, configuring classifiers/agents/storage rather than a hosted control plane. ([evidence](https://raw.githubusercontent.com/2FastLabs/agent-squad/main/README.md))

## 7. AgentVerse (`OpenBMB/AgentVerse`)
- **Name:** AgentVerse
- **GitHub ID:** `OpenBMB/AgentVerse`
- **URL:** https://github.com/OpenBMB/AgentVerse
- **Category:** `frameworks` / Frameworks
- **Stars:** 5,184
- **Complexity Tier:** `complex` (rank 4) — complex (simulation envs, multi-agent — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** multi-agent, python
- **Description:** Task-solving and simulation envs for multi-LLM agents; deploy many agents in custom environments without building infra from scratch.
- **Example:** [NLP classroom sim](https://github.com/OpenBMB/AgentVerse/blob/main/agentverse/tasks/simulation/nlp_classroom_9players/config.yaml)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`unknown`, rank 0): Tool execution (web browser, Jupyter notebook, bing search) is delegated to the external XAgent ToolServer; no isolation/containment mechanism shipped by AgentVerse itself is documented.
  - *Context & Memory* (`basic`, rank 2): Agent `memory_type: chat_history` and the Updater rule component manage dialogue state only within one active simulation/task run; no persistence across sessions or compaction is documented. ([evidence](https://raw.githubusercontent.com/OpenBMB/AgentVerse/main/README.md))
  - *Lifecycle Hooks* (`partial`, rank 2): The environment's Selector rule component filters/discards invalid agent-generated messages after they're produced (an after-the-fact output validator), not a pre-execution blocking hook; Order/Visibility/Updater govern turn-taking and message routing rather than intercepting tool calls. ([evidence](https://github.com/OpenBMB/AgentVerse/blob/main/README.md))
  - *Prompt Optimization* (`configurable`, rank 2): Agent prompt_template fields with ${placeholder} substitution are set per-agent in config.yaml and filled at runtime via _fill_prompt_template; no automatic prompt tuning loop is documented. ([evidence](https://raw.githubusercontent.com/OpenBMB/AgentVerse/main/README.md))
  - *Build vs Buy* (`2` — blueprint): Self-hosted, config.yaml-driven framework for building task-solving or simulation multi-agent environments (describer/order/selector/updater/visibility rules) rather than raw API orchestration; no managed hosted offering beyond a HuggingFace Spaces demo. ([evidence](https://raw.githubusercontent.com/OpenBMB/AgentVerse/main/README.md))

## 8. youtu-agent (`TencentCloudADP/youtu-agent`)
- **Name:** youtu-agent
- **GitHub ID:** `TencentCloudADP/youtu-agent`
- **URL:** https://github.com/TencentCloudADP/youtu-agent
- **Category:** `frameworks` / Frameworks
- **Stars:** 4,643
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (minimal loop, open-model focus)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `retry` (rank 2)
- **License Status:** `unknown`
- **Tags:** none
- **Description:** Tencent Cloud's agent framework: a minimal tool-calling **harness** designed to perform well with open-source models, positioned as a lighter alternative to heavier orchestration frameworks.
- **Example:** [Project README](https://github.com/TencentCloudADP/youtu-agent#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): Ships BrowserE2BEnv/E2BEnv (cloud sandboxed execution) and a Docker-isolated BrowserEnv as first-class Environment options for production, distinct from the host-executing ShellLocalEnv which the docs explicitly flag as 'local development only.' ([evidence](https://tencentcloudadp.github.io/youtu-agent/env/))
  - *Context & Memory* (`basic`, rank 2): ContextManager is described as a configurable module for managing the agent's context window (token budgeting within a run); no documentation found of persistence across separate sessions. ([evidence](https://raw.githubusercontent.com/TencentCloudADP/youtu-agent/main/README.md))
  - *Lifecycle Hooks* (`unknown`, rank 0): Looked for before/after tool-call hooks beyond the mentioned (future-release) DBTracingProcessor for trajectory analysis; no evidence of a blocking pre-execution hook surface was found in the README or reachable docs pages.
  - *Prompt Optimization* (`configurable`, rank 2): Agent instructions/system prompts are set via YAML config (agent.instructions) or overridden directly in the SimpleAgent constructor; no automatic prompt-tuning loop is documented. ([evidence](https://tencentcloudadp.github.io/youtu-agent/agents/))
  - *Build vs Buy* (`2` — blueprint): Self-hosted, YAML-config-driven agent framework (Environment/ContextManager/Benchmark components) deployable from source or Docker; Tencent Cloud's Agent Development Platform (ADP) is a separate enterprise offering named alongside it. ([evidence](https://raw.githubusercontent.com/TencentCloudADP/youtu-agent/main/README.md))

## 9. Bee Agent Framework (`i-am-bee/beeai-framework`)
- **Name:** Bee Agent Framework
- **GitHub ID:** `i-am-bee/beeai-framework`
- **URL:** https://github.com/i-am-bee/beeai-framework
- **Category:** `frameworks` / Frameworks
- **Stars:** 3,471
- **Complexity Tier:** `complex` (rank 4) — complex (production multi-agent — product suite)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** mcp, multi-agent, python, typescript
- **Description:** Python + TypeScript, LF AI–backed; MCP/ACP, workflows, Requirement Agent; the one that pushes "production multi-agent" without LangChain.
- **Example:** [ReAct agent example](https://github.com/i-am-bee/beeai-framework/blob/main/python/examples/agents/react.py)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): The SandboxTool for code execution requires the separate, optional beeai-code-interpreter service (its own Docker containers); isolation is delegated to that external companion project rather than enforced by beeai-framework's own execution path. ([evidence](https://framework.beeai.dev/modules/tools))
  - *Context & Memory* (`basic`, rank 2): Memory strategies (unlimited/last-k/token-limited/summarization) and BaseMemory snapshot methods manage the live run's conversation history; the docs describe no persistence of that state across separate sessions. ([evidence](https://framework.beeai.dev/modules/memory))
  - *Lifecycle Hooks* (`full`, rank 3): Middleware can set the `output` property on a component's `start` event to skip the underlying execution (e.g. an LLM call) entirely and return a mocked value instead, modify `input` before execution, and abort a run mid-stream via RunContext controller.abort(). ([evidence](https://framework.beeai.dev/modules/middleware))
  - *Prompt Optimization* (`configurable`, rank 2): Agents take first-class `role`/`instructions` parameters for system-prompt customization at construction time; no automatic prompt-tuning loop is documented. ([evidence](https://raw.githubusercontent.com/i-am-bee/beeai-framework/main/README.md))
  - *Build vs Buy* (`2` — blueprint): Self-hosted, pip/npm-installed agent SDK (Python + TypeScript) you configure and run; the companion Agent Stack (formerly BeeAI Platform) is itself open, self-hostable deployment infrastructure rather than a managed cloud service. ([evidence](https://raw.githubusercontent.com/i-am-bee/beeai-framework/main/README.md))

## 10. AgentStack (`agentstack-ai/AgentStack`)
- **Name:** AgentStack
- **GitHub ID:** `agentstack-ai/AgentStack`
- **URL:** https://github.com/agentstack-ai/AgentStack
- **Category:** `frameworks` / Frameworks
- **Stars:** 2,198
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (scaffold, multi-backend)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** none
- **Description:** Scaffolds full agent projects; plugs in CrewAI, LangGraph, OpenAI Swarm, LlamaStack and wires AgentOps observability from day one.
- **Example:** [Research assistant crew](https://github.com/agentstack-ai/AgentStack/tree/main/examples/research_assistant)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): The bundled CodeInterpreterTool runs agent-generated Python in a Docker container built on first use ('secure, isolated environment'), shipped as one of AgentStack's own core tools rather than delegated to a third party. ([evidence](https://docs.agentstack.sh/tools/tool/code-interpreter))
  - *Context & Memory* (`unknown`, rank 0): Looked for a memory/context-persistence module in AgentStack's own docs (vs. relying on whichever of CrewAI/LangGraph/OpenAI Swarms/LlamaIndex is scaffolded); found none in the docs index or introduction.
  - *Lifecycle Hooks* (`partial`, rank 2): AgentOps is 'baked into AgentStack projects by default' for monitoring, replay analytics, and compliance tracking -- observability/tracing, not a documented pre-execution blocking hook. ([evidence](https://docs.agentstack.sh/llms.txt))
  - *Prompt Optimization* (`configurable`, rank 2): Agent role/goal/backstory and per-task description/expected-output are set declaratively in agents.yaml/tasks.yaml, independent of the underlying framework chosen; no automatic tuning loop is documented. ([evidence](https://docs.agentstack.sh/llms.txt))
  - *Build vs Buy* (`2` — blueprint): A CLI scaffolder ('create-next-app for agents') that generates a self-hosted project pre-wired with a chosen framework (CrewAI/LangGraph/OpenAI Swarms/LlamaIndex), a standardized agents.yaml/tasks.yaml config layer, and built-in tools -- you configure rather than hand-write the agent loop; no managed hosting offering found. ([evidence](https://docs.agentstack.sh/introduction))

## 11. AgentSilex (`howl-anderson/agentsilex`)
- **Name:** AgentSilex
- **GitHub ID:** `howl-anderson/agentsilex`
- **URL:** https://github.com/howl-anderson/agentsilex
- **Category:** `frameworks` / Frameworks
- **Stars:** 461
- **Complexity Tier:** `super simple` (rank 1) — super simple (~300 LOC)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** python
- **Description:** ~300 lines of readable agent code on top of LiteLLM; the "I want to see the whole loop" option for learning or minimal production.
- **Example:** [Simple weather agent](https://github.com/howl-anderson/agentsilex/blob/main/demo/simple_agent.py)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`unknown`, rank 0): Looked for any isolation mechanism around tool execution in the README and repo overview; none is documented one way or the other for this ~300-line minimal framework.
  - *Context & Memory* (`basic`, rank 2): Session tracks dialog history and shared mutable state across tools/turns for the live run only; the README's own Roadmap lists 'State Persistence - Save and restore agent sessions' as a not-yet-implemented future feature. ([evidence](https://raw.githubusercontent.com/howl-anderson/agentsilex/main/README.md))
  - *Lifecycle Hooks* (`partial`, rank 2): A 'pluggable callback system for implementing custom behaviors (ReAct, Chain-of-Thought, logging, etc.)' and callback-based memory management exist, but the README does not document specific before/after hook points or confirm callbacks can block/veto a tool call before it runs. ([evidence](https://raw.githubusercontent.com/howl-anderson/agentsilex/main/README.md))
  - *Prompt Optimization* (`configurable`, rank 2): Agents are created with a first-class 'instructions' parameter for custom system-prompt text; no automatic tuning loop is documented. ([evidence](https://raw.githubusercontent.com/howl-anderson/agentsilex/main/README.md))
  - *Build vs Buy* (`1` — build): Explicitly positioned as '~300 lines of readable code. Full control, no magic' -- a transparent, hackable primitive set on top of LiteLLM that you read and compose yourself rather than an opinionated runtime; self-hosted, PyPI-installed, no managed offering. ([evidence](https://raw.githubusercontent.com/howl-anderson/agentsilex/main/README.md))

## 12. Ailoy (`brekkylab/ailoy`)
- **Name:** Ailoy
- **GitHub ID:** `brekkylab/ailoy`
- **URL:** https://github.com/brekkylab/ailoy
- **Category:** `frameworks` / Frameworks
- **Stars:** 343
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (agent SDK, microVM per agent)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** sandbox, rust, python, typescript
- **Description:** Agent SDK with Python, Node.js, and Rust bindings that runs the agent loop and tool calls for you and gives every agent its own Linux microVM, so installs, code execution, and GPU use stay isolated from the host.
- **Example:** [Project README](https://github.com/brekkylab/ailoy#readme)

## 13. SuperAgentX (`superagentxai/superagentx`)
- **Name:** SuperAgentX
- **GitHub ID:** `superagentxai/superagentx`
- **URL:** https://github.com/superagentxai/superagentx
- **Category:** `frameworks` / Frameworks
- **Stars:** 212
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (minimal surface)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** multi-agent, python
- **Description:** Lightweight multi-agent orchestrator with an AGI-angle; minimal surface, docs-first, for teams that want orchestration without the kitchen sink.
- **Example:** [Parallel marketing agents](https://github.com/superagentxai/superagentx/blob/master/examples/agents/parallel_agents.py)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Human-approval gates can pause/abort sensitive actions before they run, but this is an approval prompt, not execution isolation -- no container/VM/restricted-filesystem sandboxing for tools is documented; tool execution (e.g. Playwright browser automation) otherwise runs on the host. ([evidence](https://github.com/superagentxai/superagentx))
  - *Context & Memory* (`strong`, rank 3): Uses SQL + Vector databases (SQLite/PostgreSQL) to persist workflow state, agent decisions, tool outputs, and 'context & memory snapshots' for user-specific context retrieval across sessions. ([evidence](https://github.com/superagentxai/superagentx))
  - *Lifecycle Hooks* (`partial`, rank 2): The Human Approval Governance Agent pauses a sensitive action for explicit human approval before resuming or aborting, with audit logs persisted separately - a built-in approval flow rather than a programmable pre-execution hook API. ([evidence](https://github.com/superagentxai/superagentx))
  - *Prompt Optimization* (`configurable`, rank 2): Agents take PromptTemplate objects for customizable per-agent system messages; no automatic prompt-tuning loop is documented. ([evidence](https://github.com/superagentxai/superagentx))
  - *Build vs Buy* (`2` — blueprint): Self-hosted, policy-driven agent framework (MIT) with a 'Unified Control Plane' for tools/MCPs/models/policies you configure and run via WebSocket/REST/console interfaces, rather than a hosted managed platform. ([evidence](https://github.com/superagentxai/superagentx))
