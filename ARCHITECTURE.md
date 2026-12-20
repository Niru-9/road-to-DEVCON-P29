# Architecture

## Public interface boundary · December 2026

The Vite entry point selects a visitor experience by default. The public reader uses the round and results endpoints to identify the registered projects and the contribution window. It can explain the purpose and method without an API response. Connection failures should be understandable to a visitor, with a retry action and no fabricated data.

The comparison runs in the browser. It produces no transaction request, database entry or event. The wallet application loads separately for team tasks. Neither visual separation nor client-side routing enforces wallet permissions. Eligibility and payout checks remain in the contract.

The technical flow below describes the underlying system. The visitor page has no block telemetry, operator menu, CSV console or wallet requirement. This milestone changes no database schema, server routes or contracts.

## System shape

```
┌──────────────────────────────┐        ┌──────────────────────────────┐
│ Sepolia                      │        │ Backend (Node 20+)           │
│                              │        │                              │
│ QuadraticFundingRound.sol    │◀──RPC──│ viem PublicClient (read-only)│
│  • Merkle eligibility        │        │        │                     │
│  • (Σ√c)² scores             │        │        ▼                     │
│  • pool-scaled matches       │        │ Event indexer                │
│  • one-time withdrawals      │        │        │                     │
└──────────────────────────────┘        │        ▼                     │
             ▲                          │ SQLite (event-sourced cache) │
             │ unsigned tx              │        │                     │
             │                          │        ▼                     │
      ┌──────┴───────┐                  │ Results + eligibility engine │
      │ Operator /   │                  │        │                     │
      │ project lead │                  │        ▼                     │
      │ wallet/Remix │                  │ Fastify HTTP API             │
      └──────────────┘                  └──────────────────────────────┘
```

The backend never signs and never stores keys. It reads chain data, proves
membership, builds unsigned transactions, and exposes a recomputable result.

## Components

### 1. Round contract

`contracts/src/QuadraticFundingRound.sol`

- `Ownable2Step` for a two-step operator handover.
- `ReentrancyGuard` on `contribute`, `finalize`, `withdraw`, and dust reclaim.
- Eligibility: `eligibilityLeaf(address) = keccak256(abi.encode(address))`,
  verified with OpenZeppelin `MerkleProof` (sorted pairs).
- Contributions are aggregated per `(projectId, contributor)`, so splitting a
  payment across transactions cannot inflate the score.
- `finalize()` is permissionless after `endTime`, computes all scores, then uses
  `Math.mulDiv(score, pool, totalScore)` to floor-scale matches.
- `withdraw(projectId)` is payout-only, once, and follows checks-effects-interactions.
- `reclaimUnallocatedPool()` lets the operator recover rounding dust after
  finalization. Contributions and allocated matches are never touched.
- Direct ETH transfers revert; ETH enters only through `contribute` or `fundPool`.

### 2. Chain reader

`backend/src/chain/reader.ts`

- Creates a viem `PublicClient` for Sepolia or any configured EVM chain.
- Reads round aggregates, project rows, scores, and native balance.
- Used by round bootstrap, refresh, reconcile, and the balance check in results.

### 3. Event indexer

`backend/src/chain/indexer.ts`

- Polls `getLogs` in configurable block batches, waiting for confirmations.
- Decodes `ProjectRegistered`, `Contribution`, `MatchFinalized`,
  `RoundFinalized`, `Withdrawal`, `EligibilityRootUpdated`, `PoolFunded`, and
  `UnallocatedPoolReclaimed`.
- Writes events and derived totals in one SQLite transaction per batch.
- Is idempotent: contributions are unique on `(round_id, tx_hash, log_index)`;
  projects and matches upsert.
- Refreshes aggregate accounting fields from contract reads after each batch,
  which repairs any missed aggregate event and catches manual state changes.
- Records every pass in `sync_runs` for observability. A failed batch marks the
  run as `error` and leaves `last_indexed_block` at the previous successful batch.

### 4. Eligibility service

`backend/src/services/merkle.ts` and `eligibility.ts`

