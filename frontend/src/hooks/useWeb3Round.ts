import { useCallback, useEffect, useRef, useState } from 'react';
import { confirmsGift, estimateContribution, matchesReview, paidFee } from '../lib/contribution';
import type { Address, Hash, Hex } from 'viem';
import * as api from '../api/client';
import {
  API_URL,
  CHAIN,
  CHAIN_ID,
  CONTRACT_ADDRESS,
  DEPLOYMENT_BLOCK,
  EXPLORER_URL,
  NETWORK_NAME,
  OPERATOR_ADDRESS,
  RPC_URL,
} from '../config/contracts';
import type { LocalTestBridge, WalletContext, WalletMode } from '../lib/wallet';
import {
  connectWallet as connectInjectedWallet,
  readProviderChainId,
  switchNetwork as switchProviderNetwork,
  walletAvailable,
  watchWalletChanges,
} from '../lib/wallet';
import type {
  ContributionRecord,
  EligibilityProof,
  Project,
  ResultsData,
  RoundSummary,
  TransactionRequest,
  VerifyData,
} from '../types';

export interface TxStatus {
  status: 'idle' | 'submitting' | 'pending' | 'confirmed' | 'failed';
  action?: string;
  hash?: string;
  error?: string;
}

export interface ActionResult {
  success: boolean;
  txHash?: string;
  error?: string;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function waitForIndex<T>(
  load: () => Promise<T>,
  ready: (value: T) => boolean,
  timeoutMs = 90_000,
): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      if (ready(await load())) return true;
    } catch {
      // API may be briefly unavailable while the indexer catches up.
    }
    await new Promise((resolve) => setTimeout(resolve, 1_500));
  }
  return false;
}

