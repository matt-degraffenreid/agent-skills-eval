# Batch Manifest: `02-coding-agent-products-part1`

- **Category:** `coding-agent-products` — Coding agent products (IDEs, CLIs, full suites) (part1)
- **Project Count:** 16 (deep-dives: 13, archived: 0, unknown license: 4)
- **Source Snapshot:** `RyanAlberts/best-of-Agent-Harnesses` @ `50e8fcd02e9902a95e226ccd979971105f4924c0` (stars captured `2026-12-27`, catalog SHA-256 `1615a9c6d058f1cebbfe71b3fbe9bd670af1ae9dac0f5b136d2afd1ac5c0dd61`)
- **Result Target:** `.audit/results/02-coding-agent-products-part1.md`

---

## 1. DeepSeek Harness (`deepseek-ai/deepseek-harness`)
- **Name:** DeepSeek Harness
- **GitHub ID:** `deepseek-ai/deepseek-harness`
- **URL:** https://github.com/deepseek-ai/deepseek-harness
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 301,109
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (plugin-tree runtime, Web UI, headless, SDK)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** browser, sandbox, typescript
- **Description:** DeepSeek's official open-source agent **harness** (`dsh`), built so that everything is a plugin: the model adapter, tool registry, session log, sandbox and approval policy, and the agent loop itself are Cordis plugins you replace from configuration, and one plugin tree boots as a Web UI, a headless runner, a desktop app, an SDK server, or an ACP server. Developer preview, with breaking changes expected.
- **Example:** [Plugin architecture](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/architecture.md)

