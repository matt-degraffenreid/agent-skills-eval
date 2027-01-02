# Batch Manifest: `03-coding-agent-products-part2`

- **Category:** `coding-agent-products` — Coding agent products (IDEs, CLIs, full suites) (part2)
- **Project Count:** 16 (deep-dives: 5, archived: 1, unknown license: 5)
- **Source Snapshot:** `RyanAlberts/best-of-Agent-Harnesses` @ `50e8fcd02e9902a95e226ccd979971105f4924c0` (stars captured `2026-12-27`, catalog SHA-256 `1615a9c6d058f1cebbfe71b3fbe9bd670af1ae9dac0f5b136d2afd1ac5c0dd61`)
- **Result Target:** `.audit/results/03-coding-agent-products-part2.md`

---

## 1. Kilo Code (`Kilo-Org/kilocode`)
- **Name:** Kilo Code
- **GitHub ID:** `Kilo-Org/kilocode`
- **URL:** https://github.com/Kilo-Org/kilocode
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 28,415
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (IDE extension + CLI, MCP)
- **Autonomy:** `step-gated` (rank 1)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `unknown`
- **Tags:** mcp, cli, ide, typescript
- **Description:** VS Code extension and CLI in the Cline/Roo-Code lineage — a natural pick now that Roo-Code is archived upstream. The **harness** is an approval-gated autonomous-mode loop with a provider/tool marketplace; the IDE is the shell.
- **Example:** [Project README](https://github.com/Kilo-Org/kilocode#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): The extension/CLI runs tool calls with the full privileges of the host process and relies on an allow/ask/deny permission-prompt system for confirmation, not isolation; per a third-party security analysis, "the extension runs with the full privileges of the VS Code extension host process" with no built-in sandboxing. ([evidence](https://agent-safehouse.dev/docs/agent-investigations/kilo-code))
  - *Context & Memory* (`strong`, rank 3): Auto-compaction triggers on configured token-usage or safety-buffer thresholds, condenses older history into a running summary while keeping the most recent turns verbatim within a configurable token budget, and separately prunes stale tool outputs beyond a 40,000-token window between turns. ([evidence](https://kilo.ai/docs/customize/context/context-condensing))
  - *Lifecycle Hooks* (`full`, rank 3): The plugin API's tool.execute.before hook fires before a tool runs and can block it by throwing an error (e.g. the documented example denies reads of .env files), applying to both the CLI and VS Code extension. ([evidence](https://kilo.ai/docs/automate/extending/plugins))
  - *Prompt Optimization* (`configurable`, rank 2): Custom modes/agents are authored as Markdown files with YAML frontmatter (or kilo.jsonc entries) whose body becomes the system prompt verbatim, plus AGENTS.md project instructions; there is no automatic tuning or optimization of the written prompt text. ([evidence](https://kilo.ai/docs/customize/custom-modes))
  - *Build vs Buy* (`2` — blueprint): The primary published artifact is a self-hosted VS Code/JetBrains extension and CLI you configure with modes, rules, and permissions; Kilo Cloud Agents (isolated per-user Linux containers, remote execution) are an optional hosted tier layered on top, not required for the core loop. ([evidence](https://kilo.ai/docs/code-with-ai/platforms/cloud-agent))

## 2. Roo Code (`RooCodeInc/Roo-Code`)
- **Name:** Roo Code
- **GitHub ID:** `RooCodeInc/Roo-Code`
- **URL:** https://github.com/RooCodeInc/Roo-Code
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 24,217
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (IDE extension, MCP-first)
- **Autonomy:** `step-gated` (rank 1)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** mcp, workflow, ide, typescript
- **Archived:** `2026-07-03`
- **Description:** VS Code/Cursor extension in the Cline lineage. The **harness** is the approval-gated agent with custom modes and a strong MCP story; the IDE is the UI. Popular community fork when you want that workflow without the upstream extension.
- **Example:** [Custom modes guide](https://docs.roocode.com/features/custom-modes)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Actions run on the host with the user's privileges behind a per-category (reads/writes/execute/MCP) approval-prompt system; disabling prompts via auto-approve removes the confirmation step but adds no containment layer. ([evidence](https://roocodeinc.github.io/Roo-Code/features/auto-approving-actions))
  - *Context & Memory* (`strong`, rank 3): Intelligent Context Condensing automatically summarizes earlier conversation once usage crosses a configured context-window percentage, and original (pre-condensed) messages are preserved and restorable by rewinding to a Checkpoint. ([evidence](https://roocodeinc.github.io/Roo-Code/features/intelligent-context-condensing))
  - *Lifecycle Hooks* (`none`, rank 1): There is no user-definable pre/post tool-call hook surface; open feature requests (e.g. issue #11504, #12025) explicitly ask for Claude Code-style pre-tool-use/post-tool-use hooks that do not yet exist, so interception is limited to the built-in approval-prompt flow. ([evidence](https://github.com/RooCodeInc/Roo-Code/issues/11504))
  - *Prompt Optimization* (`configurable`, rank 2): Custom Modes compose the system prompt from a manually authored Role Definition (prepended) and Custom Instructions (appended), plus mode-specific rule files under .roo/rules-{mode-slug}/; there is no automatic prompt tuning. ([evidence](https://roocodeinc.github.io/Roo-Code/features/custom-modes))
  - *Build vs Buy* (`2` — blueprint): The published artifact was a self-hosted VS Code/JetBrains extension configured via modes and permission settings, with an optional paid Roo Code Cloud/Roomote layer for remote agents and task sharing; note this repository was archived by the owner on 2026-05-15 and the extension itself shut down, with the team pivoting fully to the hosted Roomote cloud agent. ([evidence](https://github.com/RooCodeInc/Roo-Code))

## 3. jcode (`1jehuang/jcode`)
- **Name:** jcode
- **GitHub ID:** `1jehuang/jcode`
- **URL:** https://github.com/1jehuang/jcode
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 24,175
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (terminal agent, low-memory)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** mcp, memory, provider-agnostic, cli, rust
- **Description:** Rust terminal coding agent pitched as the most RAM-efficient **harness** in its class; MCP support, multi-provider (Claude/OpenAI).
- **Example:** [Project README](https://github.com/1jehuang/jcode#readme)

## 4. Prime Agent (`PrimeIntellect-ai/prime-agent`)
- **Name:** Prime Agent
- **GitHub ID:** `PrimeIntellect-ai/prime-agent`
- **URL:** https://github.com/PrimeIntellect-ai/prime-agent
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 23,333
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (terminal agent, daemon sessions, RLM + Continual Harness)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** memory, multi-agent, cli, typescript
- **Description:** Prime Intellect's self-improving coding and research agent. The **harness** is a recursive language model loop (context as a variable, sub-agents as function calls inside a persistent IPython REPL) plus a Continual Harness that lets the agent create, read, update, and delete its own prompts, skills, memory, and sub-agents mid-run; daemon-backed sessions survive a closed terminal, and autonomous mode runs on turn, token, and time budgets. 95.5% on ARC-AGI-3 with Opus 5; the terminal UI is the shell.
- **Example:** [YC Paper Club talk (18:00)](https://www.youtube.com/watch?v=n9xKblqyQ28&t=1080s)

## 5. Orchestrator (`OrchestratorInc/agent-orchestrator`)
- **Name:** Orchestrator
- **GitHub ID:** `OrchestratorInc/agent-orchestrator`
- **URL:** https://github.com/OrchestratorInc/agent-orchestrator
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 16,234
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (worktree-per-worker fleet supervisor)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** cli
- **Description:** Supervises fleets of existing coding agents (Claude Code, Codex, and others) from task to merged PR: an orchestrator agent splits the work and starts one worker per piece, each in its own git worktree. The **harness** contribution is the feedback layer that routes failed CI checks, review comments, and merge conflicts back to the worker that owns the PR; the desktop and mobile apps are the shell, and each agent CLI still owns its loop.
- **Example:** [Project README](https://github.com/OrchestratorInc/agent-orchestrator#readme)

## 6. eigent (`eigent-ai/eigent`)
- **Name:** eigent
- **GitHub ID:** `eigent-ai/eigent`
- **URL:** https://github.com/eigent-ai/eigent
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 16,075
- **Complexity Tier:** `complex` (rank 4) — complex (desktop multi-agent workspace — product suite)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** multi-agent, local
- **Description:** Open-source desktop **harness** positioned as a local, free alternative to Claude Cowork and Codex: multi-agent workspace orchestration in a self-hosted app rather than a hosted product.
- **Example:** [Project README](https://github.com/eigent-ai/eigent#readme)

## 7. cc-haha (`NanmiCoder/cc-haha`)
- **Name:** cc-haha
- **GitHub ID:** `NanmiCoder/cc-haha`
- **URL:** https://github.com/NanmiCoder/cc-haha
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 15,936
- **Complexity Tier:** `complex` (rank 4) — complex (desktop workspace, multi-agent — product suite)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** memory, multi-agent, typescript
- **Description:** Local-first desktop workspace **harness** for Claude Code and other agents: multi-agent sessions, Git worktrees, code diffs, a skill marketplace, and chat-app access (WeChat, Telegram, WhatsApp).
- **Example:** [Project README](https://github.com/NanmiCoder/cc-haha#readme)

## 8. Empryo (`proxysoul/Empryo`)
- **Name:** Empryo
- **GitHub ID:** `proxysoul/Empryo`
- **URL:** https://github.com/proxysoul/Empryo
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 1,715
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (repo map, AST/LSP symbol edits, any model)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `restricted (BUSL-1.1)`
- **Tags:** workflow, cli, typescript
- **Description:** Coding agent for the desktop, the terminal, and CI. The **harness** builds a repo map before each task (tree-sitter symbols, import graph, git co-change), edits by symbol through AST and LSP, then runs typecheck, lint, and tests in the same turn. This repo holds the public SoulForge v2 core under BUSL-1.1; the current Empryo v3 app is developed privately under its own license.
- **Example:** [Repo map concept](https://empryo.com/docs/concepts/genome)

## 9. Tianshu Harness (`Primordial-Order/Tianshu-harness`)
- **Name:** Tianshu Harness
- **GitHub ID:** `Primordial-Order/Tianshu-harness`
- **URL:** https://github.com/Primordial-Order/Tianshu-harness
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 1,430
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (evidence-gated completion, task contracts, multi-surface)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** cli, ide, tui, typescript
- **Description:** TypeScript coding-agent runtime shared by a terminal TUI, a desktop app, and a VS Code extension. The **harness** keeps each task's goal, scope, and success criteria in a task contract outside the chat history, blocks a claim of done until tests, a diff, or a verification command back it, and takes a git checkpoint before each turn's first edit. The main README is Chinese; an English README is linked.
- **Example:** [English README](https://github.com/Primordial-Order/Tianshu-harness/blob/main/README.en.md)

## 10. AgentBox (`madarco/agentbox`)
- **Name:** AgentBox
- **GitHub ID:** `madarco/agentbox`
- **URL:** https://github.com/madarco/agentbox
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 617
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (VM-per-agent sandbox, parallel fan-out)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** sandbox, typescript
- **Description:** Runs multiple coding agents in parallel, each in its own sandboxed VM, locally or in the cloud, from one command. The **harness** contribution is the VM-per-agent isolation and fleet fan-out layer; whichever agent runs inside owns the loop.
- **Example:** [Parallel agents quick start](https://github.com/madarco/agentbox#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): Each agent runs in its own sandboxed box: locally a Docker container with a FUSE overlay filesystem, or a cloud VM (Hetzner, Vercel, Daytona, E2B, DigitalOcean); isolation is the project's core shipped mechanism, not delegated to the user. ([evidence](https://github.com/madarco/agentbox))
  - *Context & Memory* (`strong`, rank 3): agentbox pause/unpause and agentbox checkpoint freeze and resume a box's full environment state sub-second from a previous checkpoint, giving session resume of the whole sandboxed workspace (including whatever the inner agent had persisted) across restarts. ([evidence](https://github.com/madarco/agentbox))
  - *Lifecycle Hooks* (`none`, rank 1): There is no documented hooks/callback system for intercepting agent actions; AgentBox's extensibility is limited to a provider-plugin SDK for adding new infrastructure backends, not for observing or blocking tool calls made by the agent running inside a box. ([evidence](https://github.com/madarco/agentbox))
  - *Prompt Optimization* (`none`, rank 1): AgentBox has no system-prompt layer of its own; it explicitly passes through whichever wrapped agent's native configuration ("bring all your skills, plugins, and settings for Claude Code, Codex, Open Code") unchanged into the box. ([evidence](https://github.com/madarco/agentbox))
  - *Build vs Buy* (`2` — blueprint): AgentBox is a self-hosted CLI you run against your own local Docker or your own cloud provider credentials; it orchestrates fleet fan-out and isolation as an opinionated runtime you configure, with no AgentBox-operated managed backend. ([evidence](https://github.com/madarco/agentbox))

## 11. claw-code-agent (`HarnessLab/claw-code-agent`)
- **Name:** claw-code-agent
- **GitHub ID:** `HarnessLab/claw-code-agent`
- **URL:** https://github.com/HarnessLab/claw-code-agent
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 553
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (pure Python, plugin runtime)
- **Autonomy:** `checkpoint-gated` (rank 2)
- **Recovery:** `none` (rank 1)
- **License Status:** `unknown`
- **Tags:** mcp, rust, python, typescript
- **Description:** Python reimplementation of the Claude Code agent architecture with zero external dependencies; interactive chat, streaming, plugin runtime, nested agent delegation, cost tracking, MCP transport—portable harness without the Rust/TS toolchain.
- **Example:** [Quick Start guide](https://github.com/HarnessLab/claw-code-agent#-quick-start)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Access is gated by CLI-selected permission tiers (read-only default, --allow-write, --allow-shell, --unsafe) that filter which tools the model can see; this is a host-level permission gate with no container/VM/restricted-filesystem isolation documented for the agent itself. ([evidence](https://raw.githubusercontent.com/HarnessLab/claw-code-agent/main/README.md))
  - *Context & Memory* (`strong`, rank 3): Auto-compact summarizes conversation history while preserving recent turns when the tracked token count nears the limit, and sessions auto-save with file-history journaling and snapshot IDs so a session resumes mid-task across restarts. ([evidence](https://raw.githubusercontent.com/HarnessLab/claw-code-agent/main/README.md))
  - *Lifecycle Hooks* (`partial`, rank 2): The six documented plugin hooks (beforePrompt, afterTurn, onResume, beforePersist, beforeDelegate, afterDelegate) intercept at the turn/session/delegation level, not individual tool calls; separately, .claw-policy.json's HookPolicyRuntime.denied_tool_message() can preemptively deny a tool by exact name or prefix match before execution, but only as a static allow/deny list rather than a programmable before/after hook with call-level tracing. ([evidence](https://raw.githubusercontent.com/HarnessLab/claw-code-agent/main/src/hook_policy.py))
  - *Prompt Optimization* (`configurable`, rank 2): --system-prompt, --append-system-prompt, and --override-system-prompt CLI flags (plus a live GUI prompt editor) let users replace or extend the rendered system prompt; there is no automatic prompt-tuning loop. ([evidence](https://raw.githubusercontent.com/HarnessLab/claw-code-agent/main/README.md))
  - *Build vs Buy* (`2` — blueprint): Claw Code Agent is a self-hosted Python CLI/library with a bundled localhost-only FastAPI GUI; it requires only a local Python runtime and an OpenAI-compatible model endpoint (vLLM, Ollama, LiteLLM, OpenRouter), with no hosted execution backend of its own. ([evidence](https://raw.githubusercontent.com/HarnessLab/claw-code-agent/main/README.md))

## 12. Proliferate (`proliferate-ai/proliferate`)
- **Name:** Proliferate
- **GitHub ID:** `proliferate-ai/proliferate`
- **URL:** https://github.com/proliferate-ai/proliferate
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 520
- **Complexity Tier:** `complex` (rank 4) — complex (multi-agent workspace orchestration — product suite)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** multi-agent, sandbox, ide, typescript
- **Status Notes:** [NOTE: 404 on 2026-12-27 rescore]
- **Description:** Open-source AI IDE for Claude Code, Codex, OpenCode, and more. The **harness** contribution is the workspace/session orchestration layer: run multiple coding agents in parallel, locally or in the cloud, with isolated workspaces, reusable workflows, and shared team context.
- **Example:** [Product README](https://github.com/proliferate-ai/proliferate#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): Cloud runs execute inside isolated cloud sandbox environments provisioned per task, with a credential gateway that keeps real API keys/subscriptions off the sandbox and issues only short-lived tokens; local runs use a lighter git-worktree-per-task isolation. ([evidence](https://raw.githubusercontent.com/proliferate-ai/proliferate/main/README.md))
  - *Context & Memory* (`strong`, rank 3): A running workspace (agent session state, git history, and in-progress changes) can be moved between local machine and cloud mid-task with history intact, i.e. native session resume/mobility across environments rather than a stateless per-run invocation. ([evidence](https://raw.githubusercontent.com/proliferate-ai/proliferate/main/README.md))
  - *Lifecycle Hooks* (`unknown`, rank 0): Looked for a pre-tool-call interception hook in the README, the docs/product/agents page, and the changelog; found only a reference to admin-configurable 'guardrails' and 'admin policies' with no documented mechanism for how or where they intercept an agent's actions.
  - *Prompt Optimization* (`configurable`, rank 2): MCP servers, skills, and custom tools are configured once and shared by every agent/workspace, and dedicated plan-review and code-review agents (reusable reviewer prompts) check work before it lands; there is no automatic prompt tuning. ([evidence](https://raw.githubusercontent.com/proliferate-ai/proliferate/main/README.md))
  - *Build vs Buy* (`2` — blueprint): The published GitHub artifact is an AGPL-3.0 self-hosted control plane (Caddy + Postgres + API, deployable via Docker Compose or AWS CloudFormation) you run yourself; Proliferate Cloud (beta) is an optional managed hosted alternative, not the primary installed artifact. ([evidence](https://raw.githubusercontent.com/proliferate-ai/proliferate/main/README.md))

## 13. rpi (`bigfish1913/pi-rust`)
- **Name:** rpi
- **GitHub ID:** `bigfish1913/pi-rust`
- **URL:** https://github.com/bigfish1913/pi-rust
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 460
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (embeddable Rust runtime, terminal agent, native plugins)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `durable` (rank 4)
- **License Status:** `open-source`
- **Tags:** memory, provider-agnostic, cli, tui, rust
- **Description:** Rust coding-agent runtime that began as a reimplementation of Pi and now develops on its own. The embeddable **harness** owns a provider-agnostic streaming agent loop, tool execution, JSONL sessions that resume after a crash from the last committed frame, and a native plugin ABI; the terminal TUI is a shell over the same crates, and a deterministic offline provider covers tests.
- **Example:** [Offline embedded agent example](https://github.com/bigfish1913/pi-rust/tree/main/examples/minimal)

## 14. Orbi (`orbi-build/orbi`)
- **Name:** Orbi
- **GitHub ID:** `orbi-build/orbi`
- **URL:** https://github.com/orbi-build/orbi
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 275
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (issue-driven runner, review gate, systemd/launchd timer)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** python
- **Description:** Self-hosted runner that takes a GitHub issue labeled `ai-ready` to a reviewed, merged pull request and a tagged release: each run gets its own branch and worktree, Pi writes the change, a separate review session checks it against the issue's acceptance criteria, and only the reviewed head merges. The **harness** contribution is the issue-to-release delivery and review gate on top of Pi; it does not own an agent loop.
- **Example:** [One issue to release, recorded](https://github.com/orbi-build/orbi#the-loop-in-35-seconds)

## 15. intentic (`intentic/intentic`)
- **Name:** intentic
- **GitHub ID:** `intentic/intentic`
- **URL:** https://github.com/intentic/intentic
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 119
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (container-per-agent workspace, plan + per-hunk review gates)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** mcp, browser, sandbox
- **Description:** Self-hosted workspace that runs each coding agent (Claude Code, Codex, Grok, Kimi Code, Antigravity, or any ACP agent through a bridge) in its own Docker container and git worktree, and keeps runs going after the browser closes. The **harness** contribution is the layer around the agent: a plan approval and a per-hunk diff review before a change lands, per-agent MCP servers, and automations that start an agent on a schedule, webhook, or event; whichever agent runs inside owns the loop.
- **Example:** [Live demo](https://intentic.dev/demo/)

## 16. YYLO (`yylo-dev/yylo`)
- **Name:** YYLO
- **GitHub ID:** `yylo-dev/yylo`
- **URL:** https://github.com/yylo-dev/yylo
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 69
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (git-native task fleet, merge queue)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** multi-agent, typescript
- **Description:** Command-line orchestrator for coding agents (drives Pi and Codex subagents): every task gets a dedicated branch/worktree and a typed lifecycle — read-only preflight, risk-scaled merge-queue review, release-readiness gates — with receipt-backed changes. The **harness** contribution is the git-native task/merge orchestration layer on top of whichever agent executes; not an agent loop itself.
- **Example:** [Project README](https://github.com/yylo-dev/yylo#readme)
