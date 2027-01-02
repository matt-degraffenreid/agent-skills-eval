# Batch Manifest: `06-frameworks-part1`

- **Category:** `frameworks` — Frameworks (part1)
- **Project Count:** 14 (deep-dives: 12, archived: 1, unknown license: 0)
- **Source Snapshot:** `RyanAlberts/best-of-Agent-Harnesses` @ `50e8fcd02e9902a95e226ccd979971105f4924c0` (stars captured `2026-12-27`, catalog SHA-256 `1615a9c6d058f1cebbfe71b3fbe9bd670af1ae9dac0f5b136d2afd1ac5c0dd61`)
- **Result Target:** `.audit/results/06-frameworks-part1.md`

---

## 1. n8n (`n8n-io/n8n`)
- **Name:** n8n
- **GitHub ID:** `n8n-io/n8n`
- **URL:** https://github.com/n8n-io/n8n
- **Category:** `frameworks` / Frameworks
- **Stars:** 215,731
- **Complexity Tier:** `complex` (rank 4) — complex (400+ nodes, workflow engine — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `durable` (rank 4)
- **License Status:** `restricted (Fair-code)`
- **Tags:** workflow, local, typescript
- **Description:** Fair-code workflow engine with 400+ nodes and native AI nodes; the self-hosted Zapier that actually does agents and LangChain.
- **Example:** [Agent vs chain workflow](https://github.com/n8n-io/n8n-docs/blob/main/docs/advanced-ai/examples/agent-chain-comparison.md)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): The Code node runs JS in a vm2/isolated-vm sandbox with built-in and external module imports denied by default (NODE_FUNCTION_ALLOW_BUILTIN/NODE_FUNCTION_ALLOW_EXTERNAL), and Task Runners execute code in a separate process outside the main instance. ([evidence](https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/enable-modules-in-code-node))
  - *Context & Memory* (`strong`, rank 3): AI Agent nodes attach memory sub-nodes backed by persistent stores (Postgres Chat Memory, Redis Chat Memory, Zep, Motorhead) in addition to session-only Simple Memory, with a Chat Memory Manager node for advanced history trimming. ([evidence](https://docs.n8n.io/build/integrate-ai/understand-ai-components/how-memory-works))
  - *Lifecycle Hooks* (`partial`, rank 2): Human-in-the-loop review attached to AI Agent tools pauses the workflow pre-execution for an Approve/Deny decision (Deny cancels the action) - a built-in approval gate, not a user-programmable tool-interception hook. ([evidence](https://docs.n8n.io/build/integrate-ai/ai-examples/human-in-the-loop-for-tools))
  - *Prompt Optimization* (`configurable`, rank 2): The Agent node exposes a manually-edited System Message field to guide agent behavior before conversation starts; there is no automatic prompt tuning or refinement loop. ([evidence](https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.agent/tools-agent))
  - *Build vs Buy* (`2` — blueprint): Primary artifact is the self-hostable fair-code workflow engine (Sustainable Use License) that users deploy and configure with nodes/credentials; n8n Cloud is a named hosted alternative, not the repo's installed artifact. ([evidence](https://raw.githubusercontent.com/n8n-io/n8n/HEAD/README.md))

## 2. AutoGPT (`Significant-Gravitas/AutoGPT`)
- **Name:** AutoGPT
- **GitHub ID:** `Significant-Gravitas/AutoGPT`
- **URL:** https://github.com/Significant-Gravitas/AutoGPT
- **Category:** `frameworks` / Frameworks
- **Stars:** 188,767
- **Complexity Tier:** `complex` (rank 4) — complex (autonomous loop, tools, memory — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `restricted (Polyform-SU)`
- **Tags:** memory, evals, python
- **Description:** The original autonomous loop: goal in, agent iterates with tools and memory; Forge is the dev framework, Benchmark the eval harness.
- **Example:** [Medium blogger graph](https://github.com/Significant-Gravitas/AutoGPT/blob/master/autogpt_platform/graph_templates/Medium%20Blogger_v28.json)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): Classic AutoGPT's CodeExecutorConfiguration runs generated code inside a dedicated Docker sandbox container (docker_container_name: "agent_sandbox") and RESTRICT_TO_WORKSPACE (default True) confines file read/write to the agent workspace directory unless explicitly disabled. ([evidence](https://docs.agpt.co/classic/configuration/options/))
  - *Context & Memory* (`strong`, rank 3): Platform agents attach a Mem0 memory block whose stored content "persist[s] across workflow executions" and can be scoped per user/run/agent, with a companion retrieval block doing semantic search over stored memories. ([evidence](https://agpt.co/docs/integrations/block-integrations/basic))
  - *Lifecycle Hooks* (`partial`, rank 2): The Platform dashboard surfaces "every agent, run, cost, and action that needs your attention" as post-hoc observability/logging; official docs pages describing a pre-execution approval-gate block could not be reached this session to confirm blocking behavior. ([evidence](https://raw.githubusercontent.com/Significant-Gravitas/AutoGPT/HEAD/README.md))
  - *Prompt Optimization* (`configurable`, rank 2): Agents are authored either by describing "the job in plain English" or by wiring blocks (including LLM/prompt blocks) in the visual builder for exact per-step control; no automatic prompt-tuning loop is documented. ([evidence](https://raw.githubusercontent.com/Significant-Gravitas/AutoGPT/HEAD/README.md))
  - *Build vs Buy* (`2` — blueprint): The repo installs the self-hostable AutoGPT Server/Frontend Platform ("you provide the infrastructure and model API keys"); the hosted AutoGPT Platform is offered as a named managed alternative for those who don't want to self-host. ([evidence](https://raw.githubusercontent.com/Significant-Gravitas/AutoGPT/HEAD/README.md))

## 3. Dify (`langgenius/dify`)
- **Name:** Dify
- **GitHub ID:** `langgenius/dify`
- **URL:** https://github.com/langgenius/dify
- **Category:** `frameworks` / Frameworks
- **Stars:** 163,819
- **Complexity Tier:** `complex` (rank 4) — complex (one-stop platform — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `retry` (rank 2)
- **License Status:** `restricted (Fair-code)`
- **Tags:** low-code, rag, python
- **Description:** One-stop LLM app platform: visual workflows, RAG pipeline, 50+ tools, model management; "ship from prototype to prod" in a single UI.
- **Example:** [Customer-service bot](https://github.com/langgenius/dify-docs/blob/main/en/use-dify/tutorials/customer-service-bot.mdx)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): DifySandbox executes Code/Template-Transform/Code-Interpreter node code behind a seccomp system-call whitelist, an isolated per-execution filesystem, and network-isolated proxy containers, rather than running user code directly on the host. ([evidence](https://dify.ai/blog/difysandbox-goes-open-source-secure-execution-of-code))
  - *Context & Memory* (`strong`, rank 3): Session-scoped Conversation Variables handle short-term context, while Knowledge Bases persist document content as vector embeddings (13+ supported vector DB backends) so the same processed knowledge is reused across applications and sessions. ([evidence](https://docs.dify.ai/en/cloud/use-dify/knowledge/readme))
  - *Lifecycle Hooks* (`full`, rank 3): The moderation extension exposes app.moderation.input (runs before the query reaches the app) and app.moderation.output hooks whose response can be direct_output (blocks the request with a preset reply) or overridden (rewrites the content) before/after the LLM call. ([evidence](https://legacy-docs.dify.ai/guides/extension/api-based-extension/moderation))
  - *Prompt Optimization* (`native`, rank 3): The Prompt IDE ships a built-in Prompt Generator (INSTRUCTION_GENERATE_TEMPLATE_PROMPT / LLM_MODIFY_PROMPT_SYSTEM) that feeds the previous run's output back to an LLM to rewrite the prompt toward a stated ideal output, an in-harness feedback-driven refinement loop rather than only manual editing. ([evidence](https://github.com/langgenius/dify/blob/main/api/core/llm_generator/prompts.py))
  - *Build vs Buy* (`2` — blueprint): Repo installs the self-hostable Community Edition (Docker Compose); Dify Cloud is a named hosted alternative and Enterprise adds a separate license, but the primary published artifact is the self-run platform. ([evidence](https://raw.githubusercontent.com/langgenius/dify/HEAD/README.md))

## 4. langflow (`langflow-ai/langflow`)
- **Name:** langflow
- **GitHub ID:** `langflow-ai/langflow`
- **URL:** https://github.com/langflow-ai/langflow
- **Category:** `frameworks` / Frameworks
- **Stars:** 157,551
- **Complexity Tier:** `complex` (rank 4) — complex (low-code, visual — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `retry` (rank 2)
- **License Status:** `open-source`
- **Tags:** low-code, python
- **Description:** Low-code UI to build and deploy LangChain/LangGraph flows; visual DAG editor and one-click run.
- **Example:** [Chat with RAG flow](https://github.com/langflow-ai/langflow/blob/main/docs/docs/Tutorials/chat-with-rag.mdx)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): Custom Python components, the Python Interpreter node, and CSV Agent execute arbitrary Python directly in the host Langflow backend process with full filesystem/network access and no per-user isolation by design. ([evidence](https://docs.langflow.org/security))
  - *Context & Memory* (`strong`, rank 3): Memory bases are per-flow vector stores that auto-ingest conversation messages and persist context across sessions, on top of session-ID-scoped chat memory and optional external Mem0/Redis backends. ([evidence](https://docs.langflow.org/memory))
  - *Lifecycle Hooks* (`full`, rank 3): The beta Policies component wraps tools in a ToolGuard generated from natural-language business rules that "runs before tool execution," blocking calls that violate policy, alongside a separate Guardrails component that validates input before it flows downstream. ([evidence](https://docs.langflow.org/policies))
  - *Prompt Optimization* (`configurable`, rank 2): Prompt Template components feed a Language Model's System Message input and expose curly-brace template variables sourced from other components or global variables; there is no automatic prompt-tuning mechanism. ([evidence](https://docs.langflow.org/components-prompts))
  - *Build vs Buy* (`2` — blueprint): Repo installs the open-source, self-hostable (pip/Docker) visual flow builder; DataStax Langflow is a separate fully-managed cloud version of the same OSS foundation offered as a hosted alternative. ([evidence](https://docs.datastax.com/en/langflow/index.html))

## 5. langchain (`langchain-ai/langchain`)
- **Name:** langchain
- **GitHub ID:** `langchain-ai/langchain`
- **URL:** https://github.com/langchain-ai/langchain
- **Category:** `frameworks` / Frameworks
- **Stars:** 151,250
- **Complexity Tier:** `complex` (rank 4) — complex (kitchen-sink ecosystem — product suite)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `retry` (rank 2)
- **License Status:** `open-source`
- **Tags:** python
- **Description:** Chains, tools, retrievers, and agents; the usual entry point for "add tools to an LLM" in Python/JS.
- **Example:** [Build an agent notebook](https://github.com/langchain-ai/langchain-academy/blob/main/module-1/agent.ipynb)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Built-in tools like the Python REPL tool carry an explicit warning ("can execute arbitrary code on the host machine... Use with caution") with no sandbox by default; isolation is delegated to the separate opt-in langchain-sandbox (Pyodide/Deno) project. ([evidence](https://docs.langchain.com/oss/python/integrations/tools/python))
  - *Context & Memory* (`strong`, rank 3): Agent state is persisted via checkpointers (SqliteSaver, PostgresSaver, etc.) so a thread can be resumed across sessions, and the built-in SummarizationMiddleware compacts long message history through a chat model rather than just discarding it. ([evidence](https://docs.langchain.com/oss/python/langchain/short-term-memory))
  - *Lifecycle Hooks* (`full`, rank 3): The middleware system's wrap_tool_call hook wraps every tool call and can short-circuit it (zero handler invocations) by returning a substitute response instead of executing the tool, i.e. a user-definable pre-execution block; before_model/after_model hooks add further before/after interception. ([evidence](https://docs.langchain.com/oss/python/langchain/middleware/custom))
  - *Prompt Optimization* (`configurable`, rank 2): create_agent takes a system_prompt parameter and PromptTemplate/ChatPromptTemplate/SystemMessagePromptTemplate provide first-class templated prompt customization; the core framework has no automatic prompt-tuning loop of its own. ([evidence](https://python.langchain.com/docs/concepts/prompt_templates/))
  - *Build vs Buy* (`1` — build): Core LangChain is a Python/JS library of chains, tools, retrievers, and agent primitives that you compose and own the loop for; LangSmith/LangGraph Platform are separate paid deployment/observability products, not what pip install langchain gives you. ([evidence](https://raw.githubusercontent.com/langchain-ai/langchain/HEAD/README.md))

## 6. browser-use (`browser-use/browser-use`)
- **Name:** browser-use
- **GitHub ID:** `browser-use/browser-use`
- **URL:** https://github.com/browser-use/browser-use
- **Category:** `frameworks` / Frameworks
- **Stars:** 124,496
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (LLM + browser, CDP)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `retry` (rank 2)
- **License Status:** `open-source`
- **Tags:** browser, python
- **Description:** Python web-agent **harness**: natural-language goals become browser actions, driven directly over the Chrome DevTools Protocol (it dropped Playwright in August 2025). The biggest community in the browser-agent category.
- **Example:** [Grocery shopping agent](https://github.com/browser-use/browser-use/blob/main/examples/use-cases/shopping.py)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): The open-source library drives a real local (or user-supplied) browser directly with no isolation by default; the only enforced restriction is the configurable Browser(allowed_domains=[...]) navigation allowlist, which has had documented bypasses. True process isolation is a Browser Use Cloud (hosted) feature, not something the OSS library ships. ([evidence](https://docs.browser-use.com/examples/templates/sensitive-data))
  - *Context & Memory* (`basic`, rank 2): Within a run, agent.add_new_task() lets one long-lived session carry state/auth across chained tasks and save_conversation_path logs chat history to files, but there is no vector/semantic memory or intelligent compaction shipped in the OSS core; Browser Use Cloud separately advertises "persistent filesystem and memory." ([evidence](https://raw.githubusercontent.com/browser-use/browser-use/HEAD/README.md))
  - *Lifecycle Hooks* (`partial`, rank 2): on_step_start and on_step_end fire once per agent step (before the agent decides its next batch of actions / after it finishes executing them) giving read/modify access to agent state, but the docs state hooks cannot block or rewrite an individual action before it runs and recommend custom tools instead for that. ([evidence](https://docs.browser-use.com/customize/hooks))
  - *Prompt Optimization* (`configurable`, rank 2): Agents support extend_system_message or override_system_message to customize the default system prompt; no automatic prompt-tuning loop is documented. ([evidence](https://raw.githubusercontent.com/browser-use/browser-use/HEAD/README.md))
  - *Build vs Buy* (`2` — blueprint): The repo installs a self-hosted Python Agent class that already implements the ReAct-style browser loop (you configure task/llm/tools rather than write the loop); Browser Use Cloud is a named fully-hosted managed alternative. ([evidence](https://raw.githubusercontent.com/browser-use/browser-use/HEAD/README.md))

## 7. Flowise (`FlowiseAI/Flowise`)
- **Name:** Flowise
- **GitHub ID:** `FlowiseAI/Flowise`
- **URL:** https://github.com/FlowiseAI/Flowise
- **Category:** `frameworks` / Frameworks
- **Stars:** 55,630
- **Complexity Tier:** `complex` (rank 4) — complex (low-code, drag-drop — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `retry` (rank 2)
- **License Status:** `restricted (Apache+CLA)`
- **Tags:** low-code, typescript
- **Archived:** `2026-08-16`
- **Description:** Drag-and-drop LangChain UI; deploy flows without code. The low-code sibling to Langflow, with a different component and hosting story.
- **Example:** [Agentic RAG flow](https://github.com/FlowiseAI/Flowise/blob/main/packages/server/marketplaces/agentflowsv2/Agentic%20RAG.json)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): Custom Function/Tool nodes execute JavaScript inside NodeVM, "an isolated V8 context with a custom module loader that enforces dependency and built-in module allowlists"; built-in modules, external packages, and filesystem access are all denied by default unless explicitly whitelisted via TOOL_FUNCTION_BUILTIN_DEP/TOOL_FUNCTION_EXTERNAL_DEP/ALLOW_BUILTIN_DEP. ([evidence](https://deepwiki.com/FlowiseAI/Flowise/6.3-sandbox-security))
  - *Context & Memory* (`strong`, rank 3): Chat memory nodes persist conversation history in the chat_message database table (or external Redis/DynamoDB/MongoDB Atlas/Zep backends) keyed by a sessionId, surviving app restarts rather than living only in the request. ([evidence](https://docs.flowiseai.com/integrations/langchain/memory/buffer-window-memory))
  - *Lifecycle Hooks* (`full`, rank 3): Simple Prompt Moderation uses an LLM to check a user query against a deny list and, on a match, outputs a default error message instead of forwarding it, preventing the problematic input from ever reaching the primary LLM/tool call. ([evidence](https://docs.flowiseai.com/integrations/langchain/moderation/simple-prompt-moderation))
  - *Prompt Optimization* (`configurable`, rank 2): Chat Prompt Template nodes expose editable system/human messages with prompt-value variables, and overrideConfig.systemMessagePrompt lets callers override the system message per API call; no automatic prompt-tuning loop is documented. ([evidence](https://docs.flowiseai.com/integrations/langchain/prompts/chat-prompt-template))
  - *Build vs Buy* (`2` — blueprint): Repo installs the self-hostable, config/flow-driven LangChain UI (deployable to AWS/Azure/GCP/DO); Flowise Cloud is a named managed hosting alternative, not the primary installed artifact. ([evidence](https://raw.githubusercontent.com/FlowiseAI/Flowise/HEAD/README.md))

## 8. llama-index (`run-llama/llama_index`)
- **Name:** llama-index
- **GitHub ID:** `run-llama/llama_index`
- **URL:** https://github.com/run-llama/llama_index
- **Category:** `frameworks` / Frameworks
- **Stars:** 53,412
- **Complexity Tier:** `complex` (rank 4) — complex (RAG + agents — product suite)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `retry` (rank 2)
- **License Status:** `open-source`
- **Tags:** rag, python
- **Description:** Data-centric: indexing, RAG, and query engines; agent abstractions sit on top of your data pipelines.
- **Example:** [Research assistant workflow](https://github.com/run-llama/llama_index/blob/main/docs/examples/agent/agent_workflow_research_assistant.ipynb)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): The built-in code-interpreter tool gives the agent direct subprocess.run access on the host ("not recommended to be used in a production setting, and would require heavy sandboxing"); real isolation is only available by opting into an external service like Azure Container Apps Dynamic Sessions. ([evidence](https://pypi.org/project/llama-index-tools-code-interpreter/))
  - *Context & Memory* (`strong`, rank 3): The Memory class combines a short-term token-budgeted buffer with pluggable long-term MemoryBlocks (FactExtractionMemoryBlock, VectorMemoryBlock) and is backed by SQLite by default (swappable for Postgres), persisting chat/fact/vector history across restarts rather than only within the process. ([evidence](https://developers.llamaindex.ai/python/framework/module_guides/deploying/agents/memory/))
  - *Lifecycle Hooks* (`partial`, rank 2): The CallbackManager fires handlers on event start/end and maintains a trace stack for debugging/tracing (e.g. LlamaDebugHandler, Wandb/OpenAI fine-tuning handlers); this is observability instrumentation, not a documented mechanism to veto or rewrite a tool call before it runs. ([evidence](https://docs.llamaindex.ai/en/stable/module_guides/observability/callbacks/root/))
  - *Prompt Optimization* (`configurable`, rank 2): ReActAgent/FunctionAgent accept a system_prompt constructor argument appended to the core agent prompt, and prompts can be swapped post-construction via agent.update_prompts(); no automatic prompt-tuning loop is documented. ([evidence](https://developers.llamaindex.ai/python/framework/module_guides/deploying/agents/))
  - *Build vs Buy* (`1` — build): llama-index-core is a Python library of indices, retrievers, and agent primitives you import and compose to write your own RAG/agent pipeline; LlamaCloud/LlamaParse are separate managed products for parsing/indexing, not the installed artifact itself. ([evidence](https://raw.githubusercontent.com/run-llama/llama_index/HEAD/README.md))

## 9. langgraph (`langchain-ai/langgraph`)
- **Name:** langgraph
- **GitHub ID:** `langchain-ai/langgraph`
- **URL:** https://github.com/langchain-ai/langgraph
- **Category:** `frameworks` / Frameworks
- **Stars:** 46,869
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (graphs, checkpointing, durable exec)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `durable` (rank 4)
- **License Status:** `open-source`
- **Tags:** workflow, python
- **Description:** State-machine graphs over LLM steps; checkpointing, human-in-the-loop, and durable execution so workflows survive restarts.
- **Example:** [Customer support agent](https://github.com/langchain-ai/langgraph/blob/main/examples/customer-support/customer-support.ipynb)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Core langgraph's ToolNode executes tool calls directly in the host process with no built-in isolation; sandboxed code execution is delegated to the separate (now-archived) langchain-sandbox package or third-party platforms like Modal/E2B. ([evidence](https://github.com/langchain-ai/langchain-sandbox))
  - *Context & Memory* (`strong`, rank 3): A checkpointer (PostgresSaver/SqliteSaver) persists full graph-state snapshots per thread_id across process restarts and enables resume-from-checkpoint, plus a separate long-term cross-thread store distinct from thread-scoped checkpoints. ([evidence](https://docs.langchain.com/oss/python/langgraph/persistence))
  - *Lifecycle Hooks* (`full`, rank 3): The interrupt() function can be called inside any node or tool to pause execution before it completes, letting a human approve, edit (override the input via Command(resume=...)), or cancel the pending action. ([evidence](https://docs.langchain.com/oss/python/langgraph/interrupts))
  - *Prompt Optimization* (`configurable`, rank 2): System prompts are assembled per-run through a @dynamic_prompt decorator that reads typed Runtime context (e.g. user_id) — entirely developer-written logic — with no automatic prompt tuning/optimization loop shipped in core langgraph. ([evidence](https://docs.langchain.com/oss/python/langchain/runtime))
  - *Build vs Buy* (`1` — build): langgraph is a pip/npm-installed low-level graph-orchestration library (StateGraph/Pregel API) you import and run in your own process with no required runtime; LangGraph Platform is the paid managed/self-hosted deployment tier for the same graphs. ([evidence](https://raw.githubusercontent.com/langchain-ai/langgraph/main/README.md))

## 10. agno (`agno-agi/agno`)
- **Name:** agno
- **GitHub ID:** `agno-agi/agno`
- **URL:** https://github.com/agno-agi/agno
- **Category:** `frameworks` / Frameworks
- **Stars:** 43,633
- **Complexity Tier:** `complex` (rank 4) — complex (memory, KB, observability — product suite)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** memory, evals, python
- **Description:** Python agents with memory, knowledge bases, tools, and structured outputs; continues the PhiData-era product line under the Agno name—production apps, evals, and pipelines.
- **Example:** [Agent with tools](https://github.com/agno-agi/agno/blob/main/cookbook/02_agents/01_quickstart/agent_with_tools.py)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): PythonTools can run/save-and-run Python and pip-install packages; the only restriction mechanism is a configurable include_tools/exclude_tools allowlist for "safe mode" (all functions available unrestricted by default), with no container/VM isolation documented for the built-in tool. ([evidence](https://docs.agno.com/examples/tools/python-tools))
  - *Context & Memory* (`strong`, rank 3): Adding a storage driver (Sqlite/Postgres/Mongo/etc.) persists agent sessions and user memories to a database keyed by session ID so state survives past the current execution cycle, on top of separate session-scoped chat history. ([evidence](https://docs-v1.agno.com/agents/memory))
  - *Lifecycle Hooks* (`full`, rank 3): tool_hooks receive the wrapped function call pre-execution and can raise or return a substitute result to block/replace it (pre_hook/post_hook on @tool), in addition to requires_confirmation human-in-the-loop gates. ([evidence](https://docs.agno.com/tools/hooks))
  - *Prompt Optimization* (`configurable`, rank 2): Agents take an instructions list plus description/additional_context/expected_output parameters that assemble the system message, and instructions can be updated dynamically at runtime; no automatic prompt-tuning loop is documented. ([evidence](https://docs.agno.com/context/agent/overview))
  - *Build vs Buy* (`2` — blueprint): The repo installs AgentOS, a self-hosted FastAPI runtime you deploy in your own cloud/data center with your own database; the os.agno.com Control Plane is only a browser client against your own instance, not a hosted execution backend. ([evidence](https://www.agno.com/agentos))

## 11. mastra (`mastra-ai/mastra`)
- **Name:** mastra
- **GitHub ID:** `mastra-ai/mastra`
- **URL:** https://github.com/mastra-ai/mastra
- **Category:** `frameworks` / Frameworks
- **Stars:** 30,391
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (TS-first, minimal boilerplate)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `durable` (rank 4)
- **License Status:** `restricted (Elastic-2.0)`
- **Tags:** typed, typescript
- **Description:** TypeScript-first; agents, tools, and workflows with a single runtime and minimal boilerplate.
- **Example:** [Durable research agent](https://github.com/mastra-ai/mastra/tree/main/examples/durable-agents)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): Mastra ships a first-party WorkspaceSandbox abstraction with importable isolated providers (E2BSandbox, DaytonaSandbox, BlaxelSandbox cloud sandboxes; AppleContainerSandbox OCI containers; RailwaySandbox VMs) alongside LocalSandbox, so agents can be given "an isolated computer to work in" rather than only host execution. ([evidence](https://mastra.ai/docs/workspace/sandbox))
  - *Context & Memory* (`strong`, rank 3): The Memory system persists conversation threads, messages, and working memory through configured storage providers plus vector-search-backed semantic recall of older messages, surviving application restarts rather than only the live request. ([evidence](https://mastra.ai/docs/memory/overview))
  - *Lifecycle Hooks* (`full`, rank 3): A workflow step calling suspend() saves the current execution state as a snapshot and halts; nothing past that step runs until resume() is explicitly called (e.g. after human approval), giving a genuine pre-execution block on the next action. ([evidence](https://mastra.ai/docs/workflows/suspend-and-resume))
  - *Prompt Optimization* (`configurable`, rank 2): Agents take an instructions string, per-call system prompts can supplement it via generate(), and reusable prompt blocks with {{variable}} templating compose the system prompt; no automatic prompt-tuning loop is documented. ([evidence](https://mastra.ai/docs/agents/overview))
  - *Build vs Buy* (`2` — blueprint): Repo installs the self-hostable TypeScript agent/workflow runtime (deployable as a standalone server or embedded in Next.js/Node); Mastra Cloud/Studio are separate hosted tooling layered on top, not required to run the framework. ([evidence](https://raw.githubusercontent.com/mastra-ai/mastra/HEAD/README.md))

## 12. semantic-kernel (`microsoft/semantic-kernel`)
- **Name:** semantic-kernel
- **GitHub ID:** `microsoft/semantic-kernel`
- **URL:** https://github.com/microsoft/semantic-kernel
- **Category:** `frameworks` / Frameworks
- **Stars:** 28,918
- **Complexity Tier:** `complex` (rank 4) — complex (enterprise, multi-language — product suite)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `retry` (rank 2)
- **License Status:** `open-source`
- **Tags:** python
- **Description:** Microsoft's plugin and planner layer for LLMs; C#, Python, Java; strong on enterprise auth and orchestration.
- **Example:** [Chat completion agent](https://github.com/microsoft/semantic-kernel/blob/main/python/samples/getting_started_with_agents/chat_completion/step01_chat_completion_agent_simple.py)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Native plugin functions execute in-process with no built-in container/VM isolation; Code Interpreter's sandboxing "depends on the underlying agent provider" (delegated to e.g. Azure/OpenAI's hosted sandbox) and Microsoft's own guidance says the LLM is not a security boundary and isolated execution must be architected by the developer. ([evidence](https://github.com/MicrosoftDocs/semantic-kernel-docs/blob/main/agent-framework/agents/tools/code-interpreter.md))
  - *Context & Memory* (`strong`, rank 3): Vector DB connectors (Azure AI Search, Elasticsearch, Chroma, etc.) provide semantic memory, and AgentThread/ChatHistoryAgentThread objects can be serialized (thread.Serialize()/DeserializeThreadAsync) to persist and resume conversation state across sessions rather than only in-process. ([evidence](https://learn.microsoft.com/en-us/python/api/semantic-kernel/semantic_kernel.agents.chat_completion.chat_completion_agent.chathistoryagentthread?view=semantic-kernel-python))
  - *Lifecycle Hooks* (`full`, rank 3): The Function Invocation Filter and Prompt Render Filter wrap every function call/prompt render with a next() delegate; not calling next() blocks the function or prevents prompt submission to the AI entirely, and the same filter can override the result both before and after execution. ([evidence](https://learn.microsoft.com/en-us/semantic-kernel/concepts/enterprise-readiness/filters))
  - *Prompt Optimization* (`configurable`, rank 2): Agents are constructed with an "instructions" string (e.g. "You are a helpful assistant") for direct system-prompt control, and Prompt Render Filters can further rewrite the rendered prompt before it is sent; no automatic prompt-tuning loop is documented. ([evidence](https://raw.githubusercontent.com/microsoft/semantic-kernel/HEAD/README.md))
  - *Build vs Buy* (`1` — build): Semantic Kernel is a self-hosted C#/Python/Java SDK of kernels, plugins, and filters that developers compose into their own orchestration/planning code; there is no managed hosted execution product bundled in the repo. ([evidence](https://raw.githubusercontent.com/microsoft/semantic-kernel/HEAD/README.md))

## 13. Haystack (`deepset-ai/haystack`)
- **Name:** Haystack
- **GitHub ID:** `deepset-ai/haystack`
- **URL:** https://github.com/deepset-ai/haystack
- **Category:** `frameworks` / Frameworks
- **Stars:** 27,334
- **Complexity Tier:** `complex` (rank 4) — complex (modular pipelines, RAG + agents — product suite)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** memory, rag, python
- **Description:** Open-source orchestration framework for context-engineered LLM apps: modular pipelines and agent workflows with explicit control over retrieval, routing, memory, and generation—closer to LangChain's territory than a coding-agent harness.
- **Example:** [Project README](https://github.com/deepset-ai/haystack#readme)

## 14. Stagehand (`browserbase/stagehand`)
- **Name:** Stagehand
- **GitHub ID:** `browserbase/stagehand`
- **URL:** https://github.com/browserbase/stagehand
- **Category:** `frameworks` / Frameworks
- **Stars:** 26,428
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (NL + code browser SDK)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** browser, typescript
- **Description:** Browserbase's SDK for browser agents: natural-language actions (act, extract, observe) and deterministic Playwright code mix in one script, so agent flexibility and repeatable automation live in the same **harness**.
- **Example:** [Act/extract/observe quickstart](https://github.com/browserbase/stagehand#readme)
