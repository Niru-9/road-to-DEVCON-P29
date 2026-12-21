import {
  createPublicClient,
  createWalletClient,
  custom,
  http,
  type Address,
  type EIP1193Provider,
  type PublicClient,
  type WalletClient,
} from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { CHAIN, CHAIN_ID, RPC_URL } from '../config/contracts';

export type WalletMode = 'injected' | 'local-test';

export interface LocalTestBridge {
  /** Well-known local test key injected at runtime by the verification harness. */
  privateKey: `0x${string}`;
  chainId: number;
}

export interface WalletContext {
  account: Address;
  walletClient: WalletClient;
  publicClient: PublicClient;
  mode: WalletMode;
}

export function createPublic() {
  return createPublicClient({ chain: CHAIN, transport: http(RPC_URL) });
}

/**
 * Dev-only bridge used by the controlled local verification harness. It is
 * compiled out of production builds (import.meta.env.DEV === false) and never
 * reads a key from tracked files.
 */
export function getLocalTestBridge(): LocalTestBridge | null {
  if (!import.meta.env.DEV || import.meta.env.VITE_LOCAL_TEST_MODE !== 'true') return null;
  if (typeof window === 'undefined') return null;
  const bridge = (window as unknown as { __CHORUS_LOCAL_TEST__?: LocalTestBridge }).__CHORUS_LOCAL_TEST__;
  if (!bridge?.privateKey || !/^0x[a-fA-F0-9]{64}$/.test(bridge.privateKey)) return null;
  return bridge;
}

// Prefer MetaMask when Brave also injects its own wallet. Pin the provider
// so account events and transaction prompts always use the same extension.
let selected:EIP1193Provider|undefined
export function getInjectedProvider(): EIP1193Provider | null {
  if (typeof window === 'undefined') return null;
  if(selected) return selected;
  const wallets: {info:{rdns:string};provider:EIP1193Provider}[]=[]
  const collect=(event:Event)=>{
    const wallet=(event as CustomEvent).detail
    if(wallet?.info && typeof wallet.provider?.request==='function')wallets.push(wallet)
  }
  window.addEventListener('eip6963:announceProvider',collect)
  window.dispatchEvent(new Event('eip6963:requestProvider'))
  window.removeEventListener('eip6963:announceProvider',collect)
  const fallback=(window as unknown as {ethereum?:EIP1193Provider}).ethereum
  selected=wallets.find(w=>w.info.rdns==='io.metamask')?.provider ?? fallback ?? wallets[0]?.provider
  return selected ?? null;
}

export function walletAvailable(): boolean {
  return Boolean(getInjectedProvider() || getLocalTestBridge());
}

export async function connectWallet(): Promise<WalletContext> {
  const bridge = getLocalTestBridge();
  if (bridge) {
    const account = privateKeyToAccount(bridge.privateKey);
    return {
      account: account.address,
      walletClient: createWalletClient({ account, chain: CHAIN, transport: http(RPC_URL) }),
      publicClient: createPublic(),
      mode: 'local-test',
    };
  }

  const provider = getInjectedProvider();
  if (!provider) {
    throw new Error('No browser wallet detected. Install an EIP-1193 wallet, or use the local test harness.');
  }
  const accounts = (await provider.request({ method: 'eth_requestAccounts' })) as Address[];
  if (!accounts?.length) throw new Error('Wallet connection was rejected or returned no accounts.');
  return {
    account: accounts[0],
    walletClient: createWalletClient({ chain: CHAIN, transport: custom(provider) }),
    publicClient: createPublicClient({chain: CHAIN, transport: custom(provider)}),
    mode: 'injected',
  };
}

export async function readProviderChainId(): Promise<number | null> {
  const bridge = getLocalTestBridge();
  if (bridge) return Number(bridge.chainId);
  const provider = getInjectedProvider();
  if (!provider) return null;
  const hex = (await provider.request({ method: 'eth_chainId' })) as string;
  return Number.parseInt(hex, 16);
}

export async function switchNetwork(): Promise<void> {
  const bridge = getLocalTestBridge();
  if (bridge) {
    throw new Error(
      `The local test wallet is bound to chain ${bridge.chainId}. Restart the harness with VITE_CHAIN_ID=${bridge.chainId}.`,
    );
  }
  const provider = getInjectedProvider();
  if (!provider) throw new Error('No browser wallet detected; cannot switch network.');
  const chainIdHex = `0x${CHAIN_ID.toString(16)}`;
  const params = [
    {
      chainId: chainIdHex,
      chainName: CHAIN.name,
      nativeCurrency: CHAIN.nativeCurrency,
      rpcUrls: [RPC_URL],
      blockExplorerUrls: CHAIN.blockExplorers?.default ? [CHAIN.blockExplorers.default.url] : [],
    },
  ];
  try {
    await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: chainIdHex }] });
  } catch (error) {
    const code = (error as { code?: number }).code;
    if (code === 4902) {
      await provider.request({ method: 'wallet_addEthereumChain', params: params as never });
    } else {
      throw error;
    }
  }
}

export function watchWalletChanges(handlers: {
  onAccountsChanged: (accounts: Address[]) => void;
  onChainChanged: (chainIdHex: string) => void;
}): (() => void) | null {
  const provider = getInjectedProvider();
  if (!provider || typeof provider.on !== 'function') return null;
  provider.on('accountsChanged', handlers.onAccountsChanged as (...args: unknown[]) => void);
  provider.on('chainChanged', handlers.onChainChanged as (...args: unknown[]) => void);
  return () => {
    provider.removeListener?.('accountsChanged', handlers.onAccountsChanged as (...args: unknown[]) => void);
    provider.removeListener?.('chainChanged', handlers.onChainChanged as (...args: unknown[]) => void);
  };
}
