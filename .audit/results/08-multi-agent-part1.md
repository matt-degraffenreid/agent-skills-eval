# Batch Evaluation Results: `08-multi-agent-part1`

- **Batch ID:** `08-multi-agent-part1`
- **Category:** `multi-agent` (Multi-agent and orchestration — part 1)
- **Total Evaluated:** 15
- **Verdict Counts:** `ADOPT`: 0 | `ABSORB`: 5 | `REJECT`: 10
- **Methodology:** Two-pass filter against `.audit/repo-profile.md` (Pass 1 live `gh repo view` metadata/license/archive triage across all 15 repos; Pass 2 live `gh api` source & documentation inspection on all 8 shortlisted candidates, of which 5 survived as `ABSORB` and 3 were downgraded to `REJECT`).

---

### 1. MetaGPT (`FoundationAgents/MetaGPT`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Heavyweight, stalled Python role-playing SOP framework (MIT, last pushed `2026-01-21`) with unsandboxed host `exec()`/`subprocess.run()` execution, no tool interception hooks, and no concrete mechanism closing `agent-skills-eval` gaps.

### 2. crewAI (`crewAIInc/crewAI`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Heavyweight Python role-playing Crews/Flows framework (MIT) whose task output guardrails duplicate our existing Layer A/B graders and whose built-in Docker sandbox was removed in favor of hosted E2B/Modal.

### 3. autogen (`microsoft/autogen`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Archived (`2026-11-22`) maintenance-mode Python group-chat framework (GitHub repo `LICENSE` is `CC-BY-4.0` alongside `LICENSE-CODE`) superseded by Microsoft Agent Framework, with Docker execution and tool-interception patterns better realized in active harnesses (`openai-agents-python`, `omnigent`).

### 4. OpenManus (`FoundationAgents/OpenManus`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** General-purpose Python Manus clone (MIT) with opt-in disabled-by-default Docker execution, no crash recovery/checkpointing, no tool hooks, and no transferable evaluation or skill-tuning patterns.

### 5. herdr (`herdrdev/herdr`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Pass 2 inspection (`src/detect/mod.rs`, `src/detect/manifests/*.toml`, `src/worktree.rs`) confirms it is an interactive Rust/Ghostty tmux-style terminal multiplexer relying on live TUI scrollback pattern scraping (`visible_idle`/`visible_blocker`), which does not fit a headless batch CLI evaluation harness.

### 6. ChatDev (`OpenBMB/ChatDev`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Python software-company chat-chain simulation and YAML workflow web suite (Apache-2.0) with host-level tool execution (no per-tool container isolation), no crash recovery, and no automated prompt optimization.

### 7. openai-agents-python (`openai/openai-agents-python`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** (1) Three-tier progressive skill disclosure (`render_catalog` supporting compact name-only vs. full description listings paired with `list_skills`/`read_skill`), per-run scoped skill selection binding (`SkillSelections`), and sandbox skill-path conventions resolving `SKILL.md` relative `scripts/`/`references/`/`assets/` against a read-only skill root while isolating task outputs to the run working directory; (2) mount-authority redaction separating access-granting config fields (client IDs, credential paths) from raw secrets during error/trace serialization; (3) normalized error-fact retry contract (`ModelRetryNormalizedError` capturing `status_code`, `retry_after`, `is_timeout`, `is_abort` + `ModelRetryBackoffSettings` with jittered exponential backoff). (MIT-licensed Python SDK; patterns port cleanly without adding runtime deps.)
- **Where to Look:**
  - `src/agents/skills/_instructions.py` and `src/agents/skills/_selection.py` (`https://github.com/openai/openai-agents-python/blob/main/src/agents/skills/_instructions.py`)
  - `src/agents/sandbox/capabilities/skills.py` and `src/agents/sandbox/_mount_security.py` (`https://github.com/openai/openai-agents-python/blob/main/src/agents/sandbox/capabilities/skills.py`)
  - `src/agents/retry.py` (`https://github.com/openai/openai-agents-python/blob/main/src/agents/retry.py`)
- **Target Module in Our Repo:** `src/providers.ts` (progressive skill loading, multi-turn `read_skill`/`list_skills` tool loop, normalized 429/5xx retry backoff), `src/isolation.ts` (read-only skill root vs. writable trial workdir separation & mount/env authority redaction), and `src/evaluator.ts` (per-trial isolated skill selection state).

