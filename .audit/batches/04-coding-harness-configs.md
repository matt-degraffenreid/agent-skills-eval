# Batch Manifest: `04-coding-harness-configs`

- **Category:** `coding-harness-configs` — Coding harness configs and SDKs
- **Project Count:** 20 (deep-dives: 14, archived: 0, unknown license: 8)
- **Source Snapshot:** `RyanAlberts/best-of-Agent-Harnesses` @ `50e8fcd02e9902a95e226ccd979971105f4924c0` (stars captured `2026-12-27`, catalog SHA-256 `1615a9c6d058f1cebbfe71b3fbe9bd670af1ae9dac0f5b136d2afd1ac5c0dd61`)
- **Result Target:** `.audit/results/04-coding-harness-configs.md`

---

## 1. superpowers (`obra/superpowers`)
- **Name:** superpowers
- **GitHub ID:** `obra/superpowers`
- **URL:** https://github.com/obra/superpowers
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 344,450
- **Complexity Tier:** `complex` (rank 4) — complex (multi-IDE skill stack — product suite)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** memory, cli, ide
- **Description:** Performance-oriented harness pack for Claude Code and 13 other harnesses (Codex, Cursor, OpenCode, Gemini CLI, more): skills, instincts, memory, security, research-first workflows. Treats harness engineering itself as the performance lever.
- **Example:** [TDD skill](https://github.com/obra/superpowers/blob/main/skills/test-driven-development/SKILL.md)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): Superpowers' own isolation mechanism is git-worktree-based ("isolated workspace on new branch") for change management, not execution sandboxing; it ships no container/VM/allowlist of its own and entirely inherits whatever sandboxing (or lack of it) the underlying harness (Claude Code, Codex, OpenCode, Cursor) already provides. ([evidence](https://raw.githubusercontent.com/obra/superpowers/main/README.md))
  - *Context & Memory* (`basic`, rank 2): hooks/hooks.json registers only a SessionStart hook that re-injects the using-superpowers bootstrap instructions at session startup and again after the host harness compacts, which manages live-session continuity but implements no persistent memory or compaction of its own; a separate companion plugin (obra/episodic-memory, installable via the superpowers marketplace) adds vector-indexed cross-session recall but is a distinct optional install, not part of this repo. ([evidence](https://raw.githubusercontent.com/obra/superpowers/main/hooks/hooks.json))
  - *Lifecycle Hooks* (`partial`, rank 2): The only hook event registered is SessionStart, a run-level kickoff callback that injects text at session start/compact; it cannot intercept, block, or rewrite an individual tool call, and skill activation itself is a soft model instruction ("you do not have a choice, you MUST use it") rather than a technical enforcement gate. ([evidence](https://github.com/obra/superpowers/blob/main/skills/using-superpowers/SKILL.md))
  - *Prompt Optimization* (`configurable`, rank 2): Composable SKILL.md files are loaded/injected into the host harness's context on a conditional, task-matched basis (progressive disclosure), letting users add or author skills that steer agent behavior; there is no automatic tuning of the skill text itself. ([evidence](https://github.com/obra/superpowers/blob/main/skills/using-superpowers/SKILL.md))
  - *Build vs Buy* (`2` — blueprint): Superpowers installs as a self-hosted skill/plugin pack layered onto an existing harness (Claude Code marketplace plugin, Codex/OpenCode/Cursor equivalents) rather than a standalone runtime you buy into; there is no hosted execution backend. ([evidence](https://raw.githubusercontent.com/obra/superpowers/main/README.md))

## 2. Anthropic Skills (`anthropics/skills`)
- **Name:** Anthropic Skills
- **GitHub ID:** `anthropics/skills`
- **URL:** https://github.com/anthropics/skills
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 212,765
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (official skills format)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `restricted (Anthropic terms)`
- **Tags:** none
- **Description:** Anthropic's official Agent Skills repository: SKILL.md-based folders (instructions, scripts, resources) Claude dynamically loads on Claude Code, Claude.ai, and the API. The reference for progressive-disclosure skill packs in 2026.
- **Example:** [docx skill](https://github.com/anthropics/skills/blob/main/skills/docx/SKILL.md)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): This is a pure content repository of SKILL.md folders with no runtime code; execution isolation, if any, happens entirely at whichever platform loads the skill (Claude Code, Claude.ai, the API), not within this repo. ([evidence](https://raw.githubusercontent.com/anthropics/skills/main/README.md))
  - *Context & Memory* (`none`, rank 1): No context or memory management mechanism is defined in the repository; skills are loaded on demand into whatever conversation context the host platform already manages. ([evidence](https://raw.githubusercontent.com/anthropics/skills/main/README.md))
  - *Lifecycle Hooks* (`none`, rank 1): No hooks, callbacks, or interception points are defined; skill content only shapes behavior by being present in context when Claude decides a skill applies, with no programmatic before/after execution surface. ([evidence](https://raw.githubusercontent.com/anthropics/skills/main/README.md))
  - *Prompt Optimization* (`configurable`, rank 2): Skills are SKILL.md files (YAML frontmatter name/description plus markdown instructions, scripts, and resources) that Claude discovers and loads dynamically into its prompt/context on a progressive-disclosure basis; authoring is manual and there is no automatic tuning of skill text. ([evidence](https://raw.githubusercontent.com/anthropics/skills/main/README.md))
  - *Build vs Buy* (`2` — blueprint): The repo is the reference format for a config-driven skill/plugin system (folders of instructions/scripts/resources you register with a harness) rather than an SDK you import to write your own loop or a hosted service; it has no runtime or managed backend of its own and is consumed by Claude Code, Claude.ai, or the API. ([evidence](https://raw.githubusercontent.com/anthropics/skills/main/README.md))

## 3. GStack (`garrytan/gstack`)
- **Name:** GStack
- **GitHub ID:** `garrytan/gstack`
- **URL:** https://github.com/garrytan/gstack
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 146,045
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (multi-role slash-command harness)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** typescript
- **Description:** Garry Tan's Claude Code skill stack: 23 slash-command modes (CEO/eng/design review, QA, ship, browse, retro, …) that structure one assistant as a virtual engineering team. Daily driver while running YC.
- **Example:** [/ship SKILL.md](https://github.com/garrytan/gstack/blob/main/ship/SKILL.md)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): General tool execution (edits, shell) is host-level with configurable guardrails only: /freeze restricts edits to one directory and /careful warns before destructive commands; the one enforced piece is scoped to the browser skill, whose Chromium sessions run behind a deny-default Chrome DevTools Protocol allowlist and per-tab token scoping. ([evidence](https://raw.githubusercontent.com/garrytan/gstack/main/README.md))
  - *Context & Memory* (`strong`, rank 3): A three-layer system persists beyond the session: /learn writes per-repo project learnings to $GSTACK_STATE_ROOT/projects/$SLUG/ that auto-integrate into downstream skills, and optional GBrain integration (local PGLite or Supabase) gives indexed, cross-session code search and shared team memory. ([evidence](https://raw.githubusercontent.com/garrytan/gstack/main/README.md))
  - *Lifecycle Hooks* (`partial`, rank 2): Continuous checkpoint mode auto-commits work with a WIP: prefix after each step (a post-hoc, observable checkpoint rather than a pre-execution gate), and /context-restore replays state from those commits; there is no hook that blocks or rewrites a tool call before it runs. ([evidence](https://raw.githubusercontent.com/garrytan/gstack/main/README.md))
  - *Prompt Optimization* (`configurable`, rank 2): A project CLAUDE.md declares available skills and routing rules, gstack-config holds global settings (telemetry, checkpoint_mode, command prefix), and each SKILL.md is a manually authored template Claude loads to decide when to invoke it; there is no automatic prompt tuning. ([evidence](https://raw.githubusercontent.com/garrytan/gstack/main/README.md))
  - *Build vs Buy* (`2` — blueprint): GStack is explicitly stated to have "no runtime of its own": it is an MIT-licensed skill/slash-command pack (Markdown + shell scripts) layered onto an existing Claude Code install, with an optional on-demand browser daemon and optional GBrain backend; no vendor-hosted execution stack is required. ([evidence](https://raw.githubusercontent.com/garrytan/gstack/main/README.md))

## 4. addyosmani/agent-skills (`addyosmani/agent-skills`)
- **Name:** addyosmani/agent-skills
- **GitHub ID:** `addyosmani/agent-skills`
- **URL:** https://github.com/addyosmani/agent-skills
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 126,988
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (skills bundle, cross-agent)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** workflow, ide
- **Description:** Addy Osmani's production-grade skill pack: 24 engineering skills and 4 specialist agent personas that encode senior-dev workflows (spec through deploy) across 70+ coding agents including Claude Code, Cursor, and Copilot. The **harness** contribution is the skill/workflow layer, not a new agent loop.
- **Example:** [Project README](https://github.com/addyosmani/agent-skills#readme)

## 5. oh-my-openagent (`code-yeongyu/oh-my-openagent`)
- **Name:** oh-my-openagent
- **GitHub ID:** `code-yeongyu/oh-my-openagent`
- **URL:** https://github.com/code-yeongyu/oh-my-openagent
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 71,649
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (config + orchestration over OpenCode)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `none` (rank 1)
- **License Status:** `unknown`
- **Tags:** tui, typescript
- **Description:** Orchestration layer over OpenCode: multi-model agent roles, skills, and an ultrawork ("ulw") keyword that fans a prompt into planned, parallel agent runs. The **harness** contribution is the role/skill pipeline; OpenCode's TUI is the shell.
- **Example:** [Project README](https://github.com/code-yeongyu/oh-my-openagent#readme)

## 6. awesome-claude-code (`hesreallyhim/awesome-claude-code`)
- **Name:** awesome-claude-code
- **GitHub ID:** `hesreallyhim/awesome-claude-code`
- **URL:** https://github.com/hesreallyhim/awesome-claude-code
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 60,887
- **Complexity Tier:** `super simple` (rank 1) — super simple (curated resource index)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** none
- **Description:** Large community-curated index of Claude Code skills, slash commands, status lines, and plugins—resources for extending the harness, not a harness itself, but the most-followed catalog of the genre.
- **Example:** [Project README](https://github.com/hesreallyhim/awesome-claude-code#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): The repo is a hand-picked Markdown index of third-party Claude Code resources (e.g. it links out to Cleat and Brood Box for Docker/microVM sandboxing); it ships no execution environment of its own to sandbox. ([evidence](https://github.com/hesreallyhim/awesome-claude-code#readme))
  - *Context & Memory* (`none`, rank 1): Static curated list of links with no running process, so there is no session, history, or retrieval state to manage — it only catalogs memory tools like Callimachus and Fable. ([evidence](https://github.com/hesreallyhim/awesome-claude-code#readme))
  - *Lifecycle Hooks* (`none`, rank 1): No hook/callback system exists in the project itself; it links to community docs like "Claude Code Hooks: Complete Guide" without implementing interception of its own. ([evidence](https://github.com/hesreallyhim/awesome-claude-code#readme))
  - *Prompt Optimization* (`none`, rank 1): The README is descriptive prose/links, not a system prompt, rules file, or tuning mechanism. ([evidence](https://github.com/hesreallyhim/awesome-claude-code#readme))
  - *Build vs Buy* (`1` — build): The repo installs nothing runnable — it's a bibliography of external tools/skills you'd assemble yourself, the closest fit among the three tiers to "no opinionated runtime." ([evidence](https://github.com/hesreallyhim/awesome-claude-code#readme))

## 7. wshobson/agents (`wshobson/agents`)
- **Name:** wshobson/agents
- **GitHub ID:** `wshobson/agents`
- **URL:** https://github.com/wshobson/agents
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 44,170
- **Complexity Tier:** `super simple` (rank 1) — super simple (drop-in agent packs)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** multi-agent, cli, ide
- **Description:** Cross-harness marketplace of drop-in subagents and skills for Claude Code, Codex CLI, Cursor, OpenCode, and Copilot; specialized, production-ready agent definitions you install rather than hand-write.
- **Example:** [Agent catalog](https://github.com/wshobson/agents#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): A cross-harness marketplace of agent/skill/command markdown definitions installed into the host tool (Claude Code, Codex, Cursor, OpenCode, Copilot); it has no execution or isolation layer of its own — that's entirely delegated to whichever harness runs it. ([evidence](https://github.com/wshobson/agents#readme))
  - *Context & Memory* (`basic`, rank 2): Skills use a progressive-disclosure pattern (SKILL.md kept under 8KB for navigation, with references/ material loaded on demand) that scopes which skill/tool content enters context — this manages the tool surface, not conversation memory. ([evidence](https://github.com/wshobson/agents/blob/main/docs/authoring.md))
  - *Lifecycle Hooks* (`none`, rank 1): No callback or interception system is documented; installation only wires markdown agent/skill/command files into the host harness's own discovery mechanism. ([evidence](https://github.com/wshobson/agents#readme))
  - *Prompt Optimization* (`configurable`, rank 2): Each of the 203 agents and 175 skills is a markdown file with YAML frontmatter (name/description/model/tools) plus a freeform instructions body that users select, install, and can edit or fork locally — no automatic tuning loop. ([evidence](https://github.com/wshobson/agents/blob/main/docs/authoring.md))
  - *Build vs Buy* (`2` — blueprint): A config-driven plugin/skill marketplace (94 plugins, 203 agents, 175 skills) you install into an existing harness rather than a library you import or a hosted service. ([evidence](https://github.com/wshobson/agents#readme))

## 8. planning-with-files (`OthmanAdi/planning-with-files`)
- **Name:** planning-with-files
- **GitHub ID:** `OthmanAdi/planning-with-files`
- **URL:** https://github.com/OthmanAdi/planning-with-files
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 28,825
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (skill, file-based state)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** memory
- **Description:** Skill for persistent, file-based planning across long-running coding-agent sessions: crash-proof markdown plans, session recovery after `/clear`/compaction, and a deterministic completion gate—Manus-style planning as a drop-in **harness** layer via the Agent Skills standard.
- **Example:** [Project README](https://github.com/OthmanAdi/planning-with-files#readme)

## 9. SWE-agent (`SWE-agent/SWE-agent`)
- **Name:** SWE-agent
- **GitHub ID:** `SWE-agent/SWE-agent`
- **URL:** https://github.com/SWE-agent/SWE-agent
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 21,046
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (SWE-bench pairing, stateful edits)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** memory, evals, python
- **Description:** LM-driven harness built for SWE-bench: edit state, command execution, and issue-focused loop—the reference agent stack next to the benchmark itself.
- **Example:** [Default agent config](https://github.com/SWE-agent/SWE-agent/blob/main/config/default.yaml)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`strong`, rank 3): Docker is the default execution backend for the agent's shell/edit commands, containerizing the issue-fixing environment out of the box. ([evidence](https://swe-agent.com/latest/installation/source/))
  - *Context & Memory* (`basic`, rank 2): History processors trim/manage the live run's (thought, action, observation) history and trajectories are logged to a .traj file, but nothing persists or resumes across separate runs. ([evidence](https://swe-agent.com/latest/usage/trajectories/))
  - *Lifecycle Hooks* (`none`, rank 1): Tool behavior is controlled only through static YAML config (command blocklists, timeouts) with no documented callback/hook system that can intercept or veto an action before it runs. ([evidence](https://swe-agent.com/latest/reference/tools_config/))
  - *Prompt Optimization* (`configurable`, rank 2): Prompts are Jinja-style templates (next_step_template, format_error_template, etc.) set per-agent in a single YAML config file, with no automatic tuning loop. ([evidence](https://swe-agent.com/latest/config/templates/))
  - *Build vs Buy* (`1` — build): SWE-agent installs as a pip/source Python CLI and library governed by a single YAML config that you run yourself (optionally against Docker); no vendor-hosted platform is required for core use. ([evidence](https://raw.githubusercontent.com/SWE-agent/SWE-agent/main/README.md))

## 10. get-shit-done (`open-gsd/gsd-core`)
- **Name:** get-shit-done
- **GitHub ID:** `open-gsd/gsd-core`
- **URL:** https://github.com/open-gsd/gsd-core
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 12,656
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (meta-prompting, you own stack)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** cli, python
- **Description:** Goal-backward planning and wave-based execution over fresh context windows; avoids context rot by design. Python/JS meta-prompting for Claude Code, OpenCode, Gemini CLI.
- **Example:** [gsd:ship command](https://github.com/open-gsd/gsd-core/blob/next/commands/gsd/ship.md)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): The project's own documentation states there is explicitly no sandbox for third-party capabilities; installation is instead gated by a consent record, a SHA512 integrity pin on the fetched artifact, a reversibility path (gsd capability remove), and an optional registry allowlist (strict_known_registries) — approval/allowlist gates, not execution isolation. ([evidence](https://github.com/open-gsd/gsd-core/blob/next/docs/CONFIGURATION.md))
  - *Context & Memory* (`strong`, rank 3): Work is delegated to fresh-context subagents for research/planning/execution/verification so the orchestrator's own context stays lean, and every meaningful output is written to durable, human-readable .planning/ files (STATE.md, CONTEXT.md, RESEARCH.md, PLAN.md) that any workflow reads on start and writes back to on completion, surviving session boundaries. ([evidence](https://github.com/open-gsd/gsd-core/blob/next/docs/explanation/context-engineering.md))
  - *Lifecycle Hooks* (`full`, rank 3): gsd-read-guard.js is a PreToolUse hook that prevents Edit/Write on files the agent hasn't read (blocking before execution), alongside PostToolUse tracing/logging hooks (gsd-context-monitor.js injects context-budget warnings, gsd-session-state.sh and gsd-validate-commit.sh log state); a separate gsd-prompt-guard.js PreToolUse hook is advisory-only (logs, does not block). ([evidence](https://www.opengsd.net/docs/v1/architecture))
  - *Prompt Optimization* (`configurable`, rank 2): An agent_skills map in .planning/config.json injects project-specific SKILL.md files into individual subagent prompts (gsd-executor, gsd-planner, gsd-verifier) at spawn time, layered on top of CLAUDE.md; there is no automatic tuning of the injected instructions. ([evidence](https://github.com/open-gsd/gsd-core/blob/next/docs/CONFIGURATION.md))
  - *Build vs Buy* (`2` — blueprint): GSD installs as a self-hosted npm script pack (slash commands, hooks, and .planning/ state files) layered onto an existing coding-agent CLI (Claude Code, Gemini CLI, OpenCode, Codex, and others) that you configure and run yourself; there is no hosted execution backend. Note: gsd-build/get-shit-done redirects upstream to the actively maintained open-gsd/gsd-core, which this research used as the current canonical source. ([evidence](https://raw.githubusercontent.com/open-gsd/gsd-core/main/README.md))

## 11. Claude Agent SDK (`anthropics/claude-agent-sdk-python`)
- **Name:** Claude Agent SDK
- **GitHub ID:** `anthropics/claude-agent-sdk-python`
- **URL:** https://github.com/anthropics/claude-agent-sdk-python
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 8,882
- **Complexity Tier:** `complex` (rank 4) — complex (full SDK, session bridging — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** mcp, memory, python, typescript
- **Description:** Official Anthropic SDK (Python + [TypeScript](https://github.com/anthropics/claude-agent-sdk-typescript), [demos](https://github.com/anthropics/claude-agent-sdk-demos), [quickstarts](https://github.com/anthropics/claude-quickstarts)): built-in tools, MCP, long-running coding agents with session bridging.
- **Example:** [Research agent demo](https://github.com/anthropics/claude-agent-sdk-demos/blob/main/research-agent/research_agent/agent.py)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): SDK apps can enable Claude Code's sandboxed Bash tool (Seatbelt on macOS, bubblewrap on Linux/WSL2) for kernel-enforced filesystem/network restrictions, but it is opt-in configuration - default Bash execution is on the host with permission prompts. ([evidence](https://code.claude.com/docs/en/sandboxing))
  - *Context & Memory* (`strong`, rank 3): Sessions are written to disk automatically and can be continued, resumed by ID, or forked, with PreCompact/PostCompact hooks around built-in conversation compaction. ([evidence](https://code.claude.com/docs/en/agent-sdk/sessions))
  - *Lifecycle Hooks* (`full`, rank 3): PreToolUse hook callbacks receive the tool call before it executes and can return permissionDecision: deny/allow/ask or an updatedInput to block or rewrite the action, alongside PostToolUse, Stop, and many other lifecycle events. ([evidence](https://code.claude.com/docs/en/agent-sdk/hooks))
  - *Prompt Optimization* (`configurable`, rank 2): System prompts are layered via the claude_code preset, append text, output-style files, or a fully custom string, plus CLAUDE.md project instructions injected into context; there is no automatic prompt tuning. ([evidence](https://code.claude.com/docs/en/agent-sdk/modifying-system-prompts))
  - *Build vs Buy* (`1` — build): The published artifact is the claude-agent-sdk Python/TypeScript package (query()/ClaudeSDKClient) that you import and compose into your own application/loop; Anthropic's hosted Claude Code and Managed Agents offerings are the tier-3 alternative for teams that don't want to own the runtime. ([evidence](https://raw.githubusercontent.com/anthropics/claude-agent-sdk-python/main/README.md))

## 12. agents-cli (`google/agents-cli`)
- **Name:** agents-cli
- **GitHub ID:** `google/agents-cli`
- **URL:** https://github.com/google/agents-cli
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 6,655
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (skills/CLI layer, no new runtime)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** evals, cli
- **Description:** Google's official CLI and skill pack that layers agent-creation, evaluation, and deployment skills on top of whatever coding assistant you already run, rather than shipping its own agent loop—the **harness** as a config/skills add-on, not a new runtime.
- **Example:** [Project README](https://github.com/google/agents-cli#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`unknown`, rank 0): Looked for Docker/container/subprocess isolation detail in the README; docs cover the dev/eval/deploy workflow and Google Cloud deployment targets (Agent Runtime, Cloud Run, GKE) without describing how code execution is isolated.
  - *Context & Memory* (`unknown`, rank 0): Looked for session/conversation persistence or retrieval mechanisms; the README documents CLI commands for building, evaluating, and deploying ADK agents but says nothing about memory management.
  - *Lifecycle Hooks* (`unknown`, rank 0): Looked for pre/post tool-call interception; none documented — the tool's surface is eval/trace/deploy commands, not a runtime loop with hook points.
  - *Prompt Optimization* (`native`, rank 3): Ships `agents-cli eval optimize`, described as auto-tuning agent prompts using eval data — an automatic, eval-driven refinement loop rather than manual editing. ([evidence](https://github.com/google/agents-cli#readme))
  - *Build vs Buy* (`1` — build): Explicitly "a tool for coding agents, not a coding agent itself" — a CLI/skill pack layered on whatever coding assistant you already run, built on the ADK framework; it works from a local API key with no opinionated runtime of its own (Google Cloud Agent Runtime is an optional deployment target, not a requirement). ([evidence](https://github.com/google/agents-cli#readme))

## 13. Ouroboros (Q00) (`Q00/ouroboros`)
- **Name:** Ouroboros (Q00)
- **GitHub ID:** `Q00/ouroboros`
- **URL:** https://github.com/Q00/ouroboros
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 6,463
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (MCP server, spec, run, evaluate, evolve loop)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `durable` (rank 4)
- **License Status:** `open-source`
- **Tags:** mcp, cli, python
- **Description:** Spec-first layer that wraps an existing coding agent (Claude Code, Codex CLI, OpenCode, and ten more runtime families) instead of replacing it. The **harness** pins an acceptance spec before the run and checks it afterwards itself, keeps verify commands and expected outputs out of the worker's contract so the agent is asked for the outcome rather than handed the test, and runs its evolution loop unattended, with lineage kept in an event store that survives restarts.
- **Example:** [Project README](https://github.com/Q00/ouroboros#readme)

## 14. skillhub (`iflytek/skillhub`)
- **Name:** skillhub
- **GitHub ID:** `iflytek/skillhub`
- **URL:** https://github.com/iflytek/skillhub
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 5,620
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (skill registry/governance)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** local, cli, ide
- **Description:** iFlytek's self-hosted registry for publishing, versioning, and governing agent skill packages—the **harness** config layer treated as an enterprise artifact store rather than a CLI or IDE shell.
- **Example:** [Project README](https://github.com/iflytek/skillhub#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): SkillHub is a skill package registry/discovery platform (Spring Boot + Postgres + Redis), not an execution engine — it stores and versions skill packages but does not run them. ([evidence](https://github.com/iflytek/skillhub#readme))
  - *Context & Memory* (`none`, rank 1): As a registry (search, versioning, RBAC, audit logging) it has no agent conversation or task-context concept to manage. ([evidence](https://github.com/iflytek/skillhub#readme))
  - *Lifecycle Hooks* (`none`, rank 1): No tool-call interception surface — the product's lifecycle is publish/discover/version, not agent execution. ([evidence](https://github.com/iflytek/skillhub#readme))
  - *Prompt Optimization* (`none`, rank 1): No prompt tuning or system-prompt injection feature; it manages skill package metadata, not prompt content. ([evidence](https://github.com/iflytek/skillhub#readme))
  - *Build vs Buy* (`2` — blueprint): Self-hosted-only enterprise registry you deploy on your own infrastructure (Docker Compose/Kubernetes, "full data sovereignty") with RBAC and namespaces to configure — an opinionated runtime you run yourself. ([evidence](https://github.com/iflytek/skillhub#readme))

## 15. Meta-Harness (`stanford-iris-lab/meta-harness`)
- **Name:** Meta-Harness
- **GitHub ID:** `stanford-iris-lab/meta-harness`
- **URL:** https://github.com/stanford-iris-lab/meta-harness
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 1,927
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (research reference implementation)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** none
- **Description:** Reference implementation from the Meta-Harness paper: an academic testbed for harness-engineering research, not a product—useful as a citation-grade baseline rather than something you'd run in production.
- **Example:** [Project README](https://github.com/stanford-iris-lab/meta-harness#readme)

## 16. AI-Driven Dev (`ai-driven-dev/framework`)
- **Name:** AI-Driven Dev
- **GitHub ID:** `ai-driven-dev/framework`
- **URL:** https://github.com/ai-driven-dev/framework
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 614
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (skills + hooks pack, spec-to-PR orchestrator)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** cli, ide
- **Description:** Skills, agents, and hooks installed natively into nine coding tools (Claude Code, Cursor, Copilot, OpenCode, Kilo Code, Codex, Antigravity CLI, Kiro, Kimi Code CLI). The **harness** contribution is an orchestrator that runs spec, plan, implement, independent review, and draft PR in order with optional human approval gates, plus turn-end hooks that check the spec and review files; each tool still owns its loop.
- **Example:** [Guides](https://github.com/ai-driven-dev/framework/blob/main/docs/GUIDES.md)

## 17. RepoMaster (`QuantaAlpha/RepoMaster`)
- **Name:** RepoMaster
- **GitHub ID:** `QuantaAlpha/RepoMaster`
- **URL:** https://github.com/QuantaAlpha/RepoMaster
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 561
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (graph-based exploration)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `none` (rank 1)
- **License Status:** `unknown`
- **Tags:** workflow, python
- **Description:** Repo-scoped research harness: builds function-call and module-dependency graphs to explore only what's needed; large relative gains on MLE-bench and GitTaskBench with lower token use.
- **Example:** [PDF-parse case study](https://github.com/QuantaAlpha/RepoMaster/blob/main/example/pdf_parse.md)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`unknown`, rank 0): Looked in the README, USAGE.md, and the Mintlify docs site for Docker/subprocess/filesystem isolation detail around executing discovered-repo code; none of the three sources describe how execution is contained.
  - *Context & Memory* (`strong`, rank 3): The repository-exploration internals summarize and restart the chat history when a token-limit threshold (80000 tokens) is hit during a task, per token_limit_termination() — built-in compaction/summarization of the working context, not just budgeting. ([evidence](https://mintlify.wiki/QuantaAlpha/RepoMaster/concepts/repository-exploration.md))
  - *Lifecycle Hooks* (`unknown`, rank 0): Looked in README/USAGE.md/docs site for pre/post tool-call interception or blocking; none found — documentation covers installation, model config, and the multi-agent dispatcher only.
  - *Prompt Optimization* (`unknown`, rank 0): Looked for prompt tuning or system-prompt customization across README, USAGE.md, and the docs site; none documented.
  - *Build vs Buy* (`2` — blueprint): Self-hosted, MIT-licensed multi-agent framework you clone, configure with API keys, and run locally (CLI or web UI) — an opinionated orchestrator, not a library you import or a managed service. ([evidence](https://github.com/QuantaAlpha/RepoMaster#readme))

## 18. AutoHarness (`aiming-lab/AutoHarness`)
- **Name:** AutoHarness
- **GitHub ID:** `aiming-lab/AutoHarness`
- **URL:** https://github.com/aiming-lab/AutoHarness
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 476
- **Complexity Tier:** `super simple` (rank 1) — super simple (2-line wrapper, YAML gov)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** memory, multi-agent, provider-agnostic, python
- **Description:** Lightweight governance harness: wraps any LLM client in ~2 lines for automated harness engineering—6–14 step pipeline, YAML constitution, risk-pattern matching, session persistence with cost tracking, multi-agent profiles.
- **Example:** [Full pipeline demo](https://github.com/aiming-lab/AutoHarness/blob/main/examples/full_pipeline_demo.py)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Governance is enforced through YAML-configured risk-pattern matching and a denylist (path traversal, secret exposure, dangerous ops) at the Permission Check pipeline step, but nothing isolates execution itself (no container/VM) — it's a configurable restriction layer on top of host execution. ([evidence](https://github.com/aiming-lab/AutoHarness#readme))
  - *Context & Memory* (`basic`, rank 2): Provides "multi-layer context management" and token-budget/truncation to keep context under control within a run, plus session persistence for cost-tracking/audit logs, but no described cross-session semantic retrieval or intelligent compaction. ([evidence](https://github.com/aiming-lab/AutoHarness#readme))
  - *Lifecycle Hooks* (`partial`, rank 2): Every tool call routes through a fixed Parse & Validate -> Risk Classify -> Permission Check -> Execute -> Output Sanitize -> Audit Log pipeline with pre-execution gating and audit traces, but the stages are built-in policy, not user-definable hook code. ([evidence](https://github.com/aiming-lab/AutoHarness#readme))
  - *Prompt Optimization* (`unknown`, rank 0): Looked in the README for prompt tuning, rules files, or system-prompt customization; not mentioned — the project's documented scope is governance/validation, not prompt content.
  - *Build vs Buy* (`1` — build): Explicitly "wrap any LLM client (2 lines, instant governance)" — a Python library you import and compose (AutoHarness.wrap(OpenAI())), not a runtime you deploy. ([evidence](https://github.com/aiming-lab/AutoHarness#readme))

## 19. LoopTroop (`looptroop-ai/LoopTroop`)
- **Name:** LoopTroop
- **GitHub ID:** `looptroop-ai/LoopTroop`
- **URL:** https://github.com/looptroop-ai/LoopTroop
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 189
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (config pipeline over OpenCode)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `retry` (rank 2)
- **License Status:** `open-source`
- **Tags:** typescript
- **Description:** Config layer that chains LLM councils for planning, Ralph loops for iterative refinement, and OpenCode worktrees for shipping. The **harness** contribution is the council → loop → worktree pipeline; OpenCode underneath executes.
- **Example:** [Council → loop → worktree pipeline](https://github.com/looptroop-ai/LoopTroop#readme)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): The README states plainly that "Git worktrees isolate your code changes, but they do not sandbox the command execution process itself. The agent runs with your local user privileges," and it runs OpenCode in dangerously-skip-permissions mode, explicitly recommending an external VM for real isolation. ([evidence](https://github.com/looptroop-ai/LoopTroop#readme))
  - *Context & Memory* (`strong`, rank 3): Deliberate context engineering per work unit: "the agent only sees the specific active bead, its immediate file target, and the test file," and each retry "discards the broken chat session entirely and retries the exact bead with a fresh context window (plus notes from previous failures)" — scoped isolation plus carried-forward failure summaries. ([evidence](https://github.com/looptroop-ai/LoopTroop#readme))
  - *Lifecycle Hooks* (`partial`, rank 2): Human approval checkpoints exist at major stage transitions ("you actively review and sign off on planning specs, execution blueprints, and final pull request deliverables"), but these are run-level gates between stages, not per-tool-call pre-execution blocking. ([evidence](https://github.com/looptroop-ai/LoopTroop#readme))
  - *Prompt Optimization* (`none`, rank 1): No user-configurable system prompts or rules-file layering documented; the LLM Council's draft/vote/refine cycle operates on implementation blueprints (plan content), not on the orchestrator's own prompts, and context handling is described as fixed curation rather than editable instructions. ([evidence](https://github.com/looptroop-ai/LoopTroop#readme))
  - *Build vs Buy* (`2` — blueprint): A self-hosted local GUI orchestrator (Node.js/npm) that runs OpenCode underneath and wires council-planning, Ralph-loop execution, and worktree-shipping into one opinionated pipeline you run locally — no managed service. ([evidence](https://github.com/looptroop-ai/LoopTroop#readme))

## 20. pmstack (`RyanAlberts/pmstack`)
- **Name:** pmstack
- **GitHub ID:** `RyanAlberts/pmstack`
- **URL:** https://github.com/RyanAlberts/pmstack
- **Category:** `coding-harness-configs` / Coding harness configs and SDKs
- **Stars:** 13
- **Complexity Tier:** `super simple` (rank 1) — super simple (skills bundle, PM-focused)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** evals
- **Description:** Claude Code config for AI product managers: CLAUDE.md plus skills for competitive analysis, PRD-from-signal, metric frameworks, stakeholder briefs, and agent eval design. "GStack for PMs."
- **Example:** [PRD-from-signal skill](https://github.com/RyanAlberts/pmstack/blob/main/skills/prd-from-signal.md)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`none`, rank 1): A skills package that runs inside Claude Code/Claude.ai — stateless command dispatch where "the skill is just markdown — Claude reads it as instructions" — with no execution isolation layer of its own. ([evidence](https://github.com/RyanAlberts/pmstack#readme))
  - *Context & Memory* (`strong`, rank 3): Eval runs persist to disk across sessions for drift comparison — e.g. `eval-runs/code-review-eval-2026-05-06/summary.md` — and `/eval-drift` explicitly "re-runs the suite weekly, diffs against last week, flags any regression" using that file-based history. ([evidence](https://github.com/RyanAlberts/pmstack#readme))
  - *Lifecycle Hooks* (`partial`, rank 2): The only gating mechanism is `/launch-readiness`, which aggregates evidence into a GO/NO-GO/CONDITIONAL verdict after work is produced — an output guardrail/validator, not a pre-execution blocking hook on individual tool calls. ([evidence](https://github.com/RyanAlberts/pmstack#readme))
  - *Prompt Optimization* (`configurable`, rank 2): Each command is a markdown skill file containing instructions Claude reads on invocation ("save and re-run; your changes apply immediately") — first-class, user-editable instruction layering with no automatic tuning loop. ([evidence](https://github.com/RyanAlberts/pmstack#readme))
  - *Build vs Buy* (`2` — blueprint): A config-driven skills/command package layered on Claude Code or Claude.ai Projects (markdown skills + slash commands you configure), billed against an existing Claude subscription rather than a separate managed service. ([evidence](https://github.com/RyanAlberts/pmstack#readme))
