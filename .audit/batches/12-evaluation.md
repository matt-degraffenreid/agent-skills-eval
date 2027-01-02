# Batch Manifest: `12-evaluation`

- **Category:** `evaluation` — Evaluation and benchmarking harnesses
- **Project Count:** 19 (deep-dives: 0, archived: 0, unknown license: 0)
- **Source Snapshot:** `RyanAlberts/best-of-Agent-Harnesses` @ `50e8fcd02e9902a95e226ccd979971105f4924c0` (stars captured `2026-12-27`, catalog SHA-256 `1615a9c6d058f1cebbfe71b3fbe9bd670af1ae9dac0f5b136d2afd1ac5c0dd61`)
- **Result Target:** `.audit/results/12-evaluation.md`

---

## 1. Agent Lightning (`microsoft/agent-lightning`)
- **Name:** Agent Lightning
- **GitHub ID:** `microsoft/agent-lightning`
- **URL:** https://github.com/microsoft/agent-lightning
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 19,347
- **Complexity Tier:** `complex` (rank 4) — complex (agent training, Microsoft stack — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** evals, training, python
- **Description:** Microsoft's training-oriented harness: optimization loops for agent behavior—when you need to improve policies over rollouts, not only score a fixed prompt.
- **Example:** [APO room-booking example](https://github.com/microsoft/agent-lightning/blob/main/examples/apo/README.md)

## 2. SWE-bench (`SWE-bench/SWE-bench`)
- **Name:** SWE-bench
- **GitHub ID:** `SWE-bench/SWE-bench`
- **URL:** https://github.com/SWE-bench/SWE-bench
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 6,377
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (real GitHub issues, standard)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** evals, sandbox, python
- **Description:** LMs resolve real GitHub issues; Docker harness, instance IDs; standard for code-agent evals.
- **Example:** [SWE-bench Verified leaderboard](https://www.swebench.com/verified.html)

## 3. AgentBench (`THUDM/AgentBench`)
- **Name:** AgentBench
- **GitHub ID:** `THUDM/AgentBench`
- **URL:** https://github.com/THUDM/AgentBench
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 3,867
- **Complexity Tier:** `complex` (rank 4) — complex (multi-env, Docker Compose — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** evals, sandbox, rag, workflow, python
- **Description:** ICLR'24 benchmark: agents across AlfWorld, DB, knowledge graphs, OS, webshop; Docker Compose, function-calling interface.
- **Example:** [AgentBench ICLR'24 paper](https://arxiv.org/abs/2308.03688)

## 4. inspect_ai (`UKGovernmentBEIS/inspect_ai`)
- **Name:** inspect_ai
- **GitHub ID:** `UKGovernmentBEIS/inspect_ai`
- **URL:** https://github.com/UKGovernmentBEIS/inspect_ai
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 3,686
- **Complexity Tier:** `complex` (rank 4) — complex (eval framework, AISI stack — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** evals, sandbox, python
- **Description:** Inspect AI core: composable eval tasks, sandboxes, scorers, and multi-model runs; the framework behind inspect_evals, not just the task bundle.
- **Example:** [Inspect tutorial example](https://inspect.aisi.org.uk/tutorial.html)

## 5. WebArena (`web-arena-x/webarena`)
- **Name:** WebArena
- **GitHub ID:** `web-arena-x/webarena`
- **URL:** https://github.com/web-arena-x/webarena
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 1,658
- **Complexity Tier:** `complex` (rank 4) — complex (812 tasks, web env — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** python
- **Description:** Realistic web env (e.g. e‑commerce, CMS, dev tools); 812 tasks; measures end-to-end web agent success.
- **Example:** [WebArena leaderboard](https://docs.google.com/spreadsheets/d/1M801lEpBbKSNwP-vDBkC_pF7LdyGU1f_ufZb_NWNBZQ/edit)

## 6. ClawBench (`TIGER-AI-Lab/ClawBench`)
- **Name:** ClawBench
- **GitHub ID:** `TIGER-AI-Lab/ClawBench`
- **URL:** https://github.com/TIGER-AI-Lab/ClawBench
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 1,452
- **Complexity Tier:** `complex` (rank 4) — complex (live websites, Docker, multi-harness benchmark; product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** evals, vision, sandbox, python
- **Description:** Open web-agent evaluation **harness**: runs selectable agents in isolated Docker containers across 153 live-site tasks (plus 130 in V2), intercepts irreversible requests, and records video, screenshots, HTTP traffic, actions, and agent messages for replayable scoring.
- **Example:** [ClawBench live leaderboard](https://claw-bench.com/leaderboard)

## 7. Terminal-Bench (`harbor-framework/terminal-bench`)
- **Name:** Terminal-Bench
- **GitHub ID:** `harbor-framework/terminal-bench`
- **URL:** https://github.com/harbor-framework/terminal-bench
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 1,352
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (containerized terminal tasks)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** evals, cli, python
- **Description:** The terminal-task benchmark coding agents now cite next to SWE-bench: hard, containerized terminal tasks scored end to end. Terminal-Bench 2.0 runs on the harbor evaluation framework; the 1.0 tasks live on in the org's terminal-bench-1 repo.
- **Example:** [Terminal-Bench leaderboard](https://www.tbench.ai/leaderboard)

## 8. WebVoyager (`MinorJerry/WebVoyager`)
- **Name:** WebVoyager
- **GitHub ID:** `MinorJerry/WebVoyager`
- **URL:** https://github.com/MinorJerry/WebVoyager
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 1,132
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (LMMs, screenshots, 15 sites)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** evals, vision
- **Description:** End-to-end web agent with LMMs: screenshots + actions on real sites; benchmark on 15 sites, GPT-4V for automatic eval.
- **Example:** [643 web tasks dataset](https://github.com/MinorJerry/WebVoyager/blob/main/data/WebVoyager_data.jsonl)

## 9. swe-smith (`SWE-bench/SWE-smith`)
- **Name:** swe-smith
- **GitHub ID:** `SWE-bench/SWE-smith`
- **URL:** https://github.com/SWE-bench/SWE-smith
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 857
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (50k+ instances, data gen)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** training, python
- **Description:** Data generation for SWE agents; 50k+ instances across 128 repos; used for SWE-agent-LM training.
- **Example:** [SWE-smith trajectories](https://huggingface.co/datasets/SWE-bench/SWE-smith-trajectories)

## 10. agent-qa (`vostride/agent-qa`)
- **Name:** agent-qa
- **GitHub ID:** `vostride/agent-qa`
- **URL:** https://github.com/vostride/agent-qa
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 847
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (web/mobile QA, memory, MCP)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `retry` (rank 2)
- **License Status:** `restricted (FSL-1.1-ALv2)`
- **Tags:** mcp, memory, sandbox, cli, typescript
- **Description:** Self-improving QA **harness** for web and mobile apps: natural-language tests, memory-backed self-healing, dashboard/CLI, MCP and skills support, plus sandboxed hooks for production regression checks.
- **Example:** [Natural-language QA harness](https://github.com/vostride/agent-qa#readme)

## 11. inspect_evals (`UKGovernmentBEIS/inspect_evals`)
- **Name:** inspect_evals
- **GitHub ID:** `UKGovernmentBEIS/inspect_evals`
- **URL:** https://github.com/UKGovernmentBEIS/inspect_evals
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 797
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (Inspect AI, UK gov)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `resumable` (rank 3)
- **License Status:** `open-source`
- **Tags:** evals, sandbox
- **Description:** UK AISI/Arcadia/Vector: GAIA and other evals in Inspect AI; level 1–3, sandboxed, tool-calling solvers.
- **Example:** [inspect SWE-bench eval](https://github.com/UKGovernmentBEIS/inspect_evals/blob/main/src/inspect_evals/swe_bench/README.md)

## 12. SWE-Gym (`SWE-Gym/SWE-Gym`)
- **Name:** SWE-Gym
- **GitHub ID:** `SWE-Gym/SWE-Gym`
- **URL:** https://github.com/SWE-Gym/SWE-Gym
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 782
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (training + eval, ICML)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** evals, training, python
- **Description:** Training and evaluation for SWE agents and verifiers (ICML 2025).
- **Example:** [SWE-Gym ICML 2025 paper](https://arxiv.org/abs/2412.21139)

## 13. ARC-AGI-2 (`arcprize/ARC-AGI-2`)
- **Name:** ARC-AGI-2
- **GitHub ID:** `arcprize/ARC-AGI-2`
- **URL:** https://github.com/arcprize/ARC-AGI-2
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 757
- **Complexity Tier:** `super simple` (rank 1) — super simple (task set)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** none
- **Description:** ARC Prize task set: grid-based abstraction/reasoning; public and private splits for generalization.
- **Example:** [ARC Prize leaderboard](https://arcprize.org/leaderboard)

## 14. arc-agi-benchmarking (`arcprize/arc-agi-benchmarking`)
- **Name:** arc-agi-benchmarking
- **GitHub ID:** `arcprize/arc-agi-benchmarking`
- **URL:** https://github.com/arcprize/arc-agi-benchmarking
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 365
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (runner, multi-provider)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `retry` (rank 2)
- **License Status:** `open-source`
- **Tags:** evals, provider-agnostic, python
- **Description:** Runner for ARC-AGI: multi-provider (OpenAI, Anthropic, Gemini, etc.), rate limits, retries, and scoring.
- **Example:** [o3 prompt example](https://github.com/arcprize/arc-agi-benchmarking/blob/main/docs/examples/prompt_example_o3.md)

## 15. VitaBench (`meituan-longcat/vitabench`)
- **Name:** VitaBench
- **GitHub ID:** `meituan-longcat/vitabench`
- **URL:** https://github.com/meituan-longcat/vitabench
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 192
- **Complexity Tier:** `complex` (rank 4) — complex (66 tools, cross-scenario — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** none
- **Description:** ICLR'26: 66 tools, real-world apps (delivery, travel, retail); 100 cross-scenario + 300 single-scenario tasks; adopted by Qwen/Seed.
- **Example:** [VitaBench paper](https://arxiv.org/abs/2509.26490)

## 16. AgencyBench (`GAIR-NLP/AgencyBench`)
- **Name:** AgencyBench
- **GitHub ID:** `GAIR-NLP/AgencyBench`
- **URL:** https://github.com/GAIR-NLP/AgencyBench
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 106
- **Complexity Tier:** `complex` (rank 4) — complex (32 scenarios, Docker, judges — product suite)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** evals, sandbox, python
- **Description:** Long-horizon agent benchmark: 32 scenarios, 138 tasks, ~1M tokens and ~90 tool calls; Docker sandbox and rubric-based + LLM judges.
- **Example:** [AgencyBench leaderboard](https://github.com/GAIR-NLP/AgencyBench#leaderboard)

## 17. letta-evals (`letta-ai/letta-evals`)
- **Name:** letta-evals
- **GitHub ID:** `letta-ai/letta-evals`
- **URL:** https://github.com/letta-ai/letta-evals
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 86
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (Letta-specific harness)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** memory, python
- **Description:** Eval harness for stateful Letta agents; configurable suites and grading (LLM or rule-based) so you can measure what you ship.
- **Example:** [LoCoMo memory benchmark](https://github.com/letta-ai/letta-leaderboard/blob/main/leaderboard/locomo/locomo_benchmark.py)

## 18. SUPER (`allenai/super-benchmark`)
- **Name:** SUPER
- **GitHub ID:** `allenai/super-benchmark`
- **URL:** https://github.com/allenai/super-benchmark
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 58
- **Complexity Tier:** `slightly complex` (rank 3) — slightly complex (ML/NLP repos, Docker)
- **Autonomy:** `headless` (rank 4)
- **Recovery:** `none` (rank 1)
- **License Status:** `open-source`
- **Tags:** sandbox, python
- **Description:** Agents that set up and run ML/NLP from GitHub repos; 45 expert problems, 152 masked tasks, 602 AutoGen tasks; Docker-based.
- **Example:** [SUPER EMNLP paper](https://arxiv.org/abs/2409.07440)

## 19. TRAIL (`patronus-ai/trail-benchmark`)
- **Name:** TRAIL
- **GitHub ID:** `patronus-ai/trail-benchmark`
- **URL:** https://github.com/patronus-ai/trail-benchmark
- **Category:** `evaluation` / Evaluation and benchmarking harnesses
- **Stars:** 25
- **Complexity Tier:** `mostly simple` (rank 2) — mostly simple (traces, Hugging Face)
- **Autonomy:** `n/a` (rank 0)
- **Recovery:** `n/a` (rank 0)
- **License Status:** `open-source`
- **Tags:** none
- **Description:** Trace reasoning and agentic issue localization; 148 long-context traces, 841 errors, 20+ error types; Hugging Face dataset.
- **Example:** [TRAIL dataset card](https://huggingface.co/datasets/PatronusAI/TRAIL)
