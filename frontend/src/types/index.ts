export type NavigationPage = 'home' | 'rounds' | 'results' | 'eligibility' | 'withdraw' | 'operator';

export type RoundPhase = 'scheduled' | 'open' | 'awaiting-finalization' | 'finalized';
export type MatchSource = 'onchain' | 'computed';

export interface ContributorBreakdown {
  address: string;
  amountWei: string;
}

export interface Project {
  id: number;
  payout: string;
  name: string;
  metadataUri: string;
  /** Exact wei from indexed events / on-chain reads. */
  contributionsWei: bigint;
  matchWei: bigint;
  scoreWei: bigint;
  totalPayoutWei: bigint;
  contributorCount: number;
  matchSource: MatchSource;
  withdrawn: boolean;
  withdrawnAmounts: { contributionsWei: string; matchWei: string } | null;
  onchain: { scoreWei: string | null; matchWei: string | null };
  contributors: ContributorBreakdown[];
  /** Display-only strings derived from the exact wei values above. */
  contributionsEth: string;
  matchEth: string;
  totalPayoutEth: string;
  scoreDisplay: string;
  /** Neutral UI metadata; never presented as on-chain data. */
  category: string;
  tag: string;
  description: string;
  gradientClass: string;
}

export interface RoundSummary {
  address: string;
  chainId: number;
  name: string;
  operator: string | null;
  startTime: number | null;
  endTime: number | null;
  startTimeIso: string | null;
  endTimeIso: string | null;
  finalized: boolean;
  phase: RoundPhase;
  matchingPoolWei: bigint;
  totalContributionsWei: bigint;
  totalScore: bigint;
  totalMatchAllocatedWei: bigint;
  unallocatedPoolWei: bigint;
  uniqueContributors: number;
  projectCount: number;
  eligibilityRoot: string | null;
  matchingPoolEth: string;
  totalContributionsEth: string;
  totalMatchAllocatedEth: string;
  unallocatedPoolEth: string;
}

export interface ContributionRecord {
  projectId: number;
  contributor: string;
  amountWei: string;
  amountEth: string;
  txHash: string;
  logIndex: number;
  blockNumber: number;
  blockTimestampIso: string | null;
}

export interface Integrity {
  ok: boolean;
  checks: Record<string, boolean | null>;
  warnings: string[];
  checkedAt: string;
}

export interface ResultsData {
  round: RoundSummary;
  projects: Project[];
  integrity: Integrity;
  formula: { score: string; match: string; notes: string[] };
  generatedAt: string;
}

export interface VerifyData {
  round: string;
  finalized: boolean;
  phase: RoundPhase;
  totalScoreWei: string;
  totalMatchAllocatedWei: string;
  matchingPoolWei: string;
  integrity: Integrity;
  formula: { score: string; match: string; notes: string[] };
}

export interface EligibilityProof {
  address: string;
  eligible: boolean;
  root: string;
  leaf: string;
  proof: string[];
  leafCount: number;
  onchainRoot: string | null;
  rootMatchesOnchain: boolean;
  warnings: string[];
}

export interface TransactionRequest {
  chainId: number;
  to: string;
  from?: string;
  data: string;
  value: string;
  description: string;
  submittedBy: 'operator' | 'project-payout' | 'anyone';
}
