# Batch Evaluation Results: `04-coding-harness-configs`

- **Batch ID:** `04-coding-harness-configs`
- **Category:** `coding-harness-configs` — Coding harness configs and SDKs
- **Total Evaluated:** 20
- **Verdict Counts:** `ADOPT`: 1 | `ABSORB`: 11 | `REJECT`: 8
- **Baseline:** `.audit/repo-profile.md` (`@degraffenreid.io/agent-skills-eval`, Apache-2.0, zero-dep TS/Node 20+ & pure-stdlib Python 3.11+)
- **Methodology:** Two-pass filter (Pass 1 live GitHub metadata/license/archival scan on all 20 repos + Pass 2 live `gh api` repo tree and source-file inspection on every candidate before assigning `ADOPT`/`ABSORB` or downgrading to `REJECT`).

---

### 1. superpowers (`obra/superpowers`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Markdown workflow/skill pack across coding IDEs whose headless bash test scripts (`tests/claude-code/test-helpers.sh`: `claude -p` + `grep -qi`) are strictly weaker than `agent-skills-eval`'s existing 18-assertion + Layer-B rubric grader and add no novel sandboxing, execution, or prompt-tuning mechanism.

### 2. Anthropic Skills (`anthropics/skills`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Live Pass 2 inspection confirmed that while document skills (`docx/`, `pdf/`) are source-available, `skills/skill-creator/` is explicitly **Apache-2.0** (`skills/skill-creator/LICENSE.txt`) and implements three concrete mechanisms we lack: (1) streaming early-exit live trigger evaluation (`run_eval.py` stages temporary `.claude/commands/<skill>-<uuid>.md`, strips `CLAUDECODE` to permit nested `claude -p --output-format stream-json --verbose --include-partial-messages`, and terminates the subprocess on the first `content_block_start` skill-invocation event to save tokens/latency), (2) stratified `should_trigger` train/holdout splitting (`split_eval_set`) coupled with multi-iteration history-aware description rewriting (`run_loop.py`, `improve_description.py`), and (3) a zero-dependency standalone HTML benchmark/trace review viewer (`eval-viewer/viewer.html`).
- **Where to Look:** `https://github.com/anthropics/skills/blob/main/skills/skill-creator/scripts/run_eval.py`, `skills/skill-creator/scripts/run_loop.py`, `skills/skill-creator/scripts/improve_description.py`, `skills/skill-creator/eval-viewer/viewer.html`, and `skills/skill-creator/LICENSE.txt` (Apache-2.0).
- **Target Module in Our Repo:** `src/providers.ts` (native Claude Code adapter & streaming early-exit trigger detection), `src/evaluator.ts` (live trigger evaluation + parallel worker pool), `src/tuner.ts` (stratified trigger splits + history-aware description tuning), and `src/benchmark.ts` (interactive HTML trace/eval review viewer).

### 3. GStack (`garrytan/gstack`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Beyond its MIT slash-command skill pack, GStack ships a battle-tested TypeScript skill-evaluation harness with four concrete mechanisms: (1) uncached 3-panel judge calibration (`old-a`, `old-b`, `new` × 3 samples each) with strict error taxonomy (`refusal`, `truncation`, `parse`, `schema`, `transport` never counted as verdicts), flip-rate measurement, `--budget <usd>` hard spend caps, `--concurrency`, and `resume` for never-dispatched items (`scripts/judge-calibration.ts`), (2) content-addressed trial series identities (`caseSeriesIdentitiesV2` hashing owned case bytes + `HARNESS_VERSION`) and flake-ranking (`scripts/eval-flake-rank.ts`, `scripts/eval-trial-series.ts`), (3) versioned JSON eval run storage (`SCHEMA_VERSION = 2`) with predecessor auto-discovery and regression diffing (`test/helpers/eval-store.ts`, `scripts/eval-compare.ts`), and (4) priced model USD usage accounting (`test/helpers/pricing.ts`).
- **Where to Look:** `https://github.com/garrytan/gstack/blob/main/scripts/judge-calibration.ts`, `scripts/eval-flake-rank.ts`, `scripts/eval-trial-series.ts`, `scripts/eval-compare.ts`, `test/helpers/eval-store.ts`, and `test/helpers/pricing.ts` (MIT).
- **Target Module in Our Repo:** `src/grader-rubric.ts` & `src/blind-compare.ts` (3-panel judge calibration & structured error taxonomy), `src/benchmark.ts` (versioned run store, cross-iteration `diff`, flake ranking, USD pricing), and `src/evaluator.ts` (budget-capped concurrent execution & resume).

