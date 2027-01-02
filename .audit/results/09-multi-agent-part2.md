# Batch Evaluation Results: `09-multi-agent-part2`

- **Batch ID:** `09-multi-agent-part2`
- **Category:** `multi-agent` (Multi-agent and orchestration — part 2)
- **Total Evaluated:** 14
- **Verdict Counts:** `ADOPT`: 1 | `ABSORB`: 4 | `REJECT`: 9
- **Methodology:** Two-pass filter against `.audit/repo-profile.md` (Pass 1 live `gh repo view` / `gh api repos/<id>/license` metadata, license, and archive triage across all 14 repos; Pass 2 live `gh api` source-tree and file inspection on 11 shortlisted candidates, of which 1 survived as `ADOPT`, 4 as `ABSORB`, and 6 were downgraded to `REJECT` alongside 3 Pass 1 `REJECT`s).

---

### 1. Orkas (`Orkas-AI/Orkas`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Pass 2 inspection (`package.json`, `src/core-agent/src/sandbox/command-policy.ts`) confirms an Electron desktop AI-team app (MIT) whose "sandbox" is explicitly only a shell-token command-shape admission check (not an OS sandbox) and whose multi-agent desktop orchestration adds no headless evaluation pattern over stronger survivors.

### 2. AG2 (`ag2ai/ag2`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Heavyweight Python conversational multi-agent AgentOS (live-verified `Apache-2.0`, catalog had `unknown`) focused on group-chat orchestration rather than headless `SKILL.md` evaluation, OS sandboxing, or prompt tuning.

### 3. HarnessRouter (`HarnessRouter/harnessrouter`)
- **Verdict:** `ADOPT`
- **Confidence:** `High`
- **Integration Surface:** Out-of-process self-hosted Docker service (`harnessrouter/harnessrouter`, loopback HTTP on `127.0.0.1:3000`) exposing an OpenAI Responses-compatible API implementing the open **Unified Harness Protocol (UHP `2026-10-19`)**, callable as an optional `provider=uhp` / HTTP adapter via Node's built-in `fetch` with zero core runtime dependencies added.
- **License & Stack Compatibility:** Live-verified `Apache-2.0` (matches `agent-skills-eval` `Apache-2.0`). Python/Docker server runs completely out-of-process, preserving our zero-runtime-dependency TypeScript (`Node >=20`) and pure-stdlib Python core; UHP JSON schemas (`protocol/schema/uhp-2026-10-19.schema.json`) and conformance suite (`protocol/conformance/`) are also Apache-2.0.
- **Replaces / Adds:** Closes Priority Gaps #1, #2, and #5 simultaneously when configured as an optional execution backend in `src/providers.ts` and `src/isolation.ts`: (1) gives `agent-skills-eval` plug-and-play access to 37 coding-agent harnesses (Claude Code, Codex, Gemini CLI, OpenCode, Pi, Aider, goose, etc.) behind one typed streaming/file/artifact/cancellation contract instead of hand-maintaining dozens of brittle CLI wrappers; (2) provides real per-session Linux UID isolation + classic-BPF seccomp network/syscall lockdown (`runner/no_network.py` blocking non-`AF_UNIX` sockets, `io_uring`, `ptrace`, `pidfd_getfd`, and cross-ABI syscalls) + shared read-only dependency snapshots (`runner/environments.py` `/env/<slug>`); (3) natively supports `agentskills.io` `SKILL.md` staging and progressive disclosure (`runner/project_skills.py`, `runner/realtime_skills.py`, `gateway/call_skills.py`).
- **Adoption Risk:** Heavy local footprint (~12 GB Docker image + named volume, Linux-only seccomp enforcement, root container entrypoint required to manage per-session UIDs), making it best positioned as an optional high-isolation / multi-harness matrix backend rather than the default zero-setup local runner; UHP `2026-10-19` is still marked Draft standard so our `src/providers.ts` client must pin a protocol version.

