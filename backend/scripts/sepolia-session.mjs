import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import Fastify from 'fastify'
import pino from 'pino'
import {getAddress,isHash} from 'viem'
import {parseConfig} from '../dist/config.js'
import {createRuntime} from '../dist/runtime.js'
import {buildApp} from '../dist/app.js'
import {addRoundFromChain} from '../dist/services/rounds.js'
import {importEligibility} from '../dist/services/eligibility.js'
import {plan,inspect,projects} from './sepolia-plan.mjs'
import {build,preview} from '../../frontend/node_modules/vite/dist/node/index.js'

const path = name=>fileURLToPath(new URL(name,import.meta.url))
const check=process.argv.includes('--check')
const demo=check || process.argv.includes('--demo')
const record=JSON.parse(readFileSync(path('../../deployments/sepolia-december.json'),'utf8'))
const host='127.0.0.1'
const origin='http://127.0.0.1:4180'
const ui='http://127.0.0.1:4181'
const apiBase='http://127.0.0.1:43111'
async function existingDemo(){
  try{
    const options={signal:AbortSignal.timeout(4000),redirect:'error'}
    const [app,results]=await Promise.all([
      fetch(ui+'/app',options),
      fetch(apiBase+'/api/v1/rounds/'+record.address+'/results',options)
    ])
    if(!app.ok || !results.ok || !(await app.text()).includes('<title>Chorus')) return false
    const {data}=await results.json()
    return data?.round?.chainId===record.chainId &&
      data.round.address.toLowerCase()===record.address.toLowerCase() &&
      data.integrity?.ok && data.projects?.length===2
  }catch{return false}
}
if(demo && !check && await existingDemo()){
  console.log('Chorus is already running.',ui+'/app#discover',ui+'/app#results')
  process.exit(0)
}
const config=parseConfig({CHAIN_ID:'11155111',HOST:host,PORT:'43111',DATABASE_PATH:check?':memory:':path('../data/session.db'),
  CORS_ORIGINS:ui, INDEXER_POLL_MS:'4000',INDEXER_CONFIRMATIONS:'1'})
mkdirSync(path('../data'),{recursive:true})
const file=path('../data/sepolia-session.json')
const state=demo?{account:record.operator,hashes:[record.deploymentTx,...record.registrationTxs]}:existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{hashes:[]}
const save=()=>writeFileSync(file,JSON.stringify(state,null,2))
const logger=pino({level:'warn'})
const {ctx}=createRuntime(config,logger)
const {client,db,indexer}=ctx
if(await client.getChainId()!==11155111) throw Error('Sepolia required')
const api=await buildApp(ctx,{loggerInstance:logger})
if(!check){
  try{await api.listen({host,port:43111})}
  catch(error){
    if(error.code!=='EADDRINUSE') throw error
    console.error('Port 43111 is busy. If Chorus is starting, wait for the app at '+ui+'/app. Otherwise check the process using that port before restarting.')
    db.close()
    process.exit(1)
  }
}
let ready=false
async function activate(info){
  const {address,startBlock,addresses}=info
  const {round}=await addRoundFromChain(db,client,11155111,{address,startBlock,name:'Chorus language grants'})
  const imported=importEligibility(db,round,addresses.map(address=>({address})),'MetaMask setup')
  if(!imported.rootMatchesOnchain) throw Error('Eligibility root mismatch')
  const sync=await indexer.syncRound(round)
  if(sync.status!=='success') throw Error('Indexing failed. Check the round again.')
  const result=await api.inject({method:'GET',url:'/api/v1/rounds/'+address+'/results'})
  const indexed=result.json().data
  if(!indexed?.integrity.ok || indexed.projects.length!==2)
    throw Error('Waiting for both registered projects to be indexed. Check the round again.')
  if(check){
    const response=await api.inject({method:'POST',url:'/api/v1/rounds/'+address+'/eligibility/proof',payload:{address:record.operator}})
    const proof=response.json().data
    if(!proof?.eligible || !proof.rootMatchesOnchain) throw Error('Could not confirm demo wallet eligibility')
    console.log('Verified Sepolia contract, pool, two projects, results and eligibility.',indexed.round.phase)
    console.table(indexed.projects.map(p=>({project:p.name,direct:p.contributionsEth,match:p.matchEth,total:p.totalPayoutEth})))
    return
  }
  Object.assign(process.env,{VITE_CHAIN_ID:'11155111',VITE_CONTRACT_ADDRESS:address,
    VITE_OPERATOR_ADDRESS:state.account,VITE_ROUND_START_BLOCK:String(startBlock),
    VITE_API_URL:'http://127.0.0.1:43111',VITE_ROUND_NAME:'Chorus language grants'})
  const options={root:path('../../frontend/'),build:{outDir:path('../data/session-ui'),emptyOutDir:true},
    preview:{host,port:4181,strictPort:true},logLevel:'warn'}
  await build(options)
  await preview(options)
  indexer.start()
  ready=true
  console.log('Contribution app ready',ui+'/app#project-0',address)
}

async function step({account,hash}){
  account=getAddress(account)
  if(state.account && state.account!==account) throw Error('Select the original deploying wallet.')
  if(hash && hash!==state.pending && !state.hashes.includes(hash)){
    if(!isHash(hash) || state.pending) throw Error('Check pending transaction first.')
    state.account=account
    state.pending=hash
    save()
  }
  if(state.pending){
    const receipt=await client.waitForTransactionReceipt({hash:state.pending,timeout:90000,confirmations:2})
    if(receipt.status!=='success'){
      delete state.pending
      save()
      throw Error('Transaction reverted. Refresh to retry.')
    }
    if(getAddress(receipt.from)!==account) throw Error('Unexpected signer.')
    state.hashes.push(receipt.transactionHash)
    delete state.pending
    save()
  }
  const block=await client.getBlock()
  if(!state.hashes.length){
    const {tx,end,addresses}=plan(account,Number(block.timestamp))
    return {tx,end,count:-1,eligible:addresses.length}
  }
  const info=await inspect(client,state.hashes[0],account)
  if(info.count===2 && !ready) await activate(info)
  return {...info,addresses:undefined,hashes:state.hashes,app:ready?ui+'/app#project-0':null}
}

const setup=Fastify({bodyLimit:1024})
let busy=false
setup.addHook('onRequest',async(req,reply)=>{
  if(req.headers.host!=='127.0.0.1:4180' || (req.method==='POST' && req.headers.origin!==origin))
    return reply.code(403).send()
  reply.header('Cache-Control','no-store').header('X-Frame-Options','DENY')
})
setup.get('/',async(_,reply)=>reply.type('text/html').send(readFileSync(path('./sepolia-session.html'),'utf8')
  .replace('/*PROJECTS*/',JSON.stringify(projects))))
setup.post('/step',async(req,reply)=>{
  if(busy) return reply.code(409).send({error:'A check is already running.'})
  busy=true
  try{return await step(req.body)}
  catch(e){
    console.error(e.shortMessage||e.message)
    return reply.code(400).send({error:(e.shortMessage||e.message).slice(0,220)})
  }finally{busy=false}
})
if(demo){
  const info=await inspect(client,record.deploymentTx,record.operator)
  if(info.address.toLowerCase()!==record.address.toLowerCase() || info.startBlock!==record.deploymentBlock || info.count!==2)
    throw Error('December round record mismatch')
  await activate(info)
  if(check){await api.close(); db.close()}
}else{
  await setup.listen({host,port:4180})
  console.log('MetaMask setup',origin)
  if(state.account && state.hashes.length) step({account:state.account}).catch(e=>console.error(e.message))
}

