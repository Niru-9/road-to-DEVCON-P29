# RESEARCH — Chorus (road-to-DEVCON-P29)

## December review · Evidence and limits

| Evidence | Interpretation |
| --- | --- |
| Sepolia configuration and subsequent local index | Two registered projects and a 100,000 wei pool. Zero contributions, ended and awaiting finalization at the last check |
| Local eligibility import | The three-address bootstrap list matched the published root. It cannot establish participation by a larger community |
| Browser comparison | One hypothetical gift of 10,000 wei versus four of 2,500 each produced a 20% / 80% split. This is a reproducible example, not recorded fundraising |
| Previous Vite build | Initial JavaScript dropped from 563.55 to 289.33 kB before compression. Bundle size alone does not measure interaction latency |
| Visitor feedback | The event title, operational counters and audit controls obscured the purpose. The revised brief calls for static content and no generated imagery |

The historical Anvil receipts below belong to local tests. Keep them distinct from Ethereum Sepolia in the later team report.

## CH-00 baseline (2026-12-19)

This file records repository evidence gathered during CH-00. Findings are labeled **VERIFIED**, **ASSUMED**, or **NOT CHECKED**.

### Repository / checkout (VERIFIED)
- Repo: `https://github.com/Niru-9/road-to-DEVCON-P29.git` (origin fetch/push).
- Checkout path: `N:\chorus\road-to-DEVCON-P29` (cloned into existing empty workspace `N:\chorus`).
- Branch: `main` (tracking `origin/main`).
- HEAD: `81b0bfc160c26dc73963938750f091f46876e2a0` — "docs: comprehensively update README with full dApp architecture and Sepolia details".
- Initial working tree: clean (`nothing to commit, working tree clean`).
- Recent commits: `81b0bfc` docs update, `b316516` frontend dApp, `f804b64` initial contract/backend commit.

### Product / problem framing (VERIFIED from README/plan/action)
- Product name in README/frontend: **CommonsFund**; problem-statement name: "Two Hundred Small Backers Should Beat One Whale" (Road to Devcon India / Problem Statement 2). User-facing target name for this workspace: **Chorus**.
- Goal: quadratic funding round for public-goods projects on Ethereum Sepolia (chain 11155111), with verifiable results.

### Expected stack presence (VERIFIED)
- **Solidity + Foundry**: present. `contracts/src/QuadraticFundingRound.sol`, `contracts/test/QuadraticFundingRound.t.sol` (21 tests), `foundry.toml` (solc 0.8.24, OZ remap, ds-test shim), `contracts/lib/ds-test/src/test.sol`, `contracts/remix/QuadraticFundingRound.sol` (flattened), `contracts/solc-out/` artifacts.
- **Fastify + Viem + SQLite backend**: present. `backend/package.json` deps include `fastify@5`, `viem@2`, `better-sqlite3`, `zod`; `backend/src/` has app/config/routes/db/chain/services/cli; 5 Vitest test files (`backend/test/*.test.ts`); Dockerfile + docker-compose.
- **React + Vite frontend**: present. `frontend/package.json` deps include `react@18`, `vite@5`, `viem@2`, `wagmi@2`, `tailwindcss`; `frontend/src/` pages/components/hooks/config/utils.
- No `contracts/script/` deployment script found (only `contracts/src` and `contracts/test` present). Deployment was manual/Remix per docs.

### Implemented components (VERIFIED by code/docs inspection)
- Contract `QuadraticFundingRound.sol`: Ownable2Step operator, Merkle eligibility (`keccak256(abi.encode(address))`), contribution window (`startTime/endTime`), per-(project,contributor) aggregation, `(Σ√c)^2` score via `Math.sqrt`/`Math.mulDiv` scaling, finalize-after-end, one-time withdraw with CEI + ReentrancyGuard, events including indexed contributor.
- Backend: Fastify API + Swagger, SQLite schema/migrations, event indexer (viem), Merkle service, results recomputation/verification engine, admin/read routes, CLI scripts (`migrate/sync/round:add/eligibility:import/verify/configure:round`).
- Frontend: multi-page hash-routed dApp (home/rounds/results/eligibility/withdraw/operator), onchain reads via viem public client, wallet connect/contribute flow, unsigned calldata helpers, Merkle proof generation in-browser, results/whale-vs-breadth display, CSV export.
- Deployment/config artifacts: `deployments/sepolia.json`, `fixtures/` example+local CSV/JSON, `docs/API.md`, `docs/REMIX_DEPLOY.md`, `docs/TEST_CASES.md`.

