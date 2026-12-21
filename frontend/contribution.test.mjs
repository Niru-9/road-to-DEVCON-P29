import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeFunctionData, parseAbi } from 'viem';
import { estimateContribution, matchesReview, paidFee } from './src/lib/contribution.ts';
import { summaryEth, parseAmountToWei } from './src/lib/format.ts';

const account = '0x1111111111111111111111111111111111111111';
const address = '0x2222222222222222222222222222222222222222';
const amount = 1000000000000000n;
const proof = ['0x' + 'ab'.repeat(32)];
const client = {
  estimateContractGas: async call => {
    assert.equal(call.account,account);
    assert.equal(call.address,address);
    assert.equal(call.value,amount);
    return 50000n;
  },
  getGasPrice: async () => 1000000000n,
  getBalance: async () => amount * 2n,
};

test('test ETH input preserves wei and rejects invalid amounts',()=>{
  assert.equal(parseAmountToWei('0.001'),amount);
  assert.equal(parseAmountToWei('0.000000000000000001'),1n);
  for (const v of ['0','-1','','1e2','0.0000000000000000001']) assert.throws(()=>parseAmountToWei(v));
});
test('network quote and contribution arguments, no wallet submission',async()=>{
  const result = await estimateContribution(client,account,address,3,proof,amount);
  assert.equal(result.fee,50000000000000n);
  const call = decodeFunctionData({abi:parseAbi(['function contribute(uint256,bytes32[]) payable']),data:result.data});
  assert.deepEqual(call.args,[3n,proof]);
});
test('insufficient balance for gas blocks review',async()=>{
  await assert.rejects(estimateContribution({...client,getBalance:async()=>amount},account,address,3,proof,amount),/Insufficient/);
});
test('only the reviewed network, account, contract, amount and project are accepted',async()=>{
  const {data} = await estimateContribution(client,account,address,3,proof,amount);
  const expected = {account,address,chainId:11155111,data,amount};
  const tx = {from:account,to:address,chainId:11155111,data,value:amount.toString()};
  assert.equal(matchesReview(tx,expected),true);
  const other = await estimateContribution(client,account,address,2,proof,amount);
  for (const change of [{chainId:1},{from:address},{to:account},{data:other.data},{value:'1'}]) {
    assert.equal(matchesReview({...tx,...change},expected),false);
  }
});

test('actual fees use receipt gas and exclude unrelated payers',()=>{
  const receipt={from:account,to:address,status:'success',gasUsed:588982n,effectiveGasPrice:1500020032n};
  assert.equal(paidFee(receipt,account,address),883484798487424n);
  assert.equal(paidFee(receipt,address,address),null);
  assert.equal(paidFee({...receipt,to:null},account,address),null);
  assert.equal(paidFee({...receipt,status:'reverted'},account,address),null);
});

test('ETH summaries distinguish exact values, tiny gifts and rounded matches',()=>{
  assert.equal(summaryEth(0n),'0');
  assert.equal(summaryEth(1n),'<0.00000001');
  assert.equal(summaryEth(100000000000000n),'0.0001');
  assert.equal(summaryEth(666666686268639n),'≈0.00066667');
  assert.equal(summaryEth(333333313731360n),'≈0.00033333');
  assert.equal(summaryEth(999999999999999999n),'≈1');
  assert.equal(summaryEth(123456789123456789123456789n),'≈123456789.12345679');
});
