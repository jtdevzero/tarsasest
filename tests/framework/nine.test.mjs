import test from 'node:test';
import assert from 'node:assert/strict';
import {coastMove,coast} from '../../shared/runtime/coast9.mjs';
import {strategyStart,play} from '../../shared/runtime/strategy7.mjs';
function walk(keys){
 const s={};coastMove(s,keys[0]);
 for(const key of keys.slice(1)){
 const enabled=[];
 coast({s,button:(x,k)=>{enabled.push(k);return ''},show(){},finish(){throw Error('Korai befejezés')}});
 assert.ok(enabled.includes(key),key);coastMove(s,key);
 }
 return s;
}
test('A móló · négy vallomás, három végkimenetel',()=>{
 const path=['dive',...[0,1,2,3].flatMap(n=>['inspect'+n,'hear'+n]),'evidence2','press0',...[0,3,2,0].flatMap((n,i)=>['evidence'+n,'press'+i]),'trial','return','trial','answer01','answer12'];
 for(const [a,b,v] of [[0,1,1],[1,1,3],[0,2,2]])assert.equal(walk([...path,'answer2'+a,'accuse'+b,'seal']).closed,v);
});
test('A torony · újrapróbálható szerelés és jel, mind a négy irány',()=>{
 for(let i=0;i<4;i++)assert.equal(walk(['tower','take2','take0','take1','fit2','fit1','fit0','fit2','pulse0','flash','pulse1','pulse1','undo','pulse0','pulse0','pulse1','flash','aim'+i,'send']).won,i===2?1:2);
});
test('Piac · változó kezdés, forgalom és árfolyamtörténet',()=>{
 const s=strategyStart(2);play(s,'market');assert.equal(new Set(s.market).size,6);
 s.market=[0,1,2,3,4,5];play(s,'b0');play(s,'b0');assert.deepEqual(s.prices,[15,10]);
 play(s,'s0');assert.equal(s.stock[1][0],0);play(s,'rest');assert.deepEqual(s.prices,[12,15]);
 for(let i=0;i<8;i++)play(s,'rest');assert.ok(s.result);assert.equal(s.ledger.length,7);
});
