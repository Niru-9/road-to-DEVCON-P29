# Chorus frontend

Chorus is a React 18 and TypeScript application built with Vite. The [visitor brief](PROMPT.md) sets the content priorities. The [presentation guide](../DEMO.md) covers startup and the classroom walkthrough.

## Public experience

The landing page should answer three questions before exposing any technical detail. What does Chorus fund? Why should the number of contributors matter? What can a visitor do today?

The public route uses the existing round and results endpoints. With the API offline, the original closed Sepolia round can display the two historical project records from deployments/sepolia.json. The address and chain must match. No funding balances are inferred from the archive. Use registered names and recorded balances. Keep any editorial descriptions tied to the actual projects. A worked example uses hypothetical figures and requires no wallet. Visitors should be able to read the explanation even if the service is offline.

## Contributor route

Discover displays the close date, sponsor pool, and project totals from the verified round. The matching explanation uses Base UI Popover. Static SVG covers identify the two learning formats. On small screens, the contribution form follows the project introduction.

The homepage opens /app. The lazy-loaded Contributor component uses hash navigation for Discover, Saved, project details and My giving. WalletPanel connects an injected wallet, supports switching to Sepolia and reads the balance directly through the provider. My giving groups receipts by project for the connected wallet, separates personal gifts from all direct contributions and labels computed matches as estimates until finalization. The contribution notice distinguishes confirmation from indexing. The Anvil rehearsal renders the history against the API and checks wallet filtering, receipt links and funding totals. Browser storage retains project bookmarks.

GiftForm requires an open Sepolia round and an eligible address. Review includes the amount in test ETH, estimated network fee and total. Before requesting wallet confirmation, the app checks the network, account, contract, value and encoded contribution. Run node --experimental-strip-types --test contribution.test.mjs from this directory for the local checks.

## Code map

- `src/main.tsx` selects the visitor view or lazy-loaded wallet application.
- `src/Dashboard.tsx` owns visitor navigation, loading and project details.
- `src/Calculator.tsx` and `src/lib/projection.ts` handle hypothetical allocation.
- `src/api/client.ts` maps the existing API and preserves wei precision.
- `src/App.tsx` and `src/hooks/useWeb3Round.ts` keep the wallet workflows separate. The team can open `/?mode=live#results` directly. Hiding a navigation link provides no authorization.
- `src/styles/round.css` defines the public layout. DM Sans and Newsreader are local fonts. Use Base UI for behavior that requires keyboard focus management.

## Local development

Run `npm.cmd ci` in this directory for a clean install. Run `npm.cmd run dev` and use the printed local address, normally port 3000. The API defaults to http://127.0.0.1:3001. Run `npm.cmd run build` to update the presentation bundle. For frontend-only use, run `npm.cmd run preview -- --host 127.0.0.1 --port 4174` here. The root presentation launcher also starts the backend.

Test at phone and desktop widths. Verify keyboard access, closed-round behavior, missing-data messaging and the distinction between indexed amounts and examples. Keep all public interactions free of animation.