### 4. Agent Teams AI (`777genius/agent-teams-ai`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Incompatible `AGPL-3.0` license (live-verified via `gh repo view`, catalog listed `open-source`) and a bloated desktop kanban-board team-coordination UI suite unsuitable for headless Apache-2.0 skill evaluation.

### 5. zeroshot (`the-open-engine/zeroshot`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Pass 2 inspection (`crates/openengine-cluster-server/src/graph_verifier.rs`, `docs/concepts/graphs.md`, `docs/guides/review-loop.md`) confirms a Rust SDLC software-factory graph daemon (live-verified `MIT`, catalog had `unknown`) for cyclic writer/reviewer workflows on live folders without OS sandboxing, mismatched with `agent-skills-eval`'s suite evaluation and closed-loop `dev`/`holdout` tuner.

### 6. Desplega Agent Swarm (`desplega-ai/agent-swarm`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Pass 2 inspection (`src/hooks/tool-loop-detection.ts`, `src/e2b/dispatch.ts`, `src/fleet-benchmark.ts`) confirms a sprawling TypeScript company-ops suite (MIT; Slack/Jira/GitHub/GitLab/Bitbucket/AgentMail/Docker/UI) whose file-backed tool-loop detector overlaps our existing Layer A `thrashing` assertion and whose sandbox delegates to E2B.

### 7. CUGA (`cuga-project/cuga-agent`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Pass 2 inspection (`src/cuga/backend/cuga_graph/policy/tool_guard/tool_guard_runtime.py`, `src/cuga/backend/tools_env/code_sandbox/sandbox.py`) confirms a heavy LangChain/LangGraph Python enterprise automation suite (`Apache-2.0`) that delegates sandboxing to `llm_sandbox`/E2B/Docker and guard enforcement to the external `toolguard` library rather than offering a self-contained transferable mechanism.

### 8. fractal (`plasma-ai/fractal`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** (1) Normalized relational SQLite run/iteration/step/event ledger (`nodes` → `runs` → `iters` → `steps` → `events` with `cost`, `effort`, `timeout`, `session`, `exit_code`, timestamps) paired with hierarchical per-run/iter/step USD cost-cap accounting (`Cost.remaining`) and atomically swapped offline-safe LiteLLM pricing cache (`pricing.update`); (2) unified multi-CLI stream adapter & settlement contract (`Invocation`, `StreamParser`, `StreamEvent`, `Settlement`) across Claude Code, Codex, OpenCode, and Antigravity CLIs, including explicit `_ROUTING_KEYS` environment scrubbing (`ANTHROPIC_BASE_URL`/`ANTHROPIC_API_KEY`/model overrides pinned to `None` on native routes to prevent inherited env bleed); (3) file-locked per-branch git worktree provisioning with branch-length validation. (`Apache-2.0`, Python — zero-dep portable schema and design.)
- **Where to Look:**
  - `https://github.com/plasma-ai/fractal/blob/main/fractal/core/schema.sql`
  - `https://github.com/plasma-ai/fractal/blob/main/fractal/core/cost.py`
  - `https://github.com/plasma-ai/fractal/blob/main/fractal/core/pricing.py`
  - `https://github.com/plasma-ai/fractal/blob/main/fractal/core/agent.py`
  - `https://github.com/plasma-ai/fractal/blob/main/fractal/impl/claude.py`
  - `https://github.com/plasma-ai/fractal/blob/main/fractal/core/worktree.py`
- **Target Module in Our Repo:** `src/benchmark.ts` and `src/types/index.ts` (SQLite/JSONL run history ledger + USD cost accounting/pricing cache); `src/providers.ts` (multi-CLI stream adapter & settlement interface + `_ROUTING_KEYS` env hygiene); `src/tuner.ts` and `src/isolation.ts` (locked shadow git worktree isolation for safe skill mutations).