- Deduplicates addresses case-insensitively, preserving first-seen order.
- Sorts leaves and hashes pairs in sorted order, matching `MerkleProof.verify`.
- Stores the imported set and root history; only the newest set is active.
- Generates proofs on demand and verifies every generated proof locally before
  returning it.
- Returns `rootMatchesOnchain`. `POST /contribute/calldata` refuses to build a
  transaction while the local root differs from the on-chain root, so a
  contributor cannot waste gas on a proof that will revert.

### 5. Results engine

`backend/src/services/results.ts`

Input: round row, project rows, raw contribution rows, and (after finalization)
on-chain match rows.

1. Group contributions by `(project, contributor)` and sum each contributor's
   amount.
2. `sumSqrt(project) = Σ isqrt(contributorTotal)`, `score = sumSqrt²`.
3. `totalScore = Σ score`.
4. `match = floor(score × pool ÷ totalScore)`.
5. If the round is finalized, compare every recomputed score/match and the total
   score with the on-chain rows, and report `matchSource: "onchain"`.

The engine emits an `integrity` block:

| Check | Meaning |
| --- | --- |
| `indexMatchesProjectTotals` | Cached project totals equal raw event replay |
| `indexMatchesRoundTotal` | Cached round total equals raw event replay |
| `scoresMatchOnchain` | Recomputed scores equal `MatchFinalized` scores |
| `matchesMatchOnchain` | Recomputed matches equal `MatchFinalized` matches |
| `totalScoreMatchesOnchain` | Recomputed total equals `totalScore()` |
| `totalMatchesWithinPool` | `Σ match ≤ matchingPool` |
| `noOrphanContributions` | Every contribution references a registered project |
| `balanceCoversOutstanding` | Contract balance covers unwithdrawn payouts (when requested) |

`ok` is the conjunction of every non-null check. Warnings explain failures in
plain language.

### 6. HTTP API

`backend/src/app.ts` wires:

- Fastify 5 with the Zod type provider (request validation + OpenAPI generation)
- CORS (configurable origins)
- Global rate limiting (`RATE_LIMIT_MAX` / `RATE_LIMIT_WINDOW`)
- Swagger UI at `/docs`
- Structured error responses
- Public routes under `/api/v1` and operator routes under `/api/v1/admin`

Plugins in `backend/src/routes/` are thin: resolve the round, call a service,
format the response. Business logic lives in `services/`.

## Data model

SQLite (`backend/src/db/schema.ts`):

- `rounds` — one row per `(chain_id, address)`, cached aggregates, indexer cursor.
- `projects` — one row per `(round_id, onchain_project_id)`, cached totals,
  withdrawal state.
- `contributions` — immutable event log, unique on `(round_id, tx_hash, log_index)`.
- `matches` — final on-chain match per project.
- `eligibility_entries` — the active imported attendee set.
- `eligibility_roots` — append-only root history with an `active` flag.
- `sync_runs` — indexer audit trail.

All wei values are decimal `TEXT`; all arithmetic is `BigInt`. Scores can exceed
SQLite's signed 64-bit integer range, and JS `number` cannot represent wei
exactly, so neither is used for money.

## Round lifecycle

| Phase | Backend phase | Contract capability |
| --- | --- | --- |
| Before `startTime` | `scheduled` | Operator registers projects, funds pool, sets root |
| `startTime` … `endTime` | `open` | Eligible addresses contribute |
| After `endTime`, not finalized | `awaiting-finalization` | Anyone calls `finalize()` |
| `finalized = true` | `finalized` | Payouts withdraw once; operator reclaims dust |

Results before finalization are explicitly marked `matchSource: "computed"` and
carry warnings that they are previews.

## Failure modes and recovery

