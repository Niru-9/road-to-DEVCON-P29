# Chorus delivery plan

## Current milestone · 20 December 2026

Prepare a classroom demonstration of community funding for educational resources. The first screen should explain the purpose without event branding. Project profiles should describe the intended learner and output. The funding example should make the value of many small contributions easy to see.

| Priority | Acceptance criterion |
| --- | --- |
| Documentation first | Update the existing guides, milestones, scope and historical evidence before reviewing Orchid or changing code |
| Visitor interface | A first-time reader can describe Chorus, understand the need and find the two registered projects without a wallet |
| Static experience | No decorative motion, generated illustrations, scrolling effects, animated counters or automatic changes |
| Honest data | Show closed status and separate hypothetical allocations from verified gifts. No made-up project records |
| Separation | Keep operational data and operator controls outside the visitor navigation |
| Verification | Check the production build, desktop and phone layouts, keyboard use, example math and unavailable data |

Backend work has resumed. Use the [MetaMask walkthrough](DEMO.md) to deploy a seven-day Sepolia round, register the two projects, fund the pool with 0.001 test ETH and verify a contribution of 0.0001 test ETH to the wallet guides. Record receipts separately from the local Anvil rehearsal. The academic report remains separate work.

## Original assignment and engineering history

The scenario below explains the original problem. Only the two projects in the [deployment record](deployments/sepolia.json) were registered on Sepolia.

Two Hundred Small Backers Should Beat One Whale
Arjun has a matching pool from a local sponsor and about a dozen grassroots projects that want a share before Devcon 8:

Tamil and Kannada translations of wallet docs
a Marathi Solidity video series
a student Ethereum club in Guwahati
a meetup kit for tier-3 cities
He doesn't want a committee picking winners. He wants the community to decide, in a way where breadth of support matters more than the size of one cheque. He's read about quadratic funding and likes the idea.

He has also watched a past round go wrong. One project topped the leaderboard with "supporters" who turned out to be the same person. He knows who the real community members are, because he has the list from ten weeks of Road to Devcon events. And when the round ends, he has to publish a result that a project lead who got less can check for themselves.

What you'll learn

How quadratic funding turns many small contributions into a matching signal
Doing square-root math in integers on the EVM without losing precision
Why matching mechanisms are only as good as their resistance to gaming
What to do

Let Arjun register the projects and fund the matching pool.
Let eligible community members contribute to any project during a fixed round window.
When the round closes, compute each project's quadratic match from the pool.
Let each project withdraw its contributions plus its match.
Deploy to Sepolia and record the deployed address in your repo.
Build a results page that shows why each project received what it did, so anyone can verify the math.
Deliverable. A public GitHub repo with the contracts, a deploy script, the deployed Sepolia address, and the frontend.

Acceptance criteria

When the round closes, every project lead can see their match, check the math themselves, and claim it, and nobody could have bought the result.
10 scored test cases · 80 points are read straight off your code — open the Test cases tab to see exactly what they are before you build.

Suggested stack

Solidity
Foundry
OpenZeppelin Contracts
Ethereum Attestation Service
Scaffold-ETH 2
viem
Sepolia




Get started
npx loopshouse add road-to-devcon-xi
Copy
Before you run it

Needs Node 20.12+ (22 LTS recommended) — check with node -v, and switch with nvm use 22if you're older. Sign-in opens in your browser (Google, GitHub, or an email code) — nothing to copy or paste.

Run it in your project directory — it installs this battle's agent skill and signs you in, then you build with your own coding agent.

How to use
Via CLI
Query this problem's knowledge graph straight from your terminal:

loops knowledge query --event road-to-devcon-xi --problem devcon-india-quadratic-round -q "<your question>"
Copy
Via IDE
Once the skill is installed, your coding agent knows this battle — just ask it in plain English inside your IDE:

Ask the "Two Hundred Small Backers Should Beat One Whale" knowledge graph: <your question>


Test cases

10

Points from checks

80 /100

Points from judgment

