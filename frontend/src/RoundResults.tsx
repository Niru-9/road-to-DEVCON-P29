import { useState } from 'react';
import { summaryEth } from './lib/format';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { formatEther } from 'viem';
import { story } from './lib/community';
import type { ResultsData } from './types';

function percentage(amount:bigint,pool:bigint){
  if(!pool) return 0;
  return Number((amount*1000n+pool/2n)/pool)/10;
}

export function RoundResults({results,explorer}:{results:ResultsData;explorer:string}){
  const {round,projects}=results;
  const final=round.finalized && projects.every(p=>p.matchSource==='onchain');
  const pool=round.matchingPoolWei;
  const total=projects.reduce((sum,p)=>sum+p.matchWei,0n);
  const same=projects.length===2 && projects[0].contributionsWei===projects[1].contributionsWei;
  const leader=projects[0]?.matchWei>projects[1]?.matchWei?projects[0]:projects[1];
  const comparison=same && projects[0].matchWei!==projects[1].matchWei;
  const [exact,setExact]=useState(false);
  const amount=exact?formatEther:summaryEth;
  const canExpand=[pool,round.totalContributionsWei,...projects.flatMap(p=>[p.contributionsWei,p.matchWei,p.totalPayoutWei])]
    .some(wei=>summaryEth(wei)!==formatEther(wei));
  const direct=amount(round.totalContributionsWei);
  return <div className="resultsBody">
    <p>{direct} test ETH from {round.uniqueContributors} {round.uniqueContributors===1?'wallet':'wallets'} · Ethereum Sepolia</p>
    <section className="splitPanel" aria-labelledby="poolTitle">
      <div className="appLine">
        <h2 id="poolTitle">Matching pool</h2>
        <strong>{amount(pool)} test ETH</strong>
      </div>
      <div className="shareTrack" aria-hidden="true">
        {projects.map(p=><span key={p.id} className={story(p).style} style={{width:(pool?Number(p.matchWei*1000000n/pool)/10000:0)+'%'}}/>)}
      </div>
      <ul className="splitLegend">
        {projects.map(p=><li className={story(p).style} key={p.id}>
          <a href={'#project-'+p.id}>{story(p).title}</a>
          <strong>{percentage(p.matchWei,pool)}%</strong>
        </li>)}
      </ul>
      <p>{!total?'No matching funds have been allocated.':
        comparison?'Both projects raised the same amount. '+story(leader).title+' has a larger share because its support was spread across more wallets.':
        projects.filter(p=>p.contributionsWei>0n).length===1?'Only one project has received gifts, so its share is currently 100%.':
        'The match depends on how many wallets give and how much each contributes.'}</p>
    </section>
    <section aria-labelledby="fundingTitle">
      <h2 id="fundingTitle">Project funding</h2>
      <p>All amounts in test ETH. {final?'The round is finalized.':'Matches and totals are estimates until the round is finalized.'}</p>
      {canExpand && <label className="precision"><input type="checkbox" checked={exact} onChange={e=>setExact(e.target.checked)}/>Show full precision</label>}
      <div className="resultList">
        {projects.map(p=><article key={p.id} className="resultRow">
          <div>
            <h3><a href={'#project-'+p.id}>{story(p).title} <ArrowUpRight size={16}/></a></h3>
            <span>{p.contributorCount} {p.contributorCount===1?'supporter':'supporters'}{p.withdrawn?' · Claimed':''}</span>
          </div>
          <dl>
            <div><dt>Direct gifts</dt><dd>{amount(p.contributionsWei)}</dd></div>
            <div><dt>{final?'Final match':'Est. match'}</dt><dd>{amount(p.matchWei)}</dd></div>
            <div><dt>{final?'Total':'Est. total'}</dt><dd>{amount(p.totalPayoutWei)}</dd></div>
          </dl>
        </article>)}
      </div>
    </section>
    <details className="matchNotes">
      <summary>How is the match calculated? <ChevronDown size={17}/></summary>
      <p>Chorus adds up each wallet’s gifts to a project, takes the square root of each wallet’s total, then squares the sum of those roots. Each project receives the same fraction of the pool as its fraction of all project scores.</p>
      <p>Giving twice from the same wallet counts as one supporter. A wallet can support more than one project. Percentages are rounded for display. The contract rounds down to whole wei.</p>
      {total>0n && pool>total && <p>{(pool-total).toString()} wei {pool-total===1n?'remains':'remain'} unallocated.</p>}
    </details>
    {explorer && <a className="textLink" href={explorer+'/address/'+round.address} target="_blank" rel="noreferrer">View round on Etherscan <ArrowUpRight size={15}/></a>}
  </div>;
}