| Failure | Behaviour |
| --- | --- |
| Public RPC hiccup | Indexer batch fails, sync run records the error, cursor does not advance past the failed batch; next poll retries |
| Missed aggregate event | Post-batch chain refresh repairs aggregates from contract views |
| Reorg within confirmations | Not indexed until `INDEXER_CONFIRMATIONS` blocks pass |
| Project event seen before registration | Placeholder project row is created with a warning, then repaired by `ProjectRegistered` or reconcile |
| Local cache drift | `POST /admin/rounds/:address/reconcile` reports diffs; `repair: true` rewrites project rows from chain |
| Local eligibility root not published | Proof endpoint warns; contribute calldata returns `409 eligibility_root_not_published` |
| Indexer disabled | API still reads the last indexed state; `POST /admin/.../sync` can run one pass |

## Runtime and deployment

The API is a single stateless process apart from its SQLite file. The container
image compiles TypeScript in a build stage, prunes dev dependencies, then runs
`node dist/index.js` as the unprivileged `node` user.

`docker-compose.yml`:

- mounts the named volume `qf-round-data` at `/app/data` (SQLite plus WAL files),
- reads optional overrides from `backend/.env`,
- exposes port `3001`,
- healthchecks `GET /health` every 30 seconds.

Operator commands use the `:built` scripts (`sync:built`, `verify:built`,
`round:add:built`, `eligibility:import:built`) so the runtime image does not need
`tsx`. Contract deployment is still manual from Remix; the backend never signs.

## Non-goals for this milestone

- No frontend, notifications, or user accounts.
- No transaction signing, key management, or custody.
- No multi-instance SQLite coordination.
- No automatic contract deployment; the operator deploys from Remix.
- No anti-Sybil proof beyond the operator-curated attendee Merkle tree.

---

## CH-00 — Architecture checkpoint (2026-12-19, verified baseline)

### Verified current-state architecture (code/docs + read-only onchain)
- **Onchain (Sepolia)**: single QuadraticFundingRound contract at 0x634740A6D3334e23c24B22F73C01e69431d8310F (verified record). Holds round state: operator, window, Merkle eligibility root, projects, contributions, matching pool, finalization/withdrawal state. Current state: 2 projects, 100000 wei pool, 0 contributions, not finalized, window ended.
- **Contract layer (repo)**: contracts/src/QuadraticFundingRound.sol with Foundry tests; Remix-flattened copy and solc artifacts present. No deploy script in repo.
- **Backend (repo)**: Fastify+Viem+SQLite service (backend/src) for indexing chain events, serving round/results/eligibility APIs, building unsigned calldata, and recomputing/verifying results. SQLite DB not present in this checkout; backend not running.
- **Frontend (repo)**: React/Vite SPA (frontend/src) using viem public client + browser wallet. Reads contract state, renders project/results/eligibility/withdraw/operator pages, generates Merkle proofs/calldata, exports CSV. Contains hardcoded/demo fallback data (including benchmark 100 ETH pool / extra sample projects) blended with onchain reads.
- **Data/ops artifacts**: deployments/sepolia.json (real deployment/config), fixtures/ (example + local bootstrap allowlist/projects), docs for API/Remix/tests.

### Component boundaries / interfaces
- Frontend -> Sepolia RPC (viem): read contract views/events; wallet sends signed txs.
- Frontend -> contract: contribute/fund/register/finalize/withdraw calldata.
- Backend -> Sepolia RPC (viem): index events, read views for reconcile/verify.
- Backend -> SQLite: cached event-sourced state.
- Backend HTTP API -> consumer/frontend/operator: round/results/eligibility/calldata (backend optional for demo; contract is source of truth).
- Operator scripts/Remix -> contract: admin actions.

### Implemented vs planned (gap)
- Implemented: contract, tests, backend API/indexer/CLI, frontend dApp, Sepolia deployment record, docs.
- Planned/missing for repeatable demo: fresh round with future window + meaningful pool + real contributions; dependency install + green test/build evidence in this checkout; deploy automation/script; frontend truthfully reflecting closed/inert round or a new active round.

### CH-00 checkpoint
- Architecture evidence captured without modifying source.
- No new runtime components started; no deployments/transactions.
- Canonical docs established: plan.md, RESEARCH.md, action.md, ARCHITECTURE.md.

## CH-01 — Architecture checkpoint (2026-12-19, baseline verification)

