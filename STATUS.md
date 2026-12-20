# Chorus status · 20 December 2026

The team is preparing a local classroom demonstration for 21 December. The active work is the Sepolia deployment and MetaMask contribution test. [The plan](plan.md) records the scope and [the action log](action.md) records delivery.

## Verified baseline

- The Ethereum Sepolia contract closed for contributions on 6 November. The latest reviewed index showed two registrations, a 100,000 wei pool, zero gifts and no finalization. The three bootstrap addresses matched the eligibility root.
- The React app reads the round and results APIs. Earlier work removed six invented projects, deferred wallet code, bundled fonts locally and connected the presentation launcher.
- The previous review passed 21 contract tests, 40 backend tests and the frontend build. A local Anvil transaction rehearsal and the Sepolia snapshot are different evidence sources.

## Visitor page delivered

The still page presents a funding comparison, two project descriptions, the matching process and an FAQ. It works with the backend stopped using the saved Sepolia registrations. The optional example is independent of chain balances. See [frontend launch instructions](DEMO.md).

## Active brief

Visitors should understand what Chorus funds, why community support matters, and how the matching pool works. Use a still, text-led interface with project descriptions, an honest round status and an optional worked example. Leave out generated art, movement, event branding, block heights, technical ledgers and administrative actions. Orchid is a reference for clarity and care.

## Contributor experience

Open App leads to /app. Visitors can save projects and connect an Ethereum browser wallet to check their Sepolia test ETH balance. My giving uses indexed wallet history. Contributions require a verified open round and an eligible address. The original round is closed. The [December round](http://127.0.0.1:4181/app) is open.

## December Sepolia round

The [Sepolia contract](https://sepolia.etherscan.io/address/0xa9aec52b9311ad29de94ae20ec76507d2046d6cd) opened on 20 December and closes on 27 December 2026 at 10:05 UTC. Two consecutive Anvil rehearsals verified the pool, both projects, eligibility proof, contribution, indexed totals and wallet history. Deployment, both registrations and the 0.001 test ETH pool are verified. The first 0.0001 test ETH gift to project 0 succeeded in block 12375686. The [Sepolia receipt](https://sepolia.etherscan.io/tx/0x952b9fbc27235be90bfa6ea51bd7a99ae1ce8f4b3e9eb7bfbb930921c84b59ab) and Chorus agreed on the direct amount. The indexed estimate was 0.001 test ETH in matching funds and 0.0011 test ETH overall. The live match remains provisional. See [the walkthrough](DEMO.md). A later team report should cover the problem, alternatives, implementation, test evidence, limitations and each contributor’s work.
