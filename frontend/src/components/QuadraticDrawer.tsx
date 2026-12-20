import { Dialog } from '@base-ui/react/dialog';
import React, { useEffect, useState } from 'react';
import { X, Sparkles, CheckCircle2, ArrowRight, Copy, AlertCircle, Loader2 } from 'lucide-react';
import { explorerTxUrl, parseAmountToWei, phaseLabel, weiToEthString } from '../lib/format';
import { postContributeCalldata } from '../api/client';
import type { EligibilityProof, Project, RoundPhase } from '../types';

type TxStatusLikeLocal = {
  status: 'idle' | 'submitting' | 'pending' | 'confirmed' | 'failed';
  action?: string;
  hash?: string;
  error?: string;
};

interface QuadraticDrawerProps {
  project: Project | null;
  walletConnected: boolean;
  walletAddress: string;
  networkName: string;
  correctNetwork: boolean;
  phase?: RoundPhase;
  eligibility: EligibilityProof | null;
  eligibilityLoading: boolean;
  txStatus: TxStatusLikeLocal;
  explorerUrl: string;
  onClose: () => void;
  onConfirmContribution: (projectId: number, amountWei: bigint) => Promise<{ success: boolean; txHash?: string; error?: string }>;
  onConnectWallet: () => void;
  onSwitchNetwork: () => void;
}

const PRESETS = ['0.01', '0.05', '0.1', '1'];

