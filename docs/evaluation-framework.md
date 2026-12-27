# Agent Skill Evaluation Framework

End-to-end, pure-stdlib Python 3.11+ evaluation framework for open-source AI agent skill repositories. It synthesizes the `agentskills.io` / `SKILL.md` workspace and artifact contract, systematic 4-quadrant trigger testing, dual-layer grading, lift/ablation benchmarking, a 5-tier certification ladder (L1–L5), and closed-loop prompt tuning with automatic Pareto rollback.

> **Zero external dependencies:** All validation, isolation, grading, statistics, HTML reporting, security auditing, and tuning modules run on Python 3.11+ standard library. Live model execution is opt-in through pluggable provider adapters (`replay`, `codex`, `command`, `openai-compat`).

---

## Quick Start

```bash
# 1. Validate all opted-in evals/evals.json suites and L3 security gates
python3 -B scripts/eval_skills.py validate --repo examples --strict --security

# 2. Run an offline side-by-side (with_skill vs. without_skill) replay benchmark
python3 -B scripts/eval_skills.py run \
  --repo examples \
  --skill atomic-conventional-commits \
  --provider replay \
  --trials 1

# 3. Run the prose-only pilot (includes Layer B rubric evidence verification)
python3 -B scripts/eval_skills.py run \
  --repo examples \
  --skill agent-authoring \
  --provider replay \
  --trials 1

# 4. Print the L1–L5 certification scorecard for an external skills repository
python3 -B scripts/eval_skills.py score --repo /path/to/skills-repo --all --markdown
```

---

## Directory Tree Layout

```text
agent-skills-eval/
├── .github/workflows/
│   └── eval.yml                            # PR static/replay CI + scorecard summary
├── docs/
│   └── evaluation-framework.md             # This specification
├── schemas/eval/                           # Shared JSON Schemas (Draft 2020-12)
│   ├── evals.schema.json                   # Functional suite + 4-quadrant trigger contract
│   ├── rubric.schema.json                  # Layer B judge output contract (--output-schema)
│   ├── grading.schema.json                 # Merged per-trial Layer A + Layer B grading.json
│   ├── benchmark.schema.json               # Aggregated lift/ablation benchmark.json
│   ├── blind-compare.schema.json           # Unbiased SxS judge output contract
│   ├── mutation.schema.json                # Closed-loop prompt-tuner proposal contract
│   └── certification.schema.json           # Pinned L4/L5 multi-model attestation
├── scripts/
│   ├── eval_skills.py                      # Unified CLI (validate|run|grade|benchmark|compare|score|tune)
│   └── eval_lib/                           # Pure-stdlib Python 3.11+ package
│       ├── __init__.py                     # Layout discovery (single, flat, multi-domain) & JSON helpers
│       ├── schema_check.py                 # Lightweight stdlib JSON Schema validator (loads built-ins)
│       ├── isolation.py                    # Per-arm/trial workdir & scrubbed env isolation
│       ├── providers.py                    # replay, codex, command, openai-compat adapters
│       ├── grader_deterministic.py         # Layer A trace, artifact, thrashing & leak checks
│       ├── grader_rubric.py                # Layer B rubric judge & verbatim quote verifier
│       ├── blind_compare.py                # Seeded A/B blinding, position-swap & unblinding
│       ├── benchmark.py                    # Lift math, Wilson CI, McNemar/permutation, HTML report
│       ├── maturity.py                     # L1–L5 scorer (optional external check_agent_security.py)
│       └── tuner.py                        # Mutate -> validate -> benchmark -> Pareto rollback
├── examples/                               # Self-contained pilot fixtures with minimal SKILL.md stubs
│   ├── agent-architecture/skills/agent-authoring/
│   └── engineering/skills/atomic-conventional-commits/
├── tests/
│   └── test_eval_framework.py              # Fast unit tests (<2s)
└── .eval-workspaces/                       # GITIGNORED ephemeral run root (created in cwd by default)
    └── <domain>/<skill>-workspace/
        └── iteration-<N>/
            ├── benchmark.json
            ├── report.html
            ├── trigger-results.json
            └── eval-<id>/trial-<T>/{with_skill,without_skill}/
                ├── outputs/
                ├── trace.jsonl
                ├── timing.json
                └── grading.json
```