20

Each check is answered by reading the repo you submit — pass it, bank its points.

1.Match uses the square of summed square roots

15
Passes if Each project's score is computed as the square of the sum of the square roots of its contributions, (Σ√c)², before the pool is divided.

Fails if Matches are proportional to raw totals or contributor counts, some other formula is used, or the repo contains no match computation.

2.Total matches cannot exceed the matching pool

15
Passes if Each project's match is scaled by the pool divided by the sum of all projects' scores (or capped by an equivalent rule), so the matches together never exceed the pool.

Fails if Raw scores are paid out without scaling to the pool, so total matches can exceed what the pool holds, or there is no conversion from score to payout.

3.Contribute checks eligibility in the contract

10
Passes if The contribute function reverts for an address that does not satisfy the onchain eligibility condition.

Fails if Eligibility is checked only in the frontend or a backend, anyone can contribute, or there is no eligibility concept at all.

4.Each project can withdraw only once

10
Passes if The flag or zeroed payout is written before the ETH transfer and checked on entry, so a second call reverts or pays nothing.

Fails if A project can call withdraw again to receive more, the state update follows the external call with no reentrancy guard, or there is no withdraw function.

5.Contribution events carry the contributor's address

6
Passes if The event declaration includes the contributor's address as a parameter.

Fails if The event omits the contributor, no event is emitted on contribution, or there is no contribute function.

6.Match finalization reverts before the round ends

6
Passes if That function reverts unless block.timestamp is past the round end.

Fails if Matches can be finalized or withdrawn while the round is open, or the contract stores no round end.

7.Contributions revert after the round closes

5
Passes if The contribute function reverts when block.timestamp is past the round end.

Fails if The window is enforced only in the UI, the contribute function has no time check, or the contract stores no round end.

8.Only the round operator can register projects

5
Passes if Registration reverts for any caller other than the operator, or projects are set only in the constructor with no other way to add one.

Fails if Any address can register a project, or the contract has no notion of registered projects.

9.Deployed Sepolia address is recorded in the repo

3
Passes if A contract address for the Sepolia deployment appears in a tracked file.

Fails if No deployed contract address appears anywhere in the repo.

10.No credentials appear in any tracked file

5
Passes if No private key, seed phrase, API key, or authenticated RPC URL appears in any tracked file.

Fails if Any such credential appears in a tracked file.
---

## CH-00 — Repository baseline (2026-12-19)

**Status:** COMPLETE (documentation/verification only; no code changes)

### Verified baseline
- Checkout: N:\chorus\road-to-DEVCON-P29, branch main, HEAD 81b0bfc160c26dc73963938750f091f46876e2a0, clean working tree.
- Origin: https://github.com/Niru-9/road-to-DEVCON-P29.git.
- Stack present: Solidity/Foundry contract + tests; Fastify/Viem/SQLite backend; React/Vite frontend; Sepolia deployment record.
- Onchain (read-only, Sepolia): contract 0x634740A6D3334e23c24B22F73C01e69431d8310F owner 0x0d347...8135, projectCount=2, matchingPool=100000 wei, totalContributions=0, finalized=false, window 2026-10-30T00:00:00Z → 2026-11-06T00:00:00Z, eligibilityRoot matches deployment record.

### Gaps / blockers
- Deployed round is closed (endTime passed) and has no contributions / negligible pool — cannot demonstrate contribute→finalize→withdraw on this round.
- Dependencies not installed locally (root/backend/frontend node_modules absent); Foundry tests blocked by missing OZ/forge-std; backend/frontend checks not run.
- Frontend contains demo/hardcoded fallback state alongside onchain reads (risk of confusing demo).
- No Foundry deploy script (contracts/script/ absent).

### Task tracker

