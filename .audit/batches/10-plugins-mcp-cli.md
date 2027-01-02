# Batch Manifest: `10-plugins-mcp-cli`

- **Category:** `plugins-mcp-cli` — Plugins, MCPs, CLI tools
- **Project Count:** 18 (deep-dives: 0, archived: 0, unknown license: 4)
- **Source Snapshot:** `RyanAlberts/best-of-Agent-Harnesses` @ `50e8fcd02e9902a95e226ccd979971105f4924c0` (stars captured `2026-12-27`, catalog SHA-256 `1615a9c6d058f1cebbfe71b3fbe9bd670af1ae9dac0f5b136d2afd1ac5c0dd61`)
- **Result Target:** `.audit/results/10-plugins-mcp-cli.md`

---

## 1. MCP Servers (`modelcontextprotocol/servers`)
- **Name:** MCP Servers
- **GitHub ID:** `modelcontextprotocol/servers`
- **URL:** https://github.com/modelcontextprotocol/servers
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 93,237
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (reference servers)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp, memory, typescript
- **Description:** The official reference collection of Model Context Protocol servers (filesystem, git, fetch, memory, time, and more)—the canonical, vetted toolset agents connect to, and the pattern every other MCP server is measured against.
- **Example:** [Server catalog](https://github.com/modelcontextprotocol/servers#readme)

## 2. Context7 (`upstash/context7`)
- **Name:** Context7
- **GitHub ID:** `upstash/context7`
- **URL:** https://github.com/upstash/context7
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 67,021
- **Complexity Tier:** `super simple` (rank 1) — super simple (drop-in MCP)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp, training, typescript
- **Description:** MCP server that injects up-to-date, version-specific library docs into an agent's context on demand; kills the stale-training-data hallucinations that plague codegen.
- **Example:** [Docs](https://context7.com)

## 3. chrome-devtools-mcp (`ChromeDevTools/chrome-devtools-mcp`)
- **Name:** chrome-devtools-mcp
- **GitHub ID:** `ChromeDevTools/chrome-devtools-mcp`
- **URL:** https://github.com/ChromeDevTools/chrome-devtools-mcp
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 64,849
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (official browser-debug MCP)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp, browser, typescript
- **Description:** Google's official Chrome DevTools MCP server: exposes console, network, and performance-trace inspection as tool calls agents can drive directly, instead of a human clicking through the DevTools panel.
- **Example:** [Project README](https://github.com/ChromeDevTools/chrome-devtools-mcp#readme)

## 4. aider (`Aider-AI/aider`)
- **Name:** aider
- **GitHub ID:** `Aider-AI/aider`
- **URL:** https://github.com/Aider-AI/aider
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 50,624
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (CLI, git-aware, MCP)
- **Autonomy:** `checkpoint-gated` (rank 2)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** mcp, cli, python
- **Description:** Git-aware CLI pair programmer; edits in-repo, supports multiple models and MCP so agents see version control and tools.
- **Example:** [Repo map source](https://github.com/Aider-AI/aider/blob/main/aider/repomap.py)

## 5. Playwright MCP (`microsoft/playwright-mcp`)
- **Name:** Playwright MCP
- **GitHub ID:** `microsoft/playwright-mcp`
- **URL:** https://github.com/microsoft/playwright-mcp
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 41,528
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (browser MCP)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp, vision, browser, typescript
- **Description:** Playwright's official MCP server: structured browser control (navigate, click, fill, extract) via the accessibility tree rather than screenshots, so web tasks stay fast and deterministic.
- **Example:** [Setup & config](https://github.com/microsoft/playwright-mcp#readme)

## 6. continue (`continuedev/continue`)
- **Name:** continue
- **GitHub ID:** `continuedev/continue`
- **URL:** https://github.com/continuedev/continue
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 36,742
- **Complexity Tier:** `complex` (rank 4) — complex (IDE extension, multi-editor — product suite)
- **Autonomy:** `checkpoint-gated` (rank 2)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** ide, typescript
- **Description:** Open-source IDE extension (VS Code, JetBrains); in-editor completion and chat with local or API models.
- **Example:** [VS Code extension demos](https://github.com/continuedev/continue/blob/main/extensions/vscode/README.md)

## 7. github-mcp-server (`github/github-mcp-server`)
- **Name:** github-mcp-server
- **GitHub ID:** `github/github-mcp-server`
- **URL:** https://github.com/github/github-mcp-server
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 35,591
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (official GitHub MCP)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp
- **Description:** GitHub's official MCP server (Go): repos, issues, PRs, code search, Actions. Replaces the older community `cyanheads/github-mcp-server` as the canonical way to give agents GitHub access.
- **Example:** [Remote server toolsets](https://github.com/github/github-mcp-server/blob/main/docs/remote-server.md)

## 8. MCP Python SDK (`modelcontextprotocol/python-sdk`)
- **Name:** MCP Python SDK
- **GitHub ID:** `modelcontextprotocol/python-sdk`
- **URL:** https://github.com/modelcontextprotocol/python-sdk
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 25,281
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (SDK only)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp, python
- **Description:** Official SDK to build and consume MCP servers/clients in Python; stdio and SSE transports.
- **Example:** [Website fetcher server](https://github.com/modelcontextprotocol/python-sdk/blob/main/examples/servers/simple-tool/mcp_simple_tool/server.py)

## 9. MCP TypeScript SDK (`modelcontextprotocol/typescript-sdk`)
- **Name:** MCP TypeScript SDK
- **GitHub ID:** `modelcontextprotocol/typescript-sdk`
- **URL:** https://github.com/modelcontextprotocol/typescript-sdk
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 14,008
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (protocol reference)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp, typescript
- **Description:** Official MCP implementation for Node/TS; reference for the protocol.
- **Example:** [Streamable HTTP server](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/examples/server/src/simpleStreamableHttp.ts)

## 10. MCP Inspector (`modelcontextprotocol/inspector`)
- **Name:** MCP Inspector
- **GitHub ID:** `modelcontextprotocol/inspector`
- **URL:** https://github.com/modelcontextprotocol/inspector
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 11,572
- **Complexity Tier:** `super simple` (rank 1) — super simple (debug GUI)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp, typescript
- **Description:** GUI to test and debug MCP servers; inspect tools, resources, and prompts.
- **Example:** [Inspector UI walkthrough](https://github.com/modelcontextprotocol/inspector/blob/main/README.md)

## 11. MCP Registry (`modelcontextprotocol/registry`)
- **Name:** MCP Registry
- **GitHub ID:** `modelcontextprotocol/registry`
- **URL:** https://github.com/modelcontextprotocol/registry
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 7,607
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (official discovery layer)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp
- **Description:** Official, community-driven registry for MCP servers—the "app store" MCP clients use to discover servers. Maintained by Anthropic + ecosystem maintainers; v0.1 API frozen, production-grade.
- **Example:** [Registry seed entries](https://github.com/modelcontextprotocol/registry/blob/main/data/seed.json)

## 12. Agent Governance Toolkit (`microsoft/agent-governance-toolkit`)
- **Name:** Agent Governance Toolkit
- **GitHub ID:** `microsoft/agent-governance-toolkit`
- **URL:** https://github.com/microsoft/agent-governance-toolkit
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 6,866
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (policy engine, zero-trust, sandboxing)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** sandbox, python
- **Description:** Microsoft's policy-enforcement layer for autonomous agents: zero-trust identity, execution sandboxing, and OWASP Agentic Top-10 coverage sit in front of the agent loop as a **harness** security layer—the governance counterpart to Infisical's agent-vault.
- **Example:** [Project README](https://github.com/microsoft/agent-governance-toolkit#readme)

## 13. mcp-context-forge (`IBM/mcp-context-forge`)
- **Name:** mcp-context-forge
- **GitHub ID:** `IBM/mcp-context-forge`
- **URL:** https://github.com/IBM/mcp-context-forge
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 5,083
- **Complexity Tier:** `complex` (rank 4) — complex (gateway, federation, guardrails — product suite)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** mcp, python
- **Description:** IBM's official AI gateway/registry/proxy that sits in front of any MCP, A2A, or REST/gRPC API: unified endpoint, centralized discovery, guardrails, and plugin support—the enterprise front door for **harness** tool calling. Graduated off the radar this cycle.
- **Example:** [Project README](https://github.com/IBM/mcp-context-forge#readme)

## 14. cocoindex-code (`cocoindex-io/cocoindex-code`)
- **Name:** cocoindex-code
- **GitHub ID:** `cocoindex-io/cocoindex-code`
- **URL:** https://github.com/cocoindex-io/cocoindex-code
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 3,025
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (embedded CLI + MCP server)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** mcp, cli
- **Description:** Embedded, tree-sitter/AST-based code-search CLI and MCP server that gives coding agents fast semantic lookups over a repo instead of grepping or re-reading whole files into context.
- **Example:** [Project README](https://github.com/cocoindex-io/cocoindex-code#readme)

## 15. agent-vault (`Infisical/agent-vault`)
- **Name:** agent-vault
- **GitHub ID:** `Infisical/agent-vault`
- **URL:** https://github.com/Infisical/agent-vault
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 2,670
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (credential proxy)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** none
- **Description:** Infisical's HTTP credential proxy that fronts secrets for Claude Code, OpenClaw, and other agent harnesses so the agent's tool calls never see raw credentials—a **harness** security layer, not an agent loop itself.
- **Example:** [Project README](https://github.com/Infisical/agent-vault#readme)

## 16. puppeteer-real-browser-mcp (`withLinda/puppeteer-real-browser-mcp-server`)
- **Name:** puppeteer-real-browser-mcp
- **GitHub ID:** `withLinda/puppeteer-real-browser-mcp-server`
- **URL:** https://github.com/withLinda/puppeteer-real-browser-mcp-server
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 27
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (real browser, anti-detect)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** mcp, browser, typescript
- **Description:** Puppeteer MCP with real-browser and anti-detection; for agents that need to drive sites that block headless.
- **Example:** [11 anti-detection tools](https://github.com/withLinda/puppeteer-real-browser-mcp-server/blob/main/README.md)

## 17. Better-OpenCodeMCP (`ajhcs/Better-OpenCodeMCP`)
- **Name:** Better-OpenCodeMCP
- **GitHub ID:** `ajhcs/Better-OpenCodeMCP`
- **URL:** https://github.com/ajhcs/Better-OpenCodeMCP
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 9
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (MCP server, model bridging)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp, typescript
- **Description:** MCP server for OpenCode/Crush: async task execution, model bridging (e.g. Claude→Gemini), process pooling.
- **Example:** [opencode delegate tool](https://github.com/ajhcs/Better-OpenCodeMCP/blob/main/src/tools/opencode.tool.ts)

## 18. agentlog (`RyanAlberts/agentlog`)
- **Name:** agentlog
- **GitHub ID:** `RyanAlberts/agentlog`
- **URL:** https://github.com/RyanAlberts/agentlog
- **Category:** `plugins-mcp-cli` / Plugins, MCPs, CLI tools
- **Stars:** 1
- **Complexity Tier:** `super simple` (rank 1) — super simple (one file, three commands)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** memory, cli, python
- **Description:** Persistent decision memory for any project: `remember`, `recall`, `reflect`. Single-file Python CLI that stores decisions as JSONL and uses Claude or Gemini to retrieve and synthesize patterns—Karpathy's LLM Wiki concept as a CLI.
- **Example:** [Sample decisions.jsonl](https://github.com/RyanAlberts/agentlog/blob/main/example-log/decisions.jsonl)