### 9. Claudexor (`razzant/claudexor`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Same-language (`TypeScript`, `MIT`) multi-harness control plane (note: outer Seatbelt confinement was retired per `docs/DELEGATED_CONFINEMENT.md`, so `ABSORB` beats `ADOPT`) with four concrete patterns: (1) **honest tri-state cost evidence** (`CostEvidence` distinguishing `knowledge: "unknown" | "estimated" | "measured"`, `billing`, `provenance[]`, and `estimatedUsd: null` so unknown cost is never misreported as `$0`); (2) **single-owner hash-bound apply gate** (`ApplyGateInput` requiring a verified decision record, SHA-256 binding between candidate patch/manifest and verified repo root, plus `pathGuard` protected-path enforcement) — directly applicable to safe `SKILL.md` tuner mutation commits; (3) **sealed cross-family review engine & finding deduplication** (`SEALED_REVIEW_OUTPUT_SCHEMA`, `parseSealedReviewEnvelopeDetailed`, `dedupeFindings`, `reviewerSpendAccumulator`) for multi-judge calibration and judge-token accounting; (4) **typed multi-CLI adapter contracts & non-generative readiness probes** (`HarnessCapabilityProfile`, `HarnessAccountDoctorReceipt` separating non-generative CLI/auth checks from billable generation probes across Claude Code, Codex, Cursor, OpenCode, and raw APIs).
- **Where to Look:**
  - `https://github.com/razzant/claudexor/blob/main/packages/budget/src/cost-evidence.ts`
  - `https://github.com/razzant/claudexor/blob/main/packages/delivery/src/gate.ts`
  - `https://github.com/razzant/claudexor/blob/main/packages/policy/src/policy.ts`
  - `https://github.com/razzant/claudexor/blob/main/packages/review/src/reviewEngine.ts`
  - `https://github.com/razzant/claudexor/blob/main/packages/review/src/findings.ts`
  - `https://github.com/razzant/claudexor/blob/main/packages/core/src/adapter.ts`
- **Target Module in Our Repo:** `src/benchmark.ts` and `src/types/index.ts` (tri-state `CostEvidence` + judge spend tracking); `src/tuner.ts` (SHA-256 bound apply gate + protected-path guard replacing live in-place `SKILL.md` mutation); `src/grader-rubric.ts` and `src/blind-compare.ts` (sealed review output schema + multi-judge finding dedupe); `src/providers.ts` (multi-CLI capability profiles & non-generative doctor probes).

### 10. Microsoft Agent Framework (`microsoft/agent-framework`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Pass 2 inspection of `python/packages/core/agent_framework/` (`MIT`) uncovered three concrete, directly portable patterns: (1) **spec-compliant 3-tier `agentskills.io` progressive disclosure** (`SkillsProvider` with `FileSkill`/`SkillResource`/`SkillScript`/`SkillScriptRunner`: tier 1 advertises name + description in system prompt, tier 2 exposes `load_skill` tool returning full `SKILL.md` body, tier 3 exposes `read_skill_resource` tool for on-demand `references/`/`scripts/`/`assets/`); (2) **token-aware atomic-group trace compaction** (`_compaction.py` annotating message groups by `kind: "system" | "user" | "assistant_text" | "tool_call"` with `GROUP_TOKEN_COUNT_KEY` and versioned `GROUP_TOKEN_COUNT_BASIS_KEY` cache invalidation so `tool_call` pairs are never split mid-stream — directly fixing our naive 16k/8k/12k char truncation); (3) **superstep checkpoint serialization & `call_next()` middleware interception** (`_workflows/_checkpoint.py` persisting full step/shared state to disk across restarts; `_middleware.py` short-circuiting blocked tool/agent invocations before execution).
- **Where to Look:**
  - `https://github.com/microsoft/agent-framework/blob/main/python/packages/core/agent_framework/_skills.py`
  - `https://github.com/microsoft/agent-framework/blob/main/python/packages/core/agent_framework/_compaction.py`
  - `https://github.com/microsoft/agent-framework/blob/main/python/packages/core/agent_framework/_middleware.py`
  - `https://github.com/microsoft/agent-framework/blob/main/python/packages/core/agent_framework/_workflows/_checkpoint.py`
