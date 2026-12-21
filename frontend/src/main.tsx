import React, { lazy, Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/dm-sans/wght.css';
import '@fontsource-variable/newsreader/wght.css';
import '@fontsource-variable/newsreader/wght-italic.css';
import './styles/globals.css';
import './styles/round.css';
import { Dashboard } from './Dashboard';

const Contributor = lazy(() => import('./Contributor'));
const WalletApp = lazy(() => import('./App'));
const mode = new URLSearchParams(location.search).get('mode');
const wallet = import.meta.env.VITE_CONTRIBUTORS_ONLY !== 'true' &&
  (mode === 'live' || (!mode && import.meta.env.VITE_LOCAL_TEST_MODE === 'true'));

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Suspense fallback={<p role="status" className="appLoading">Opening Chorus…</p>}>
      {location.pathname.replace(/\/$/, '') === '/app' ? <Contributor /> : wallet ? <WalletApp /> : <Dashboard />}
    </Suspense>
  </React.StrictMode>
);
