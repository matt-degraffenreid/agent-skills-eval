# Batch Evaluation Results: `03-coding-agent-products-part2`

- **Batch ID:** `03-coding-agent-products-part2`
- **Category:** `coding-agent-products` — Coding agent products (IDEs, CLIs, full suites) (part2)
- **Total Evaluated:** `16`
- **Verdict Counts:** `ADOPT`: 1 | `ABSORB`: 7 | `REJECT`: 8
- **Baseline:** `.audit/repo-profile.md` (`@degraffenreid.io/agent-skills-eval`, Apache-2.0, zero-dep TypeScript/Node `>=20` + pure-stdlib Python `3.11+` mirror)
- **Pass 1 / Pass 2 Verification:** All 16 repositories checked live via `gh repo view` / `gh api` (note live corrections vs. catalog snapshot: `Kilo-Org/kilocode` is MIT and now ships `packages/kilo-sandbox` + `packages/http-recorder`; `1jehuang/jcode` is MIT; `PrimeIntellect-ai/prime-agent` is MIT and Rust; `NanmiCoder/cc-haha` is `cc-haha Community Source License 1.1`; `HarnessLab/claw-code-agent` is unlicensed with `fastapi`/`uvicorn`/`pydantic` deps; `yylo-dev/yylo` is Rust; `RooCodeInc/Roo-Code` is archived; `proliferate-ai/proliferate` returns HTTP 404).

---

### 1. Kilo Code (`Kilo-Org/kilocode`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three concrete TypeScript mechanisms inside its MIT monorepo (not adoptable as packages because they are private workspace packages tied to Effect 4 beta): (1) cross-platform OS process sandboxing (`darwin` Seatbelt / `linux` Bubblewrap) paired with a Unix-socket-bridged `127.0.0.1:3128` TCP relay that inspects TLS ClientHello SNI against an explicit `allowedHosts` egress allowlist; (2) canonical HTTP/WebSocket VCR cassette recording that deep-sorts JSON request keys for deterministic matching and automatically scrubs auth headers, query secrets, regex secret patterns, and secret env values before persisting cassettes; and (3) token-budgeted session compaction with overflow recovery.
- **Where to Look:** `https://github.com/Kilo-Org/kilocode` — `packages/kilo-sandbox/src/backend.ts`, `packages/kilo-sandbox/src/bubblewrap.ts`, `packages/kilo-sandbox/src/seatbelt.ts`, `packages/kilo-sandbox/src/kilo-sandbox-network-relay.ts`, `packages/kilo-sandbox/src/proxy.ts`, `packages/kilo-sandbox/src/tls-client-hello.ts`; `packages/http-recorder/src/cassette.ts`, `packages/http-recorder/src/matching.ts`, `packages/http-recorder/src/redaction.ts`, `packages/http-recorder/src/recorder.ts`; `packages/opencode/src/session/compaction.ts`
- **Target Module in Our Repo:** `src/isolation.ts` (Bubblewrap/Seatbelt + SNI egress relay), `src/providers.ts` (canonical `--record`/replay VCR cassettes with automatic secret redaction), and `src/grader-rubric.ts` / `src/blind-compare.ts` (token-aware trace compaction replacing hard char truncation).

### 2. Roo Code (`RooCodeInc/Roo-Code`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Archived upstream VS Code extension (`isArchived: true`, Apache-2.0, shut down in favor of hosted Roomote) with host-only execution and no lifecycle hooks; its context-condensing and sandbox/VCR capabilities are superseded by active MIT successor `Kilo-Org/kilocode`.

### 3. jcode (`1jehuang/jcode`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three MIT-licensed mechanisms directly closing schema, safety, and policy gaps: (1) a 3-layer provider JSON Schema compatibility system (`Prevention`: per-provider accepted-keyword allowlist dropping unknown constructs before sending; `Recovery`: parsing HTTP 400 rejection text into the offending keyword and retrying; `Memory`: persisting learned provider quirks across runs); (2) a zero-network, deterministic stage-1 shell command risk classifier (`RiskLevel::Safe`/`Confirm`) that scores blast radius and reversibility (`find -delete`, `shred`, `truncate`, `dd`, `>file`) instead of brittle command-name denylists; and (3) an immutable session-creation tool allowlist ceiling (`read_only` intersected with `tool_allowlist`) that persists across resume/fork and cannot be widened mid-run.
- **Where to Look:** `https://github.com/1jehuang/jcode` — `crates/jcode-schema-dialect/src/lib.rs` (`dialect.rs`, `registry.rs`, `rejection.rs`, `quirks.rs`), `crates/jcode-command-risk/src/lib.rs` (`tokenize.rs`, `paths.rs`, `gate.rs`), and `docs/HARNESS_TOOL_POLICY.md`
- **Target Module in Our Repo:** `src/providers.ts` & `src/schema-check.ts` (self-healing provider JSON Schema dialect sanitization for `response_format` and tool schemas), `src/grader-deterministic.ts` (blast-radius shell command safety assertions), and `src/isolation.ts` (immutable per-trial tool policy ceilings).

