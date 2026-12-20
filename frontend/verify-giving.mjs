import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

// Render the real contributor components from the disposable round's API responses.
export async function verifyGiving(apiUrl, address, walletAddress, hash) {
  const vite = await createServer({
    root:fileURLToPath(new URL('.',import.meta.url)),
    server:{middlewareMode:true,hmr:false,watch:null},
    define:{
      'import.meta.env.VITE_API_URL':JSON.stringify(apiUrl),
      'import.meta.env.VITE_CONTRACT_ADDRESS':JSON.stringify(address),
      'import.meta.env.VITE_CHAIN_ID':JSON.stringify('31337')
    }
  });
  try {
    const client=await vite.ssrLoadModule('/src/api/client.ts');
    const {WalletActivity,TransactionNotice}=await vite.ssrLoadModule('/src/WalletPanel.tsx');
    const results=await client.fetchResults();
    assert.equal(results.round.chainId,31337);
    const round={
      projects:results.projects, contributions:await client.fetchContributions(),
      walletAddress,walletConnected:true,correctNetwork:true,txStatus:{status:'confirmed',hash},
      config:{explorerUrl:'https://example.invalid'}
    };
    const render=(component,extra={})=>renderToStaticMarkup(createElement(component,{round:{...round,...extra},available:true}));
    const html=render(WalletActivity);
    for (const expected of ['Wallet guides in Tamil and Kannada','You gave 0.0001 test ETH',
      'Estimated match','0.001 test ETH','0.0011 test ETH','/tx/'+hash]) assert.ok(html.includes(expected),expected);
    assert.ok(!html.includes('Solidity lessons'));
    assert.ok(!render(WalletActivity,{walletAddress:address}).includes(hash));
    assert.match(render(TransactionNotice,{contributions:[]}),/Waiting for the round totals/);
    assert.match(render(TransactionNotice),/recorded in My giving/);
    console.log('My giving passed: wallet filtering, receipt, project match, total and pending state.');
  } finally {
    await vite.close();
  }
}