### Previously configured funding round (VERIFIED from deployments/sepolia.json + onchain reads)
- Network: Ethereum Sepolia, chainId 11155111.
- Contract: `0x634740A6D3334e23c24B22F73C01e69431d8310F` (deployment block 12024921, tx recorded in deployments/action docs).
- Operator/owner (onchain): `0x0d3477209913afFAF06CDe63Dd0F13f4C5728135`.
- Round window (onchain): start `1793318400` (2026-10-30T00:00:00Z), end `1793923200` (2026-11-06T00:00:00Z).
- Eligibility root (onchain): `0x8cb9e2e36fe9067175bda04ac3c341bbd275bd315a2380a3aab07c152a60cfbc` (3-leaf bootstrap allowlist per docs).
- Projects (onchain count 2): #0 Tamil and Kannada wallet-docs translations (`0xF859C8B7462a9e30Ee4ec627ca2cAab1b1a04DF7`), #1 Marathi Solidity video series (`0xBc86656811F5D6e90AACE15B1cd9267658290a8D`).
- Matching pool (onchain): `100000` wei (0.0000000000001 ETH) — economically negligible; additive top-up possible before endTime.
- totalContributions 0, finalized false (onchain at CH-00 check).

### Incomplete / unverified / risky areas (VERIFIED unless noted)
- **Round window is closed** (endTime 2026-11-06T00:00:00Z; current date 2026-12-19). Contributions would revert; a fresh contribution demo on this deployed round is impossible. (VERIFIED by onchain endTime + current date.)
- **No contributions recorded / not finalized** on deployed round; matching pool tiny (100000 wei). (VERIFIED onchain.)
- **Frontend data integrity is mixed**: `useWeb3Round.ts` seeds hardcoded demo projects/summary (includes extra projects not onchain) and displays a 100 ETH benchmark pool when onchain pool is tiny; onchain refresh exists but fallback/demo state is substantial. Results page computes breadth-vs-whale example from display pool, not purely onchain-recorded round outcome. (VERIFIED by code inspection.)
- **Dependencies not installed**: root `node_modules`, `backend/node_modules`, `frontend/node_modules` absent. Foundry tests cannot run without OZ/forge-std deps installed. (VERIFIED.)
- **No Foundry deploy script** (`contracts/script/` missing) despite problem statement mentioning deploy script. (VERIFIED.)
- **Backend DB/artifacts not present locally** (`backend/data/qf.db`, dist, build outputs absent). (VERIFIED.)
- **Historical docs contain strong "complete/passing" claims** (README/action) that are environment-dependent; tests not re-run in this checkout. (ASSUMED claims were true in original environment; NOT CHECKED here.)
- **Secrets hygiene**: `.env.example` contains no secrets; no tracked `.env` found; git history not audited for secrets beyond tracked-file scan. (PARTIALLY VERIFIED.)

