# Batch Evaluation Results: `05-personal-agent-runtimes`

- **Batch ID:** `05-personal-agent-runtimes`
- **Category:** `personal-agent-runtimes` (Personal agent runtimes)
- **Total Evaluated:** 14
- **Verdict Counts:** `ADOPT`: 0 | `ABSORB`: 8 | `REJECT`: 6
- **Methodology:** Two-pass filter against `.audit/repo-profile.md` (Pass 1 live metadata/license triage across all 14 repos via `gh api`; Pass 2 live source/doc inspection across all 10 surviving candidates, with 2 downgraded to `REJECT` and 8 verified as `ABSORB`; 34/34 cited source paths live-verified).

---

### 1. OpenClaw (`openclaw/openclaw`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** (1) **Sentinel-substituting HTTPS egress credential-broker proxy** in TypeScript (MIT): child processes receive sealed sentinel placeholders (`sealSecretSentinel`) in `remoteEnv` plus an ephemeral CA bundle (`caBundle`) instead of raw API keys; a dedicated proxy worker substitutes sentinel→real secret on the streaming wire (`Transform` stream) only for exact `allowedHosts` (refusing `host-not-allowed`, `non-https-request`, and `unresolved-sentinel`) and pairs with `createRedactingStreamWriter` to scrub echoed secrets on `stdout`/`stderr`. (2) **Pre-flight sandbox security validator** rejecting mounts over sensitive host paths (`/etc`, `/proc`, `/sys`, `/var/run/docker.sock`), home credential subdirs (`.ssh`, `.aws`, `.gnupg`, `.netrc`, `.docker`, `.npm`), and `unconfined` seccomp/AppArmor profiles.
- **Where to Look:** `https://github.com/openclaw/openclaw/blob/main/src/secrets/job-egress.ts`, `https://github.com/openclaw/openclaw/blob/main/src/secrets/model-egress.ts`, `https://github.com/openclaw/openclaw/blob/main/src/secrets/egress-proxy/stream-substitution.ts`, `https://github.com/openclaw/openclaw/blob/main/src/secrets/egress-proxy/proxy-server.ts`, `https://github.com/openclaw/openclaw/blob/main/src/agents/sandbox/validate-sandbox-security.ts`
- **Target Module in Our Repo:** `src/isolation.ts` (zero-dep Node `node:http`/`node:tls`/`node:stream` credential-broker egress proxy & pre-flight mount validator), `src/providers.ts` (inject sentinel env + CA bundle into child CLI/adapter runs), `src/grader-deterministic.ts` (stream redaction & proxy-audit assertions).

### 2. Hermes (`NousResearch/hermes-agent`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** (1) **3-tier `SKILL.md` progressive disclosure tool protocol** (MIT, verified directly in `LICENSE`; GitHub API flags `NOASSERTION` due to appended Google OAuth fork notice): Tier 1 (`skills_list`) exposes only skill `name` and truncated `description`; Tier 2 (`skill_view`) returns full `SKILL.md` body and enumerates linked files under `references/`, `templates/`, `assets/`, `scripts/`; Tier 3 (`_serve_skill_file`) reads individual support files on demand with `validate_within_dir` path containment, static `_INJECTION_PATTERNS` scanning, and per-session `dedup_skill_view` deduplication. (2) **Fail-closed Docker egress and mount-guard plumbing** blocking user overrides of proxy control env vars (`HTTPS_PROXY`, `NO_PROXY`, `NODE_EXTRA_CA_CERTS`, `SSL_CERT_FILE`) and forbidding bind mounts over host home/checkout trees outside explicit work-tree patterns.
- **Where to Look:** `https://github.com/NousResearch/hermes-agent/blob/main/tools/skills_tool.py`, `https://github.com/NousResearch/hermes-agent/blob/main/tools/skills_tool_plugin.py`, `https://github.com/NousResearch/hermes-agent/blob/main/tools/skills_tool_dedup.py`, `https://github.com/NousResearch/hermes-agent/blob/main/terminal_backends/docker_egress.py`, `https://github.com/NousResearch/hermes-agent/blob/main/terminal_backends/docker_mount_guard.py`
- **Target Module in Our Repo:** `src/providers.ts` (replace flat `SKILL.md` dump in `openai-compat` tool-calling loop with 3-tier progressive disclosure + sibling `extraSkills` discovery), `src/isolation.ts` (fail-closed proxy env lock & Docker mount guard), `src/grader-deterministic.ts` (prompt-injection pattern checks on skill artifacts).

