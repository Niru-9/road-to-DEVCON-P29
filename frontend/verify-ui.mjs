// Test a private local Vite instance against the running contributor service.
// The isolated browser has no wallet and all API requests are read-only.
import {chromium} from 'playwright-core';
import {build,preview} from 'vite';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
const round=JSON.parse(readFileSync(new URL('../deployments/sepolia-december.json',import.meta.url)));
Object.assign(process.env,{VITE_API_URL:'/',VITE_CHAIN_ID:'11155111',VITE_CONTRACT_ADDRESS:round.address,VITE_CONTRIBUTORS_ONLY:'true',VITE_LOCAL_TEST_MODE:'false'});
await build({logLevel:'error',build:{outDir:'dist/test-ui',emptyOutDir:true}});
const server=await preview({build:{outDir:'dist/test-ui'},preview:{host:'127.0.0.1',open:false,proxy:{'/api':'http://127.0.0.1:4182'}}});
let browser;
try{

  const base=server.resolvedUrls.local[0];console.log(base);
  browser=await chromium.launch({executablePath:process.env.CHORUS_BROWSER || 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
  const page=await browser.newPage();
  page.setDefaultTimeout(9000);
  const errors=[];
  page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
  const check=async label=>{
    await page.evaluate(()=>document.fonts.ready);
    const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('main,nav,header,article,dialog,[role=dialog],.pool,.listingBody,.resultRow,.fundingSummary,.poolHelp,.givingBox,.historyRow')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className||e.tagName,e.scrollWidth,e.clientWidth]));
    if(overflow.length) errors.push([label,page.viewportSize().width,overflow]);
  };
  const scan=async label=>{
    if(!await page.evaluate(()=>!!window.axe)) await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    const violations=await page.evaluate(async()=> (await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]));
    if(violations.length) errors.push([label,violations]);
  };
  const sizes=[320,375,430,768,820,1024,1440];
  const widths=async label=>{
    for(const width of sizes){
      await page.setViewportSize({width,height:width<500?640:900});
      await check(label);
    }
    if(process.env.CHORUS_CAPTURE && label==='results') await page.screenshot({path:'dist/test-ui/desktop.png'});
    await page.setViewportSize({width:375,height:667});
    await scan(label);
    if(process.env.CHORUS_CAPTURE)await page.screenshot({path:'dist/test-ui/'+label+'.png'});
    console.log('Checked',label);
  };
  await page.goto(base);
  await page.locator('.profiles article').first().waitFor();
  await widths('Home');
  await page.keyboard.press('Tab');
  assert.ok(await page.locator('.skipContent').evaluate(e=>document.activeElement===e));
  const modal=async(trigger,label)=>{
    await trigger.focus();
    await page.keyboard.press('Enter');
    await page.getByRole('dialog').waitFor();
    await widths(label);
    await page.keyboard.press('Tab');
    assert.ok(await page.getByRole('dialog').evaluate(e=>e.contains(document.activeElement)));
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({state:'hidden'});
    await page.waitForFunction(()=>document.activeElement?.matches('button[aria-haspopup="dialog"]'));
  };
  await modal(page.locator('.introLinks button'),'Example');
  await page.goto(base+'app#discover');
  await page.locator('.listing').first().waitFor();
  await widths('Discover');
  await page.keyboard.press('Tab');
  assert.ok(await page.locator('.skipContent').evaluate(e=>document.activeElement===e));
  await page.keyboard.press('Enter');
  assert.ok(await page.locator('main').evaluate(e=>document.activeElement===e));
  await page.locator('.poolLabel').click();
  await page.locator('.poolHelp').waitFor();
  await check('Pool help');
  await page.keyboard.press('Escape');
  await page.locator('.poolHelp').waitFor({state:'hidden'});
  await modal(page.locator('.appHeader .walletButton'),'Wallet');
  await page.locator('.saveButton').first().click();
  await page.locator('nav a[href="#saved"]').click();
  await page.locator('.listing').first().waitFor();
  await widths('Saved');
  await page.locator('.saveButton').first().click();
  await page.locator('.empty').waitFor();
  await check('Empty saved');
  for(const [hash,selector] of [['giving','.activity'],['results','.resultRow'],['project-0','.givingBox'],['project-1','.givingBox']]){
    await page.goto(base+'app#'+hash);
    await page.waitForFunction(hash=>document.querySelector('main h1')===document.activeElement && (hash.startsWith('project')?document.querySelector('.returnLink') && document.querySelector('.detailLayout h1').textContent.includes(hash==='project-0'?'Wallet guides':'Solidity'):true),hash);
    await page.locator(selector).first().waitFor();
    await widths(hash);
    if(hash==='results'){
      const button=page.locator('.precision');
      await button.click();
      assert.match(await page.locator('.resultList').innerText(),/0\.\d{10}/);
      await check('Full precision');
      await button.click();
    }
  }
  let release;
  const hold=new Promise(resolve=>{release=resolve});
  await page.route('**/api/**',async route=>{await hold;await route.abort()});
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByText('Loading project details…').waitFor();
  assert.equal(await page.locator('.listing,.givingBox').count(),0);
  release();
  await page.getByText('Round unavailable').waitFor();
  await scan('Offline');
  await page.unroute('**/api/**');
  await page.getByRole('button',{name:'Try again'}).click();
  await page.locator('.givingBox').waitFor();
  // Isolated, read-only wallet fixture. No signing or submission methods.
  await page.addInitScript(account=>{
    const replies={eth_chainId:'0xaa36a7',eth_requestAccounts:[account],eth_accounts:[account],
      eth_getBalance:'0xde0b6b3a7640000',eth_estimateGas:'0x186a0',eth_gasPrice:'0x3b9aca00'};
    window.ethereum={on(){},removeListener(){},async request({method}){
      if(!(method in replies)) throw Error('Unsupported wallet method '+method);
      return replies[method];
    }};
  },round.operator);
  await page.reload();
  await page.locator('.appHeader .walletButton').click();
  await page.getByText('Connect browser wallet').click();
  await page.locator('.walletAddress').waitFor();
  await widths('Connected');
  await page.keyboard.press('Escape');
  const input=page.locator('.givingBox input');
  await input.waitFor();
  await widths('Gift');
  await input.fill('0');
  await page.getByText('Review contribution').click();
  await page.locator('#giftError').waitFor();
  assert.equal(await input.getAttribute('aria-invalid'),'true');
  await input.fill('0.000123456789123456');
  await page.getByText('Review contribution').click();
  await page.locator('.giftTotal').waitFor();
  await page.locator('.givingBox').scrollIntoViewIfNeeded();
  assert.equal(await page.locator('.giftTotal').textContent(),'0.000123456789123456 test ETH');
  await widths('Review');
  await page.getByText('Edit amount').click();
  assert.ok(await input.evaluate(e=>e===document.activeElement));
  await page.locator('nav a[href="#giving"]').click();
  await page.locator('.historyRow').first().waitFor();
  await widths('History');
  if(errors.length) console.log(JSON.stringify(errors).slice(0,1400));
  assert.equal(errors.length,0);
  console.log('Layout, keyboard, accessibility, precision, loading and retry checks passed.');
}finally{
  await browser?.close();
  server.httpServer.close();
}
