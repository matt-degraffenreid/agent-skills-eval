# Quickstart for `agent-skills-eval`

This guide shows skill authors and repository maintainers how to validate an
evaluation suite, run an offline replay benchmark, and score a skill repository
from a local checkout.

**Scope:** Local setup, bundled replay benchmarks, maturity scoring, and
optional live provider execution.

**Out of scope:** Authoring custom `SKILL.md` rubrics from scratch, configuring
CI runners, and closed-loop prompt tuning. See the
[evaluation framework specification](evaluation-framework.md) for those topics.

## Prerequisites

Before you start, confirm that your environment meets these requirements:

- **Python 3.11 or later:** The framework uses the Python standard library only
  and requires no third-party packages or virtual environment.
- **Git:** Used to clone the repository.
- **Optional: Live provider credentials:** Required only for the final step when
  you run the `codex`, `command`, or `openai-compat` provider. Offline replay
  requires no network access or API keys.

## Clone and verify the repository

Run these commands from a directory where you store local repositories to clone
`agent-skills-eval`, compile the modules, and run the 26 unit tests:

```bash
git clone https://github.com/matt-degraffenreid/agent-skills-eval.git
cd agent-skills-eval
python3 -B -m py_compile scripts/eval_skills.py scripts/eval_lib/*.py
python3 -B -m unittest discover -s tests -v
```

Passing `-B` stops Python from writing bytecode on import during unit tests and
CLI runs. The `py_compile` check writes `.pyc` files under `__pycache__/`, which
`.gitignore` excludes. All 26 tests finish without network calls.

## Validate bundled example suites

Run the `validate` command against `examples/` with `--strict` and `--security`
to check Draft 2020-12 JSON Schema compliance, symlink containment, and extended
secret rules:

```bash
python3 -B scripts/eval_skills.py validate --repo examples --strict --security
```

The command prints the validation summary for both bundled example skills:

```text
Validated 2 skill eval suite(s).
  [PASS] agent-architecture/agent-authoring
  [PASS] engineering/atomic-conventional-commits
```

## Run an offline replay benchmark

Execute `with_skill` and `without_skill` arms using the default `replay`
provider. This provider plays back recorded traces under `evals/replay/` and
evaluates every deterministic assertion, optional rubric fixture, and trigger
record.

Run the script-backed and prose-only example suites:

```bash
python3 -B scripts/eval_skills.py run \
    --repo examples \
    --skill atomic-conventional-commits \
    --provider replay \
    --trials 1

python3 -B scripts/eval_skills.py run \
    --repo examples \
    --skill agent-authoring \
    --provider replay \
    --trials 1
```

Each invocation prints a one-line Pareto decision and the path to the generated
HTML report. For `atomic-conventional-commits`, the summary resembles this
output:

```text
[ACCEPT] engineering/atomic-conventional-commits with=100.00% without=0.00% delta=+100.00% tokens=1.1371x f1=1.0 fpr=0.0
Report: .eval-workspaces/engineering/atomic-conventional-commits-workspace/iteration-1/report.html
```

The CLI writes ephemeral run outputs to `.eval-workspaces/` inside your current
working directory, which `.gitignore` excludes. Pass `--workspace-root` to pick
another output directory. The external `--repo` target remains unmodified.

Open `report.html` in a browser or inspect the generated directory layout:

```text
.eval-workspaces/
  engineering/
    atomic-conventional-commits-workspace/
      iteration-1/
        benchmark.json
        report.html
        trigger-results.json
        eval-split_mixed_diff/
          trial-1/
            without_skill/
            with_skill/
```

## Score a skill repository

Run `score` to assign an `L0` through `L5` certification tier to every skill in
a repository. The CLI automatically detects single-skill (`SKILL.md`), flat
(`skills/SKILL_NAME/SKILL.md`), and multi-domain
(`DOMAIN_NAME/skills/SKILL_NAME/SKILL.md`) layouts.

To score the bundled examples and emit a Markdown scorecard, run this command:

```bash
python3 -B scripts/eval_skills.py score --repo examples --all --markdown
```

The scorecard lists the achieved tier, whether the skill description includes an
explicit negative-routing cue, and the first blocker for the next gate:

```text
## Skill Certification Scorecard (L1-L5)

Total: **2** | L3: **2**

| Domain | Skill | Tier | Neg Cue | Next Gate Blocker |
|---|---|---|---|---|
| `agent-architecture` | `agent-authoring` | **L3** (Hardened) | yes | L4: Missing evals/certification.json |
| `engineering` | `atomic-conventional-commits` | **L3** (Hardened) | yes | L4: Missing evals/certification.json |
```