| ID | Task | Status | Depends on | Acceptance / notes |
|---|---|---|---|---|
| CH-00 | Pull repo, verify baseline, establish docs | COMPLETE | — | Repo verified; docs created/updated; no code changes. |
| CH-01 | Install deps & run baseline tests/builds (contracts/backend/frontend) | PENDING | CH-00 | Record exact commands/results; no source changes except fixes only if explicitly approved. |
| CH-02 | Decide/demo path for closed round (new Sepolia round or local Anvil demo) + deploy script | PENDING | CH-01 | Reproducible round with future window, funded pool, allowlist, contributions. |
| CH-03 | Align frontend with onchain/demo truth and results proof | PENDING | CH-02 | UI shows real round state, verifiable math, clear closed/finalized handling. |
| CH-04 | End-to-end demo rehearsal + evidence pack | PENDING | CH-03 | Repeatable runbook: contribute, finalize, withdraw, results verification. |

### Recommended next task (exactly one)
- **Task ID:** CH-01
- **Objective:** Install existing pinned dependencies and run baseline contract/backend/frontend checks, capturing exact results.
- **Reason:** Current checkout has no node_modules and Foundry compile fails due to missing OZ/forge-std; we need a verified green/red baseline before any demo-path or code decisions. This is the smallest unblocker and does not require product decisions.
- **Acceptance:**
pm install (root) + forge test passes or failures recorded; backend
pm install + typecheck/tests recorded; frontend
pm install + build recorded; no source-code behavior changes.

### CH-01 update (2026-12-19)
- Status: COMPLETE (baseline verification). No source-code fixes applied.
- Root deps installed (`npm ci`). Foundry accessible via `%USERPROFILE%\.foundry\bin`.
- Contracts: `forge build` PASS (lint warnings in tests only); `forge test -vvv` PASS (21/21).
- Frontend: `npm ci` PASS; `npm run build` PASS (chunk-size warning). No test script.
- Backend: `npm ci` FAIL on `better-sqlite3` node-gyp (missing VS Build Tools). Fallback `npm ci --ignore-scripts` PASS; `typecheck` PASS; `test` PASS (40/40); `build` PASS. Native SQLite binding not built.

| ID | Task | Status | Depends on | Acceptance / notes |
|---|---|---|---|---|
| CH-01 | Install deps & run baseline tests/builds | COMPLETE | CH-00 | Evidence captured; backend native rebuild blocked by missing VS Build Tools (workaround used). |
| CH-02 | Decide/demo path for closed round (new Sepolia round or local Anvil demo) + deploy script | PENDING | CH-01 | Reproducible round with future window, funded pool, allowlist, contributions. |
| CH-03 | Align frontend with onchain/demo truth and results proof | PENDING | CH-02 | UI shows real round state, verifiable math, clear closed/finalized handling. |
| CH-04 | End-to-end demo rehearsal + evidence pack | PENDING | CH-03 | Repeatable runbook: contribute, finalize, withdraw, results verification. |

### Recommended next task (exactly one)
- **Task ID:** CH-02
- **Objective:** Choose and implement a reproducible demo path for the closed Sepolia round (local Anvil scripted demo and/or new Sepolia deployment) including deploy/configure script, future window, meaningful pool, allowlist, and contribution flow.
- **Reason:** Baseline is green (contracts 21/21, backend 40/40, frontend builds) but the deployed Sepolia round is closed/inert (end 2026-11-06, 0 contributions, 100000 wei pool), so the core product flow cannot be demonstrated. A scripted demo path is the smallest step that makes the system actually demonstrable.
- **Acceptance:** documented owner-approved path; repeatable script/commands; round reaches contribute+finalize+withdraw with verifiable results.

### CH-02 update (2026-12-19)
- Status: COMPLETE. Backend runtime restored on Windows (no source/manifest/lockfile changes).
- Resolution: `backend/npm ci --ignore-scripts` + system Node v24.20.0 uses better-sqlite3 prebuilt win32-x64 N-API binary (no VS Build Tools needed). Probed portable Node 20/22 in temp only; Node 20 prebuilt crashed on DB op, Node 22/24 OK.
- Verified: SQLite binding loads + executes; DB migrates; Fastify starts; `/health` and `/api/v1/rounds` return valid JSON; typecheck/build/tests PASS (40/40).