### 4. Prime Agent (`PrimeIntellect-ai/prime-agent`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Continual Harness structured trajectory refinement with append-only audit ledger and ID-addressed rollback (MIT-licensed Rust workspace, despite `typescript` catalog tag): separates an immutable base prompt from typed editable `HarnessEntry` artifacts (`prompt`, `memory`, `skill`, `subagent`), queues refinement strictly for turn boundaries (never mid-turn), emits structured `Create`/`Update`/`Delete` proposals validated before atomic application under `refine_<timestamp>` IDs, records every applied edit and rollback in `refinement_history.jsonl`, and supports explicit `rollback_id` reversion. Also defines an opt-in review-evidence protocol distinguishing data loaded in memory vs. bounded slices emitted as evidence vs. rows checked by explicit programmatic predicates.
- **Where to Look:** `https://github.com/PrimeIntellect-ai/prime-agent` — `crates/pa-core/src/refinement/mod.rs`, `crates/pa-core/src/refinement/planner.rs`, `crates/pa-core/src/refinement/executor.rs`, `skills/refine/SKILL.md`, and `skills/rlm-review-evidence/SKILL.md`
- **Target Module in Our Repo:** `src/tuner.ts` (structured multi-edit refinement proposals, rejected/applied mutation history ledger, and ID-addressed rollback instead of greedy in-place 1-edit `SKILL.md` mutation) and `src/grader-rubric.ts` (explicit evidence-slice attribution for judge verification).

### 5. Orchestrator (`OrchestratorInc/agent-orchestrator`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Multi-surface PR-fleet supervisor (Go backend + Electron desktop + iOS/Android apps, Apache-2.0) built for routing GitHub PR reviews, merge conflicts, and CI failures across coding agents; its Go-coupled CLI bindings (`backend/internal/adapters/`) add product-suite sprawl without unique skill-eval or sandboxing patterns over lighter TS/ACP designs.

### 6. eigent (`eigent-ai/eigent`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Bloated Electron desktop multi-agent workforce GUI suite ("Open Source Cowork", Apache-2.0, built on CAMEL-AI with Electron + Python backend) targeting general desktop research and office workflows rather than skill evaluation, sandboxing, or zero-dep CLI/SDK harnesses.

### 7. cc-haha (`NanmiCoder/cc-haha`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Bloated local desktop workspace product suite (skills marketplace, desktop pets, Computer Use, WeChat/Feishu/DingTalk/Telegram/WhatsApp bridges) under a custom non-OSI source-available license (`cc-haha Community Source License 1.1` with a "No Claude" clause) incompatible with Apache-2.0.

### 8. Empryo (`proxysoul/Empryo`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Source-available commercial coding agent (`Empryo License 1.0` for v3 and `BUSL-1.1` for SoulForge v2, both incompatible with Apache-2.0) focused on tree-sitter/AST/LSP symbol editing rather than skill evaluation, sandboxing, or prompt tuning.

