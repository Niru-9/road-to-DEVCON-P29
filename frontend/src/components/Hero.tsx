import { ArrowRight, BarChart3, Orbit } from 'lucide-react';
import { phaseLabel } from '../lib/format';
import type { NavigationPage, RoundPhase } from '../types';

const waves = Array.from({length: 90}, (_, i) => {
  const t = i / 89;
  return <path key={i} d={`M-30 ${290+t*120} C160 ${420-430*t} 180 ${-210+880*t} 407 ${185+70*t} S635 ${550-720*t} 835 ${65+335*t}`} />
});

export function Hero({onNavigate, networkName, phase, demo}: {
  onNavigate: (page: NavigationPage) => void;
  networkName: string;
  phase?: RoundPhase;
  demo?: boolean;
}) {
  return <section className="hero">
    <svg aria-hidden="true" viewBox="0 0 800 450" preserveAspectRatio="none">
      <defs><linearGradient id="sound">
        {['#9383ff00','#9374ff','#c4a5ff','#ffb5df','#8b78ff','#78ddff'].map((color,i)=>
          <stop key={color} offset={i/5} stopColor={color}/>)}
      </linearGradient></defs>
      <g fill="none" stroke="url(#sound)" strokeWidth="1.45">{waves}</g>
    </svg>
    <div className="wrap relative">
      <div className="eyebrow"><Orbit size={16}/> {networkName} · {demo ? 'Demo round' : phase ? phaseLabel(phase) : 'Quadratic funding'}</div>
      <h1>Fund public goods.<br/><em>Amplify every voice.</em></h1>
      <p>Support Ethereum education across India. Quadratic funding gives projects with more individual backers a larger share of the matching pool for the same amount raised.</p>
      <div className="flex gap-3 flex-wrap">
        <button className="primary" onClick={()=>onNavigate('rounds')}>Explore projects <ArrowRight size={17}/></button>
        <button className="secondary" onClick={()=>onNavigate('results')}><BarChart3 size={17}/> View results</button>
      </div>
    </div>
  </section>
}
