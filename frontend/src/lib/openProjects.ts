import {concatHex, getCreate2Address, keccak256, stringToHex, type Address, type Hex} from 'viem'
import artifact from './communityContract.json'
import {createPublic} from './wallet'

export const proxy='0x4e59b44847b379578588920ca78fbf26c0b4956c'
export const proxyCode='0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe03601600081602082378035828234f58015156039578182fd5b8082525050506014600cf3'
const salt=keccak256(stringToHex('Chorus community projects v1'))
const bytecode=artifact.bytecode as Hex

export const registry={abi:artifact.abi,address:getCreate2Address({from:proxy,salt,bytecode})}
export const reader=createPublic()
export type Entry={original?:{title:string;description:string};given:bigint;project:{id:bigint;creator:Address;title:string;description:string;closes:bigint;goal:bigint;raised:bigint;supporters:bigint}}

export async function installed(){
  if(await reader.getChainId()!==11155111) throw Error('Expected Sepolia')
  const code=await reader.getCode({address:registry.address})
  if(code===artifact.runtime) return true
  if(code || await reader.getCode({address:proxy})!==proxyCode) throw Error('Unrecognized deployment')
  return false
}
import updates from './projectUpdates.json'
const editCode=updates.bytecode as Hex
export const editDeployment=concatHex([salt,editCode])
export const editor={abi:updates.abi,address:getCreate2Address({from:proxy,salt,bytecode:editCode})}
export async function editingReady(){
  const code=await reader.getCode({address:editor.address})
  if(code && code!==updates.runtime)throw Error('Unexpected editor')
  return !!code
}

export async function descriptions(items:Entry[]){
  if(!items.length || !(await editingReady()))return items
  const texts=await reader.readContract({...editor,functionName:'read',args:[items.map(i=>i.project.id)]}) as {title:string;description:string}[]
  return items.map((item,i)=>texts[i].title?{...item,project:{...item.project,...texts[i]},original:item.project}:item)
}
