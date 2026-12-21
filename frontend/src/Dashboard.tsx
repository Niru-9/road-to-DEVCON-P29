import { summaryEth } from './lib/format';
import archive from '../../deployments/sepolia.json';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpRight, AudioLines, Plus, Minus } from 'lucide-react';
import { Accordion } from '@base-ui/react/accordion';
import { fetchRound, fetchResults } from './api/client';
import { CHAIN_ID, CONTRACT_ADDRESS } from './config/contracts';
import { Calculator } from './Calculator';
import type { Project, RoundSummary } from './types';

async function readRound() {
  const [summary, data] = await Promise.all([fetchRound(), fetchResults()]);
  if ([summary, data.round].some(r =>
    r.chainId !== CHAIN_ID || r.address.toLowerCase() !== CONTRACT_ADDRESS.toLowerCase()
  )) throw new Error('Unexpected round');
  return { summary, data };
}

function ProjectCopy({ project }: { project: Pick<Project, 'name'> }) {
  const name = project.name;
  if (/tamil.*kannada/i.test(name) && /wallet/i.test(name)) {
    return <>
      <h3>Wallet guides in Tamil and Kannada</h3>
      <p>Using an Ethereum wallet for the first time means learning new terms. This project would translate wallet documentation so Tamil and Kannada readers can follow the steps in their own language.</p>
    </>;
  }
  if (/marathi/i.test(name) && /solidity/i.test(name)) {
    return <>
      <h3>Solidity lessons in Marathi</h3>
      <p>Solidity is a language for writing programs that run on Ethereum. This proposed video series would let Marathi-speaking developers follow a lesson without translating the explanation as they code.</p>
    </>;
  }
  return <h3>{name}</h3>;
}

function roundMessage(round: RoundSummary, count: number) {
  const displayDate = (value: string) => new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
  if (round.phase === 'scheduled') {
    return round.startTimeIso ? 'Contributions open on ' + displayDate(round.startTimeIso) + '.' : 'Contributions haven’t opened yet.';
  }
  if (round.phase === 'open') {
    return round.endTimeIso ? 'Contributions close on ' + displayDate(round.endTimeIso) + '.' : 'Contributions are open.';
  }
  return (round.endTimeIso ? 'Contributions closed on ' + displayDate(round.endTimeIso) + '.' : 'Contributions have closed.')
    + (round.totalContributionsWei === 0n ? count===2 ? ' Neither project received a contribution.' : ' No contributions were recorded.' : '');
}

const questions = [
  ['Why fund translations and lessons?', 'A guide can be useful to a whole class even when few students can afford to pay for it. A sponsor can help cover the cost and let the people who would use the guide help decide where that money goes.'],
  ['What is quadratic funding?', 'It’s a way to divide a shared fund. Chorus combines each person’s gifts to a project, takes the square root of each total, adds the roots and squares the sum. Each project receives a share of the fund in proportion to its score.'],
  ['Can someone split a gift to earn a larger match?', 'Several gifts from the same wallet count as one total for that project. Only wallets on the round’s eligibility list can give. The people preparing that list are responsible for checking that each person is represented once.'],
  ['Why use Ethereum?', 'The funding rules run in a public program called a smart contract. Anyone can check the recorded gifts and how the program divides the fund. Chorus uses Sepolia, an Ethereum test network, so contributions use test ETH only.'],
  ['Who can contribute?', 'The round organizer approves wallet addresses. Connect your wallet to check whether yours is on the list. If it is missing, contact the organizer with your public address before the round closes. Never share your recovery phrase. A project’s payout wallet cannot fund that same project.'],
  ['What can other people see?', 'Your wallet address, project choice and contribution amount are public on Sepolia. My giving filters the public record for the connected address. Saved projects stay in this browser.'],
  ['Do I need a wallet?', 'You can browse projects, view results and try the example without a wallet. An eligible wallet is needed only to make a test contribution while a round is open.'],
];

function Questions() {
  return <section id="questions" className="chapter">
    <h2>Questions</h2>
    <Accordion.Root className="answers">
      {questions.map(([question, answer]) => <Accordion.Item key={question}>
        <Accordion.Header>
          <Accordion.Trigger>{question}<Plus aria-hidden size={19}/><Minus aria-hidden size={19}/></Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Panel><p>{answer}</p></Accordion.Panel>
      </Accordion.Item>)}
    </Accordion.Root>
  </section>;
}

