import type { Project } from '../types';

export function units(wei: bigint) {
  return wei.toLocaleString('en-US') + ' wei';
}

// Same floor square root as the contract. One input represents one new wallet.
function sqrt(n:bigint) {
  if(n<2n) return n;
  let x=n;
  for(let y=(x+1n)/2n;y<x;y=(x+n/x)/2n) x=y;
  return x;
}

export type Scenario = Record<number, {amount:string; people:number}>;

export function projectMatches<T extends Pick<Project,'id'|'scoreWei'>>(projects:T[], pool:bigint, additions:Scenario) {
  const scores = projects.map(p=>{
    const entry = additions[p.id];
    const extra = entry?.amount ? BigInt(entry.amount)*BigInt(entry.people) : 0n;
    // Indexed scores are already perfect squares of the summed roots.
    const roots = sqrt(p.scoreWei) + (extra ? BigInt(entry.people)*sqrt(BigInt(entry.amount)) : 0n);
    return { project:p, extra, score:roots*roots };
  });
  const sum = scores.reduce((total,p)=>total+p.score,0n);
  return scores.map(p=>({...p, match:sum ? pool*p.score/sum : 0n}));
}