### 9. Tianshu Harness (`Primordial-Order/Tianshu-harness`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three Apache-2.0 TypeScript harness mechanisms directly closing progressive-disclosure, grading, and checkpointing gaps (not adoptable directly due to hard Node `24.22.1+`/`26.12.1+` gate and native `better-sqlite3`/`esbuild` dependencies): (1) two-tier progressive `SKILL.md` loader injecting only skill `name` + `description` into a cache-safe volatile discovery block (Tier 1) and loading full `SKILL.md` bodies on demand via a `skill` tool without silent 4k/8k truncation (Tier 2); (2) pure-function freshness-aware claim-to-evidence auditing (`claim-audit.ts`) that reconciles completion claims ("all tests pass", "typecheck clean") against `TaskLedgerEvent` timestamps, failing closed if any source/test file mutated after the last verification run (while ignoring docs/README edits) and enforcing claim-type parity (typecheck cannot satisfy a test-pass claim); and (3) pre-edit git checkpointing with cross-session ownership guards so concurrent sessions on one branch never clobber each other's files.
- **Where to Look:** `https://github.com/Primordial-Order/Tianshu-harness` — `src/skills/skill-loader.ts`, `src/agent/claim-audit.ts`, `src/agent/checkpoint.ts`, and `README.en.md` (`## How CVM Works`)
- **Target Module in Our Repo:** `src/providers.ts` & `src/isolation.ts` (progressive `SKILL.md` Tier 1/2/3 loading replacing flat full-body dumps), `src/grader-deterministic.ts` (freshness-gated claim/verification trajectory assertions), and `src/tuner.ts` (concurrency-safe checkpoint/rollback).

### 10. AgentBox (`madarco/agentbox`)
- **Verdict:** `ADOPT`
- **Confidence:** `Medium`
- **Integration Surface:** Optional external CLI sandbox runner (`@madarco/agentbox`: `agentbox create`, `agentbox claude|codex|opencode`, `agentbox checkpoint` / `--snapshot`) invoked out-of-process from `src/isolation.ts` / `src/providers.ts` (or wired through the existing `provider=command` argv template).
- **License & Stack Compatibility:** Live-verified `MIT` license (fully Apache-2.0 compatible); TypeScript/Node CLI executed out-of-process so it adds zero runtime dependencies to `agent-skills-eval`'s core package (note: AgentBox itself requires Node `>=22.12` and Docker/OrbStack or a cloud sandbox provider such as E2B, Daytona, Hetzner, Vercel, or DigitalOcean).
- **Replaces / Adds:** Closes Priority Gap #1 (Sandboxing) and Gap #3 (Checkpointing) by adding container/VM-level isolation (`packages/sandbox-docker/src/create.ts` running in-container `git worktree add` against bind-mounted `.git/`, plus `packages/sandbox-vz/`, `packages/sandbox-e2b/`, `packages/sandbox-daytona/`), image-based checkpoint capture/restore (`packages/sandbox-docker/src/checkpoint.ts`), and an in-box CONNECT credential-isolating split-proxy (`packages/sandbox-core/src/llm-split-proxy.ts`) that keeps real API keys off the sandbox environment using HMAC-SHA256-derived proxy credentials — upgrading `src/isolation.ts` and `src/providers.ts` beyond host-level directory/env scrubbing.
- **Adoption Risk:** Requires Docker (~1 GB `agentbox/box:dev` base image built on first run) or paid cloud provider accounts, enforces Node `>=22.12` (newer than our Node `>=20` floor), and routes box creation through a local hub daemon (`POST /api/v1/boxes`), making it heavier than native OS sandboxes (Bubblewrap/Seatbelt) for high-fan-out unit evaluations.

### 11. claw-code-agent (`HarnessLab/claw-code-agent`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Unlicensed repository (no `LICENSE` file or `pyproject.toml` license field, incompatible with Apache-2.0), contradicts its "zero external dependencies" claim (`fastapi`, `uvicorn`, `pydantic` declared in `pyproject.toml`), and provides only host-level CLI permission flags (`--allow-write`/`--allow-shell`) without genuine sandboxing or novel patterns unavailable in MIT/Apache-2.0 repos.

### 12. Proliferate (`proliferate-ai/proliferate`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Repository returns HTTP 404 on GitHub (`Could not resolve to a Repository` on live check, unverifiable); catalog notes also recorded an AGPL-3.0 self-hosted multi-service control plane (Caddy + Postgres + API) incompatible with Apache-2.0 and oversized for a zero-dep eval harness.

