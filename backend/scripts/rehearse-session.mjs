import {spawn} from 'node:child_process'
import {homedir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {setTimeout as sleep} from 'node:timers/promises'
import {getAddress,toHex,parseEther} from 'viem'
import pino from 'pino'
import {parseConfig} from '../dist/config.js'
import {createRuntime} from '../dist/runtime.js'
import {buildApp} from '../dist/app.js'
import {addRoundFromChain} from '../dist/services/rounds.js'
import {importEligibility} from '../dist/services/eligibility.js'
import {plan,inspect} from './sepolia-plan.mjs'

const bin=process.platform==='win32'?join(homedir(),'.foundry','bin','anvil.exe'):'anvil'
const anvil=spawn(bin,['--silent','--host','127.0.0.1','--port','48545'],{stdio:'ignore',windowsHide:true})
const config=parseConfig({CHAIN_ID:'31337',DATABASE_PATH:':memory:',RPC_URL:'http://127.0.0.1:48545',INDEXER_CONFIRMATIONS:'0'})
const logger=pino({level:'warn'})
const runtime=createRuntime(config,logger)
const {client,db,indexer}=runtime.ctx
let api
try{
  await sleep(700)
  assert.equal(anvil.exitCode,null)
  assert.equal(await client.getChainId(),31337)
  const account=getAddress((await client.request({method:'eth_accounts'}))[0])
  async function send(tx){
    const hash=await client.request({method:'eth_sendTransaction',params:[tx]})
    assert.equal((await client.waitForTransactionReceipt({hash})).status,'success')
    return hash
  }
  const hash=await send(plan(account,Number((await client.getBlock()).timestamp)).tx)
  let info=await inspect(client,hash,account)
  for(let i=0;i<2;i++){
    assert.equal(info.count,i)
    await send(info.tx)
    info=await inspect(client,hash,account)
  }
  assert.equal(info.count,2)
  const {round}=await addRoundFromChain(db,client,31337,info)
  assert.ok(importEligibility(db,round,info.addresses.map(address=>({address})),'test').rootMatchesOnchain)
  await indexer.syncRound(round)
  api=await buildApp(runtime.ctx,{loggerInstance:logger})
  const url='/api/v1/rounds/'+info.address
  const amountWei=parseEther('0.0001').toString()
  const response=await api.inject({method:'POST',url:url+'/contribute/calldata',payload:{address:account,projectId:0,amountWei}})
  assert.equal(response.statusCode,200,response.body)
  const {to,data,value}=response.json().data.transaction
  assert.equal(value,amountWei)
  const contribution=await send({from:account,to,data,value:toHex(BigInt(value))})
  await sleep(450)
  await indexer.syncRound(round)
  const results=(await api.inject({method:'GET',url:url+'/results'})).json().data
  assert.equal(results.projects.length,2)
  assert.ok(results.integrity.ok,JSON.stringify(results.integrity))
  assert.equal(results.round.phase,'open')
  assert.equal(results.round.matchingPoolWei,parseEther('0.001').toString())
  assert.equal(results.round.totalContributionsWei,amountWei)
  const guides=results.projects.find(p=>p.onchainId===0)
  assert.equal(guides.contributionsWei,amountWei)
  assert.equal(guides.matchWei,parseEther('0.001').toString())
  assert.equal(guides.matchSource,'computed')
  assert.equal(guides.totalPayoutWei,parseEther('0.0011').toString())
  assert.equal(guides.contributors[0].amountWei,amountWei)
  assert.equal(results.projects.find(p=>p.onchainId===1).matchWei,'0')
  const history=(await api.inject({method:'GET',url:url+'/contributions'})).json().data
  assert.equal(history.length,1)
  assert.equal(history[0].txHash,contribution)
  assert.equal(history[0].contributor.toLowerCase(),account.toLowerCase())
  const apiUrl=await api.listen({host:'127.0.0.1',port:0})
  const {verifyGiving}=await import('../../frontend/verify-giving.mjs')
  await verifyGiving(apiUrl,info.address,account,contribution)
  console.log('Local rehearsal passed: pool, two projects, proof, contribution, indexed results.')
}finally{
  anvil.kill()
  await api?.close()
  runtime.close()
}
