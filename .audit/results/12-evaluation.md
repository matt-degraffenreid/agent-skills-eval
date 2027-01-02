# Batch Evaluation Results: `12-evaluation`

- **Batch ID:** `12-evaluation`
- **Category:** `evaluation` (Evaluation and benchmarking harnesses)
- **Total Evaluated:** 19
- **Verdict Counts:** `ADOPT`: 0 | `ABSORB`: 11 | `REJECT`: 8

---

### 1. Agent Lightning (`microsoft/agent-lightning`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three MIT-licensed prompt-optimization and rollout-capture mechanisms (Python + `verl` GPU RL training precludes `ADOPT`): (1) **Beam-search Automatic Prompt Optimization (APO) with span-aware textual gradients** (`v0.x` branch), which maintains a beam of top-K prompt candidates across rounds, generates natural-language critiques localized to failing rollout spans, and expands/prunes edits against validation splits rather than greedy 1-edit hill-climbing with no memory; (2) **Development-budget stopping contract** (`skills/agent-opt/SKILL.md`), explicitly separating optimizer search spend (`/artifacts/cost_budget.json` tracking `{spent, budget, remaining}`) from deployed agent per-run cost so tuning stops on measured frontier saturation; and (3) **Transparent OpenAI-compatible API gateway proxy** (`agentlightning/server/proxy.py`) that intercepts live LLM requests/responses from unmodified external CLI harnesses for capture without patching the agent.
- **Where to Look:** `agentlightning/algorithm/apo/apo.py` (branch `v0.x`), `examples/apo/README.md` (branch `v0.x`), `skills/agent-opt/SKILL.md`, `agentlightning/server/proxy.py`, `docs/25-api-gateway-configuration.md` (https://github.com/microsoft/agent-lightning)
- **Target Module in Our Repo:** `src/tuner.ts` (replacing greedy 1-edit hill-climbing with beam search, span-aware textual critique, rejected-candidate memory, and explicit optimization budget caps) and `src/providers.ts` (optional local OpenAI-compat capture proxy for `--record` live-to-replay tracing)

### 2. SWE-bench (`SWE-bench/SWE-bench`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Two MIT-licensed containerized-harness rigor mechanisms (Python benchmark tied to GitHub patch application & repo-specific pytest parsers precludes `ADOPT`): (1) **Post-hoc, read-only, two-tier infrastructure-failure classification** (`infra_failure.py`), which scans execution logs against ordered regex signatures split into `TIER_ENVIRONMENT` (Docker daemon errors, OOM/`Killed`, DNS/network unreachable, missing display/browser) vs `TIER_AMBIGUOUS` (missing module, etc.) and flags broken runs *advisory-only* so environment faults are separated from genuine skill failures without silently shrinking the scoring denominator; and (2) **Hard-timeout Docker container execution with artifact injection and marker-delimited test log extraction** (`exec_run_with_timeout`, `copy_to_container`, bounded `run_threadpool`, and `START_TEST_OUTPUT` log delimiters).
- **Where to Look:** `swebench/harness/infra_failure.py`, `swebench/harness/docker_utils.py`, `swebench/harness/run_evaluation.py`, `swebench/harness/reporting.py` (https://github.com/SWE-bench/SWE-bench)
- **Target Module in Our Repo:** `src/grader-deterministic.ts` & `src/benchmark.ts` (advisory two-tier infra-failure classifier separating sandbox/daemon/OOM/DNS faults from skill regressions while preserving denominator integrity), `src/isolation.ts` (Docker trial container runner with hard timeout & guaranteed cleanup), and `src/evaluator.ts` (bounded worker concurrency pool)

### 3. AgentBench (`THUDM/AgentBench`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Apache-2.0 academic ICLR'24 multi-environment Python benchmark (AlfWorld, WebShop, DB, KG, OS via Docker Compose) with no resumability (`recovery: none`); its max-flow client/server task assigner (`src/assigner.py`) is domain-bound and superseded by cleaner patterns in `inspect_ai` and `SWE-bench`.

### 4. inspect_ai (`UKGovernmentBEIS/inspect_ai`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Six MIT-licensed core evaluation-engine mechanisms directly closing Priority Gaps #1, #3, #4, and #5 (rejected for `ADOPT` as a competing Python evaluation framework with its own `.eval` zip/task DSL rather than an optional plugin for our zero-dep TS/Node CLI): (1) **Unbiased `pass@k` (Chen 2021) & `pass^k` (`pass_k` draw-without-replacement `C(correct,k)/C(total,k)`) epoch reducers plus strict-majority voting** where NaN/unscored trials withhold votes without inflating pass rates; (2) **Krippendorff's α inter-rater agreement metric** (nominal/ordinal/interval) for multi-judge calibration; (3) **Pluggable `SandboxEnvironment` interface + portable conformance self-check suite** (`self_check.py`) verifying exec, file, and output-limit invariants uniformly across Docker/local backends; (4) **Resumable `eval_set` orchestrator & static manifest capture** (`evalset.py`, `eval_set_manifest.py`) retrying only failed tasks/samples with exponential backoff; (5) **Content-addressed model response cache** (`model/_cache.py`) with symlink-escape path verification (`_path_is_in_cache`) and atomic writes; and (6) **Tamper-evident evaluation log records** (`log/_tamper_evident/`) for certification provenance.
- **Where to Look:** `src/inspect_ai/scorer/_reducer/reducer.py`, `src/inspect_ai/scorer/_metrics/krippendorff.py`, `src/inspect_ai/util/_sandbox/environment.py`, `src/inspect_ai/util/_sandbox/self_check.py`, `src/inspect_ai/_eval/evalset.py`, `src/inspect_ai/_eval/eval_set_manifest.py`, `src/inspect_ai/model/_cache.py`, `src/inspect_ai/log/_tamper_evident/` (https://github.com/UKGovernmentBEIS/inspect_ai)
- **Target Module in Our Repo:** `src/benchmark.ts` (`pass@k`/`pass^k` reducers and Krippendorff's α multi-judge agreement), `src/isolation.ts` (`SandboxEnvironment` abstraction and conformance self-checks), `src/evaluator.ts` (resumable checkpointing, manifest capture, and content-addressed VCR cache), `src/maturity.ts` (tamper-evident certification log verification), and `src/providers.ts` (retry/cache hooks)

### 5. WebArena (`web-arena-x/webarena`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Apache-2.0 Playwright browser-agent benchmark requiring self-hosted e-commerce, GitLab, Reddit, and CMS Docker apps; its DOM/URL evaluators (`evaluation_harness/evaluators.py`) are web-GUI-specific and do not transfer to CLI/`SKILL.md` evaluation.

### 6. ClawBench (`TIGER-AI-Lab/ClawBench`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Two Apache-2.0 safety-interception and reproducible-scoring patterns (Python Chrome/CDP live-website benchmark across 281 browser tasks precludes `ADOPT`): (1) **In-sandbox commit-intent HTTP request interception** (`eval/scoring.md`), where an outbound interceptor blocks side-effecting HTTP requests matching per-task URL/method schemas before they hit external services—acting simultaneously as an egress safety firewall and a deterministic Stage-1 verifier whose captured payload feeds Stage-2 LLM judging; and (2) **Decoupled offline trace rescoring + preflight/provenance capture** (`src/clawbench/eval/rescore.py`, `reproduce.py`, `api_preflight.py`, `metadata.py`, `provenance.py`), enabling deterministic re-scoring of recorded multi-layer traces under updated rubrics without re-running agents, alongside pre-run API health checks and redacted run provenance.
- **Where to Look:** `eval/scoring.md`, `src/clawbench/eval/rescore.py`, `src/clawbench/eval/reproduce.py`, `src/clawbench/runner/run_support/api_preflight.py`, `src/clawbench/runner/run_support/metadata.py`, `src/clawbench/runner/run_support/provenance.py`, `src/clawbench/runner/batch.py` (https://github.com/TIGER-AI-Lab/ClawBench)
- **Target Module in Our Repo:** `src/isolation.ts` (outbound HTTP interception / egress firewall proxy for sandboxed runs), `src/evaluator.ts` (API preflight checks, batch resume, and decoupled offline `--rescore` over saved traces), and `src/benchmark.ts` & `src/types/index.ts` (redacted run provenance metadata)

### 7. Terminal-Bench (`harbor-framework/terminal-bench`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Two Apache-2.0 verification-integrity mechanisms (repo is a task corpus + Harbor review tooling rather than a standalone runner, precluding `ADOPT`): (1) **Separate-container verifier isolation with explicit artifact allowlists** (`docs/SEPARATE_VERIFIER_CONVERSION.md`, `docs/task-template.toml`: `environment_mode = "separate"` under `[verifier]` + top-level `artifacts = [...]`), executing grading in a fresh environment that mounts only declared output artifacts and verifier-owned test code so the evaluated agent cannot tamper with test scripts or spoof self-reported sandbox checks; and (2) **Planted-defect rubric regression meta-evaluation** (`scripts/rubric-regression/`), which packages tasks containing deliberate criterion failures (`fail-rubric-*`) to measure LLM rubric-judge recall and catch judge prompt regressions in CI.
- **Where to Look:** `docs/SEPARATE_VERIFIER_CONVERSION.md`, `docs/task-template.toml`, `scripts/rubric-regression/README.md`, `scripts/rubric-regression/generate.py`, `scripts/trial-costs/trial_costs.py` (https://github.com/harbor-framework/terminal-bench)
- **Target Module in Our Repo:** `src/isolation.ts` & `src/grader-deterministic.ts` (clean-environment verification pass grading only declared `outputs/` artifacts rather than agent-writable workspace state) and `src/grader-rubric.ts` (planted-defect rubric regression tests verifying Layer B judge recall)

### 8. WebVoyager (`MinorJerry/WebVoyager`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Apache-2.0 academic Selenium multimodal web-browsing agent and 643-task web dataset with a single-script GPT-4V screenshot grader (`evaluation/auto_eval.py`); wrong domain and strictly less rigorous than our existing Layer A/B + quote-verified grading.

### 9. swe-smith (`SWE-bench/SWE-smith`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** MIT-licensed synthetic Python bug-injection and trajectory-generation pipeline (`swesmith/bug_gen/`, `swesmith/train/`) built to generate 50k+ tasks for fine-tuning SWE-agent LLM weights; wrong paradigm for evaluating off-the-shelf models/CLIs on `SKILL.md` skills.

### 10. agent-qa (`vostride/agent-qa`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three clean-room TypeScript architectural designs *(live-verified redirect to `vostride/vostride`; although GitHub detects the root `LICENSE` 2-year future-conversion Apache-2.0 text, `package.json`, `LICENSE.md`, and `NOTICE.md` explicitly declare `FSL-1.1-ALv2` as the governing license—strictly disqualifying `ADOPT` and forbidding code copying; reimplement concepts from scratch)*: (1) **4-leg versioned VCR cassette (`input`/`sidecar`/`label`/`receipt`) with canonical SHA-256 replay-drift detection** (`computeReplayDrift` stamps `recordedHash` vs `recomputedHash` over canonicalized inputs so replay surfaces prompt/harness drift without silently hiding or breaking offline runs); (2) **Leaf-walking egress secret-masking middleware** (`createMaskingMiddleware`) that masks declared secrets across outbound prompt trees while preserving `{{secret:NAME}}` placeholders only when no secret value straddles a template boundary; and (3) **Declarative MCP conformance baseline YAML** (`conformance-baseline.yaml`) separating expected unshipped/fixture failures from regressions when verifying an MCP server.
- **Where to Look:** `packages/eval/src/cassette/cassette.ts`, `packages/eval/src/replay/drift.ts`, `packages/eval/src/canonical-json.ts`, `packages/safety/src/egress/masking-middleware.ts`, `packages/safety/src/egress/map-prompt-leaves.ts`, `packages/mcp/conformance-baseline.yaml` (https://github.com/vostride/vostride, redirected from `vostride/agent-qa`)
- **Target Module in Our Repo:** `src/providers.ts` & `src/evaluator.ts` (content-addressed `--record`/replay cassette schema with canonical hash drift detection), `src/isolation.ts` & `src/grader-deterministic.ts` (outbound secret-masking layer complementing post-hoc `no_leak`), and new `src/mcp.ts` (MCP server conformance baseline)

### 11. inspect_evals (`UKGovernmentBEIS/inspect_evals`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Two MIT-licensed evaluation-governance and judge-calibration tools (the repo's 200+ Inspect task modules themselves are Python Inspect-bound, precluding `ADOPT`): (1) **Oracle-referenced Causal Judge Evaluation (CJE) calibration diagnostics** (`tools/judge_calibration_diagnostics.py`), which compares a fast/cheap LLM judge's run logs against either a stronger oracle judge log (`--oracle-log`) or human ground-truth labels (`--oracle-labels`) to output calibrated policy estimates with confidence intervals and ranking diagnostics; and (2) **Two-axis `N-X` (`{comparability_changes}-{interface_changes}`) eval versioning & asset manifest checks** (`TASK_VERSIONING.md`, `adr/0002-versioning-metadata.md`, `tools/check_undeclared_assets.py`), explicitly separating comparability-breaking eval changes from interface changes so historical `diff` and certification runs never silently compare incompatible eval revisions.
- **Where to Look:** `tools/judge_calibration_diagnostics.py`, `TASK_VERSIONING.md`, `adr/0002-versioning-metadata.md`, `tools/check_undeclared_assets.py` (https://github.com/UKGovernmentBEIS/inspect_evals)
- **Target Module in Our Repo:** `src/grader-rubric.ts` & `src/benchmark.ts` (fast-judge vs oracle/human calibration diagnostics with confidence intervals) and `src/maturity.ts` & `src/types/index.ts` (`N-X` comparability-breaking eval suite versioning for certification and cross-run `diff`)

### 12. SWE-Gym (`SWE-Gym/SWE-Gym`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Apache-2.0 ICML 2025 academic paper repo containing only training/serving scripts (`scripts/training/`, `scripts/openhands-verifier/`, `docs/`) for fine-tuning SWE agents and learned verifier models; no reusable evaluation harness or pattern for `SKILL.md` evals.

### 13. ARC-AGI-2 (`arcprize/ARC-AGI-2`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Apache-2.0 pure static JSON grid-reasoning puzzle dataset (`data/`, `LICENSE`, `readme.md` only—no code, runner, or harness architecture); zero overlap with `SKILL.md` agent evaluation.

### 14. arc-agi-benchmarking (`arcprize/arc-agi-benchmarking`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Four MIT-licensed multi-provider batch-runner resilience patterns (Python runner hardwired to ARC-AGI JSON grid schemas precludes `ADOPT`): (1) **3-state per-provider circuit breaker (`CLOSED`/`OPEN`/`HALF_OPEN`)** with configurable `failure_threshold`, `recovery_timeout`, `success_threshold`, and `excluded_exceptions` paired with a **token-bucket request rate limiter** (`RequestRateLimiter`); (2) **Lock-file cross-process concurrency semaphore** (`ProviderConcurrencyLimiter` using `slot-0.lock`..`slot-N.lock` OS file locks so parallel eval processes share provider concurrency limits with zero external daemon/DB); (3) **Pre-flight config validation & pre-run USD cost estimation** (`preflight.py`) catching missing auth/configs and projecting spend before launching expensive trial matrices; and (4) **Idempotent skip-existing checkpointing** (`submission_exists.py`) plus thin `claudeagentsdk.py`/`codexcli.py` adapter structures.
- **Where to Look:** `src/arc_agi_benchmarking/resilience/circuit_breaker.py`, `src/arc_agi_benchmarking/utils/rate_limiter.py`, `src/arc_agi_benchmarking/utils/concurrency_limiter.py`, `src/arc_agi_benchmarking/utils/preflight.py`, `src/arc_agi_benchmarking/utils/submission_exists.py`, `src/arc_agi_benchmarking/adapters/claudeagentsdk.py` (https://github.com/arcprize/arc-agi-benchmarking)
- **Target Module in Our Repo:** `src/providers.ts` (token-bucket rate limiter, 3-state circuit breaker for 429/5xx bursts, native Anthropic/Gemini/Claude Code adapters), `src/evaluator.ts` (bounded cross-process concurrency pool and skip-existing checkpoint/resume), and `src/cli.ts` (`--dry-run` pre-flight validation and estimated USD spend)

### 15. VitaBench (`meituan-longcat/vitabench`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Two MIT-licensed multi-turn trajectory-grading mechanisms (66 simulated food-delivery/travel/retail tools in Python are domain-specific, precluding `ADOPT`): (1) **Overlapping sliding-window trajectory rubric evaluation** (`TrajectoryEvaluator.calculate_reward` with configurable `window_size` and `overlap` message windows), evaluating natural-language rubrics across long multi-turn tool trajectories without losing mid-run evidence to blind character truncation (`16k/8k` chars); and (2) **Premature-termination pre-judge short-circuiting** (`evaluate_simulation` immediately scoring `0.0` on `MAX_STEPS`/`TOO_MANY_ERRORS`/`INVALID_AGENT_MESSAGE` without burning judge tokens) paired with a unified `AgentMetrics` schema combining `pass_hat_ks` (`pass^k`), `pass_at_n` (`pass@n`), `average_at_n`, `avg_agent_cost`, and per-criterion `avg_reward_breakdown`.
- **Where to Look:** `src/vita/evaluator/evaluator_traj.py`, `src/vita/evaluator/evaluator.py`, `src/vita/metrics/agent_metrics.py` (https://github.com/meituan-longcat/vitabench)
- **Target Module in Our Repo:** `src/grader-rubric.ts` (sliding-window rubric evaluation over long trajectories and pre-judge premature-termination short-circuiting) and `src/benchmark.ts` & `src/types/index.ts` (joint `pass@k`, `pass^k`, `average@n`, and per-criterion reward/cost summaries)

### 16. AgencyBench (`GAIR-NLP/AgencyBench`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** MIT-licensed ACL'26 benchmark organized as bespoke per-scenario Python scripts (`AgencyBench-v2/<domain>/scenarioN/eval_task.py`) coupled to `sii_agent_sdk` with no unified harness or resumability; its rubric and Docker evaluation ideas are cleaner in `inspect_ai` and `vitabench`.

### 17. letta-evals (`letta-ai/letta-evals`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three Apache-2.0 evaluation-pipeline and cost-accounting mechanisms (Python CLI tightly coupled to a live Letta server precludes `ADOPT`): (1) **Decoupled `Dataset → Target → Extractor → Grader → RewardComposer` architecture with schema-enforced judge retries** (`RubricGrader` enforcing structured Pydantic response models with `MAX_ATTEMPTS = 3` retry on malformed replies, fed by reusable trajectory extractors like `last_assistant`/`all_assistant` and composable `RewardContext` contracts); (2) **Zero-guessing tiered USD pricing & partial-cost transparency** (`pricing.py` + `metrics.py`: explicit suite rate overrides or disk-cached LiteLLM pricing JSON covering `cache_read`, `cache_creation`, and `*_above_200k_tokens` tiers, explicitly returning `cost = null` + `count_cost_missing` instead of silently fabricating `$0.00`); and (3) **Declarative multi-model matrix `suite.yaml` + `validate` CLI pre-check**.
- **Where to Look:** `letta_evals/pricing.py`, `letta_evals/metrics.py`, `letta_evals/rewards.py`, `letta_evals/graders/rubric.py`, `letta_evals/extractors/builtin.py`, `letta_evals/runner.py` (https://github.com/letta-ai/letta-evals)
- **Target Module in Our Repo:** `src/benchmark.ts` & `src/types/index.ts` (tiered USD cost accounting with explicit unknown-cost tracking and pure summary aggregation), `src/grader-rubric.ts` (structured JSON response enforcement with bounded retries on schema failure), `src/evaluator.ts` (multi-model matrix runner + pluggable trace extractors), and `src/cli.ts` (declarative suite config + `validate` subcommand)

### 18. SUPER (`allenai/super-benchmark`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Apache-2.0 EMNLP'24 paper benchmark (`super/env/jupyter_env.py`, `modal_env.py`) scoped to executing ML/NLP GitHub research repositories in Jupyter/Modal with no resumability or transferable evaluation mechanism beyond `SWE-bench` and `inspect_ai`.

### 19. TRAIL (`patronus-ai/trail-benchmark`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** **Hierarchical 3-branch, 20-category agentic trace error taxonomy + span-localized `(location, category)` failure attribution** (MIT-licensed; Hugging Face static trace dataset + LiteLLM evaluation script preclude `ADOPT`): classifies trace failures into *Reasoning Errors* (language/tool hallucinations, poor retrieval, tool output misinterpretation, wrong problem ID, tool selection, formatting, instruction non-compliance), *System Execution Errors* (tool definition, env setup, 429/401/500/404 API errors, resource exhaustion, timeouts), and *Planning & Coordination Errors* (context handling/overflow, resource abuse, goal deviation, task orchestration), with normalized category + span-location scoring (`calculate_scores.py`) so root-cause diagnostics pinpoint exact failing steps and prevent prompt tuners from mutating `SKILL.md` in response to transient API/environment faults.
- **Where to Look:** `benchmarking/run_eval.py` (`get_prompt` 3-branch taxonomy & JSON error schema) and `benchmarking/calculate_scores.py` (`normalize_category`, `calculate_metrics` location-category accuracy) (https://github.com/patronus-ai/trail-benchmark)
- **Target Module in Our Repo:** `src/tuner.ts` (taxonomy-classified `FailureDigest` distinguishing skill-prompt errors from system/API faults before proposing `SKILL.md` edits), `src/grader-rubric.ts` (span-localized error attribution), and `src/benchmark.ts` & `src/types/index.ts` (error-taxonomy breakdown in HTML reports and trace events)

---

## Batch Triage Summary Table

| Project | GitHub ID | Category | Verdict | 1-line Rationale |
|---|---|---|---|---|
| Agent Lightning | `microsoft/agent-lightning` | `evaluation` | `ABSORB` | Absorb `v0.x` beam-search APO with span-aware textual gradients, dev-budget stopping contract, and OpenAI-compat capture proxy into `src/tuner.ts` & `src/providers.ts`. |
| SWE-bench | `SWE-bench/SWE-bench` | `evaluation` | `ABSORB` | Absorb two-tier advisory infra-failure log classifier (`infra_failure.py`) and hard-timeout Docker execution lifecycle into `src/grader-deterministic.ts`, `src/benchmark.ts` & `src/isolation.ts`. |
| AgentBench | `THUDM/AgentBench` | `evaluation` | `REJECT` | Academic multi-env Docker Compose benchmark (AlfWorld/WebShop/DB/KG) with no resumability; superseded by `inspect_ai` and `SWE-bench`. |
| inspect_ai | `UKGovernmentBEIS/inspect_ai` | `evaluation` | `ABSORB` | Absorb unbiased `pass@k`/`pass^k` reducers, Krippendorff's α calibration, pluggable `SandboxEnvironment` self-checks, resumable `eval_set`, atomic VCR cache, and tamper-evident logs. |
| WebArena | `web-arena-x/webarena` | `evaluation` | `REJECT` | Self-hosted Playwright web-GUI benchmark (e-commerce/GitLab/Reddit) whose DOM/URL evaluators do not transfer to CLI/`SKILL.md` evaluation. |
| ClawBench | `TIGER-AI-Lab/ClawBench` | `evaluation` | `ABSORB` | Absorb in-sandbox commit-intent HTTP interception (dual egress firewall + Stage-1 grader) and decoupled offline trace rescoring/preflight into `src/isolation.ts` & `src/evaluator.ts`. |
| Terminal-Bench | `harbor-framework/terminal-bench` | `evaluation` | `ABSORB` | Absorb separate-container verifier isolation with explicit artifact allowlists and planted-defect rubric regression tests into `src/isolation.ts`, `src/grader-deterministic.ts` & `src/grader-rubric.ts`. |
| WebVoyager | `MinorJerry/WebVoyager` | `evaluation` | `REJECT` | Academic Selenium web-browsing agent with basic single-prompt GPT-4V screenshot grading; weaker than our existing Layer A/B + quote-verified judge. |
| swe-smith | `SWE-bench/SWE-smith` | `evaluation` | `REJECT` | Synthetic Python bug-injection pipeline for generating 50k+ SWE-agent LLM weight-training trajectories; wrong paradigm for `SKILL.md` evaluation. |
| agent-qa | `vostride/agent-qa` | `evaluation` | `ABSORB` | Verified `FSL-1.1-ALv2` (redirected to `vostride/vostride`) blocks ADOPT/copying; clean-room absorb 4-leg VCR cassette + SHA-256 replay drift, egress secret-masking middleware, and MCP conformance baseline. |
| inspect_evals | `UKGovernmentBEIS/inspect_evals` | `evaluation` | `ABSORB` | Absorb CJE oracle-vs-fast judge calibration diagnostics (`judge_calibration_diagnostics.py`) and `N-X` comparability/interface eval versioning into `src/grader-rubric.ts`, `src/benchmark.ts` & `src/maturity.ts`. |
| SWE-Gym | `SWE-Gym/SWE-Gym` | `evaluation` | `REJECT` | ICML'25 paper scripts for fine-tuning SWE agents and learned verifier weights; no standalone harness or transferable `SKILL.md` eval mechanism. |
| ARC-AGI-2 | `arcprize/ARC-AGI-2` | `evaluation` | `REJECT` | Pure static JSON grid-reasoning puzzle dataset (`data/` only, zero executable code); irrelevant to `SKILL.md` agent evaluation. |
| arc-agi-benchmarking | `arcprize/arc-agi-benchmarking` | `evaluation` | `ABSORB` | Absorb 3-state circuit breaker, token-bucket rate limiter, lock-file cross-process concurrency semaphore, preflight cost estimator, and skip-existing checkpointing into `src/providers.ts`, `src/evaluator.ts` & `src/cli.ts`. |
| VitaBench | `meituan-longcat/vitabench` | `evaluation` | `ABSORB` | Absorb overlapping sliding-window trajectory rubric grading, premature-termination pre-judge short-circuiting, and joint `pass@n`/`pass^k`/`average@n` metrics into `src/grader-rubric.ts` & `src/benchmark.ts`. |
| AgencyBench | `GAIR-NLP/AgencyBench` | `evaluation` | `REJECT` | Per-scenario bespoke Python scripts tightly coupled to `sii_agent_sdk` with no unified harness or resumability; superseded by `inspect_ai` and `vitabench`. |
| letta-evals | `letta-ai/letta-evals` | `evaluation` | `ABSORB` | Absorb `Extractor→Grader→RewardComposer` pipeline with schema-validated judge retries, zero-guessing tiered USD pricing (`cost=null` transparency), and multi-model `suite.yaml` into `src/benchmark.ts`, `src/grader-rubric.ts`, `src/evaluator.ts` & `src/cli.ts`. |
| SUPER | `allenai/super-benchmark` | `evaluation` | `REJECT` | EMNLP'24 Jupyter/Modal benchmark for running ML/NLP GitHub research repos; no resumability or novel harness pattern beyond `SWE-bench` and `inspect_ai`. |
| TRAIL | `patronus-ai/trail-benchmark` | `evaluation` | `ABSORB` | Absorb 3-branch 20-category agentic trace error taxonomy and span-localized `(location, category)` attribution into `src/tuner.ts`, `src/grader-rubric.ts` & `src/benchmark.ts`. |