### 13. rpi (`bigfish1913/pi-rust`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three clean MIT-licensed runtime primitives directly transferable to our TypeScript/Python harness: (1) a shared `strict_schema` transformer (`strict_schema.rs`) that rewrites tool/structured-output JSON Schemas for OpenAI/Anthropic `strict: true` (injecting `additionalProperties: false` and failing cleanly before HTTP 400 on unsupported keywords like `$ref`/`allOf`/`oneOf`/`patternProperties`); (2) a pure `ProgressState<F>` durable frame reducer (`rpi-durable`) decoupling sequence numbering, ACK-before-live-state-update, and lane-scoped terminal proofs from pluggable JSONL/SQLite storage so crash recovery loads only post-checkpoint deltas; and (3) a deterministic scripted offline streaming provider (`faux.rs`) supporting text/thinking/tool-call blocks, abort tokens, and token-usage accounting without network calls.
- **Where to Look:** `https://github.com/bigfish1913/pi-rust` — `crates/rpi-ai/src/strict_schema.rs`, `crates/rpi-durable/src/storage/jsonl.rs`, `crates/rpi-durable/src/storage/sqlite.rs`, `docs/architecture/native-durable-session.md`, and `crates/rpi-ai/src/providers/faux.rs`
- **Target Module in Our Repo:** `src/providers.ts` & `src/schema-check.ts` (strict-subset JSON Schema sanitizer for `response_format` judge/tuner calls and deterministic scripted offline streaming test provider) and `src/evaluator.ts` (ACK-gated JSONL/SQLite checkpointing and delta resume without wiping `trialDir`).

### 14. Orbi (`orbi-build/orbi`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** AGPL-3.0 license (verified in `LICENSE`, incompatible with Apache-2.0 library/code reuse) and narrowly scoped to `systemd`/`launchd` timer-driven GitHub-issue-to-PR-to-release automation on top of Pi with no novel skill-eval, sandboxing, or prompt-tuning mechanism.

### 15. intentic (`intentic/intentic`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three MIT-licensed TypeScript packages with clean zero/low-dep boundaries: (1) `acp-events` — pure-function Agent Client Protocol (`session/update`) and versioned vendor CLI dialect translator that normalizes heterogeneous coding-agent outputs into uniform trace frames, tool cards, and a per-process token/USD `usageLedger`; (2) `privacy-detect` — zero-model, zero-network sensitive-data detector combining checksum-validated ID/card detectors and contextual name rules through a single unified `createGate` that avoids masking code identifiers; and (3) `gate` — a zero-schema-library CI gate exit-code contract strictly separating `pass` (`0`), `fail` (`1`), `blocked` (configurable), and infrastructure/timeout errors (`2`, never conflated with an eval verdict).
- **Where to Look:** `https://github.com/intentic/intentic` — `_sandbox/acp-events/README.md`, `_sandbox/acp-events/src/events.ts`, `_sandbox/acp-events/src/usage.ts`, `_sandbox/acp-events/src/tool-cards.ts`; `_sandbox/privacy-detect/README.md`, `_sandbox/privacy-detect/src/detect.ts`, `_sandbox/privacy-detect/src/checksums.ts`; `_sandbox/gate/README.md`, `_sandbox/gate/src/cli.ts`
- **Target Module in Our Repo:** `src/providers.ts` & `src/benchmark.ts` (ACP/vendor-dialect trace & USD cost normalization), `src/grader-deterministic.ts` & `src/blind-compare.ts` (checksum-validated leak/PII detection beyond 8 regexes), and `src/cli.ts` (distinct CI exit codes for eval failure vs. runner/timeout failure).

### 16. YYLO (`yylo-dev/yylo`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three zero-dependency MIT Rust patterns directly addressing caching, shadow-worktree mutation, and path/command safeguards (live repo is Rust despite `typescript` catalog tag): (1) Merkle path-closure validation receipts (`receipt.rs`) computing a deterministic SHA-256 key over command, cwd, toolchain version, and batched `git cat-file --batch-check` blob/tree OIDs of declared `input_paths` for 0 ms cache hits when inputs are unchanged; (2) zero-checkout candidate merge verification (`merge.rs`) using `git merge-tree --write-tree` to validate mutations without dirtying the working tree; and (3) cross-platform (case-insensitive on APFS/NTFS) deterministic `Allow`/`Confirm`/`Deny` glob matching (`safeguards.rs`) over normalized full paths and basenames.
- **Where to Look:** `https://github.com/yylo-dev/yylo` — `yylo-flow-rs/src/receipt.rs`, `yylo-flow-rs/src/merge.rs`, and `yylo-cli/src/safeguards.rs`
- **Target Module in Our Repo:** `src/evaluator.ts` (Merkle/OID content-addressed eval result caching keyed on skill + case input hashes), `src/tuner.ts` (zero-checkout shadow validation of candidate `SKILL.md` mutations instead of live in-place edits), and `src/grader-deterministic.ts` / `src/isolation.ts` (case-aware path/command deny-list checks).

