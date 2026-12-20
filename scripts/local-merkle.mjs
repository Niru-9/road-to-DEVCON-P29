import { keccak256, encodeAbiParameters, parseAbiParameters } from '../backend/node_modules/viem/_esm/index.js';

function leaf(addr) {
  return keccak256(encodeAbiParameters(parseAbiParameters('address'), [addr]));
}
function hashPair(a, b) {
  const [left, right] = BigInt(a) < BigInt(b) ? [a, b] : [b, a];
  return keccak256(('0x' + left.slice(2) + right.slice(2)));
}
function buildMerkle(addresses) {
  const leaves = addresses.map(a => ({ addr: a.toLowerCase(), leaf: leaf(a) }));
  leaves.sort((a,b)=> (BigInt(a.leaf) < BigInt(b.leaf) ? -1 : 1));
  const layers = [leaves.map(x=>x.leaf)];
  while (layers[layers.length-1].length > 1) {
    const prev = layers[layers.length-1];
    const next = [];
    for (let i=0;i<prev.length;i+=2){
      if (i+1===prev.length) next.push(prev[i]);
      else next.push(hashPair(prev[i], prev[i+1]));
    }
    layers.push(next);
  }
  const root = layers[layers.length-1][0];
  const proofs = {};
  for (let i=0;i<leaves.length;i++){
    let idx=i; const proof=[];
    for (let l=0;l<layers.length-1;l++){
      const layer=layers[l];
      const pair = idx % 2 === 0 ? idx+1 : idx-1;
      if (pair < layer.length) proof.push(layer[pair]);
      idx = Math.floor(idx/2);
    }
    proofs[leaves[i].addr]=proof;
  }
  return { root, proofs, leaves: leaves.map(x=>x.addr) };
}

const mode = process.argv[2];
if (mode === 'root') {
  const addresses = process.argv.slice(3);
  const { root } = buildMerkle(addresses);
  console.log(root);
} else if (mode === 'proof') {
  const target = process.argv[3].toLowerCase();
  const addresses = process.argv.slice(4);
  const { proofs } = buildMerkle(addresses);
  const p = proofs[target];
  if (!p) { console.error('not found'); process.exit(2); }
  // print as cast-friendly array [0x..,0x..]
  console.log('[' + p.join(',') + ']');
} else if (mode === 'json') {
  const addresses = process.argv.slice(3);
  console.log(JSON.stringify(buildMerkle(addresses)));
} else {
  console.error('usage: root|proof|json ...');
  process.exit(1);
}