### 3. AnythingLLM (`Mintplex-Labs/anything-llm`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Full-stack consumer "AI second brain" RAG/Electron/web suite (`server/`, `frontend/`, `collector/`, bundled vector DB) outside `agent-skills-eval`'s non-RAG CLI/SDK scope with no transferable sandboxing, progressive skill-loading, or eval mechanism.

### 4. nanobot (`HKUDS/nanobot`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** **Compact zero-container cross-platform OS sandbox launcher** (MIT, ~300 LOC pure stdlib) wrapping child commands in Linux Bubblewrap (`bwrap`) or macOS Seatbelt (`sandbox-exec`): constructs minimal read-only system binds (`/usr`, `/bin`, `/lib*`, SSL cert dirs, `/etc/resolv.conf`), isolated `--proc`/`--dev`/`--tmpfs /tmp`, `--tmpfs` over workspace parent with only the trial workspace `--bind` writable, `--new-session --die-with-parent`, and `--setenv HOME <ws>`, combined with `resolve_sandbox_launcher` path hardening that rejects custom launchers inside agent-writable roots or untrusted parent directories.
- **Where to Look:** `https://github.com/HKUDS/nanobot/blob/main/nanobot/execution/sandbox.py`, `https://github.com/HKUDS/nanobot/blob/main/nanobot/security/sandbox_launcher.py`
- **Target Module in Our Repo:** `src/isolation.ts` (add zero-dep Linux `bwrap` and macOS `sandbox-exec` OS sandbox backends for `codex`/`command` child executions without requiring Docker).

### 5. CowAgent (`zhayujie/CowAgent`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Multi-channel personal chat assistant (formerly `chatgpt-on-wechat`) whose fail-open `bwrap`/Seatbelt wrapper (`agent/security/sandbox.py`) and mtime-cached skill loader (`agent/skills/loader.py`) are superseded by `nanobot`'s hardened fail-closed OS sandbox and `Hermes`'s 3-tier progressive skill disclosure.

### 6. Khoj (`khoj-ai/khoj`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Incompatible `AGPL-3.0` consumer RAG "second brain" multi-client suite that delegates code execution to external Terrarium/E2B and offers no lifecycle hooks, credential brokering, or skill-eval patterns.

### 7. OpenJarvis (`open-jarvis/OpenJarvis`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** (1) **Non-destructive sidecar `SkillOverlay` storage** (`optimized.toml` under an isolated overlay directory) so prompt/skill tuning never mutates live `SKILL.md` in place and enables clean A/B/C/D sweeps. (2) **4-condition × N-seed `SkillBenchmarkRunner`** (`no_skills`, `skills_on`, `skills_optimized_dspy`, `skills_optimized_gepa`) aggregating per-seed pass rates, stddev, per-task boolean vectors, and skill invocation counts. (3) **GEPA-inspired `LLMOptimizer` + `OptimizationEngine` + `OptimizationStore`** (Apache-2.0) feeding textual execution-trace diagnostics (not just scalar scores) into multi-objective trial selection tracking `accuracy`, `mean_latency_seconds`, and `total_cost_usd`.
- **Where to Look:** `https://github.com/open-jarvis/OpenJarvis/blob/main/src/openjarvis/skills/overlay.py`, `https://github.com/open-jarvis/OpenJarvis/blob/main/src/openjarvis/evals/skill_benchmark.py`, `https://github.com/open-jarvis/OpenJarvis/blob/main/src/openjarvis/learning/optimize/llm_optimizer.py`, `https://github.com/open-jarvis/OpenJarvis/blob/main/src/openjarvis/learning/optimize/optimizer.py`, `https://github.com/open-jarvis/OpenJarvis/blob/main/src/openjarvis/learning/optimize/store.py`
- **Target Module in Our Repo:** `src/tuner.ts` (sidecar skill overlays + textual trace-feedback optimization + persistent trial store), `src/evaluator.ts` (multi-condition × N-seed benchmark matrix), `src/benchmark.ts` (multi-objective accuracy/latency/USD-cost Pareto reporting).