### Verified technology/runtime versions (this environment)
- Node.js v24.20.0, npm 11.6.2 (Windows).
- Foundry forge/cast 1.8.1 (`%USERPROFILE%\.foundry\bin`).
- Solidity compiler config: solc 0.8.24, evm `cancun`, optimizer 200 runs (foundry.toml). OZ contracts 5.6.1, forge-std 1.1.2 (npm).
- Backend deps (lockfile): Fastify 5.12.7, viem 2.57.13, better-sqlite3 13.0.3, zod 4.6.7, vitest 4.1.12, TypeScript 5.9.3.
- Frontend deps (lockfile): React 18.3.1, Vite 5.4.21, viem 2.13.0, wagmi 2.9.0, TypeScript 5.4.5, Tailwind 3.4.3.

### Baseline verification status
- Contracts: compile + 21/21 Foundry tests PASS (no source changes).
- Backend: typecheck/build/tests PASS (40/40). Native `better-sqlite3` binary not built in this environment because VS Build Tools are missing; `npm ci --ignore-scripts` used for JS-level baseline.
- Frontend: production build PASS (`tsc && vite build`); no test script.

### Architecture implications
- The codebase is buildable/testable as-is on Node 24 except the better-sqlite3 native rebuild prerequisite on Windows.
- No architecture changes made; existing contract/backend/frontend boundaries remain valid.
- Main demo blocker unchanged: deployed Sepolia round closed/inert; need reproducible active round path.

## CH-02 — Architecture checkpoint (2026-12-19, backend runtime)

### Runtime verification
- Backend runs on Windows with system Node v24.20.0 (npm 11.6.2) using existing backend lockfile deps.
- `better-sqlite3@13.0.3` native binding works via packaged prebuilt `win32-x64` N-API binary; `npm ci --ignore-scripts` avoids node-gyp/VS Build Tools requirement on this machine.
- Fastify + SQLite startup verified: migration creates DB; `/health` reports `database":"ok"`, indexer disabled for local smoke; `/api/v1/rounds` responds.

### Operational note (no architecture change)
- Windows dev bootstrap for backend: `npm ci --ignore-scripts` (when no C++ toolchain) + Node >=20.12; avoid full rebuild unless native binary is incompatible.
- No code, schema, API, or deployment changes.

## CH-03 — Architecture checkpoint (2026-12-19, local demo)

### Added (local demo tooling only; no contract/backend/frontend behavior change)
- `scripts/demo-local-round.ps1`: Windows PowerShell local-Anvil lifecycle demo (deploy/configure/fund/contribute/finalize/withdraw/duplicate-withdraw check). Chain-id guard (31337 only); uses Anvil default test keys only.
- `scripts/local-merkle.mjs`: deterministic Merkle root/proof helper (sorted-pair keccak, matches contract leaf `keccak256(abi.encode(address))`).
- `deployments/local-anvil-latest.json`: generated local run record (addresses/tx hashes/observed values).

### Verified lifecycle (local)
- Contract lifecycle and QF math verified end-to-end on Anvil with reproducible expected-vs-observed wei values.
- No Sepolia/public-network interaction; no contract interface/logic changes.

## CH-04 - Architecture checkpoint (2026-12-20, integration rehearsal)

### Added (orchestration + evidence only)
- `scripts/e2e-local-rehearsal.ps1`: Windows PowerShell one-command rehearsal. Fresh local Anvil (chain 31337 guard), fresh deploy via CH-03 workflow, backend env pointing only to local RPC, isolated temp SQLite DB, Fastify + indexer, real event indexing gate, API/onchain assertions, restart-with-rewind replay, admin sync reruns, cleanup of only its own processes. Auto-selected ports; no hardcoded prior deployment address; no Sepolia config writes.
- `deployments/local-e2e-latest.json`: generated local integration record.

