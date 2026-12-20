import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { QuadraticDrawer } from './components/QuadraticDrawer';

import { ExplorePage } from './pages/ExplorePage';
import { ResultsPage } from './pages/ResultsPage';
import { EligibilityPage } from './pages/EligibilityPage';
import { WithdrawPage } from './pages/WithdrawPage';
import { OperatorPage } from './pages/OperatorPage';

import { useWeb3Round } from './hooks/useWeb3Round';
import type { NavigationPage, Project } from './types';

export const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<NavigationPage>('home');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const round = useWeb3Round();

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') as NavigationPage;
      if (['home', 'rounds', 'results', 'eligibility', 'withdraw', 'operator'].includes(hash)) {
        setCurrentPage(hash);
      }
    };
    if (window.location.hash) handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (page: NavigationPage) => {
    if (page === 'home') { window.location.assign('?mode=round'); return; }
    setCurrentPage(page);
    window.location.hash = page;
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleConfirmContribution = async (projectId: number, amountWei: bigint) => {
    return round.contributeToProject(projectId, amountWei);
  };

  const tx = round.txStatus;

  return (
    <div className="min-h-screen flex flex-col bg-obsidian-deep text-canvas font-sans selection:bg-cornflower selection:text-obsidian-deep">
      <Navbar
        currentPage={currentPage}
        onNavigate={navigateTo}
        walletConnected={round.walletConnected}
        walletAddress={round.walletAddress}
        networkName={round.config.networkName}
        chainId={round.config.chainId}
        walletChainId={round.walletChainId}
        correctNetwork={round.correctNetwork}
        walletError={round.walletError}
        connecting={round.connecting}
        walletAvailable={round.walletAvailable}
        onConnectWallet={round.connectWallet}
        onDisconnectWallet={round.disconnectWallet}
        onSwitchNetwork={round.switchNetwork}
      />

      {(round.dataError || round.walletError) && (
        <div className="w-full bg-rose-950/60 border-b border-rose-500/30 text-rose-200 text-xs px-6 py-3 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            {round.dataError
              ? `Indexer API unavailable: ${round.dataError}`
              : `Wallet/network: ${round.walletError}`}
          </span>
        </div>
      )}

      {tx.status === 'pending' && (
        <div className="w-full bg-cornflower/15 border-b border-cornflower/30 text-canvas text-xs px-6 py-3 flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-cornflower" />
          <span>
            {tx.action} submitted (hash {tx.hash?.slice(0, 12)}…). Waiting for an on-chain receipt before marking it confirmed.
          </span>
        </div>
      )}
      {tx.status === 'failed' && (
        <div className="w-full bg-rose-950/60 border-b border-rose-500/30 text-rose-200 text-xs px-6 py-3 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            {tx.hash ? `Transaction ${tx.hash.slice(0, 12)}… failed: ` : 'Transaction failed: '}
            {tx.error}
          </span>
        </div>
      )}
      {tx.status === 'confirmed' && (
        <div className="w-full bg-emerald-950/40 border-b border-emerald-500/30 text-emerald-200 text-xs px-6 py-3 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{tx.action} confirmed on-chain (hash {tx.hash?.slice(0, 12)}…).</span>
        </div>
      )}

      <main className="flex-1">
        {(currentPage === 'home' || currentPage === 'rounds') && (
          <ExplorePage
            projects={round.projects}
            dataLoading={round.dataLoading}
            onSelectProject={(p) => setSelectedProject(p)}
          />
        )}

        {currentPage === 'results' && (
          <ResultsPage
            projects={round.projects}
            summary={round.round}
            results={round.results}
            verify={round.verify}
            contributions={round.contributions}
            apiUrl={round.config.apiUrl}
            contractAddress={round.config.contractAddress}
            dataLoading={round.dataLoading}
            onRefresh={round.refreshData}
          />
        )}

        {currentPage === 'eligibility' && (
          <EligibilityPage
            currentAddress={round.walletAddress}
            eligibility={round.eligibility}
            loading={round.eligibilityLoading}
            error={round.eligibilityError}
            onCheckEligibility={(addr) => round.checkEligibility(addr)}
          />
        )}

        {currentPage === 'withdraw' && (
          <WithdrawPage
            projects={round.projects}
            summary={round.round}
            results={round.results}
            walletConnected={round.walletConnected}
            walletAddress={round.walletAddress}
            correctNetwork={round.correctNetwork}
            networkName={round.config.networkName}
            chainId={round.config.chainId}
            txStatus={round.txStatus}
            onConnectWallet={round.connectWallet}
            onSwitchNetwork={round.switchNetwork}
            onWithdraw={(id) => round.withdrawProject(id)}
          />
        )}

        {currentPage === 'operator' && (
          <OperatorPage
            summary={round.round}
            projects={round.projects}
            config={round.config}
            walletAddress={round.walletAddress}
            correctNetwork={round.correctNetwork}
          />
        )}
      </main>

      <Footer onNavigate={navigateTo} networkName={round.config.networkName} />

      <QuadraticDrawer
        project={selectedProject}
        walletConnected={round.walletConnected}
        walletAddress={round.walletAddress}
        networkName={round.config.networkName}
        correctNetwork={round.correctNetwork}
        phase={round.round?.phase}
        eligibility={round.eligibility}
        eligibilityLoading={round.eligibilityLoading}
        txStatus={round.txStatus}
        explorerUrl={round.config.explorerUrl}
        onClose={() => setSelectedProject(null)}
        onConfirmContribution={handleConfirmContribution}
        onConnectWallet={round.connectWallet}
        onSwitchNetwork={round.switchNetwork}
      />
    </div>
  );
};

export default App;