### 8. Agent Zero (`agent0ai/agent-zero`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Docker-desktop personal assistant with web UI (MIT, verified in `LICENSE`; API `NOASSERTION`) whose regex placeholder secret masking (`§§secret(KEY)` in `helpers/secrets.py`) and container CLI wrapper (`helpers/sandbox.py`) are weaker than OpenClaw's wire-level sentinel egress proxy and QM's HTTP credential broker, while `helpers/state_snapshot.py` snapshots web-UI chat state rather than eval checkpoints.

### 9. Eliza (`elizaOS/eliza`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Bloated social/autonomous-persona "agentic OS" product suite executing plugin actions in-process with zero sandboxing, post-response evaluators only, and no transferable skill-loading or eval-harness mechanisms.

### 10. QM (`yc-software/qm`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** (1) **Scoped HTTP credential broker & egress-authorization policy** in TypeScript (MIT): enforces per-credential `host`, `allowedMethods`, `allowedPathPrefixes`, and strict DNS/host normalization (`parseEgressPolicy`), blocks private/loopback/never-allowed IPs (`isPrivateNetworkIp`, `isNeverAllowedIp`), and validates injected headers against reserved hop-by-hop/auth/cookie headers (`credential-injection.ts`) so credentials default to broker delivery rather than child env vars. (2) **Durable WAL-backed session command/event log** (`HarnessCommand`/`HarnessEvent` sequence stream with resumable turn claims) separating durable run state from ephemeral sandbox compute.
- **Where to Look:** `https://github.com/yc-software/qm/blob/main/src/egress-authz-main.ts`, `https://github.com/yc-software/qm/blob/main/src/resolution/egress-policy.ts`, `https://github.com/yc-software/qm/blob/main/src/credentials/credential-injection.ts`, `https://github.com/yc-software/qm/blob/main/src/credentials/INDEX.md`, `https://github.com/yc-software/qm/blob/main/src/harness/harness-sessions.ts`, `https://github.com/yc-software/qm/blob/main/docs/SPEC.md`
- **Target Module in Our Repo:** `src/isolation.ts` (host/method/path-prefix egress allowlist, SSRF/private-IP blocking, and reserved-header validation for brokered API calls), `src/evaluator.ts` (append-only sequenced event/checkpoint log for resumable trial execution).

### 11. OpenHarness (HKUDS) (`HKUDS/OpenHarness`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** **Declarative `@anthropic-ai/sandbox-runtime` (`srt`) adapter & platform preflight** (MIT): translates declarative network (`allowedDomains`/`deniedDomains`) and filesystem (`allowRead`/`denyRead`/`allowWrite`/`denyWrite`) policies into an `srt` config payload, probes OS + `srt` + `bwrap`/`sandbox-exec` availability via `get_sandbox_availability`, and fails closed with `SandboxUnavailableError` when required; paired with canonical `SENSITIVE_PATH_PATTERNS` (`*/.ssh/*`, `*/.aws/*`, `*/.config/gcloud/*`, `*/.kube/config`, `*/.docker/config.json`) enforced against resolved absolute paths.
- **Where to Look:** `https://github.com/HKUDS/OpenHarness/blob/main/src/openharness/sandbox/adapter.py`, `https://github.com/HKUDS/OpenHarness/blob/main/src/openharness/permissions/checker.py`
- **Target Module in Our Repo:** `src/isolation.ts` (optional out-of-process `srt` CLI wrapper + fail-closed platform availability preflight), `src/grader-deterministic.ts` (canonical sensitive-path access assertions on resolved paths).