### 4. addyosmani/agent-skills (`addyosmani/agent-skills`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Zero-token, deterministic CI-safe Tier-2 catalog routing evaluation in plain Node.js: scores every positive trigger prompt against *all* sibling skill descriptions to assert top-K ranking, checks that negative prompts never rank the target skill #1, computes pairwise cosine similarity across all skill descriptions to flag overlapping/colliding skills before running expensive live LLM trigger evals, enforces a `--min-rank1 <pct>` CI regression ratchet, and statically validates `references/` links inside `SKILL.md` bundles.
- **Where to Look:** `https://github.com/addyosmani/agent-skills/blob/main/evals/README.md`, `scripts/run-evals.js`, `scripts/validate-reference-links.js`, and `scripts/validate-skills.js` (MIT).
- **Target Module in Our Repo:** `src/evaluator.ts` (deterministic sibling `extraSkills` negative-control routing competition & pairwise collision pre-check), `src/maturity.ts` (static `references/` link & bundle validation), and `src/cli.ts` (`--min-rank1` CI ratchet flag).

### 5. oh-my-openagent (`code-yeongyu/oh-my-openagent`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Live inspection of `LICENSE.md` on `dev` confirmed it uses the **Sustainable Use License 1.0** (fair-code, non-commercial/internal business only — incompatible with Apache-2.0 adoption), and as an OpenCode multi-model TUI orchestrator it offers no unique evaluation, sandboxing, or skill-tuning mechanism absent from MIT/Apache-2.0 repos in this batch.

### 6. awesome-claude-code (`hesreallyhim/awesome-claude-code`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Static curated Markdown link catalog of third-party Claude Code resources with no runnable harness, evaluation mechanism, or transferable code/architecture.

### 7. wshobson/agents (`wshobson/agents`)
- **Verdict:** `ABSORB`
- **Confidence:** `Medium`
- **Pattern / Mechanism:** Two self-contained static quality/security gates built specifically for `SKILL.md` bundles: (1) a supply-chain & malicious-skill scanner (`check_plugin_safety.py`) that fails on hidden Unicode/steganographic characters, encoded executable payloads, bundled binaries/packages, download-and-execute one-liners, covert-action instructions, and unreviewed auto-running hooks/MCP configs; and (2) a content-SHA256-keyed static-score regression snapshot (`static-score-snapshot.json`) that isolates scoring-engine drift from skill edits, paired with a Draft 2020-12 scorecard schema (`result.schema.json`) tracking `cost_usd`, `case_visibility`, and structured harness errors.
- **Where to Look:** `https://github.com/wshobson/agents/blob/main/tools/check_plugin_safety.py`, `evals/README.md`, `evals/static-score-snapshot.json`, and `scorecards/result.schema.json` (MIT).
- **Target Module in Our Repo:** `src/maturity.ts` (static security/supply-chain gate for `L0`–`L5` certification), `src/grader-deterministic.ts` (malicious-skill/hidden-char checks), and `src/types/index.ts` (cost/visibility scorecard fields).

### 8. planning-with-files (`OthmanAdi/planning-with-files`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Markdown workflow skill (`task_plan.md`/`findings.md`/`progress.md`) and niche Linux/OpenSSL plan-attestation profile (`secure-planning/`) targeting long-session coding continuity rather than skill evaluation, execution sandboxing, or prompt optimization.

### 9. SWE-agent (`SWE-agent/SWE-agent`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three mature harness patterns from the SWE-bench reference stack: (1) pluggable `SWE-ReX` containerized runtime abstraction (`AbstractDeployment` / `DockerDeploymentConfig` in `swe_env.py`) decoupling shell/file execution from host vs Docker/remote sandboxes, (2) composable `AbstractHistoryProcessor` pipeline (`history_processors.py`) that compacts older tool observations structurally rather than crude fixed-length character truncation, and (3) bounded multi-worker parallel batch evaluation with deterministic slice/shuffle seeds, skip-completed crash resume (`run_batch.py`, `remove_unfinished.py`), and trajectory replay (`run_replay.py`).
- **Where to Look:** `https://github.com/SWE-agent/SWE-agent/blob/main/sweagent/environment/swe_env.py`, `sweagent/agent/history_processors.py`, `sweagent/run/run_batch.py`, and `sweagent/run/run_replay.py` (MIT).
- **Target Module in Our Repo:** `src/isolation.ts` (pluggable container/sandbox deployment interface), `src/evaluator.ts` (bounded concurrency pool + skip-finished checkpoint resume), and `src/grader-rubric.ts` & `src/providers.ts` (structured observation/history compaction).