To score another repository on disk, pass its path to `--repo`:

```bash
python3 -B scripts/eval_skills.py score \
    --repo SKILLS_REPO_PATH \
    --all \
    --markdown
```

Replace `SKILLS_REPO_PATH` with the absolute or relative path to the target
skill repository.

## Optional: Run with a live provider

Once your offline fixtures pass, run a skill against a live execution backend.
Choose the command that matches your provider and replace the uppercase
placeholders before running.

To run with the OpenAI Codex CLI (`codex exec --json --skip-git-repo-check`,
300 s timeout), export `OPENAI_API_KEY`, `OPENAI_BASE_URL`, or `CODEX_API_KEY`
and run:

```bash
python3 -B scripts/eval_skills.py run \
    --repo SKILLS_REPO_PATH \
    --skill SKILL_NAME \
    --provider codex \
    --model MODEL_NAME \
    --trials 3
```

To run an external harness without a shell (300 s timeout, parsed with
`shlex.split`), pass `--command-template`:

```bash
python3 -B scripts/eval_skills.py run \
    --repo SKILLS_REPO_PATH \
    --skill SKILL_NAME \
    --provider command \
    --command-template "HARNESS_COMMAND" \
    --trials 3
```

To run directly against an OpenAI-compatible chat-completions endpoint (120 s
timeout, `temperature: 0`), supply `EVAL_API_KEY` and `--model`:

```bash
EVAL_API_KEY="PROVIDER_API_KEY" \
    python3 -B scripts/eval_skills.py run \
    --repo SKILLS_REPO_PATH \
    --skill SKILL_NAME \
    --provider openai-compat \
    --model MODEL_NAME \
    --trials 3
```

Replace these placeholders with your values:

- `SKILLS_REPO_PATH`: Path to the skill repository root.
- `SKILL_NAME`: Skill directory name or `DOMAIN_NAME/SKILL_NAME` identifier.
- `MODEL_NAME`: Model identifier accepted by your provider.
- `HARNESS_COMMAND`: Executable and arguments that emit normalized JSONL trace
  events to stdout or `EVAL_TRACE_PATH`.
- `PROVIDER_API_KEY`: Bearer token for the OpenAI-compatible endpoint. Set
  `EVAL_API_BASE_URL` to override the default endpoint
  (`https://api.openai.com/v1/chat/completions`). The adapter refuses non-HTTPS
  remote endpoints and permits plain HTTP only for `127.0.0.1`, `localhost`, and
  `::1`.

## Troubleshoot common issues

Check these fixes if a command exits with a non-zero status:

- **`--repo must be an existing directory`:** Verify that the path passed to
  `--repo` exists and points to a directory rather than a single `SKILL.md`
  file.
- **`Unknown skill`:** Confirm that the target directory contains `SKILL.md` in
  one of the three supported layouts, or pass the full `DOMAIN_NAME/SKILL_NAME`
  string when two domains share a skill name.
- **`Invalid eval suite`:** Run `validate --skill SKILL_NAME --repo
  SKILLS_REPO_PATH` to inspect exact schema errors against
  `schemas/eval/evals.schema.json`.
- **`Refusing non-HTTPS remote endpoint`:** Update `EVAL_API_BASE_URL` to use
  `https://`, or bind your test server to a loopback address (`127.0.0.1`,
  `localhost`, or `::1`).
- **Exit code `1` from `run`:** The `run` subcommand returns `1` when the Pareto
  decision is `reject` (for example, negative pass-rate lift, a `no_leak` or
  `sandbox_no_escape` failure, or a false-positive rate above `0.10`). Inspect
  `benchmark.json` in the iteration directory for the exact reason.

## Next steps

Continue exploring the framework with these resources:

- Read the [evaluation framework specification](evaluation-framework.md) for
  full statistical formulas, Pareto acceptance rules, and Layer B rubric judge
  configuration.
- Browse the [Draft 2020-12 JSON Schemas](../schemas/eval/) to author a suite
  contract (`evals.schema.json`) or attestation (`certification.schema.json`).
- Inspect the [bundled GitHub Actions workflow](../.github/workflows/eval.yml)
  for a fork-safe, zero-secret static validation and replay job.
- Open the [interactive project site](https://matt-degraffenreid.github.io/agent-skills-eval/)
  for a compact CLI, provider, assertion, and certification reference.
