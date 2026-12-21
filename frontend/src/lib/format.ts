import { formatEther, parseEther } from 'viem';
import type { RoundPhase } from '../types';

/** Summaries only. Use exact wei for payment, review and receipts. */
export function summaryEth(wei: bigint): string {
  const unit = 10_000_000_000n; // one hundred-millionth of an ETH
  if (wei % unit === 0n) return formatEther(wei);
  if (wei < unit) return '<0.00000001';
  return '≈' + formatEther(((wei + unit / 2n) / unit) * unit);
}

/** Display-only conversion from exact wei. Never use the result for transaction amounts. */
export function weiToEthString(wei: bigint, decimals = 6): string {
  if (wei > 0n && wei < 10n ** BigInt(18-decimals)) return formatEther(wei);
  const [whole, fraction = ''] = formatEther(wei).split('.');
  const trimmed = fraction.slice(0, decimals).replace(/0+$/, '');
  return trimmed ? `${whole}.${trimmed}` : whole;
}

/**
 * Parse a user-entered ETH amount into exact wei using viem's string parser.
 * No floating-point arithmetic is involved in the value that is submitted.
 */
export function parseAmountToWei(value: string): bigint {
  const trimmed = value.trim();
  if ((trimmed.split('.')[1]?.length ?? 0) > 18) throw new Error('Use at most 18 decimal places.');
  if (!/^\d+(?:\.\d+)?$/.test(trimmed)) {
    throw new Error('Enter a valid ETH amount using digits and at most one decimal point.');
  }
  try {
    const wei = parseEther(trimmed);
    if (wei <= 0n) throw new Error('Amount must be greater than zero.');
    return wei;
  } catch (error) {
    if (error instanceof Error && error.message.includes('Amount must')) throw error;
    throw new Error('Amount has too many decimal places for wei precision.');
  }
}

export function shortAddress(address?: string | null): string {
  return address ? `${address.slice(0, 6)}...${address.slice(-4)}` : '—';
}

export function phaseLabel(phase: RoundPhase | undefined): string {
  switch (phase) {
    case 'scheduled':
      return 'Scheduled';
    case 'open':
      return 'Open for contributions';
    case 'awaiting-finalization':
      return 'Ended — awaiting finalization';
    case 'finalized':
      return 'Finalized';
    default:
      return 'Unknown';
  }
}

export function explorerAddressUrl(address: string, explorer: string): string | null {
  return explorer ? `${explorer}/address/${address}` : null;
}

export function explorerTxUrl(hash: string, explorer: string): string | null {
  return explorer ? `${explorer}/tx/${hash}` : null;
}