### 12. Ouroboros (razzant) (`razzant/ouroboros`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** (1) **Git-isolated temp-worktree mutation transaction & fail-closed rollback engine** (MIT): stages self-modifications in an isolated temporary git worktree with pinned baseline tree (`m0_tree`), transactional phase markers, test-evidence proof records (`tests_evidence`), and preservation of rolled-back attempts on `failed_update_ref` rather than mutating live files in place. (2) **Canonical objective fingerprinting** (`canonical_objective_fingerprint`: normalize whitespace/case + strip deterministic suffixes + `sha256[:16]`) to track and deduplicate repeated failed optimization targets across cycles.
- **Where to Look:** `https://github.com/razzant/ouroboros/blob/main/supervisor/update_merge.py`, `https://github.com/razzant/ouroboros/blob/main/supervisor/update_candidate.py`, `https://github.com/razzant/ouroboros/blob/main/ouroboros/evolution_fingerprint.py`
- **Target Module in Our Repo:** `src/tuner.ts` (replace in-place `SKILL.md` edits with shadow git-worktree mutation transactions, preserved rejected-mutation refs, and canonical failure-digest fingerprinting to prevent hill-climbing loops).

### 13. AIlice (`myshell-ai/AIlice`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Stale (last pushed Aug 2025) standalone autonomous agent built on regex-parsed LLM output with an opt-in generic Dockerfile, no lifecycle hooks, no checkpoint recovery, and no transferable eval or isolation patterns.

### 14. Talon (`thefalconry/talon`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** **Capability-slot TypeScript `Backend` contract & shared turn runtime** (Apache-2.0): unifies heterogeneous CLI/HTTP/SDK agent backends (`claude` CLI, `codex` CLI, `opencode` SSE, `kilo`, `kimi`, `openai-agents`) behind orthogonal optional capability slots (`capabilities.ts`) emitting a single normalized `AgentEvent` stream (`turn/stream-state.ts`), paired with a pure-function retry decision ladder (`turn/model-retry.ts`: `session_expired` / `context_length` / `rate_limit` / `overloaded` / `network` → `reset_and_retry` | `fallback_model` | `propagate`) and conservative inbound secret redaction (`src/core/secrets/redact.ts`) avoiding false positives on prose.
- **Where to Look:** `https://github.com/thefalconry/talon/blob/main/src/core/agent-runtime/capabilities.ts`, `https://github.com/thefalconry/talon/blob/main/docs/backends.md`, `https://github.com/thefalconry/talon/blob/main/src/backend/runtime/turn/model-retry.ts`, `https://github.com/thefalconry/talon/blob/main/src/backend/runtime/turn/stream-state.ts`, `https://github.com/thefalconry/talon/blob/main/src/core/secrets/redact.ts`, `https://github.com/thefalconry/talon/blob/main/docs/secret-drop.md`
- **Target Module in Our Repo:** `src/providers.ts` (native Claude Code / OpenCode / Codex / OpenAI-compat capability-slot adapters, unified stream accumulator, and pure-function 429/5xx/context-overflow retry classifier), `src/grader-deterministic.ts` (expand `no_leak` secret redaction rules with low-FP heuristics).

---

## Batch Triage Summary Table

