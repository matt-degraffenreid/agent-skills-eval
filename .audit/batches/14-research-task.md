# Batch Manifest: `14-research-task`

- **Category:** `research-task` — Research and task-specific harnesses
- **Project Count:** 6 (deep-dives: 2, archived: 0, unknown license: 2)
- **Source Snapshot:** `RyanAlberts/best-of-Agent-Harnesses` @ `50e8fcd02e9902a95e226ccd979971105f4924c0` (stars captured `2026-12-27`, catalog SHA-256 `1615a9c6d058f1cebbfe71b3fbe9bd670af1ae9dac0f5b136d2afd1ac5c0dd61`)
- **Result Target:** `.audit/results/14-research-task.md`

---

## 1. DeerFlow (`bytedance/deer-flow`)
- **Name:** DeerFlow
- **GitHub ID:** `bytedance/deer-flow`
- **URL:** https://github.com/bytedance/deer-flow
- **Category:** `research-task` / Research and task-specific harnesses
- **Stars:** 86,834
- **Complexity Tier:** `complex` (rank 4) — complex (sandboxes, memory, subagents — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** memory, multi-agent, sandbox, python
- **Description:** ByteDance's long-horizon research **harness**: a LangGraph-based agent loop that researches, codes, and creates using sandboxes, memory, tools, and subagents behind a message gateway—an alternative to the reference gpt-researcher stack for multi-hour tasks.
- **Example:** [Project README](https://github.com/bytedance/deer-flow#readme)

## 2. gpt-researcher (`assafelovic/gpt-researcher`)
- **Name:** gpt-researcher
- **GitHub ID:** `assafelovic/gpt-researcher`
- **URL:** https://github.com/assafelovic/gpt-researcher
- **Category:** `research-task` / Research and task-specific harnesses
- **Stars:** 31,367
- **Complexity Tier:** `complex` (rank 4) — complex (deep research, multi-agent — product suite)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `retry` (rank 2)
- **License Status:** `open-source`
- **Tags:** multi-agent, python
- **Description:** Autonomous deep-research agent: web + local sources, citation-grounded reports, multi-agent and deep-research modes. The reference open-source research harness.
- **Example:** [Multi-agent LangGraph walkthrough](https://github.com/assafelovic/gpt-researcher/blob/master/docs/blog/2024-05-19-gptr-langgraph/index.md)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Default scrapers (BeautifulSoup HTTP requests, local Selenium/NoDriver browser instances) run directly on the host with no containerization; isolation only exists by opting into external Tavily Extract or FireCrawl scraping APIs. ([evidence](https://docs.gptr.dev/docs/gpt-researcher/gptr/scraping))
  - *Context & Memory* (`basic`, rank 2): Deep Research mode's "Smart Context Management" aggregates and synthesizes findings across concurrent research branches in-process during a single run, but no cross-session persistence is documented. ([evidence](https://docs.gptr.dev/docs/gpt-researcher/gptr/deep_research))
  - *Lifecycle Hooks* (`partial`, rank 2): An include_human_feedback setting lets a human review/revise the Editor agent's research outline before the pipeline proceeds, and a websocket/on_progress callback traces steps, but there is no general user-definable pre-tool-use blocking hook system. ([evidence](https://docs.gptr.dev/docs/gpt-researcher/multi_agents/langgraph))
  - *Prompt Optimization* (`configurable`, rank 2): write_report accepts a custom_prompt for report structure, and PROMPT_FAMILY/AGENT_ROLE settings plus an external config.json let users override built-in prompts, with no automatic tuning loop. ([evidence](https://docs.gptr.dev/docs/gpt-researcher/gptr/config))
  - *Build vs Buy* (`2` — blueprint): The primary artifact is the cloned repo's opinionated self-hostable multi-agent research runtime (Docker Compose, frontend, backend server) you configure via retrievers/scrapers/env vars; a lighter pip-installed GPTResearcher library is offered as a secondary integration path. ([evidence](https://docs.gptr.dev/docs/gpt-researcher/gptr/pip-package))

## 3. AutoResearchClaw (`aiming-lab/AutoResearchClaw`)
- **Name:** AutoResearchClaw
- **GitHub ID:** `aiming-lab/AutoResearchClaw`
- **URL:** https://github.com/aiming-lab/AutoResearchClaw
- **Category:** `research-task` / Research and task-specific harnesses
- **Stars:** 15,135
- **Complexity Tier:** `complex` (rank 4) — complex (autonomous research, multi-agent debate — product suite)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `unknown`
- **Tags:** multi-agent
- **Description:** Fully autonomous, self-evolving research **harness**: multi-agent debate and citation verification carry a project from idea to a written paper without a human in the loop.
- **Example:** [Project README](https://github.com/aiming-lab/AutoResearchClaw#readme)

## 4. MiroThinker (`MiroMindAI/MiroThinker`)
- **Name:** MiroThinker
- **GitHub ID:** `MiroMindAI/MiroThinker`
- **URL:** https://github.com/MiroMindAI/MiroThinker
- **Category:** `research-task` / Research and task-specific harnesses
- **Stars:** 8,463
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (benchmark-tuned research loop)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `retry` (rank 2)
- **License Status:** `unknown`
- **Tags:** evals
- **Description:** Deep-research **harness** tuned for long browsing-and-reasoning chains; benchmarked on BrowseComp, GAIA, and HLE by pairing a dedicated agent loop with its own MiroThinker models rather than bolting search onto a generic chat agent.
- **Example:** [Project README](https://github.com/MiroMindAI/MiroThinker#readme)

## 5. openagents (`OpenAgentsInc/openagents`)
- **Name:** openagents
- **GitHub ID:** `OpenAgentsInc/openagents`
- **URL:** https://github.com/OpenAgentsInc/openagents
- **Category:** `research-task` / Research and task-specific harnesses
- **Stars:** 519
- **Complexity Tier:** `complex` (rank 4) — complex (platform, decentralized — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** none
- **Description:** Platform for autonomous agents and autopilot-style workflows; decentralized/Nostr-oriented (Pylon runtime, actively shipped in 2026).
- **Example:** [Production earning proof](https://github.com/OpenAgentsInc/openagents/blob/main/docs/reports/nexus/2026-04-23-autopilot-pylon-production-earning-proof.md)
- **Catalog Deep-Dive** *(researched 2026-07-19)*:
  - *Tooling & Sandboxing* (`basic`, rank 2): Pylon's composer sessions default to a 'workspace-write' bounded mode with a Claude/Codex tool allowlist and acceptEdits approval; explicit --claude-danger/--codex-danger flags bypass the allowlist entirely (bypassPermissions, approvalPolicy: 'never') rather than the harness enforcing container/VM isolation itself. ([evidence](https://raw.githubusercontent.com/OpenAgentsInc/openagents/main/apps/pylon/README.md))
  - *Context & Memory* (`strong`, rank 3): The Agent IDE persists 'durable conversations, repository grants, and explicit work state' with findable history, exact retry reconciliation, and reload/restart recovery, so session context survives process restarts rather than living only in one run. ([evidence](https://raw.githubusercontent.com/OpenAgentsInc/openagents/main/README.md))
  - *Lifecycle Hooks* (`partial`, rank 2): Bounded sessions require acceptEdits human approval before code edits are applied, and the README lists supervision states (stop, steer, queue, question, approval, refusal), but these are inherited from the underlying Claude/Codex CLI's own permission modes rather than a documented user-definable pre/post tool-call hook API covering every call. ([evidence](https://raw.githubusercontent.com/OpenAgentsInc/openagents/main/apps/pylon/README.md))
  - *Prompt Optimization* (`unknown`, rank 0): Checked the top-level README, the effect-native docs, and the Pylon app README for system-prompt customization or automatic prompt-tuning; none is documented.
  - *Build vs Buy* (`2` — blueprint): Primary artifact is a self-hosted, Node/Bun/Effect monorepo Agent IDE plus Pylon (local account custody and execution) that runs on the operator's machine — the README states useful desktop work needs no OpenAgents account or hosted control plane, with any hosted platform layer being additive. ([evidence](https://raw.githubusercontent.com/OpenAgentsInc/openagents/main/README.md))

## 6. Jev Social (`socai-io/jev-social`)
- **Name:** Jev Social
- **GitHub ID:** `socai-io/jev-social`
- **URL:** https://github.com/socai-io/jev-social
- **Category:** `research-task` / Research and task-specific harnesses
- **Stars:** 255
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (bounded loop, read-only actions, local browser session)
- **Autonomy:** `bounded` (rank 3)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** browser, cli, typescript
- **Description:** Local-first social media research agent for Instagram, TikTok, and LinkedIn. The **harness** is a bounded decide-act-observe loop: the agent picks a typed, read-only operation from the currently valid candidates, the socai CLI runs it in the user's own Chrome session and returns evidence, and the run ends on an explicit finish or a step cap, keeping partial evidence and recoverable checkpoints when access is blocked.
- **Example:** [Example report](https://github.com/socai-io/jev-social/blob/main/docs/example-report.md)