## 2. opencode (`anomalyco/opencode`)
- **Name:** opencode
- **GitHub ID:** `anomalyco/opencode`
- **URL:** https://github.com/anomalyco/opencode
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 236,853
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (multi-provider, plugins, MCP)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** mcp, provider-agnostic, cli, tui, typescript
- **Description:** Open-source terminal coding agent (formerly `sst/opencode`; transferred to anomalyco). The **harness** is a multi-provider tool-call loop (Claude, OpenAI, Gemini, local) with strong plugin and MCP support; the TUI is the shell. 100% OSS, very actively shipped.
- **Example:** [Agent system page](https://opencode.ai/docs/agents/)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Tool execution runs on the host by default; a `permission` config resolves each action to allow/ask/deny with interactive approval prompts, with no container/VM/enforced allowlist isolation the agent can't bypass. ([evidence](https://opencode.ai/docs/permissions/))
  - *Context & Memory* (`strong`, rank 3): Automatic token-based compaction generates an LLM-written checkpoint summary before the context window overflows and keeps a serialized tail of recent messages, while earlier session messages remain durable rather than deleted. ([evidence](https://v2.opencode.ai/compaction))
  - *Lifecycle Hooks* (`full`, rank 3): The plugin API exposes tool.execute.before/after hooks where a before-hook can throw to block a call (e.g. denying reads of .env files) or mutate output.args to rewrite it, plus session/message/permission event hooks. ([evidence](https://opencode.ai/docs/plugins/))
  - *Prompt Optimization* (`configurable`, rank 2): Project- and user-level AGENTS.md files (plus legacy CLAUDE.md fallback and glob/URL `instructions` entries in opencode.json) are layered as static, user-authored context; there is no automatic prompt-refinement or tuning loop. ([evidence](https://opencode.ai/docs/rules/))
  - *Build vs Buy* (`2` — blueprint): Installs as a self-hosted, config-driven CLI/TUI coding agent (build/plan agent modes, plugin system, any-LLM-provider config) that you run yourself; OpenCode Zen is an optional hosted curated-model gateway, not a required execution backend. ([evidence](https://opencode.ai/docs/))

## 3. Codex (`openai/codex`)
- **Name:** Codex
- **GitHub ID:** `openai/codex`
- **URL:** https://github.com/openai/codex
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 140,282
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (reference CLI, sandboxed)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** sandbox, provider-agnostic, cli
- **Description:** OpenAI's terminal coding agent. The **harness** is the sandboxed tool-call loop with multi-provider support; the CLI is the shell. Reference implementation for "official CLI that ships code."
- **Example:** [Sandboxing concept](https://developers.openai.com/codex/concepts/sandboxing)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): Sandboxing is on by default via platform-native enforcement (macOS Seatbelt, Linux/WSL2 bubblewrap user-namespace isolation), confining writes to a workspace-write boundary and blocking network access unless explicitly approved. ([evidence](https://learn.chatgpt.com/codex/sandboxing))
  - *Context & Memory* (`strong`, rank 3): Built-in PreCompact/PostCompact hooks handle context compaction and a SessionStart hook (matcher "startup|resume") restores state when a prior session is resumed. ([evidence](https://learn.chatgpt.com/docs/hooks))
  - *Lifecycle Hooks* (`full`, rank 3): PreToolUse hooks intercept Bash, apply_patch file edits, and MCP tool calls and can return permissionDecision: "deny" to block them (or rewrite inputs) before they run, with PostToolUse hooks logging after execution. ([evidence](https://learn.chatgpt.com/docs/hooks))
  - *Prompt Optimization* (`configurable`, rank 2): AGENTS.md files provide custom, repo-scoped instructions layered into the system prompt, without any automatic tuning of those instructions. ([evidence](https://developers.openai.com/codex/guides/agents-md))
  - *Build vs Buy* (`2` — blueprint): Primary artifact is the self-hosted Codex CLI configured via config.toml/hooks.json that you run locally; OpenAI also offers a hosted ChatGPT Codex cloud environment as a managed alternative. ([evidence](https://raw.githubusercontent.com/openai/codex/HEAD/README.md))

## 4. pi (`earendil-works/pi`)
- **Name:** pi
- **GitHub ID:** `earendil-works/pi`
- **URL:** https://github.com/earendil-works/pi
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 129,973
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (multi-provider agent loop, TUI)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `unknown`
- **Tags:** provider-agnostic, tui, rust
- **Description:** The upstream AI agent toolkit behind this list's oh-my-pi fork: a unified multi-provider LLM API, agent loop, and TUI shell providing the **harness** that oh-my-pi's Rust rewrite builds on.
- **Example:** [Project README](https://github.com/earendil-works/pi#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Pi ships no built-in permission system for restricting filesystem/process/network/credential access, and instead documents optional external containerization patterns (Gondolin micro-VM, Docker, OpenShell). ([evidence](https://raw.githubusercontent.com/earendil-works/pi/HEAD/README.md))
  - *Context & Memory* (`strong`, rank 3): Sessions persist as JSONL files with a branching tree structure (message entries, compactions, branch summaries), with session_before_compact/session_compact hooks handling conversation compaction and /resume restoring prior sessions. ([evidence](https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/docs/extensions.md))
  - *Lifecycle Hooks* (`full`, rank 3): The tool_call hook fires after a tool starts but before execution and can block it with a reason (or mutate its input), while tool_execution_end/tool_result hooks trace and can modify results after the fact. ([evidence](https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/docs/extensions.md))
  - *Prompt Optimization* (`configurable`, rank 2): The before_agent_start hook exposes event.systemPrompt and systemPromptOptions so extensions can chain modifications to the system prompt per turn, and tools can declare promptGuidelines appended to it. ([evidence](https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/docs/extensions.md))
  - *Build vs Buy* (`2` — blueprint): Ships as a self-hosted coding-agent CLI/TUI configured through an extensive extension/hook system rather than a bare SDK primitive; a separate lower-level agent-loop package is also importable for tier-1 style use. ([evidence](https://raw.githubusercontent.com/earendil-works/pi/HEAD/README.md))

## 5. Gemini CLI (`google-gemini/gemini-cli`)
- **Name:** Gemini CLI
- **GitHub ID:** `google-gemini/gemini-cli`
- **URL:** https://github.com/google-gemini/gemini-cli
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 110,310
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (official CLI, plugins, MCP)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** mcp, cli, typescript
- **Description:** Google's first-party terminal agent for Gemini. The **harness** is the plugin/MCP tool-call loop; the terminal is the shell—Google's parallel to Claude Code / Codex, not just an API.
- **Example:** [MCP server setup](https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Ships real sandboxing (macOS Seatbelt, or Docker/Podman/gVisor/LXC on Linux, confining writes to the project dir) but it is disabled by default and only activates via -s flag, GEMINI_SANDBOX env var, or config, so host execution is the default. ([evidence](https://raw.githubusercontent.com/google-gemini/gemini-cli/main/docs/cli/sandbox.md))
  - *Context & Memory* (`strong`, rank 3): Supports conversation checkpointing to save and resume complex sessions plus token caching, alongside GEMINI.md context files for project-specific memory. ([evidence](https://raw.githubusercontent.com/google-gemini/gemini-cli/HEAD/README.md))
  - *Lifecycle Hooks* (`full`, rank 3): BeforeTool hooks run synchronously before a tool call and can deny it (exit code 2 or a JSON {"decision":"deny"} response), with matching AfterTool hooks for post-execution logic, configured in settings.json. ([evidence](https://geminicli.com/docs/hooks/reference/))
  - *Prompt Optimization* (`configurable`, rank 2): Custom context files (GEMINI.md) let projects inject persistent, hierarchical system-prompt guidance without modifying the CLI's core prompt. ([evidence](https://raw.githubusercontent.com/google-gemini/gemini-cli/HEAD/README.md))
  - *Build vs Buy* (`2` — blueprint): Distributed as a self-hosted, config-driven CLI runtime (settings.json, hooks, GEMINI.md) that you run yourself against the Gemini API/Vertex AI backend, not an SDK primitive set or a fully managed execution platform. ([evidence](https://raw.githubusercontent.com/google-gemini/gemini-cli/HEAD/README.md))

## 6. OpenHands (`OpenHands/OpenHands`)
- **Name:** OpenHands
- **GitHub ID:** `OpenHands/OpenHands`
- **URL:** https://github.com/OpenHands/OpenHands
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 96,497
- **Complexity Tier:** `complex` (rank 4) — complex (Docker runtime, multi-surface agent — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `restricted ((multi-license))`
- **Tags:** memory, browser, sandbox, python
- **Description:** Dockerized software-engineering agent. The **harness** is the bash/editor/browser toolset with micro-agents and event-stream session bridging; Docker is the sandbox. Main OSS choice for teams self-hosting autonomous repo work.
- **Example:** [Repository microagents](https://docs.all-hands.dev/usage/prompting/microagents-repo)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): RUNTIME=docker is the default sandbox provider, running the agent server in an isolated Docker container described as providing 'complete isolation from the host system'; a Process (no-container) mode exists but is opt-in and documented as unsafe. ([evidence](https://docs.openhands.dev/openhands/usage/sandboxes/overview.md))
  - *Context & Memory* (`strong`, rank 3): A Condenser auto-compresses event history past a configurable threshold (default 120 events) via keep-first-N/last-M plus LLM summarization, and full conversation state (event log, working directory, tool results) is persisted to disk and restorable across sessions or after a crash. ([evidence](https://docs.openhands.dev/sdk/guides/convo-persistence.md))
  - *Lifecycle Hooks* (`full`, rank 3): PreToolUse, UserPromptSubmit, and Stop hooks run before the corresponding action and can block it by exiting with code 2 (e.g. blocking a dangerous rm -rf command), alongside non-blocking PostToolUse/SessionStart/SessionEnd hooks. ([evidence](https://docs.openhands.dev/sdk/guides/hooks.md))
  - *Prompt Optimization* (`configurable`, rank 2): A repo-level AGENTS.md plus on-demand 'skills' (markdown files under .agents/skills/, triggered by keyword or by agent decision) statically inject instructions into the system prompt; no automatic prompt-tuning mechanism is documented. ([evidence](https://docs.openhands.dev/overview/skills.md))
  - *Build vs Buy* (`2` — blueprint): Primary artifact is the MIT-licensed, self-hosted Agent Server/SDK you run locally, in Docker, or in your own Kubernetes/VPC deployment; OpenHands Cloud is a separate vendor-managed offering for teams that don't want to self-host. ([evidence](https://docs.openhands.dev/overview/introduction))

## 7. Cline (`cline/cline`)
- **Name:** Cline
- **GitHub ID:** `cline/cline`
- **URL:** https://github.com/cline/cline
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 72,394
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (plan-then-act, approval gates)
- **Autonomy:** `step-gated` (rank 1)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** ide, typescript
- **Description:** VS Code extension whose **harness** is a plan-then-act loop with per-step human approval and cost transparency; the VS Code integration is the UI shell. Open-source counterweight to Cursor.
- **Example:** [Plan & Act mode](https://docs.cline.bot/features/plan-and-act)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Execution is on the host by default with an Auto Approve/YOLO-mode permission system gating file edits, terminal commands, browser actions, and MCP tools; the docs recommend an external sandboxed VM/container for YOLO mode rather than shipping isolation. ([evidence](https://docs.cline.bot/features/auto-approve))
  - *Context & Memory* (`strong`, rank 3): Team/session state persists across restarts ("pick up where you left off", scheduled runs persist across restarts) beyond a single live process. ([evidence](https://raw.githubusercontent.com/cline/cline/HEAD/README.md))
  - *Lifecycle Hooks* (`full`, rank 3): The tool_call_before hook fires before a tool call and can audit or prevent the invocation (policy enforcement, fail_closed mode for unsafe bypass), with tool_call_after logging results afterward. ([evidence](https://docs.cline.bot/sdk/hooks))
  - *Prompt Optimization* (`configurable`, rank 2): .clinerules files inject project-specific coding standards, architecture conventions, and deployment procedures into how Cline behaves, without automatic tuning. ([evidence](https://raw.githubusercontent.com/cline/cline/HEAD/README.md))
  - *Build vs Buy* (`2` — blueprint): Primary published artifact is the self-hosted VS Code/JetBrains extension and CLI configured via .clinerules and the plugin/hook system; a lower-level programmatic SDK is also offered for tier-1 style composition. ([evidence](https://raw.githubusercontent.com/cline/cline/HEAD/README.md))

## 8. Open Interpreter (`openinterpreter/openinterpreter`)
- **Name:** Open Interpreter
- **GitHub ID:** `openinterpreter/openinterpreter`
- **URL:** https://github.com/openinterpreter/openinterpreter
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 69,129
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (lean code-exec loop)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** cli, python
- **Description:** Lightweight terminal coding agent oriented to open models (DeepSeek, Kimi, Qwen). The **harness** is a code-execution loop — the model writes code, the harness executes it with confirmation gates; the CLI is the shell. The original "let the LLM run code on my machine" project, reborn for open weights.
- **Example:** [Quick start](https://github.com/openinterpreter/openinterpreter#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): OS-level sandboxing (macOS Seatbelt profiles, Linux/WSL Bubblewrap+seccomp) restricts execution to read-only/workspace-write/danger-full-access modes with network disabled by default in workspace-write, and the project fails closed rather than running unsandboxed when a policy can't be enforced. ([evidence](https://www.openinterpreter.com/docs/terminal/sandbox))
  - *Context & Memory* (`strong`, rank 3): PreCompact/PostCompact hooks manage context compaction and SessionStart plus `interpreter resume --last` restore a prior session's state. ([evidence](https://www.openinterpreter.com/docs/terminal/hooks))
  - *Lifecycle Hooks* (`full`, rank 3): PreToolUse fires before a tool call and can return permissionDecision: "deny" to block it (e.g. deny a command), with PostToolUse tracing after execution. ([evidence](https://www.openinterpreter.com/docs/terminal/hooks))
  - *Prompt Optimization* (`configurable`, rank 2): AGENTS.md gives the agent project-specific guidance it always reads, layered into the system prompt without automatic tuning. ([evidence](https://www.openinterpreter.com/docs/terminal))
  - *Build vs Buy* (`2` — blueprint): A self-hosted terminal CLI (fork of Codex) with selectable model harnesses, configured via hooks/permissions/AGENTS.md and local state under ~/.openinterpreter, not an SDK primitive or managed platform. ([evidence](https://raw.githubusercontent.com/openinterpreter/openinterpreter/HEAD/README.md))

## 9. goose (`aaif-goose/goose`)
- **Name:** goose
- **GitHub ID:** `aaif-goose/goose`
- **URL:** https://github.com/aaif-goose/goose
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 58,277
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (extensions, MCP/ACP)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** mcp, rust
- **Description:** Block-originated Rust agent, now stewarded by the Linux Foundation's Agentic AI Foundation (`aaif-goose/goose`). The **harness** is the MCP/ACP extension model with recipes and provider choice; there's no fixed UI slot—you bolt it into whatever shell you use.
- **Example:** [Goose recipes guide](https://block.github.io/goose/docs/guides/recipes/)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Tool execution is gated by a three-tier permission.yaml policy (Always Allow / Ask Before / Never Allow) with Chat/Auto/Approve/Smart-Approval modes, but there is no container/VM isolation shipped (an open "Sandbox Support?" feature request confirms it runs with host permissions today). ([evidence](https://goose-docs.ai/docs/guides/managing-tools/tool-permissions/))
  - *Context & Memory* (`strong`, rank 3): Each session's Agent maintains conversation state and automatic context management compacts history when approaching token limits while preserving recent/important context. ([evidence](https://block-goose.mintlify.app/concepts/agents))
  - *Lifecycle Hooks* (`partial`, rank 2): The Never Allow/Ask Before permission levels can pre-emptively block a tool call, but this is a fixed built-in policy config (not user-definable hook code) with no documented after-the-fact tracing/audit log, short of a full hooks/middleware system. ([evidence](https://goose-docs.ai/docs/guides/managing-tools/tool-permissions/))
  - *Prompt Optimization* (`configurable`, rank 2): .goosehints/AGENTS.md files are scanned from the working directory and injected into the system prompt at session start, and Recipe YAML files carry their own instructions field plus session-level system_prompt overrides. ([evidence](https://block-goose.mintlify.app/concepts/agents))
  - *Build vs Buy* (`2` — blueprint): Ships as a self-hosted Rust desktop app/CLI/API configured via extensions, permission.yaml, and recipe YAML files that you run yourself, not a managed hosted platform. ([evidence](https://raw.githubusercontent.com/aaif-goose/goose/HEAD/README.md))

## 10. oh-my-pi (`can1357/oh-my-pi`)
- **Name:** oh-my-pi
- **GitHub ID:** `can1357/oh-my-pi`
- **URL:** https://github.com/can1357/oh-my-pi
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 42,074
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (terminal agent, LSP/DAP, multi-provider)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** browser, provider-agnostic, cli, ide, rust, python
- **Description:** Terminal coding agent (fork of Pi) that wires the IDE into the **harness**: hash-anchored edits, a 32-tool loop tuned per-model, LSP rename/references/diagnostics on every write, a real DAP debugger (lldb/dlv/debugpy), long-lived Python + Bun execution kernels that call back into the agent's tools, browser control, and 40+ providers (Claude/OpenAI/Gemini/local). ~55k-line Rust core.
- **Example:** [LSP wired into edits](https://github.com/can1357/oh-my-pi/blob/main/docs/lsp-config.md)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Tools declare an approval tier (read/write/exec) checked against tools.approval.<tool> policy and an approvalMode (always-ask/write/yolo), but the default mode is yolo which auto-approves everything on the host; pi-iso's APFS/btrfs/overlayfs worktree cloning is copy-on-write workspace isolation for concurrent subagents, not a security sandbox, which is why third-party Docker wrappers (pi-docker-sandbox, pi-less-yolo) exist to add real containment. ([evidence](https://github.com/can1357/oh-my-pi/blob/main/docs/approval-mode.md))
  - *Context & Memory* (`strong`, rank 3): The Hindsight subsystem lets the agent write durable facts mid-run (retain), search them (recall), and synthesize over them (reflect) against a local or cloud memory bank, and compresses each session into a project-scoped 'mental model' that auto-loads on the first turn of the next session. ([evidence](https://hindsight.vectorize.io/blog/2026/06/08/oh-my-pi-hindsight-memory))
  - *Lifecycle Hooks* (`full`, rank 3): The tool_call hook event fires pre-execution and any handler returning { block: true, reason } stops the call before it runs (a thrown error also fails closed and blocks), alongside session_before_compact, turn_start/end, and tool_result post-execution hooks. ([evidence](https://github.com/can1357/oh-my-pi/blob/main/docs/hooks.md))
  - *Prompt Optimization* (`configurable`, rank 2): System prompts are assembled at session start from Handlebars templates plus discovered project context files (AGENTS.md, SYSTEM.md, and third-party formats like Cursor MDC or Cline .clinerules); composition is config/template-driven with no automatic tuning loop. ([evidence](https://github.com/can1357/oh-my-pi/blob/main/AGENTS.md))
  - *Build vs Buy* (`2` — blueprint): omp is a self-hosted terminal binary (macOS/Linux/Windows) you configure with extensions, hooks, and approval policy; the optional Hindsight memory backend can point at a hosted Cloud endpoint or a self-hosted Docker server, but the core agent runs locally with no required managed control plane. ([evidence](https://github.com/can1357/oh-my-pi/blob/main/README.md))

## 11. Codewhale (`codewhale-hq/Codewhale`)
- **Name:** Codewhale
- **GitHub ID:** `codewhale-hq/Codewhale`
- **URL:** https://github.com/codewhale-hq/Codewhale
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 41,313
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (Rust CLI, any model, permission modes, MCP)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** mcp, sandbox, cli, tui, rust
- **Description:** Open-source Rust terminal coding agent for any model (40+ providers, local models included). The **harness** pairs a goal-driven work loop with permission modes (Ask, Auto-Review by a reviewer model, Full Access) and an optional workspace-write sandbox, and `/receipts` lists every file it changed, command it ran, and web or MCP call it made; the TUI is the shell.
- **Example:** [Modes and permissions](https://github.com/codewhale-hq/Codewhale/blob/main/docs/MODES.md)

## 12. qwen-code (`QwenLM/qwen-code`)
- **Name:** qwen-code
- **GitHub ID:** `QwenLM/qwen-code`
- **URL:** https://github.com/QwenLM/qwen-code
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 31,617
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (official CLI, Gemini-CLI fork)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `unknown`
- **Tags:** sandbox, cli, typescript
- **Description:** Alibaba's official terminal coding agent, forked from Gemini CLI's agent loop and retuned for Qwen models. The **harness** is the same sandboxed tool-call loop as its upstream; the terminal is the shell.
- **Example:** [Project README](https://github.com/QwenLM/qwen-code#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): A native sandbox mode (QWEN_SANDBOX=true|docker|podman|sandbox-exec, or -s) runs tool execution inside macOS Seatbelt or a Docker/Podman container, but it is opt-in - default execution is on the host. ([evidence](https://qwenlm.github.io/qwen-code-docs/en/users/features/sandbox/))
  - *Context & Memory* (`strong`, rank 3): Auto-memory automatically writes learned preferences, corrections, and project context to ~/.qwen/projects/<project>/memory/ after each session, with a daily background 'dream' pass that deduplicates and cleans stale entries, plus dedicated PreCompact/PostCompact hooks around conversation compaction. ([evidence](https://qwenlm.github.io/qwen-code-docs/en/users/features/memory/))
  - *Lifecycle Hooks* (`full`, rank 3): The PreToolUse hook returns a permissionDecision of allow/deny/ask (or exit code 2) to block a tool call before it executes, alongside PostToolUse, SessionStart/End, PreCompact/PostCompact, and other lifecycle events. ([evidence](https://qwenlm.github.io/qwen-code-docs/en/users/features/hooks/))
  - *Prompt Optimization* (`configurable`, rank 2): QWEN.md/GEMINI.md context files are discovered hierarchically (global, project root, nested directories) and concatenated verbatim into the system prompt; there is no automatic tuning of the written instructions themselves. ([evidence](https://qwenlm.github.io/qwen-code-docs/en/users/features/memory/))
  - *Build vs Buy* (`2` — blueprint): Qwen Code installs as a self-hosted terminal CLI (with an optional qwen serve daemon mode for shared HTTP+SSE sessions) that you configure and run yourself against any Qwen-compatible model endpoint; there is no required hosted execution backend. ([evidence](https://raw.githubusercontent.com/QwenLM/qwen-code/main/README.md))

## 13. crush (`charmbracelet/crush`)
- **Name:** crush
- **GitHub ID:** `charmbracelet/crush`
- **URL:** https://github.com/charmbracelet/crush
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 29,878
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (terminal agent, TUI)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `restricted (FSL-1.1-MIT)`
- **Tags:** memory, cli, tui
- **Description:** Charm's terminal coding agent (Charm's fork of the original OpenCode). The **harness** is the tool-calling loop with session persistence; the Bubble Tea TUI is the shell.
- **Example:** [Crush launch post](https://charm.land/blog/crush-comes-home/)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Tool calls run on the host and require an interactive permission prompt by default, with a per-tool allowlist config or a blanket --yolo flag to skip prompts; there is no container/VM/enforced-filesystem isolation. ([evidence](https://github.com/charmbracelet/crush/blob/main/README.md))
  - *Context & Memory* (`strong`, rank 3): Sessions and messages persist to a local SQLite database (internal/db) so conversations resume across restarts, and Crush auto-summarizes into an IsSummaryMessage checkpoint (session.SummaryMessageID) once a conversation nears the model's context limit. ([evidence](https://deepwiki.com/charmbracelet/crush/4.4-message-history-and-summarization))
  - *Lifecycle Hooks* (`full`, rank 3): The PreToolUse hook event runs user-defined shell commands before a tool executes and can deny the call (exit code 2, blocking it before it runs), rewrite its input via updated_input, or auto-allow it, bypassing the permission prompt. ([evidence](https://github.com/charmbracelet/crush/blob/main/docs/hooks/README.md))
  - *Prompt Optimization* (`configurable`, rank 2): Crush layers project instructions from AGENTS.md, CRUSH.md, CLAUDE.md, GEMINI.md (and .local variants) in the working directory into Go-template system prompts (internal/agent/templates/*.md.tpl); there is no automatic prompt-tuning loop. ([evidence](https://github.com/charmbracelet/crush/blob/main/AGENTS.md))
  - *Build vs Buy* (`2` — blueprint): Crush installs as a self-hosted terminal CLI you run and configure yourself (providers, permissions, hooks, context files); Charm's Hyper is an optional hosted model-provider subscription, not a required execution backend. ([evidence](https://github.com/charmbracelet/crush/blob/main/README.md))

## 14. vibe-kanban (`BloopAI/vibe-kanban`)
- **Name:** vibe-kanban
- **GitHub ID:** `BloopAI/vibe-kanban`
- **URL:** https://github.com/BloopAI/vibe-kanban
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 29,087
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (task-fleet manager)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** none
- **Description:** Kanban-style fleet manager for running Claude Code, Codex, or any coding agent across many tasks at once. The **harness** contribution is the task-queue/review layer on top of whichever agent executes; not an agent loop itself.
- **Example:** [Project README](https://github.com/BloopAI/vibe-kanban#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): Isolation is limited to Git worktree branching so concurrent agent tasks don't collide on files; there is no execution/security sandbox of its own, since actual tool execution and any permission model belong to whichever orchestrated coding agent (Claude Code, Codex, etc.) runs the task. ([evidence](https://deepwiki.com/BloopAI/vibe-kanban/6-git-and-github-integration))
  - *Context & Memory* (`strong`, rank 3): A local-first SQLite database (via SQLx) persists workflow state per task attempt/session — conversation and file-change history a user can reopen from the board — independent of the Git-managed code state. ([evidence](https://raw.githubusercontent.com/BloopAI/vibe-kanban/HEAD/README.md))
  - *Lifecycle Hooks* (`partial`, rank 2): The board offers inline diff review to approve and merge a completed task attempt, an after-the-fact human review/merge gate rather than a hook that blocks an individual tool call before it executes. ([evidence](https://deepwiki.com/BloopAI/vibe-kanban/5.6-kanban-board-and-issue-management))
  - *Prompt Optimization* (`none`, rank 1): No system-prompt customization or prompt tuning feature owned by vibe-kanban itself is documented; each orchestrated coding agent retains its own prompt configuration. ([evidence](https://raw.githubusercontent.com/BloopAI/vibe-kanban/HEAD/README.md))
  - *Build vs Buy* (`2` — blueprint): Primary artifact is the self-hosted local app (npx vibe-kanban, Rust/SQLite backend) that orchestrates external agents; a self-hosted "Vibe Kanban Cloud" instance option is also documented. The project has since announced it is sunsetting. ([evidence](https://raw.githubusercontent.com/BloopAI/vibe-kanban/HEAD/README.md))

## 15. Symphony (`openai/symphony`)
- **Name:** Symphony
- **GitHub ID:** `openai/symphony`
- **URL:** https://github.com/openai/symphony
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 28,699
- **Complexity Tier:** `complex` (rank 4) — complex (parallel isolated runs — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `unknown`
- **Tags:** sandbox
- **Description:** OpenAI's harness for fanning a task out into many isolated, autonomous coding-agent implementation runs and surfacing the ones that pass, so a team manages outcomes instead of supervising each session.
- **Example:** [Project README](https://github.com/openai/symphony#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): The spec explicitly makes "mandating strong sandbox controls beyond what the coding agent and host OS provide" a non-goal, so isolation is whatever the wrapped coding agent and host OS already offer; each implementation defines its own trust boundary rather than Symphony enforcing one. ([evidence](https://raw.githubusercontent.com/openai/symphony/main/SPEC.md))
  - *Context & Memory* (`none`, rank 1): The orchestrator is explicitly stateless beyond the filesystem: "no persistent database is mandated," scheduler state recovers by re-reading the issue tracker, and per-issue workspace directories persist only as git/file state, not conversational context or memory. ([evidence](https://raw.githubusercontent.com/openai/symphony/main/SPEC.md))
  - *Lifecycle Hooks* (`partial`, rank 2): before_run/after_run/after_create/before_remove are run-level shell-script callbacks around a whole implementation attempt (before_run can abort the attempt before it starts) rather than hooks that intercept individual tool calls inside the agent's own loop. ([evidence](https://raw.githubusercontent.com/openai/symphony/main/SPEC.md))
  - *Prompt Optimization* (`configurable`, rank 2): WORKFLOW.md's Markdown body is rendered as the system prompt with strict variable substitution (issue fields, attempt metadata); rendering fails the run rather than falling back, and there is no automatic prompt tuning. ([evidence](https://raw.githubusercontent.com/openai/symphony/main/SPEC.md))
  - *Build vs Buy* (`2` — blueprint): Symphony is a self-hosted orchestrator daemon (polls an issue tracker, spawns workers as local or SSH subprocesses, optional observability HTTP API) that you configure via WORKFLOW.md and hooks; "rich web UI or multi-tenant control plane" is explicitly not a goal, so there is no managed backend. ([evidence](https://raw.githubusercontent.com/openai/symphony/main/SPEC.md))

## 16. Grok Build (`xai-org/grok-build`)
- **Name:** Grok Build
- **GitHub ID:** `xai-org/grok-build`
- **URL:** https://github.com/xai-org/grok-build
- **Category:** `coding-agent-products` / Coding agent products (IDEs, CLIs, full suites)
- **Stars:** 28,430
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (official CLI, Rust runtime, headless and ACP)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** browser, cli, tui, rust
- **Description:** SpaceXAI's terminal coding agent. The **harness** is a Rust agent runtime that edits files, runs shell commands, searches the web, and keeps workspace checkpoints; it runs in a full-screen TUI, headless for scripts and CI, or inside editors over the Agent Client Protocol. The public repo is synced from the company monorepo.
- **Example:** [Project README](https://github.com/xai-org/grok-build#readme)