### 10. get-shit-done (`open-gsd/gsd-core`)
- **Verdict:** `ABSORB`
- **Confidence:** `Medium`
- **Pattern / Mechanism:** Pure Node.js defensive tool-call and ingestion-boundary guards: (1) `gsd-secret-read-guard.js` inspects `Read`, `Grep`, and `Bash` tool invocations — parsing compound shell forms including `$(...)`, backticks, `<(...)`, `bash -c`, `eval`, and `git show <ref>:<path>` — to block secret-file exfiltration (`.env*`, `.secrets`) before output leaks occur; (2) `gsd-read-injection-scanner.js` runs regex/heuristic prompt-injection detection on tool-returned file/web outputs at ingestion time; and (3) capability installation pins fetched artifacts by SHA-512 integrity hash with consent records (`docs/CONFIGURATION.md`).
- **Where to Look:** `https://github.com/open-gsd/gsd-core/blob/next/hooks/gsd-secret-read-guard.js`, `hooks/gsd-read-injection-scanner.js`, `hooks/gsd-context-monitor.js`, and `docs/CONFIGURATION.md` (MIT).
- **Target Module in Our Repo:** `src/grader-deterministic.ts` (command-arg secret-access & ingestion prompt-injection assertions), `src/isolation.ts` (pre-execution secret-file guard rules), and `src/maturity.ts` (artifact integrity pinning).

### 11. Claude Agent SDK (`anthropics/claude-agent-sdk-python`)
- **Verdict:** `ADOPT`
- **Confidence:** `Medium`
- **Integration Surface:** Optional external out-of-process CLI/Python provider adapter (invoked via `provider=command` from the TS CLI or as an optional peer runner for the Python `scripts/` mirror, keeping both zero-dep cores completely untouched).
- **License & Stack Compatibility:** Live-verified **MIT License** on `anthropics/claude-agent-sdk-python` (`LICENSE`), compatible with Apache-2.0 as an optional external adapter; Python 3.10+ (matches `scripts/` Python 3.11+ mirror; zero runtime deps added to TS `src/` or Python `scripts/` core). Note: the sibling TypeScript repo (`anthropics/claude-agent-sdk-typescript`) is **proprietary Anthropic Commercial Terms** and MUST NOT be adopted into the Apache-2.0 TS package.
- **Replaces / Adds:** Adds an optional native Claude Code execution adapter (`src/providers.ts` via external command bridge or optional Python runner) with opt-in kernel-enforced `SandboxSettings` (Seatbelt on macOS, Bubblewrap on Linux/WSL2 in `src/claude_agent_sdk/types.py`), native `SKILL.md` progressive loading (`setting_sources`), `PreToolUse`/`PostToolUse` hook interception, MCP server attachment, structured `output_format` enforcement, and `total_cost_usd` telemetry — closing Priority Gaps #1, #2, and #5 for Claude Code targets.
- **Adoption Risk:** Cross-language boundary for TS users (requires Python + external subprocess), auto-bundled Claude Code CLI binary (`_bundled/`) is governed by Anthropic's Commercial Terms of Service and requires Anthropic credentials/billing, and tight coupling to Claude-specific CLI versions can break on upstream releases.

### 12. agents-cli (`google/agents-cli`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Live Pass 2 inspection of `src/google/agents/cli/eval/cmd_optimize.py` and `cmd_analyze.py` confirmed it is an Apache-2.0 Python CLI wrapper tightly coupled to Google ADK (`_execute_optimization_run` delegates to the ADK engine) and GCP `agentplatform`, providing no standalone framework-agnostic optimization or evaluation engine transferable to zero-dep `SKILL.md` evals.

