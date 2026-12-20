import archive from '../../../deployments/sepolia.json';
import { CHAIN_ID, CONTRACT_ADDRESS } from '../config/contracts';

export const archivedRound = CHAIN_ID === archive.chainId &&
  CONTRACT_ADDRESS.toLowerCase() === archive.address.toLowerCase() &&
  Date.now() > Number(archive.constructor.endTime) * 1000 ? archive : null;

export type Listing = { id:number; name:string };
export const storageKey = ['chorus', CHAIN_ID, CONTRACT_ADDRESS, 'v1'].join('.');
export function readLocal():{saved:number[]} {
  try {
    const { saved } = JSON.parse(localStorage.getItem(storageKey) || '{}');
    if (Array.isArray(saved) && saved.every(Number.isSafeInteger)) return {saved};
  } catch { /* Storage may be unavailable. */ }
  return {saved:[]};
}

export function story(p:Listing) {
  if (/tamil.*kannada/i.test(p.name) && /wallet/i.test(p.name)) return {
    title:'Wallet guides in Tamil and Kannada', kind:'Translation', languages:'Tamil · Kannada',
    brief:'Translate wallet instructions so new users can set up a wallet and check a transaction before signing.',
    detail:'These guides will explain how to read a wallet confirmation in Tamil and Kannada. Readers can follow each step to check the recipient, amount and network fee before they sign.',
    audience:'People learning to use an Ethereum wallet', format:'Written wallet documentation', style:'book'
  };
  if (/marathi/i.test(p.name) && /solidity/i.test(p.name)) return {
    title:'Solidity lessons in Marathi', kind:'Video lessons', languages:'Marathi',
    brief:'Create short videos that walk Marathi-speaking developers through writing their first smart contract.',
    detail:'Developers learning Solidity have to follow unfamiliar syntax and understand what each line does. This proposed video series would pair code with explanations in Marathi so learners can pause, replay and follow along at their own pace.',
    audience:'Marathi-speaking developers learning Solidity', format:'A series of programming videos', style:'video'
  };
  return {title:p.name, kind:'Community project', languages:'', brief:'', detail:'', audience:'',format:'',style:'other'};
}
