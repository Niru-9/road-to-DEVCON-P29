/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CONTRIBUTORS_ONLY?: string;
  readonly VITE_CHAIN_ID?: string;
  readonly VITE_NETWORK_NAME?: string;
  readonly VITE_RPC_URL?: string;
  readonly VITE_CONTRACT_ADDRESS?: string;
  readonly VITE_OPERATOR_ADDRESS?: string;
  readonly VITE_ROUND_START_BLOCK?: string;
  readonly VITE_API_URL?: string;
  readonly VITE_ROUND_NAME?: string;
  readonly VITE_EXPLORER_URL?: string;
  readonly VITE_LOCAL_TEST_MODE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