| ID | Task | Status | Depends on | Acceptance / notes |
|---|---|---|---|---|
| CH-02 | Restore and verify backend runtime | COMPLETE | CH-01 | SQLite+Fastify+API verified locally; no deps/manifests changed. |
| CH-03 | Define reproducible demo path for closed round (local Anvil scripted demo and/or new Sepolia round) | PENDING | CH-02 | Owner-approved path; scripted deploy/configure/fund/allowlist/contribute; future window + meaningful pool. |
| CH-04 | Align frontend with onchain/demo truth and results proof | PENDING | CH-03 | UI shows real round state, verifiable math, clear closed/finalized handling. |
| CH-05 | End-to-end demo rehearsal + evidence pack | PENDING | CH-04 | Repeatable runbook: contribute, finalize, withdraw, results verification. |

### Recommended next task (exactly one)
- **Task ID:** CH-03
- **Objective:** Define and implement a reproducible demo path for the closed Sepolia round (prefer local Anvil scripted demo first; optionally new Sepolia round) with deploy/configure, future window, meaningful matching pool, allowlist, and real contributions.
- **Reason:** Backend/runtime and tests are now verified, but the deployed Sepolia round is closed/inert (end 2026-11-06, 0 contributions, 100000 wei pool). A scripted active round is the minimum step to demonstrate the core quadratic-funding flow end-to-end.
- **Acceptance:** one-command/scripted runbook produces an active round where contribute→finalize→withdraw works and results are verifiable.

### CH-03 update (2026-12-19)
- Status: COMPLETE (local Anvil only). No contract/source behavior changes.
- Added reproducible demo: `scripts/demo-local-round.ps1` (+ `scripts/local-merkle.mjs` helper). Safety: chain-id 31337 guard, Anvil-only, starts/stops local Anvil it launched, uses well-known Anvil default test keys only (not real keys).
- Demo proves full lifecycle: deploy fresh round -> register 2 projects -> set eligibility root (Merkle) -> fund 100 ETH pool -> 4 contributions (incl. repeat same contributor) -> warp past end -> finalize -> withdraw both -> duplicate withdraw reverts.
- Deterministic QF result (wei): scoreA=5828427122944727844, scoreB=4000000000000000000, matchA=59301728038844666596, matchB=40698271961155333403, dust=1. Project A (2 independent donors, 3 ETH) beats Project B (1 donor, 4 ETH).
- Repeatability: demo run twice from fresh state (same math/lifecycle). Existing Foundry tests still PASS (21/21).

| ID | Task | Status | Depends on | Acceptance / notes |
|---|---|---|---|---|
| CH-03 | Reproducible local funding round lifecycle | COMPLETE | CH-02 | Local Anvil demo script + evidence; no public txs. |
| CH-04 | One-command local E2E rehearsal (Anvil + demo + backend index/results verification) | PENDING | CH-03 | Backend indexes local round and `/results` matches contract math; operator runbook. |
| CH-05 | Align frontend/demo UX for truthful round state and verifiable results | PENDING | CH-04 | UI reflects real round state; no misleading hardcoded demo values. |
| CH-06 | Sepolia rehearsal/deploy decision & runbook (no accidental broadcast) | PENDING | CH-04 | Owner-approved Sepolia path; scripted; future window/pool/allowlist. |

### Recommended next task (exactly one)
- **Task ID:** CH-04
- **Objective:** Create a one-command local end-to-end rehearsal that runs the Anvil round demo, points the backend/indexer at local Anvil, indexes the round, and verifies API/results match the onchain QF math.
- **Reason:** Contract lifecycle is now proven locally, and backend runtime is proven separately; the remaining gap is a single repeatable rehearsal proving the full system (contract + backend/results) together before any frontend/Sepolia work.
- **Acceptance:** scripted command produces a running local backend against Anvil with indexed round and results/verify endpoints matching expected wei allocations.

