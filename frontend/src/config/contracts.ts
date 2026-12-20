import { defineChain, parseAbi, type Address } from 'viem';

/**
 * Environment-driven network / contract configuration.
 *
 * Defaults describe the existing Sepolia deployment. To run against a local
 * Anvil rehearsal, supply VITE_* variables in frontend/.env.local (gitignored).
 * No sample round values live in this module.
 */

export const SEPOLIA_CHAIN_ID = 11155111;

function envString(name: keyof ImportMetaEnv, fallback: string): string {
  const value = import.meta.env[name];
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function requireAddress(name: keyof ImportMetaEnv, value: string, fallback: string): Address {
  const candidate = value || fallback;
  if (!/^0x[a-fA-F0-9]{40}$/.test(candidate)) {
    throw new Error(`${name} is not a valid 20-byte address: "${candidate}"`);
  }
  return candidate as Address;
}

export const CHAIN_ID = Number(envString('VITE_CHAIN_ID', String(SEPOLIA_CHAIN_ID)));
if (!Number.isInteger(CHAIN_ID) || CHAIN_ID <= 0) {
  throw new Error(`VITE_CHAIN_ID must be a positive integer, received "${CHAIN_ID}"`);
}

export const NETWORK_NAME = envString(
  'VITE_NETWORK_NAME',
  CHAIN_ID === SEPOLIA_CHAIN_ID ? 'Sepolia' : `Chain ${CHAIN_ID}`,
);
export const RPC_URL = envString(
  'VITE_RPC_URL',
  'https://ethereum-sepolia-rpc.publicnode.com',
);
export const API_URL = envString('VITE_API_URL', 'http://127.0.0.1:3001').replace(/\/$/, '');
export const EXPLORER_URL = envString('VITE_EXPLORER_URL', CHAIN_ID === SEPOLIA_CHAIN_ID ? 'https://sepolia.etherscan.io' : '').replace(/\/$/, '');

const SEPOLIA_ADDRESS = '0x634740A6D3334e23c24B22F73C01e69431d8310F';
const SEPOLIA_OPERATOR = '0x0d3477209913afFAF06CDe63Dd0F13f4C5728135';
const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';

const defaultContract = CHAIN_ID === SEPOLIA_CHAIN_ID ? SEPOLIA_ADDRESS : ZERO_ADDRESS;
const defaultOperator = CHAIN_ID === SEPOLIA_CHAIN_ID ? SEPOLIA_OPERATOR : ZERO_ADDRESS;

export const CONTRACT_ADDRESS = requireAddress(
  'VITE_CONTRACT_ADDRESS',
  envString('VITE_CONTRACT_ADDRESS', defaultContract),
  defaultContract,
);
export const OPERATOR_ADDRESS = requireAddress(
  'VITE_OPERATOR_ADDRESS',
  envString('VITE_OPERATOR_ADDRESS', defaultOperator),
  defaultOperator,
);
export const DEPLOYMENT_BLOCK = Number(envString('VITE_ROUND_START_BLOCK', '12024921'));

export const CHAIN = defineChain({
  id: CHAIN_ID,
  name: NETWORK_NAME,
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: { default: { http: [RPC_URL] } },
  ...(EXPLORER_URL
    ? { blockExplorers: { default: { name: 'Explorer', url: EXPLORER_URL } } }
    : {}),
});

/** Kept as an array for callers that expect multiple RPC fallbacks. */
export const RPC_URLS = [RPC_URL];

export const ROUND_CONFIG = {
  name: envString('VITE_ROUND_NAME', 'Quadratic Funding Round'),
  operator: OPERATOR_ADDRESS,
  contractAddress: CONTRACT_ADDRESS,
  deploymentBlock: DEPLOYMENT_BLOCK,
};

/** Must match the deployed QuadraticFundingRound contract (see backend/src/chain/abi.ts). */
export const QUADRATIC_FUNDING_ABI = parseAbi([
  'function startTime() view returns (uint64)',
  'function endTime() view returns (uint64)',
  'function eligibilityRoot() view returns (bytes32)',
  'function matchingPool() view returns (uint256)',
  'function totalContributions() view returns (uint256)',
  'function totalScore() view returns (uint256)',
  'function totalMatchAllocated() view returns (uint256)',
  'function unallocatedPool() view returns (uint256)',
  'function finalized() view returns (bool)',
  'function projectCount() view returns (uint256)',
  'function owner() view returns (address)',
  'function eligibilityLeaf(address account) pure returns (bytes32)',
  'function isEligible(address account, bytes32[] proof) view returns (bool)',
  'function scoreOf(uint256 projectId) view returns (uint256)',
  'function getProject(uint256 projectId) view returns (address payout, string name, string metadataURI, uint256 contributions, uint256 matchAmount, bool withdrawn)',
  'function registerProject(address payout, string name, string metadataURI) returns (uint256 projectId)',
  'function fundPool() payable',
  'function setEligibilityRoot(bytes32 newRoot)',
  'function reclaimUnallocatedPool()',
  'function finalize()',
  'function contribute(uint256 projectId, bytes32[] proof) payable',
  'function withdraw(uint256 projectId)',
  'event Contribution(uint256 indexed projectId, address indexed contributor, uint256 amount, uint256 contributorTotal)',
  'event MatchFinalized(uint256 indexed projectId, uint256 score, uint256 matchAmount)',
  'event Withdrawal(uint256 indexed projectId, address indexed payout, uint256 contributions, uint256 matchAmount)',
]);