- **Target Module in Our Repo:** `src/providers.ts` and `src/isolation.ts` (3-tier progressive skill loading with `load_skill`/`read_skill_resource` tools for `openai-compat` tool-calling loop + `call_next()` pre-execution policy hooks); `src/grader-rubric.ts` and `src/blind-compare.ts` (token-aware atomic-group trace compaction replacing hard char truncation); `src/evaluator.ts` (superstep checkpoint/resume preserving `trialDir`).

### 11. AgentRL (`THUDM/AgentRL`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Distributed Ray-based multitask/multiturn RL weight-training framework (MIT, Python; Async GRPO) for fine-tuning LLMs rather than evaluating or prompt-tuning `SKILL.md` skills; catalog deep-dive confirms no security sandboxing, lifecycle hooks, or prompt optimization.

### 12. GraphCode (`scgopi/GraphCode`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Pass 2 inspection (`LICENSE` is now `MIT` live vs. catalog snapshot `FSL-1.1-MIT`; `NodRuntime/PROTOCOL.md`, `GraphcodeKit/`) confirms a macOS 15+ Apple Silicon interactive live-terminal Swift GUI canvas + `launchd`/`zmx` session manager for human-steered terminal loops, unsuitable for a cross-platform headless batch eval CLI/SDK.

### 13. Hub (`icons8/hub`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Pure Python 3.12+ standard-library (`Apache-2.0`, zero runtime deps — matching our exact zero-dep ethos) dispatcher with four high-value mechanisms: (1) **loopback fake-API active sandbox/policy ban matrix** (`evals/engines_matrix.py`): points real Claude Code and Codex CLIs at a `127.0.0.1` fake API that forces forbidden tool calls and proves enforcement by asserting tool-refusal delivery plus unchanged file SHA-256, zero new git refs, and live bait process survival; (2) **crash-safe append-only JSONL event journal with field-scoped secret masking** (`core/journal.py` `{"seq","ts","src","type","entity","data"}` skipping/truncating torn power-cut final lines on read/write + `core/redact.py` masking only tool/background payloads while stripping MCP `env`/`headers` from `public_catalog` + `core/restart.py` resume recovery); (3) **headless PTY-free `claude -p` bidirectional `stream-json` host** (`hosts/streamjson.py`) reading/writing NDJSON lines and intercepting `control_request can_use_tool` as structured policy events; (4) **file-locked + `git worktree lock --reason` isolated worktrees** (`hosts/worktree.py`) preventing concurrent git lock races and external `git worktree prune`.
- **Where to Look:**
  - `https://github.com/icons8/hub/blob/main/evals/engines_matrix.py`
  - `https://github.com/icons8/hub/blob/main/core/journal.py`
  - `https://github.com/icons8/hub/blob/main/core/redact.py`
  - `https://github.com/icons8/hub/blob/main/core/restart.py`
  - `https://github.com/icons8/hub/blob/main/hosts/streamjson.py`
  - `https://github.com/icons8/hub/blob/main/hosts/worktree.py`
- **Target Module in Our Repo:** `src/grader-deterministic.ts` and `src/isolation.ts` (loopback fake-API active sandbox/escape verification + locked git worktrees); `src/providers.ts` (PTY-free native Claude Code `stream-json` adapter with `can_use_tool` interception); `src/evaluator.ts` and `src/types/index.ts` (power-cut-safe append-only JSONL event journal + field-scoped secret redaction & crash resume).