### Baseline checks run (CH-00)
| Check | Command | Result |
|---|---|---|
| Tooling | `node -v` / `npm -v` / `git --version` | Node v24.20.0, npm 11.6.2, git 2.51.0.windows.1 (VERIFIED). |
| Foundry available | `forge --version` / `cast --version` (UserProfile\.foundry\bin) | forge/cast 1.8.1 available but not on PATH (VERIFIED). |
| Repo state | `git remote -v`, `git branch --show-current`, `git rev-parse HEAD`, `git status`, `git log --oneline -5` | Clean main at 81b0bfc, origin matches expected repo (VERIFIED). |
| Dependency presence | Test-Path checks for node_modules/out/cache/dist/db | All absent (VERIFIED). |
| Contract tests | `forge test -vvv` (from repo root) | **NOT RUN (blocked)** — missing `node_modules/@openzeppelin/contracts` and `node_modules/forge-std` imports; compile failed. No deps installed per constraints. |
| Backend tests/typecheck | (not executed) | **NOT RUN** — backend dependencies not installed. |
| Frontend build | (not executed) | **NOT RUN** — frontend dependencies not installed. |
| Onchain sanity (read-only) | `cast call` owner/projectCount/matchingPool/totalContributions/finalized/startTime/endTime/eligibilityRoot | Contract reachable on Sepolia; values match deployments record (VERIFIED). |

### Biggest blocker to a repeatable Sepolia demo (evidence-based)
The deployed round is **closed and inert for demo purposes**: endTime is 2026-11-06T00:00:00Z (passed), `totalContributions=0`, `finalized=false`, and `matchingPool=100000` wei. A repeatable demo cannot show the core contribute→finalize→withdraw flow on this contract; it requires either a new round deployment/configuration (with a future window and meaningful pool) or an explicitly scoped demo against a freshly deployed local/test round. Secondary blockers: missing installed dependencies prevent re-running tests/builds; frontend mixes demo/hardcoded state with onchain reads.