### 13. Ouroboros (Q00) (`Q00/ouroboros`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Four clean architectural patterns verified directly in `src/ouroboros/`: (1) zero-upward-dependency `SandboxClass` enum (`READ_ONLY`, `WORKSPACE_WRITE`, `UNRESTRICTED` in `sandbox.py`) translated via flat per-provider permission tables (`claude_permissions.py`, `codex_permissions.py`, `copilot_permissions.py`) with mandatory warnings on `UNRESTRICTED`; (2) three-stage evaluation pipeline (`evaluation/pipeline.py`, `trigger.py`) enforcing strict **mechanical-only approval authority** (Stage 1 deterministic checks are the sole grant of approval; Stage 2 semantic LLM judge and Stage 3 selectively-triggered multi-model consensus can only withhold approval) plus keeping verify commands hidden from the worker to prevent reward hacking; (3) durable SQLite event-sourced evolutionary lineage (`evolution/loop.py`, `persistence/event_store.py`) with convergence, regression, and rewind tracking; and (4) detached async MCP job orchestration (`mcp/job_manager.py`, `mcp/detached_worker.py`).
- **Where to Look:** `https://github.com/Q00/ouroboros/blob/main/src/ouroboros/sandbox.py`, `src/ouroboros/evaluation/pipeline.py`, `src/ouroboros/evaluation/trigger.py`, `src/ouroboros/evolution/loop.py`, `src/ouroboros/persistence/event_store.py`, and `src/ouroboros/mcp/job_manager.py` (MIT).
- **Target Module in Our Repo:** `src/isolation.ts` (`SandboxClass` adapter translation boundary), `src/grader-rubric.ts` (mechanical-authority gate & selective multi-model consensus), `src/tuner.ts` & `src/benchmark.ts` (event-sourced lineage, convergence/rewind, SQLite/JSONL run store), and new `src/mcp.ts` (detached MCP eval job manager).

### 14. skillhub (`iflytek/skillhub`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Apache-2.0 enterprise Java/Spring Boot + PostgreSQL + Redis skill package registry focused on RBAC, namespaces, and artifact hosting with zero skill execution, evaluation, or prompt-tuning capabilities.

### 15. Meta-Harness (`stanford-iris-lab/meta-harness`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Zero-dependency stdlib **trace-accessible filesystem evolution loop** (`template/meta_harness.py`): replaces greedy in-place 1-edit hill-climbing with an isolated shadow workspace (`candidates/` versioned modules, `iterations/iter_NNN/` storing full prompts, proposer logs, `eval_result.json`, and full `traces.jsonl`, `frontier_val.json` ranked candidate frontier, `evolution_summary.jsonl` per-iteration deltas, and `pending_eval.json` crash-recovery sentinel) where the proposer inspects full historical traces and rejected candidates before proposing edits; paired with `template/proposer.py`, a zero-dep pluggable CLI proposer protocol (`claude`, `codex`, `command`, `mock`) featuring streaming I/O logging and full child process-group timeout cleanup.
- **Where to Look:** `https://github.com/stanford-iris-lab/meta-harness/blob/main/template/meta_harness.py` and `template/proposer.py` (MIT).
- **Target Module in Our Repo:** `src/tuner.ts` (shadow candidate versioning, rejected-mutation & full-trace memory, frontier tracking, crash-safe `pending_eval.json`) and `src/providers.ts` (async subprocess runner with process-group timeout cleanup replacing blocking `spawnSync`).

### 16. AI-Driven Dev (`ai-driven-dev/framework`)
- **Verdict:** `ABSORB`
- **Confidence:** `Medium`
- **Pattern / Mechanism:** Pure in-memory TypeScript **Canon → Target-Harness Translation Engine** (`cli/src/contexts/translate/`): parses one canonical `SKILL.md` + hooks + MCP bundle (`domain/canon-format.ts`) and rewrites paths, frontmatter, plugin-root tokens, and hook/MCP files purely in memory into deterministic `{path, content}` outputs (`domain/engine.ts`) for 9 coding harnesses (Claude Code, Codex, Cursor, Copilot, OpenCode, Kilo Code, Antigravity CLI, Kiro, Kimi Code CLI) before delegating I/O to an isolated `DiskSink` (`application/sinks/`).
- **Where to Look:** `https://github.com/ai-driven-dev/framework/blob/main/cli/src/contexts/translate/glossary.md`, `cli/src/contexts/translate/domain/engine.ts`, `cli/src/contexts/translate/domain/canon-format.ts`, and `cli/src/contexts/translate/application/sinks/` (MIT).
- **Target Module in Our Repo:** `src/isolation.ts` (clean pure-function multi-harness skill staging beyond hardcoded `.agents`/`.codex`/`.claude` layouts, enabling OpenCode/Gemini CLI/Cursor/Copilot staging).

### 17. RepoMaster (`QuantaAlpha/RepoMaster`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Live GitHub verification found no `LICENSE` file in the repository (`licenseInfo=null`, unlinked README badge only — legally unlicensed), stale since Nov 2025, and its academic repo-exploration call-graph orchestrator offers no transferable mechanism not already covered more cleanly by MIT-licensed `SWE-agent` and `AutoHarness`.

