# agent-skills-eval

Zero-runtime-dependency evaluation framework for AI agent skill repositories adhering to the `agentskills.io` and `SKILL.md` conventions. Ships as a type-safe **TypeScript/Node.js CLI & SDK** (dual ESM + CJS) alongside the original pure-stdlib Python 3.11+ reference implementation.

Project site: [GitHub Pages project site](https://matt-degraffenreid.github.io/agent-skills-eval/) · [Quickstart guide](docs/quickstart.md)

Run against any skill repository using `--repo` (defaults to the current working directory).

## Features

- **Declarative contracts & 4-quadrant triggers** (`explicit`, `implicit`, `contextual`, `negative`) validated against built-in Draft 2020-12 JSON Schemas in [`schemas/eval/`](schemas/eval/).
- **Dual-layer grading:**
  - *Layer A (deterministic):* exit codes, commands, tool calls, file existence/regex, JSON paths, thrashing detection, token/duration budgets, plus implicit `no_leak` and `sandbox_no_escape` guards.
  - *Layer B (rubric judge):* structured LLM-as-a-judge evaluation with mandatory verbatim quote verification.
- **Blind side-by-side comparison:** seeded `A`/`B` anonymization, metadata redaction, and position-swap consistency checks.
- **Lift & ablation benchmarking:** isolated `with_skill` vs. `without_skill` arms, 95% Wilson CIs, exact McNemar & paired permutation tests, Pareto acceptance rules, and static HTML reports.
- **L1–L5 certification ladder:** automated maturity scoring (`Declared` → `Evaluated` → `Hardened` → `Supported` → `SOTA`) with SHA-256 pinning and 90-day freshness checks.
- **Closed-loop prompt tuning:** structured `SKILL.md` mutations with Pareto gating, holdout validation, and automatic rollback.

## Supported Repository Layouts

Pass `--repo <path>` before or after any subcommand:

1. **Single-skill:** `<repo>/SKILL.md` (`domain = default`)
2. **Flat:** `<repo>/skills/<skill>/SKILL.md` (`domain = default`)
3. **Multi-domain:** `<repo>/<domain>/skills/<skill>/SKILL.md`

Ephemeral run artifacts are written to `.eval-workspaces/` inside your current working directory (override with `--workspace-root`), leaving external `--repo` targets untouched. Built-in schemas always load from this repository's `schemas/eval/` directory.

## Quick Start (Node.js / TypeScript CLI & SDK)

Requires Node.js >= 20.0.0.

```bash
npm install -g @matt-degraffenreid/agent-skills-eval

# Validate bundled example suites (including L3 security checks)
agent-skills-eval validate --repo examples --strict --security

# Run offline replay benchmarks
agent-skills-eval run \
  --repo examples \
  --skill atomic-conventional-commits \
  --provider replay \
  --trials 1

# Score an external skill repository
agent-skills-eval score --repo /path/to/agent-skills --all --markdown
```

SDK usage (ESM or CommonJS):

```ts
import { runSkillEval, validateRepo } from '@matt-degraffenreid/agent-skills-eval';

const validation = validateRepo('./examples', { strict: true, security: true });
const { report } = await runSkillEval({
  root: './examples',
  skill: 'agent-authoring',
  workspaceRoot: './.eval-workspaces',
  providerConfig: { provider: 'replay' },
  trials: 1,
});
```

## Quick Start (Python Reference CLI)

For prerequisites, expected output, live provider commands, and troubleshooting, see [docs/quickstart.md](docs/quickstart.md).

```bash
# Validate bundled example suites (including L3 security checks)
python3 -B scripts/eval_skills.py validate --repo examples --strict --security

# Run offline replay benchmarks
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

# Score an external skill repository
python3 -B scripts/eval_skills.py score --repo /path/to/agent-skills --all --markdown
```

## Development & Tests

```bash
# TypeScript package (typecheck, dual ESM/CJS build, tests, tarball check)
npm install
npm run typecheck
npm run build
npm test
npm pack --dry-run

# Python reference implementation
python3 -B -m py_compile scripts/eval_skills.py scripts/eval_lib/*.py
python3 -B -m unittest discover -s tests -v
```

See [docs/evaluation-framework.md](docs/evaluation-framework.md) for the full specification, schema contracts, provider adapters, and certification rubric.

## License

Apache-2.0. See [LICENSE](LICENSE).