### 14. Agent Barn (`aai-labs/agent-barn`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Heavyweight Kubernetes/Helm enterprise chatops control plane (`Apache-2.0`, Python; `api/`, `helm/`, `workers/email-inbound`) wiring OpenClaw/Hermes agents to Slack/Teams/Telegram/Discord/Jira/Confluence, unrelated to lightweight local/CI skill evaluation.

---

## Batch Triage Summary Table

| Project | GitHub ID | Category | Verdict | 1-line Rationale |
|---|---|---|---|---|
| Orkas | `Orkas-AI/Orkas` | `multi-agent` | `REJECT` | Electron desktop AI-team app whose `command-policy.ts` is only a shell-token admission check, not an OS sandbox. |
| AG2 | `ag2ai/ag2` | `multi-agent` | `REJECT` | Heavyweight Python conversational multi-agent AgentOS (`Apache-2.0`) unrelated to headless `SKILL.md` evaluation or tuning. |
| HarnessRouter | `HarnessRouter/harnessrouter` | `multi-agent` | `ADOPT` | Optional out-of-process Apache-2.0 Docker/HTTP UHP gateway adding 37 harnesses, Linux seccomp no-network isolation, and `SKILL.md` staging with zero core deps. |
| Agent Teams AI | `777genius/agent-teams-ai` | `multi-agent` | `REJECT` | Incompatible `AGPL-3.0` license and bloated desktop kanban-board team-coordination UI suite. |
| zeroshot | `the-open-engine/zeroshot` | `multi-agent` | `REJECT` | Rust SDLC software-factory cyclic graph daemon (`MIT`) running on live folders without OS sandboxing; mismatched with suite evals. |
| Desplega Agent Swarm | `desplega-ai/agent-swarm` | `multi-agent` | `REJECT` | Sprawling TypeScript company-ops suite (Slack/Jira/GitHub/UI) delegating sandboxing to E2B and duplicating our `thrashing` check. |
| CUGA | `cuga-project/cuga-agent` | `multi-agent` | `REJECT` | Heavy LangChain/LangGraph enterprise suite (`Apache-2.0`) delegating sandboxing to `llm_sandbox`/E2B and guards to external `toolguard`. |
| fractal | `plasma-ai/fractal` | `multi-agent` | `ABSORB` | Absorb normalized SQLite run/step/cost ledger + LiteLLM pricing cache, multi-CLI `Settlement` adapter with `_ROUTING_KEYS` env scrubbing, and locked git worktrees. |
| Claudexor | `razzant/claudexor` | `multi-agent` | `ABSORB` | Absorb TS tri-state `CostEvidence`, SHA-256 hash-bound apply gate + `pathGuard`, sealed cross-family review dedupe, and non-generative adapter readiness probes. |
| Microsoft Agent Framework | `microsoft/agent-framework` | `multi-agent` | `ABSORB` | Absorb spec-compliant 3-tier `agentskills.io` `SkillsProvider`, token-aware atomic-group trace compaction, superstep checkpoints, and `call_next()` middleware. |
| AgentRL | `THUDM/AgentRL` | `multi-agent` | `REJECT` | Ray-based multiturn RL weight-training framework (Async GRPO) with no security sandboxing, hooks, or prompt tuning. |
| GraphCode | `scgopi/GraphCode` | `multi-agent` | `REJECT` | macOS 15+ Apple Silicon interactive Swift live-terminal GUI canvas (`MIT` live) unsuitable for cross-platform headless batch evals. |
| Hub | `icons8/hub` | `multi-agent` | `ABSORB` | Absorb pure-stdlib Apache-2.0 loopback fake-API sandbox ban matrix, torn-tail-safe JSONL event journal + redaction, PTY-free `claude -p` `stream-json`, and locked worktrees. |
| Agent Barn | `aai-labs/agent-barn` | `multi-agent` | `REJECT` | Heavyweight Kubernetes/Helm enterprise chatops control plane (Slack/Teams/Jira/Confluence) with wrong deployment model. |