export const QuadraticDrawer: React.FC<QuadraticDrawerProps> = ({
  project,
  walletConnected,
  walletAddress,
  networkName,
  correctNetwork,
  phase,
  eligibility,
  eligibilityLoading,
  txStatus,
  explorerUrl,
  onClose,
  onConfirmContribution,
  onConnectWallet,
  onSwitchNetwork,
}) => {
  const [amount, setAmount] = useState('0.05');
  const [inputError, setInputError] = useState('');
  const [calldata, setCalldata] = useState('');
  const [copyError, setCopyError] = useState('');

  useEffect(() => {
    setAmount('0.05');
    setInputError('');
    setCalldata('');
    setCopyError('');
  }, [project?.id]);

  if (!project) return null;

  const isOurTx = txStatus.action === `contribute to project ${project.id}`;
  const submitting = isOurTx && (txStatus.status === 'submitting' || txStatus.status === 'pending');
  const confirmed = isOurTx && txStatus.status === 'confirmed';
  const failed = isOurTx && txStatus.status === 'failed';

  const eligible = Boolean(eligibility?.eligible && eligibility.rootMatchesOnchain);
  const open = phase === 'open';
  const canSubmit = walletConnected && correctNetwork && eligible && open && !submitting;

  let blockReason = '';
  if (!walletConnected) blockReason = 'Connect a wallet before contributing.';
  else if (!correctNetwork) blockReason = `Switch your wallet to ${networkName} before contributing.`;
  else if (!open) blockReason = `Contributions are closed while the round is ${phaseLabel(phase)}.`;
  else if (!eligible) blockReason = 'This wallet is not in the published eligibility root.';

  const handleContribute = async () => {
    setInputError('');
    let wei: bigint;
    try {
      wei = parseAmountToWei(amount);
    } catch (error) {
      setInputError(error instanceof Error ? error.message : String(error));
      return;
    }
    await onConfirmContribution(project.id, wei);
  };

  const copyCalldata = async () => {
    setCopyError('');
    if (!walletConnected || !eligible) {
      setCopyError('Connect an eligible wallet first.');
      return;
    }
    try {
      let wei: bigint;
      try {
        wei = parseAmountToWei(amount);
      } catch {
        setCopyError('Enter a valid ETH amount first.');
        return;
      }
      const prepared = await postContributeCalldata(walletAddress, project.id, wei);
      if (!prepared.transaction) {
        setCopyError(prepared.warnings.join(' ') || 'No contribution calldata is available.');
        return;
      }
      const text = JSON.stringify(prepared.transaction, null, 2);
      setCalldata(text);
      await navigator.clipboard.writeText(text);
    } catch (error) {
      setCopyError(error instanceof Error ? error.message : String(error));
    }
  };

  const txLink = txStatus.hash ? explorerTxUrl(txStatus.hash, explorerUrl) : null;

  return (
    <Dialog.Root open onOpenChange={value=>{if(!value) onClose()}}><Dialog.Portal><Dialog.Backdrop className="shade"/>
      <Dialog.Popup className="fixed right-0 top-0 w-full max-w-md bg-obsidian-card border-l border-obsidian-border h-full p-6 flex flex-col justify-between overflow-y-auto custom-scrollbar shadow-2xl">
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-obsidian-border pb-4">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-pear" />
              <span className="text-sm font-semibold text-canvas tracking-wide">Quadratic Matching</span>
            </div>
            <button
              aria-label="Close" onClick={onClose}
              className="p-1 rounded-full text-mist/60 hover:text-canvas hover:bg-obsidian-surface transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs uppercase text-pear font-semibold tracking-wider">{project.category}</span>
              <span className="text-mist/40">•</span>
              <span className="text-xs font-mono text-mist/60">{project.tag}</span>
            </div>
            <Dialog.Title className="text-2xl font-serif text-canvas font-bold mt-1 leading-snug">{project.name}</Dialog.Title>
            <p className="break-all text-xs text-mist/75 mt-2 leading-relaxed">{project.description}</p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold text-mist">
              <label htmlFor="contribution-amount">Contribution Amount (ETH)</label>
              <span className="text-[11px] text-pear font-mono">exact wei sent on-chain</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                    amount === preset
                      ? 'bg-cornflower text-obsidian-deep border-cornflower'
                      : 'bg-obsidian-surface border-obsidian-border text-canvas hover:border-mist/30'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <div className="relative">
              <input
                id="contribution-amount"
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-obsidian-surface border border-obsidian-border rounded-xl px-4 py-2.5 text-sm font-mono text-canvas outline-none focus:border-cornflower"
              />
              <span className="absolute right-4 top-2.5 text-xs text-mist/60 font-semibold">ETH</span>
            </div>
            {inputError && <p className="text-[11px] text-rose-300">{inputError}</p>}
          </div>

          <div className="bg-obsidian-surface border border-obsidian-border rounded-2xl p-5 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-mist font-medium">Indexed contributions</span>
              <span className="text-canvas font-mono font-bold">{project.contributionsEth} ETH</span>
            </div>
            <div className="flex justify-between items-center text-xs border-t border-white/5 pt-2.5">
              <span className="text-mist font-medium">Unique contributors</span>
              <span className="text-canvas font-mono font-bold">{project.contributorCount}</span>
            </div>
            <div className="flex justify-between items-center text-xs border-t border-white/5 pt-2.5">
              <span className="text-mist font-medium">
                {phase === 'finalized' ? 'Finalized on-chain match' : 'Estimated match preview (not claimable)'}
              </span>
              <span className="text-pear font-mono font-bold">{project.matchEth} ETH</span>
            </div>
            <div className="flex justify-between items-center text-xs border-t border-white/5 pt-2.5">
              <span className="text-mist font-medium">Score (Σ√c)²</span>
              <span className="text-canvas font-mono font-bold text-[11px]">{project.scoreWei.toString()} wei</span>
            </div>
            <div className="text-[10px] text-mist/60 text-center pt-1 font-mono">
              {project.matchSource === 'onchain' ? 'match source: on-chain MatchFinalized' : 'match source: computed from indexed events'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-obsidian-surface/80 border border-obsidian-border space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-mist/70">Eligibility proof</span>
              {eligibilityLoading ? (
                <span className="flex items-center gap-1 text-[11px] text-mist">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Checking…
                </span>
              ) : eligible ? (
                <span className="inline-flex items-center text-emerald-400 font-semibold text-[11px] gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Eligible
                </span>
              ) : (
                <span className="inline-flex items-center text-amber-400 font-semibold text-[11px] gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> Not eligible
                </span>
              )}
            </div>
            {eligibility?.warnings.map((warning, idx) => (
              <p key={idx} className="text-[11px] text-amber-300">{warning}</p>
            ))}
            {!walletConnected && (
              <button onClick={onConnectWallet} className="text-[11px] text-pear hover:underline">
                Connect wallet
              </button>
            )}
            {walletConnected && !correctNetwork && (
              <button onClick={onSwitchNetwork} className="text-[11px] text-amber-300 hover:underline">
                Switch to {networkName}
              </button>
            )}
          </div>

          {blockReason && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
              {blockReason}
            </div>
          )}
          {failed && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{txStatus.error ?? 'The transaction failed.'}</span>
            </div>
          )}
          {confirmed && (
            <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs space-y-1">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Contribution confirmed on-chain</span>
              </div>
              <div className="font-mono text-[10px] break-all text-emerald-200/80">
                Tx: {txStatus.hash}
                {txLink && (
                  <a href={txLink} target="_blank" rel="noopener noreferrer" className="ml-2 underline">
                    view
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="pt-6 space-y-3 border-t border-obsidian-border">
          <button
            onClick={handleContribute}
            disabled={!canSubmit}
            className="w-full py-4 rounded-2xl bg-pear hover:bg-pear-hover disabled:opacity-40 text-obsidian-deep font-bold text-xs tracking-wider uppercase flex items-center justify-center space-x-2"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Waiting for receipt…</span>
              </>
            ) : (
              <>
                <span>Confirm Contribution</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <button
            onClick={copyCalldata}
            className="w-full py-2.5 rounded-xl border border-obsidian-border text-mist/70 hover:text-canvas text-xs font-semibold flex items-center justify-center space-x-2"
          >
            <Copy className="w-3.5 h-3.5 text-cornflower" />
            <span>Copy transaction calldata</span>
          </button>
          {copyError && <p className="text-[11px] text-rose-300">{copyError}</p>}
          {calldata && <p className="text-[10px] text-emerald-300">Calldata copied from the indexer.</p>}
          <p className="text-[10px] text-mist/50 text-center">
            Exact amount: {(() => {
              try {
                return `${parseAmountToWei(amount).toString()} wei`;
              } catch {
                return 'enter a valid amount';
              }
            })()} · {weiToEthString(project.contributionsWei)} ETH already indexed for this project
          </p>
        </div>
      </Dialog.Popup>
    </Dialog.Portal></Dialog.Root>
  );
};
