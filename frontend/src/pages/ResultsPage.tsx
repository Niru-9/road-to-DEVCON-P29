import React, { useState } from 'react';
import {
  CheckCircle2,
  ShieldCheck,
  Download,
  Layers,
  Code2,
  ListOrdered,
  AlertCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { shortAddress } from '../lib/format';
import type { ContributionRecord, ResultsData, RoundSummary, VerifyData } from '../types';

interface ResultsPageProps {
  projects: ResultsData['projects'];
  summary: RoundSummary | null;
  results: ResultsData | null;
  verify: VerifyData | null;
  contributions: ContributionRecord[];
  apiUrl: string;
  contractAddress: string;
  dataLoading: boolean;
  onRefresh: () => Promise<void>;
}

type Tab = 'ledger' | 'contributions' | 'integrity';

export const ResultsPage: React.FC<ResultsPageProps> = ({
  projects,
  summary,
  results,
  verify,
  contributions,
  apiUrl,
  contractAddress,
  dataLoading,
  onRefresh,
}) => {
  const [tab, setTab] = useState<Tab>('ledger');
  const finalized = Boolean(results?.round.finalized ?? summary?.finalized);
  const csvUrl = `${apiUrl}/api/v1/rounds/${contractAddress}/results.csv`;
  const integrity = verify?.integrity ?? results?.integrity;

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'ledger', label: 'Project allocation ledger', icon: <Layers className="w-4 h-4" /> },
    { id: 'contributions', label: 'Indexed contributions', icon: <ListOrdered className="w-4 h-4" /> },
    { id: 'integrity', label: 'On-chain invariants', icon: <Code2 className="w-4 h-4" /> },
  ];

  return (
    <div className="py-12 px-6 sm:px-10 max-w-7xl mx-auto space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-3">
          <div className="inline-flex items-center space-x-2 text-xs font-semibold text-pear bg-obsidian-card px-3.5 py-1 rounded-full border border-obsidian-border">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Verifiable Results</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif text-canvas tracking-tight">AUDIT & RESULTS</h1>
          <p className="text-mist/75 text-sm sm:text-base max-w-2xl">
            All figures come from indexed events and are cross-checked against the deployed contract. Exact wei values are shown alongside display amounts.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => void onRefresh()}
            className="flex items-center space-x-2 bg-obsidian-card border border-obsidian-border text-canvas px-4 py-3 rounded-xl text-xs font-bold"
          >
            {dataLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4 text-pear" />}
            <span>Refresh</span>
          </button>
          <a
            href={csvUrl}
            download
            className="flex items-center space-x-2 bg-obsidian-card hover:bg-obsidian-surface border border-obsidian-border text-canvas px-5 py-3 rounded-xl text-xs font-bold"
          >
            <Download className="w-4 h-4 text-pear" />
            <span>Export CSV</span>
          </a>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
        <div className="p-4 rounded-xl bg-obsidian-card border border-obsidian-border space-y-1">
          <span className="text-mist/60 block text-[10px]">MATCHING POOL</span>
          <span className="text-canvas font-bold">{summary?.matchingPoolWei?.toString() ?? '0'} wei</span>
          <span className="text-mist/60 block">{summary?.matchingPoolEth ?? '0'} ETH</span>
        </div>
        <div className="p-4 rounded-xl bg-obsidian-card border border-obsidian-border space-y-1">
          <span className="text-mist/60 block text-[10px]">TOTAL CONTRIBUTIONS</span>
          <span className="text-canvas font-bold">{summary?.totalContributionsWei?.toString() ?? '0'} wei</span>
          <span className="text-mist/60 block">{summary?.totalContributionsEth ?? '0'} ETH</span>
        </div>
        <div className="p-4 rounded-xl bg-obsidian-card border border-obsidian-border space-y-1">
          <span className="text-mist/60 block text-[10px]">MATCH ALLOCATED</span>
          <span className="text-pear font-bold">{summary?.totalMatchAllocatedWei?.toString() ?? '0'} wei</span>
          <span className="text-mist/60 block">{summary?.totalMatchAllocatedEth ?? '0'} ETH</span>
        </div>
        <div className="p-4 rounded-xl bg-obsidian-card border border-obsidian-border space-y-1">
          <span className="text-mist/60 block text-[10px]">UNALLOCATED DUST</span>
          <span className="text-canvas font-bold">{summary?.unallocatedPoolWei?.toString() ?? '0'} wei</span>
          <span className="text-mist/60 block">{summary?.unallocatedPoolEth ?? '0'} ETH</span>
        </div>
      </div>

      <div className="flex border-b border-obsidian-border gap-2 sm:gap-4 text-xs sm:text-sm font-semibold overflow-x-auto">
        {tabs.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`pb-3 px-2 border-b-2 transition-all flex items-center space-x-2 whitespace-nowrap ${
              tab === item.id ? 'border-pear text-pear' : 'border-transparent text-mist/60 hover:text-canvas'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {tab === 'ledger' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-obsidian-surface/60 border border-obsidian-border text-xs text-mist/80">
            {finalized
              ? 'The round is finalized: matches below are immutable on-chain allocations.'
              : 'The round is not finalized: matches below are estimates computed from indexed contributions and are not claimable yet.'}
          </div>
          <div className="overflow-x-auto rounded-2xl border border-obsidian-border bg-obsidian-card">
            <table className="w-full text-left text-xs">
              <thead className="bg-obsidian-surface/80 border-b border-obsidian-border text-[11px] uppercase tracking-wider text-mist/60 font-mono">
                <tr>
                  <th className="py-4 px-4">Project</th>
                  <th className="py-4 px-3">Contributors</th>
                  <th className="py-4 px-3">Contributions</th>
                  <th className="py-4 px-3">Score</th>
                  <th className="py-4 px-3 text-pear">Match</th>
                  <th className="py-4 px-3">Source</th>
                  <th className="py-4 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian-border">
                {projects.map((project) => (
                  <tr key={project.id} className="hover:bg-obsidian-surface/40">
                    <td className="py-4 px-4">
                      <div className="font-bold text-canvas">{project.name}</div>
                      <div className="text-[11px] font-mono text-mist/50 mt-0.5">
                        #{project.id} · {shortAddress(project.payout)}
                      </div>
                    </td>
                    <td className="py-4 px-3 font-mono">{project.contributorCount}</td>
                    <td className="py-4 px-3 font-mono text-canvas">
                      {project.contributionsEth} ETH
                      <div className="text-[10px] text-mist/50">{project.contributionsWei.toString()} wei</div>
                    </td>
                    <td className="py-4 px-3 font-mono text-mist/80 text-[11px]">{project.scoreWei.toString()}</td>
                    <td className="py-4 px-3 font-mono font-bold text-pear">
                      {project.matchEth} ETH
                      <div className="text-[10px] text-mist/50">{project.matchWei.toString()} wei</div>
                    </td>
                    <td className="py-4 px-3 font-mono text-[11px] text-mist/70">{project.matchSource}</td>
                    <td className="py-4 px-4 text-center">
                      <span className={`text-[11px] px-2.5 py-1 rounded-full font-semibold ${
                        project.withdrawn
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : finalized
                            ? 'bg-pear/20 text-pear'
                            : 'bg-cornflower/15 text-cornflower'
                      }`}>
                        {project.withdrawn ? 'Withdrawn' : finalized ? 'Ready to claim' : 'Preview'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'contributions' && (
        <div className="overflow-x-auto rounded-2xl border border-obsidian-border bg-obsidian-card">
          <table className="w-full text-left text-xs">
            <thead className="bg-obsidian-surface/80 border-b border-obsidian-border text-[11px] uppercase tracking-wider text-mist/60 font-mono">
              <tr>
                <th className="py-4 px-4">Project</th>
                <th className="py-4 px-3">Contributor</th>
                <th className="py-4 px-3">Amount</th>
                <th className="py-4 px-3">Block</th>
                <th className="py-4 px-4">Transaction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian-border font-mono">
              {contributions.map((row) => (
                <tr key={`${row.txHash}-${row.logIndex}`} className="hover:bg-obsidian-surface/40">
                  <td className="py-3 px-4 text-canvas">#{row.projectId}</td>
                  <td className="py-3 px-3 text-mist/80">{shortAddress(row.contributor)}</td>
                  <td className="py-3 px-3 text-canvas">{row.amountWei} wei <span className="text-mist/50">({row.amountEth} ETH)</span></td>
                  <td className="py-3 px-3 text-mist/70">{row.blockNumber}</td>
                  <td className="py-3 px-4 text-cornflower">{shortAddress(row.txHash)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {contributions.length === 0 && (
            <div className="p-5 text-xs text-mist/70">No contributions indexed yet.</div>
          )}
        </div>
      )}

      {tab === 'integrity' && (
        <div className="space-y-6">
          <div className={`p-5 rounded-2xl border text-sm flex items-center gap-3 ${
            integrity?.ok
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
          }`}>
            {integrity?.ok ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span>
              Integrity {integrity?.ok ? 'passed' : 'not confirmed'} · checked {integrity?.checkedAt || 'unknown'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(integrity?.checks ?? {}).map(([name, value]) => (
              <div key={name} className="p-4 rounded-xl bg-obsidian-card border border-obsidian-border flex items-center justify-between text-xs gap-3">
                <span className="font-mono text-mist/80 break-all">{name}</span>
                <span className={value === true ? 'text-emerald-400 font-bold shrink-0' : value === false ? 'text-rose-400 font-bold shrink-0' : 'text-mist/60 shrink-0'}>
                  {value === true ? 'PASS' : value === false ? 'FAIL' : 'N/A'}
                </span>
              </div>
            ))}
          </div>
          {integrity?.warnings.map((warning, idx) => (
            <p key={idx} className="text-xs text-amber-300">{warning}</p>
          ))}
          <div className="p-5 rounded-2xl bg-obsidian-card border border-obsidian-border space-y-2 text-xs font-mono text-mist/80">
            <div><span className="text-mist/50">score: </span>{verify?.formula.score || results?.formula.score}</div>
            <div><span className="text-mist/50">match: </span>{verify?.formula.match || results?.formula.match}</div>
            <div><span className="text-mist/50">total score: </span>{verify?.totalScoreWei ?? '0'} wei</div>
            <div><span className="text-mist/50">allocated: </span>{verify?.totalMatchAllocatedWei ?? '0'} wei</div>
            <div><span className="text-mist/50">pool: </span>{verify?.matchingPoolWei ?? '0'} wei</div>
          </div>
        </div>
      )}
    </div>
  );
};
