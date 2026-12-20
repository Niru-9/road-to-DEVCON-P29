import { http, createConfig } from 'wagmi';
import { CHAIN, CHAIN_ID, RPC_URL } from './contracts';

/**
 * Kept for callers that use wagmi utilities. The application itself talks to
 * the injected wallet through viem so it does not require a provider wrapper.
 */
export const config = createConfig({
  chains: [CHAIN],
  transports: {
    [CHAIN_ID]: http(RPC_URL),
  },
});