### 18. AutoHarness (`aiming-lab/AutoHarness`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Four clean MIT mechanisms directly targeting our telemetry, cost, and safety gaps: (1) zero-overhead optional **OpenTelemetry GenAI semantic-convention tracer** (`observability/tracing.py`) that degrades to pure no-ops when OTEL is not installed (preserving our zero-dep invariant), (2) per-turn cache-aware USD token pricing & cumulative `SessionCost` accounting (`session/cost.py`, `observability/cost_attribution.py`), (3) layered three-stage input/execution/output validation rails (`validation/rails.py`) for prompt-injection and PII redaction, and (4) token-budget `microcompact`/`autocompact` context trimmers (`context/microcompact.py`, `context/token_budget.py`).
- **Where to Look:** `https://github.com/aiming-lab/AutoHarness/blob/main/autoharness/observability/tracing.py`, `autoharness/session/cost.py`, `autoharness/validation/rails.py`, and `autoharness/context/microcompact.py` (MIT).
- **Target Module in Our Repo:** `src/benchmark.ts` & `src/types/index.ts` (zero-overhead optional OTEL `gen_ai.*` span emission & cache-aware USD cost accounting), `src/grader-deterministic.ts` (layered secret/PII/injection rails), and `src/grader-rubric.ts` (token-budget trace compaction).

### 19. LoopTroop (`looptroop-ai/LoopTroop`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Local Vite/Express web GUI ticket-kanban orchestrator tightly coupled to OpenCode in `dangerously-skip-permissions` mode; its carried-forward retry notes (`shared/beadNotes.ts`) are superseded by cleaner zero-dep evolution/trace loops in `stanford-iris-lab/meta-harness` and `Q00/ouroboros`.

### 20. pmstack (`RyanAlberts/pmstack`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Live Pass 2 inspection revealed that v2.1.0 evolved well beyond its earlier PM markdown bundle into a **zero-dependency Node 20+ ESM Eval Studio** (`bin/pmstack.mjs` + `docs/studio/lib/` running identically in CLI and browser): (1) `metrics.mjs` implements Rogan-Gladen / `judgy`-style TPR/TNR bias-corrected true failure rate estimation with 95% bootstrap CIs (resampling both calibration labels and small unlabeled verdict sets) plus deterministic `cyrb53` trace hashing, (2) `judge.mjs` & `labels.mjs` enforce critique-first binary judging with strict `examples` vs `validation` split isolation (preventing few-shot leakage into judge calibration), and (3) `funnel-svg.mjs` + `docs/studio/index.html` render a zero-dependency interactive HTML/SVG trace-review & stage-funnel viewer.
- **Where to Look:** `https://github.com/RyanAlberts/pmstack/blob/main/bin/pmstack.mjs`, `docs/studio/lib/metrics.mjs`, `docs/studio/lib/judge.mjs`, `docs/studio/lib/labels.mjs`, and `docs/studio/lib/funnel-svg.mjs` (MIT, Node 20+, zero deps).
- **Target Module in Our Repo:** `src/grader-rubric.ts` & `src/blind-compare.ts` (critique-first binary judge & train/validation calibration split isolation) and `src/benchmark.ts` (Rogan-Gladen TPR/TNR bias-corrected CI math & zero-dep interactive HTML trace/funnel viewer).

---

## Batch Triage Summary Table

