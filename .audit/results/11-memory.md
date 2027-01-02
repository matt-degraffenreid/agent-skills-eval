# Batch Evaluation Results: `11-memory`

- **Batch ID:** `11-memory`
- **Category:** `memory` (Memory and state)
- **Total Evaluated:** 7
- **Verdict Counts:** `ADOPT`: 0 | `ABSORB`: 3 | `REJECT`: 4

---

### 1. claude-mem (`thedotmack/claude-mem`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three concrete, self-contained Apache-2.0 TypeScript patterns (rejected for `ADOPT` because it requires a Bun runtime, `bun:sqlite`, background worker daemon, `better-auth`/`sharp`/Chroma/Transformers, and an LLM observer that would violate our zero-dep Node core and distort eval determinism): (1) **Measured whole-item priority shedding for context budgets** (`fitContextToBudget` / `reduceConfig`), which renders structured context and iteratively drops whole sections in cheapest-loss-first order (full narratives → summary details → prior reply → halve session titles → halve observations) rather than blind character slicing, preserving valid framing and anchors; (2) **Monotonic SQLite schema-writer compatibility guard** using `PRAGMA user_version` (`assertSchemaWriterCompatible` + `SchemaNewerThanBinaryError` ahead of migrations so older CLI versions refuse to clobber a newer run-history DB while allowing safe patch rollbacks); and (3) **Single-choke-point bounded `tool_uses` side index** (`MAX_TOOL_PAYLOAD_BYTES = 64 * 1024` with explicit `…[truncated: N bytes]` markers and a metadata-first `ToolUseIndexRow` projection before fetching raw tool bodies).
- **Where to Look:** `src/services/context/ContextBudget.ts` (`CONTEXT_OUTPUT_LIMIT`, `reduceConfig`, `ContextBudgetResult`), `src/services/context/ContextBuilder.ts` (`fitContextToBudget`), `src/services/sqlite/connection.ts` (`LATEST_SCHEMA_VERSION`, `readSchemaWriterStamp`, `assertSchemaWriterCompatible`), `src/services/sqlite/tool-uses.ts` (`MAX_TOOL_PAYLOAD_BYTES`, `ToolUseRow`, `ToolUseIndexRow`, `isRecursiveMemoryTool`) (https://github.com/thedotmack/claude-mem)
- **Target Module in Our Repo:** `src/grader-rubric.ts` & `src/blind-compare.ts` (measured whole-section priority shedding replacing hard 16k/8k/12k-char truncation), and `src/evaluator.ts` & `src/benchmark.ts` (schema-versioned SQLite run/trace index with metadata-first tool-payload storage)

### 2. Mem0 (`mem0ai/mem0`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Apache-2.0 Python/TS conversational user/org memory SDK and hosted SaaS (`qdrant-client`, `openai`, `sqlalchemy`, `posthog`, 20+ vector DB backends) built around LLM-driven fact extraction/dedup for chatbots; wrong paradigm and heavy dependency footprint for deterministic, zero-dep `SKILL.md` benchmarking.

### 3. cognee (`topoteretes/cognee`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Apache-2.0 Python RAG extract–cognify–load knowledge-graph engine (`litellm`, `huggingface-hub`, `sqlalchemy`, `aiosqlite`, vector/graph DBs) for turning user corpora into entity graphs; incompatible ecosystem and RAG/KG focus with no mechanism needed by `agent-skills-eval`.

### 4. Graphiti (Zep) (`getzep/graphiti`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Apache-2.0 Python bi-temporal knowledge-graph engine backed by Neo4j/FalkorDB (`neo4j`, `openai`, `pydantic`, `tenacity`, standard `opentelemetry-sdk` wrapper) for tracking evolving conversational entity facts behind Zep's platform; heavy graph-DB/LLM extraction architecture unfit for local eval/tuner state.

### 5. beads (`gastownhall/beads`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Live-verified MIT Go CLI distributed issue/dependency tracker backed by Dolt (`bd create`/`ready`/`claim`/`close`) with Haiku issue compaction (`internal/compact/compactor.go`); built for multi-agent workboard coordination rather than eval trajectory or prompt-tuning history, and its KV `memoryops`/`journalops` layer adds no capability over simpler local SQLite/JSONL state.

### 6. deja (`vshulcz/deja-vu`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Three battle-tested MIT-licensed mechanisms from a zero-external-dependency Go 1.25 local indexer (not `ADOPT` because it indexes machine-wide interactive user transcripts rather than isolated eval workspaces): (1) **Cross-CLI native session transcript normalization & config-root discovery**, decoding Claude Code JSONL (including `isSidechain`, `agentId`, and `isMeta` for loaded `SKILL.md` bodies, plus dual string/array `content` and string/epoch `timestamp`), Codex rollout files (`CODEX_HOME`), Gemini CLI JSON/JSONL (`GEMINI_CLI_HOME`, `$set`/`$rewindTo` markers), and OpenCode SQLite (`opencode.db`) into a canonical role model (`user`, `assistant`, `tool`, `tool-output`, `command`, `edit`, `files`) with `IsWorkRole()` filtering; (2) **Multi-layer credential redaction with Shannon-entropy & path false-positive gating**, combining provider/KV/`_KEY`/Bearer/quoted-secret rules with `shannonBits` (`>= 4.5` bits, length floors `20`/`28`, `charClasses`), `isHexish`, and `looksLikePath()` suppression plus a non-bypassable `ScanKinds`/`TextAlways` pass; and (3) **Normalized failure fingerprinting & error→fix-pair mining**, masking volatile numbers/ports before FNV-64a hashing (`frictionHash` → `WallHandle`), extracting normalized failing command heads (`CommandHead`: program + subcommand + first non-flag arg), and pairing recurring errors with resolving commands or file edits (`FixPair`).
- **Where to Look:** `internal/sources/claude.go`, `internal/sources/claude_decode.go` (`claudeLine`, `IsSidechain`, `IsMeta`), `internal/sources/codex.go` (`CodexHome`), `internal/sources/gemini.go` (`GeminiHome`), `internal/sources/opencode.go` (`OpencodeDB`), `internal/model/model.go` (`IsWorkRole`, `LifecycleAccepted`/`LifecycleRejected`), `internal/redact/redact.go`, `internal/redact/entropy.go` (`shannonBits`, `looksLikePath`), `internal/redact/scan.go` (`ScanKinds`, `TextAlways`), `internal/index/friction.go` (`frictionHash`, `WallHandle`), `internal/index/fixpair.go` (`FixPair`), `internal/index/commandfails.go` (`CommandHead`, `CommandFailure`) (https://github.com/vshulcz/deja-vu)
- **Target Module in Our Repo:** `src/providers.ts` (native Claude Code, Gemini CLI, OpenCode, and Codex trace normalization), `src/grader-deterministic.ts` & `src/blind-compare.ts` (upgrading `loadLeakRules`/`no_leak` from 8 regexes to entropy + structured secret detection with path false-positive guards), and `src/tuner.ts` & `src/benchmark.ts` (deduplicated failure-signature clustering and error→fix guidance in `buildFailureDigest`)

### 7. Hippo (`kitfunso/hippo-memory`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Four zero-runtime-dependency MIT TypeScript mechanisms (not `ADOPT` because `hippo-memory` targets Node `>=22.16.0` as a full coding-agent memory/connector/UI suite with 70+ schema migrations rather than an eval harness): (1) **Digest-keyed rejected-value tombstones** (`normalizeValueForRejection`: Unicode NFC → lowercase → collapse whitespace → trim while preserving punctuation to avoid false refusals → 64-char SHA-256 `rejectionDigest` in a `(tenant_id, digest)` primary-keyed `rejected_values` table for O(1) write-guard checks), directly solving rejected-mutation memory so rolled-back patches/hypotheses are never re-proposed; (2) **Cross-run repeat-failure signature tracking** (`failureSignature` normalizing hex hashes and digits to `#` → `failureHash` + `failuresPerSession` distinguishing first-seen vs. cross-run repeated failures); (3) **Zero-dep `node:sqlite` (`DatabaseSync`) store + git-reviewable Markdown mirror** with context-tiered `busyWaitMs` lock budgets, `assertMinBinary` schema-floor enforcement, and deterministic YAML-frontmatter Markdown serialization (`EntryFrontmatterFields`); and (4) **Outcome-weighted strength/loss-aversion scoring & deprecation invalidation** (`StrengthModel`, `calculateRewardFactor`, `2.0x` negative-valence weighting in `EMOTIONAL_MULTIPLIERS`, and `invalidation.ts` weakening stale lessons after migrations/removals).
- **Where to Look:** `src/base/records/rejection-digest.ts` (`normalizeValueForRejection`, `rejectionDigest`, `tombstoneDigest`), `src/store/sqlite/review/rejection.ts` (`readRejectedValue`, `rejectedValues`, `insertRejectedValue`), `src/store/sqlite/review/rejections.ts`, `MEMORY_ENVELOPE.md` (§"Rejected values"), `src/base/records/failure-repeats.ts` (`failureSignature`, `failureHash`, `failuresPerSession`), `src/db/sqlite.ts` (`DatabaseSync`), `src/db/open.ts` (`HOOK_DB_WAIT_MS`, `SLEEP_DB_WAIT_MS`), `src/db/migrate.ts` (`assertMinBinary`), `src/base/memory/markdown.ts`, `src/base/memory/strength.ts` (`StrengthModel`, `calculateRewardFactor`, `EMOTIONAL_MULTIPLIERS`), `src/domain/learn/invalidation.ts` (https://github.com/kitfunso/hippo-memory)
- **Target Module in Our Repo:** `src/tuner.ts` (digest-keyed rejected-mutation tombstone table + loss-aversion-weighted failure/mutation memory in `runTuningLoop` & `buildFailureDigest`), and `src/evaluator.ts` & `src/benchmark.ts` (zero-dep `node:sqlite` persistent run-history store with Markdown-reviewable reports and cross-iteration repeat-failure tracking)

---

## Batch Triage Summary Table

| Project | GitHub ID | Category | Verdict | 1-line Rationale |
|---|---|---|---|---|
| claude-mem | `thedotmack/claude-mem` | `memory` | `ABSORB` | Bun/Chroma daemon blocks ADOPT; absorb whole-item `ContextBudget` priority shedding, `PRAGMA user_version` schema guard, and bounded `tool_uses` side index. |
| Mem0 | `mem0ai/mem0` | `memory` | `REJECT` | Heavy Python/TS vector-DB chatbot memory SDK/SaaS (`qdrant-client`, `openai`, `sqlalchemy`) unfit for deterministic zero-dep skill evaluation. |
| cognee | `topoteretes/cognee` | `memory` | `REJECT` | Python RAG extract–cognify–load knowledge-graph pipeline (`litellm`, `huggingface-hub`, graph/vector DBs) with no fit for `SKILL.md` benchmarking. |
| Graphiti (Zep) | `getzep/graphiti` | `memory` | `REJECT` | Python Neo4j/FalkorDB temporal knowledge-graph engine for conversational entity facts; wrong paradigm and stack for local eval/tuner state. |
| beads | `gastownhall/beads` | `memory` | `REJECT` | Verified MIT Go/Dolt multi-agent issue-dependency tracker (`bd create`/`ready`/`claim`); built for workboard coordination rather than eval history or tuning. |
| deja | `vshulcz/deja-vu` | `memory` | `ABSORB` | Zero-dep MIT Go indexer; absorb Claude/Codex/Gemini/OpenCode transcript decoders, Shannon-entropy + path-gated secret redaction, and failure→fix-pair mining. |
| Hippo | `kitfunso/hippo-memory` | `memory` | `ABSORB` | Zero-dep MIT TS `node:sqlite` store; absorb SHA-256 `rejected_values` tombstones for tuner rollback memory, repeat-failure hashing, and Markdown-mirrored SQLite history. |
