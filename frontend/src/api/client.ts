import { API_URL, CHAIN_ID, CONTRACT_ADDRESS } from '../config/contracts';
import { weiToEthString } from '../lib/format';
import type {
  ContributionRecord,
  EligibilityProof,
  Integrity,
  Project,
  ResultsData,
  RoundSummary,
  TransactionRequest,
  VerifyData,
} from '../types';

type Raw = Record<string, any>;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      signal: init?.signal ?? AbortSignal.timeout(9000),
      headers: init?.body ? { 'Content-Type': 'application/json', ...init.headers } : init?.headers,
    });
  } catch (error) {
    throw new ApiError(
      0,
      'api_unavailable',
      `Cannot reach the indexer API at ${API_URL}. ${error instanceof Error ? error.message : ''}`.trim(),
    );
  }

  let payload: Raw;
  try {
    payload = (await response.json()) as Raw;
  } catch {
    throw new ApiError(response.status, 'invalid_json', `API returned non-JSON content (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    const error = payload?.error ?? {};
    throw new ApiError(
      response.status,
      String(error.code ?? 'api_error'),
      String(error.message ?? response.statusText),
    );
  }
  return payload as T;
}

function toBig(value: unknown): bigint {
  if (typeof value === 'bigint') return value;
  if (typeof value === 'number' || typeof value === 'string') {
    try {
      return BigInt(value);
    } catch {
      return 0n;
    }
  }
  return 0n;
}

function toIntegrity(raw: Raw | undefined): Integrity {
  return {
    ok: Boolean(raw?.ok),
    checks: (raw?.checks ?? {}) as Record<string, boolean | null>,
    warnings: Array.isArray(raw?.warnings) ? raw.warnings.map(String) : [],
    checkedAt: String(raw?.checkedAt ?? ''),
  };
}

function roundFromApi(raw: Raw): RoundSummary {
  const pool = toBig(raw.matchingPoolWei);
  const contributions = toBig(raw.totalContributionsWei);
  const allocated = toBig(raw.totalMatchAllocatedWei);
  const dust = toBig(raw.unallocatedPoolWei);
  return {
    address: String(raw.address ?? CONTRACT_ADDRESS),
    chainId: Number(raw.chainId ?? CHAIN_ID),
    name: String(raw.name ?? 'Quadratic Funding Round'),
    operator: raw.operator ? String(raw.operator) : null,
    startTime: raw.startTime === null || raw.startTime === undefined ? null : Number(raw.startTime),
    endTime: raw.endTime === null || raw.endTime === undefined ? null : Number(raw.endTime),
    startTimeIso: raw.startTimeIso ?? null,
    endTimeIso: raw.endTimeIso ?? null,
    finalized: Boolean(raw.finalized),
    phase: (raw.phase ?? 'open') as RoundSummary['phase'],
    matchingPoolWei: pool,
    totalContributionsWei: contributions,
    totalScore: toBig(raw.totalScoreWei ?? raw.totalScore),
    totalMatchAllocatedWei: allocated,
    unallocatedPoolWei: dust,
    uniqueContributors: Number(raw.uniqueContributors ?? 0),
    projectCount: Number(raw.projectCount ?? 0),
    eligibilityRoot: raw.eligibilityRoot ? String(raw.eligibilityRoot) : null,
    matchingPoolEth: weiToEthString(pool),
    totalContributionsEth: weiToEthString(contributions),
    totalMatchAllocatedEth: weiToEthString(allocated),
    unallocatedPoolEth: weiToEthString(dust),
  };
}

function projectFromApi(raw: Raw): Project {
  const id = Number(raw.onchainId ?? raw.id ?? 0);
  const contributions = toBig(raw.contributionsWei);
  const match = toBig(raw.matchWei);
  const payoutTotal = toBig(raw.totalPayoutWei ?? contributions + match);
  const metadataUri = String(raw.metadataUri ?? raw.metadataURI ?? '');
  return {
    id,
    payout: String(raw.payout ?? ''),
    name: String(raw.name ?? `Project #${id}`),
    metadataUri,
    contributionsWei: contributions,
    matchWei: match,
    scoreWei: toBig(raw.scoreWei),
    totalPayoutWei: payoutTotal,
    contributorCount: Number(raw.uniqueContributors ?? raw.contributorCount ?? 0),
    matchSource: raw.matchSource === 'onchain' ? 'onchain' : 'computed',
    withdrawn: Boolean(raw.withdrawn),
    withdrawnAmounts: raw.withdrawnAmounts ?? null,
    onchain: {
      scoreWei: raw.onchain?.scoreWei ?? null,
      matchWei: raw.onchain?.matchWei ?? null,
    },
    contributors: Array.isArray(raw.contributors)
      ? raw.contributors.map((c: Raw) => ({ address: String(c.address), amountWei: String(c.amountWei) }))
      : [],
    contributionsEth: weiToEthString(contributions),
    matchEth: weiToEthString(match),
    totalPayoutEth: weiToEthString(payoutTotal),
    scoreDisplay: weiToEthString(toBig(raw.scoreWei), 4),
    category: 'Registered project',
    tag: `ID #${id}`,
    description: /^https?:/.test(metadataUri) ? metadataUri : 'Payout wallet · ' + String(raw.payout),
    gradientClass: `mesh-card-gradient-${(id % 3) + 1}`,
  };
}

function transactionFromApi(raw: Raw | null | undefined): TransactionRequest | null {
  if (!raw) return null;
  return {
    chainId: Number(raw.chainId),
    to: String(raw.to),
    from: raw.from ? String(raw.from) : undefined,
    data: String(raw.data),
    value: String(raw.value ?? '0'),
    description: String(raw.description ?? ''),
    submittedBy: (raw.submittedBy ?? 'anyone') as TransactionRequest['submittedBy'],
  };
}