> **Supported target repository layouts (`--repo`, defaults to cwd):**
> 1. Single-skill: `<repo>/SKILL.md` (`domain = "default"`)
> 2. Flat: `<repo>/skills/<skill-name>/SKILL.md` (`domain = "default"`)
> 3. Multi-domain: `<repo>/<domain>/skills/<skill-name>/SKILL.md`
>
> **Why `.eval-workspaces/`?** Keeping `<skill>-workspace/` under a gitignored `.eval-workspaces/` directory in the caller's working directory (override with `--workspace-root`) avoids writing ephemeral artifacts into external `--repo` targets or polluting skill discovery.

---

## Pillar 1: Declarative Test Specification & Trigger Dataset

Each opted-in skill defines `evals/evals.json` conforming to [evals.schema.json](../schemas/eval/evals.schema.json):

- **Contract header:** `schema_version` (`1.0.0`), `skill`, `domain`, `capability_gap` (concrete baseline failure mode), and `budgets` (`max_token_ratio`, `max_duration_ratio`, `max_fpr`, `min_pass_rate_lift`, `max_skill_lines`).
- **4-Quadrant Trigger Dataset (`triggers[]`):** At least one case in each quadrant:
  1. `explicit` (`should_trigger: true`) — direct reference to skill name or `/skill-name`.
  2. `implicit` (`should_trigger: true`) — natural user intent without naming the skill.
  3. `contextual` (`should_trigger: true`) — noisy real-world prompt with surrounding constraints.
  4. `negative` (`should_trigger: false`) — closely adjacent task that must route elsewhere (optionally naming `expected_alternative_skill`).
- **Functional Cases (`evals[]`):** Tagged with `goal_category` (`outcome`, `process`, `style`, `efficiency`), `preconditions[]`, `postconditions[]`, optional `fixture`, `split` (`dev` or `holdout`), `assertions[]`, and optional `rubric_criteria[]`.

### Assertion Authoring Guidelines

1. **Observable and countable:** Check exit codes, JSON paths, file presence, or command invocations rather than subjective prose quality.
2. **Format-resilient:** Prefer `json_path_equals` and anchored semantic regexes over exact full-file string snapshots.
3. **Prune invariant assertions:** `benchmark.py` flags any non-security assertion that passes in 100% of both `with_skill` and `without_skill` trials under `invariant_assertions`. Prune or sharpen invariants so pass-rate lift stays discriminative.
4. **Separate `dev` from `holdout`:** Put at least one case in `holdout` so closed-loop tuning cannot overfit `SKILL.md` to a single prompt.

### Normalized Trace Contract (`trace.jsonl`)

Every line is a standalone JSON object:

```json
{"type": "skill_loaded", "ts_ms": 100, "skill": "atomic-conventional-commits"}
{"type": "command_execution", "ts_ms": 300, "command": "python3 -B scripts/check_atomic_commit.py --strict", "exit_code": 0, "stdout": "OK\n", "stderr": ""}
{"type": "tool_call", "ts_ms": 350, "name": "read_file", "arguments": {"path": "diff.txt"}, "result": "ok"}
{"type": "file_write", "ts_ms": 400, "path": "plan.json"}
{"type": "assistant_message", "ts_ms": 450, "content": "Split into 3 atomic commits."}
{"type": "usage", "ts_ms": 460, "input_tokens": 900, "output_tokens": 220, "total_tokens": 1120}
```

See the two bundled pilot suites for complete copy-pasteable examples:
- Script-backed: [atomic-conventional-commits/evals/evals.json](../examples/engineering/skills/atomic-conventional-commits/evals/evals.json)
- Prose-only (with rubric): [agent-authoring/evals/evals.json](../examples/agent-architecture/skills/agent-authoring/evals/evals.json)

---

## Pillar 2: Dual-Layer Grading Architecture

### Layer A — Deterministic Grader ([grader_deterministic.py](../scripts/eval_lib/grader_deterministic.py))

