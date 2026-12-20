import { CONTRACT_ADDRESS, EXPLORER_URL } from '../config/contracts';
import type { NavigationPage } from '../types';

export function Footer({networkName}:{networkName:string;onNavigate:(page:NavigationPage)=>void}){
  return <footer className="border-t border-obsidian-border py-6 px-6 text-sm flex justify-between flex-wrap gap-3">
    <a href="?mode=round">Chorus · Funding round</a>
    {EXPLORER_URL && <a href={EXPLORER_URL+'/address/'+CONTRACT_ADDRESS} target="_blank" rel="noreferrer">{networkName} contract ↗</a>}
  </footer>
}
