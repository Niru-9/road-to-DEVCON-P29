import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Copy, Search, UserCheck, Loader2 } from 'lucide-react';
import type { EligibilityProof } from '../types';

interface EligibilityPageProps {
  currentAddress: string;
  eligibility: EligibilityProof | null;
  loading: boolean;
  error: string;
  onCheckEligibility: (address: string) => Promise<EligibilityProof | null>;
}

export const EligibilityPage: React.FC<EligibilityPageProps> = ({
  currentAddress,
  eligibility,
  loading,
  error,
  onCheckEligibility,
}) => {
  const [inputAddress, setInputAddress] = useState(currentAddress || '');
  const [proofCopied, setProofCopied] = useState(false);

  useEffect(() => {
    if (currentAddress && (!inputAddress || inputAddress.toLowerCase() !== currentAddress.toLowerCase())) {
      setInputAddress(currentAddress);
    }
  }, [currentAddress]);

  const copyProof = async () => {
    if (!eligibility) return;
    await navigator.clipboard.writeText(JSON.stringify(eligibility.proof, null, 2));
    setProofCopied(true);
    setTimeout(() => setProofCopied(false), 2000);
  };

  const matchesInput = Boolean(
    eligibility && inputAddress && eligibility.address.toLowerCase() === inputAddress.trim().toLowerCase(),
  );
  const shown = matchesInput ? eligibility : null;

  return (
    <div className="py-12 px-6 sm:px-10 max-w-7xl mx-auto space-y-10">
      <div className="space-y-3">
        <div className="inline-flex items-center space-x-2 text-xs font-semibold text-pear bg-obsidian-card px-3.5 py-1 rounded-full border border-obsidian-border">
          <UserCheck className="w-3.5 h-3.5" />
          <span>Eligibility & Merkle Proof</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-serif text-canvas tracking-tight">ATTENDEE PASS & MERKLE PROOF</h1>
        <p className="text-mist/75 text-sm sm:text-base max-w-2xl leading-relaxed">
          Proofs are retrieved from the configured indexer for the active on-chain root. Nothing here is generated from a built-in sample allowlist.
        </p>
      </div>

      <div className="bg-obsidian-card p-6 sm:p-8 rounded-3xl border border-obsidian-border space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-mist uppercase tracking-wider">Check Address Eligibility</label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-mist/60 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="0x..."
                value={inputAddress}
                onChange={(e) => setInputAddress(e.target.value.trim())}
                className="w-full bg-obsidian-surface border border-obsidian-border rounded-xl pl-10 pr-4 py-3 text-sm font-mono text-canvas outline-none focus:border-cornflower"
              />
            </div>
            <button
              onClick={() => void onCheckEligibility(inputAddress)}
              disabled={loading || !/^0x[a-fA-F0-9]{40}$/.test(inputAddress)}
              className="px-5 py-3 rounded-xl bg-pear text-obsidian-deep font-bold text-xs disabled:opacity-50 flex items-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Check proof
            </button>
            {currentAddress && currentAddress.toLowerCase() !== inputAddress.toLowerCase() && (
              <button
                onClick={() => setInputAddress(currentAddress)}
                className="px-4 py-3 rounded-xl bg-obsidian-surface border border-obsidian-border text-xs text-mist hover:text-canvas"
              >
                Use connected wallet
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
            {error}
          </div>
        )}

        {shown && (
          <>
            {shown.eligible ? (
              <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-3">
                <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Address is eligible for quadratic matching</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-black/40 space-y-1">
                    <span className="text-mist/60">Eligibility leaves</span>
                    <div className="text-canvas font-semibold">{shown.leafCount}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-black/40 space-y-1">
                    <span className="text-mist/60">Root status</span>
                    <div className={shown.rootMatchesOnchain ? 'text-emerald-400 font-semibold' : 'text-amber-300 font-semibold'}>
                      {shown.rootMatchesOnchain ? 'Published on-chain' : 'Not published on-chain'}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm">
                  <AlertCircle className="w-5 h-5" />
                  <span>Address is not in the active eligibility set</span>
                </div>
                <p className="text-xs text-mist/80">The contract will reject a contribution from this address.</p>
              </div>
            )}

            {shown.warnings.map((warning, idx) => (
              <p key={idx} className="text-xs text-amber-300">{warning}</p>
            ))}

            <div className="space-y-4 pt-2 border-t border-obsidian-border/60">
              <div className="text-xs font-semibold text-mist uppercase tracking-wider flex items-center justify-between">
                <span>Cryptographic proof data</span>
                {shown.eligible && (
                  <button onClick={copyProof} className="text-pear hover:underline flex items-center gap-1.5 font-mono lowercase">
                    <Copy className="w-3.5 h-3.5" />
                    <span>{proofCopied ? 'copied!' : 'copy proof json'}</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
                <div className="p-3.5 rounded-xl bg-obsidian-surface border border-obsidian-border space-y-1">
                  <div className="text-mist/60 text-[11px]">Computed leaf</div>
                  <div className="text-canvas truncate">{shown.leaf}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-obsidian-surface border border-obsidian-border space-y-1">
                  <div className="text-mist/60 text-[11px]">Active root (indexer)</div>
                  <div className="text-pear truncate">{shown.root}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-obsidian-surface border border-obsidian-border space-y-1">
                  <div className="text-mist/60 text-[11px]">On-chain root</div>
                  <div className="text-canvas truncate">{shown.onchainRoot ?? 'not published'}</div>
                </div>
              </div>
              {shown.eligible && (
                <div className="space-y-2">
                  <div className="text-[11px] text-mist/60 font-mono">Proof hashes (bytes32[]):</div>
                  <div className="p-3.5 rounded-xl bg-obsidian-surface border border-obsidian-border max-h-36 overflow-y-auto font-mono text-[11px] text-canvas space-y-1">
                    {shown.proof.map((hash, i) => (
                      <div key={i} className="truncate">[{i}] {hash}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
