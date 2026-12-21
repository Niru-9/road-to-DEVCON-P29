# Chorus

**Community funding for local-language Ethereum education**

Two projects each raise 0.0002 test ETH. One has two supporters. The other has one. How should a sponsor divide a matching pool between them?

Chorus makes that question visible. It uses quadratic funding to give more weight to support from multiple eligible wallets. Anyone can browse the projects, compare the allocation and check the underlying transactions on Ethereum Sepolia.

[Run on Windows](#run-on-windows) · [Sepolia results](#sepolia-results) · [How it works](#how-the-original-language-grants-round-works) · [Troubleshooting](#troubleshooting)

## The problem

A learner setting up a wallet for the first time needs to understand exactly what they are signing. A guide in Tamil or Kannada can help. A Marathi video lesson can make a first smart contract easier to follow. Both resources can benefit many learners even when few can afford to pay for them.

A sponsor can help by matching community donations. But if the sponsor looks only at the amount raised, two projects with equal totals look identical. A single large gift can carry as much influence as several smaller ones. Contributors also need a way to check how the sponsor made the decision.

We built Chorus to answer two questions in the same place. **Which projects have broader support? How did that support affect the allocation?** The app shows the direct gifts and the sponsor’s share separately. The contract defines the calculation, and the results page lets visitors follow it back to the public record.

## Run on Windows

Use a **64-bit Windows x64** laptop with internet access. Install [Node.js 24 LTS for Windows x64](https://nodejs.org/en/download) and [Git for Windows](https://git-scm.com/download/win). Open a new **PowerShell** window after installing them.

You can present the entire comparison without a wallet. The app reads the existing Sepolia round. You do not need a private key, an environment file, a separate database installation or a new contract deployment to view the existing round.

### First run

Open PowerShell in a folder where you want to keep the project. Run these lines in order. Wait for setup to finish successfully before starting the app.

```powershell
git clone https://github.com/Niru-9/road-to-DEVCON-P29.git
cd road-to-DEVCON-P29
npm.cmd run setup
npm.cmd start
```

Already downloaded the current repository as a ZIP? Extract it first, open PowerShell in the folder containing the root `package.json`, `backend` and `frontend`, and run only the last two lines.

**Wait for `Chorus ready` in the terminal.** The first run downloads dependencies, builds the app and synchronizes Sepolia events. Keep the window open while using Chorus.

| Open in your browser | What to show |
| --- | --- |
| [Home](http://127.0.0.1:4182/) | Introduce the funding problem and select **Open App**. |
| [Discover](http://127.0.0.1:4182/app#discover) | Compare both projects, their direct gifts and supporter counts. |
| [Results](http://127.0.0.1:4182/app#results) | Explain why equal direct funding produced different matching estimates. |

### Every later run

Open PowerShell **inside the same project folder** and run one command.

```powershell
npm.cmd start
```

Press **Ctrl+C** to stop Chorus. One process serves the website and API on the same laptop. Run setup again after downloading a new version, with the server stopped.

## Publish and sponsor community projects

Each person runs Chorus on their own laptop and connects their own browser wallet. Share the GitHub link and the project number. Keep your wallet, recovery phrase, local database and environment files private. The local server only listens on your laptop. Both browsers independently read the same public Ethereum Sepolia directory.

**Already have an older clone?** Stop Chorus with Ctrl+C. In PowerShell, from the project folder, run the following commands.

```powershell
git pull --ff-only
npm.cmd run setup
npm.cmd start
```

1. Open [Community projects](http://127.0.0.1:4182/app#community) in a browser with MetaMask. Unlock it, select your own account and connect to Ethereum Sepolia. You need Sepolia test ETH for gas. Browsing is free.
2. Select **Create project**. Enter a public name, description, target and duration. The connected wallet receives the funds. Check the payout address carefully. The original text stays public even after edits.
3. Select **Review project** and verify the details. Review is free. The directory is already deployed on Sepolia.
4. Select **Publish in wallet** and approve one transaction. Chorus opens the confirmed project. It also appears on **Discover** and under **My projects**. Share the project number from the URL, for example `#entry-1`. Friends on the same local port can use the same URL after starting their own copy.
5. On another laptop or using a different wallet, open **Community projects**, refresh and select the project. Verify the creator independently. Enter an amount, review and confirm in your wallet. Check **My sponsorships** and the transaction receipt. The creator can refresh the project to see the new total.

**Editing a project.** Connect the original creator wallet and open the project. Choose **Edit project** to change its title or description. The first creator to use editing must enable the separate [updates contract](contracts/src/ProjectUpdates.sol) once on Sepolia before saving. This is independent of publishing. Later edits require one transaction each. Refresh to see changes on other laptops. The original text remains accessible. The creator, goal, deadline and payments never change through editing.

**Community projects** accept direct test ETH from any wallet except the creator until the deadline. Gifts are sent immediately, even if the target is missed or exceeded. There is no escrow, refund or matching pool. Anyone can publish, so titles and claims are unverified. Never include sensitive information. The **Language grants** round below still uses its original eligibility list. An ineligible address can connect and use community projects.

The [community contract](contracts/src/CommunityProjects.sol) uses the same deterministic address on Sepolia across installations, [0x0d79f3172c5c796e3451d5F5Ce5BA2B2E4f2473d](https://sepolia.etherscan.io/address/0x0d79f3172c5c796e3451d5F5Ce5BA2B2E4f2473d). The app checks the deployed code before use. The browser needs access to the public Sepolia RPC endpoint. Project details, wallet addresses and transactions are public. No private database is uploaded.

## Sepolia results

The December 2026 round received **0.0004 test ETH** in direct gifts against a **0.001 test ETH** matching pool. The table records a snapshot taken while the round was open. The running app reads the latest state.

| Project | Eligible supporters | Direct gifts | Estimated match | Pool share |
| --- | ---: | ---: | ---: | ---: |
| Wallet guides in Tamil and Kannada | 2 | 0.0002 | 0.00066667 | 66.7% |
| Solidity lessons in Marathi | 1 | 0.0002 | 0.00033333 | 33.3% |

Amounts are in Sepolia test ETH. Estimates are rounded to eight decimal places. They are not confirmed withdrawals.

**Why the split?** The guides received two gifts of 0.0001 each. The lessons received one gift of 0.0002. In units of 0.0001 test ETH, the guides score approximately `(√1 + √1)² = 4` and the lessons score approximately `(√2)² = 2`. The guides therefore receive about two thirds of the pool. Both projects keep their direct gifts.

[View the round on Sepolia Etherscan](https://sepolia.etherscan.io/address/0xa9aec52b9311ad29de94ae20ec76507d2046d6cd) · [Deployment and registration transactions](deployments/sepolia-december.json)

## How the original language grants round works

1. **Set up the round.** The organizer funds the pool, defines the contribution window and commits to a list of eligible wallets using a Merkle root. Each registered project has a payout address.
2. **Choose a project.** Visitors can explore and save projects in their browser. During an open round, an eligible contributor can connect MetaMask on Ethereum Sepolia (chain ID `11155111`), review the amount and gas, and approve a gift. A payout wallet cannot fund its own project.
3. **Verify the gift.** The contract checks the eligibility proof and records the contribution. The backend reads confirmed events. **My giving** shows contributions for the connected wallet.
4. **Calculate the match.** For each project, the contract adds together all gifts from each wallet before taking square roots. Splitting one wallet’s gift across transactions cannot increase its score. The contract uses whole wei and rounds down at each square root and final division.
5. **Settle the round.** After the deadline, anyone can call finalization. This fixes the matching amounts. Project payouts are withdrawn separately. Opening the app never triggers these transactions.

```text
project score = (sum of integer square roots of each wallet’s total gift in wei)²
project match = floor(matching pool × project score ÷ sum of all project scores)
```

If every score is zero, no matching funds are allocated. Integer rounding can leave a small remainder in the pool.

## How we built it

| Layer | Implementation | Responsibility |
| --- | --- | --- |
| [Web app](frontend/src/) | React, TypeScript, Vite | Project discovery, wallet interaction, giving history and results |
| [API and indexer](backend/src/) | Node.js, Fastify, viem, SQLite | Read Sepolia events, cache them locally, build eligibility proofs and check totals against the contract |
| [Funding contract](contracts/src/QuadraticFundingRound.sol) | Solidity and OpenZeppelin | Enforce round rules, record gifts, calculate matches and handle withdrawals |
| [Local launcher](backend/scripts/contributor-app.mjs) | Node.js | Verify the deployment, synchronize the round and serve the built app and API together |

The local database is a cache. The contract is the source of truth for gifts and settlement. Each laptop rebuilds its own view from Sepolia, so there is no database to copy from the original machine.

## Troubleshooting

| Symptom | What to do |
| --- | --- |
| PowerShell cannot find Git or npm | Install the prerequisites and reopen PowerShell. Use `npm.cmd` as shown above. |
| Missing Fastify, TypeScript, SQLite or build files | Stop the running server. Check that you are using Node.js 24 x64 and run `npm.cmd run setup` from the repository root. |
| Windows reports locked files or `EPERM` | Close any Chorus process using this copy before running setup again. |
| The browser cannot connect | Keep the terminal open and wait for `Chorus ready`. Use the address printed there on the same laptop. |
| The port is already in use | Check whether Chorus is already open. To use another port, enter `$env:PORT = "4183"` in PowerShell before starting and use the printed URL. |
| Initial sync fails | Check internet access and retry. If the public Sepolia service is unavailable, set `RPC_URL` in the terminal to a working Ethereum Sepolia endpoint before starting. |
| A new wallet cannot contribute | This round has a fixed eligibility list and a deadline. A new account can browse public results and sponsor community projects. |

## Scope and limitations

Chorus uses **Sepolia test ETH only**. The allowlist verifies wallet membership. It cannot establish that each wallet represents a unique person. Finalization loops over the round’s participants, so larger rounds require gas and scalability testing. The software has not been independently audited. Keep the server local and never enter a recovery phrase or private key into Chorus.

[Architecture](ARCHITECTURE.md) · [Security notes](SECURITY.md)