### 8. cmux (`manaflow-ai/cmux`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** macOS-only Swift Ghostty terminal GUI licensed under `GPL-3.0-or-later` (with `BUSL-1.1` on `web/` and `workers/ci-artifacts/`) for human interactive multitasking; license-incompatible and irrelevant to a headless Linux/Node evaluation harness.

### 9. RocketRide (`rocketride-org/rocketride-server`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Pass 2 inspection (`README.md`) confirms it is a heavyweight C++/Python/Java-Tika enterprise RAG/OCR pipeline server with a visual drag-and-drop canvas (`Rocket Builder`) that explicitly lacks crash resume and request retries ("one request, one answer, no retries").

### 10. omnigent (`omnigent-ai/omnigent`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** (1) Cross-platform OS sandbox parity sharing one declarative `SandboxPolicy` across Linux Bubblewrap (`bwrap` read-only `/usr`/`/bin` + minimal `/etc` allowlist, never mounting `$HOME`, tmpfs-masking cwd dotfiles, seccomp `PR_SET_NO_NEW_PRIVS` with `clone3 -> ENOSYS` glibc fallback and `AF_UNIX`/`AF_INET`/`AF_INET6` socket allowlist) and macOS Seatbelt (`sandbox-exec -f` via mode-0600 parent-owned tempfile to hide SBPL from `ps aux`, stripping `mach-priv-host-port`/`iokit-open` and narrowing `/dev` writes); (2) parent-owned Unix-socket TCP/HTTP egress broker (`EgressProxy` + `tcp_egress.py`) enforcing default-deny network egress and keeping host credentials out of the sandboxed child; (3) executable harness capability conformance suite probing CLI adapters (`claude_native`, `codex_native`, `opencode_native`, `acp_executor`) to flag `DRIFT` between declared and live behavior, plus Codex stderr TLS-failure pairing to fail fast instead of hanging on retry loops. (Apache-2.0.)
- **Where to Look:**
  - `omnigent/inner/bwrap_sandbox.py` and `omnigent/inner/seatbelt_sandbox.py` (`https://github.com/omnigent-ai/omnigent/blob/main/omnigent/inner/bwrap_sandbox.py`)
  - `omnigent/inner/tcp_egress.py` and `omnigent/inner/tcp_egress_policy.py` (`https://github.com/omnigent-ai/omnigent/blob/main/omnigent/inner/tcp_egress.py`)
  - `docs/harness-bench-design.md` and `omnigent/harnesses/codex_egress.py` (`https://github.com/omnigent-ai/omnigent/blob/main/docs/harness-bench-design.md`)
- **Target Module in Our Repo:** `src/isolation.ts` (real Linux `bwrap` / macOS `sandbox-exec` backends, dotfile masking, and parent-side egress/credential proxy), `src/providers.ts` (multi-CLI adapter conformance probes & Codex stderr fast-fail detection), and `src/grader-deterministic.ts` (active sandbox containment verification).

### 11. hive (`aden-hive/hive`)
- **Verdict:** `ABSORB`
- **Confidence:** `Medium`
- **Pattern / Mechanism:** Pass 2 inspection found that Hive deprecated its older graph-rewriting evolution loop (`docs/key_concepts/improvement.md`), but its current Apache-2.0 codebase provides two directly transferable patterns: (1) SQLite tracker-driven "resume by construction" where every worker receives an immutable per-run database binding and upserts one row per completed unit of work with retry/backoff/dead-letter status, so re-running a suite queries incomplete rows without a separate checkpoint state machine; (2) explicit skill trust-gating separating trusted framework/user skills from untrusted project-repo `SKILL.md` files (`trusted_repos.json` + `HIVE_TRUST_PROJECT_SKILLS` CI override) alongside tool-prefix pre-activation distinguishing foundational skills from on-demand catalog skills.
- **Where to Look:**
  - `docs/key_concepts/coordination.md` and `docs/key_concepts/improvement.md` (`https://github.com/aden-hive/hive/blob/main/docs/key_concepts/coordination.md`)
  - `core/framework/skills/trust.py` and `core/framework/skills/tool_gating.py` (`https://github.com/aden-hive/hive/blob/main/core/framework/skills/trust.py`)
  - `core/framework/orchestrator/checkpoint_config.py` (`https://github.com/aden-hive/hive/blob/main/core/framework/orchestrator/checkpoint_config.py`)
- **Target Module in Our Repo:** `src/evaluator.ts` (row-level SQLite/JSONL resume-by-construction across `cases×trials×arms` without wiping `trialDir`), `src/isolation.ts` / `src/maturity.ts` (untrusted project-skill trust boundary), and `src/providers.ts` (distinguishing pre-activated vs. on-demand skills).