## CH-04 update (2026-12-20) - backend/blockchain integration COMPLETE

- Status: COMPLETE (local Anvil only). No Sepolia txs, no frontend work, no backend source/schema/API changes.
- Added one-command rehearsal: `scripts/e2e-local-rehearsal.ps1`. Execution: `powershell -ExecutionPolicy Bypass -File scripts/e2e-local-rehearsal.ps1` (from repo root).
- Behavior: starts a fresh local Anvil on auto-selected ports (chain-id 31337 guard), deploys a fresh round via the CH-03 Merkle/contribution workflow, configures the backend with local RPC/chain-id/contract/deployment block in process-local env vars only, creates an isolated SQLite DB in TEMP, starts `node dist/index.js` with the event indexer enabled, waits for real event indexing, verifies via existing API routes, then restarts the backend with `last_indexed_block` rewound to force a full replay, and stops only the processes it started.
- Verified: 4 contribution events indexed; Project A 3e18 from 2 independent contributors (Alice duplicated 1e18), Project B 4e18 from 1 contributor; scores/matches/withdrawals and 1 wei dust match onchain exactly. Integrity + verify endpoints report `ok=true` with onchain score/match checks true.
- Restart/replay: results snapshot byte-for-byte stable before restart, after restart-with-rewind replay, and after two admin `/sync` reruns; contribution row count remains 4; second rerun processed 0 logs.
- Repeatability: rehearsal executed twice from fresh local states; both PASS with 29/29 checks true and identical wei values.

| ID | Task | Status | Depends on | Acceptance / notes |
|---|---|---|---|---|
| CH-04 | One-command local E2E rehearsal (Anvil + demo + backend index/results verification) | COMPLETE | CH-03 | `scripts/e2e-local-rehearsal.ps1` PASS twice; API/onchain values identical; replay idempotent. |
| CH-05 | Align frontend/demo UX for truthful round state and verifiable results | PENDING | CH-04 | UI reflects real round state; no misleading hardcoded demo values. |
| CH-06 | Sepolia rehearsal/deploy decision & runbook (no accidental broadcast) | PENDING | CH-04 | Owner-approved Sepolia path; scripted; future window/pool/allowlist. |

### Recommended next task (exactly one)
- **Task ID:** CH-05
- **Objective:** Align the frontend/demo UX with the now-proven local round state and verifiable results (no hardcoded/fictional values, clear closed/finalized handling).
- **Reason:** Contract lifecycle, backend indexing/API, and their integration are now proven together by a repeatable local rehearsal; the remaining user-facing gap is that the UI must present this truthful state before any Sepolia decision.
- **Acceptance:** frontend consumes the verified API/results contract, accurately shows scheduled/open/finalized phases, and does not present demo values as live Sepolia state.

## CH-05 - Functional Frontend Integration (2026-12-20)

- Status: COMPLETE (local Anvil verification). No Sepolia transactions/deploy. No contract/QF-formula changes. No dependency upgrades.
- Frontend was aligned to the verified contract/backend/indexer model (env-driven config, real API reads, Merkle proof retrieval, receipt-gated tx states, exact-wei amount handling, estimated-vs-finalized match labeling, withdraw eligibility/duplicate-withdraw guard messaging).
- Verification (fresh local Anvil + isolated backend/indexer + served frontend via scripts/e2e-local-frontend.ps1): health/round/projects/results endpoints OK; 2 real projects loaded; eligible proof retrieved (rootMatchesOnchain=true); 4 contributions submitted on-chain (incl. same-contributor repeat) and indexed; totals/scores/matches matched expected exact wei values; finalize confirmed and API reported onchain match source; payout withdrawal confirmed; duplicate withdrawal reverted (AlreadyWithdrawn).
- Frontend production build: PASS (npm run build). Browser-interactive wallet/UI clicks: NOT RUN (no browser automation/wallet injector in this shell) - API/chain flows verified directly.
- Remaining gap: run a browser-driven local UI smoke for connect/network-switch/contribute/withdraw/error-state visuals.