export function useWeb3Round() {
  const walletRef = useRef<WalletContext | null>(null);

  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [walletChainId, setWalletChainId] = useState<number | null>(null);
  const [walletMode, setWalletMode] = useState<WalletMode | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [walletError, setWalletError] = useState('');

  const [round, setRound] = useState<RoundSummary | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [contributions, setContributions] = useState<ContributionRecord[]>([]);
  const [results, setResults] = useState<ResultsData | null>(null);
  const [verify, setVerify] = useState<VerifyData | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState('');

  const [eligibility, setEligibility] = useState<EligibilityProof | null>(null);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const [eligibilityError, setEligibilityError] = useState('');

  const [receipts,setReceipts] = useState<{account:string; hash:string; projectId:number; amount:bigint}[]>([]);
  const [txStatus, setTxStatus] = useState<TxStatus>({ status: 'idle' });

  const proofVersion = useRef(0);
  const [balance,setBalance] = useState<{account:string; wei:bigint|null} | null>(null);
  const [balanceVersion,setBalanceVersion] = useState(0);
  const refreshBalance = useCallback(()=>setBalanceVersion(v=>v+1),[]);
  const correctNetwork = walletConnected && walletChainId === CHAIN_ID;

  useEffect(()=>{
    const context=walletRef.current;
    setBalance(null);
    if(!context || !correctNetwork) return;
    let current=true;
    context.publicClient.getBalance({address:context.account}).then(
      wei=>{if(current) setBalance({account:walletAddress,wei})},
      ()=>{if(current) setBalance({account:walletAddress,wei:null})},
    );
    return ()=>{current=false};
  },[walletAddress,correctNetwork,balanceVersion]);

  const refreshVersion=useRef(0);
  const refreshData = useCallback(async () => {
    const version=++refreshVersion.current;
    setDataLoading(true);
    setDataError('');
    try {
      const [roundData, resultsData, contributionRows] = await Promise.all([
        api.fetchRound(),
        api.fetchResults(),
        api.fetchContributions(),
      ]);
      if(version!==refreshVersion.current) return;
      if ([roundData, resultsData.round].some(r => r.chainId !== CHAIN_ID || r.address.toLowerCase() !== CONTRACT_ADDRESS.toLowerCase())) {
        throw new Error('The selected round does not match this network.');
      }
      // The /results payload recomputes from raw events and includes the
      // authoritative unique-contributor count, so prefer it for the summary.
      setRound({...roundData, uniqueContributors: resultsData.round.uniqueContributors});
      setResults(resultsData);
      setVerify({round:roundData.address, finalized:roundData.finalized, phase:roundData.phase,
        totalScoreWei:resultsData.round.totalScore.toString(), totalMatchAllocatedWei:resultsData.round.totalMatchAllocatedWei.toString(),
        matchingPoolWei:resultsData.round.matchingPoolWei.toString(), integrity:resultsData.integrity, formula:resultsData.formula});
      setContributions(contributionRows);
      const indexed = new Set(contributionRows.map(row=>row.txHash.toLowerCase()));
      setReceipts(previous=>previous.filter(item=>!indexed.has(item.hash.toLowerCase())));
      setProjects(resultsData.projects);
    } catch (error) {
      if(version===refreshVersion.current) setDataError(errorMessage(error));
    } finally {
      if(version===refreshVersion.current) setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshData();
    const onVisible=()=>{if(!document.hidden) void refreshData()};
    document.addEventListener('visibilitychange',onVisible);
    return ()=>document.removeEventListener('visibilitychange',onVisible);
  }, [refreshData]);

  const checkEligibility = useCallback(async (address?: string): Promise<EligibilityProof | null> => {
    const version = ++proofVersion.current;
    setEligibility(null);
    const target = address ?? walletRef.current?.account;
    if (!target) {
      setEligibility(null);
      setEligibilityError('Connect a wallet to check eligibility.');
      return null;
    }
    setEligibilityLoading(true);
    setEligibilityError('');
    try {
      const proof = await api.postEligibilityProof(target);
      if(version!==proofVersion.current) return null;
      setEligibility(proof);
      return proof;
    } catch (error) {
      if(version!==proofVersion.current) return null;
      setEligibility(null);
      setEligibilityError(errorMessage(error));
      return null;
    } finally {
      if(version===proofVersion.current) setEligibilityLoading(false);
    }
  }, []);

  const handleConnect = useCallback(async () => {
    setConnecting(true);
    setWalletError('');
    try {
      const context = await connectInjectedWallet();
      walletRef.current = context;
      setWalletAddress(context.account);
      setWalletConnected(true);
      setWalletMode(context.mode);
      const chainId = await readProviderChainId();
      setWalletChainId(chainId);
      if(chainId===CHAIN_ID) void checkEligibility(context.account);
    } catch (error) {
      walletRef.current = null;
      setWalletConnected(false);
      setWalletAddress('');
      setWalletError(errorMessage(error));
    } finally {
      setConnecting(false);
    }
  }, [checkEligibility]);

  const handleDisconnect = useCallback(() => {
    proofVersion.current++;
    setEligibilityLoading(false);
    setEligibilityError('');
    walletRef.current = null;
    setWalletConnected(false);
    setWalletAddress('');
    setWalletChainId(null);
    setWalletMode(null);
    setEligibility(null);
    setWalletError('');
    setTxStatus({ status: 'idle' });
  }, []);

  const handleSwitchNetwork = useCallback(async () => {
    setWalletError('');
    try {
      await switchProviderNetwork();
      setWalletChainId(await readProviderChainId());
      if (walletRef.current) await checkEligibility(walletRef.current.account);
    } catch (error) {
      setWalletError(errorMessage(error));
    }
  }, [checkEligibility]);

  useEffect(() => {
    return watchWalletChanges({
      onAccountsChanged: (accounts) => {
        if (!walletRef.current) return;
        if (!accounts.length) {
          handleDisconnect();
          return;
        }
        const account = accounts[0];
        setTxStatus({status:'idle'});
        setWalletAddress(account);
        setWalletConnected(true);
        if (walletRef.current) walletRef.current = { ...walletRef.current, account };
        void checkEligibility(account);
      },
      onChainChanged: (chainIdHex) => {
        setWalletChainId(Number.parseInt(chainIdHex, 16));
        if (walletRef.current && Number.parseInt(chainIdHex,16)===CHAIN_ID) void checkEligibility(walletRef.current.account);
      },
    }) ?? undefined;
  }, [checkEligibility, handleDisconnect]);

  const submitTransaction = useCallback(
    async (transaction: TransactionRequest, action: string, gift?: {projectId:number; amount:bigint}): Promise<ActionResult> => {
      const context = walletRef.current;
      if (!context) return { success: false, error: 'Connect a wallet before submitting a transaction.' };
      if (Number(transaction.chainId) !== CHAIN_ID) {
        return { success: false, error: `Transaction targets chain ${transaction.chainId}; this app is configured for ${CHAIN_ID}.` };
      }
      setTxStatus({ status: 'submitting', action });
      let hash: Hash;
      try {
        hash = await context.walletClient.sendTransaction({
          account: context.account,
          to: transaction.to as Address,
          data: transaction.data as Hex,
          value: BigInt(transaction.value),
          chain: CHAIN,
        });
      } catch (error) {
        const message = errorMessage(error);
        setTxStatus({ status: 'failed', action, error: message });
        return { success: false, error: message };
      }

      // A hash means "submitted", not "confirmed". Keep the pending state until
      // a receipt with success status is returned by the chain.
      setTxStatus({ status: 'pending', action, hash });
      try {
        const receipt = await context.publicClient.waitForTransactionReceipt({ hash, pollingInterval: 1_500, timeout: 120_000 });
        if (receipt.status !== 'success') throw new Error('Transaction reverted on-chain.');
        hash=receipt.transactionHash;
        // A wallet can replace or cancel the original transaction. Only show the
        // reviewed gift when the actual mined receipt contains its round event.
        if (gift) {
          const account=context.account.toLowerCase();
          if (!confirmsGift(receipt, CONTRACT_ADDRESS, account, gift)) {
            throw new Error('The receipt did not confirm the reviewed gift.');
          }
          setReceipts(previous=>[...previous,{account,hash,...gift}]);
        }
        if (walletRef.current?.account.toLowerCase()!==context.account.toLowerCase()) {
          return {success:true,txHash:hash};
        }
        setTxStatus({ status: 'confirmed', action, hash });
        refreshBalance();
        return { success: true, txHash: hash };
      } catch (error) {
        const message = errorMessage(error);
        if (walletRef.current?.account.toLowerCase()===context.account.toLowerCase()) {
          setTxStatus({ status: 'failed', action, hash, error: message });
        }
        return { success: false, txHash: hash, error: message };
      }
    },
    [refreshBalance],
  );

  const readReceiptFee = useCallback(async (hash:string)=>{
    const context=walletRef.current;
    if(!context || await readProviderChainId()!==CHAIN_ID) return null;
    const receipt=await context.publicClient.getTransactionReceipt({hash:hash as Hash});
    if(walletRef.current!==context || await readProviderChainId()!==CHAIN_ID) return null;
    return paidFee(receipt,context.account,CONTRACT_ADDRESS);
  },[]);

  const quoteContribution = useCallback(async (projectId:number,amountWei:bigint)=>{
    const context=walletRef.current;
    if(!context || !eligibility?.eligible || !eligibility.rootMatchesOnchain ||
       eligibility.address.toLowerCase()!==context.account.toLowerCase() ||
       await readProviderChainId()!==CHAIN_ID || amountWei<=0n) {
      throw new Error('Reconnect an eligible wallet on the selected network.');
    }
    const quote = await estimateContribution(context.publicClient, context.account,
      CONTRACT_ADDRESS, projectId, eligibility.proof as Hex[], amountWei);
    if (await readProviderChainId() !== CHAIN_ID || walletRef.current !== context) {
      throw new Error('Wallet changed. Review again.');
    }
    return quote;
  },[eligibility]);

  const contributeToProject = useCallback(
    async (projectId: number, amountWei: bigint): Promise<ActionResult> => {
      if (!walletConnected) return { success: false, error: 'Connect a wallet to contribute.' };
      if (!correctNetwork) return { success: false, error: `Switch your wallet to ${NETWORK_NAME} (${CHAIN_ID}) first.` };
      const phase = results?.round.phase ?? round?.phase;
      if (phase !== 'open') {
        return { success: false, error: `Contributions are only accepted while the round is open (current state: ${phase ?? 'unknown'}).` };
      }
      if (!eligibility?.eligible || !eligibility.rootMatchesOnchain) {
        return { success: false, error: 'Your wallet is not eligible for this round, or the eligibility root is not published on-chain.' };
      }
      if (amountWei <= 0n) return { success: false, error: 'Contribution amount must be greater than zero.' };

      if (eligibility.address.toLowerCase() !== walletAddress.toLowerCase()) return { success: false, error: 'Check eligibility for this wallet.' };
      setTxStatus({ status: 'submitting', action: `contribute to project ${projectId}` });
      try {
        const [prepared, quote] = await Promise.all([
          api.postContributeCalldata(walletAddress, projectId, amountWei),
          quoteContribution(projectId,amountWei),
        ]);
        if (!prepared.eligible || !prepared.transaction) {
          const detail = prepared.warnings.join(' ');
          throw new Error(detail || 'The indexer could not build a contribution transaction for this wallet.');
        }
        if (await readProviderChainId() !== CHAIN_ID ||
            walletRef.current?.account.toLowerCase() !== walletAddress.toLowerCase() ||
            !matchesReview(prepared.transaction, { address: CONTRACT_ADDRESS, chainId: CHAIN_ID,
              account: walletAddress, amount: amountWei, data: quote.data })) {
          throw new Error('The wallet, recipient or amount changed. Review your gift again.');
        }
        const submitted = await submitTransaction(prepared.transaction, `contribute to project ${projectId}`, {projectId,amount:amountWei});
        if (!submitted.success) return submitted;
        void refreshData();
        void waitForIndex(api.fetchContributions, rows=>rows.some(row=>row.txHash.toLowerCase()===submitted.txHash?.toLowerCase())).then(refreshData);
        return submitted;
      } catch (error) {
        const message = errorMessage(error);
        setTxStatus({ status: 'failed', action: `contribute to project ${projectId}`, error: message });
        return { success: false, error: message };
      }
    },
    [quoteContribution, correctNetwork, eligibility, refreshData, results, round, submitTransaction, walletAddress, walletConnected],
  );

  const withdrawProject = useCallback(
    async (projectId: number): Promise<ActionResult> => {
      if (!walletConnected) return { success: false, error: 'Connect the registered payout wallet to withdraw.' };
      if (!correctNetwork) return { success: false, error: `Switch your wallet to ${NETWORK_NAME} (${CHAIN_ID}) first.` };
      if (!results?.round.finalized) return { success: false, error: 'Withdrawals unlock only after the round is finalized.' };
      const project = projects.find((candidate) => candidate.id === projectId);
      if (!project) return { success: false, error: `Project ${projectId} is not registered in this round.` };
      if (project.withdrawn) return { success: false, error: 'This project has already withdrawn its payout.' };
      if (walletAddress.toLowerCase() !== project.payout.toLowerCase()) {
        return { success: false, error: `Only the registered payout address ${project.payout} can withdraw.` };
      }

      setTxStatus({ status: 'submitting', action: `withdraw project ${projectId}` });
      try {
        const detail = await api.fetchProjectDetail(projectId);
        if (!detail.withdrawTransaction) {
          throw new Error('The indexer reports no withdrawable payout for this project.');
        }
        const submitted = await submitTransaction(detail.withdrawTransaction, `withdraw project ${projectId}`);
        if (!submitted.success) return submitted;
        await waitForIndex(
          async () => (await api.fetchResults()).projects.find((candidate) => candidate.id === projectId)?.withdrawn ?? false,
          (withdrawn) => withdrawn === true,
        );
        await refreshData();
        return submitted;
      } catch (error) {
        const message = errorMessage(error);
        setTxStatus({ status: 'failed', action: `withdraw project ${projectId}`, error: message });
        return { success: false, error: message };
      }
    },
    [correctNetwork, projects, refreshData, results, submitTransaction, walletAddress, walletConnected],
  );

  return {
    // Configuration (all environment-driven; no sample values)
    config: {
      chainId: CHAIN_ID,
      networkName: NETWORK_NAME,
      contractAddress: CONTRACT_ADDRESS,
      operatorAddress: OPERATOR_ADDRESS,
      deploymentBlock: DEPLOYMENT_BLOCK,
      apiUrl: API_URL,
      rpcUrl: RPC_URL,
      explorerUrl: EXPLORER_URL,
    },
    // Data
    round,
    projects,
    contributions,
    results,
    verify,
    dataLoading,
    dataError,
    refreshData,
    // Wallet
    walletContext:walletRef.current,
    walletConnected,
    walletAddress,
    walletChainId,
    walletMode,
    correctNetwork,
    connecting,
    walletError,
    balance:balance?.account===walletAddress?balance.wei:undefined,
    refreshBalance,
    quoteContribution,
    readReceiptFee,
    walletAvailable: walletAvailable(),
    connectWallet: handleConnect,
    disconnectWallet: handleDisconnect,
    switchNetwork: handleSwitchNetwork,
    // Eligibility
    eligibility,
    eligibilityLoading,
    eligibilityError,
    checkEligibility,
    receipts,
    // Transactions
    txStatus,
    contributeToProject,
    withdrawProject,
  };
}

export type Web3Round = ReturnType<typeof useWeb3Round>;
export type { LocalTestBridge };
