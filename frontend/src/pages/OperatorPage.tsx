import React, { useState } from 'react';
import {
  Shield,
  PlusCircle,
  Coins,
  GitBranch,
  Copy,
  AlertTriangle,
  Lock,
  CheckCircle2,
} from 'lucide-react';
import { encodeFunctionData, isAddress, isHex, parseEther, type Hex } from 'viem';
import type { Project, RoundSummary } from '../types';
import { QUADRATIC_FUNDING_ABI } from '../config/contracts';
import { shortAddress, phaseLabel } from '../lib/format';

interface OperatorConfig {
  chainId: number;
  networkName: string;
  contractAddress: string;
  operatorAddress: string;
  apiUrl: string;
  rpcUrl: string;
  explorerUrl: string;
}

interface OperatorPageProps {
  summary: RoundSummary | null;
  projects: Project[];
  config: OperatorConfig;
  walletAddress: string;
  correctNetwork: boolean;
}

type Action = 'fund' | 'register' | 'root' | 'finalize';

interface CalldataPreview {
  to: string;
  data: string;
  value: string;
  chainId: number;
  note: string;
}

function formatWindow(summary: RoundSummary | null): string {
  if (!summary) return 'Loading from chain…';
  const start = summary.startTimeIso ? new Date(summary.startTimeIso).toISOString() : 'not set';
  const end = summary.endTimeIso ? new Date(summary.endTimeIso).toISOString() : 'not set';
  return `${start} → ${end}`;
}

