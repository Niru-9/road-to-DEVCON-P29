import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

// Render the real contributor components from the disposable round's API responses.
export async function verifyGiving(apiUrl, address, walletAddress, hash, compare=false, settled=false, receipt) {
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
    const {RoundResults}=await vite.ssrLoadModule('/src/RoundResults.tsx');
    const report=renderToStaticMarkup(createElement(RoundResults,{results,explorer:''}));
    if(settled){
      assert.match(report,/Final match/)
      assert.equal(report.match(/Claimed/g)?.length,2)
      assert.ok(!report.includes('Est. match'))
      return
    }
    if(compare){
      for(const value of ['66.7%','33.3%','≈0.00066667','≈0.00033333','Show full precision','Both projects raised the same amount']) assert.ok(report.includes(value),value);
      console.log('Rendered equal-gift comparison passed.');
      return;
    }
    assert.ok(report.includes('100%'));
    const {confirmsGift}=await vite.ssrLoadModule('/src/lib/contribution.ts');
    const gift={projectId:0,amount:100000000000000n};
    assert.ok(confirmsGift(receipt,address,walletAddress,gift));
    for(const args of [
      [{...receipt,logs:[]},address,walletAddress,gift],
      [{...receipt,status:'reverted'},address,walletAddress,gift],
      [receipt,address,address,gift],[receipt,walletAddress,walletAddress,gift],
      [receipt,address,walletAddress,{...gift,projectId:1}],
      [receipt,address,walletAddress,{...gift,amount:1n}]
    ]) assert.equal(confirmsGift(...args),false);
    const round={
      receipts:[{account:walletAddress.toLowerCase(),hash,projectId:0,amount:100000000000000n}],
      projects:results.projects, contributions:await client.fetchContributions(),
      walletAddress,walletConnected:true,correctNetwork:true,txStatus:{status:'confirmed',hash},
      config:{explorerUrl:'https://example.invalid'}
    };
    const render=(component,extra={})=>renderToStaticMarkup(createElement(component,{round:{...round,...extra},available:true}));
    const beforeIndex=render(WalletActivity,{contributions:[],projects:results.projects.map(p=>({...p,contributors:[]}))});
    assert.match(beforeIndex,/Confirmed on Sepolia · Updating totals/);
    assert.ok(beforeIndex.includes('/tx/'+hash) && beforeIndex.includes('0.0001 test ETH'));
    assert.ok(!beforeIndex.includes('haven’t contributed'));
    const html=render(WalletActivity);
    assert.ok(!html.includes('Updating totals'));
    assert.equal(html.split('/tx/'+hash).length,2);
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