export function Dashboard() {
  const [index, setIndex] = useState<Awaited<ReturnType<typeof readRound>>>();
  const [failed, setFailed] = useState(false);
  const [loading,setLoading]=useState(true);
  const pending = useRef(false);
  const refresh = useCallback(async () => {
    if (pending.current) return;
    pending.current = true;
    setLoading(true);
    setFailed(false);
    try { setIndex(await readRound()); }
    catch { setFailed(true); }
    finally { setLoading(false); pending.current = false; }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const showArchive = !index && CHAIN_ID === archive.chainId &&
    CONTRACT_ADDRESS.toLowerCase() === archive.address.toLowerCase() &&
    Date.now() > Number(archive.constructor.endTime) * 1000;
  const summary = index?.summary;
  const data = index?.data;
  const reliable = !summary?.syncFailed && data?.integrity.ok;
  return <div className="reader" id="top">
    <a className="skipContent" href="#content">Skip to content</a>
    <header><div className="measure masthead">
      <a className="signature" href="#top"><AudioLines aria-hidden size={32} strokeWidth={2.8}/>Chorus</a>
      <nav aria-label="Main">
        <a href="#projects">Projects</a>
        <a href="#method">How it works</a>
        <a href="#questions">FAQ</a>
      </nav>
      <a className="outlineAction" href="/app">Open App <ArrowUpRight size={16}/></a>
    </div></header>
    <main id="content" tabIndex={-1} className="measure">
      <section className="opening" aria-labelledby="purpose">
        <div>
          <h1 id="purpose">Fund learning in<br/><em>local languages.</em></h1>
          <p>Chorus helps communities fund Ethereum guides and lessons. When many people give a little, their project can earn a larger share of a sponsor’s fund.</p>
          <div className="introLinks"><a className="solid" href="#projects">Explore projects <ArrowDown size={17}/></a><Calculator/></div>
        </div>
        <figure className="comparison">
          <figcaption>How a sponsor’s gift is shared</figcaption>
          <p>In this example, two projects each raise 0.01 test ETH.</p>
          <div className="share">
            <span>One person gives 0.01 test ETH</span><strong>20%</strong>
            <div aria-hidden="true"><b/></div>
          </div>
          <div className="share broad">
            <span>Four people give 0.0025 test ETH each</span><strong>80%</strong>
            <div aria-hidden="true"><b/></div>
          </div>
          <p>Both keep the 0.01 test ETH they raised. The second project gets four times as much from the sponsor.</p>
        </figure>
      </section>

      <section id="projects" className="chapter">
        <div>
          <h2>Community projects</h2>
          {showArchive && <p>Contributions closed on {new Date(Number(archive.constructor.endTime)*1000).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}.</p>}
          {summary && reliable && <p>{roundMessage(summary, data.projects.length)}</p>}
          {(showArchive || !!data?.projects.length) && summary?.phase !== 'open' ? <a className="solid" href="/app">Open App <ArrowUpRight size={16}/></a> : null}
          {summary && reliable && summary.phase === 'open' &&
            <a className="solid" href="/app">Support a project <ArrowUpRight size={16}/></a>}
          {summary && reliable && <a className="resultsLink" href="/app#results">Round results <ArrowUpRight size={16}/></a>}
        </div>
        <div className="profiles">
          {showArchive && archive.projects.map(project=><article key={project.id}><ProjectCopy project={project}/></article>)}
          {failed && <p role="status">{showArchive ? 'Showing archived projects.' : 'We couldn’t load the projects.'} <button onClick={refresh}>Try again</button></p>}
          {!showArchive && loading && <p role="status">Loading projects…</p>}
          {data && !loading && !failed && !reliable && <p role="status">We can’t confirm the latest funding details. <button onClick={refresh}>Try again</button></p>}
          {data && !data.projects.length && <p>There are no registered projects to show yet.</p>}
          {data?.projects.map(project => <article key={project.id}>
            <ProjectCopy project={project}/>
            {reliable && project.contributorCount > 0 && <small>{project.contributorCount} {project.contributorCount===1?'supporter':'supporters'} · {summaryEth(project.contributionsWei)} test ETH raised</small>}
          </article>)}
        </div>
      </section>

      <section id="method" className="chapter">
        <div><h2>How it works</h2><p>What if the most useful guide is the one its readers can least afford to fund?</p></div>
        <ol className="steps">
          <li><h3>A sponsor sets money aside</h3><p>The sponsor provides a shared fund for the round. The community helps decide how to divide it.</p></li>
          <li><h3>People choose what to support</h3><p>During the round, eligible supporters give to the projects they want to see made. A project keeps its direct gifts.</p></li>
          <li><h3>Community support shapes the match</h3><p>Chorus uses quadratic funding to split the sponsor’s fund. For the same amount raised, support from more people earns a larger match. After the round is finalized, each team can claim its gifts and its match.</p></li>
        </ol>
      </section>
      <Questions/>
    </main>
    <footer className="measure"><span>Chorus · Ethereum Sepolia · Test ETH only</span><a href="#top">Back to top <ArrowUp size={15}/></a></footer>
  </div>;
}