| Project | GitHub ID | Category | Verdict | 1-line Rationale |
|---|---|---|---|---|
| superpowers | `obra/superpowers` | `coding-harness-configs` | `REJECT` | Markdown skill pack whose bash `claude -p` + `grep` smoke tests are strictly weaker than our existing grading engine. |
| Anthropic Skills | `anthropics/skills` | `coding-harness-configs` | `ABSORB` | Apache-2.0 `skills/skill-creator/` offers streaming early-exit trigger evals, stratified holdout description tuning, and a zero-dep HTML review viewer. |
| GStack | `garrytan/gstack` | `coding-harness-configs` | `ABSORB` | MIT TypeScript 3-panel judge calibration, error taxonomy, content-addressed flake ranking, versioned eval store/diff, and USD pricing. |
| addyosmani/agent-skills | `addyosmani/agent-skills` | `coding-harness-configs` | `ABSORB` | Zero-token Node.js Tier-2 catalog top-K trigger ranking, pairwise description cosine collision check, `--min-rank1` ratchet, and reference-link validator. |
| oh-my-openagent | `code-yeongyu/oh-my-openagent` | `coding-harness-configs` | `REJECT` | Sustainable Use License 1.0 (non-commercial fair-code, incompatible with Apache-2.0) and sprawling OpenCode TUI wrapper with no unique eval pattern. |
| awesome-claude-code | `hesreallyhim/awesome-claude-code` | `coding-harness-configs` | `REJECT` | Static curated Markdown link catalog with no runnable harness, evaluation mechanism, or transferable architecture. |
| wshobson/agents | `wshobson/agents` | `coding-harness-configs` | `ABSORB` | MIT `SKILL.md` static supply-chain/malicious-pattern scanner (`check_plugin_safety.py`), SHA256-keyed static score snapshot, and Draft 2020-12 scorecard schema. |
| planning-with-files | `OthmanAdi/planning-with-files` | `coding-harness-configs` | `REJECT` | Markdown session-planning skill and Linux/OpenSSL plan-attestation profile focused on coding-session continuity rather than skill evals or tuning. |
| SWE-agent | `SWE-agent/SWE-agent` | `coding-harness-configs` | `ABSORB` | Pluggable `SWE-ReX` containerized sandbox deployment, composable `AbstractHistoryProcessor` observation compaction, and parallel resumable batch runner. |
| get-shit-done | `open-gsd/gsd-core` | `coding-harness-configs` | `ABSORB` | Pure Node.js shell-expansion secret-file access guard, ingestion prompt-injection scanner, and SHA-512 capability integrity pinning. |
| Claude Agent SDK | `anthropics/claude-agent-sdk-python` | `coding-harness-configs` | `ADOPT` | MIT optional out-of-process Python/CLI adapter adding native Claude Code execution, Seatbelt/Bubblewrap sandboxing, hooks, MCP, and USD cost telemetry (TS SDK is proprietary). |
| agents-cli | `google/agents-cli` | `coding-harness-configs` | `REJECT` | Pass 2 showed `eval optimize` and `eval analyze` are thin Python wrappers around Google ADK and GCP `agentplatform`, not standalone transferable engines. |
| Ouroboros (Q00) | `Q00/ouroboros` | `coding-harness-configs` | `ABSORB` | Zero-upward-dep `SandboxClass` adapter boundary, mechanical-only approval 3-stage eval pipeline, SQLite event-sourced evolution lineage, and detached MCP jobs. |
| skillhub | `iflytek/skillhub` | `coding-harness-configs` | `REJECT` | Enterprise Java/Spring Boot + Postgres + Redis artifact registry with no skill execution, evaluation, or tuning runtime. |
| Meta-Harness | `stanford-iris-lab/meta-harness` | `coding-harness-configs` | `ABSORB` | Zero-dep trace-accessible filesystem evolution loop (`candidates/`, `traces.jsonl`, `frontier_val.json`, `pending_eval.json`) and process-group-safe CLI proposer protocol. |
| AI-Driven Dev | `ai-driven-dev/framework` | `coding-harness-configs` | `ABSORB` | Pure in-memory TypeScript canonical-skill-to-target-harness translation engine (`domain/engine.ts`) + isolated disk sinks for 9 coding tools. |
| RepoMaster | `QuantaAlpha/RepoMaster` | `coding-harness-configs` | `REJECT` | Unlicensed repository (no `LICENSE` file; unlinked badge only), stale since Nov 2025, academic repo-exploration orchestrator superseded by MIT alternatives. |
| AutoHarness | `aiming-lab/AutoHarness` | `coding-harness-configs` | `ABSORB` | Zero-overhead optional OTEL GenAI tracer, cache-aware USD `SessionCost` accounting, 3-stage validation rails, and token-budget microcompaction. |
| LoopTroop | `looptroop-ai/LoopTroop` | `coding-harness-configs` | `REJECT` | Local Vite/Express GUI ticket-kanban orchestrator coupled to OpenCode (`dangerously-skip-permissions`) with no unique eval or sandboxing pattern. |
| pmstack | `RyanAlberts/pmstack` | `coding-harness-configs` | `ABSORB` | Zero-dep Node 20+ ESM Eval Studio (`docs/studio/lib/`): Rogan-Gladen TPR/TNR bias-corrected 95% CI, critique-first split-isolated binary judges, and static HTML/SVG trace funnel viewer. |
