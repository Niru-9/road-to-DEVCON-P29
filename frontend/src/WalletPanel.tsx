import { useState } from 'react';
import { FundingSummary } from './FundingSummary';
import { story } from './lib/community';
import { Dialog } from '@base-ui/react/dialog';
import { ArrowUpRight, Wallet, X } from 'lucide-react';
import { formatEther } from 'viem';
import type { Web3Round } from './hooks/useWeb3Round';
import { summaryEth, explorerAddressUrl, explorerTxUrl, shortAddress } from './lib/format';

type Props = { round: Web3Round; available: boolean };

export function Balance({round:r}:{round:Web3Round}) {
  return <div className="balanceLine" role="status">
    <span>Sepolia balance</span>
    <strong>{r.balance===undefined?'Checking…':r.balance===null?'Unavailable':summaryEth(r.balance)+' test ETH'}</strong>
  </div>;
}

export function WalletPanel({round:r,available}:Props){
  const proof=r.eligibility?.address.toLowerCase()===r.walletAddress.toLowerCase()?r.eligibility:null;
  const url=explorerAddressUrl(r.walletAddress,r.config.explorerUrl);
  return <Dialog.Root>
    <Dialog.Trigger className="walletButton"><Wallet size={17}/>{r.walletConnected?shortAddress(r.walletAddress):'Connect wallet'}</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop className="shade"/>
      <Dialog.Popup className="example walletInfo">
        <Dialog.Close aria-label="Close wallet"><X size={21}/></Dialog.Close>
        <Dialog.Title>{r.walletConnected?'My wallet':'Connect wallet'}</Dialog.Title>
        <Dialog.Description>Ethereum Sepolia · Test ETH only</Dialog.Description>
        {!r.walletConnected ? r.walletAvailable ? <>
          <p>Approve access to your address in your browser wallet. Connecting won’t send funds.</p>
          <button className="appAction" disabled={r.connecting} onClick={()=>void r.connectWallet()}>{r.connecting?'Waiting for wallet…':'Connect browser wallet'}</button>
        </> : <>
          <h3>No browser wallet detected</h3>
          <p>Open this address in a browser with an Ethereum wallet such as MetaMask. Enable test networks, select Sepolia and return here.</p>
          <button className="appAction" onClick={()=>location.reload()}>Check for wallet again</button>
        </> : <>
          <div className="walletAddress">{r.walletAddress}</div>
          {!r.correctNetwork ? <>
            <p>Switch to Sepolia to view your balance and contribute. Mainnet ETH is never used.</p>
            <button className="appAction" onClick={()=>void r.switchNetwork()}>Switch to Sepolia</button>
          </> : <>
            <Balance round={r}/><p>Community projects are open to every Sepolia wallet.</p>
            <p role="status">{r.dataLoading&&!available?'Checking round…':!available?'Round information is offline. Eligibility can’t be checked right now.':
              r.eligibilityLoading?'Checking eligibility…':proof?.rootMatchesOnchain?
              proof.eligible?'Your address is on the language grants eligibility list.':'This wallet can sponsor community projects. The original language grants round is invite-only.':
              'We couldn’t verify eligibility for this round.'}</p>
            <button className="textLink" disabled={r.dataLoading||r.eligibilityLoading} onClick={()=>{r.refreshBalance();void r.refreshData();void r.checkEligibility()}}>{r.dataLoading||r.eligibilityLoading?'Refreshing…':'Refresh wallet'}</button>
            {url && <a className="textLink" href={url} target="_blank" rel="noreferrer">View on Etherscan ↗</a>}
          </>}
          <button className="textLink disconnect" onClick={r.disconnectWallet}>Disconnect wallet</button>
        </>}
        {r.walletError && <p role="alert">Wallet request unsuccessful. Check the request in your wallet and try again.</p>}
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>;
}

export function TransactionNotice({round:r}:{round:Web3Round}){
  const tx=r.txStatus;
  if(!tx.hash) return null;
  const url=explorerTxUrl(tx.hash,r.config.explorerUrl);
  const indexed=r.contributions.some(g=>g.txHash.toLowerCase()===tx.hash?.toLowerCase());
  return <div role="status" className="txNote">
    {tx.status==='confirmed'&&tx.action?.startsWith('withdraw')?'Withdrawal confirmed.':tx.status==='confirmed'?(indexed?'Contribution confirmed and recorded in My giving.':'Confirmed on Sepolia. Waiting for the round totals to update.'):tx.status==='pending'?'Waiting for Sepolia confirmation…':
      tx.error==='Transaction reverted on-chain.'?'The transaction reverted.':'Confirmation unavailable. Check the transaction before retrying.'}
    {url && <a href={url} target="_blank" rel="noreferrer">View transaction <ArrowUpRight size={15}/></a>}
  </div>;
}

