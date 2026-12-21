import {CommunityCover} from './CommunityCover'
import {ProjectEditor} from './ProjectEditor'
import {useEffect,useState} from 'react'
import {parseAbiItem,parseEventLogs,encodeFunctionData,formatEther,parseEther,zeroAddress,type Address,type Hex} from 'viem'
import {CHAIN} from './config/contracts'
import {descriptions,installed,reader,registry,type Entry} from './lib/openProjects'
import type {Web3Round} from './hooks/useWeb3Round'
import {Balance} from './WalletPanel'

const draftKey='chorus:community:draft'
function readDraft(){
  try{return JSON.parse(sessionStorage.getItem(draftKey)||'{}') as {title?:string;description?:string;days?:number;amount?:string}}
  catch{return {}}
}
const bytes=(s:string)=>new TextEncoder().encode(s.trim()).length
const explorer='https://sepolia.etherscan.io/'
const eth=(n:bigint)=>formatEther(n)+' test ETH'

export function OpenProjects({round:r,page}:{round:Web3Round;page:string}){
  const account=(r.walletAddress||zeroAddress) as Address
  const id=/^entry-\d{1,76}$/.test(page)?BigInt(page.slice(6)):0n
  const embedded=page==='discover'
  const creating=page==='create'
  const filter=page==='sponsored'?1:page==='mine'?2:0
  const [cursor,move]=useState(0n)
  const [reload,refresh]=useState(0)
  const [data,setData]=useState<{items:Entry[];next:bigint;ready:boolean}>()
  const [failed,fail]=useState(false)
  const [busy,wait]=useState(false)
  const [notice,say]=useState('')
  const [hash,receipt]=useState<Hex>()
  const [draft]=useState(()=>creating?readDraft():{})
  const [title,name]=useState(draft.title??'')
  const [description,describe]=useState(draft.description??'')
  const [days,duration]=useState(draft.days??14)
  const [amount,enter]=useState(draft.amount??'')
  const [review,confirm]=useState(false)
  useEffect(()=>{
    if(!creating)return
    try{sessionStorage.setItem(draftKey,JSON.stringify({title,description,days,amount}))}catch{/* storage disabled */}
  },[creating,title,description,days,amount])
  const value=/^\d{1,18}(\.\d{1,18})?$/.test(amount)?parseEther(amount):0n
  useEffect(()=>{confirm(false);move(0n);setData(undefined);say('');receipt(undefined)},[account])
  useEffect(()=>{
    let current=true
    fail(false)
    if(!reload)setData(undefined)
    async function read(){
      const ready=await installed()
      let items:Entry[]=[],next=0n
      if(ready && id) items=[await reader.readContract({...registry,functionName:'detail',args:[id,account]}) as Entry]
      else if(ready && !creating) [items,next]=await reader.readContract({...registry,functionName:'browse',args:[account,filter,cursor]}) as [Entry[],bigint]
      if(!ready)throw Error('Directory unavailable')
      const latest=await descriptions(items)
      if(current)setData({ready,items:latest,next})
    }
    read().catch(()=>{if(current)fail(true)})
    return ()=>{current=false}
  },[id,account,filter,creating,cursor,reload])
  useEffect(()=>{
    if(creating)return
    function check(){if(document.visibilityState==='visible'&&!busy&&!review)refresh(x=>x+1)}
    window.addEventListener('focus',check)
    return ()=>window.removeEventListener('focus',check)
  },[creating,busy,review])
  const entry=data?.items[0]
  const p=entry?.project

  const valid=value>0n && (!creating || (bytes(title)>0 && bytes(title)<=96 && bytes(description)>0 && bytes(description)<=600))
  async function send(){
    const wallet=r.walletContext
    if(!wallet || account.toLowerCase()!==wallet.account.toLowerCase() || !r.correctNetwork || busy || !valid)return
    wait(true);say('Checking Sepolia…');receipt(undefined)
    let sent=false
    try{
      if(!await installed()){
        refresh(x=>x+1);say('The directory changed. Review again.');return
      }
      const tx={
        to:registry.address,value:creating?0n:value,
        data:encodeFunctionData({abi:registry.abi,functionName:creating?'publish':'sponsor',
          args:creating?[title.trim(),description.trim(),value,days]:[id]})
      }
      await reader.estimateGas({...tx,account})
      if(await wallet.walletClient.getChainId()!==11155111 ||
        (await wallet.walletClient.getAddresses())[0]?.toLowerCase()!==account.toLowerCase())throw Error()
      say('Check the transaction and gas fee in your wallet.')
      const txHash=await wallet.walletClient.sendTransaction({...tx,account,chain:CHAIN})
      sent=true;receipt(txHash);say('Waiting for confirmation…')
      const result=await reader.waitForTransactionReceipt({hash:txHash,timeout:120000})
      if(result.status!=='success'){say('Transaction reverted. No project or gift was recorded.');return}
      if(creating){
        const [event]=parseEventLogs({
          abi:[parseAbiItem('event Published(uint256 indexed id, address indexed creator)')],
          logs:result.logs.filter(log=>log.address.toLowerCase()===registry.address.toLowerCase())
        })
        if(!event || event.args.creator.toLowerCase()!==account.toLowerCase()){
          say('No publication event found. Check your receipt before trying again.')
          return
        }
        try{sessionStorage.removeItem(draftKey)}catch{/* storage disabled */}
        r.refreshBalance()
        if(location.hash==='#create')location.hash='entry-'+event.args.id
        return
      }
      say('Sponsorship confirmed. Thank you!')
      confirm(false);enter('');refresh(x=>x+1);r.refreshBalance()

    }catch{
      say(sent?'Confirmation delayed. Check the receipt before trying again.':'Transaction not completed. Check your wallet, Sepolia balance and project deadline.')
    }finally{wait(false)}
  }
  const access=!r.walletConnected?<button className="appAction" disabled={!r.walletAvailable||r.connecting} onClick={()=>void r.connectWallet()}>{r.walletAvailable?'Connect wallet':'Open in a wallet browser'}</button>:
    !r.correctNetwork?<button className="appAction" onClick={()=>void r.switchNetwork()}>Switch to Sepolia</button>:null
  function summary({project:q,given}:Entry){
    return <div className="openTotals">
      <strong>{eth(q.raised)}</strong> of {eth(q.goal)}
      <progress aria-label="Funding progress" max={100} value={Number(q.raised*10000n/q.goal)/100}/>
      {String(q.supporters)} {q.supporters===1n?'sponsor':'sponsors'} · {Number(q.closes)*1000<=Date.now()?'Closed':'Closes '+new Date(Number(q.closes)*1000).toLocaleDateString()}
      {given>0n && <p>You gave {eth(given)}</p>}
    </div>
  }
  return <section className={embedded?"openBoard discoverBoard":"openBoard"}>
    {embedded?<div className="headingLine"><h1>Community projects</h1><a className="appAction" href="#create">+ Create project</a></div>:<>
    <a className="returnLink" href={creating||id?'#community':'#discover'}>← {creating||id?'Community projects':'Language grants'}</a>
    <div className="headingLine"><h1 tabIndex={-1}>{creating?'Create a project':id?p?.title||'Project':'Community projects'}</h1>
      {!creating&&!id && <a className="appAction" href="#create">+ Create project</a>}</div></>}
    <p>Anyone on Sepolia can publish. Sponsorships go straight to the creator, outside the language grants matching pool.</p>
    {!creating&&!id && <div className="openFilters">{[['community','All projects'],['mine','My projects'],['sponsored','My sponsorships']].map(([key,label])=>
      <a key={key} href={'#'+key} aria-current={page===key?'page':undefined}>{label}</a>)}</div>}
    <div role="status">{notice} {hash && <a className="textLink" href={explorer+'tx/'+hash} target="_blank" rel="noreferrer">View receipt ↗</a>}
      {creating&&hash&&data?.ready&&<a href="#mine" className="textLink">My projects →</a>}</div>
    {r.walletError && <p role="alert">Check your wallet and try connecting again.</p>}
    {failed?<p role="alert">Couldn’t load this page from Sepolia. Check your connection or project link.</p>:!data?<p role="status">Checking Sepolia…</p>:
    creating||id? id&&!p?<p>Project unavailable.</p>:<div className="detailLayout">
      <article>
        <div className="detailCover"><CommunityCover title={creating?title:p!.title} description={creating?description:p!.description}/></div>
        {creating?<fieldset disabled={busy||review}>
          <label>Project name<input value={title} onChange={e=>name(e.target.value)}/></label>
          <small>{bytes(title)} / 96 bytes</small>
          <label>What will the funding pay for?<textarea rows={5} value={description} onChange={e=>describe(e.target.value)}/></label>
          <small>{bytes(description)} / 600 bytes</small>
          <label>Accept gifts for<select value={days} onChange={e=>duration(+e.target.value)}>{[1,7,14,30,60,90].map(d=><option key={d} value={d}>{d} {d===1?'day':'days'}</option>)}</select></label>
          <p>Published text and your wallet address are public and permanent. Leave out personal details.</p>
        </fieldset>:<><p>{p!.description}</p>{entry?.original&&<details><summary>Original listing</summary><strong>{entry.original.title}</strong><p>{entry.original.description}</p></details>}{summary(entry!)}
          {r.correctNetwork&&p!.creator.toLowerCase()===account.toLowerCase()&&<ProjectEditor project={p!} round={r} onSaved={()=>{say('Changes saved.');refresh(x=>x+1)}}/>}</>}
      </article>
      <aside className="contributePanel">
        <h2>{creating?'Funding goal':'Sponsor this project'}</h2>
        <p>{creating?'Payout wallet':'Creator and payout wallet'}</p>
        {(!creating||r.walletConnected)&&<a className="textLink" href={explorer+'address/'+(creating?account:p!.creator)} target="_blank" rel="noreferrer">{creating?account:p!.creator}</a>}
        {r.correctNetwork&&r.walletConnected&&<Balance round={r}/>}
          <p>{creating?'Publish with one wallet transaction. Review your draft, then choose Publish in wallet. Gifts go to you even if the target isn’t reached.':'Check the creator’s address. Gifts are immediate and irreversible, even if the goal isn’t reached.'}</p>
        {!creating&&Number(p!.closes)*1000<=Date.now()?<p>Funding has closed.</p>:!creating&&p!.creator.toLowerCase()===account.toLowerCase()?<p>Project #{String(p!.id)} is published. You created this project. Share the page URL with other sponsors.</p>:<>
          <label>{creating?'Target':'Gift'} in test ETH<input disabled={busy||review} inputMode="decimal" value={amount} onChange={e=>enter(e.target.value.trim())}/></label>
          {amount&&!value?<p role="alert">Enter a positive amount with up to 18 decimals.</p>:null}
          {access || (review?<>
            <p>{creating?'Publish with a goal of ':'Send '}{eth(value)}. Your wallet shows gas separately.</p>
            <button className="appAction" disabled={busy} onClick={send}>{creating?'Publish in wallet':'Confirm in wallet'}</button>
            <button className="textLink" disabled={busy} onClick={()=>confirm(false)}>Edit</button>
          </>:<button className="appAction" disabled={!valid||busy} onClick={()=>confirm(true)}>{creating?'Review project':'Review sponsorship'}</button>)}
        </>}
      </aside>
    </div>:filter&&!r.walletConnected?access:!data.items.length?<p>{filter?'No projects here yet.':'Be the first to publish a community project.'}</p>:<>
      <div className="shelf">{data.items.map(item=><article className="listing" key={String(item.project.id)}>
        <div className="print"><a href={'#entry-'+item.project.id} tabIndex={-1} aria-label={item.project.title}><CommunityCover {...item.project}/></a></div>
        <div className="listingBody"><h2><a href={'#entry-'+item.project.id}>{item.project.title}</a></h2>
          <p>{item.project.description}</p>{summary(item)}
          <a className="textLink" href={'#entry-'+item.project.id}>View project →</a>
        </div></article>)}</div>
      {cursor>0n&&<button className="textLink" onClick={()=>move(0n)}>Newest</button>}
      {data.next>0n&&<button className="textLink" onClick={()=>move(data.next)}>Older projects →</button>}
    </>}
    <button className="textLink" disabled={busy} onClick={()=>refresh(x=>x+1)}>Refresh projects</button>
  </section>
}
