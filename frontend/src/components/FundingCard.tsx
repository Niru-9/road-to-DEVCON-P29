import { ArrowUpRight } from 'lucide-react';

export function FundingCard({name,tag,count,direct,match,onOpen,final}:{
  id:number; name:string; tag:string; count:number; direct:string; match:string; onOpen:()=>void; final?:boolean
}) {
  return <button className="text-left border border-obsidian-border rounded-lg p-6 hover:border-pear" onClick={onOpen}>
    <span className="flex justify-between text-pear">{tag}<ArrowUpRight size={19}/></span>
    <h3 className="my-4 text-xl">{name}</h3>
    <p className="text-sm text-mist">{count} backers · {direct} ETH raised</p>
    <p className="text-sm text-mist">{final?'Final':'Estimated'} match · {match} ETH</p>
  </button>
}
