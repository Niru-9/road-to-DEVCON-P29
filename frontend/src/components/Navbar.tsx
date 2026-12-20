import { Popover } from '@base-ui/react/popover';
import { EXPLORER_URL } from '../config/contracts';
import React, { useState } from 'react';
import { Wallet, Copy, LogOut, ChevronDown, Radio, AlertTriangle, Loader2 } from 'lucide-react';
import { explorerAddressUrl, shortAddress } from '../lib/format';
import type { NavigationPage } from '../types';

interface NavbarProps {
  currentPage: NavigationPage;
  onNavigate: (page: NavigationPage) => void;
  walletConnected: boolean;
  walletAddress: string;
  networkName: string;
  chainId: number;
  walletChainId: number | null;
  correctNetwork: boolean;
  walletError: string;
  connecting: boolean;
  walletAvailable: boolean;
  onConnectWallet: () => void;
  onDisconnectWallet: () => void;
  onSwitchNetwork: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  walletConnected,
  walletAddress,
  networkName,
  chainId,
  walletChainId,
  correctNetwork,
  walletError,
  connecting,
  walletAvailable,
  onConnectWallet,
  onDisconnectWallet,
  onSwitchNetwork,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyAddress = () => {
    if (walletAddress) {
      void navigator.clipboard.writeText(walletAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const navItems: { id: NavigationPage; label: string }[] = [
    { id: 'home', label: 'Overview' },
    { id: 'rounds', label: 'Projects' },
    { id: 'results', label: 'Results' },
    { id: 'eligibility', label: 'Eligibility' },
    { id: 'withdraw', label: 'Payouts' },
    { id: 'operator', label: 'Operator' },
  ];

  const explorerLink = explorerAddressUrl(walletAddress, EXPLORER_URL);

  return (
    <header className="sticky top-0 z-40 w-full  bg-obsidian-deep border-b border-obsidian-border px-4 sm:px-8 py-3.5 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div onClick={() => onNavigate('home')} className="flex items-center space-x-3 cursor-pointer group">
          <div className="w-8 h-8 relative flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-pear group-hover:scale-110 transition-transform shadow-glow-pear" />
            <div className="absolute top-0 w-2 h-2 rounded-full bg-cornflower" />
            <div className="absolute bottom-0 w-2 h-2 rounded-full bg-cornflower" />
            <div className="absolute left-0 w-2 h-2 rounded-full bg-canvas/80" />
            <div className="absolute right-0 w-2 h-2 rounded-full bg-canvas/80" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-canvas font-sans">Chorus</span>
            <span className="text-[10px] tracking-wider uppercase text-mist/60 font-semibold -mt-1">
              Quadratic Commons
            </span>
          </div>
        </div>

        <nav className="hidden xl:flex items-center space-x-6 text-xs sm:text-sm font-medium">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`transition-colors duration-200 py-1.5 px-3 rounded-full ${
                currentPage === item.id
                  ? 'text-pear bg-obsidian-card border border-mist/15 font-semibold'
                  : 'text-mist/75 hover:text-canvas'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center space-x-3">
          <div
            className={`hidden sm:flex items-center space-x-2 text-xs bg-obsidian-card px-3.5 py-1.5 rounded-full border text-mist ${
              walletConnected && !correctNetwork ? 'border-amber-500/40 text-amber-300' : 'border-obsidian-border'
            }`}
          >
            {walletConnected && !correctNetwork ? (
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400" />
            )}
            <span className="font-medium tracking-wide">{networkName}</span>
            <span className="text-[10px] text-mist/50">{chainId}</span>
          </div>

          {walletConnected && !correctNetwork && (
            <button
              onClick={onSwitchNetwork}
              className="text-xs font-semibold text-amber-300 border border-amber-500/40 rounded-full px-3 py-1.5 hover:bg-amber-500/10"
            >
              Switch network
            </button>
          )}

          <div className="relative">
            {walletConnected ? (
              <Popover.Root open={dropdownOpen} onOpenChange={setDropdownOpen}>
                <Popover.Trigger
                  className="flex items-center space-x-2 bg-obsidian-card hover:bg-obsidian-surface border border-cornflower/40 text-canvas px-4 py-2 rounded-full font-semibold text-xs tracking-wide transition-colors"
                >
                  <span className={`w-2 h-2 rounded-full ${correctNetwork ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                  <span className="font-mono">{shortAddress(walletAddress)}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-mist/70" />
                </Popover.Trigger>
                <Popover.Portal><Popover.Positioner sideOffset={8} align="end" className="z-50"><Popover.Popup className=" w-64 bg-obsidian-card border border-obsidian-border rounded-2xl p-3 shadow-2xl z-50 space-y-2 ">
                    <div className="px-2 py-1.5 border-b border-obsidian-border/50">
                      <div className="text-[10px] text-mist/60 uppercase tracking-wider font-semibold">Connected Wallet</div>
                      <div className="text-xs font-mono text-canvas truncate mt-0.5">{walletAddress}</div>
                      <div className="text-[10px] text-mist/50 mt-1">
                        Network: {walletChainId ?? 'unknown'} {correctNetwork ? '(correct)' : '(unsupported)'}
                      </div>
                    </div>

                    {walletError && (
                      <div className="px-2 py-1.5 text-[11px] text-amber-300">{walletError}</div>
                    )}

                    <button
                      onClick={copyAddress}
                      className="w-full flex items-center justify-between text-xs text-mist hover:text-canvas px-2 py-1.5 rounded-lg hover:bg-obsidian-surface transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <Copy className="w-3.5 h-3.5 text-pear" />
                        <span>Copy Address</span>
                      </span>
                      {copied && <span className="text-[10px] text-emerald-400">Copied!</span>}
                    </button>

                    {explorerLink && (
                      <a
                        href={explorerLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center gap-2 text-xs text-mist hover:text-canvas px-2 py-1.5 rounded-lg hover:bg-obsidian-surface"
                      >
                        <Radio className="w-3.5 h-3.5 text-cornflower" />
                        <span>View in Explorer</span>
                      </a>
                    )}

                    <button
                      onClick={() => {
                        onDisconnectWallet();
                        setDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2 text-xs text-rose-400 hover:text-rose-300 px-2 py-1.5 rounded-lg hover:bg-rose-500/10 pt-2 border-t border-obsidian-border/50"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Disconnect</span>
                    </button>
                  </Popover.Popup></Popover.Positioner></Popover.Portal>
              </Popover.Root>
            ) : (
              <button
                onClick={onConnectWallet}
                disabled={connecting}
                className="flex items-center space-x-2 bg-cornflower hover:bg-cornflower-hover text-obsidian-deep px-5 py-2.5 rounded-full font-bold text-xs tracking-wide transition-colors disabled:opacity-60"
              >
                {connecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wallet className="w-4 h-4" />}
                <span>{connecting ? 'Connecting…' : walletAvailable ? 'Connect Wallet' : 'Wallet Required'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex xl:hidden overflow-x-auto space-x-2 pt-2.5 pb-1 custom-scrollbar text-xs">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`whitespace-nowrap px-3 py-1 rounded-full text-xs transition-colors ${
              currentPage === item.id
                ? 'bg-obsidian-card text-pear border border-mist/20 font-semibold'
                : 'text-mist/70'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </header>
  );
};