| Project | GitHub ID | Category | Verdict | 1-line Rationale |
|---|---|---|---|---|
| OpenClaw | `openclaw/openclaw` | `personal-agent-runtimes` | `ABSORB` | Absorb TypeScript sentinel-substituting HTTPS egress credential-broker proxy and pre-flight sandbox security validator into `src/isolation.ts` & `src/providers.ts`. |
| Hermes | `NousResearch/hermes-agent` | `personal-agent-runtimes` | `ABSORB` | Absorb 3-tier `SKILL.md` progressive disclosure (list/view/support-file + dedup + injection scan) and fail-closed Docker egress/mount guards into `src/providers.ts` & `src/isolation.ts`. |
| AnythingLLM | `Mintplex-Labs/anything-llm` | `personal-agent-runtimes` | `REJECT` | Bloated consumer RAG/Electron/web product suite outside `agent-skills-eval`'s non-RAG CLI/SDK scope with no transferable harness mechanism. |
| nanobot | `HKUDS/nanobot` | `personal-agent-runtimes` | `ABSORB` | Absorb compact zero-container Linux `bwrap` + macOS `sandbox-exec` OS sandbox builder and launcher path hardening into `src/isolation.ts`. |
| CowAgent | `zhayujie/CowAgent` | `personal-agent-runtimes` | `REJECT` | Multi-channel chat assistant whose fail-open OS sandbox and mtime-cached skill loader are superseded by `nanobot` and `Hermes`. |
| Khoj | `khoj-ai/khoj` | `personal-agent-runtimes` | `REJECT` | Incompatible `AGPL-3.0` consumer RAG suite delegating execution to external Terrarium/E2B with no transferable sandbox, hook, or eval pattern. |
| OpenJarvis | `open-jarvis/OpenJarvis` | `personal-agent-runtimes` | `ABSORB` | Absorb non-destructive sidecar `SkillOverlay`, 4-condition × N-seed skill benchmark matrix, and GEPA textual-feedback multi-objective optimizer into `src/tuner.ts`, `src/evaluator.ts`, & `src/benchmark.ts`. |
| Agent Zero | `agent0ai/agent-zero` | `personal-agent-runtimes` | `REJECT` | Docker-desktop web-UI assistant whose regex secret masking and chat-UI snapshots are weaker than OpenClaw/QM credential brokering and WAL checkpoints. |
| Eliza | `elizaOS/eliza` | `personal-agent-runtimes` | `REJECT` | Massive social-agent OS running plugin actions in-process with zero sandboxing, post-response evaluators only, and no transferable eval/skill patterns. |
| QM | `yc-software/qm` | `personal-agent-runtimes` | `ABSORB` | Absorb TypeScript host/method/path-scoped HTTP credential broker, SSRF/private-IP egress guards, and WAL-backed session event log into `src/isolation.ts` & `src/evaluator.ts`. |
| OpenHarness (HKUDS) | `HKUDS/OpenHarness` | `personal-agent-runtimes` | `ABSORB` | Absorb declarative `@anthropic-ai/sandbox-runtime` (`srt`) argv-wrapper, fail-closed platform preflight, and canonical sensitive-path rules into `src/isolation.ts` & `src/grader-deterministic.ts`. |
| Ouroboros (razzant) | `razzant/ouroboros` | `personal-agent-runtimes` | `ABSORB` | Absorb isolated temp-worktree git mutation transaction with `failed_update_ref` rollback and canonical objective fingerprinting into `src/tuner.ts`. |
| AIlice | `myshell-ai/AIlice` | `personal-agent-runtimes` | `REJECT` | Stale (Aug 2025) regex-parsed autonomous agent with generic opt-in Dockerfile, no hooks, no recovery, and no transferable eval or isolation pattern. |
| Talon | `thefalconry/talon` | `personal-agent-runtimes` | `ABSORB` | Absorb Apache-2.0 TypeScript capability-slot multi-CLI `Backend` contract, pure-function retry classifier, stream accumulator, and low-FP secret redaction into `src/providers.ts` & `src/grader-deterministic.ts`. |
