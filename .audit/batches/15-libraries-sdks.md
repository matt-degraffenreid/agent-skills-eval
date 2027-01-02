# Batch Manifest: `15-libraries-sdks`

- **Category:** `libraries-sdks` — Libraries and SDKs
- **Project Count:** 15 (deep-dives: 0, archived: 1, unknown license: 1)
- **Source Snapshot:** `RyanAlberts/best-of-Agent-Harnesses` @ `50e8fcd02e9902a95e226ccd979971105f4924c0` (stars captured `2026-12-27`, catalog SHA-256 `1615a9c6d058f1cebbfe71b3fbe9bd670af1ae9dac0f5b136d2afd1ac5c0dd61`)
- **Result Target:** `.audit/results/15-libraries-sdks.md`

---

## 1. Daytona (`daytonaio/daytona`)
- **Name:** Daytona
- **GitHub ID:** `daytonaio/daytona`
- **URL:** https://github.com/daytonaio/daytona
- **Category:** `libraries-sdks` / Libraries and SDKs
- **Stars:** 71,048
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (dev env API, isolation)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** sandbox
- **Archived:** `2026-10-04`
- **Description:** Elastic dev environments for AI-generated code: workspaces, Git, previews—infra harness between "the model wrote a patch" and "it ran in a real machine." ⚠️ Public repo unmaintained since June 2026: core development moved to a private codebase (final open release v0.190.0, AGPL-3.0).
- **Example:** [Charts in sandbox](https://github.com/daytonaio/daytona/tree/main/examples/python/charts)

## 2. LiteLLM (`BerriAI/litellm`)
- **Name:** LiteLLM
- **GitHub ID:** `BerriAI/litellm`
- **URL:** https://github.com/BerriAI/litellm
- **Category:** `libraries-sdks` / Libraries and SDKs
- **Stars:** 66,224
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (LLM pipe only)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `retry` (rank 2)
- **License Status:** `open-source`
- **Tags:** provider-agnostic, python
- **Description:** One interface to 100+ LLMs; routing, caching, budgets. Not an agent framework—the pipe every agent framework uses.
- **Example:** [Anthropic Agent SDK gateway](https://github.com/BerriAI/litellm/blob/main/cookbook/anthropic_agent_sdk/main.py)

## 3. deepagents (`langchain-ai/deepagents`)
- **Name:** deepagents
- **GitHub ID:** `langchain-ai/deepagents`
- **URL:** https://github.com/langchain-ai/deepagents
- **Category:** `libraries-sdks` / Libraries and SDKs
- **Stars:** 32,274
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (planning, files, sub-agents)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `durable` (rank 4)
- **License Status:** `open-source`
- **Tags:** multi-agent, sandbox, python, typescript
- **Description:** LangChain's Python+TypeScript agent harness on top of LangGraph: planning tool, virtual filesystem, shell sandbox, sub-agent spawning—the "Claude Code-style" harness as a reusable library.
- **Example:** [Deep research agent](https://github.com/langchain-ai/deepagents/tree/main/examples/deep_research)

## 4. Composio (`ComposioHQ/composio`)
- **Name:** Composio
- **GitHub ID:** `ComposioHQ/composio`
- **URL:** https://github.com/ComposioHQ/composio
- **Category:** `libraries-sdks` / Libraries and SDKs
- **Stars:** 31,771
- **Complexity Tier:** `complex` (rank 4) — complex (1k+ tools, auth, search — product suite)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** sandbox, tool-discovery, python, typescript
- **Description:** 1,000+ toolkits with auth, tool search, and a sandboxed workbench—drop-in tool layer so agents stop reinventing OAuth + integrations. Python and TypeScript.
- **Example:** [HackerNews agent quickstart](https://github.com/ComposioHQ/composio#quick-start)

## 5. smolagents (`huggingface/smolagents`)
- **Name:** smolagents
- **GitHub ID:** `huggingface/smolagents`
- **URL:** https://github.com/huggingface/smolagents
- **Category:** `libraries-sdks` / Libraries and SDKs
- **Stars:** 31,009
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (code-as-action, ~1k LOC)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** sandbox, python
- **Description:** Code-as-action agents: model outputs Python executed in sandbox (E2B, Modal, etc.); ~1k LOC core.
- **Example:** [RAG code agent](https://github.com/huggingface/smolagents/blob/main/examples/rag.py)

## 6. vercel/ai (`vercel/ai`)
- **Name:** vercel/ai
- **GitHub ID:** `vercel/ai`
- **URL:** https://github.com/vercel/ai
- **Category:** `libraries-sdks` / Libraries and SDKs
- **Stars:** 28,750
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (React/Node SDK, provider-agnostic)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `retry` (rank 2)
- **License Status:** `open-source`
- **Tags:** provider-agnostic, typescript
- **Description:** React and Node SDK for streaming, tool calls, and agent-style UIs; provider-agnostic.
- **Example:** [Next.js agent example](https://github.com/vercel/ai/tree/main/examples/next-agent)

## 7. pydantic-ai (`pydantic/pydantic-ai`)
- **Name:** pydantic-ai
- **GitHub ID:** `pydantic/pydantic-ai`
- **URL:** https://github.com/pydantic/pydantic-ai
- **Category:** `libraries-sdks` / Libraries and SDKs
- **Stars:** 21,965
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (type-safe, MCP, Logfire)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `durable` (rank 4)
- **License Status:** `open-source`
- **Tags:** mcp, typed, provider-agnostic, python
- **Description:** Type-safe Python agents with Pydantic I/O; multi-provider, MCP, Logfire observability, and human-in-the-loop.
- **Example:** [Bank support agent](https://github.com/pydantic/pydantic-ai/blob/main/examples/pydantic_ai_examples/bank_support.py)

## 8. E2B (`e2b-dev/E2B`)
- **Name:** E2B
- **GitHub ID:** `e2b-dev/E2B`
- **URL:** https://github.com/e2b-dev/E2B
- **Category:** `libraries-sdks` / Libraries and SDKs
- **Stars:** 15,392
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (sandbox API, code execution)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** sandbox, python
- **Description:** Firecracker sandboxes for executing agent-generated code; the hosted isolation layer many tool-calling demos use instead of running arbitrary LLM output on your laptop.
- **Example:** [Claude Code in sandbox](https://github.com/e2b-dev/e2b-cookbook/tree/main/examples/anthropic-claude-code-in-sandbox-python)

## 9. strands-agents (`strands-agents/harness-sdk`)
- **Name:** strands-agents
- **GitHub ID:** `strands-agents/harness-sdk`
- **URL:** https://github.com/strands-agents/harness-sdk
- **Category:** `libraries-sdks` / Libraries and SDKs
- **Stars:** 9,573
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (decorators, MCP, minimal code)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** mcp, multi-agent, typed, python
- **Description:** Model-driven Python SDK; decorators for tools, native MCP, multi-agent; "minimal code" without sacrificing provider choice.
- **Example:** [First agent tutorial](https://github.com/strands-agents/samples/tree/main/python/01-learn/01-first-agent)

## 10. Steel (`steel-dev/steel-browser`)
- **Name:** Steel
- **GitHub ID:** `steel-dev/steel-browser`
- **URL:** https://github.com/steel-dev/steel-browser
- **Category:** `libraries-sdks` / Libraries and SDKs
- **Stars:** 8,159
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (browser sessions API, self-hostable)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** memory, browser, local
- **Description:** Open-source browser API for agents: cloud or self-hosted Chrome sessions with stealth, residential proxies, CAPTCHA solving, and persistent profiles. The only open-source core in the hosted browser-infrastructure lane (Browserbase and Hyperbrowser are closed).
- **Example:** [Sessions API docs](https://docs.steel.dev)

## 11. Cloudflare Agents (`cloudflare/agents`)
- **Name:** Cloudflare Agents
- **GitHub ID:** `cloudflare/agents`
- **URL:** https://github.com/cloudflare/agents
- **Category:** `libraries-sdks` / Libraries and SDKs
- **Stars:** 6,337
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (Durable Objects, stateful)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `durable` (rank 4)
- **License Status:** `open-source`
- **Tags:** memory, typescript
- **Description:** Persistent, stateful agents on Durable Objects: state, websockets, scheduling, and AI chat baked in. The serverless answer to "where does the agent live?"
- **Example:** [SDK playground app](https://github.com/cloudflare/agents/tree/main/examples/playground)

## 12. Agent Sandbox (`kubernetes-sigs/agent-sandbox`)
- **Name:** Agent Sandbox
- **GitHub ID:** `kubernetes-sigs/agent-sandbox`
- **URL:** https://github.com/kubernetes-sigs/agent-sandbox
- **Category:** `libraries-sdks` / Libraries and SDKs
- **Stars:** 5,018
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (Kubernetes resource, warm pools)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** memory, sandbox, local
- **Description:** Kubernetes-native sandbox primitive for agent runtimes: a Sandbox resource plus warm pools and claims for fast-start, isolated, stateful workloads. The self-hosted answer to hosted sandbox APIs, from the Kubernetes SIGs org.
- **Example:** [Sandbox resource quickstart](https://github.com/kubernetes-sigs/agent-sandbox#readme)

## 13. openai-agents-js (`openai/openai-agents-js`)
- **Name:** openai-agents-js
- **GitHub ID:** `openai/openai-agents-js`
- **URL:** https://github.com/openai/openai-agents-js
- **Category:** `libraries-sdks` / Libraries and SDKs
- **Stars:** 4,170
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (handoffs, guardrails, voice)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** multi-agent, voice, typescript
- **Description:** Official OpenAI Agents SDK for Node/TS: handoffs, guardrails, voice; the JS counterpart to openai-agents-python.
- **Example:** [Financial research agent](https://github.com/openai/openai-agents-js/tree/main/examples/financial-research-agent)

## 14. open-harness (`MaxGfeller/open-harness`)
- **Name:** open-harness
- **GitHub ID:** `MaxGfeller/open-harness`
- **URL:** https://github.com/MaxGfeller/open-harness
- **Category:** `libraries-sdks` / Libraries and SDKs
- **Stars:** 629
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (streaming, tools, subagents)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** mcp, multi-agent, typescript
- **Description:** TypeScript Agent class on Vercel AI SDK; streaming events, filesystem/bash tools, MCP, and subagent delegation.
- **Example:** [Terminal CLI agent](https://github.com/MaxGfeller/open-harness/tree/main/examples/cli)

## 15. Community-curated agent lists (`awelist/awesome-ai-agents`)
- **Name:** Community-curated agent lists
- **GitHub ID:** `awelist/awesome-ai-agents`
- **URL:** https://github.com/awelist/awesome-ai-agents
- **Category:** `libraries-sdks` / Libraries and SDKs
- **Stars:** 19
- **Complexity Tier:** `super simple` (rank 1) — super simple (curated lists)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** none
- **Description:** Broader directories: e.g. [brandonhimpfen/awesome-ai-agents](https://github.com/brandonhimpfen/awesome-ai-agents), [axioma-ai-labs/awesome-ai-agent-frameworks](https://github.com/axioma-ai-labs/awesome-ai-agent-frameworks), [mb-mal/awesome-ai-agents-frameworks](https://github.com/mb-mal/awesome-ai-agents-frameworks)—differ by scope and update cadence.
- **Example:** [Frameworks section](https://github.com/awelist/awesome-ai-agents#frameworks)
