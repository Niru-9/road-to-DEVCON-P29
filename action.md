# Chorus delivery log

## Live MetaMask verification · 20 December 2026

The [Sepolia receipt](https://sepolia.etherscan.io/tx/0x952b9fbc27235be90bfa6ea51bd7a99ae1ce8f4b3e9eb7bfbb930921c84b59ab) confirms a single 0.0001 test ETH contribution to the wallet guides in block 12375686. Verified the automatic update in Brave and checked the transaction hash against My giving. Discover and project details agreed on the 0.001 test ETH provisional match. The wallet paid a separate 0.000883484798487424 test ETH fee. The network gas quote understated the wallet priority fee. The review now defers final pricing to the wallet and the history can retrieve gas paid from the receipt.

## Contribution readiness

Added project funding breakdowns, wallet-specific receipt groups and separate confirmation and indexing messages. Added a December demo launcher and read-only preflight using the public deployment record. The production frontend, four contribution checks, 40 backend tests and the isolated Anvil rehearsal passed. The rehearsal rendered My giving against the local API and checked that a 0.0001 test ETH gift to the only funded project produced a 0.001 estimate and 0.0011 project total. This is independent of the live receipt.

## Contributor interface refresh

Updated the landing page and contributor app with a shared light palette, static project illustrations and indexed funding details. Checked Discover, matching help, saved projects, project details, the disconnected wallet dialog and My giving. The production build and four contribution checks passed. No wallet approval or transaction was requested during UI verification.

## December round verified on Sepolia

[Deployment and funding](https://sepolia.etherscan.io/tx/0x600067cec0e0c0f7e9574a999cfd3e4ec032f95ea4802209d7e4b730ec7c9d64) at block 12375545 created the round with 0.001 test ETH. Verified [wallet guides](https://sepolia.etherscan.io/tx/0x1344affb9832ae24397a6196e499791d5aa681cf696609a52aad6224a349ca77) and [Solidity lessons](https://sepolia.etherscan.io/tx/0xa12b0ab20b98cca023e85cd4cd381897634afb3e7f69ffcc5616e029ea60b702) registrations. The API passed integrity and eligibility checks. No contribution was recorded at block 12375565.

## New Sepolia round preparation

Added a local MetaMask deployment page and a separate session API. The indexer now reads contract totals at the same block as its events. The frontend waits longer for indexing and offers a 0.0001 test ETH preset. The contract and frontend compiled, all 40 backend tests passed and the isolated Anvil rehearsal passed twice after the indexing fix. Sepolia signatures and verification are pending.

## Sepolia wallet update

The contributor frontend now uses Sepolia test ETH throughout. This supersedes the earlier practice budget and simulated history. Wallet balance is independent of the rounds API. Contributions require verified open round data, eligibility, fee review and wallet approval. The build and four local transaction checks passed. Browser checks covered the missing wallet, archive and disconnected history. No wallet was authorized, no transaction was sent and the backend stayed stopped.

## 20 December 2026 · Public frontend and presentation

The earlier frontend pass replaced six simulated projects with the two indexed Sepolia registrations. The team can launch the local UI and API together with npm.cmd run present. The index synchronized, and the three bootstrap addresses reproduced the contract root. No wallet transaction was submitted in that pass.

The production build separated wallet code from the initial page. The prior browser check covered project details, Escape and focus return, a phone-width comparison and results. The 20,000/80,000 wei split was a calculation only.

The latest request changes the priority. Update all project Markdown first, then use a still, content-led public design. Explain the problem and matching through real project contexts. Drop event naming, index heights, export controls and wallet administration from the visitor route. Generated illustrations were explored and excluded. Backend work and new testnet transactions are deferred.

## Public page delivery and verification

Updated all 15 project Markdown files, then reviewed Orchid’s public layout and rewrote the visitor experience. The public page omits internal names, addresses, block telemetry, exports and operator controls. It uses Base UI for the example dialog and questions. There is no motion or generated imagery.

The frontend build passed with a 268.60 kB initial JavaScript bundle, 88.49 kB compressed. The frontend-only preview showed both archived registrations and the closed date with the server API stopped. Browser checks covered desktop, 390 px mobile width without horizontal overflow, ₹20 / ₹80 and ₹50 / ₹50 examples, reset, Escape focus return, FAQ and back-to-top navigation. The connected path was not retested in this pass. No backend or chain changes.

## Contributor frontend

Open App now takes visitors to /app. Discover, Saved, project details, My giving and My wallet are separate from the team tools. The closed round uses a local ₹500 practice budget and a hypothetical ₹100 match. No backend, contract or deployment files changed in this pass.

The frontend build passed. Browser checks covered opening the app, bookmarking, rejecting a ₹501 practice gift, reviewing and saving ₹100, reloading, the offline wallet explanation, mobile layouts at 375 and 390 px, and a ₹20 / ₹80 match after adding four hypothetical supporters to the second project. Reset preserved the bookmark. Both test entries were then removed. The connected Sepolia contribution path remains unverified for this interface.

## Historical deployment and integration evidence

Status labels below describe the date of each checkpoint. The October window ended on 6 November. See [current scope](plan.md).

## Action Report — Quadratic Funding Round (Problem 2)

**Date:** 2026-10-30
**Scope:** Solidity contract + backend services only. No frontend, no automated
deployment, no GitHub push.
**Deployment status:** **DEPLOYED on Sepolia and verified on-chain.**
`0x634740A6D3334e23c24B22F73C01e69431d8310F`, block `12024921`, tx
`0x9920560939f964b6f4ecb6e39e5d7b146eb645528e2f252645959ed689cb5b9c`.
Operator/owner: `0x0d3477209913afFAF06CDe63Dd0F13f4C5728135`.
Round configuration: **COMPLETE** — eligibility root, two projects, and a
matching pool are live (see §0). Contributions are open until 2026-11-06.

---

## 0. Round configuration pass (2026-10-30, later)

The four operator calls were submitted from the owner wallet and confirmed. Every
value below was read directly from Sepolia at block `12027466`.

| Action | Transaction | Block |
| --- | --- | --- |
| `setEligibilityRoot(0x8cb9…)` | `0xf99b3637eb7c14475863eec61ff0ce21d8c9abf5c58ba5134799acf4d697d44f` | `12027441` |
| `registerProject` id `0` | `0x5a542b6458758bf083b8513678eccc620e121d744d6c0e3da1dad9d8c902f1de` | `12027454` |
| `registerProject` id `1` | `0xbd724ec13a17a65866d27f29211470c40a3cd82b667607ec87abba454e9f5821` | `12027457` |
| `fundPool()` | `0x3c223269732d48223a240aed9edf121817c1889d1234748f93f0d473b6a72db9` | `12027461` |

### Current on-chain state

| Field | Value |
| --- | --- |
| `eligibilityRoot` | `0x8cb9e2e36fe9067175bda04ac3c341bbd275bd315a2380a3aab07c152a60cfbc` |
| `projectCount` | `2` |
| `matchingPool` | `100000` wei (`0.0000000000001 ETH`) |
| `totalContributions` | `0` |
| `totalScore` / `totalMatchAllocated` | `0` / `0` |
| `finalized` | `false` |
| Contract balance | `100000` wei |

**Projects (registration order = project id):**

| id | payout | name | metadataURI |
| --- | --- | --- | --- |
| 0 | `0xF859C8B7462a9e30Ee4ec627ca2cAab1b1a04DF7` | Tamil and Kannada wallet-docs translations | `'' ''` |
| 1 | `0xBc86656811F5D6e90AACE15B1cd9267658290a8D` | Marathi Solidity video series | `'' ''` |

**Allowlist (3 leaves):** operator `0x0d34…` plus both payout wallets. The Merkle
proofs for all three were verified with `isEligible` against the deployed
bytecode on a local chain (`true` for each) before the root was published.

### Two data notes

- **`metadataURI` is the literal 5-byte string `'' ''`** (`0x2727202727`) on both
  projects — the empty string was entered as `'' ''` in Remix. It is valid and
  harmless, but immutable for these project ids. A new metadata value would
  require registering a new project.
- **The matching pool is `100000` wei, not `0.01 ETH`.** It is non-zero, so
  contributions work, but it is economically negligible. `fundPool` is additive:
  call it again from the operator wallet before `endTime` to top the pool up. No
  redeploy is needed.

### Files added/changed for this pass

| File | Change |
| --- | --- |
| `fixtures/eligibility.local.csv` | **Added** — 3-address bootstrap allowlist (operator + both payouts). |
| `fixtures/projects.local.json` | **Added** — the two projects with the supplied payout addresses. |
| `backend/scripts/configure-round.mjs` | **Added** — one-command runner for root/projects/pool; dry-run mode; prints proofs. |
| `backend/package.json` | Added `configure:round` npm script. |
| `backend/data/qf.db` | Synced the four configuration events; `verify` and `reconcile` pass. |
| `deployments/sepolia.json` | Added `configuration`, `projects`, `verifiedAtBlock`, `configuredAt`; status now `configured-awaiting-contributions`. |
| `README.md` | Status now points at the live Sepolia address and `action.md`. |
| `fixtures/README.md` | Documented the two new local fixture files. |

### Backend indexer

`npm run sync -- 0x6347…` replayed the four configuration events
(`logsProcessed: 4`). `npm run verify -- 0x6347…` now reports
`integrity.ok = true` and `reconcile.ok = true`, with `2` projects indexed and
`matchingPoolWei = 100000`. The only warning is the expected
"The round is not finalized; match amounts are previews, not claims."

---

## 1. What was done in the initial pass

1. Verified the actual contract source and backend source (not the prior report).
2. Fixed the Foundry test harness, which was red for reasons unrelated to the
   contract:
   - Contributors/operator had no ETH, so payable calls reverted with empty data.
   - `vm.prank` was consumed by the `_proof(...)` static calls evaluated inside
     the `contribute` argument list, so `contribute` ran as the test contract and
     returned `NotEligible`.
   - The reentrancy test pointed at project id `1` while registering the attacker
     as project `0`.
3. Added the missing `ds-test` shim and remapping so the pinned
   `forge-std@1.1.2` works with this Foundry install.
4. Re-ran the full contract suite, the solc compile, the Remix flatten, and the
   backend typecheck + test suite.
5. Corrected documentation that claimed the Foundry suite could not be run.
6. Confirmed no private keys, mnemonics, or fake deployment addresses exist.
7. Verified the operator's Sepolia deployment directly via RPC and recorded the
   real address, block, tx, owner, and constructor values in
   `deployments/sepolia.json`.

---

## 2. Files changed in the initial pass

| File | Change |
| --- | --- |
| `contracts/test/QuadraticFundingRound.t.sol` | Fund actors in `setUp`; build Merkle proofs before `vm.prank`; fix reentrancy test project id. |
| `contracts/lib/ds-test/src/test.sol` | **Added** vendored `DSTest` shim (missing from `forge-std@1.1.2`). |
| `foundry.toml` | Added `ds-test/=contracts/lib/ds-test/src/` remapping. |
| `contracts/remix/QuadraticFundingRound.sol` | Regenerated via `npm run flatten:remix`. |
| `contracts/solc-out/*` | Regenerated compiler artifacts via `npm run compile:solc`. |
| `README.md` | Corrected the Foundry test status (21/21 passing). |
| `docs/TEST_CASES.md` | Corrected the Foundry test status and documented the `ds-test` shim. |
| `docs/REMIX_DEPLOY.md` | Replaced stale January-2026 example timestamps with current-valid ones. |
| `deployments/sepolia.json` | Filled with the verified Sepolia address, block, tx, owner, and constructor values. |
| `action.md` | **Added** this report. |

### Delivered implementation verified (unchanged this pass)

- `contracts/src/QuadraticFundingRound.sol` — round contract.
- `backend/src/` — Fastify API, SQLite indexer, Merkle eligibility service,
  independent results engine, unsigned calldata builders.
- `backend/test/` — 40 Vitest tests.
- `fixtures/` — example-only inputs (explicitly not a real allowlist).
- `deployments/sepolia.json` — verified live Sepolia deployment record.

---

## 3. Initial-pass verification results (exact)

### Contract — Foundry

Command (forge is not on `PATH`; invoked directly):

```powershell
& "$env:USERPROFILE\.foundry\bin\forge.exe" test -vv
```

Result:

```text
Suite result: ok. 21 passed; 0 failed; 0 skipped
Ran 1 test suite: 21 tests passed, 0 failed, 0 skipped
```

All 21 tests pass, including:

- `test_ScoreIsSquareOfSummedSquareRoots`
- `test_RepeatedContributionsAggregatePerContributor`
- `test_MatchesScaleToPoolAndNeverExceedIt`
- `test_ZeroContributionsLeavesPoolUnallocated`
- `test_ContributeRevertsForIneligibleAddress`
- `test_ContributeRevertsWithoutProofEvenIfAddressWasEligible`
- `test_ContributionEventCarriesContributor`
- `test_FinalizeRevertsBeforeRoundEnds`
- `test_ContributeRevertsAfterRoundEnds`
- `test_ContributeRevertsBeforeRoundStarts`
- `test_ProjectCanWithdrawOnlyOnce`
- `test_ReentrantPayoutCannotWithdrawTwice`
- `test_OnlyPayoutCanWithdraw`
- `test_WithdrawRevertsBeforeFinalization`
- `test_OnlyOperatorCanRegisterProjects`
- `test_RegisterRevertsForDuplicatePayout`
- `test_OperatorCanFundPoolBeforeEnd`
- `test_ReclaimUnallocatedPoolOnlyAfterFinalization`
- `test_DirectEthTransferIsRejected`
- `test_ScoreOfRejectsUnknownProject`
- `test_ContributionsAndMatchesAreFullyWithdrawable`

> Note: root-level `npm test` still fails in this shell because it calls `forge`
> without a path. Use the direct command above, or add
> `%USERPROFILE%\.foundry\bin` to `PATH`.

### Contract — solc compile

```powershell
npm run compile:solc
```

Result: success. `contracts/solc-out/contracts_src_QuadraticFundingRound_sol_QuadraticFundingRound.bin`
is 18,692 bytes; ABI is 10,507 bytes.

### Contract — Remix flatten + standalone compile

```powershell
npm run flatten:remix
solcjs --bin --abi --optimize -o <temp> contracts/remix/QuadraticFundingRound.sol
```

Result: flattened 11 files; the single-file Remix artifact compiles standalone
with the same 18,692-byte bytecode.

### Backend — typecheck

```powershell
cd backend
npm run typecheck
```

Result: passed (`tsc --noEmit`, no errors).

### Backend — tests

```powershell
cd backend
npm test
```

Result:

```text
Test Files  5 passed (5)
Tests       40 passed (40)
```

---

## 4. Requirement → evidence

| Requirement | Status | Evidence |
| --- | --- | --- |
| Operator-only project registration | Met | `registerProject` is `onlyOwner`; `test_OnlyOperatorCanRegisterProjects` |
| Operator-only pool funding | Met | `fundPool` is `onlyOwner`; `test_OperatorCanFundPoolBeforeEnd` |
| Fixed enforced round window | Met | `startTime`/`endTime` immutable; contribute/finalize tests |
| Real on-chain Merkle eligibility | Met | `MerkleProof.verify` in `isEligible`; eligibility tests |
| Payable contributions tracked per contributor/project | Met | `contributionsOf`, `totalContributions`; aggregation test |
| Contributor address in events | Met | indexed `Contribution` event; event test |
| Score `(Σ√c)²` with per-contributor aggregation | Met | `_computeScore`; score + aggregation tests |
| Finalize only after round end | Met | `RoundStillOpen` guard; test |
| Proportional match capped by pool | Met | `Math.mulDiv` + `allocated > pool` invariant; scaling test |
| One-time claim with CEI + reentrancy guard | Met | `withdrawn` set before transfer, `nonReentrant`; withdrawal tests |
| Inspectable match results | Met | `MatchFinalized`/`RoundFinalized` events, `getProject(s)`, backend results API |
| Backend not a separate source of truth | Met | Results engine recomputes from raw `Contribution` events and cross-checks on-chain events/views |
| Real data only; dummy fixtures not treated as allowlist | Met | `fixtures/README.md` distinguishes examples from the live bootstrap allowlist; the published root covers only operator-controlled wallets |
| Sepolia address recorded | Met | `deployments/sepolia.json` records `0x634740A6D3334e23c24B22F73C01e69431d8310F` at block `12024921`, verified on-chain |
| No credentials in tracked files | Met | `.env.example` has blank `ADMIN_API_KEY`; no private keys/mnemonics found |

---

## 5. Known limitations

- **Round is configured.** On-chain state at block `12027466`:
  `eligibilityRoot = 0x8cb9…`, `projectCount = 2`, `matchingPool = 100000 wei`,
  `totalContributions = 0`, `finalized = false`. Allowlisted wallets can
  contribute until `endTime`.
- **The matching pool is `100000` wei (`0.0000000000001 ETH`).** Valid but
  economically negligible. `fundPool` is additive, so top it up from the operator
  wallet before `endTime` if a meaningful match is intended. No redeploy needed.
- **`endTime` is immutable and close.** The deployed round closes
  2026-11-06 00:00 UTC. A longer round requires redeploying.
- **The allowlist is a 3-address bootstrap, not the real attendee list.** The
  published root covers only the operator and the two payout wallets. Replace
  `fixtures/eligibility.local.csv` with the real Road to Devcon CSV, re-run
  `setEligibilityRoot`, and sync before inviting contributors.
- **Both projects have `metadataURI = '' ''`** (five bytes). Cosmetic, valid, and
  immutable for ids `0` and `1`.
- **Operator is trusted** to publish/update the eligibility root until the round
  ends. This is documented in `SECURITY.md`.
- **Backend is single-instance SQLite.** Adequate for one round; replace with
  Postgres for multi-instance production.
- **Results before `finalize()` are previews** and are labelled as such.
- **No frontend** in this milestone; the API/calldata endpoints are the surface.
- Root `npm test` requires `forge` on `PATH` in this environment.

---

## 6. Next steps (manual)

1. ~~Deploy the contract.~~ Done: `0x634740A6D3334e23c24B22F73C01e69431d8310F`
   at block `12024921`.
2. ~~Record the deployment.~~ Done in `deployments/sepolia.json`.
3. ~~Set `ROUND_ADDRESS` and `ROUND_START_BLOCK`, migrate, add the round.~~ Done:
   the round is in `backend/data/qf.db`.
4. ~~Publish an eligibility root.~~ Bootstrap root published. Still to do: import
   the real attendee CSV and republish the root before inviting contributors.
5. ~~Register projects and fund the pool.~~ Done, but the pool is only
   `100000` wei — top it up with `fundPool` before `endTime` if intended.
6. ~~Run `npm run sync`~~ Done: four events indexed, `verify`/`reconcile` pass.
   Next: collect contributions from allowlisted wallets.
7. After `endTime`, call `finalize()`, then let each payout address `withdraw`
   once.
8. Publish results via `/api/v1/rounds/:address/results` and
   `/results/verify`.
9. **Frontend results page is still missing.** `plan.md` asks for a public
   results page that shows why each project received what it did; the repo
   currently exposes only the API/CSV surface. This is the main outstanding
   deliverable before submission.

**Do not** commit `.env`, private keys, mnemonics, or a placeholder Sepolia
address.

---

## CH-00 — Repository baseline (2026-12-19)

**Task ID:** CH-00
**Objective:** Verify checkout and establish documentation baseline (no code changes).

### Project owner instructions (relevant)
- Clone/verify exact repo https://github.com/Niru-9/road-to-DEVCON-P29.
- Windows-compatible commands; no destructive git actions.
- Inspect relevant files; verify expected stack; identify implemented/missing/unverified; note funding round/end date, QF calc/payout, biggest demo blocker.
- Run only inexpensive non-destructive baseline checks with existing tools/deps; do not install/upgrade deps.
- Maintain four living docs: plan.md, RESEARCH.md, action.md, ARCHITECTURE.md.
- No source changes, no installs, no commits/pushes, no deployments/txs, no secrets.

### Exact OpenCode prompt (secrets redacted)
- "https://github.com/Niru-9/road-to-DEVCON-P29 # CH-00 - Pull and baseline the repository" (full prompt as provided by project owner in session; no secrets present).

### Requested vs executed
- Requested: checkout verification, baseline inspection, doc establishment, compact handoff.
- Executed: verified workspace (empty) then cloned repo; verified origin/branch/HEAD/status/log; inspected README/plan/action/ARCHITECTURE/package/foundry/deployments/backend+frontend manifests and key source files; checked tool versions and dependency presence; ran read-only onchain cast call checks against Sepolia contract; confirmed forge test blocked by missing deps (no install). Created RESEARCH.md; appended CH-00 sections to plan.md and ARCHITECTURE.md; appended this CH-00 entry.
- Not executed (by constraint): dependency installs, tests/builds requiring missing deps, source-code fixes, commits/pushes, deployments/transactions.

### Changed paths
- RESEARCH.md (created)
- plan.md (appended CH-00 section)
- ARCHITECTURE.md (appended CH-00 checkpoint)
- action.md (appended CH-00 entry)

### Commands and observed results (key)
- Workspace check: N:\chorus was empty (no git repo).
- git clone https://github.com/Niru-9/road-to-DEVCON-P29.git road-to-DEVCON-P29 => cloned successfully.
- git remote -v => origin https://github.com/Niru-9/road-to-DEVCON-P29.git (fetch/push).
- git branch --show-current => main.
- git rev-parse HEAD => 81b0bfc160c26dc73963938750f091f46876e2a0.
- git status => clean, up to date with origin/main.
- git log --oneline -5 => 81b0bfc, b316516, f804b64.
- Tool checks: node v24.20.0, npm 11.6.2, git 2.51.0.windows.1, forge/cast 1.8.1 at %USERPROFILE%\.foundry\bin (not on PATH).
- Presence checks: root/backend/frontend node_modules absent; contracts/out+cache, backend/dist, backend/data/qf.db absent.
- forge test -vvv (repo root) => FAILED TO COMPILE (missing node_modules/@openzeppelin/contracts and node_modules/forge-std; deps not installed). NOT a contract logic failure.
- Read-only onchain cast call (Sepolia RPC): owner 0x0d3477209913afFAF06CDe63Dd0F13f4C5728135, projectCount 2, matchingPool 100000, totalContributions 0, finalized false, startTime 1793318400, endTime 1793923200, eligibilityRoot 0x8cb9e2e36fe9067175bda04ac3c341bbd275bd315a2380a3aab07c152a60cfbc.

### Remaining gaps
- Baseline tests/builds not executed (missing deps; install not permitted this task).
- Demo-path decision needed for closed onchain round.
- Frontend demo/onchain state alignment not assessed by runtime.

### Canonical documentation paths
- N:\chorus\road-to-DEVCON-P29\plan.md
- N:\chorus\road-to-DEVCON-P29\RESEARCH.md
- N:\chorus\road-to-DEVCON-P29\action.md
- N:\chorus\road-to-DEVCON-P29\ARCHITECTURE.md

## CH-01 — Dependency setup and baseline verification (2026-12-19)

**Task ID:** CH-01
**Objective:** Establish reproducible local build/test baseline without source-code changes.

### Project owner instructions (relevant)
- Read plan/action/RESEARCH/ARCHITECTURE; preserve CH-00 doc changes; stop if unexpected changes.
- Install deps using existing lockfiles/declared versions (`npm ci` where lock exists); make Foundry accessible for session only.
- No package upgrades / manifest or lockfile changes / source-code fixes / deployments / commits.
- Verify contracts (compile+Foundry tests), backend (typecheck/tests/build), frontend (build, tests/typecheck if available).
- Update all four docs; recommend exactly one next task.

### Exact OpenCode prompt (secrets redacted)
- "# CH-01 - Dependency Setup and Baseline Verification" (full prompt as provided by project owner in session; no secrets present).

### Requested vs executed
- Requested: install deps, run baseline verification, update docs, report.
- Executed: confirmed git status contained only CH-00 doc changes; confirmed lockfiles; ran `npm ci` (root PASS), `npm ci` (backend FAIL on better-sqlite3 node-gyp/VS Build Tools), `npm ci --ignore-scripts` (backend PASS partial), `npm ci` (frontend PASS); used session PATH for Foundry (`%USERPROFILE%\.foundry\bin`); ran `forge build` PASS, `forge test -vvv` PASS (21/21); ran backend typecheck PASS, tests PASS (40/40), build PASS; ran frontend build PASS (tsc+vite; chunk warning), noted no frontend test script. Updated all four docs.
- Not executed: source fixes, dep upgrades, commits/pushes, deployments/transactions.

### Commands and observed results (key)
- `git status --short` (before) => `M ARCHITECTURE.md, M action.md, M plan.md, ?? RESEARCH.md` (CH-00 only).
- `npm ci` (root) => PASS; added 11 packages; 3 audit vulns reported.
- `npm ci` (backend) => FAIL; better-sqlite3 rebuild error `gyp ERR! find VS Could not find any Visual Studio installation to use` (node-gyp / VS Build Tools missing).
- `npm ci --ignore-scripts` (backend) => PASS; JS deps installed; native addon not built.
- `npm ci` (frontend) => PASS; added 595 packages; 32 audit vulns reported.
- `forge --version` => 1.8.1 (foundry bin). `forge build` => PASS (lint warnings only in test helper).
- `forge test -vvv` => PASS; 21 passed, 0 failed, 0 skipped.
- `backend: npm run typecheck` => PASS.
- `backend: npm run build` => PASS.
- `backend: npm test` (vitest) => PASS; 5 files, 40 tests passed.
- `frontend: npm run build` (tsc && vite build) => PASS; Vite warning: main chunk >500kB.
- `frontend: npm test` => NOT RUN (missing script).

### Changed paths
- `plan.md` (CH-01 section appended)
- `RESEARCH.md` (CH-01 section appended)
- `action.md` (this CH-01 entry appended)
- `ARCHITECTURE.md` (CH-01 checkpoint appended)

Generated locally (not tracked source changes): `node_modules/`, `backend/node_modules/`, `frontend/node_modules/`, `frontend/dist/`, `backend/dist/`, `contracts/out/`, `contracts/cache/` (expected install/build artifacts).

### Remaining gaps
- Backend native better-sqlite3 binding not built locally (VS Build Tools missing); runtime DB-backed backend execution on this machine may need toolchain/prebuilt-compatible setup.
- Frontend has no automated test script.
- Demo blocker unchanged: deployed Sepolia round closed/inert.

## CH-02 — Restore and verify backend runtime (2026-12-19)

**Task ID:** CH-02
**Objective:** Make existing Fastify + SQLite backend operational on Windows.

### Project owner instructions (relevant)
- Read plan/RESEARCH/action/ARCHITECTURE; review CH-01 handoff.
- Resolve better-sqlite3 native failure; prefer compatible Node LTS + existing dep versions; preserve manifests/lockfiles; report before system-level install or dep changes.
- Verify: native binding loads, DB initializes, Fastify starts, existing API endpoint returns valid response, backend typecheck/build/tests pass.
- Update all four docs; no unrelated features/deploys/txs/commits/secrets.

### Exact OpenCode prompt (secrets redacted)
- "# CH-02 - Restore and Verify Backend Runtime" (full prompt as provided by project owner in session; no secrets present).

### Requested vs executed
- Requested: resolve better-sqlite3 failure, verify runtime+API+checks, update docs.
- Executed: confirmed Node 24.20.0 meets engines; attempted `npm ci` under system/portable Node 20/22 (all hit node-gyp/VS Build Tools). Identified better-sqlite3 ships prebuilt win32-x64 N-API binary; confirmed system Node 24 loads/executes SQLite (`:memory:` select returns). Reinstalled backend deps with `npm ci --ignore-scripts` (lockfile preserved). Ran migration against temp DB, started Fastify with indexer disabled, queried `/health` and `/api/v1/rounds` (valid JSON), reran backend typecheck/build/tests (all pass). No manifests/lockfiles/source changed.
- Not executed: system-level installs, dep/manifest/lockfile changes, source changes, deployments/txs, commits.

### Commands and observed results (key)
- Node probes: system `node -v` v24.20.0. Portable Node 22.14.0/20.18.3 downloaded to temp for probe only.
- `backend: npm ci` (Node 24/22/20 attempts) => FAIL each time at better-sqlite3 node-gyp rebuild (missing VS Build Tools). Expected given no toolchain.
- `backend: npm ci --ignore-scripts` (Node 20/24 contexts) => PASS; lockfile preserved.
- `node -e "require('./node_modules/better-sqlite3')..."` => PASS (module loads).
- `node -e "... better-sqlite3(':memory:') ... select 1"` on Node 24 => PASS (`{"x":1}`); on Node 20 prebuilt => access violation exit -1073741819 (probe only).
- `npm run migrate` (DATABASE_PATH temp, INDEXER_ENABLED=false) => PASS ("Database ready...", "Schema migrated..."); DB file 94208 bytes.
- `npm run dev` (HOST 127.0.0.1 PORT 3011 INDEXER_ENABLED=false ADMIN_API_KEY='') => PASS startup; logs show listening + indexer disabled.
- `Invoke-WebRequest /health` => 200 JSON: status ok, service qf-round-backend, database ok, indexer disabled, rounds 0.
- `Invoke-WebRequest /api/v1/rounds` => 200 JSON: `{"data":[],"meta":{"count":0,"chainId":11155111}}`.
- `npm run typecheck` => PASS. `npm run build` => PASS. `npm test` => PASS (5 files, 40 tests).

### Changed paths
- `plan.md` (CH-02 section appended)
- `RESEARCH.md` (CH-02 section appended)
- `action.md` (this CH-02 entry appended)
- `ARCHITECTURE.md` (CH-02 checkpoint appended)

Generated locally (not tracked source changes): `backend/node_modules/` (recreated via npm ci --ignore-scripts), temp DB in `%TEMP%\opencode\chorus-ch02.db` (outside repo). No lockfile/manifest changes.

### Remaining gaps
- `npm ci` with native rebuild still blocked without VS Build Tools; documented workaround is `--ignore-scripts` (safe here because prebuilt binary works on Node 24).
- Demo blocker unchanged: deployed Sepolia round closed/inert.

## CH-03 — Reproducible local funding round lifecycle (2026-12-19)

**Task ID:** CH-03
**Objective:** Repeatable local Anvil demonstration of full quadratic funding contract lifecycle.

### Project owner instructions (relevant)
- Read plan/action/RESEARCH/ARCHITECTURE; review CH-02; preserve docs; inspect contract/eligibility/math/tests.
- Create Windows-compatible local demo script (Foundry/Anvil only). Deploy fresh round, 2 projects, eligible contributors+Merkle proofs, non-zero pool, valid window, contributions, warp past deadline, finalize, verify payouts/withdrawals.
- Verify QF behavior (aggregation, repeat same address not independent, formula, rounding, pool cap, finalize after deadline, withdraw, duplicate withdraw rejected). Record expected/observed wei.
- Run existing Foundry tests; execute demo fresh + repeat; report tx hashes/addresses/calcs; confirm cannot hit public network.
- Update all four docs. No contract formula/interface changes unless defect found. No Sepolia txs. No real keys.

### Exact OpenCode prompt (secrets redacted)
- "# CH-03 - Reproducible Local Funding Round Lifecycle" (full prompt as provided by project owner in session; no secrets present).

### Requested vs executed
- Requested: local demo script + verification + docs.
- Executed: inspected contract/tests; created `scripts/local-merkle.mjs` and `scripts/demo-local-round.ps1` (31337 chain-id guard, starts/stops local Anvil it launched, Anvil default test keys only). Fixed proof lookup bug and timestamp/withdraw-key issues during local debugging. Ran demo fresh (PASS) and repeated (PASS). Ran Foundry tests (21/21 PASS). Generated local report `deployments/local-anvil-latest.json`. Updated all four docs.
- Not executed: contract logic changes, backend/frontend feature work, dependency upgrades, Sepolia deploy/txs, commits.

### Key commands/results
- `forge test -vvv` => PASS (21 passed, 0 failed, 0 skipped).
- `powershell -ExecutionPolicy Bypass -File scripts/demo-local-round.ps1` (run 1) => PASS after fixes; full lifecycle completed.
- Repeat run (run 2) => PASS; same math/lifecycle (scores/matches/duplicate rejection identical).

### Observed lifecycle evidence (repeat run)
- Local chain: 31337 (Anvil). Contract: 0x5FbDB2315678afecb367f032d93F642f64180aa3. Deploy tx 0x28da...04d8d.
- Pool 100000000000000000000 wei (100 ETH).
- Contributions (wei): Alice 1e18 (0x4a0d...9acc), Alice repeat 1e18 (0xfb06...53fc, same contributor), Bob 1e18 (0x4ed9...1395), Carol 4e18 (0x0a05...73cc).
- Project A total 3000000000000000000; Project B 4000000000000000000.
- Scores (wei): A 5828427122944727844 (expected same), B 4000000000000000000.
- Matches (wei): A 59301728038844666596, B 40698271961155333403; dust 1 wei; sum <= pool.
- Finalize tx 0x786f...e33d. Withdraw A 0x0483...772c, Withdraw B 0x9d96...4b9a. Duplicate withdraw rejected (revert).

### Changed paths
- `scripts/demo-local-round.ps1` (new)
- `scripts/local-merkle.mjs` (new)
- `deployments/local-anvil-latest.json` (generated local demo record)
- `plan.md`, `RESEARCH.md`, `action.md`, `ARCHITECTURE.md` (CH-03 updates)

### Remaining gaps
- No backend/frontend wired to local Anvil demo yet; no Sepolia demo path.
- Demo merkle helper relies on `backend/node_modules/viem` being installed.

## CH-04 - Backend and Blockchain Integration (2026-12-20)

**Task ID:** CH-04
**Objective:** Repeatable end-to-end rehearsal proving contract + event indexer + SQLite + backend API operate together.

### Project owner instructions (relevant)
- Read all four living docs; review CH-03 and inspect demo scripts, local report, backend config/indexer/schema/routes; preserve prior work; verify working tree.
- Build a Windows-compatible orchestration script: fresh local Anvil, reuse CH-03 workflow, configure backend with local RPC/chain/address/deploy block, isolate SQLite, start Fastify with indexer, wait for indexing, clean up processes it starts; keep Anvil running throughout verification.
- Verify discovery of round/projects, all four contributions, repeated-contributor aggregation, expected totals/matches/dust, finalization/withdrawal data; compare API directly to onchain exact integers.
- Verify indexer restart/replay does not duplicate; run rehearsal twice; run Foundry tests, backend typecheck/tests/build; update all four docs; one recommended next task; no Sepolia/frontend/deps/commits.

### Requested vs executed
- Requested: one-command local E2E rehearsal + verification + docs.
- Executed: inspected backend config/indexer/schema/routes and CH-03 artifacts; created `scripts/e2e-local-rehearsal.ps1`. Fixed script-level readiness gate and Fastify POST content-type during debugging. Ran rehearsal twice from fresh states (both PASS, 29/29 checks). Ran Foundry tests (21/21), backend typecheck, backend tests (40/40), backend production build. Generated `deployments/local-e2e-latest.json`. Updated all four docs.
- Not executed: backend/contract/frontend source changes, dependency upgrades, Sepolia deployment/transactions, commits/pushes.

### Exact commands/results
- `npm run build` (backend) => PASS (`tsc -p tsconfig.build.json`).
- `$env:PATH="$env:USERPROFILE\.foundry\bin;$env:PATH"; forge test -vvv` => PASS (21 passed, 0 failed, 0 skipped).
- `npm run typecheck` (backend) => PASS (`tsc --noEmit`).
- `npm test` (backend) => PASS (5 files, 40 tests).
- `powershell -ExecutionPolicy Bypass -File scripts/e2e-local-rehearsal.ps1` (run 1) => PASS (29/29 checks true).
- Same command (run 2, after fresh build) => PASS (29/29 checks true, identical wei values).

### Observed integration evidence (latest run)
- Chain 31337 (fresh Anvil), contract `0x5FbDB2315678afecb367f032d93F642f64180aa3`, deploy block 1, head block 13; deploy tx `0x1fb3bc44...5b7a5eee`.
- Contributions: `0x4a0d...9acc`, `0xfb06...53fc` (repeat Alice), `0x4ed9...1395`, `0x0a05...73cc`; finalize `0x786f...e33d`; withdrawals `0x0483...772c`, `0x9d96...4b9a`.
- API: round discovered; projects total 2; contributions total 4; A 3e18/2 unique, B 4e18/1 unique; scores A 5828427122944727844, B 4000000000000000000; matches A 59301728038844666596, B 40698271961155333403; allocated 99999999999999999999; dust 1; both withdrawals indexed with matching amounts; integrity/verify ok=true; matchSource onchain.
- Replay: restart with rewind + two `/sync` reruns -> snapshot stable, rows 4, second rerun logs 0; duplicate withdraw rejected onchain.

### Changed paths
- `scripts/e2e-local-rehearsal.ps1` (new)
- `deployments/local-e2e-latest.json` (generated local run record)
- `plan.md`, `RESEARCH.md`, `action.md`, `ARCHITECTURE.md` (CH-04 updates)

### Remaining gaps
- Frontend not aligned to verified local results yet; Sepolia rehearsal/deploy decision still pending owner approval.
- Script requires Foundry and installed backend deps (`viem`, `better-sqlite3`); backend dist must be built before rehearsal.

## CH-05 - Functional Frontend Integration (2026-12-20)

**Task ID:** CH-05
**Objective:** Make the existing React frontend function correctly with the verified smart contract, backend API and event indexer (local Anvil verification).

### Project owner instructions (relevant)
- Read plan.md/action.md/RESEARCH.md/ARCHITECTURE.md; review CH-04 and inspect frontend pages/config/API clients/contract interfaces/local rehearsal scripts; preserve prior changes.
- Complete essential functionality: wallet connect/network validation, round details from contract/backend, real project listings, eligibility+Merkle proof retrieval, contribution amount validation+tx submission, tx pending/success/failed states, indexed contribution totals/matching results, scheduled/open/ended/finalized states, project withdrawal eligibility+tx submission, refresh after confirmed txs. Disable unavailable actions with clear explanations. Never represent submitted tx as confirmed before receipt.
- Data integrity: remove misleading hardcoded values/automatic sample-data fallbacks from live app; display actual matching pool/contributions/project totals/allocations; distinguish estimated vs finalized allocations; preserve exact wei calculations (no float for tx amounts); handle unavailable APIs/disconnected wallets/incorrect networks gracefully; local Anvil/Sepolia config environment-driven; do not overwrite Sepolia deployment record.
- Verify on fresh local Anvil + running backend: app loads, actual round/projects appear, eligible wallet can contribute during open window, indexed contributions update, matching results agree with backend/contract, ended/finalized states display correctly, eligible project wallet can withdraw, duplicate withdrawal prevented/rejected, incorrect network/failed tx feedback. Controlled local test wallets only. Run frontend production build and relevant existing tests; browser checks NOT RUN if cannot execute.
- Update all four docs; no visual redesign/new design system/unrelated features; backend changes only if strictly necessary; no QF formula change; no Sepolia txs/deploy; no dep upgrades; no commits/pushes; no secrets.

### Requested vs executed
- Requested: functional frontend integration + local Anvil verification + docs.
- Executed: inspected existing CH-05 frontend changes (API client, env-driven config, wallet/tx hook, pages/components, local frontend harness script). Confirmed no sample/demo fallback data in live app paths; config is env-driven (VITE_*) with Sepolia defaults and local override support; tx flow is receipt-gated; wei parsing uses viem.parseEther (no float math). Ran frontend production build (PASS). Built backend. Started fresh local harness (scripts/e2e-local-frontend.ps1) on Anvil chain 31337 with isolated DB/backend/frontend. Verified API/health/round/projects/results/eligibility endpoints. Submitted 4 real on-chain contributions (including same-contributor repeat) using controlled local test wallets + Merkle proofs from indexer; confirmed indexer reflected 4 contributions and exact totals/scores/matches. Finalized round; confirmed API showed finalized/onchain matches. Withdrew project A as payout wallet; confirmed withdrawal on-chain; duplicate withdrawal reverted with AlreadyWithdrawn. Confirmed frontend served HTTP 200. Stopped harness.
- Not executed: browser-driven UI clicks (no browser automation available) - marked NOT RUN; no contract/backend source changes; no Sepolia tx/deploy.

### Exact commands/results
- cd frontend; npm run build => PASS (	sc && vite build, built; chunk-size warning only).
- cd backend; npm run -s build => PASS.
- powershell -ExecutionPolicy Bypass -File scripts/e2e-local-frontend.ps1 => PASS (fresh Anvil+backend+frontend running; runtime JSON written; frontend 200).
- API checks (local): /health ok; round phase open, not finalized, 2 projects indexed; eligibility proof for Alice eligible/rootMatchesOnchain=true/leafCount=3.
- On-chain contributions (cast, local Anvil, controlled test keys): 4 txs confirmed (A: Alice 1e18, Alice repeat 1e18, Bob 1e18; B: Carol 4e18). API indexed 4 contributions; A total 3e18/2 unique/score 5828427122944727844/match 59301728038844666596; B total 4e18/1 unique/score 4000000000000000000/match 40698271961155333403; integrity ok.
- Finalize (cast, owner): tx confirmed; API reported finalized=true, phase=finalized, matchSource=onchain, integrity ok.
- Withdraw project A (cast, project A payout wallet): tx confirmed. Duplicate withdraw attempt reverted (AlreadyWithdrawn / custom error 0x6507689f).
- powershell -ExecutionPolicy Bypass -File scripts/e2e-local-frontend.ps1 -Stop => PASS (harness stopped).

### Verification results (CH-05 required)
- Wallet connection: NOT RUN (browser). Code path supports injected EIP-1193 wallet + dev-only local test bridge; connect/disconnect/account/chain handlers present.
- Network validation: PASS (code + local config). App enforces configured chain ID/name; wrong-network state surfaced and switch action wired; tx submission blocks on wrong network.
- Round and projects: PASS. Frontend served; API-backed round/projects loaded from fresh local deployment (2 real projects, open phase).
- Eligibility: PASS. Merkle proof retrieved from indexer for controlled test address; eligible=true, rootMatchesOnchain=true.
- Contribution: PASS (on-chain/API). Eligible wallets contributed during open window; repeat same-contributor contribution accepted; totals aggregated correctly.
- Indexed data: PASS. Indexer reflected 4 contribution rows and updated project totals/unique contributors.
- Matching results: PASS. Backend results matched expected/on-chain integer values exactly (including dust=1 wei allocation behavior).
- Round lifecycle: PASS. Open -> finalized state observed; UI/data model distinguishes scheduled/open/awaiting-finalization/finalized and estimated vs onchain match source.
- Withdrawal: PASS (on-chain/API). Eligible payout wallet withdrawal confirmed; project marked withdrawable only when finalized and caller/payout rules satisfied in UI logic.
- Duplicate withdrawal: PASS. Second withdraw reverted on-chain (AlreadyWithdrawn).
- Error handling: PASS (code) / PARTIAL (browser). Unavailable API/wrong network/tx failure states handled in UI; browser-level visual confirmation NOT RUN.
- Production build: PASS (frontend npm run build).

### Changed paths
- frontend/src/api/client.ts (existing CH-05 change; API client/errors/mapping)
- frontend/src/App.tsx, frontend/src/hooks/useWeb3Round.ts, frontend/src/lib/format.ts, frontend/src/lib/wallet.ts, frontend/src/types/index.ts, frontend/src/vite-env.d.ts
- frontend/src/config/contracts.ts, frontend/src/config/wagmi.ts
- frontend/src/components/*, frontend/src/pages/* (functional integration / truthful states)
- scripts/e2e-local-frontend.ps1 (local frontend verification harness)
- deployments/local-frontend-runtime.json (local runtime record; gitignored pattern not present but file is local artifact)
- plan.md, RESEARCH.md, action.md, ARCHITECTURE.md

### Remaining gaps / blockers
- Browser-interactive wallet/tx UX not executed in a real browser (NOT RUN). Automated UI smoke would require a browser+wallet injection harness.
- Frontend still uses hash routing/simple component state (pre-existing); no automated frontend tests.
- Existing Vite chunk-size warning remains (no dep/build-structure change made).

### Recommended next task (exactly one)
- **Task ID:** CH-06
- **Objective:** Run a browser-driven local UI smoke (wallet-injected) against scripts/e2e-local-frontend.ps1 to confirm connect/switch-network/contribute/withdraw flows and error states end-to-end in the actual UI.
- **Reason:** Contract/API/indexer flows are verified, but the owner asked for frontend functional integration; a browser smoke closes the remaining NOT RUN gap without touching contracts or deploying to Sepolia.
- **Acceptance:** scripted browser run captures evidence for connect, wrong-network prompt, eligible contribution confirmation, finalized withdrawal confirmation, and a surfaced tx/wallet error case.
## CH-06 - Browser-based functional verification (2026-12-20)

**Task ID:** CH-06
**Objective:** Browser-based functional verification of the existing frontend against local blockchain/backend; fix only functional defects found.

### Requested vs executed
- Requested: read living docs, preserve changes, start `scripts/e2e-local-frontend.ps1`, use browser + dev-only local wallet bridge / local Anvil wallet, verify required browser interactions, fix only functional defects, run frontend production build, update docs; if browser unavailable mark NOT RUN.
- Executed: read plan/action/RESEARCH/ARCHITECTURE and CH-05 handoff; inspected harness/frontend wallet wiring. Started local harness (fresh Anvil 31337 + backend/indexer + Vite frontend). Used PinchTab browser automation (available) to load app, navigate, inject dev-only local test bridge at runtime (Anvil default test key, chain 31337), and trigger wallet connect; observed connected address in UI. Checked production bundle for bridge string (absent). Ran frontend production build. Stopped harness. Did not complete all required browser transaction/lifecycle/error interactions.
- Not executed: full in-browser contribution/confirm-refresh/finalize/withdraw/duplicate-withdraw/wrong-network-block/API-tx-error evidence flow; no source fixes; no Sepolia actions; no commits.

### Exact commands/results (key)
- `powershell -ExecutionPolicy Bypass -File scripts/e2e-local-frontend.ps1` => PASS (RUNNING; frontend `http://127.0.0.1:49812`, API `http://127.0.0.1:38500`, RPC `http://127.0.0.1:24795`, contract `0x5FbDB2315678afecb367f032d93F642f64180aa3`, chain 31337).
- PinchTab: `pinchtab nav http://127.0.0.1:49812 --snap` => PASS (home rendered). `click "Explore & Donate"` => PASS (projects/round view shown). Runtime bridge injected + click "Wallet Required" => PASS (UI showed `0xf39F...2266`, chain 31337). Disconnect not exercised.
- `Select-String frontend/dist/assets/*.js -Pattern '__CHORUS_LOCAL_TEST__'` => 0 matches (prod bridge absent).
- `npm run build --prefix frontend` => PASS (built; chunk-size warning only).
- `powershell -ExecutionPolicy Bypass -File scripts/e2e-local-frontend.ps1 -Stop` => PASS.

### Defects found/corrected
- None corrected. No reproducible functional defect isolated during partial browser pass.

### Status
- PARTIAL. Browser available and basic app/nav/wallet-connect verified; required transaction/lifecycle/error browser checks remain NOT RUN.

## CH-07 - Browser transaction verification (2026-12-20)

### Task
- ID: CH-07
- Objective: Complete missing CH-06 browser verification checks against local Anvil frontend harness using PinchTab and dev-only local wallet bridge.
- Status: PARTIAL

### Requested vs executed
- Requested: start harness, complete all listed browser checks, capture evidence/receipts, fix only confirmed functional defects, run prod build + confirm bridge absent, update docs.
- Executed: started fresh harness twice (local Anvil 31337). Used PinchTab browser + dev-only window.__CHORUS_LOCAL_TEST__ bridge with controlled Anvil test accounts only. Verified connect/disconnect, real frontend contribution, indexed totals refresh, on-chain receipt, finalized-round on-chain prep, frontend build and prod bundle bridge absence. Attempted wrong-network browser proof but result inconclusive (see gaps). Did not complete withdrawal/duplicate-withdrawal/API-failure/tx-error browser flows.
- Not executed: full wrong-network transaction-block proof in browser, pending-banner screenshot capture, closed-round UI prevention, finalized-results UI, frontend withdrawal, frontend duplicate-withdrawal rejection, visible API failure / tx error feedback.

### Commands/results (key)
- powershell -ExecutionPolicy Bypass -File scripts/e2e-local-frontend.ps1 => PASS (harness RUNNING; frontend http://127.0.0.1:42902/api 35638/rpc 27103 then second run frontend 49613/api 32567/rpc 23530; contract 0x5FbDB2315678afecb367f032d93F642f64180aa3 chain 31337).
- PinchTab browser: home loaded, Explore/Donate nav PASS. Bridge injected (Alice 0x70997970C51812dc3A010C7d01b50e0d17dc79C8, chain 31337). Connect showed 0x7099...79C8 PASS. Disconnect returned Connect Wallet PASS (screenshots 06-wallet-menu-open.png, 07-after-disconnect.png).
- Frontend contribution (Project A, 0.05 ETH, Alice): confirmed on-chain. Tx 0x64d752c19bfe37e5229ae0401a783e1d42a07c3d579914acc7e53af1e71c6599, status 1 (success), block 5, from 0x7099...79C8, to contract, gasUsed 148115, Contribution event logged. UI showed "contribute to project 0 confirmed on-chain (hash 0x64d752c19bâ€¦)" and refreshed totals to 0.05 ETH / 1 unique contributor / score 49999999664599209 wei (screenshot 05-after-contrib-debug.png / 13-results-refreshed.png).
- On-chain prep (not frontend interaction): time warp past endTime + finalize() tx 0xa006bf7e27f38a7fcb1ff727b21b702dafc4e78a1bd80f31d55a394a697f43f3 status 1, finalized=true.
- npm run build --prefix frontend => PASS. Select-String frontend/dist/assets/*.js -Pattern '__CHORUS_LOCAL_TEST__' => 0 matches (prod bridge absent).
- Harness stopped after checks.

### Defects
- None confirmed/corrected. No frontend source changes.

### Evidence
- Screenshots (local): C:\Users\NIRUPAM\AppData\Local\Temp\opencode\ch07\01-home-connected.png, 02-alice-connected.png, 05-after-contrib-debug.png, 06-wallet-menu-open.png, 07-after-disconnect.png, 08-wrong-network-connected.png, 08-wrong-network.png, 10-contribute-drawer.png, 13-results-refreshed.png, A1-connected.png, A3-disconnected.png, A4-wrong-network-drawer.png.
- Tx receipts: contribution 0x64d752c19bfe37e5229ae0401a783e1d42a07c3d579914acc7e53af1e71c6599 status 1; finalize (prep) 0xa006bf7e27f38a7fcb1ff727b21b702dafc4e78a1bd80f31d55a394a697f43f3 status 1.

### Remaining gaps / next task
- Missing browser evidence: wrong-network tx block, pending-state capture, closed-round prevention UI, finalized allocations UI, frontend withdrawal, duplicate-withdrawal rejection UI, API/tx error visible feedback.
- Recommended next task: CH-08 - complete remaining browser lifecycle/error verification on fresh local harness with evidence.
