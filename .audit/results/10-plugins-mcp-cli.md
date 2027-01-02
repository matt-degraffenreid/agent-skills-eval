# Batch Evaluation Results: `10-plugins-mcp-cli`

- **Batch ID:** `10-plugins-mcp-cli`
- **Category:** `plugins-mcp-cli` (Plugins, MCPs, CLI tools)
- **Total Evaluated:** 18
- **Verdict Counts:** `ADOPT`: 1 | `ABSORB`: 5 | `REJECT`: 12

---

### 1. MCP Servers (`modelcontextprotocol/servers`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Battle-tested cross-platform filesystem sandbox containment (MIT → Apache-2.0 transition; TypeScript reference servers are standalone MCP tools, not a library to adopt): (1) **TOCTOU-safe descriptor-anchored file operations** (`pinned-directory.ts`: opening files through an anchored directory and reading/writing only through the bound file descriptor so concurrent symlink swaps cannot escape the sandbox, atomic rollback on partial overwrite/cross-device move, and double-sided directory identity checks on Windows where `cwd` is string-based); and (2) **Cross-platform path escape & OS-quirk refusal** (`path-validation.ts`: rejecting Windows NTFS Alternate Data Streams `file.txt:stream`, reserved device names `CON`/`PRN`/`AUX`/`NUL`/`COM1-9`/`LPT1-9` + superscript variants, and Win32 trailing-dot/space component aliasing alongside `isPathWithinAllowedDirectories`).
- **Where to Look:** `src/filesystem/pinned-directory.ts` (`openFileForReading`, `readFileInDirectory`, `createFileInDirectory`, `overwriteFileInDirectory`, `renameIntoDirectory`, `readDirectoryInPlace`), `src/filesystem/path-validation.ts` (`namesAlternateDataStream`, `namesWindowsDevice`, `hasTrailingDotOrSpace`, `isPathWithinAllowedDirectories`), `src/filesystem/allowed-directories.ts` (https://github.com/modelcontextprotocol/servers)
- **Target Module in Our Repo:** `src/isolation.ts` (hardening workspace/skill staging and artifact reading beyond current single-point `lstat` symlink-escape checks) and `src/grader-deterministic.ts` (active filesystem containment assertions)

### 2. Context7 (`upstash/context7`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** MIT-licensed cloud-backed MCP server (`context7.com`) for injecting version-specific library docs during code generation; domain-specific consumer tool unrelated to evaluating, sandboxing, or benchmarking `SKILL.md` skills.

### 3. chrome-devtools-mcp (`ChromeDevTools/chrome-devtools-mcp`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** BSD-3-Clause official Chrome DevTools MCP server/CLI for inspecting live browser console, network, and performance traces; browser-debugging domain tool that does not address any of `agent-skills-eval`'s 6 Priority Gaps.

### 4. aider (`Aider-AI/aider`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Two Apache-2.0 mechanisms directly strengthening our prompt tuner and benchmark telemetry (Python CLI pair programmer with heavy runtime deps precludes `ADOPT`): (1) **Cascading tolerant `SEARCH/REPLACE` patch engine** (`editblock_coder.py` `replace_most_similar_chunk` falling through exact → whitespace-normalized `perfect_or_whitespace` → leading-blank-line tolerance → `try_dotdotdots` ellipsis-chunk splitting, plus `search_replace.py` `RelativeIndenter` + `flexible_search_and_replace` multi-strategy pipeline) to prevent LLM formatting drift from breaking `SKILL.md` mutations; and (2) **Static per-model token & prompt-cache USD pricing table** (`aider/resources/model-metadata.json` storing `input_cost_per_token`, `output_cost_per_token`, `cache_read_input_token_cost`, `cache_creation_input_token_cost`, and context limits) enabling zero-dep offline USD cost accounting across evaluated models and rubric judges.
- **Where to Look:** `aider/coders/editblock_coder.py` (`replace_most_similar_chunk`, `try_dotdotdots`), `aider/coders/search_replace.py` (`RelativeIndenter`, `flexible_search_and_replace`, `try_strategy`), `aider/resources/model-metadata.json` (https://github.com/Aider-AI/aider)
- **Target Module in Our Repo:** `src/tuner.ts` (replacing brittle literal single-string `find`/`replace` on `SKILL.md` edits with cascading tolerant matching and clean rollback) and `src/benchmark.ts` + `src/types/index.ts` (zero-dep offline USD cost and judge-token accounting)

### 5. Playwright MCP (`microsoft/playwright-mcp`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Apache-2.0 browser-automation MCP server driving Playwright via accessibility trees; domain-specific web-control tool outside `agent-skills-eval`'s Priority Gaps (and its own README notes coding agents prefer CLI+SKILLs over browser MCP).

### 6. continue (`continuedev/continue`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Discontinued, read-only Apache-2.0 multi-IDE product suite (VS Code, JetBrains, CLI; README explicitly states the repository is no longer actively maintained after its final 2.0.0 release) with no unique eval or harness mechanism to adopt or absorb.

### 7. github-mcp-server (`github/github-mcp-server`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** MIT-licensed Go MCP server wrapping GitHub's REST/GraphQL APIs (repos, issues, PRs, Actions); consumer integration server unrelated to local skill evaluation, sandboxing, or telemetry gaps.

### 8. MCP Python SDK (`modelcontextprotocol/python-sdk`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** MIT-licensed Python MCP runtime pulling non-stdlib dependencies (`pydantic`, `anyio`, `httpx`, `starlette`, optional `pyyaml` for skills), incompatible with our strictly pure-stdlib zero-dep Python `scripts/` mirror; MCP server/client integration belongs in our primary Node/TS layer via `modelcontextprotocol/typescript-sdk`.

### 9. MCP TypeScript SDK (`modelcontextprotocol/typescript-sdk`)
- **Verdict:** `ADOPT`
- **Confidence:** `High`
- **Integration Surface:** Optional peerDependency / subpath plugin (`@modelcontextprotocol/server`, `@modelcontextprotocol/client`, `@modelcontextprotocol/core/ext/skills`) exposing an MCP server entrypoint (`src/mcp.ts`) and optional native MCP client/mock-tool-server adapter (`src/providers.ts`) without touching the zero-dep core bundle.
- **License & Stack Compatibility:** Verified Apache-2.0 (repo transitioning MIT → Apache-2.0; individual workspace packages `@modelcontextprotocol/core`, `@modelcontextprotocol/server`, `@modelcontextprotocol/client` v2.6.0 explicitly declare `"license": "Apache-2.0"`), TypeScript ESM, `engines.node >= 20` — exact match for `agent-skills-eval`. Runtime deps (`zod`, `@opentelemetry/api`, plus client transport helpers) stay strictly isolated behind optional `peerDependencies` (`peerDependenciesMeta.*.optional = true`) so core zero-dep CLI/SDK installs remain untouched.
- **Replaces / Adds:** Closes Priority Gap #6 (`src/mcp.ts`: spec-compliant `McpServer` over stdio/Streamable HTTP exposing `eval`, `benchmark`, `certify`, and deterministic mock/record-replay MCP tool servers for skill trials), Priority Gap #2 (`src/providers.ts`: native MCP client tool-calling adapter), Priority Gap #5 (`packages/server/src/server/openTelemetry.ts` built-in OTEL span hooks), and adds first-class wire schemas for **SEP-2640 (`io.modelcontextprotocol/skills`)** (`packages/core/src/ext/skills/constants.ts`, `schemas.ts`: `skills/list`, `skills/get`, `resources/directory/read`, `SKILL_LIMITS`, `SKILL_DIGEST_PATTERN`).
- **Adoption Risk:** The v2 monorepo (`2.0.0-alpha.0` root / `2.6.0` split packages using `zod/v4`) is actively evolving relative to v1 `@modelcontextprotocol/sdk`; pin to a stable semver range, keep the MCP adapter behind dynamic `import()` + optional peer deps so users without MCP never pay install/upgrade friction, and track SEP-2640 spec changes before locking public `src/mcp.ts` schemas.

### 10. MCP Inspector (`modelcontextprotocol/inspector`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Multi-client Vite/React/Mantine/Ink bundle requiring Node `^22.23.4 || ^24.22.1 || >=26.12.1` (exceeding our Node `>=20` floor) precludes `ADOPT`, but two MIT → Apache-2.0 mechanisms directly close our `SKILL.md` verification and mock-MCP gaps: (1) **SEP-2640 structured skill conformance engine** (`core/extension/skills/conformance.ts`, `skillFile.ts`, `verification.ts`) returning structured `(code, severity)` findings rather than a boolean — including `checkSkillFrontmatterMatch` (detecting "lying listings" whose metadata diverges from served `SKILL.md` frontmatter, which SHA-256 digests alone miss), URI-segment vs `frontmatter.name` validation, undeclared extra-file detection (`stale-manifest`), per-skill interoperability limits (`512` files / `16 MiB`), real YAML frontmatter parsing, and non-fatal warnings for `"dynamic"` resources; and (2) **Config-driven composable MCP test server + adversarial skill fixtures** (`test-servers/src/composable-test-server.ts`, `test-servers/src/skills.ts`: `tampered-notes`, `wrong-folder`, `stale-manifest`, `lying-listing`, and same-name multi-segment `acme/reports` vs `globex/reports` collision fixtures).
- **Where to Look:** `core/extension/skills/conformance.ts`, `core/extension/skills/skillFile.ts`, `core/extension/skills/verification.ts`, `test-servers/src/skills.ts`, `test-servers/src/composable-test-server.ts` (https://github.com/modelcontextprotocol/inspector)
- **Target Module in Our Repo:** `src/maturity.ts` & `src/schema-check.ts` (structured `L0`–`L5` skill integrity, frontmatter cross-check, manifest completeness, and size/file-count certification gates) and `src/mcp.ts` (deterministic config-driven mock MCP test server and adversarial conformance fixtures)

### 11. MCP Registry (`modelcontextprotocol/registry`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** MIT → Apache-2.0 Go discovery directory service ("app store" API backed by seed catalogs and server deployments) for clients finding public MCP servers; unrelated to local `SKILL.md` evaluation, sandboxing, or benchmarking.

### 12. Agent Governance Toolkit (`microsoft/agent-governance-toolkit`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Four MIT-licensed TypeScript/Node mechanisms directly closing Priority Gaps #1, #2, and #5 (polyglot Python/Rust/Go/.NET monorepo and `@microsoft/agent-governance-sdk`'s 5 runtime deps `@noble/*` + `js-yaml` preclude `ADOPT` into our zero-dep core): (1) **Hardened `DockerSandboxProvider`** (`sandbox.ts`: `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--read-only`, `--network=none`, `--pids-limit=256`, `--memory`/`--cpus`, `DOCKER_NAME_RE` validation, `BLOCKED_ENV_VARS` scrubbing `LD_*`/`PYTHONSTARTUP`/`PYTHONPATH`, and `resolveTimeoutMs` guarding against `timeout: 0`/`NaN` silently disabling Node's `execFile` timeout); (2) **Fail-closed `PreToolUse` CLI hook shims** (`agent-governance-codex-cli/hooks/pre-tool-use.mjs` & `hooks.json` plus matching Claude Code hooks) anchoring policy/audit state to `CODEX_HOME`/`~/.claude` and exiting `2` on policy-evaluation failure; (3) **MCP tool security scanner** (`mcp.ts`: static detection of `tool_poisoning`, `typosquatting`, `hidden_instruction`, and `rug_pull` threats with 0–100 risk scoring); and (4) **SHA-256 hash-chained append-only audit log with `skillAuditMetadata` & seam-hash eviction anchoring** (`audit.ts`).
- **Where to Look:** `agent-governance-typescript/src/sandbox.ts` (`DockerSandboxProvider`, `resolveTimeoutMs`, `sanitizeEnvVars`), `agent-governance-typescript/src/mcp.ts` (`McpSecurityScanner`), `agent-governance-typescript/src/audit.ts` (`AuditLogger`), `agent-governance-typescript/src/policy.ts`, `agent-governance-codex-cli/hooks/pre-tool-use.mjs`, `agent-governance-codex-cli/hooks/hooks.json`, `agent-governance-claude-code/hooks/pre-tool-use.mjs` (https://github.com/microsoft/agent-governance-toolkit)
- **Target Module in Our Repo:** `src/isolation.ts` (hardened Docker sandbox backend + `LD_*`/timeout guards), `src/providers.ts` (fail-closed `PreToolUse` hook integration for Codex CLI / Claude Code adapters), `src/grader-deterministic.ts` (active policy & MCP tool-poisoning assertions), and `src/maturity.ts` (tamper-evident hash-chained certification audit records)

### 13. mcp-context-forge (`IBM/mcp-context-forge`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Heavy Apache-2.0 enterprise Python/FastAPI AI gateway & Admin UI (Postgres/Alembic, Redis cluster, Gunicorn, Kubernetes Helm charts, 40+ federation plugins); bloated enterprise control plane unsuitable for a local zero-dep skill evaluation CLI.

### 14. cocoindex-code (`cocoindex-io/cocoindex-code`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Apache-2.0 embedded AST/embedding semantic code-search CLI/MCP built on the Rust/Python CocoIndex engine for coding agents querying source repositories; does not address `agent-skills-eval`'s skill evaluation or sandboxing gaps.

### 15. agent-vault (`Infisical/agent-vault`)
- **Verdict:** `ABSORB`
- **Confidence:** `High`
- **Pattern / Mechanism:** Verified 100% MIT Expat (no `ee/` directory exists in the repo), but its own README explicitly marks this standalone Go binary *"no longer recommended for new setups"* in favor of the commercial Infisical platform — disqualifying `ADOPT` due to deprecation risk; **ABSORB** its three concrete credential-brokering and egress-lockdown mechanisms directly closing Priority Gap #1: (1) **Transparent MITM proxy with surface-scoped placeholder substitution** (`brokercore/substitution.go`: child agents receive only dummy env placeholders like `__anthropic_api_key__`, while the proxy rewrites declared surfaces `In: ["header"|"path"|"query"|"body"|"websocket"]` with CRLF guards, wire-encoded `PathEscape`, and `MaxBytesReader`-bounded body materialization so raw API keys never enter the sandbox); (2) **Dual-stack default-deny container egress firewall closing DNS exfiltration** (`init-firewall.sh` + `isolation/docker.go`: `iptables`/`ip6tables` `OUTPUT DROP`, dropping all IPv6 and DNS, permitting IPv4 TCP solely to the host proxy IP resolved from `/etc/hosts` via `docker run --add-host`); and (3) **SSRF & cloud-metadata IP guard** (`netguard/netguard.go`: blocking RFC-1918, loopback, link-local, IPv6 ULA, CGN, and unconditionally blocking cloud metadata endpoints).
- **Where to Look:** `internal/brokercore/substitution.go` (`ResolvedSubstitution`, `ApplySubstitutions`), `internal/brokercore/body.go` (`MaterializeRequestBody`), `internal/mitm/connect.go`, `internal/mitm/forward.go`, `internal/isolation/assets/init-firewall.sh`, `internal/isolation/docker.go`, `internal/netguard/netguard.go` (https://github.com/Infisical/agent-vault)
- **Target Module in Our Repo:** `src/isolation.ts` (local Node `http`/`https` credential-broker proxy with placeholder substitution, default-deny Docker egress firewall, and SSRF/metadata egress blocking so real provider API keys are never exposed in child envs) and `src/providers.ts` (routing `openai-compat`/CLI child processes through brokered dummy keys)

### 16. puppeteer-real-browser-mcp (`withLinda/puppeteer-real-browser-mcp-server`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Niche 27-star MIT anti-detection Puppeteer MCP server (`rebrowser-puppeteer-core`) built to bypass bot checks on live websites; unrelated to `agent-skills-eval`'s skill evaluation harness Priority Gaps.

### 17. Better-OpenCodeMCP (`ajhcs/Better-OpenCodeMCP`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Restrictive `MIT License (Non-Commercial)` (*"for non-commercial purposes only"*) blocks `ADOPT`, and its small 9-star codebase offers only a basic ~40-line concurrency semaphore (`src/utils/processPool.ts`) and thin OpenCode NDJSON wrapper (`src/utils/jsonEventParser.ts`) with no novel pattern worth clean-room absorption over permissive alternatives.

### 18. agentlog (`RyanAlberts/agentlog`)
- **Verdict:** `REJECT`
- **Confidence:** `High`
- **Reason:** Minimal 275-line 1-star MIT Python CLI (`agentlog.py`) that appends JSONL decision lines and stuffs the entire unfiltered file into Anthropic/Gemini SDK prompts with no indexing, token budgeting, or structured diffing.

---

## Batch Triage Summary Table

| Project | GitHub ID | Category | Verdict | 1-line Rationale |
|---|---|---|---|---|
| MCP Servers | `modelcontextprotocol/servers` | `plugins-mcp-cli` | `ABSORB` | Absorb TOCTOU-safe descriptor-anchored file ops (`pinned-directory.ts`) and Windows ADS/device/trailing-dot path validation (`path-validation.ts`) into `src/isolation.ts`. |
| Context7 | `upstash/context7` | `plugins-mcp-cli` | `REJECT` | Cloud-backed library documentation MCP for codegen; unrelated to evaluating or sandboxing `SKILL.md` skills. |
| chrome-devtools-mcp | `ChromeDevTools/chrome-devtools-mcp` | `plugins-mcp-cli` | `REJECT` | Live Chrome DevTools browser-debugging MCP/CLI; outside `agent-skills-eval`'s core CLI/API skill evaluation gaps. |
| aider | `Aider-AI/aider` | `plugins-mcp-cli` | `ABSORB` | Absorb cascading tolerant `SEARCH/REPLACE` matcher (`editblock_coder.py`/`search_replace.py`) into `src/tuner.ts` and static token/cache USD pricing table (`model-metadata.json`) into `src/benchmark.ts`. |
| Playwright MCP | `microsoft/playwright-mcp` | `plugins-mcp-cli` | `REJECT` | Domain-specific Playwright browser-automation MCP server; does not close any of the 6 Priority Gaps. |
| continue | `continuedev/continue` | `plugins-mcp-cli` | `REJECT` | Discontinued, read-only multi-IDE extension suite (archived-in-README after v2.0.0) with no unique eval mechanism. |
| github-mcp-server | `github/github-mcp-server` | `plugins-mcp-cli` | `REJECT` | Domain-specific Go MCP server wrapping GitHub APIs; unrelated to local skill evaluation harness gaps. |
| MCP Python SDK | `modelcontextprotocol/python-sdk` | `plugins-mcp-cli` | `REJECT` | Non-stdlib Python MCP SDK incompatible with our pure-stdlib zero-dep `scripts/` mirror; MCP belongs in TS via `typescript-sdk`. |
| MCP TypeScript SDK | `modelcontextprotocol/typescript-sdk` | `plugins-mcp-cli` | `ADOPT` | Adopt Apache-2.0 `@modelcontextprotocol/server` + `/client` + `/core/ext/skills` as optional peer plugin for `src/mcp.ts`, native MCP adapter, OTEL hooks, and SEP-2640 skills wire schemas. |
| MCP Inspector | `modelcontextprotocol/inspector` | `plugins-mcp-cli` | `ABSORB` | Node `>=22.23` GUI/TUI bloat blocks ADOPT; absorb SEP-2640 skill conformance engine (`conformance.ts`), adversarial skill fixtures (`skills.ts`), and composable test server into `src/maturity.ts` & `src/mcp.ts`. |
| MCP Registry | `modelcontextprotocol/registry` | `plugins-mcp-cli` | `REJECT` | Go community "app store" discovery service for public MCP servers; unrelated to local skill evals or sandboxing. |
| Agent Governance Toolkit | `microsoft/agent-governance-toolkit` | `plugins-mcp-cli` | `ABSORB` | Absorb MIT TS `DockerSandboxProvider` hardening, fail-closed Codex/Claude `PreToolUse` hook shims, MCP tool-poisoning scanner, and SHA-256 hash-chained audit log into `src/isolation.ts`, `src/providers.ts`, `src/grader-deterministic.ts`, `src/maturity.ts`. |
| mcp-context-forge | `IBM/mcp-context-forge` | `plugins-mcp-cli` | `REJECT` | Heavy enterprise Python/FastAPI/Redis/Postgres/K8s MCP federation gateway & Admin UI; bloated suite for a local zero-dep CLI. |
| cocoindex-code | `cocoindex-io/cocoindex-code` | `plugins-mcp-cli` | `REJECT` | Embedded AST/embedding semantic code-search CLI/MCP for coding agents; unrelated to `SKILL.md` evaluation harness gaps. |
| agent-vault | `Infisical/agent-vault` | `plugins-mcp-cli` | `ABSORB` | Standalone binary deprecated in README (blocks ADOPT); absorb MIT Expat credential-placeholder MITM proxy, dual-stack default-deny DNS-less Docker firewall (`init-firewall.sh`), and `netguard` SSRF blocker into `src/isolation.ts`. |
| puppeteer-real-browser-mcp | `withLinda/puppeteer-real-browser-mcp-server` | `plugins-mcp-cli` | `REJECT` | Niche 27-star anti-detection Puppeteer browser-scraping MCP; completely unrelated to `agent-skills-eval`'s Priority Gaps. |
| Better-OpenCodeMCP | `ajhcs/Better-OpenCodeMCP` | `plugins-mcp-cli` | `REJECT` | Non-commercial MIT license blocks ADOPT; 9-star wrapper contains only a trivial semaphore pool and thin OpenCode NDJSON parser. |
| agentlog | `RyanAlberts/agentlog` | `plugins-mcp-cli` | `REJECT` | Trivial 275-line 1-star JSONL decision CLI dumping raw logs unfiltered into Anthropic/Gemini SDK calls. |