### Open questions / decisions needed
- Should the next demo use a **new Sepolia deployment** (new endTime) or a local Anvil/Foundry demo? (Affects repeatability and acceptance-criteria #9 already satisfied by existing address.)
- Should the frontend be made to reflect **only onchain round state** (and handle the closed round honestly) or keep demo storytelling?
- Is the 3-address bootstrap allowlist acceptable for demo, or is a real attendee CSV required?
- Should we add a Foundry deploy script for reproducibility (problem statement asks for deploy script)?

## CH-01 — Dependency setup and baseline verification (2026-12-19)

### Environment (VERIFIED)
- Node v24.20.0, npm 11.6.2, git 2.51.0.windows.1.
- Foundry: forge/cast 1.8.1 at `%USERPROFILE%\.foundry\bin\forge.exe` (not on PATH in shell; used full path / PATH prefix for session).

### Dependency installation
| Area | Command | Result | Notes |
|---|---|---|---|
| Root (contracts/tooling) | `npm ci` | PASS | Added 11 packages. `node_modules/` present (OZ 5.6.1, forge-std 1.1.2, solc 0.8.24). npm audit reported 3 vulns (not acted on). |
| Backend | `npm ci` | FAIL | `better-sqlite3` native rebuild failed: node-gyp could not find Visual Studio Build Tools (`gyp ERR! find VS`). No app code changed. |
| Backend (fallback, no lifecycle scripts) | `npm ci --ignore-scripts` | PASS (partial install) | JS deps installed; native addon not built. Sufficient for TS typecheck/build and Vitest suite in this environment. |
| Frontend | `npm ci` | PASS | Added 595 packages. npm audit reported 32 vulns (not acted on). |

### Verification results
| Check | Command | Result | Evidence |
|---|---|---|---|
| Contracts compile | `$env:PATH="$env:USERPROFILE\.foundry\bin;$env:PATH"; forge build` | PASS (warnings only) | Compiled; compiler lint warnings in tests (unchecked return / locked-ether in ReentrantPayout test helper) — pre-existing test code, no source changes. |
| Contracts tests | `$env:PATH="$env:USERPROFILE\.foundry\bin;$env:PATH"; forge test -vvv` | PASS | 21 passed, 0 failed, 0 skipped (1 suite). |
| Backend typecheck | `cd backend; npm run typecheck` (`tsc --noEmit`) | PASS | No errors. |
| Backend tests | `cd backend; npm test` (`vitest run`) | PASS | 5 files passed, 40 tests passed, 0 failed. |
| Backend build | `cd backend; npm run build` (`tsc -p tsconfig.build.json`) | PASS | Built successfully. |
| Frontend build | `cd frontend; npm run build` (`tsc && vite build`) | PASS (warning) | Built successfully; Vite chunk-size warning (>500kB main chunk) — no code change. |
| Frontend tests | `cd frontend; npm test` | NOT RUN (no script) | `package.json` has no `test` script. |
| Frontend typecheck (standalone) | covered by build | PASS | `tsc` runs as part of `npm run build` and succeeded. |

### Compatibility / blocker notes (VERIFIED)
- **Backend native build blocker:** `better-sqlite3@13` requires local C++ toolchain (Visual Studio Build Tools) for `node-gyp rebuild` on this machine/Node 24 setup. `npm ci --ignore-scripts` is a workable local baseline workaround; a clean runtime that needs the native SQLite binding may still require build tools or a prebuilt-compatible Node version.
- **Frontend bundle warning:** single 530 kB JS chunk; functional but noted.
- **No application source defects observed** during baseline; contract test warnings are lint/style-level in tests.

## CH-02 — Backend runtime restoration (2026-12-19)

### Problem
- CH-01: `npm ci` in `backend/` failed because `better-sqlite3@13.0.3` install script triggered `node-gyp rebuild`; no Visual Studio Build Tools present on Windows. JS deps/tests could run with `npm ci --ignore-scripts`, but native SQLite binding/runtime was not verified.

### Resolution (no manifest/lockfile changes)
- **System Node:** v24.20.0 (npm 11.6.2) — satisfies backend `engines.node >=20.12`.
- **Approach:** `npm ci --ignore-scripts` in `backend/` (preserves lockfile/exact versions). `better-sqlite3@13.0.3` ships prebuilt `prebuilds/win32-x64.node` (N-API) compatible with Node 24; no source rebuild required.
- **Probes (temp only, no system install / no dep changes):** downloaded portable Node 22.14.0 and 20.18.3 zips to `%TEMP%\opencode` to compare ABI behavior. Node 22 + prebuilt: OK. Node 20.18.3 + prebuilt: native load crashed on DB operation (access violation) — not used. System Node 24 confirmed compatible.
- **No system-level install performed. No package manifests/lockfiles changed.**

### Verification (all on system Node v24.20.0)
| Check | Command / method | Result | Evidence |
|---|---|---|---|
| Native binding loads | `node -e "require('./node_modules/better-sqlite3')..."` (backend dir) | PASS | Module loaded. |
| SQLite executes | `node -e "... new D(':memory:'); create/insert/select ..."` | PASS | Returned `{"x":1}`. |
| DB init/migration | `$env:DATABASE_PATH='C:\Users\NIRUPAM\AppData\Local\Temp\opencode\chorus-ch02.db'; $env:INDEXER_ENABLED='false'; npm run migrate` | PASS | "Database ready..." / "Schema migrated (idempotent...)"; DB file created (94208 bytes). |
| Backend starts (Fastify) | same env + `HOST=127.0.0.1 PORT=3011 ADMIN_API_KEY='' npm run dev` | PASS | Listening on `http://127.0.0.1:3011`, indexer disabled log. |
| API endpoint responds | `Invoke-WebRequest http://127.0.0.1:3011/health` and `/api/v1/rounds` | PASS | `/health` => `{"status":"ok","service":"qf-round-backend","version":"1.0.0","database":"ok","indexer":{"enabled":false,...},"rounds":0}`; `/api/v1/rounds` => `{"data":[],"meta":{"count":0,"chainId":11155111}}`. |
| Backend typecheck | `npm run typecheck` | PASS | clean. |
| Backend build | `npm run build` | PASS | clean. |
| Backend tests | `npm test` (vitest) | PASS | 5 files, 40 passed, 0 failed. |

### Remaining runtime note
- Full `npm ci` (with scripts) still requires VS Build Tools on this machine; use `npm ci --ignore-scripts` for Windows envs without C++ toolchain when prebuilt better-sqlite3 binary is compatible.

## CH-03 — Reproducible local funding round lifecycle (2026-12-19)

### Demo script (local Anvil only)
- Script: `scripts/demo-local-round.ps1` (PowerShell, Windows-compatible).
- Helper: `scripts/local-merkle.mjs` (builds Merkle root/proofs using existing `backend/node_modules/viem`; no network).
- Execution: `powershell -ExecutionPolicy Bypass -File scripts/demo-local-round.ps1`
- Safety: refuses RPC chain-id != 31337; starts local Anvil only if not running; stops Anvil it started. Uses well-known Anvil default test keys only (NOT real keys). No Sepolia/public txs.

### Scenario (deterministic, wei)
- Sponsor matching pool: 100000000000000000000 (100 ETH).
- Project A (2 independent contributors, 3 contributions): Alice 1e18 + Alice 1e18 (repeat, same contributor) + Bob 1e18 = 3e18 total.
- Project B (1 contributor): Carol 4e18 = 4e18 total.
- sqrt(2e18)=1414213562, sqrt(1e18)=1000000000 => sumRoots A=2414213562, scoreA=5828427122944727844.
- sqrt(4e18)=2000000000 => scoreB=4000000000000000000.
- totalScore=9828427122944727844.
- Expected matchA=floor(scoreA*pool/totalScore)=59301728038844666596; matchB=40698271961155333403; dust=1 wei; allocated sum=99999999999999999 <= pool.

### Observed (fresh Anvil run, repeatable)
- Deployed contract: 0x5FbDB2315678afecb367f032d93F642f64180aa3 (local). Deploy tx 0x28dae...04d8d.
- Eligibility root: 0xfdae77a3bbb8435de4b1d3bf1d814bc0abbf82e59234c96d1c1277bc349f360b (Alice/Bob/Carol).
- Contributions: A1 0x4a0d...9acc (Alice 1e18), A2 0xfb06...53fc (Alice repeat 1e18), A3 0x4ed9...1395 (Bob 1e18), B1 0x0a05...73cc (Carol 4e18).
- ScoreA observed 5828427122944727844; ScoreB 4000000000000000000 (match expected).
- Finalize tx 0x786f...e33d (after time warp past end). MatchA 59301728038844666596; MatchB 40698271961155333403 (match expected).
- Withdraw A 0x0483...772c; Withdraw B 0x9d96...4b9a. Duplicate withdraw (project A) correctly reverted.
- Repeat run: same scores/matches/duplicate-withdraw rejection/outcomes on fresh Anvil (timestamps/tx hashes differ per fresh run; math/lifecycle identical).

### Verification
- Existing Foundry tests: PASS (21/21, 0 failed, 0 skipped).
- Demo executed from fresh local state: PASS. Repeat demo: PASS (math/lifecycle reproducible).
- Quadratic property demonstrated: Project A (2 independent smaller donors, 3 ETH total) received larger match (59301728038844666596 wei) than Project B (1 whale, 4 ETH total, 40698271961155333403 wei). Repeat contribution by same address did not create an extra independent contributor.

### Gaps / notes
- Script depends on Foundry (`forge`/`cast`/`anvil`) and Node (for merkle helper). It assumes backend deps installed (`node_modules/viem`) for merkle helper.
- Local artifact `deployments/local-anvil-latest.json` is generated (local demo record; not a Sepolia deployment).
- No contract/source app behavior changed.

## CH-04 - Backend and blockchain integration (2026-12-20)

### Rehearsal flow (local only)
- Script: `scripts/e2e-local-rehearsal.ps1`; command: `powershell -ExecutionPolicy Bypass -File scripts/e2e-local-rehearsal.ps1`.
- Fresh Anvil on auto-selected ports, chain-id guard 31337 only; no real keys; no Sepolia config files or transactions touched.
- Backend config supplied via process-local env vars: `CHAIN_ID=31337`, `RPC_URL=<local Anvil>`, `ROUND_ADDRESS=<freshly deployed address>`, `ROUND_START_BLOCK=<deploy block>`, `DATABASE_PATH=<temp isolated DB>`, `INDEXER_ENABLED=true`, `INDEXER_POLL_MS=1000`, `INDEXER_CONFIRMATIONS=0`, `INDEXER_BATCH_BLOCKS=5000`, `ADMIN_API_KEY=local-admin-key` (local test value).
- SQLite DB is created in TEMP and migrated idempotently by `openDatabase()`; Fastify serves from `backend/dist/index.js`.
- Readiness gate: poll `/api/v1/rounds/<address>/contributions` until `meta.total == 4` **and** `/results` reports `integrity.ok == true` **and** `round.finalized == true`. (Bootstrap reads `finalized` from chain before events are indexed, so `finalized` alone is not an indexing-ready signal.)

### Verified integration values (exact integers, wei)
- Pool `100000000000000000000`; contributions total `7000000000000000000`; totalScore `9828427122944727844`.
- Project A: `3000000000000000000` from 2 unique contributors; score `5828427122944727844`; match `59301728038844666596`; matchSource `onchain`; withdrawn true; withdrawn match `59301728038844666596`.
- Project B: `4000000000000000000` from 1 unique contributor; score `4000000000000000000`; match `40698271961155333403`; matchSource `onchain`; withdrawn true; withdrawn match `40698271961155333403`.
- Allocated matches `99999999999999999999`; unallocated dust `1`. Backend values equal observed onchain values exactly (no approximation, no fixtures).
- `/results/verify` reports `integrity.ok=true`, `scoresMatchOnchain=true`, `matchesMatchOnchain=true`; duplicate withdrawal reverted onchain.

### Indexer reliability
- Backend stopped; `last_indexed_block` reset to 0 in the isolated DB; backend restarted with identical env; indexer replayed every event from the deploy block. Results snapshot unchanged, contribution rows still 4.
- Two admin `POST /api/v1/admin/rounds/<address>/sync` reruns: contribution count stayed 4; second rerun `logsProcessed=0`; results snapshot unchanged.
- Rehearsal run twice from fresh local states: both PASS with 29/29 checks true; identical wei values and replay behavior.

### Defects corrected (orchestration only)
- Initial readiness condition checked `results.data.round.projectCount`, which does not exist in the `/results` payload (it belongs to `/rounds` summaries); replaced with contributions-count + integrity + finalized gate.
- Admin sync POST without `Content-Type` was rejected by Fastify (`FST_ERR_CTP_INVALID_MEDIA_TYPE`); script now sends `application/json` with `{}` and the `x-admin-key` header.
- No backend source, schema, API, ABI, contract, or dependency defect found; no backend regression test required. No manifests/lockfiles changed.

### Notes
- Generated artifact: `deployments/local-e2e-latest.json` (local run record, not a Sepolia deployment).
- Script depends on Foundry (`forge`/`cast`/`anvil`) and Node deps already installed for the Merkle helper and backend runtime.

## CH-05 - Functional Frontend Integration (2026-12-20)

- Frontend is now wired to environment-driven config (VITE_CHAIN_ID/NAME/RPC_URL/CONTRACT_ADDRESS/OPERATOR_ADDRESS/ROUND_START_BLOCK/API_URL/ROUND_NAME/EXPLORER_URL) with Sepolia defaults preserved; local Anvil/Sepolia switching is config-only.
- Live app data comes from the backend/indexer API (round/projects/contributions/results/verify/eligibility proof/calldata). No automatic sample-data fallback in live UI paths.
- Wallet/tx behavior: injected EIP-1193 connection, chain-id validation, switch-network action, receipt-gated pending/confirmed/failed states, disabled unavailable actions with explanations, exact-wei amount parsing via viem.parseEther.
- UI distinguishes estimated/computed match previews from finalized on-chain match allocations; withdrawal requires finalized round + matching payout wallet + not-yet-withdrawn project.
- Local verification (fresh Anvil harness + backend + frontend served): real round/projects loaded; eligible proof root matched on-chain; 4 contributions indexed (including same-contributor repeat) with exact expected totals/scores/matches; finalize reflected as onchain; payout withdrawal confirmed; duplicate withdrawal reverted AlreadyWithdrawn. Frontend build PASS. Browser click-smoke NOT RUN.
## CH-06 - Browser-based functional verification (2026-12-20)

- Browser automation available: PinchTab (`pinchtab` CLI) with local headless browser. No MCP browser tool in this harness session; used PinchTab commands.
- Started local harness: `powershell -ExecutionPolicy Bypass -File scripts/e2e-local-frontend.ps1` (PASS). Runtime: frontend `http://127.0.0.1:49812`, API `http://127.0.0.1:38500`, RPC `http://127.0.0.1:24795`, contract `0x5FbDB2315678afecb367f032d93F642f64180aa3`, chain 31337.
- Application/navigation: PASS. PinchTab loaded home and navigated to Explore/Donate; UI showed real indexed projects and round state (no sample-data fallback observed).
- Wallet connection: PARTIAL PASS. With dev-only bridge injected in browser runtime (`window.__CHORUS_LOCAL_TEST__` = Anvil default test key, chain 31337, local harness only), clicking "Wallet Required" connected and showed `0xf39F...2266` on chain 31337. Disconnect/wallet-switch UI not exercised.
- Network validation: NOT RUN in-browser end-to-end. Wrong-chain bridge injection produced a wallet/network error in an earlier probe, but required wrong-network-blocks-transaction flow was not fully exercised through a contribution attempt.
- Contribution / tx pending->confirmed / indexed refresh: NOT RUN in-browser.
- Round lifecycle closed/finalized UI / withdrawal / duplicate withdrawal: NOT RUN in-browser.
- API failure / tx error visible feedback: NOT RUN in-browser.
- Production wallet safety: PASS. Bridge gated by `import.meta.env.DEV && VITE_LOCAL_TEST_MODE==='true'`; built dist contains no `__CHORUS_LOCAL_TEST__` string (count 0).
- Defects corrected: none. No frontend source changes.
- Frontend production build: PASS (`npm run build --prefix frontend`).

Remaining gap: complete full browser-driven transaction/lifecycle/error checks (contribute, pending/confirmed, indexed refresh, wrong-network block, finalize+withdraw+duplicate withdraw, visible error states) with evidence.

## CH-07 - Browser transaction verification (2026-12-20)
- Fresh local harness started via scripts/e2e-local-frontend.ps1 (Anvil 31337, local backend/indexer, Vite frontend). PinchTab browser used; dev-only window.__CHORUS_LOCAL_TEST__ bridge used with controlled Anvil test accounts only.
- Evidence (screenshots): C:\Users\NIRUPAM\AppData\Local\Temp\opencode\ch07\A1-connected.png (wallet connected), A2-wallet-menu.png/A3-disconnected.png (disconnect), 05-after-contrib-debug.png/13-results-refreshed.png (contribution confirmed + totals refreshed), 10-contribute-drawer.png (contribution drawer). Wrong-network attempt screenshot: B1-wrong-network.png / A4-wrong-network-drawer.png (inconclusive; UI did not show wrong-network state after reconnect in that attempt).
- On-chain receipts (local Anvil): contribution tx 0x64d752c19bfe37e5229ae0401a783e1d42a07c3d579914acc7e53af1e71c6599 status 1 (success), block 5, from 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 to 0x5FbDB2315678afecb367f032d93F642f64180aa3, value 0.05 ETH, Contribution event emitted. Finalize prep tx 0xa006bf7e27f38a7fcb1ff727b21b702dafc4e78a1bd80f31d55a394a697f43f3 status 1 (prep only; not a frontend withdrawal test).
- Browser-verified: connect/disconnect PASS; contribution through frontend PASS; indexed totals refresh PASS. Not browser-proven: wrong-network tx block, pending-state banner capture, closed-round prevention, finalized allocations UI, frontend withdrawal, duplicate withdrawal rejection UI, API/tx error visible feedback.
- Production safety: npm run build --prefix frontend PASS; __CHORUS_LOCAL_TEST__ string count in frontend/dist/assets/*.js = 0.
- No source defects corrected; no Sepolia txs; no contract changes.