function ReceiptFee({round,hash}:{round:Web3Round;hash:string}){
  const [fee,setFee]=useState<bigint|null>();
  const [busy,setBusy]=useState(false);
  if(typeof fee==='bigint') return <small role="status" className="feePaid">Network fee paid separately · {formatEther(fee)} test ETH</small>;
  async function load(){
    setBusy(true);
    try{setFee(await round.readReceiptFee(hash))}catch{setFee(null)}
    finally{setBusy(false)}
  }
  return <button className="feeCheck" onClick={load} disabled={busy}>{busy?'Checking fee…':fee===null?'Fee unavailable · Retry':'Show network fee'}</button>;
}

export function WalletActivity({round:r,available}:Props){
  const gifts=r.contributions.filter(g=>g.contributor.toLowerCase()===r.walletAddress.toLowerCase());
  const supported=r.projects.flatMap(project=>{
    const support=project.contributors.find(c=>c.address.toLowerCase()===r.walletAddress.toLowerCase());
    return support?[{project,amount:BigInt(support.amountWei)}]:[];
  });
  const total=supported.reduce((sum,item)=>sum+item.amount,0n);
  const recent=r.receipts.filter(item=>item.account===r.walletAddress.toLowerCase() &&
    !gifts.some(g=>g.txHash.toLowerCase()===item.hash.toLowerCase()));
  const waiting=recent.length>0 || r.txStatus.status==='pending' || (r.txStatus.status==='confirmed' &&
    !gifts.some(g=>g.txHash.toLowerCase()===r.txStatus.hash?.toLowerCase()));
  return <section className="activity">
    <h2>Sepolia contributions</h2>
    {!r.walletConnected?<><p>Connect your wallet to see contributions made by your address in this round.</p><WalletPanel round={r} available={available}/></>:
     !r.correctNetwork?<button className="appAction" onClick={()=>void r.switchNetwork()}>Switch to Sepolia</button>:
     !available?<p>Round history is unavailable. Refresh recent activity to try again.</p>:
     <>
       <p>{shortAddress(r.walletAddress)}{supported.length>0 && <> · You gave <strong>{summaryEth(total)} test ETH</strong> this round</>}</p>
       {recent.map(item=>{
         const project=r.projects.find(p=>p.id===item.projectId);
         const url=explorerTxUrl(item.hash,r.config.explorerUrl);
         return <article className="giftGroup" key={item.hash}>
           <div className="giftHeading">
             <a href={'#project-'+item.projectId}>{project?story(project).title:'View project'}</a>
             <strong>{formatEther(item.amount)} test ETH</strong>
           </div>
           <div className="historyRow">
             <span>Confirmed on Sepolia · Updating totals</span>
             {url && <a href={url} target="_blank" rel="noreferrer">Receipt <ArrowUpRight size={14}/></a>}
           </div>
         </article>;
       })}
       {!supported.length && !waiting && <><p>You haven’t contributed to this round yet.</p><a className="textLink" href="#discover">Explore projects</a></>}
       {supported.map(({project,amount})=>
         <article key={project.id} className="giftGroup">
           <div className="giftHeading">
             <a href={'#project-'+project.id}>{story(project).title}</a>
             <strong>You gave {summaryEth(amount)} test ETH</strong>
           </div>
           <FundingSummary project={project}/>
           {gifts.filter(g=>g.projectId===project.id).map(g=>{
             const url=explorerTxUrl(g.txHash,r.config.explorerUrl);
             return <div className="historyRow" key={r.walletAddress+g.txHash+':'+g.logIndex}>
               <time dateTime={g.blockTimestampIso??undefined}>{g.blockTimestampIso?new Date(g.blockTimestampIso).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'}):'Contribution'}</time>
               <b>{formatEther(BigInt(g.amountWei))} test ETH</b>
               {url && <a href={url} target="_blank" rel="noreferrer">Receipt <ArrowUpRight size={14}/></a>}
               <ReceiptFee round={r} hash={g.txHash}/>
             </div>;
           })}
         </article>)}
     </>}
    {r.walletConnected && r.correctNetwork && <button className="textLink" disabled={r.dataLoading} onClick={()=>void r.refreshData()}>{r.dataLoading?'Refreshing…':'Refresh recent activity'}</button>}
  </section>;
}
