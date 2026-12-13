import {truth,dare,know} from './prompts.mjs';

export function cleanNames(value) {
  const values=Array.isArray(value)?value:String(value||'').split(',');
  return [...new Set(values.map(name=>String(name).trim()).filter(Boolean))].slice(0,24).map(name=>name.slice(0,24));
}
export function draw(deck, used=[], random=Math.random) {
  if(!Array.isArray(deck)||deck.length===0) throw new Error('Üres kártyapakli.');
  const available=deck.map((_,i)=>i).filter(i=>!used.includes(i));
  const pool=available.length?available:deck.map((_,i)=>i);
  const position=Math.min(pool.length-1,Math.max(0,Math.floor(random()*pool.length)));
  const index=pool[position];
  return {index,card:deck[index],used:available.length?[...used,index]:[index]};
}
export function nextPlayer(players,index) {
  if(!Array.isArray(players)||players.length<2) throw new Error('Legalább két játékos kell.');
  return (index+1)%players.length;
}
export const decks={truth,dare,know};