| ID | Task | Status | Depends on | Acceptance / notes |
|---|---|---|---|---|
| CH-05 | Align frontend/demo UX for truthful round state and verifiable results | COMPLETE | CH-04 | Frontend wired to real config/API/chain; local Anvil+indexer verification PASS; browser click smoke NOT RUN. |
| CH-06 | Browser-driven local UI smoke for wallet/connect/contribute/withdraw/error states | PENDING | CH-05 | Capture evidence in actual UI against local harness. |
| CH-07 | Sepolia rehearsal/deploy decision & runbook (no accidental broadcast) | PENDING | CH-06 | Owner-approved Sepolia path; scripted; future window/pool/allowlist. |

### Recommended next task (exactly one)
- **Task ID:** CH-06
- **Objective:** Run a browser-driven local UI smoke against the local frontend harness to verify connect/network validation, contribution, finalized withdrawal, and user-visible error handling in the real UI.
- **Reason:** Contract/backend/indexer/API behavior is verified, but browser-level interaction was not executable in this environment; this closes the last functional confidence gap before any Sepolia decision.
- **Acceptance:** Evidence shows successful eligible contribution + confirmed receipt state, finalized payout withdrawal + duplicate-withdraw rejection surfaced, and wrong-network/unavailable-action feedback in the browser.
## CH-06 - Browser-Based Functional Verification (2026-12-20)

- Status: PARTIAL (browser access available via PinchTab, but full required interaction flow NOT fully completed in-browser).
- Harness started successfully: `powershell -ExecutionPolicy Bypass -File scripts/e2e-local-frontend.ps1` (fresh local Anvil 31337 + backend/indexer + Vite frontend). Runtime example: frontend `http://127.0.0.1:49812`, API `http://127.0.0.1:38500`, RPC `http://127.0.0.1:24795`, contract `0x5FbDB2315678afecb367f032d93F642f64180aa3`.
- Browser checks (PinchTab headless browser, real DOM interaction):
  - Application and navigation: PASS (home loaded; "Explore & Donate" navigation showed indexed projects / round UI).
  - Wallet connection: PARTIAL. Dev-only local test bridge (`window.__CHORUS_LOCAL_TEST__`, Anvil default test key, chain 31337) injected at runtime; clicking "Wallet Required" connected and UI showed `0xf39F...2266` / chain 31337. Disconnect not exercised in browser.
  - Network validation: NOT RUN in-browser (wrong-network blocking not exercised end-to-end in UI; code path exists and prior run showed wallet/network error banner when wrong chain was set).
  - Contribution: NOT RUN in-browser.
  - Transaction feedback pending->confirmed: NOT RUN in-browser.
  - Results refresh after tx: NOT RUN in-browser.
  - Round lifecycle (closed prevents contributions / finalized results): NOT RUN in-browser.
  - Withdrawal / duplicate withdrawal: NOT RUN in-browser.
  - API failures / tx errors visible feedback: NOT RUN in-browser.
- Production wallet safety: PASS. `frontend/src/lib/wallet.ts` gates bridge behind `import.meta.env.DEV && VITE_LOCAL_TEST_MODE==='true'`; production build bundle search for `__CHORUS_LOCAL_TEST__` returned 0 matches.
- Defects corrected: none (no confirmed functional defect; full browser pass incomplete).
- Frontend production build after verification: PASS (`npm run build --prefix frontend`, built; existing chunk-size warning only).
- No source code changes made in CH-06. No Sepolia txs. Harness stopped after checks.

| ID | Task | Status | Depends on | Acceptance / notes |
|---|---|---|---|---|
| CH-06 | Browser-based functional verification (local Anvil) | PARTIAL | CH-05 | Harness/app load/nav PASS; wallet connect observed; remaining browser interaction checks NOT RUN; prod bridge absent. |
| CH-07 | Complete browser-driven UI smoke for contribution/withdraw/error/network states | PENDING | CH-06 | Capture evidence for all required browser interactions. |
| CH-08 | Sepolia rehearsal/deploy decision & runbook (no accidental broadcast) | PENDING | CH-07 | Owner-approved Sepolia path; scripted; future window/pool/allowlist. |