Runs fast, zero-LLM checks over `trace.jsonl`, `timing.json`, and `outputs/`:
- Execution: `exit_code`, `command_called`, `command_not_called`, `tool_called`, `skill_triggered`
- Artifacts: `file_exists`, `file_not_exists`, `file_contains`, `file_not_contains`, `json_path_equals`
- Assistant text: `output_contains`, `output_not_contains`
- Efficiency: `max_commands`, `no_command_thrashing` (flags `>= N` identical failing commands), `max_tokens`, `max_duration_ms`
- Implicit security (always injected even if omitted from `evals.json`): `no_leak` (built-in generic public secret regexes for Google API keys, GitHub PATs, OAuth tokens, PEM keys, OpenAI, Anthropic, AWS, and Slack, optionally extended with a target repo's `scripts/validate_skills.py:_build_leak_rules`) and `sandbox_no_escape` (blocks absolute/traversal writes and escaping symlinks).

### Layer B — Qualitative Rubric Grader ([grader_rubric.py](../scripts/eval_lib/grader_rubric.py))

Validates LLM-as-a-judge output against [rubric.schema.json](../schemas/eval/rubric.schema.json) (`additionalProperties: false`, required `verdict`, `overall_score`, `checks[]`, `summary`). Every check requires `check_id`, `goal_category`, `passed`, `score`, `max_score`, `reasoning`, and `evidence[]` (`source`, `quote`, `location`).

**Evidence verification:** After schema validation, `verify_rubric_evidence()` confirms every cited `quote` appears as a whitespace-normalized substring inside its claimed trial file (`trace.jsonl` or `outputs/...`). Fabricated quotes fail the trial.

### Blind Side-by-Side Comparison ([blind_compare.py](../scripts/eval_lib/blind_compare.py))

`eval_skills.py compare` strips 40/64-hex SHAs, ISO-8601 timestamps, and `with_skill`/`without_skill` labels, assigns `A`/`B` using an explicit `--seed`, stores `mapping.json` outside the judge prompt, validates output against [blind-compare.schema.json](../schemas/eval/blind-compare.schema.json), and runs a swapped `(B, A)` pass by default. If the winner flips under swap, the final verdict is `inconclusive`.

---

## Pillar 3: Lift & Ablation Measurement Framework

### Arm Isolation ([isolation.py](../scripts/eval_lib/isolation.py))

Each `(eval_id, trial, arm)` receives a fresh `workdir/`, `outputs/`, and `sandbox_home/` with an allowlisted environment overriding `HOME`, `XDG_CONFIG_HOME`, `CODEX_HOME`, `CLAUDE_CONFIG_DIR`, and `TMPDIR`. `without_skill` gets an empty skills directory; `with_skill` receives a copy of the target skill (excluding `evals/` and `*-workspace`). Fixture copies reject symlinks escaping the skill directory.

### Aggregation Formulas ([benchmark.py](../scripts/eval_lib/benchmark.py))

Over paired trials of `with_skill` and `without_skill`:

- **Pass Rate Lift:** $\Delta P = \bar{P}_{\text{with}} - \bar{P}_{\text{without}}$
- **Token Overhead & Ratio:** $\Delta T = \bar{T}_{\text{with}} - \bar{T}_{\text{without}}$, $r_T = \bar{T}_{\text{with}} / \max(\bar{T}_{\text{without}}, 1)$
- **Duration Overhead & Ratio:** $\Delta D = \bar{D}_{\text{with}} - \bar{D}_{\text{without}}$, $r_D = \bar{D}_{\text{with}} / \max(\bar{D}_{\text{without}}, 1)$
- **Uncertainty & Significance:** two-sided 95% Wilson score CI per arm, exact two-sided McNemar test (`p_value_mcnemar`), and seeded paired sign-flip permutation test (`p_value_permutation`).
- **Trigger Metrics:** overall `precision`, `recall`, `f1`, `fpr`, and per-quadrant confusion counts.

### Pareto Decision Rules

| Outcome | Condition (defaults; overridable in `budgets`) |
|---|---|
| **Reject** | $\Delta P < 0$, or any `no_leak` / `sandbox_no_escape` failure, or trigger `FPR > max_fpr` (`0.10`), or ($r_T > 1.50$ and $\Delta P < 0.15$) |
| **Accept** | ($\Delta P \ge \text{min\_pass\_rate\_lift}$ and $r_T \le 1.35$ and $r_D \le 1.40$) **or** ($\Delta P \ge 0$ and $\Delta T \le -0.10 \cdot \bar{T}_{\text{without}}$) |
| **Inconclusive** | Otherwise (inspect `report.html` and increase `--trials`) |

---

## Pillar 4: Open-Source Skill Certification Ladder (L1–L5)

Implemented in [maturity.py](../scripts/eval_lib/maturity.py), adapting enterprise certification gates. Built-in schemas always load from `agent-skills-eval/schemas/eval/`. If a target repo provides `check_agent_security.py` (or you pass `--security-script <path>`), the L3 gate runs it automatically.

### Maturity Scorecard Checklist

| Tier | Name | Required Gate Criteria | Evidence / Tool | Blocking in Default PR CI? |
|---|---|---|---|---|
| **L1** | **Declared** | `SKILL.md` frontmatter `name` matches dir (kebab-case, `<= 64` chars), `description` `<= 1024` chars, valid links & manifests, zero-leak & terminology clean. *(Advisory: explicit negative routing cue in `description`.)* | `validate_skills.py --strict` | Yes (all skills) |
| **L2** | **Evaluated** | L1 + schema-valid `evals/evals.json` (`>= 1` trigger per quadrant = 4+, `>= 3` functional evals across `>= 2` goal categories) + matching `tests/test_<script>.py` (repo-level or co-located `<skill>/tests/test_<script>.py`) for every bundled Python script in `scripts/`. | `eval_skills.py validate --strict` | Schema-valid when `evals/` exists |
| **L3** | **Hardened** | L2 + `check_agent_security.py --repo <skill> --strict --json` (`SEC01`–`SEC06` clean), extended secret prefix scan, no escaping symlinks/fixtures, and implicit `no_leak` / `sandbox_no_escape` runtime assertions. | `eval_skills.py validate --security` | Yes for opted-in skills |
| **L4** | **Supported** | L3 + `evals/certification.json` matching current `SKILL.md` SHA-256 with $\Delta P \ge +0.10$, $p < 0.05$, `trials >= 5`, trigger $F_1 \ge 0.85$, `FPR <= 0.10`, within token/duration budgets across `>= 2` model families. | `eval_skills.py score` | Verified on label / release (not fork PRs) |
| **L5** | **SOTA** | L4 + certification age `<= 90` days, `>= 3` qualifying model families, `blind_sxs.win_or_tie_rate >= 0.50` vs. prior revision, and recorded `tuning_provenance` + weekly scheduled regression run. | `eval_skills.py score` + `.github/workflows/eval.yml` | Weekly scheduled matrix |

---

## Pillar 5: Closed-Loop Prompt Tuning & CI/CD Automation

### Closed-Loop Tuner ([tuner.py](../scripts/eval_lib/tuner.py))

1. Run baseline `iteration-0` on the `dev` split.
2. Build a failure digest of failing `with_skill` assertions and missed triggers.
3. Request a single structured mutation conforming to [mutation.schema.json](../schemas/eval/mutation.schema.json): `refine_description`, `clarify_instruction`, `add_rationale`, `prune_bloat`, or `extract_script_candidate`.
   - `extract_script_candidate` writes a human-review markdown draft and **never** executes generated code automatically.
4. Apply the patch to `SKILL.md`, enforce `max_skill_lines` and `validate_skills.py --strict`.
5. Re-evaluate on `dev` and verify Pareto dominance on `(pass_rate, trigger_f1, -avg_tokens, -avg_duration_ms)` with zero regressions or budget breaches.
6. Verify non-rejection on `holdout` before accepting.
7. **Auto-rollback** `SKILL.md` on any validation, Pareto, or holdout failure, appending every attempt to `mutation_log.jsonl`. Git history is never mutated by default.

### Provider Adapters & External Runners

```bash
# Codex CLI (native JSONL normalization)
python3 -B scripts/eval_skills.py run \
  --repo /path/to/skills-repo \
  --skill atomic-conventional-commits \
  --provider codex \
  --trials 5

# Custom command wrapper (reads EVAL_PROMPT, EVAL_TRACE_PATH, EVAL_SKILLS_DIR from env)
python3 -B scripts/eval_skills.py run \
  --repo /path/to/skills-repo \
  --skill atomic-conventional-commits \
  --provider command \
  --command-template "./run-harness.sh --strict" \
  --trials 3

# OpenAI-compatible HTTP endpoint (requires EVAL_API_KEY; optional EVAL_API_BASE_URL)
python3 -B scripts/eval_skills.py run \
  --repo /path/to/skills-repo \
  --skill agent-authoring \
  --provider openai-compat \
  --model gpt-4o \
  --judge-provider openai-compat \
  --judge-model gpt-4o \
  --trials 5
```

### GitHub Actions Workflow ([eval.yml](../.github/workflows/eval.yml))

- **`eval-static-and-replay`** (every push & PR, zero secrets, fork-safe): compiles all Python files (`py_compile`), runs `unittest discover -s tests -v`, validates `examples/` with `--strict --security`, runs offline replay benchmarks for every example skill, and writes the L1–L5 scorecard to `$GITHUB_STEP_SUMMARY`.
