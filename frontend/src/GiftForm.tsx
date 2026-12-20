import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { formatEther } from 'viem';
import type { Web3Round } from './hooks/useWeb3Round';
import { parseAmountToWei, shortAddress, explorerAddressUrl } from './lib/format';
import { story, type Listing } from './lib/community';
import { Balance, WalletPanel } from './WalletPanel';

export function GiftForm({project,round:r,live,available,status}:{
  project:Listing; round:Web3Round; live:boolean; available:boolean; status:string;
}) {
  const [value,setValue]=useState('');
  const [review,setReview]=useState<{amount:bigint}|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [success,setSuccess]=useState(false);
  const eligible=r.eligibility?.address.toLowerCase()===r.walletAddress.toLowerCase()
    && r.eligibility?.eligible && r.eligibility.rootMatchesOnchain;
  const pending=r.txStatus.status==='submitting'||r.txStatus.status==='pending';
  const url=explorerAddressUrl(r.config.contractAddress,r.config.explorerUrl);
  async function prepare(){
    setError('');
    let amount:bigint;
    try{amount=parseAmountToWei(value)}
    catch(e){setError(e instanceof Error?e.message:'Enter a valid amount.');return}
    if(typeof r.balance==='bigint' && amount>=r.balance){
      setError('Leave enough test ETH for the network fee.');return;
    }
    setBusy(true);
    try{
      await r.quoteContribution(project.id,amount);
      setReview({amount});
    }catch{
      setError('Couldn’t estimate the transaction. Check your Sepolia balance, eligibility and round status.');
    }finally{setBusy(false)}
  }
  async function confirm(){
    if(!review || busy || pending || !eligible || !live) return;
    if(r.round?.endTime && Date.now()>r.round.endTime*1000){setError('The contribution window has closed.');return}
    setBusy(true);setError('');
    const result=await r.contributeToProject(project.id,review.amount);
    setBusy(false);
    if(result.success) setSuccess(true);
    else {
      setReview(null);
      setError(result.txHash?'Check the transaction above before trying again.':'Contribution was not submitted. Check your balance and wallet approval.');
    }
  }
  const recorded=r.contributions.some(g=>g.txHash.toLowerCase()===r.txStatus.hash?.toLowerCase());
  if(success) return <section className="givingBox" role="status"><h2>Contribution confirmed</h2>
    <p>{review && formatEther(review.amount)} test ETH for {story(project).title}. {recorded?'Your giving history is up to date.':'Your history may take a moment to update.'}</p>
    <a className="appAction" href="#giving">My giving <ArrowRight size={16}/></a>
  </section>;
  if(!live) return <section className="givingBox">
    <h2>{status}</h2>
    <p>{status.startsWith('Closed')?'This round no longer accepts Sepolia test ETH. You can still save the project or check past contributions.':
      !available?'We need current round information before accepting test ETH.':'Contributions are not open yet.'}</p>
    <a className="textLink" href="#giving">View my giving</a>
    {!available && <button className="textLink" disabled={r.dataLoading} onClick={()=>void r.refreshData()}>Refresh round</button>}
  </section>;
  if(!r.walletConnected || !r.correctNetwork || !eligible) return <section className="givingBox">
    <h2>Support this project</h2>
    <p>{!r.walletConnected?'Connect a wallet to check eligibility for this round.':
      !r.correctNetwork?'Switch to Sepolia to continue.':r.eligibilityLoading?'Checking eligibility…':
      !r.eligibility?.rootMatchesOnchain?'We couldn’t verify eligibility for this wallet.':'This wallet is not on the eligibility list.'}</p>
    {!r.walletConnected?<WalletPanel round={r} available={available}/>:
      <button className="appAction" disabled={r.eligibilityLoading} onClick={()=>r.correctNetwork?void r.checkEligibility():void r.switchNetwork()}>
        {r.correctNetwork?'Check again':'Switch to Sepolia'}</button>}
  </section>;
  return <section className="givingBox">
    <h2>{review?'Review contribution':'Contribute test ETH'}</h2>
    <Balance round={r}/>
    {review ? <>
      <h3>{story(project).title}</h3>
      <strong className="giftTotal">{formatEther(review.amount)} test ETH</strong>
      <p>From {shortAddress(r.walletAddress)} on Sepolia</p>
      {url && <a href={url} className="textLink" target="_blank" rel="noreferrer">Round contract {shortAddress(r.config.contractAddress)} ↗</a>}
      <p><strong>Network fee is extra.</strong> Your wallet sets the fee, which can exceed the gift. Check the fee and total in test ETH before approving.</p>
      <button className="appAction" disabled={busy||pending} onClick={confirm}>{busy||pending?r.txStatus.status==='pending'?'Waiting for confirmation…':'Checking transaction…':'Continue to wallet'}</button>
      <button className="textLink" disabled={busy||pending} onClick={()=>{setReview(null);setError('')}}>Edit amount</button>
    </> : <form onSubmit={e=>{e.preventDefault();if(!busy&&!pending)void prepare()}}>
      <label>Amount in Sepolia test ETH<input inputMode="decimal" disabled={busy||pending} value={value} onChange={e=>{setValue(e.target.value);setError('')}} /></label>
      <div className="presets">{['0.0001','0.001','0.005'].map(v=>
        <button key={v} type="button" disabled={busy||pending} aria-pressed={value===v} onClick={()=>{setValue(v);setError('')}}>{v}</button>)}</div>
      <button className="appAction" disabled={busy||pending}>{busy?'Checking contribution…':'Review contribution'} <ArrowRight size={16}/></button>
    </form>}
    {error && <p role="alert">{error}</p>}
  </section>
}
