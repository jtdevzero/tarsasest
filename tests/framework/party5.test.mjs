import test from 'node:test';
import assert from 'node:assert/strict';
import {festivalDeck,melodies,soundBank,storySize,allRebus} from '../../tarsas/kozos-kviz/festival.mjs';
import {atlas,timeline} from '../../shared/runtime/world5.mjs';
import {chamber,investigation,rooms,files} from '../../shared/runtime/adventure5.mjs';
import {hand,parsePack} from '../../shared/runtime/activity-table.mjs';
import {duel} from '../../shared/runtime/league.mjs';

test('Party Edition – paklik és hangminták',()=>{
 assert.equal(new Set(melodies.map(m=>m[1])).size,100);
 assert.equal(new Set(melodies.map(m=>m[0])).size,100);
 assert.equal(soundBank.length,300);
 assert.equal(storySize,200);
 assert.equal(allRebus.length,2500);
 assert.equal(new Set(atlas.map(x=>x[0])).size,460);
 assert.equal(new Set(timeline.map(x=>x[1])).size,500);
});
test('Azonos év nem kerül szembe önmagával, a helyes válasz a dátumokból következik',()=>{
 const year=new Map(timeline.map(([y,n])=>[n,y]));
 for(const era of ['','film','Nobel','történelem']){
  const cards=festivalDeck('era',Math.random,30,{era});
  cards.forEach((c,i)=>{
   const years=c.a.map(a=>year.get(a));
   assert.equal(new Set(years).size,4);
   assert.equal(year.get(c.a[c.correct]),i%2?Math.max(...years):Math.min(...years));
  });
 }
});
test('Minden szoba és nyomozás teljesíthető, a kért helyszín nyílik meg',()=>{
 for(const [id,bank,count] of [['vault',rooms,15],['casebook',files,20]]){
  assert.equal(bank.length,count);
  bank.forEach(([,name],mission)=>{
   const raw=id==='vault'?chamber(mission):investigation(mission,x=>x);
   const deck=festivalDeck(id,()=>.5,30,{mission});
   assert.equal(raw.length,10);
   assert.equal(deck[0].scene,name);assert.equal(new Set(deck.map(c=>c.scene)).size,3);
   for(const c of deck){assert.equal(new Set(c.a).size,4);assert.ok(c.a[c.correct])}
   if(id==='casebook')assert.ok(deck[9].ending);
  });
 }
});
test('Beépített paklik új kártyákat adnak a következő partiban',()=>{
 for(const id of ['melody','atlas','echo','vault','casebook']){
  const draw=history=>festivalDeck(id,()=>.5,30,{mission:'auto',history}).map(c=>c.seenId);
  const old=draw([]);assert(!draw(old).some(x=>old.includes(x)));
 }
 const seen=hand('easy','mime',30).map(c=>c[1]);
 assert(hand('easy','mime',30,[],seen).every(([,word])=>!seen.includes(word)));
});
test('Saját Activity régi és új sorvégekkel, vegyes húzás, hosszkorlát',()=>{
 assert.deepEqual(parsePack(' Árvíz\r\nárvíz\n\nAlma'),['árvíz','Alma']);
 assert.throws(()=>parsePack('a'.repeat(65)));
 assert.throws(()=>hand('own','talk',10,['kevés']));
 const custom=Array.from({length:30},(_,i)=>'Lap '+i);
 assert.equal(new Set(hand('own','mix',30,custom).map(x=>x[1])).size,30);
});
test('Csak közös kupák és valós holtversenyek számítanak',()=>{
 const a={name:'A',points:10,wins:2},b={name:'B',points:10,wins:1};
 assert.deepEqual(duel([[a],[a,b],[a,{...b,wins:2}],[b,{...a,points:8}]],'A','B'),[1,1,1]);
});

import {prepareCases,dossier} from '../../shared/runtime/dossier54.mjs';
test('Kihallgatás – 20 ügy, négy vallomás, egyező bizonyítékok',()=>{
 const cameras=new Set();
 const art=new Set();
 for(let mission=0;mission<files.length;mission++){
  const cards=prepareCases(festivalDeck('casebook',Math.random,30,{mission}),files);
  for(let n=0;n<30;n+=10){
   const c=cards[n+5],who=c.a[c.correct],interview=c.dossier.interview;
   assert.equal(interview.lines.size,4);
   assert.equal(cards[n+9].a[cards[n+9].correct],who);
   assert.ok(!cards[n+4].q.includes(who));
   assert.ok(c.a.every(a=>interview.lines.get(a)));
   assert.equal(dossier(c,['nyom'],String).split('<summary>').length,5);
   cameras.add(interview.camera);
   assert.match(c.dossier.drawing,/^M/);art.add(c.dossier.drawing);
  }
 }
 assert.equal(cameras.size,20);
 assert.equal(art.size,20);
 const classic=festivalDeck('casebook',Math.random,10,{mission:'classic'});
 assert.ok(prepareCases(classic,files).every(c=>!c.dossier));
});
