# Presenting Chorus

## Present the existing December round

The round is already deployed. The first gift is complete. Use the [Sepolia receipt](https://sepolia.etherscan.io/tx/0x952b9fbc27235be90bfa6ea51bd7a99ae1ce8f4b3e9eb7bfbb930921c84b59ab) and My giving for the presentation. No further transfer is needed. The public [December record](deployments/sepolia-december.json) identifies the contract and the three setup receipts. Keep the setup page closed for the presentation.

1. From the repository root, run `npm.cmd run demo:check` to verify Sepolia connectivity, the deployed round, both registrations, the pool, results and operator eligibility with an in-memory index. This sends no transaction.
2. If the December app is already running, use it. Otherwise run `npm.cmd run demo` and wait for the contributor URL. This launches the API and frontend without the deployment controls. For a fresh checkout, run `npm.cmd ci`, `npm.cmd --prefix backend ci`, `npm.cmd --prefix frontend ci`, `npm.cmd run compile:solc` and `npm.cmd --prefix backend run build` first.
3. In Brave, open [Discover](http://127.0.0.1:4181/app#discover). Point out the closing date and sponsor pool. Open [the wallet guides](http://127.0.0.1:4181/app#project-0) and connect the eligible Sepolia account.
4. Check [My giving](http://127.0.0.1:4181/app#giving) and MetaMask activity before sending. If a gift is pending or already recorded, use its receipt. A page reload or an indexing delay is never a reason to pay twice.
5. Show the recorded 0.0001 test ETH gift. Select **Show network fee** to distinguish the wallet fee from project funding. With only the guides funded, the current formula assigns the full 0.001 test ETH pool to them. That gives an estimated project total of 0.0011 test ETH. The match can change until the round closes. The team still needs to finalize after closing for a payout.
6. Show the matching example on the homepage to compare equal totals from one and four supporters. The example runs without signing. A single live gift demonstrates the transaction flow but cannot demonstrate differences in breadth of support.

## Creating a separate round with MetaMask

From the repository root, run the following with dependencies already installed.

```powershell
npm.cmd run compile:solc
npm.cmd --prefix backend run build
node backend/scripts/sepolia-session.mjs
```

1. Open [round setup](http://127.0.0.1:4180/) in the MetaMask browser on this computer. The connected account owns the round. The eligibility list combines that account with the three previous addresses, removing duplicates.
2. Review the seven-day window and deploy with a 0.001 test ETH matching pool. Register the Tamil and Kannada wallet guides, then the Marathi Solidity lessons. Check each payout address against the [previous record](deployments/sepolia.json). Each step requires a separate confirmation and gas.
3. Wait for both projects to be indexed. Choose **Open wallet guides**. The session serves its [contributor app](http://127.0.0.1:4181/app#project-0) only after verification. Connect the same account on this origin. Review 0.0001 test ETH plus gas and sign once. Check the receipt and **My giving** after indexing.
4. To resume, restart the same script and use the original account. The local transaction journal is in `backend/data/sepolia-session.json`. If a submission is pending, check the existing transaction in MetaMask before retrying. The API runs on 127.0.0.1 port 43111. The preview on port 4174 continues to show the earlier round.

For a separate automated rehearsal, run `node backend/scripts/rehearse-session.mjs` with Anvil installed. This checks deployment, registration, eligibility, contribution, history and totals on a disposable local chain. It cannot verify a MetaMask signature on Sepolia.

## Frontend-only presentation

From the repository root, run `npm.cmd --prefix frontend run preview -- --host 127.0.0.1 --port 4174` and open [Chorus](http://127.0.0.1:4174/). This serves the compiled frontend without starting the backend. If rebuilding, first run `npm.cmd --prefix frontend run build`. The page identifies archived project descriptions from the saved Sepolia record when the API is unavailable. It shows no invented balances.

Open **Try an example**. Each project raises 0.01 test ETH. With one supporter versus four equal supporters, a hypothetical 0.01 test ETH sponsor pool splits into 0.002 and 0.008 test ETH. This calculation sends no transaction.

## Contributor walkthrough

1. Choose **Open App**, save the wallet guides and open **Saved**. Select **View project** to see why the archived round is closed.
2. Open **Connect wallet** in a browser with an Ethereum wallet. Select Sepolia and check the test ETH balance. This works independently of the rounds API.
3. Open **My giving**. History requires the API and shows contributions for the connected address.
4. For a future open round, an eligible contributor can enter test ETH, review the estimated fee and total, confirm in their wallet and follow the transaction receipt. This step is unavailable in the archive.

## Optional connected presentation

For the previous round only, stop any standalone preview on port 4174 first. From the repository root run `npm.cmd run present`. Open http://127.0.0.1:4174 after the API starts. Ctrl+C stops the presentation. Both services bind to the local computer. The backend uses port 3001 and stores its Sepolia index in backend/data/sepolia.db.

The current machine has a synced database and compiled builds. For a fresh checkout run `npm.cmd --prefix backend ci`, `npm.cmd --prefix frontend ci`, `npm.cmd --prefix backend run build` and `npm.cmd --prefix frontend run build` first. The first start needs an internet connection to index Sepolia. Wait for the index to catch up and reload the project list. A previously synced database can serve the last indexed block if RPC is offline.

For a fresh database only, after the round is indexed, load its three bootstrap addresses from the backend directory in PowerShell.

```powershell
$env:DATABASE_PATH='./data/sepolia.db'
node dist/cli/import-eligibility.js 0x634740A6D3334e23c24B22F73C01e69431d8310F --file ../fixtures/eligibility.local.csv
```

The imported root should match the existing on-chain root. No signing is required.

## Classroom walkthrough

1. Explain why language matters. Learning Ethereum can require a second task before the first lesson even starts, translating the material. Chorus helps communities fund resources in languages people use.
2. Open the project section. Point out the proposed wallet documentation in Tamil and Kannada and the Solidity lessons in Marathi. The original window ended on 6 November 2026.
3. Compare the two hypothetical projects. One person gives 0.01 test ETH to one. Four people give 0.0025 test ETH each to the other. Equal direct totals lead to 20% and 80% of the sponsor pool because the second project has broader support.
4. Explain the distinction between the example and the chain. Sepolia is a test network. The original projects received no gifts in this round. No wallet connection or transaction is necessary.

## For the presenting team

Keep operational details off the visitor page. If asked for evidence, use the [deployment record](deployments/README.md), [test notes](docs/TEST_CASES.md) and the separate local [verification view](http://127.0.0.1:4174/?mode=live#results). Check the existing setup with npm.cmd run present -- --check. After editing the frontend, rebuild it before starting the preview. No deployment or funding is included in this walkthrough.