### Recommended next task (exactly one)
- **Task ID:** CH-07
- **Objective:** Complete the remaining CH-06 browser interactions against the local frontend harness using the dev-only local test bridge (contribute pending/confirmed, indexed refresh, wrong-network block, finalize/withdraw/duplicate-withdraw, API/tx error feedback).
- **Reason:** CH-06 confirmed app load/navigation, local harness startup, wallet-connect path, and production-bridge safety, but the required end-to-end browser transaction/lifecycle/error checks remain unexecuted.
- **Acceptance:** Browser evidence (snapshots/log notes) shows eligible contribution tx pending->confirmed and indexed totals refreshed; wrong-network action blocked; finalized withdrawal confirmed and duplicate withdrawal rejected with visible feedback; API/tx error feedback visible; no production bridge in dist.

## CH-07 update (2026-12-20) - Browser transaction verification (partial)
- Status: PARTIAL. Fresh local harness started (scripts/e2e-local-frontend.ps1, Anvil 31337) and exercised in real browser (PinchTab) with dev-only local test bridge (controlled Anvil test keys only). No Sepolia txs.
- PASS: app load/navigation; wallet connect (Alice 0x7099...79C8, chain 31337 shown); wallet disconnect (UI returned to Connect Wallet state); eligible contribution submitted through frontend and confirmed on-chain (tx 0x64d752c19bfe37e5229ae0401a783e1d42a07c3d579914acc7e53af1e71c6599, status 1, 0.05 ETH to project 0); indexed UI totals refreshed (Project A 0.05 ETH, 1 contributor, score updated). Production build PASS; dist contains no __CHORUS_LOCAL_TEST__.
- NOT RUN / not proven in browser: wrong-network transaction blocked end-to-end (bridge wrong-chain path did not produce observable wrong-network UI in this harness; code path exists but not accepted as browser proof); pending->confirmed UI banner capture; closed-round contribution prevention in UI; finalized-results UI after finalize; withdrawal via frontend; duplicate-withdrawal rejection via frontend; visible API failure / tx error feedback.
- On-chain prep only (not frontend-verified): round was finalized on-chain after time warp (tx 0xa006bf7e27f38a7fcb1ff727b21b702dafc4e78a1bd80f31d55a394a697f43f3, status 1) to enable withdrawal condition; no browser withdrawal evidence captured.

| ID | Task | Status | Depends on | Acceptance / notes |
|---|---|---|---|---|
| CH-07 | Complete browser transaction verification | PARTIAL | CH-06 | Connect/disconnect + real contribution/indexed refresh + prod bridge safety PASS; remaining required browser checks NOT RUN. |
| CH-08 | Complete remaining browser lifecycle/error verification (wrong-network block, pending/confirmed banner, finalize/withdraw/duplicate-withdraw, API/tx error) | PENDING | CH-07 | Capture browser evidence for every remaining required check on local Anvil only. |
| CH-09 | Sepolia rehearsal/deploy decision & runbook (no accidental broadcast) | PENDING | CH-08 | Owner-approved Sepolia path; scripted; future window/pool/allowlist. |

### Recommended next task (exactly one)
- **Task ID:** CH-08
- **Objective:** Complete the remaining CH-07 browser checks on a fresh local harness: wrong-network block, pending/confirmed tx feedback, closed-round/finalized UI, payout withdrawal, duplicate-withdrawal rejection, and visible API/tx error handling.
- **Reason:** CH-07 proved real browser connect/disconnect and an actual frontend contribution confirmed on-chain with indexed refresh, but several required safety/lifecycle/error checks still lack browser evidence.
- **Acceptance:** Browser evidence shows each remaining check PASS/FAIL with tx hash/receipt where applicable; no Sepolia txs; no production bridge.
