import test from 'node:test';
import assert from 'node:assert/strict';
import {people,prompts,missions,island} from '../../shared/runtime/content7.mjs';
import {days} from '../../shared/runtime/table6.mjs';
import {strategyStart,play} from '../../shared/runtime/strategy7.mjs';
import {evidence,investigate,cases} from '../../shared/runtime/cases7.mjs';
import {sites,lock,roomAction} from '../../shared/runtime/space7.mjs';
import {balance} from '../../shared/runtime/seven.mjs';
import {hand} from '../../shared/runtime/activity-table.mjs';
import {done} from '../../shared/runtime/board53.mjs';

test('7.0 • választék és körhossz',()=>{
 for(const [a,n] of [[people,1500],[prompts,1000],[missions,500],[sites,40],[cases,30]])assert.equal(new Set(a.map(v=>Array.isArray(v)?v[1]:v)).size,n);
 for(const level of ['kids','family','hard','extreme'])for(const m of ['draw','mime','talk','mix'])assert.equal(new Set(hand(level,m,30).map(v=>v[1])).size,30);
 for(let n=2;n<=6;n++){const scores=Array(n).fill(24);assert.equal(done(n-1,30,scores),false);assert.equal(done(n,30,scores),true)}
});
test('Minden szigeten marad legalább egy járható út',()=>{
 for(let i=0;i<30;i++){
 const {name,order,stock}=island(i);let paths=[stock];
 for(const j of order)paths=paths.flatMap(s=>days[j].slice(1).map(a=>s.map((v,k)=>v+a[k+1]))).filter(v=>Math.min(...v)>0);
 assert.ok(paths.length,name);
 }
});
test('A város mind a 90 veszélysorrend esetén megmenthető',()=>{
 const count=new Set();
 function visit(seq){
 if(seq.length<6){for(let n=0;n<3;n++)if(seq.filter(x=>x===n).length<2)visit([...seq,n]);return}
 count.add(seq.join(''));
 let s=strategyStart(3);s.threat=seq;
 for(const n of seq)play(s,'m'+n);
 assert.equal(s.xp,90);
 }
 visit([]);assert.equal(count.size,90);
});
test('A 40 kapu kinyílik, ha mindhárom jel megvan',()=>{
 for(let i=0;i<40;i++){
 const s={},move=k=>roomAction(s,k);
 move('site'+i);move('forward');move('forward');move('lamp');
 for(let n=0;n<4;n++){move('search');move('right')}
 const {door,code}=lock(i);for(let n=0;n<door;n++)move('right');
 move('turn');move('turn');for(let n=0;n<Math.floor(code/10);n++)move('dial0');for(let n=0;n<code%10;n++)move('dial1');
 move('open');assert.ok(s.won);
 }
});
test('30 nyomozás, egyező kabát és helyes idővonal',()=>{
 for(let i=0;i<30;i++){
 const s={},act=k=>investigate(s,k);act('file'+i);
 const {culprit,trace,statements}=evidence(i);
 assert.ok(statements[culprit][3].endsWith(trace));
 for(let k=0;k<4;k++)for(const p of ['find','ask','check','time'])act(p+k);
 act('coat'+culprit);act('clue0');act('link');act('blame'+culprit);assert.equal(s.closed,1);
 }
});
test('Egyenletes csapatlétszám és teljes névsor',()=>{
 for(let i=2;i<=24;i++){const a=balance(Array.from({length:i},(_,k)=>({name:String(k),xp:k*30})));assert.ok(Math.abs(a[0].length-a[1].length)<=1);assert.equal(new Set(a.flat()).size,i)}
});
