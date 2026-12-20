import {readFileSync} from 'node:fs'
import {encodeDeployData,encodeFunctionData,getAddress,parseEther,toHex} from 'viem'
import {buildMerkleTree} from '../dist/services/merkle.js'

const read = path => readFileSync(new URL('../../'+path,import.meta.url),'utf8').trim()
const artifact = 'contracts/solc-out/contracts_src_QuadraticFundingRound_sol_QuadraticFundingRound'
export const abi = JSON.parse(read(artifact+'.abi'))
const bytecode = '0x'+read(artifact+'.bin')
const archive = JSON.parse(read('deployments/sepolia.json'))
export const projects = archive.projects.map(({name,payout})=>({name,payout:getAddress(payout)}))
export const pool = parseEther('0.001')

export function plan(account,start){
  const from = getAddress(account)
  const addresses = [...new Set([archive.operator,...projects.map(p=>p.payout),from].map(getAddressSafe))]
  const root = buildMerkleTree(addresses).root
  const end = start+604800
  const data = encodeDeployData({abi,bytecode,args:[from,root,BigInt(start),BigInt(end)]})
  return {addresses,root,end,tx:{from,data,value:toHex(pool)}}
}
function getAddressSafe(address){return getAddress(address)}

export async function inspect(client,hash,account){
  const receipt = await client.getTransactionReceipt({hash})
  const address = receipt.contractAddress
  if(!address || receipt.status!=='success' || getAddress(receipt.from)!==getAddress(account))
    throw Error('Check the deployment receipt and selected account.')
  const readField = functionName=>client.readContract({address,abi,functionName})
  const [tx,start,list,balance,root] = await Promise.all([
    client.getTransaction({hash}),readField('startTime'),readField('getProjects'),
    readField('matchingPool'),readField('eligibilityRoot')
  ])
  const expected = plan(account,Number(start))
  if(tx.input!==expected.tx.data || tx.value!==pool || balance!==pool || root!==expected.root)
    throw Error('The deployment does not match the approved contract, allowlist and pool.')
  if(list.length>2 || list.some((p,i)=>getAddress(p.payout)!==projects[i].payout || p.name!==projects[i].name || p.metadataURI!==''))
    throw Error('Unexpected project registration. Check the round before proceeding.')
  const next = projects[list.length]
  const registration = next && {from:getAddress(account),to:address,value:'0x0',
    data:encodeFunctionData({abi,functionName:'registerProject',args:[next.payout,next.name,'']})}
  return {address,startBlock:Number(receipt.blockNumber),addresses:expected.addresses,end:expected.end,count:list.length,tx:registration}
}