### Verified architecture behavior (no code change)
- Contract events -> viem `getLogs` -> idempotent SQLite writes (`tx_hash`, `log_index` unique key) -> Fastify `/rounds`, `/projects`, `/contributions`, `/results`, `/results/verify` all agree with direct onchain reads.
- `computeResults()` recomputes QF from raw contribution events; onchain `MatchFinalized` rows are cross-checked in `integrity.checks`; `matchSource=onchain` after finalization.
- Bootstrap aggregation reads (`finalized`, totals) can precede event indexing; the rehearsal therefore gates on indexed contribution count + integrity, not on `finalized` alone. This is an orchestration consideration, not an application defect.
- Indexer replay is idempotent: rewinding `last_indexed_block` and replaying all events changed no totals or results; reruns processed 0 new logs.

### Boundaries unchanged
- No contract/ABI, backend source, DB schema, API contract, frontend, manifest, or lockfile changes. Sepolia deployment record untouched; no public-network transactions.

## CH-05 - Architecture checkpoint (2026-12-20, functional frontend integration)

### Frontend integration (no contract/QF changes)
- frontend/src/config/contracts.ts: env-driven chain/RPC/contract/operator/round metadata; Sepolia defaults retained; local Anvil supported by env override. No sample round values.
- frontend/src/api/client.ts: typed API client for round/projects/contributions/results/verify/eligibility/proof/calldata; normalizes wei as bigint/decimal strings; surfaces API-unavailable errors.
- frontend/src/lib/wallet.ts: injected wallet connect + chain reads/switch + account/chain watchers; dev-only local-test bridge (gated by import.meta.env.DEV && VITE_LOCAL_TEST_MODE) for controlled harness use.
- frontend/src/hooks/useWeb3Round.ts: orchestrates data refresh, eligibility checks, contribution/withdraw transactions. Transactions are receipt-gated (submitted hash != confirmed). Post-confirm refresh waits for indexer visibility.
- UI components/pages render real indexed/on-chain-derived state: round phase, totals, projects, contributions, integrity checks, eligibility proof status, withdraw eligibility, and explicit estimated-vs-finalized match labeling.

### Verification harness
- scripts/e2e-local-frontend.ps1: starts fresh local Anvil (31337 guard), deploys/configures round, imports eligibility, runs backend indexer+API and Vite frontend with local env only; writes deployments/local-frontend-runtime.json; -Stop cleans up only its processes.

### Boundaries/notes
- No backend API/schema/contract changes required. No Sepolia deployment record modified. Browser wallet UI automation not executed in this environment.
## CH-06 - Browser-based functional verification checkpoint (2026-12-20)

- Component status: frontend + local harness runnable. PinchTab browser used against `scripts/e2e-local-frontend.ps1` (Anvil 31337, local backend/indexer, Vite frontend).
- Verified in browser: app loads; navigation to Explore/Donate works; dev-only local wallet bridge injection enables wallet connect and displays connected address/chain.
- Not verified in browser (NOT RUN): wrong-network transaction block, eligible contribution tx pending->confirmed, indexed totals refresh after tx, closed-round contribution prevention, finalized results display, eligible withdrawal, duplicate-withdrawal rejection UI, API/tx error visible feedback.
- Production safety: local test bridge is DEV+`VITE_LOCAL_TEST_MODE` gated; production dist contains no `__CHORUS_LOCAL_TEST__`.
- No contract/backend/frontend source behavior changes made.

## CH-07 - Browser transaction verification checkpoint (2026-12-20)
- Local harness (Anvil 31337 + backend/indexer + Vite) exercised via PinchTab real browser with dev-only local test bridge (controlled Anvil keys only).
- Verified in browser: connect (0x7099...79C8) and disconnect; eligible contribution submitted via UI and confirmed on-chain (0x64d7...6599, status 1); indexed totals refreshed in UI.
- Prep only (on-chain, not frontend): finalize tx 0xa006...43f3 status 1.
- Not browser-proven: wrong-network transaction block, pending banner capture, closed-round prevention, finalized allocation UI, frontend withdrawal, duplicate-withdrawal rejection UI, API/tx error feedback.
- Production safety confirmed: frontend build PASS; no __CHORUS_LOCAL_TEST__ in dist.
