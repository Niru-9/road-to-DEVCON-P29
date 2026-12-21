import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import pino from 'pino'
import {getAddress} from 'viem'
import {buildApp} from '../dist/app.js'
import {parseConfig} from '../dist/config.js'
import {createRuntime} from '../dist/runtime.js'
import {addRoundFromChain} from '../dist/services/rounds.js'
import {importEligibility} from '../dist/services/eligibility.js'

const path=name=>fileURLToPath(new URL(name,import.meta.url))
const read=name=>JSON.parse(readFileSync(path('../../deployments/'+name),'utf8'))
const record=read('sepolia-december.json')
const publicDir=path('../dist/public')
if(process.argv.includes('--build')){
  const {build}=await import('../../frontend/node_modules/vite/dist/node/index.js')
  Object.assign(process.env,{
    VITE_CHAIN_ID:String(record.chainId),VITE_CONTRACT_ADDRESS:record.address,
    VITE_OPERATOR_ADDRESS:record.operator,VITE_ROUND_START_BLOCK:String(record.deploymentBlock),
    VITE_API_URL:'/',VITE_CONTRIBUTORS_ONLY:'true',VITE_LOCAL_TEST_MODE:'false',
    VITE_ROUND_NAME:'Chorus language grants'
  })
  await build({root:path('../../frontend'),build:{outDir:publicDir,emptyOutDir:true}})
}else{
  const config=parseConfig({
    CHAIN_ID:String(record.chainId),HOST:process.env.HOST||'127.0.0.1',PORT:process.env.PORT||'4182',
    DATABASE_PATH:process.env.DATABASE_PATH||path('../data/contributors.db'),
    RPC_URL:process.env.RPC_URL,INDEXER_POLL_MS:'4000',INDEXER_CONFIRMATIONS:'1'
  })
  const logger=pino({level:'warn'})
  const runtime=createRuntime(config,logger)
  const {client,db,indexer}=runtime.ctx
  const app=await buildApp(runtime.ctx,{loggerInstance:logger,publicDir})
  app.addHook('onClose',async()=>runtime.close())
  try{
    if(await client.getChainId()!==11155111) throw Error('Expected Ethereum Sepolia')
    const address=getAddress(record.address)
    const receipt=await client.getTransactionReceipt({hash:record.deploymentTx})
    if(receipt.status!=='success'||receipt.contractAddress?.toLowerCase()!==address.toLowerCase()||
       Number(receipt.blockNumber)!==record.deploymentBlock) throw Error('Deployment record mismatch')
    const {round}=await addRoundFromChain(db,client,record.chainId,
      {address,startBlock:record.deploymentBlock,name:'Chorus language grants'})
    const addresses=[record.operator,...read('sepolia.json').projects.map(p=>p.payout)]
    const entries=addresses.map(wallet=>({address:getAddress(wallet)}))
    const proof=importEligibility(db,round,entries,'December round')
    if(!proof.rootMatchesOnchain) throw Error('Update the approved eligibility list before starting')
    const sync=await indexer.syncRound(round)
    if(sync.status!=='success') throw Error('Initial sync failed')
    const results=await app.inject({method:'GET',url:'/api/v1/rounds/'+address+'/results'})
    if(!results.json().data?.integrity.ok) throw Error('Round totals failed verification')
    const url=await app.listen({host:config.host,port:config.port})
    indexer.start()
    console.log('Chorus ready',url+'/app#results')
    for(const signal of ['SIGINT','SIGTERM']) process.once(signal,()=>void app.close())
  }catch(error){
    await app.close()
    throw error
  }
}