### 12. PraisonAI (`MervinPraison/PraisonAI`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Pass 2 inspection (`ARCHITECTURE.md`) confirms a sprawling 9-package Python monorepo covering chat-app bots (Slack/Telegram/Discord/WhatsApp), browser automation, and fine-tuning, whose generic `BEFORE_TOOL` hooks and opt-in `--sandbox` flag add nothing beyond stronger patterns in `omnigent` and `open-multi-agent`.

### 13. Open Multi-Agent (`open-multi-agent/open-multi-agent`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Same TypeScript 5.9 + Vitest stack (MIT), though unsuitable for `ADOPT` because `@open-multi-agent/core` requires Node `>=22`, carries a hard `openai` runtime dependency, and explicitly leaves `bash` unsandboxed (`docs/sandbox-and-shell.md`). Four zero-dep Node-native subsystems are directly portable: (1) append-only `JsonlRunJournal` with recursive key-sorted SHA-256 `canonicalContentHash` and offline `verifyRun()` returning 3-way verdicts (`ok` | `inconclusive` | `failure`) to audit replay lineage and provenance; (2) error-aware jittered exponential backoff (`executeWithRetry`) with injectable RNG, `AbortSignal` support, and fail-fast skipping of non-retryable 4xx (except 408/409/429); (3) hierarchical fail-closed `EgressPolicy` (`offline` loopback-only vs. intersected `allowlist` origins) injecting a guarded `fetch` with `redirect: 'error'`; (4) CI `GatePolicy` separating `scorer_health` / `target_health` error rates from score regressions, plus `CONTENT_ATTRIBUTE`/`SECRET_ATTRIBUTE` redaction regexes in the OTel `gen_ai.*` span mapper.
- **Where to Look:**
  - `packages/core/src/journal/hash.ts`, `packages/core/src/journal/verify.ts`, and `docs/run-journal.md` (`https://github.com/open-multi-agent/open-multi-agent/blob/main/packages/core/src/journal/verify.ts`)
  - `packages/core/src/orchestrator/retry.ts` and `docs/egress-policy.md` (`https://github.com/open-multi-agent/open-multi-agent/blob/main/packages/core/src/orchestrator/retry.ts`)
  - `packages/core/src/eval/gate.ts` and `packages/otel/src/mapping.ts` (`https://github.com/open-multi-agent/open-multi-agent/blob/main/packages/otel/src/mapping.ts`)
- **Target Module in Our Repo:** `src/providers.ts` (error-aware jittered retry, guarded `EgressPolicy` fetch, VCR/journal capture), `src/evaluator.ts` (verifiable JSONL run journal & lineage verification), and `src/benchmark.ts` / `src/types/index.ts` (health-separated CI regression gates & secret-scrubbing OTel `gen_ai.*` span mapping).

### 14. Raven (`EverMind-AI/Raven`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Too sprawling/pre-alpha a Python/EverOS host-agent suite to adopt, but its Apache-2.0 `evolver/` and `benchmarks/skill_evals/` modules directly solve our prompt-tuner and eval-rigor gaps: (1) sealed-but-logged test split during prompt/harness evolution — a deterministic script scores the held-out split every round while withholding test metrics and trajectories from the tuner LLM, unsealing once at the end to compute `retention_rate = test_lift / train_lift` and detect overfitting knees; (2) multi-stage tuning funnel (`failure_map.json` `WHY` taxonomy -> cheap `K=1` anchor screen -> full `K=3` confirmation -> paired 2σ significance gate) with trial-level idempotency; (3) Gate-0 infra-failure handling ladder (environment health precheck + cap-2 reruns + hard fixed-denominator rule forbidding dropping persistent infra failures from `pass@1`); (4) Gate-b post-run activation audit merging `activation_ledger.jsonl` and `skill_injections.jsonl` to prove a mutated skill actually fired before crediting score lift; (5) skill retrieval regression metrics (`top1_keyword_rate`, `topk_keyword_rate`, `top1_category_rate`, `mrr`) over `queries.jsonl`.
- **Where to Look:**
  - `docs/specs/self-evolution-loop-sop.md` and `evolver/README.md` (`https://github.com/EverMind-AI/Raven/blob/main/docs/specs/self-evolution-loop-sop.md`)
  - `evolver/activation/audit.py` and `evolver/orchestrator/` (`https://github.com/EverMind-AI/Raven/blob/main/evolver/activation/audit.py`)
  - `benchmarks/skill_evals/run_eval.py` (`https://github.com/EverMind-AI/Raven/blob/main/benchmarks/skill_evals/run_eval.py`)
