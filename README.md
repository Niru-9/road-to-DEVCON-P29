# Chorus — Quadratic Funding for Community Education Resources

**Chorus** is an open-source quadratic funding (QF) platform that helps communities fairly allocate a sponsor's matching pool to public education projects. Built for the **Road to Devcon (P29)** challenge — *"Two Hundred Small Backers Should Beat One Whale"* — it combines an Ethereum Solidity smart contract on Sepolia, a read-only event-indexing and verification backend, and a React + TypeScript web application.

Visitors can read about registered projects, explore why breadth of support matters, and test a hypothetical matching calculation **without connecting a wallet**. Eligible community members can contribute Ethereum Sepolia test ETH and inspect verifiable receipts and provisional match estimates.

> **Testnet & audit notice:** Chorus classroom demos use **Ethereum Sepolia test ETH only** (chain ID `11155111`). The smart contract and backend are **unaudited MVP software** — do not deploy with real funds without an independent security audit. See [SECURITY.md](SECURITY.md).

---

## Table of Contents

- [Problem Statement](#problem-statement)
- [Why Chorus Was Created](#why-chorus-was-created)
- [Who This Application Is For](#who-this-application-is-for)
- [How It Works & How It Was Built](#how-it-works--how-it-was-built)
- [Live Deployments (Ethereum Sepolia)](#live-deployments-ethereum-sepolia)
- [What Has Been Updated](#what-has-been-updated)
- [Prerequisites](#prerequisites)
- [Getting Started (Clone & Run)](#getting-started-clone--run)
- [All Useful Commands](#all-useful-commands)
- [Environment Configuration](#environment-configuration)
- [Repository Structure](#repository-structure)
- [Testing & Verification Status](#testing--verification-status)
- [Documentation Map](#documentation-map)
- [Security Notes & Limitations](#security-notes--limitations)
- [License](#license)

---

## Problem Statement

When a sponsor puts up a matching pool to support grassroots education projects, three common failure modes undermine fair funding:

1. **Whale dominance:** In linear (1-to-1) fundraising, a single wealthy donor giving 100 units carries the same weight as 100 community members each giving 1 unit — silencing broad community demand.
2. **Sybil & split-transaction gaming:** Naïve matching leaderboards can be manipulated by one person splitting a single donation across multiple transactions or using multiple unverified wallets to inflate their match share.
3. **Opaque tallying:** When results are computed off-chain in a closed spreadsheet or committee vote, project leads who receive less have no independent way to verify how scores, pool scaling, or final payouts were derived.

Chorus addresses these problems by combining **on-chain integer quadratic funding**, **Merkle-tree eligibility verification**, **per-contributor aggregation**, and an **independent event-sourced results verifier**.

---

## Why Chorus Was Created

Learning Ethereum shouldn't require translating documentation before reading the first lesson. A learner setting up a wallet in **Kannada or Tamil**, or a developer studying Solidity in **Marathi**, needs clear educational material in languages they actually use. Producing translations and lessons takes time and funding.

Chorus was created to:

- Give small, grassroots contributors collective voice over how sponsor matching funds are distributed.
- Demonstrate how quadratic funding math runs deterministically on the EVM using integer square roots (`Math.sqrt`) and full 512-bit precision scaling (`Math.mulDiv`) without floating-point errors.
- Make funding integrity auditable: anyone can replay contract events and reproduce exact scores, match allocations, and rounding dust.
- Provide an honest, approachable classroom demonstration where learners understand the mechanism first — before touching wallets, transaction fees, or contract diagnostics.

---

## Who This Application Is For

| Audience | How They Use Chorus |
| --- | --- |
| **Community learners & contributors** | Read project descriptions and try the wallet-free matching example on `/`, bookmark projects in **Saved**, connect a Sepolia wallet on `/app`, check eligibility, contribute test ETH, and track receipts in **My giving**. |
| **Grassroots project leads** | Present educational proposals (e.g., translated docs, video lessons), audit their quadratic score and match share against on-chain events, and withdraw direct contributions plus allocated matching funds once the round finalizes. |
| **Round operators & sponsors** | Deploy a round contract, curate the eligible attendee list into a Merkle root, register projects, fund the matching pool, monitor sync health, and reclaim only unallocated rounding dust after finalization. |
| **Educators, reviewers & auditors** | Walk students through a live Sepolia or local Anvil demo, inspect contract invariants and backend integrity checks, and verify that results match raw on-chain logs. |

---

## How It Works & How It Was Built

### Quadratic Funding Formula (Exact Integer Math in Wei)

For each registered project during an open round window `[startTime, endTime]`:

1. **Aggregate per contributor:** All contributions from the same wallet to the same project are summed first (`contributorTotal`), so splitting one payment into multiple transactions cannot inflate the score.
2. **Sum integer square roots:** `sumOfRoots = Σ isqrt(contributorTotal)` (using OpenZeppelin `Math.sqrt`, floored).
3. **Square the sum:** `score = sumOfRoots²`.
4. **Scale to the matching pool:** `match = floor(score × matchingPool / totalScore)` (using OpenZeppelin `Math.mulDiv`, floored).
5. **Track rounding dust:** Floor division ensures `Σ match ≤ matchingPool`. Any remainder is stored as `unallocatedPool` and is the only amount the operator can reclaim after finalization.

**Worked example (hypothetical, no wallet required):**

| Project | Supporters | Individual Gift | Total Direct | Score `(Σ√c)²` | Share of Hypothetical Pool |
| --- | ---: | ---: | ---: | ---: | ---: |
| Project A | 1 | 100 units | 100 | `(√100)² = 100` | **20%** (e.g., 0.002 test ETH of a 0.01 pool) |
| Project B | 4 | 25 units | 100 | `(4 × √25)² = 400` | **80%** (e.g., 0.008 test ETH of a 0.01 pool) |

Both projects raise the exact same direct total, yet Project B receives **4×** the matching funds because it has broader community support.

### System Architecture

```text
┌──────────────────────────────────┐        ┌────────────────────────────────────┐
│ Ethereum Sepolia (or Anvil)      │        │ Backend API (Node 20+ / Fastify 5) │
│                                  │        │                                    │
│ QuadraticFundingRound.sol        │◀─RPC───│ viem PublicClient (read-only)      │
│  • Ownable2Step + ReentrancyGuard│        │   │                                │
│  • Merkle eligibility allowlist  │        │   ▼                                │
│  • (Σ√c)² integer scoring        │        │ Idempotent event indexer           │
│  • Math.mulDiv pool scaling      │        │   │  (pinned confirmed block)      │
│  • Pull-only 1-time withdrawals  │        │   ▼                                │
│  • Permissionless finalize()     │        │ SQLite (event-sourced cache, wei   │
└──────────────────────────────────┘        │   stored as decimal TEXT / BigInt) │
                 ▲                          │   │                                │
                 │ unsigned tx              │   ▼                                │
                 │ (user wallet signs)      │ Results + Merkle proof engine      │
       ┌─────────┴──────────┐               │   │  (integrity checks + OpenAPI)  │
       │ Frontend (React 18 │◀────HTTP──────┤   ▼                                │
       │  + Vite + Tailwind)│               │ /api/v1/* + /docs + /health        │
       │  • /     Visitor   │               └────────────────────────────────────┘
       │  • /app  Contrib.  │
       │  • /?mode=live     │
       └────────────────────┘
```

The backend **never holds private keys, never signs transactions, and never moves funds**. It indexes contract events, generates verified Merkle proofs, builds unsigned transaction calldata, and independently recomputes results to flag any drift.

### Technology Stack

| Layer | Technologies |
| --- | --- |
| **Smart Contract** | Solidity `0.8.24` (`cancun` EVM, optimizer 200 runs), Foundry (`forge` / `cast` / `anvil`), OpenZeppelin Contracts `5.6.1`, `solc` `0.8.24` |
| **Backend & Indexer** | Node.js `>=20.12` (22 LTS recommended), TypeScript `5.9`, Fastify `5`, Zod `4`, `viem`, `better-sqlite3`, Pino, Swagger/OpenAPI, Vitest `4`, Docker |
| **Frontend** | React `18.3`, TypeScript `5.4`, Vite `5.4`, Tailwind CSS `3.4`, `@base-ui/react`, `viem`, `wagmi`, `sonner`, locally bundled `DM Sans` & `Newsreader` variable fonts |
| **Verification & Ops** | Foundry unit/fuzz/invariant tests, Vitest backend tests, Node native `contribution.test.mjs`, PowerShell Anvil E2E & rehearsal scripts, MetaMask Sepolia session helper |

---

## Live Deployments (Ethereum Sepolia)

Both deployments live on **Ethereum Sepolia (chain ID `11155111`)** and are recorded without secrets in [`deployments/`](deployments/README.md).

| Round | Contract Address | Window (UTC) | Pool | Status & Notes |
| --- | --- | --- | --- | --- |
| **December 2026 Round** ([record](deployments/sepolia-december.json)) | [`0xa9aec52b9311ad29de94ae20ec76507d2046d6cd`](https://sepolia.etherscan.io/address/0xa9aec52b9311ad29de94ae20ec76507d2046d6cd) | 20 Dec – 27 Dec 2026 (`10:05 UTC`) | `0.001` test ETH | **Open (demo round).** Deployment block `12375545`. Both projects registered. First `0.0001` test ETH gift to Project 0 confirmed in block `12375686` ([tx receipt](https://sepolia.etherscan.io/tx/0x952b9fbc27235be90bfa6ea51bd7a99ae1ce8f4b3e9eb7bfbb930921c84b59ab)). Provisional match estimate: `0.001` test ETH (`0.0011` test ETH total) until round closes and is finalized. |
| **Original Archived Round** ([record](deployments/sepolia.json)) | [`0x634740A6D3334e23c24B22F73C01e69431d8310F`](https://sepolia.etherscan.io/address/0x634740A6D3334e23c24B22F73C01e69431d8310F) | 30 Oct – 6 Nov 2026 | `100,000` wei | **Closed, awaiting finalization.** Deployment block `12024921`. Two projects registered, 3-address bootstrap allowlist, zero direct contributions. |

### Registered Education Projects

| ID | Project Name | Payout Address |
| --- | --- | --- |
| `0` | Tamil and Kannada wallet-docs translations | `0xF859C8B7462a9e30Ee4ec627ca2cAab1b1a04DF7` |
| `1` | Marathi Solidity video series | `0xBc86656811F5D6e90AACE15B1cd9267658290a8D` |

---

## What Has Been Updated

Compared to the initial commit and earlier dark-themed dApp prototype, this repository now includes:

- **Redesigned Public Visitor Experience (`/`):**
  - Replaced the previous event-branded marketing layout and removed 6 invented sample projects so only verified project registrations are shown.
  - Added a still, text-led, wallet-free landing page (`Dashboard.tsx`, `src/styles/round.css`) using locally bundled `DM Sans` and `Newsreader` fonts and accessible `@base-ui/react` primitives.
  - Added an interactive, hypothetical quadratic matching comparison (`Calculator.tsx`, `src/lib/projection.ts`) that sends zero transactions and never fabricates chain balances.
  - Supports offline/backend-stopped previewing by reading archived metadata strictly from `deployments/sepolia.json`.
- **Separate Lazy-Loaded Contributor App (`/app`):**
  - Built `Contributor.tsx` with hash routing (`#discover`, `#saved`, `#project-0`, `#project-1`, `#giving`) and browser-stored project bookmarks.
  - Added `WalletPanel.tsx` for injected wallet connection (MetaMask/Brave), Sepolia network switching, and live balance reads independent of the API.
  - Added `GiftForm.tsx` with pre-sign checks (network, account, contract, value, and encoded calldata), gas-fee review, and explicit confirmation vs. indexing status.
  - Added `FundingSummary.tsx`, `ProjectCover.tsx` (static SVGs), and **My giving** receipt grouping that separates personal gifts, community direct totals, gas fees, and provisional matching estimates.
  - Removed deprecated mock/duplicate modules (`projectsData.ts`, `QuadraticFundingABI.ts`, `useQuadraticMath.ts`, `merkle.ts`, `quadraticMath.ts`).
- **December Sepolia Round & Presentation Tooling:**
  - Deployed and verified the open December 2026 Sepolia round ([`deployments/sepolia-december.json`](deployments/sepolia-december.json)), including the first confirmed `0.0001` test ETH contribution.
  - Added `backend/scripts/sepolia-session.mjs`, `sepolia-plan.mjs`, `sepolia-session.html`, `rehearse-session.mjs`, and `scripts/present.mjs`.
  - Added root npm shortcuts: `npm run demo:check`, `npm run demo`, and `npm run present`.
- **Backend Indexer Consistency Fix:**
  - Updated `backend/src/chain/indexer.ts`, `backend/src/chain/reader.ts`, and `backend/src/services/rounds.ts` to call `getBlockNumber({ cacheTime: 0 })` and pin `refreshRoundFromChain` / `readRoundConfig` to the confirmed `batchTo` block so event replay totals and contract view reads always reflect the exact same block height.
- **Local Anvil E2E & Verification Scripts:**
  - Added `scripts/demo-local-round.ps1`, `scripts/e2e-local-rehearsal.ps1`, `scripts/e2e-local-frontend.ps1`, and `scripts/local-merkle.mjs` (all guarded to chain ID `31337`).
  - Added `frontend/contribution.test.mjs` and `frontend/verify-giving.mjs`.
  - Updated `.gitignore` to exclude temporary `deployments/local-*.json` runtime records.
- **Expanded Documentation:**
  - Added [`DEMO.md`](DEMO.md), [`STATUS.md`](STATUS.md), and [`RESEARCH.md`](RESEARCH.md).
  - Updated [`ARCHITECTURE.md`](ARCHITECTURE.md), [`SECURITY.md`](SECURITY.md), [`docs/API.md`](docs/API.md), [`docs/REMIX_DEPLOY.md`](docs/REMIX_DEPLOY.md), [`docs/TEST_CASES.md`](docs/TEST_CASES.md), [`deployments/README.md`](deployments/README.md), [`fixtures/README.md`](fixtures/README.md), [`frontend/README.md`](frontend/README.md), [`frontend/PROMPT.md`](frontend/PROMPT.md), [`plan.md`](plan.md), and [`action.md`](action.md).

---

## Prerequisites

- **Node.js `20.12+`** (Node 22 LTS recommended) and **npm**
- **Git**
- **Optional — Foundry** (`forge`, `cast`, `anvil`): required for running Solidity unit/fuzz tests and local Anvil rehearsals
- **Optional — MetaMask** (e.g., in Brave or Chrome) connected to **Ethereum Sepolia** with test ETH (only needed for live wallet demos/contributions)
- **Optional — Docker & Docker Compose**: for running the containerized backend API
- **Windows note:** `better-sqlite3` compiles a native addon during `npm ci` inside `backend/`. If you do not have Visual Studio C++ Build Tools installed on Windows, you can install JS dependencies with `npm.cmd --prefix backend ci --ignore-scripts` (typecheck/tests/build work; running the live SQLite server requires a working native `better-sqlite3` binary).

---

## Getting Started (Clone & Run)

### 1. Clone the repository

```bash
git clone https://github.com/Niru-9/road-to-DEVCON-P29.git
cd road-to-DEVCON-P29
```

### 2. Install dependencies

**Windows (PowerShell):**

```powershell
npm.cmd ci
npm.cmd --prefix backend ci
npm.cmd --prefix frontend ci
```

**macOS / Linux (bash/zsh):**

```bash
npm ci
npm --prefix backend ci
npm --prefix frontend ci
```

*(If `better-sqlite3` fails to build on Windows without VS Build Tools, use `npm.cmd --prefix backend ci --ignore-scripts` for typechecking/testing, or install the backend inside Docker.)*

### 3. Compile the smart contract & build backend + frontend

**Windows (PowerShell):**

```powershell
npm.cmd run compile:solc
npm.cmd --prefix backend run build
npm.cmd --prefix frontend run build
```

**macOS / Linux:**

```bash
npm run compile:solc
npm --prefix backend run build
npm --prefix frontend run build
```

### 4. Choose how to run Chorus

#### Option A — Verify and run the December Sepolia demo (recommended)

First run a read-only check against Sepolia (uses an in-memory SQLite index, sends no transactions):

```powershell
npm.cmd run demo:check      # or: npm run demo:check
```

Then start the local API (`127.0.0.1:43111`) and contributor app (`127.0.0.1:4181`):

```powershell
npm.cmd run demo            # or: npm run demo
```

Open:
- **Contributor app (Discover):** `http://127.0.0.1:4181/app#discover`
- **Project 0 (Wallet guides):** `http://127.0.0.1:4181/app#project-0`
- **My giving (receipts & estimate):** `http://127.0.0.1:4181/app#giving`

*(See [DEMO.md](DEMO.md) for the full classroom walkthrough and safety notes.)*

#### Option B — Frontend-only preview (no backend required)

Serves the built visitor page (`http://127.0.0.1:4174/`) with archived Sepolia project metadata and the interactive wallet-free calculator:

```powershell
npm.cmd --prefix frontend run preview -- --host 127.0.0.1 --port 4174
```

Or run the frontend dev server with hot reload (defaults to `http://localhost:3000` / Vite printed URL):

```powershell
npm.cmd --prefix frontend run dev
```

#### Option C — Connected presentation for the archived Sepolia round

Starts both the backend API (`127.0.0.1:3001`, database at `backend/data/sepolia.db`) and frontend preview (`127.0.0.1:4174`):

```powershell
npm.cmd run present -- --check   # quick sanity check
npm.cmd run present              # start both services (Ctrl+C to stop)
```

For a **fresh database**, once the round has indexed, import the archived 3-address bootstrap allowlist from inside `backend/`:

```powershell
cd backend
$env:DATABASE_PATH = './data/sepolia.db'
node dist/cli/import-eligibility.js 0x634740A6D3334e23c24B22F73C01e69431d8310F --file ../fixtures/eligibility.local.csv
```

*(macOS/Linux: `DATABASE_PATH=./data/sepolia.db node dist/cli/import-eligibility.js 0x634740A6D3334e23c24B22F73C01e69431d8310F --file ../fixtures/eligibility.local.csv`)*

#### Option D — Run the backend API with Docker Compose

```bash
cp backend/.env.example backend/.env
docker compose up --build
```

The API will listen on `http://localhost:3001` with:
- Health check: `GET http://localhost:3001/health`
- Interactive OpenAPI docs: `http://localhost:3001/docs`

---

## All Useful Commands

### Smart Contracts (Foundry & `solc`)

```bash
npm run build             # forge build
npm test                  # forge test -vvv (unit, fuzz & invariant tests)
npm run fmt               # forge fmt
npm run compile:solc      # compile QuadraticFundingRound.sol via solcjs to contracts/solc-out
npm run flatten:remix     # flatten contract to contracts/remix/QuadraticFundingRound.sol
```

### Backend API & CLI (`backend/`)

```bash
npm --prefix backend run dev                 # start API in watch mode (tsx)
npm --prefix backend run typecheck           # TypeScript check (no emit)
npm --prefix backend run build               # compile to backend/dist
npm --prefix backend test                    # run Vitest suite
npm --prefix backend start                   # run compiled API (node dist/index.js)
npm --prefix backend run migrate             # apply SQLite schema migrations
npm --prefix backend run sync                # run one indexer sync pass
npm --prefix backend run verify              # verify indexed results vs. on-chain views
```

Built equivalents (`migrate:built`, `sync:built`, `round:add:built`, `eligibility:import:built`, `verify:built`) are available inside Docker or production builds without `tsx`.

### Frontend (`frontend/`)

```bash
npm --prefix frontend run dev                                         # Vite dev server
npm --prefix frontend run build                                       # tsc + vite build
npm --prefix frontend run preview -- --host 127.0.0.1 --port 4174     # serve built app
node --experimental-strip-types --test frontend/contribution.test.mjs # contribution validation tests
```

Team/live wallet views remain accessible at `/?mode=live#results`.

### Local Anvil Rehearsals (Requires Foundry `anvil` & `cast`)

```bash
# Disposable local rehearsal (deploys, registers, funds, contributes, checks API & history)
node backend/scripts/rehearse-session.mjs
```

```powershell
# PowerShell end-to-end scripts (guarded to local chain ID 31337)
powershell -ExecutionPolicy Bypass -File scripts/demo-local-round.ps1
powershell -ExecutionPolicy Bypass -File scripts/e2e-local-rehearsal.ps1
powershell -ExecutionPolicy Bypass -File scripts/e2e-local-frontend.ps1
powershell -ExecutionPolicy Bypass -File scripts/e2e-local-frontend.ps1 -Stop
```

### Deploy a Separate New Sepolia Round (Optional, with MetaMask)

```bash
npm run compile:solc
npm --prefix backend run build
node backend/scripts/sepolia-session.mjs
```

Open `http://127.0.0.1:4180/` in a browser with MetaMask to walk through deploying a new 7-day Sepolia round, funding a `0.001` test ETH matching pool, and registering the two education projects. Transaction state is saved locally in `backend/data/sepolia-session.json` (gitignored). See [DEMO.md](DEMO.md) and [docs/REMIX_DEPLOY.md](docs/REMIX_DEPLOY.md) for details.

---

## Environment Configuration

Copy `backend/.env.example` to `backend/.env` for custom backend settings. **Never commit `.env`, private keys, mnemonics, or authenticated RPC URLs.**

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3001` | HTTP server port |
| `HOST` | `0.0.0.0` | Bind address (`127.0.0.1` recommended for local demos) |
| `DATABASE_PATH` | `./data/qf.db` | SQLite database file path (Docker uses `/app/data/qf.db`) |
| `CHAIN_ID` | `11155111` | EVM chain ID (`11155111` = Ethereum Sepolia) |
| `RPC_URL` | `https://ethereum-sepolia-rpc.publicnode.com` | Public RPC endpoint (override locally with your own key) |
| `ROUND_ADDRESS` | *(empty)* | Optional bootstrap round contract address |
| `ROUND_START_BLOCK` | *(empty)* | Starting block for event indexing |
| `INDEXER_ENABLED` | `true` | Enable background event polling |
| `INDEXER_POLL_MS` | `15000` | Polling interval in milliseconds |
| `INDEXER_CONFIRMATIONS` | `2` | Block confirmations required before indexing |
| `ADMIN_API_KEY` | *(empty)* | Required header (`x-admin-key`) for `/api/v1/admin/*`; empty disables admin routes |
| `CORS_ORIGINS` | `*` | Allowed CORS origins (comma-separated) |
| `RATE_LIMIT_MAX` | `120` | Max requests per window |

---

## Repository Structure

```text
road-to-DEVCON-P29/
├── contracts/
│   ├── src/QuadraticFundingRound.sol     # Core QF round contract (Solidity 0.8.24)
│   ├── test/QuadraticFundingRound.t.sol  # Foundry unit, fuzz & invariant tests
│   └── remix/QuadraticFundingRound.sol   # Flattened file for Remix deployment
├── backend/
│   ├── src/
│   │   ├── chain/                        # viem client, ABI & block-pinned event indexer
│   │   ├── db/                           # SQLite schema & repositories (decimal-text wei)
│   │   ├── services/                     # Merkle tree, eligibility, results & calldata builders
│   │   ├── routes/                       # Fastify REST routes (/api/v1/*, /health, /docs)
│   │   └── cli/                          # migrate, sync, round-add, import-eligibility, verify
│   ├── scripts/                          # Sepolia MetaMask session & Anvil rehearsal scripts
│   ├── test/                             # Vitest suite (API, BigInt, CSV, Merkle, QF math)
│   ├── .env.example                      # Safe configuration template
│   └── Dockerfile                        # Multi-stage production container
├── frontend/
│   ├── src/
│   │   ├── Dashboard.tsx                 # Visitor landing page (/)
│   │   ├── Calculator.tsx                # Wallet-free quadratic matching comparison
│   │   ├── Contributor.tsx               # Lazy-loaded contributor app (/app)
│   │   ├── WalletPanel.tsx               # Injected wallet & Sepolia balance panel
│   │   ├── GiftForm.tsx                  # Pre-sign validated contribution flow
│   │   ├── FundingSummary.tsx            # Direct vs. provisional match breakdown
│   │   ├── api/client.ts                 # API client preserving exact wei precision
│   │   ├── lib/                          # Formatting, projection, wallet & contribution logic
│   │   └── App.tsx                       # Team/live wallet workflow (/?mode=live)
│   ├── contribution.test.mjs             # Contribution validation checks
│   └── verify-giving.mjs                 # History / giving verification script
├── deployments/
│   ├── sepolia-december.json             # Open December 2026 Sepolia round record
│   ├── sepolia.json                      # Archived Oct–Nov 2026 Sepolia round record
│   └── README.md                         # Deployment record documentation
├── fixtures/                             # Example & bootstrap CSV/JSON datasets
├── scripts/                              # Presentation launcher, flatten & local E2E scripts
├── docs/                                 # API.md, REMIX_DEPLOY.md, TEST_CASES.md
├── docker-compose.yml                    # Containerized backend setup
├── foundry.toml                          # Foundry compiler & test configuration
├── ARCHITECTURE.md                       # System design, data model & failure modes
├── DEMO.md                               # Step-by-step classroom & MetaMask demo guide
├── SECURITY.md                           # Trust model, guards & known limitations
├── STATUS.md                             # Current verified status snapshot
├── RESEARCH.md                           # Investigation & evidence notes
├── plan.md                               # Delivery plan & original challenge brief
└── action.md                             # Detailed milestone & verification log
```

---

## Testing & Verification Status

Last recorded verification results across the repository:

| Suite | Command | Last Recorded Result |
| --- | --- | --- |
| **Smart contract tests** | `forge test -vvv` | **21 / 21 passed** (`forge 1.8.1`, `solc 0.8.24`) |
| **Backend typecheck & tests** | `npm --prefix backend run typecheck && npm --prefix backend test` | **40 / 40 passed** |
| **Frontend production build** | `npm --prefix frontend run build` | **Passed** (`tsc && vite build`) |
| **Local Anvil E2E rehearsal** | `scripts/e2e-local-rehearsal.ps1` | **29 / 29 checks passed** (including restart replay & duplicate-withdraw revert) |
| **December Sepolia verification** | `npm run demo:check` | Verified contract, `0.001` test ETH pool, 2 projects, eligibility proof & `0.0001` test ETH gift (block `12375686`) |

*Honesty note:* Automated local tests and the single live Sepolia gift do **not** mean the entire multi-contributor + finalization + withdrawal lifecycle has been executed end-to-end on Sepolia. Browser automation tests (`CH-06` / `CH-07` in [action.md](action.md)) verified connection, disconnect, and a local Anvil contribution flow; some UI error-state checks remain documented as follow-ups.

---

## Documentation Map

| Topic | File |
| --- | --- |
| Step-by-step classroom & MetaMask presentation guide | [DEMO.md](DEMO.md) |
| Current verified status & live round snapshot | [STATUS.md](STATUS.md) |
| Architecture, data model & failure recovery | [ARCHITECTURE.md](ARCHITECTURE.md) |
| HTTP API reference & OpenAPI schema | [docs/API.md](docs/API.md) |
| Security model, controls & known risks | [SECURITY.md](SECURITY.md) |
| Scored test-case mapping to code & tests | [docs/TEST_CASES.md](docs/TEST_CASES.md) |
| Manual Remix deployment reference | [docs/REMIX_DEPLOY.md](docs/REMIX_DEPLOY.md) |
| Deployment records (public addresses & txs) | [deployments/README.md](deployments/README.md) |
| Frontend architecture & visitor design brief | [frontend/README.md](frontend/README.md) · [frontend/PROMPT.md](frontend/PROMPT.md) |
| Sample & bootstrap fixtures | [fixtures/README.md](fixtures/README.md) |
| Delivery plan, research evidence & action log | [plan.md](plan.md) · [RESEARCH.md](RESEARCH.md) · [action.md](action.md) |

---

## Security Notes & Limitations

- **On-chain eligibility & anti-gaming:** `contribute()` verifies a Merkle proof against `eligibilityRoot` (`keccak256(abi.encode(address))`), aggregates per `(projectId, contributor)`, rejects self-contributions and duplicate payout addresses, and blocks direct ETH transfers via `receive()`.
- **Withdrawal safety:** Pull-only, one-time `withdraw(projectId)` restricted to the registered payout address with `ReentrancyGuard` and checks-effects-interactions.
- **No custody in backend:** Zero private keys stored; admin endpoints (`/api/v1/admin/*`) are disabled unless `ADMIN_API_KEY` is configured and verified via `crypto.timingSafeEqual`.
- **Known limitations:** Operator curates the eligibility list (Sybil resistance depends on list quality), no refund path if a round stays unfinalized (anyone can call permissionless `finalize()` after `endTime`), immutable contract (no upgrade/pause), single-writer SQLite, and **unaudited MVP**. See [SECURITY.md](SECURITY.md) for full details.

---

## License

MIT.
