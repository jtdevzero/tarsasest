import test from 'node:test';
import assert from 'node:assert/strict';
import {allRebus,rebusLabels,festivalDeck,selectRebus} from '../../tarsas/kozos-kviz/festival.mjs';
import {normal,solved} from '../../shared/runtime/ultimate.mjs';
import {suggest} from '../../shared/runtime/planner.mjs';
import {readFileSync} from 'node:fs';
import {standings} from '../../shared/runtime/league.mjs';
import {hand,methods,packs} from '../../shared/runtime/activity-table.mjs';

test('minden feladvány megoldható az ábécével, a számok eleve láthatók',()=>{
 assert.equal(allRebus.length,5000);
 assert.equal(new Set(allRebus.map(([q])=>q.replace(/[\uFE0F\s]/gu,''))).size,5000);
 const alphabet=new Set('abcdefghijklmnopqrstuvwxyz');
 for(const [q,title] of allRebus){
  assert.ok(q&&normal(title).length>0,title);
  assert.ok(solved(title,alphabet),title);
  assert.equal(solved(title,new Set()),false);
 }
 assert.ok(solved('12 év',new Set(['e','v'])));
 assert.equal(solved('12 év',new Set(['e'])),false);
});
test('minden pakliban 30 különböző kérdés és négy különböző válasz',()=>{
 for(const category of ['mix','film',...Object.keys(rebusLabels)]){
  const cards=festivalDeck('rebus',Math.random,30,{category});
  assert.equal(new Set(cards.map(c=>c.q)).size,30,category);
  for(const c of cards)assert.equal(new Set(c.a).size,4);
 }
 let seen=[];
 for(let i=0;i<100;i++)seen.push(...selectRebus('film',seen,10).map(([q])=>q));
 assert.equal(new Set(seen).size,1000);
 assert.deepEqual(selectRebus('film',seen,10).map(([q])=>q),seen.slice(0,10));
});
test('a családi és a céges ajánló kizárja a páros játékokat',()=>{
 const games=JSON.parse(readFileSync('shared/data/games.json'));
 for(const group of ['family','work','friends'])for(const minutes of [5,10,15,30,60,90,120])for(const mood of ['funny','calm','fast','creative','bold']){
  const {ranked}=suggest(games,{group,minutes,mood,players:2,device:'one',adult:false});
  assert(!ranked.some(g=>g.product==='pair'||g.adult));
 }
});
test('Activity egy telefonon, minden mód külön ismétlődés nélkül',()=>{
 for(const level of ['easy','normal'])for(const mode of [...Object.keys(methods),'mix']){
  const cards=hand(level,mode,30);
  assert.equal(new Set(cards.map(x=>x[1])).size,30);assert(cards.every(([m,s])=>methods[m]&&s));
 }
});
test('bajnokság: holtversenyben több győztes kör',()=>{
 const result=standings({names:['A','B'],rounds:[{points:[1,0]},{points:[1,0]},{points:[0,2]}]});
 assert.deepEqual(result.map(r=>[r.name,r.points,r.wins]),[['A',2,2],['B',2,1]]);
});
test('Activity – a négy pakli diszjunkt és minden feladattípus egyformán gyakori',()=>{
 const all=[];
 for(const [level,count] of [['easy',167],['normal',168],['hard',332],['extreme',333]])for(const mode of Object.keys(methods)){
  const words=packs[level][mode].split('|');
  assert.equal(words.length,count);
  all.push(...words.map(word=>word.trim().toLocaleLowerCase('hu')));
 }
 assert(!all.includes(''));assert.equal(new Set(all).size,3000);
});