- **Target Module in Our Repo:** `src/tuner.ts` (sealed holdout retention tracking, `WHY` failure taxonomy, K=1 screen -> K=3 confirm funnel, activation-beacon gate), `src/evaluator.ts` (Gate-0 infra precheck/rerun ladder, fixed denominator, trial-level idempotency), and `src/benchmark.ts` / `src/grader-deterministic.ts` (skill retrieval top-k/MRR routing metrics).

### 15. Switch (`sandbox-quantum/switch`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Restricted `Apache-2.0 + Commons Clause v1.0` license (verified in `LICENSE`) and Slack/Teams/Discord/Telegram chat-room teammate bridge UX unrelated to headless skill evaluation.

---

## Batch Triage Summary Table

| Project | GitHub ID | Category | Verdict | 1-line Rationale |
|---|---|---|---|---|
| MetaGPT | `FoundationAgents/MetaGPT` | `multi-agent` | `REJECT` | Heavyweight, stalled Python role-play SOP framework with unsandboxed host execution and no transferable eval pattern. |
| crewAI | `crewAIInc/crewAI` | `multi-agent` | `REJECT` | Heavyweight Python Crews/Flows suite duplicating our Layer A/B guardrails after removing local Docker sandboxing. |
| autogen | `microsoft/autogen` | `multi-agent` | `REJECT` | Archived (`2026-11-22`) maintenance-mode Python framework (`CC-BY-4.0` repo license) superseded by active harnesses. |
| OpenManus | `FoundationAgents/OpenManus` | `multi-agent` | `REJECT` | General-purpose Python Manus clone with no crash recovery, tool hooks, or novel eval/sandboxing patterns. |
| herdr | `herdrdev/herdr` | `multi-agent` | `REJECT` | Interactive Rust/Ghostty tmux-style terminal multiplexer using TUI scrollback scraping; wrong model for headless batch evals. |
| ChatDev | `OpenBMB/ChatDev` | `multi-agent` | `REJECT` | Python software-company chat-chain simulation and YAML workflow suite with unsandboxed tool execution and no recovery. |
| openai-agents-python | `openai/openai-agents-python` | `multi-agent` | `ABSORB` | Absorb 3-tier progressive skill catalog/selection binding, sandbox skill-root isolation, mount-authority redaction, and normalized retry backoff. |
| cmux | `manaflow-ai/cmux` | `multi-agent` | `REJECT` | macOS-only Swift Ghostty terminal GUI under `GPL-3.0-or-later` / `BUSL-1.1` for interactive multitasking. |
| RocketRide | `rocketride-org/rocketride-server` | `multi-agent` | `REJECT` | Heavyweight C++/Python/Java-Tika enterprise RAG pipeline server and visual canvas lacking crash recovery or retries. |
| omnigent | `omnigent-ai/omnigent` | `multi-agent` | `ABSORB` | Absorb Linux `bwrap` + seccomp / macOS `sandbox-exec` parity, parent-side TCP/HTTP egress broker, and executable CLI adapter conformance bench. |
| hive | `aden-hive/hive` | `multi-agent` | `ABSORB` | Absorb SQLite tracker-driven resume-by-construction ledger, project-level skill trust gating (`trusted_repos.json`), and tool-prefix pre-activation. |
| PraisonAI | `MervinPraison/PraisonAI` | `multi-agent` | `REJECT` | Sprawling 9-package Python chat-bot/multi-agent suite adding no concrete mechanism over stronger `omnigent` and `open-multi-agent` patterns. |
| Open Multi-Agent | `open-multi-agent/open-multi-agent` | `multi-agent` | `ABSORB` | Absorb zero-dep TS verifiable JSONL run journal (`canonicalContentHash`/`verifyRun`), jittered retry, fail-closed `EgressPolicy`, CI gate health checks, and OTel secret scrubbing. |
| Raven | `EverMind-AI/Raven` | `multi-agent` | `ABSORB` | Absorb sealed-test tuning loop (`retention_rate`), K=1→K=3 funnel, fixed-denominator Gate-0 infra reruns, Gate-b skill activation audit, and retrieval MRR evals. |
| Switch | `sandbox-quantum/switch` | `multi-agent` | `REJECT` | Restricted `Apache-2.0 + Commons Clause v1.0` license and Slack/Teams/Discord chat-room teammate bridge unrelated to headless evals. |
