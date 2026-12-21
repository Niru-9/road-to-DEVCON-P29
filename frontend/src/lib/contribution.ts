import { parseEventLogs, type TransactionReceipt, encodeFunctionData, parseAbi, type Address, type Hex, type PublicClient } from 'viem';
import type { TransactionRequest } from '../types/index.ts';

const events = parseAbi(['event Contribution(uint256 indexed projectId, address indexed contributor, uint256 amount, uint256 contributorTotal)']);

export function confirmsGift(receipt: Pick<TransactionReceipt,'status'|'logs'>, contract:string, account:string,
  gift:{projectId:number; amount:bigint}) {
  return receipt.status==='success' && parseEventLogs({abi:events,logs:receipt.logs}).some(log=>
    log.address.toLowerCase()===contract.toLowerCase() &&
    log.args.contributor.toLowerCase()===account.toLowerCase() &&
    log.args.projectId===BigInt(gift.projectId) && log.args.amount===gift.amount);
}

const abi = parseAbi(['function contribute(uint256 projectId, bytes32[] proof) payable']);

export async function estimateContribution(
  client: Pick<PublicClient,'estimateContractGas'|'getGasPrice'|'getBalance'>,
  account: Address, address: Address, projectId: number, proof: Hex[], amount: bigint,
) {
  if (!Number.isSafeInteger(projectId) || projectId < 0 || amount <= 0n) {
    throw new Error('Invalid contribution.');
  }
  const call = { account, address, abi, functionName: 'contribute',
    args: [BigInt(projectId), proof], value: amount } as const;
  const [gas, price, funds] = await Promise.all([
    client.estimateContractGas(call), client.getGasPrice(), client.getBalance({address:account}),
  ]);
  const fee = gas * price;
  if (funds < amount + fee) throw new Error('Insufficient test ETH for the amount and estimated fee.');
  return { fee, data: encodeFunctionData(call) };
}

export function matchesReview(transaction: TransactionRequest, expected: {
  address: string; chainId: number; account: string; amount: bigint; data: string;
}) {
  return transaction.chainId === expected.chainId &&
    (!transaction.from || transaction.from.toLowerCase() === expected.account.toLowerCase()) &&
    transaction.to.toLowerCase() === expected.address.toLowerCase() &&
    transaction.data.toLowerCase() === expected.data.toLowerCase() &&
    transaction.value === expected.amount.toString();
}

// Only attribute gas to a wallet when its own transaction directly funded the round.
export function paidFee(receipt: {
  from:string; to:string|null; status:string; gasUsed:bigint; effectiveGasPrice:bigint;
}, account:string, contract:string) {
  if (receipt.status!=='success' || receipt.from.toLowerCase()!==account.toLowerCase() ||
      receipt.to?.toLowerCase()!==contract.toLowerCase()) return null;
  return receipt.gasUsed * receipt.effectiveGasPrice;
}
