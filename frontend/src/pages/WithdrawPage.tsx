import React, { useState } from 'react';
import { Wallet, ShieldCheck, CheckCircle2, AlertCircle, ArrowRight, Loader2, Copy } from 'lucide-react';
import { weiToEthString, shortAddress } from '../lib/format';
import type { TxStatus } from '../hooks/useWeb3Round';
import type { Project, ResultsData, RoundSummary } from '../types';

interface WithdrawPageProps {
  projects: Project[];
  summary: RoundSummary | null;
  results: ResultsData | null;
  walletConnected: boolean;
  walletAddress: string;
  correctNetwork: boolean;
  networkName: string;
  chainId: number;
  txStatus: TxStatus;
  onConnectWallet: () => void;
  onSwitchNetwork: () => void;
  onWithdraw: (projectId: number) => Promise<{ success: boolean; txHash?: string; error?: string }>;
}

export const WithdrawPage: React.FC<WithdrawPageProps> = ({
  projects,
  summary,
  results,
  walletConnected,
  walletAddress,
  correctNetwork,
  networkName,
  chainId,
  txStatus,
  onConnectWallet,
  onSwitchNetwork,
  onWithdraw,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [calldataCopied, setCalldataCopied] = useState(false);
  const [localError, setLocalError] = useState('');

  const activeProject = projects.find((p) => p.id === selectedProjectId) ?? projects[0];
  const finalized = Boolean(results?.round.finalized ?? summary?.finalized);
  const isCallerPayout = Boolean(activeProject && walletAddress && walletAddress.toLowerCase() === activeProject.payout.toLowerCase());
  const isEligibleToWithdraw = Boolean(activeProject && finalized && isCallerPayout && !activeProject.withdrawn && walletConnected && correctNetwork);

  const payoutWei = activeProject ? activeProject.contributionsWei + activeProject.matchWei : 0n;
  const actionName = activeProject ? `withdraw project ${activeProject.id}` : '';
  const isOurTx = txStatus.action === actionName;
  const submitting = isOurTx && (txStatus.status === 'submitting' || txStatus.status === 'pending');
  const confirmed = isOurTx && txStatus.status === 'confirmed';
  const failed = isOurTx && txStatus.status === 'failed';

  let blockReason = '';
  if (!activeProject) blockReason = 'No registered project is indexed for this round.';
  else if (!walletConnected) blockReason = 'Connect the registered payout wallet.';
  else if (!correctNetwork) blockReason = `Switch to ${networkName} (${chainId}) before withdrawing.`;
  else if (!finalized) blockReason = 'Withdrawals unlock after the round is finalized on-chain.';
  else if (activeProject.withdrawn) blockReason = 'This project has already withdrawn. A duplicate withdrawal will revert on-chain.';
  else if (!isCallerPayout) blockReason = `Only the registered payout address (${shortAddress(activeProject.payout)}) can withdraw.`;

  const handleWithdraw = async () => {
    setLocalError('');
    if (!activeProject) return;
    const result = await onWithdraw(activeProject.id);
    if (!result.success) setLocalError(result.error ?? 'Withdrawal failed.');
  };

  const copyCalldata = async () => {
    if (!activeProject) return;
    const text = `// withdraw(${activeProject.id})\n// Target: ${summary?.address ?? ''}\n// Chain: ${chainId}\n// Payout: ${activeProject.payout}`;
    await navigator.clipboard.writeText(text);
    setCalldataCopied(true);
    setTimeout(() => setCalldataCopied(false), 2000);
  };

  return (
    <div className="py-12 px-6 sm:px-10 max-w-7xl mx-auto space-y-10">
      <div className="space-y-3">
        <div className="inline-flex items-center space-x-2 text-xs font-semibold text-pear bg-obsidian-card px-3.5 py-1 rounded-full border border-obsidian-border">
          <Wallet className="w-3.5 h-3.5" />
          <span>Project Payout Portal</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-serif text-canvas tracking-tight">PROJECT WITHDRAWAL</h1>
        <p className="text-mist/75 text-sm sm:text-base max-w-2xl leading-relaxed">
          Withdrawal is enabled only for the registered payout address of a finalized project that has not yet claimed. Duplicate claims are rejected by the contract.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-obsidian-card p-6 sm:p-8 rounded-3xl border border-obsidian-border space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-mist uppercase tracking-wider">Select Your Registered Project</label>
            <select
              value={activeProject?.id ?? ''}
              onChange={(e) => { setSelectedProjectId(Number(e.target.value)); setLocalError(''); }}
              className="w-full bg-obsidian-surface border border-obsidian-border rounded-xl px-4 py-3 text-sm text-canvas"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>Project #{p.id} — {p.name}</option>
              ))}
            </select>
          </div>

          {activeProject && (
            <div className="p-5 rounded-2xl bg-obsidian-surface border border-obsidian-border space-y-4">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <span className="text-xs uppercase text-pear font-semibold">{activeProject.category}</span>
                  <h3 className="text-lg font-bold text-canvas mt-0.5">{activeProject.name}</h3>
                </div>
                <span className={`text-[11px] px-2.5 py-1 rounded-full font-semibold ${
                  activeProject.withdrawn ? 'bg-emerald-500/20 text-emerald-400' : 'bg-cornflower/20 text-cornflower'
                }`}>
                  {activeProject.withdrawn ? 'Already withdrawn' : 'Unclaimed'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-white/5 font-mono">
                <div className="p-3 rounded-xl bg-black/40 space-y-1">
                  <span className="text-mist/60 text-[10px] block">Contributions</span>
                  <span className="text-canvas font-bold text-sm">{activeProject.contributionsEth} ETH</span>
                  <span className="text-mist/50 text-[10px] block">{activeProject.contributionsWei.toString()} wei</span>
                </div>
                <div className="p-3 rounded-xl bg-black/40 space-y-1">
                  <span className="text-mist/60 text-[10px] block">
                    {finalized ? 'Finalized match' : 'Estimated match'}
                  </span>
                  <span className="text-pear font-bold text-sm">{activeProject.matchEth} ETH</span>
                  <span className="text-mist/50 text-[10px] block">{activeProject.matchWei.toString()} wei</span>
                </div>
                <div className="p-3 rounded-xl bg-black/40 space-y-1">
                  <span className="text-mist/60 text-[10px] block">Total claimable</span>
                  <span className="text-emerald-400 font-bold text-sm">{weiToEthString(payoutWei)} ETH</span>
                  <span className="text-mist/50 text-[10px] block">{payoutWei.toString()} wei</span>
                </div>
              </div>

              <div className="text-xs font-mono text-mist/60 pt-1">
                Registered payout: <span className="text-canvas">{activeProject.payout}</span>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="text-xs font-semibold text-mist uppercase tracking-wider">Payout Wallet Check</div>
            {isCallerPayout ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>Connected wallet matches the registered payout address.</span>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>Connected wallet is not the registered payout address for this project.</span>
              </div>
            )}
          </div>

          {blockReason && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
              {blockReason}
            </div>
          )}
          {(failed || localError) && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs space-y-1">
              <div className="flex items-center gap-2 font-semibold"><AlertCircle className="w-4 h-4" /> Withdrawal not confirmed</div>
              <div>{txStatus.error || localError}</div>
            </div>
          )}
          {confirmed && (
            <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs space-y-1">
              <div className="flex items-center gap-2 font-bold"><CheckCircle2 className="w-4 h-4" /> Withdrawal confirmed on-chain</div>
              <div className="font-mono text-[10px] break-all">{txStatus.hash}</div>
            </div>
          )}

          <div className="pt-2 space-y-3">
            <button
              onClick={handleWithdraw}
              disabled={!isEligibleToWithdraw || submitting}
              className="w-full py-4 rounded-2xl bg-pear hover:bg-pear-hover disabled:opacity-40 text-obsidian-deep font-bold text-xs tracking-wider uppercase flex items-center justify-center space-x-2"
            >
              {submitting ? (
                <><Loader2 className="w-4 h-4 animate-spin" /><span>Waiting for receipt…</span></>
              ) : (
                <><span>Claim {weiToEthString(payoutWei)} ETH</span><ArrowRight className="w-4 h-4" /></>
              )}
            </button>
            {!walletConnected && (
              <button onClick={onConnectWallet} className="text-xs text-pear hover:underline">Connect wallet</button>
            )}
            {walletConnected && !correctNetwork && (
              <button onClick={onSwitchNetwork} className="text-xs text-amber-300 hover:underline">Switch to {networkName}</button>
            )}
            <button
              onClick={copyCalldata}
              className="w-full py-2.5 rounded-xl border border-obsidian-border text-mist hover:text-canvas text-xs font-semibold flex items-center justify-center space-x-2"
            >
              <Copy className="w-3.5 h-3.5 text-cornflower" />
              <span>{calldataCopied ? 'Copied!' : 'Copy withdraw reference'}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-obsidian-card p-6 sm:p-8 rounded-3xl border border-obsidian-border space-y-6">
          <h3 className="text-lg font-bold text-canvas flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-pear" />
            Withdrawal invariants
          </h3>
          <div className="space-y-4 text-xs text-mist/80 leading-relaxed">
            <div className="p-4 rounded-xl bg-obsidian-surface border border-obsidian-border space-y-1">
              <span className="font-bold text-canvas block">Single claim</span>
              <p>After one successful withdrawal the project is marked withdrawn on-chain; further attempts revert.</p>
            </div>
            <div className="p-4 rounded-xl bg-obsidian-surface border border-obsidian-border space-y-1">
              <span className="font-bold text-canvas block">Finalization required</span>
              <p>Matches become claimable only after finalize() has locked the integer allocation.</p>
            </div>
            <div className="p-4 rounded-xl bg-obsidian-surface border border-obsidian-border space-y-1">
              <span className="font-bold text-canvas block">Receipt-gated status</span>
              <p>The UI marks a withdrawal confirmed only after the transaction receipt reports success.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