---

## Batch Triage Summary Table

| Project | GitHub ID | Category | Verdict | 1-line Rationale |
| --- | --- | --- | --- | --- |
| Kilo Code | `Kilo-Org/kilocode` | `coding-agent-products` | `ABSORB` | MIT TS monorepo with Bubblewrap/Seatbelt + TLS SNI egress relay (`kilo-sandbox`), canonical secret-redacting VCR (`http-recorder`), and token compaction. |
| Roo Code | `RooCodeInc/Roo-Code` | `coding-agent-products` | `REJECT` | Archived VS Code extension (host-only, no lifecycle hooks) superseded by active MIT successor `Kilo-Org/kilocode`. |
| jcode | `1jehuang/jcode` | `coding-agent-products` | `ABSORB` | MIT Rust harness with 3-layer provider JSON Schema dialect recovery (`jcode-schema-dialect`), blast-radius shell risk gate, and immutable tool ceilings. |
| Prime Agent | `PrimeIntellect-ai/prime-agent` | `coding-agent-products` | `ABSORB` | MIT Continual Harness with turn-boundary structured skill/prompt refinement proposals, `refinement_history.jsonl`, ID rollback, and evidence-slice rules. |
| Orchestrator | `OrchestratorInc/agent-orchestrator` | `coding-agent-products` | `REJECT` | Go + Electron/mobile PR-fleet supervisor focused on PR review/CI routing; Go-coupled bindings duplicate lighter TS/ACP patterns. |
| eigent | `eigent-ai/eigent` | `coding-agent-products` | `REJECT` | Bloated Electron/CAMEL-AI desktop multi-agent workforce GUI suite unrelated to skill evaluation or zero-dep harnesses. |
| cc-haha | `NanmiCoder/cc-haha` | `coding-agent-products` | `REJECT` | Bloated desktop workspace suite with chat-app bridges under non-OSI `cc-haha Community Source License 1.1` incompatible with Apache-2.0. |
| Empryo | `proxysoul/Empryo` | `coding-agent-products` | `REJECT` | Source-available (`Empryo License 1.0` / `BUSL-1.1`) AST/LSP coding agent incompatible with Apache-2.0 and outside eval/sandboxing scope. |
| Tianshu Harness | `Primordial-Order/Tianshu-harness` | `coding-agent-products` | `ABSORB` | Apache-2.0 TS runtime with 2-tier progressive `SKILL.md` loader, freshness-gated claim-to-evidence auditor, and concurrency-safe git checkpoints. |
| AgentBox | `madarco/agentbox` | `coding-agent-products` | `ADOPT` | MIT optional external CLI sandbox runner adding Docker/cloud-VM isolation, checkpoints, and HMAC split-proxy credential isolation with zero core deps. |
| claw-code-agent | `HarnessLab/claw-code-agent` | `coding-agent-products` | `REJECT` | Unlicensed repo contradicting its zero-dep claim (`fastapi`/`uvicorn`/`pydantic`) with host-only permission flags and no unique patterns. |
| Proliferate | `proliferate-ai/proliferate` | `coding-agent-products` | `REJECT` | Returns HTTP 404 live on GitHub (unverifiable); catalog also recorded an AGPL-3.0 multi-service IDE control plane. |
| rpi | `bigfish1913/pi-rust` | `coding-agent-products` | `ABSORB` | MIT runtime with `strict_schema` sanitizer, ACK-gated JSONL/SQLite delta-resumable `ProgressState<F>`, and deterministic `faux` streaming provider. |
| Orbi | `orbi-build/orbi` | `coding-agent-products` | `REJECT` | AGPL-3.0 `systemd`/`launchd` runner automating GitHub-issue-to-PR releases on Pi; incompatible license and outside eval scope. |
| intentic | `intentic/intentic` | `coding-agent-products` | `ABSORB` | MIT TS workspace with pure ACP/vendor-dialect event & cost normalizer (`acp-events`), checksum-validated PII gate (`privacy-detect`), and CI exit contract. |
| YYLO | `yylo-dev/yylo` | `coding-agent-products` | `ABSORB` | MIT zero-dep Rust CLI with Merkle Git-OID validation receipts (`receipt.rs`), zero-checkout `git merge-tree` verification, and case-aware path safeguards. |
