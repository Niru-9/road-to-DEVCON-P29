import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { preview } from '../frontend/node_modules/vite/dist/node/index.js';

const check = process.argv.includes('--check');
const apiPort = check ? '43001' : '3001';
const deployment = JSON.parse(readFileSync(new URL('../deployments/sepolia.json',import.meta.url),'utf8'));
const backend = spawn(process.execPath, ['dist/index.js'], {
  cwd: fileURLToPath(new URL('../backend/',import.meta.url)),
  stdio:'inherit',
  env:{...process.env,HOST:'127.0.0.1',PORT:apiPort,INDEXER_ENABLED:check?'false':'true',CHAIN_ID:String(deployment.chainId),
    ROUND_ADDRESS:deployment.address,ROUND_START_BLOCK:String(deployment.deploymentBlock),
    INDEXER_POLL_MS:'120000',DATABASE_PATH:'./data/sepolia.db'}
});
process.on('exit',()=>backend.kill());
backend.on('exit',code=>process.exit(code??(check?0:1)));
const ui = await preview({
  root:fileURLToPath(new URL('../frontend/',import.meta.url)),
  preview:{host:'127.0.0.1',port:check?44174:4174,strictPort:true}
});
ui.printUrls();

if (check) {
  try {
    const page = await fetch('http://127.0.0.1:44174/');
    if (!page.ok || !(await page.text()).includes('Chorus')) throw Error('Frontend missing');
    const url = 'http://127.0.0.1:'+apiPort+'/api/v1/rounds/'+deployment.address+'/results';
    for (let attempt=0; ; attempt++) {
      const result = await fetch(url).catch(()=>null);
      if (result) {
        if (!result.ok) throw Error('Missing round');
        const {data} = await result.json();
        console.log('Preview ready. Indexed projects:',data.projects.length);
        break;
      }
      if (attempt>=40) throw Error('API did not start');
      await new Promise(resolve=>setTimeout(resolve,250));
    }
  } finally {
    await new Promise(resolve=>ui.httpServer.close(resolve));

    backend.kill();
  }
}

