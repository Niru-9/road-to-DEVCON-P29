import { summaryEth } from './lib/format';
import type { Project } from './types';

export function FundingSummary({project:p}:{project:Project}){
  const final=p.matchSource==='onchain';
  return <section className="fundingSummary" aria-label="Project funding">
    <div><span>Direct contributions</span><strong>{summaryEth(p.contributionsWei)} test ETH</strong></div>
    <div><span>{final?'Final match':'Estimated match'}</span><strong>{summaryEth(p.matchWei)} test ETH</strong></div>
    <div><span>{final?'Project total':'Estimated project total'}</span><strong>{summaryEth(p.totalPayoutWei)} test ETH</strong></div>
    {!final && <small>{p.matchWei===0n && p.contributionsWei===0n
      ? 'Matching begins when this project receives its first contribution.'
      : 'The project’s share of the pool can change until the round closes.'}</small>}
  </section>;
}
