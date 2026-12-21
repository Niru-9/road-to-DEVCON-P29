import {spawn} from 'node:child_process'
import {preview} from 'vite'
import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const port=18565
const rpc=async(method,params=[])=>{
  const res=await fetch('http://127.0.0.1:'+port,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})})
  const {result,error}=await res.json()
  if(error) throw Error(error.message)
  return result
}
const node=spawn(process.env.ANVIL||'anvil',['--port',String(port),'--chain-id','11155111','--silent'],{stdio:'ignore'})
let server,browser
try{
  await new Promise(resolve=>setTimeout(resolve,1200))
  assert.equal(node.exitCode,null)
  assert.match(await rpc('web3_clientVersion'),/anvil/i)
  const source=readFileSync('src/lib/openProjects.ts','utf8')
  await rpc('anvil_setCode',[source.match(/proxy='(.*?)'/)[1],source.match(/proxyCode='(.*?)'/)[1]])
  const accounts=await rpc('eth_accounts')
  server=await preview({build:{outDir:'../backend/dist/public'},preview:{host:'127.0.0.1',port:18988,strictPort:true}})
  console.log('Preview ready')
  browser=await chromium.launch({executablePath:process.env.CHORUS_BROWSER||'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe'})
  async function open(index,page){
    const p=await browser.newPage({viewport:{width:390,height:850}})
    p.setDefaultTimeout(15000)
    p.on('pageerror',e=>console.error(e.message))
    await p.route('https://ethereum-sepolia-rpc.publicnode.com/**',async route=>{
      const {id,method,params}=route.request().postDataJSON()
      await route.fulfill({json:{id,jsonrpc:'2.0',result:await rpc(method,params)}})
    })
    await p.exposeFunction('testRpc',({method,params})=>['eth_accounts','eth_requestAccounts'].includes(method)?[accounts[index]]:rpc(method,params))
    await p.addInitScript(()=>{
      const provider={request:window.testRpc,on(){},removeListener(){}}
      window.ethereum={request(){throw Error('Unexpected fallback wallet')}}
      window.addEventListener('eip6963:requestProvider',()=>window.dispatchEvent(new CustomEvent('eip6963:announceProvider',{detail:{info:{rdns:'io.metamask'},provider}})))
    })
    await p.goto('http://127.0.0.1:18988/app#'+page)
    return p
  }
  const click=(p,text)=>p.locator('.openBoard').getByRole('button',{name:text,exact:true}).click()
  const a=await open(0,'create')
  await click(a,'Connect wallet')
  await a.getByLabel('Project name').fill('Neighbourhood library')
  await click(a,'Set up directory in wallet')
  await a.getByText(/Directory ready/).first().waitFor()
  assert.equal(await a.getByLabel('Project name').inputValue(),'Neighbourhood library')
  await a.locator('textarea').fill('Books for children')
  await a.getByLabel('Target in test ETH').fill('0.01')
  await click(a,'Review project')
  await click(a,'Publish in wallet')
  await a.waitForURL('**/app#entry-1')
  await a.getByText(/Project #1 is published/).waitFor()
  const balance=async()=>BigInt(await rpc('eth_getBalance',[accounts[0],'latest']))
  const before=await balance()
  const b=await open(1,'community')
  await b.getByText('Neighbourhood library').click()
  await click(b,'Connect wallet')
  await b.getByLabel('Gift in test ETH').fill('0.001')
  await click(b,'Review sponsorship')
  await click(b,'Confirm in wallet')
  await b.getByText(/Sponsorship confirmed/).first().waitFor()
  assert.equal(await balance()-before,1000000000000000n)
  await b.goto('http://127.0.0.1:18988/app#sponsored')
  await b.getByText('You gave 0.001 test ETH').waitFor()
  await a.goto('http://127.0.0.1:18988/app#entry-1')
  await a.getByText(/You created this project/).waitFor()
  for(const page of [a,b])assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  console.log('Passed deployment, creation, discovery, sponsorship, payout, history and mobile width')
} catch(e){
  for(const p of browser?.contexts().flatMap(c=>c.pages())||[]) console.log((await p.locator('body').innerText()).slice(-520))
  throw e
} finally {await browser?.close();node.kill();server?.httpServer.closeAllConnections();server?.httpServer.close()}
