import {useState} from 'react'
import {encodeFunctionData,type Hex} from 'viem'
import {CHAIN} from './config/contracts'
import type {Web3Round} from './hooks/useWeb3Round'
import {editor,editingReady,editDeployment,proxy,proxyCode,reader,type Entry} from './lib/openProjects'

export function ProjectEditor({project,round,onSaved}:{project:Entry['project'];round:Web3Round;onSaved:()=>void}){
  const [mode,setMode]=useState<'closed'|'setup'|'edit'>('closed')
  const [title,name]=useState(project.title)
  const [description,describe]=useState(project.description)
  const [busy,wait]=useState(false)
  const [message,say]=useState('')
  const [hash,receipt]=useState<Hex>()
  const size=(s:string)=>new TextEncoder().encode(s.trim()).length
  const valid=size(title)>0&&size(title)<=96&&size(description)>0&&size(description)<=600&&
    (title.trim()!==project.title||description.trim()!==project.description)
  async function save(){
    const wallet=round.walletContext
    if(!wallet||!round.correctNetwork||wallet.account.toLowerCase()!==project.creator.toLowerCase()||busy)return
    wait(true);say('Checking Sepolia…');receipt(undefined)
    let sent=false
    try{
      const ready=await editingReady()
      if(mode==='closed'||ready!==(mode==='edit')){
        setMode(ready?'edit':'setup');say('');return
      }
      if(!ready&&await reader.getCode({address:proxy})!==proxyCode)throw Error()
      const tx={account:wallet.account,chain:CHAIN,to:ready?editor.address:proxy as Hex,
        data:ready?encodeFunctionData({abi:editor.abi,functionName:'update',args:[project.id,title.trim(),description.trim()]}):editDeployment}
      await reader.estimateGas(tx)
      if(await wallet.walletClient.getChainId()!==11155111||
        (await wallet.walletClient.getAddresses())[0]?.toLowerCase()!==project.creator.toLowerCase())throw Error()
      say('Review the gas fee in your wallet.')
      const txHash=await wallet.walletClient.sendTransaction(tx)
      sent=true;receipt(txHash);say('Waiting for confirmation…')
      const result=await reader.waitForTransactionReceipt({hash:txHash,timeout:120000})
      if(result.status!=='success'){say('Transaction reverted. Your project is unchanged.');return}
      round.refreshBalance()
      if(ready){onSaved();return}
      setMode('edit');say('Editing enabled. Save changes when ready.')
    }catch{say(sent?'Check the receipt before retrying.':'Could not complete the request. Check your wallet and network.')}
    finally{wait(false)}
  }
  return <div>
    {mode==='setup'&&<p>First edit on Chorus? Enable editing once for all creators. This transaction costs gas and leaves your project unchanged. Saving your text is a separate transaction.</p>}
    {mode==='edit'&&<fieldset disabled={busy}>
      <label>Project name<input value={title} onChange={e=>name(e.target.value)}/></label>
      <small>{size(title)} / 96 bytes</small>
      <label>Description<textarea rows={5} value={description} onChange={e=>describe(e.target.value)}/></label>
      <small>{size(description)} / 600 bytes</small>
      <p>Earlier text stays public. Funding terms and payout wallet stay the same.</p>
    </fieldset>}
    <button className="appAction" disabled={busy||mode==='edit'&&!valid} onClick={save}>{mode==='closed'?'Edit project':mode==='setup'?'Enable editing in wallet':'Save changes in wallet'}</button>
    {mode!=='closed'&&<button disabled={busy} className="textLink" onClick={()=>{setMode('closed');say('');receipt(undefined);name(project.title);describe(project.description)}}>Cancel</button>}
    <p role="status">{message}</p>
    {hash&&<a className="textLink" href={'https://sepolia.etherscan.io/tx/'+hash} target="_blank" rel="noreferrer">View receipt ↗</a>}
  </div>
}
