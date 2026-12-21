import { formatEther } from 'viem';
import { summaryEth } from './lib/format';
import { useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { ArrowUpRight, X } from 'lucide-react';
import { projectMatches } from './lib/projection';

const pair = [{id:0,scoreWei:0n},{id:1,scoreWei:0n}];
const pool = 10n ** 16n;
const eth = (amount:bigint) => summaryEth(amount) + ' test ETH';

export function Calculator() {
  const [counts, setCounts] = useState([1,4]);
  // Each group raises 0.01 test ETH. The choices split that into perfect squares.
  const rows = projectMatches(pair, pool, counts.map(people => ({
    people, amount: String(pool / BigInt(people)),
  })));
  return <Dialog.Root>
    <Dialog.Trigger className="outlineAction">Try an example <ArrowUpRight size={16}/></Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop className="shade"/>
      <Dialog.Popup className="example">
        <Dialog.Close aria-label="Close example"><X size={21}/></Dialog.Close>
        <Dialog.Title>Who gets the match?</Dialog.Title>
        <Dialog.Description>Each project raises 0.01 test ETH. A sponsor adds another 0.01 test ETH to share. Change the number of people giving to each project to see how the match changes.</Dialog.Description>
        {rows.map(({project,match},i) => <div className="choice" key={project.id}>
          <label>Project {i===0?'A':'B'} · test ETH
            <select aria-label={'Supporters for project '+(i===0?'A':'B')} value={counts[i]}
              onChange={e=>setCounts(counts.map((n,j)=>i===j ? Number(e.target.value):n))}>
              {[1,4,16,25,100].map(n=><option value={n} key={n}>{n} {n===1?'gift':'gifts'} of {formatEther(pool/BigInt(n))}</option>)}
            </select>
          </label>
          <span>From sponsor<strong aria-live="polite">{eth(match)}</strong></span>
        </div>)}
        <p aria-live="polite">{counts[0]===counts[1]?'Both projects have equal support and split the match equally.':
          'Project '+(counts[0]>counts[1]?'A':'B')+' earns more of the match because more people gave.'}</p>
        <footer><button onClick={()=>setCounts([1,4])}>Reset example</button><small>Illustration only. No money changes hands.</small></footer>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>;
}