export const OperatorPage: React.FC<OperatorPageProps> = ({
  summary,
  projects,
  config,
  walletAddress,
  correctNetwork,
}) => {
  const [activeAction, setActiveAction] = useState<Action>('fund');
  const [fundAmount, setFundAmount] = useState('1');
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectPayout, setNewProjectPayout] = useState('');
  const [newProjectURI, setNewProjectURI] = useState('');
  const [newRoot, setNewRoot] = useState('');
  const [preview, setPreview] = useState<CalldataPreview | null>(null);
  const [formError, setFormError] = useState('');

  const ownerAddress = summary?.operator ?? config.operatorAddress;
  const isOwner = Boolean(walletAddress && ownerAddress && walletAddress.toLowerCase() === ownerAddress.toLowerCase());
  const canOperate = isOwner && correctNetwork;

  const buildPreview = (): CalldataPreview | null => {
    setFormError('');
    try {
      switch (activeAction) {
        case 'fund': {
          let wei: bigint;
          try {
            wei = parseEther(fundAmount.trim());
          } catch {
            throw new Error('Enter a valid ETH amount for the matching pool.');
          }
          if (wei <= 0n) throw new Error('Funding amount must be greater than zero.');
          return {
            to: config.contractAddress,
            data: encodeFunctionData({ abi: QUADRATIC_FUNDING_ABI, functionName: 'fundPool' }),
            value: wei.toString(),
            chainId: config.chainId,
            note: `fundPool() callable by anyone before endTime. Value: ${wei.toString()} wei.`,
          };
        }
        case 'register': {
          if (!isAddress(newProjectPayout)) throw new Error('Enter a valid 20-byte payout address.');
          if (!newProjectName.trim()) throw new Error('Enter a project name.');
          return {
            to: config.contractAddress,
            data: encodeFunctionData({
              abi: QUADRATIC_FUNDING_ABI,
              functionName: 'registerProject',
              args: [newProjectPayout, newProjectName.trim(), newProjectURI.trim()],
            }),
            value: '0',
            chainId: config.chainId,
            note: `registerProject() is owner-only. Next expected ID: #${projects.length}.`,
          };
        }
        case 'root': {
          if (!isHex(newRoot) || newRoot.length !== 66) throw new Error('Enter a 32-byte hex Merkle root (0x + 64 hex digits).');
          return {
            to: config.contractAddress,
            data: encodeFunctionData({
              abi: QUADRATIC_FUNDING_ABI,
              functionName: 'setEligibilityRoot',
              args: [newRoot as Hex],
            }),
            value: '0',
            chainId: config.chainId,
            note: 'setEligibilityRoot() is owner-only and must match the root imported into the indexer.',
          };
        }
        case 'finalize': {
          return {
            to: config.contractAddress,
            data: encodeFunctionData({ abi: QUADRATIC_FUNDING_ABI, functionName: 'finalize' }),
            value: '0',
            chainId: config.chainId,
            note: 'finalize() is callable by anyone after endTime. Check the current phase first.',
          };
        }
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : String(error));
      return null;
    }
  };

  const copyPreview = async () => {
    const next = buildPreview();
    if (!next) return;
    setPreview(next);
    await navigator.clipboard.writeText(JSON.stringify(next, null, 2));
  };

  const tabs: { id: Action; label: string; icon: React.ReactNode }[] = [
    { id: 'fund', label: 'Fund Pool', icon: <Coins className="w-4 h-4" /> },
    { id: 'register', label: 'Register Project', icon: <PlusCircle className="w-4 h-4" /> },
    { id: 'root', label: 'Update Merkle Root', icon: <GitBranch className="w-4 h-4" /> },
    { id: 'finalize', label: 'Finalize Round', icon: <Lock className="w-4 h-4" /> },
  ];

  return (
    <div className="py-12 px-6 sm:px-10 max-w-7xl mx-auto space-y-10">
      <div className="space-y-3">
        <div className="inline-flex items-center space-x-2 text-xs font-semibold text-pear bg-obsidian-card px-3.5 py-1 rounded-full border border-obsidian-border">
          <Shield className="w-3.5 h-3.5 text-pear" />
          <span>Round Operator Reference</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-serif text-canvas tracking-tight">OPERATOR CONTROLS</h1>
        <p className="text-mist/75 text-sm sm:text-base max-w-2xl leading-relaxed">
          Live configuration and round state, with ABI-encoded calldata generated locally from the deployed contract interface. This console does not submit operator transactions; use the owner wallet against the encoded transaction shown below.
        </p>
      </div>

      <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center space-x-3 text-amber-300">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400" />
          <span>
            {!walletAddress
              ? 'No wallet connected. Operator transactions are disabled.'
              : !correctNetwork
                ? `Connected wallet is on the wrong network. Expected ${config.networkName} (${config.chainId}).`
                : isOwner
                  ? 'Owner wallet connected on the correct network. Transaction submission is still performed outside this console.'
                  : `Connected wallet ${shortAddress(walletAddress)} is not the contract owner ${shortAddress(ownerAddress)}.`}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-obsidian-card border border-obsidian-border space-y-1">
          <span className="text-[10px] uppercase font-semibold text-mist/60 block">Contract Address</span>
          <div className="font-mono text-xs text-canvas truncate" title={config.contractAddress}>{config.contractAddress}</div>
        </div>
        <div className="p-5 rounded-2xl bg-obsidian-card border border-obsidian-border space-y-1">
          <span className="text-[10px] uppercase font-semibold text-mist/60 block">Contract Owner</span>
          <div className="font-mono text-xs text-pear truncate" title={ownerAddress}>{ownerAddress || 'not available'}</div>
        </div>
        <div className="p-5 rounded-2xl bg-obsidian-card border border-obsidian-border space-y-1">
          <span className="text-[10px] uppercase font-semibold text-mist/60 block">Round Window (UTC)</span>
          <div className="text-[11px] font-mono text-canvas break-words">{formatWindow(summary)}</div>
        </div>
        <div className="p-5 rounded-2xl bg-obsidian-card border border-obsidian-border space-y-1">
          <span className="text-[10px] uppercase font-semibold text-mist/60 block">Phase & Pool</span>
          <div className="text-xs text-canvas font-semibold">{phaseLabel(summary?.phase)} · {summary?.matchingPoolWei.toString() ?? '0'} wei</div>
          <div className="text-[10px] text-mist/60 font-mono">{config.networkName} · chain {config.chainId}</div>
        </div>
      </div>

      <div className="bg-obsidian-card p-6 sm:p-8 rounded-3xl border border-obsidian-border space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-obsidian-border pb-4">
          {tabs.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveAction(item.id); setPreview(null); setFormError(''); }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all ${
                activeAction === item.id
                  ? 'bg-pear text-obsidian-deep font-bold'
                  : 'bg-obsidian-surface text-mist hover:text-canvas'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {activeAction === 'fund' && (
          <div className="space-y-4 max-w-xl">
            <h3 className="text-lg font-bold text-canvas">Top Up Sponsor Matching Pool</h3>
            <p className="text-xs text-mist/75">
              <code className="text-pear">fundPool()</code> is payable and additive. The encoded transaction sends the exact wei value parsed from the amount below.
            </p>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-mist">Amount (ETH)</label>
              <input
                type="text"
                inputMode="decimal"
                value={fundAmount}
                onChange={(e) => setFundAmount(e.target.value)}
                className="w-full bg-obsidian-surface border border-obsidian-border rounded-xl px-4 py-3 text-sm font-mono text-canvas outline-none focus:border-cornflower"
              />
            </div>
          </div>
        )}

        {activeAction === 'register' && (
          <div className="space-y-4 max-w-xl">
            <h3 className="text-lg font-bold text-canvas">Register Project</h3>
            <p className="text-xs text-mist/75">Owner-only. Calldata is encoded from the deployed ABI; no project is registered until the owner submits the transaction.</p>
            <div className="space-y-3 text-xs">
              <input type="text" placeholder="Project name" value={newProjectName} onChange={(e) => setNewProjectName(e.target.value)} className="w-full bg-obsidian-surface border border-obsidian-border rounded-xl px-4 py-2.5 text-canvas outline-none focus:border-cornflower" />
              <input type="text" placeholder="Payout address (0x...)" value={newProjectPayout} onChange={(e) => setNewProjectPayout(e.target.value)} className="w-full bg-obsidian-surface border border-obsidian-border rounded-xl px-4 py-2.5 font-mono text-canvas outline-none focus:border-cornflower" />
              <input type="text" placeholder="Metadata URI" value={newProjectURI} onChange={(e) => setNewProjectURI(e.target.value)} className="w-full bg-obsidian-surface border border-obsidian-border rounded-xl px-4 py-2.5 font-mono text-canvas outline-none focus:border-cornflower" />
            </div>
          </div>
        )}

        {activeAction === 'root' && (
          <div className="space-y-4 max-w-xl">
            <h3 className="text-lg font-bold text-canvas">Update Merkle Root</h3>
            <p className="text-xs text-mist/75">Owner-only. The new root must also be imported into the indexer before proofs can be served.</p>
            <input type="text" placeholder="0x + 64 hex digits" value={newRoot} onChange={(e) => setNewRoot(e.target.value)} className="w-full bg-obsidian-surface border border-obsidian-border rounded-xl px-4 py-3 font-mono text-xs text-canvas outline-none focus:border-cornflower" />
          </div>
        )}

        {activeAction === 'finalize' && (
          <div className="space-y-4 max-w-xl">
            <h3 className="text-lg font-bold text-canvas">Finalize Round</h3>
            <p className="text-xs text-mist/75">
              Callable after endTime. Current indexed phase: <span className="text-pear font-semibold">{phaseLabel(summary?.phase)}</span>. Finalization status: {summary?.finalized ? 'finalized' : 'not finalized'}.
            </p>
          </div>
        )}

        {canOperate && (
          <div className="flex items-center gap-2 text-xs text-emerald-300">
            <CheckCircle2 className="w-4 h-4" /> Owner wallet connected on {config.networkName}. Calldata below is ready to copy.
          </div>
        )}
        {!canOperate && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Transaction submission is disabled. Connect the contract owner wallet on {config.networkName} to act on-chain.</span>
          </div>
        )}
        {formError && <p className="text-xs text-rose-300">{formError}</p>}

        <button
          onClick={copyPreview}
          className="px-5 py-3 rounded-xl bg-pear text-obsidian-deep font-bold text-xs uppercase tracking-wider flex items-center gap-2"
        >
          <Copy className="w-4 h-4" />
          <span>Encode & copy calldata</span>
        </button>

        {preview && (
          <div className="p-4 rounded-xl bg-obsidian-surface border border-obsidian-border text-xs space-y-2">
            <div className="font-bold text-canvas">Calldata copied</div>
            <div className="font-mono text-mist/80 break-all">to: {preview.to}</div>
            <div className="font-mono text-mist/80 break-all">value: {preview.value} wei</div>
            <div className="font-mono text-mist/80 break-all">chainId: {preview.chainId}</div>
            <div className="font-mono text-mist/60 break-all max-h-32 overflow-y-auto">data: {preview.data}</div>
            <p className="text-amber-300">{preview.note}</p>
            <p className="text-[10px] text-mist/50">No transaction has been submitted from this page.</p>
          </div>
        )}
      </div>

      <div className="text-[11px] font-mono text-mist/60 space-y-1">
        <div>API: {config.apiUrl}</div>
        <div>RPC: {config.rpcUrl}</div>
        {config.explorerUrl && <div>Explorer: {config.explorerUrl}</div>}
        <div>Indexed projects: {projects.length}</div>
      </div>
    </div>
  );
};