const roundPath = (address = CONTRACT_ADDRESS) => `/api/v1/rounds/${address}`;

export async function fetchHealth(): Promise<{ status: string }> {
  return request<{ status: string }>('/health');
}

export async function fetchRound() {
  const payload = await request<Raw>(roundPath());
  return { ...roundFromApi(payload.data), block: Number(payload.data.indexer?.lastIndexedBlock), syncFailed: payload.data.indexer?.latestRun?.status === 'error' };
}

export async function fetchProjects(): Promise<Project[]> {
  const payload = await request<Raw>(`${roundPath()}/projects?limit=100`);
  return (payload.data ?? []).map((row: Raw) => projectFromApi(row));
}

export async function fetchContributions(): Promise<ContributionRecord[]> {
  const payload = await request<Raw>(`${roundPath()}/contributions?limit=200`);
  return (payload.data ?? []).map((row: Raw) => ({
    projectId: Number(row.projectId),
    contributor: String(row.contributor),
    amountWei: String(row.amountWei),
    amountEth: String(row.amountEth),
    txHash: String(row.txHash),
    logIndex: Number(row.logIndex),
    blockNumber: Number(row.blockNumber),
    blockTimestampIso: row.blockTimestampIso ?? null,
  }));
}

export async function fetchResults(): Promise<ResultsData> {
  const payload = await request<Raw>(`${roundPath()}/results`);
  const data = payload.data ?? {};
  return {
    round: roundFromApi(data.round ?? {}),
    projects: (data.projects ?? []).map((row: Raw) => projectFromApi(row)),
    integrity: toIntegrity(data.integrity),
    formula: {
      score: String(data.formula?.score ?? ''),
      match: String(data.formula?.match ?? ''),
      notes: Array.isArray(data.formula?.notes) ? data.formula.notes.map(String) : [],
    },
    generatedAt: String(data.generatedAt ?? ''),
  };
}

export async function fetchVerify(): Promise<VerifyData> {
  const payload = await request<Raw>(`${roundPath()}/results/verify`);
  const data = payload.data ?? {};
  return {
    round: String(data.round ?? CONTRACT_ADDRESS),
    finalized: Boolean(data.finalized),
    phase: (data.phase ?? 'open') as VerifyData['phase'],
    totalScoreWei: String(data.totalScoreWei ?? '0'),
    totalMatchAllocatedWei: String(data.totalMatchAllocatedWei ?? '0'),
    matchingPoolWei: String(data.matchingPoolWei ?? '0'),
    integrity: toIntegrity(data.integrity),
    formula: {
      score: String(data.formula?.score ?? ''),
      match: String(data.formula?.match ?? ''),
      notes: Array.isArray(data.formula?.notes) ? data.formula.notes.map(String) : [],
    },
  };
}

export async function fetchProjectDetail(projectId: number): Promise<{
  project: Project;
  finalized: boolean;
  phase: string;
  withdrawTransaction: TransactionRequest | null;
}> {
  const payload = await request<Raw>(`${roundPath()}/projects/${projectId}`);
  return {
    project: projectFromApi(payload.data ?? {}),
    finalized: Boolean(payload.round?.finalized),
    phase: String(payload.round?.phase ?? ''),
    withdrawTransaction: transactionFromApi(payload.withdrawTransaction),
  };
}

export async function fetchEligibilityRoot(): Promise<{ root: string | null; onchainRoot: string | null }> {
  const payload = await request<Raw>(`${roundPath()}/eligibility/root`);
  return {
    root: payload.data?.root ? String(payload.data.root) : null,
    onchainRoot: payload.data?.onchainRoot ? String(payload.data.onchainRoot) : null,
  };
}

export async function postEligibilityProof(address: string): Promise<EligibilityProof> {
  const payload = await request<Raw>(`${roundPath()}/eligibility/proof`, {
    method: 'POST',
    body: JSON.stringify({ address }),
  });
  const data = payload.data ?? {};
  return {
    address: String(data.address ?? address),
    eligible: Boolean(data.eligible),
    root: String(data.root ?? ''),
    leaf: String(data.leaf ?? ''),
    proof: Array.isArray(data.proof) ? data.proof.map(String) : [],
    leafCount: Number(data.leafCount ?? 0),
    onchainRoot: data.onchainRoot ? String(data.onchainRoot) : null,
    rootMatchesOnchain: Boolean(data.rootMatchesOnchain),
    warnings: Array.isArray(data.warnings) ? data.warnings.map(String) : [],
  };
}

export async function postContributeCalldata(
  address: string,
  projectId: number,
  amountWei: bigint,
): Promise<{ eligible: boolean; transaction: TransactionRequest | null; warnings: string[] }> {
  const payload = await request<Raw>(`${roundPath()}/contribute/calldata`, {
    method: 'POST',
    body: JSON.stringify({ address, projectId, amountWei: amountWei.toString() }),
  });
  const data = payload.data ?? {};
  return {
    eligible: Boolean(data.eligible),
    transaction: transactionFromApi(data.transaction),
    warnings: Array.isArray(data.warnings) ? data.warnings.map(String) : [],
  };
}

export async function postVerifyProof(
  address: string,
  proof: string[],
  root?: string | null,
): Promise<{ valid: boolean; rootSource: string | null; warnings: string[] }> {
  const payload = await request<Raw>(`${roundPath()}/eligibility/verify`, {
    method: 'POST',
    body: JSON.stringify({ address, proof, ...(root ? { root } : {}) }),
  });
  return {
    valid: Boolean(payload.data?.valid),
    rootSource: payload.data?.rootSource ? String(payload.data.rootSource) : null,
    warnings: payload.data?.reason ? [String(payload.data.reason)] : [],
  };
}
