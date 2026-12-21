import solc from 'solc'
import {readFileSync, writeFileSync} from 'node:fs'
const name='CommunityProjects.sol'
const content=readFileSync('contracts/src/'+name,'utf8').replace(/^\uFEFF/,'')
const result=JSON.parse(solc.compile(JSON.stringify({
  language:'Solidity',sources:{[name]:{content},'ProjectUpdates.sol':{content:readFileSync('contracts/src/ProjectUpdates.sol','utf8').replace(/^\uFEFF/,'')}},settings:{
    optimizer:{enabled:true,runs:200},metadata:{appendCBOR:false},
    outputSelection:{'*':{'*':['abi','evm.bytecode.object','evm.deployedBytecode.object']}}
  }
})))
if(!result.contracts) throw Error(JSON.stringify(result.errors))
for(const [contract,out] of [['CommunityProjects','communityContract'],['ProjectUpdates','projectUpdates']]){
const {abi,evm}=result.contracts[contract+'.sol'][contract]
writeFileSync('frontend/src/lib/'+out+'.json',JSON.stringify({
  abi, bytecode:'0x'+evm.bytecode.object, runtime:'0x'+evm.deployedBytecode.object
},null,2)+'\n')
}
