import {OpenProjects} from './OpenProjects';
import { WalletPanel, WalletActivity, TransactionNotice } from './WalletPanel';
import { useEffect, useRef, useState } from 'react';
import { Popover } from '@base-ui/react/popover';
import { ProjectCover } from './ProjectCover';
import { CircleHelp, ArrowLeft, ArrowRight, ArrowUpRight, AudioLines, Bookmark, BookOpen, Clapperboard } from 'lucide-react';
import { useWeb3Round } from './hooks/useWeb3Round';
import { archivedRound, readLocal, storageKey, story, type Listing } from './lib/community';
import { summaryEth } from './lib/format';
import { RoundResults } from './RoundResults';
import { FundingSummary } from './FundingSummary';
import { GiftForm } from './GiftForm';
import './styles/contributor.css';

const tabs=[['discover','Discover'],['saved','Saved'],['giving','My giving'],['results','Results']];
const date=(time:number)=>new Date(time).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});

export default function Contributor(){
  const round=useWeb3Round();
  const [page,setPage]=useState(location.hash.slice(1)||'discover');
  const [local,setLocal]=useState(readLocal);
  const [temporary,setTemporary]=useState(false);
  const [announcement,announce]=useState('');
  const loading=round.dataLoading && !round.round;
  const focusNextPage=useRef(false);
  const heading=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    const navigate=()=>{focusNextPage.current=true;setPage(location.hash.slice(1)||'discover');};
    window.addEventListener('hashchange',navigate);
    return ()=>window.removeEventListener('hashchange',navigate);
  },[]);
  useEffect(()=>{
    document.title='Chorus | '+(tabs.find(([key])=>key===page)?.[1]||'Project');
    if(!focusNextPage.current) return;
    if(document.querySelector('.openBoard h1')){
      focusNextPage.current=false;window.scrollTo(0,0);document.querySelector<HTMLElement>('.openBoard h1')?.focus();return;
    }
    if(loading)return;
    focusNextPage.current=false;
    window.scrollTo(0,0);
    heading.current?.focus({preventScroll:true});
  },[page,loading]);
  function store(next:typeof local){
    setLocal(next);
    try {localStorage.setItem(storageKey,JSON.stringify(next))}
    catch {setTemporary(true)}
  }
  const available=!!round.round && !!round.results?.integrity.ok && !round.dataError && !('syncFailed' in round.round && round.round.syncFailed);
  const list:Listing[]=available?round.projects:archivedRound?.projects??[];
  const end=available?round.round?.endTime:archivedRound?Number(archivedRound.constructor.endTime):null;
  const live=round.config.chainId===11155111 && available && round.round?.phase==='open' && round.results?.round.phase==='open'
    && (!end || Date.now()<=end*1000);
  const community=['create','community','mine','sponsored'].includes(page)||page.startsWith('entry-');
  const saved=page==='saved';
  const giving=page==='giving';
  const items=saved?list.filter(p=>local.saved.includes(p.id)):list;
  const selected=list.find(p=>page==='project-'+p.id);
  const selectedProject=available && selected && round.projects.find(p=>p.id===selected.id);
  const detail=selected && story(selected);
  const status=live?'Contributions open':round.round?.finalized?'Finalized':round.round?.phase==='scheduled'?'Upcoming round':
    end && end*1000<Date.now()?'Closed '+date(end*1000):'Contributions unavailable';

  const pool = available && round.round ? summaryEth(round.round.matchingPoolWei) : null;
  function funding(id:number){
    const p=available && round.projects.find(item=>item.id===id);
    if(!p) return null;
    if(!p.contributorCount && p.contributionsWei===0n) return <span className="raised">No contributions yet</span>;
    return <span className="raised"><strong>{summaryEth(p.contributionsWei)} test ETH</strong> from {p.contributorCount} {p.contributorCount===1?'supporter':'supporters'}<small>{p.matchSource==='onchain'?'Final match':'Estimated match'} · {summaryEth(p.matchWei)} test ETH</small></span>;
  }
  function saveButton(p:Listing){
    const has=local.saved.includes(p.id);
    return <button aria-label={(has?'Unsave ':'Save ')+story(p).title} aria-pressed={has} title={has?'Remove from saved':'Save project'} className="saveButton"
      onClick={()=>{
        store({...local,saved:has?local.saved.filter(id=>id!==p.id):[...local.saved,p.id]});
        announce(story(p).title+(has?' removed from saved projects.':' saved.'));
        if(saved && has) heading.current?.focus();
      }}>
      <Bookmark size={20} fill={has?'currentColor':'none'}/>
    </button>;
  }

  return <div className="community">
    <button className="skipContent" onClick={()=>document.getElementById('content')?.focus()}>Skip to content</button>
    <header><div className="appFrame appHeader">
      <a className="signature" aria-label="Chorus homepage" href="/"><AudioLines size={30} strokeWidth={2.8}/>Chorus</a>
      <nav aria-label="Contributor navigation">{tabs.map(([key,label])=>
        <a key={key} href={'#'+key} aria-current={page===key || ((community || selected) && key==='discover')?'page':undefined}>
          {label}{key==='saved' && local.saved.length>0 && ' ('+local.saved.length+')'}
        </a>)}</nav>
      <div className="walletGroup"><span>Ethereum Sepolia</span><WalletPanel round={round} available={available}/></div>
    </div></header>
    <main id="content" tabIndex={-1} className="appFrame">
      <span className="sr-only" role="status">{announcement}</span>
      {round.dataLoading && !loading && <span className="sr-only" role="status">Refreshing round…</span>}
      <TransactionNotice round={round}/>
      {page==="discover" && <OpenProjects round={round} page="discover"/>}
      {!community && page!=="discover" && <div className="boardLinks"><a href="#community">Community projects →</a><a href="#create">+ Create project</a></div>}
      {temporary && <p role="alert">Your browser has disabled storage. Changes will last until you reload.</p>}
      {community?<OpenProjects key={page} round={round} page={page}/>:loading?<section className="roundLoading" role="status">
        <h1>{page==='results'?'Round results':giving?'My giving':saved?'Saved projects':page.startsWith('project-')?'Project':'Language grants'}</h1>
        <p>Loading {giving?'contributions':page==='results'?'results':'project details'}…</p>
      </section>:!available && !archivedRound && !giving?<section className="roundLoading">
        <h1 ref={heading} tabIndex={-1}>Round unavailable</h1>
        <p role="alert">We couldn’t verify the latest funding details. Check your connection and try again.</p>
        <button className="textLink" disabled={round.dataLoading} onClick={()=>{focusNextPage.current=true;void round.refreshData()}}>{round.dataLoading?'Checking…':'Try again'}</button>
      </section>:page.startsWith('project-')&&!selected?<section className="roundLoading">
        <h1 ref={heading} tabIndex={-1}>Project unavailable</h1>
        <a className="textLink" href="#discover">Browse projects</a>
      </section>:page==='results'?<div className="resultsPage">
        <div className="roundInfo"><span className={live?'open':''}>{live?'Round open':status}</span>
          {live && end && <time dateTime={new Date(end*1000).toISOString()}>Closes {date(end*1000)}</time>}
        </div>
        <h1 ref={heading} tabIndex={-1}>Round results</h1>
        {available && round.results?<RoundResults results={round.results} explorer={round.config.explorerUrl}/>:
          <p role="status">{round.dataLoading?'Loading results…':'We couldn’t verify the round totals. Refresh the round to try again.'}</p>}
      </div>:giving?<div className="personal">
        <h1 ref={heading} tabIndex={-1}>My giving</h1>
        <a className="textLink" href="#sponsored">My community sponsorships →</a><WalletActivity round={round} available={available}/>
      </div>:selected && detail?<div>
        <a href="#discover" className="returnLink"><ArrowLeft size={16}/>All projects</a>
        <div className="detailLayout">
          <article>
            <div className="detailCover"><ProjectCover kind={detail.style}/>{saveButton(selected)}</div>
            <div className="appLine"><span className="category">{detail.kind}</span>{live && end && <span className="closing">Closes {date(end*1000)}</span>}</div>
            <h1 tabIndex={-1} ref={heading}>{detail.title}</h1>
            <p>{detail.detail}</p>
          </article>
          <aside className="contributePanel">
            <GiftForm key={selected.id+round.walletAddress+round.walletChainId+String(live)} project={selected} round={round} live={live} available={available} status={status}/>
            {selectedProject && <FundingSummary project={selectedProject}/>}
          </aside>
          <dl>
              {detail.audience && <><dt>For</dt><dd>{detail.audience}</dd></>}
              {detail.format && <><dt>Format</dt><dd>{detail.format}</dd></>}
              {detail.languages && <><dt>Languages</dt><dd>{detail.languages}</dd></>}
              <dt>Round</dt><dd>{status}{!available?' · Archive':''}</dd>
              {selectedProject && <><dt>Supporters</dt><dd>{selectedProject.contributorCount}</dd></>}
            </dl>
        </div>
      </div>:<>
        <div className="headingLine">
          <div>
            {list.length>0 && <div className="roundInfo">
              <span className={live?'open':''}>{live?'Round open':status}</span>
              {live && end && <time dateTime={new Date(end*1000).toISOString()}>Closes {date(end*1000)}</time>}
            </div>}
            <h1 ref={heading} tabIndex={-1}>{saved?'Saved projects':'Language grants'}</h1>
            <p>{saved?'Projects you’ve bookmarked in this browser.':'Help people learn Ethereum in the languages they speak.'}</p>
          </div>
          {pool!==null && <div className="pool">
            <Popover.Root>
              <Popover.Trigger className="poolLabel">Matching pool <CircleHelp size={16}/></Popover.Trigger>
              <Popover.Portal><Popover.Positioner sideOffset={10} collisionPadding={16} className="poolPosition">
                <Popover.Popup className="poolHelp">
                  <Popover.Title>How matching works</Popover.Title>
                  <Popover.Description>Projects share {pool} test ETH in sponsor funding. When more people support a project, it can earn a larger share, even if each person gives a small amount.</Popover.Description>
                  <a href="/#method">See the calculation <ArrowRight size={15}/></a>
                </Popover.Popup>
              </Popover.Positioner></Popover.Portal>
            </Popover.Root>
            <strong>{pool} <span>test ETH</span></strong>
            <a className="resultsLink" href="#results">See results <ArrowRight size={15}/></a>
          </div>}
        </div>
        <div className="shelf">
          {items.map(p=>{
            const info=story(p);
            const given=available && round.walletConnected ? round.projects.find(item=>item.id===p.id)?.contributors.find(c=>c.address.toLowerCase()===round.walletAddress.toLowerCase()) : null;
            return <article key={p.id} className={'listing '+info.style}>
              <div className="print"><a href={'#project-'+p.id} aria-label={info.title} tabIndex={-1}><ProjectCover kind={info.style}/></a>{saveButton(p)}</div>
              <div className="listingBody">
                <div className="category">{info.style==='video'?<Clapperboard size={16}/>:<BookOpen size={16}/>}{info.kind}</div>
                <h2><a href={'#project-'+p.id}>{info.title}</a></h2>
                <p>{info.brief}</p>
                {given && <small>You gave {summaryEth(BigInt(given.amountWei))} test ETH</small>}
                <div className="appLine cardEnd">
                  {funding(p.id) ?? <span>{info.languages}</span>}
                  <a href={'#project-'+p.id} aria-label={'View project '+info.title}>View project <ArrowRight size={16}/></a>
                </div>
              </div>
            </article>;
          })}
        </div>
        {!items.length && <section className="empty" role="status">
          {saved && list.length?<><h2>Save a project to revisit it here.</h2><a className="textLink" href="#discover">Browse projects</a></>:
           round.dataLoading?'Loading projects…':available?'No projects are registered yet.':<>Projects are unavailable. <button className="textLink" onClick={()=>void round.refreshData()}>Try again</button></>}
        </section>}

      </>}
    </main>
    {!community && <footer className="appFrame appLine"><a href="/#method">How matching works <ArrowUpRight size={15}/></a>
      <button disabled={round.dataLoading} onClick={()=>void round.refreshData()}>{round.dataLoading?'Checking…':'Refresh round'}</button><a href="/#questions">Help <ArrowUpRight size={15}/></a></footer>}
  </div>;
}
