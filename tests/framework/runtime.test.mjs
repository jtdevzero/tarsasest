import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {ACTIVE_KEY,createSession,validatedGame,readSession,writeSession,archiveSession,importSession,begin,answer,advance,questionFor,ranking} from '../../shared/core/quiz-session.mjs';
import {createPairSession,openPair,coverPair,talkNext,selectPair,confirmPair,clearPair} from '../../shared/core/pair-session.mjs';
import {previewImport,commitImport} from '../../shared/core/migration.mjs';
const pair=JSON.parse(readFileSync(new URL('../../shared/data/pair-base.json',import.meta.url)));
class Store{constructor(data={}){this.data=new Map(Object.entries(data));}get length(){return this.data.size;}key(i){return [...this.data.keys()][i];}getItem(k){return this.data.get(k)??null;}setItem(k,v){this.data.set(k,v);}removeItem(k){this.data.delete(k);}}

test('új helyi kvíz: 15/30 másodperc, időarányos 1000 pont, dupla és lejárt válasz',()=>{
  for(const timeLimit of [15,30]){
    const s=createSession(['Miri','Oli'],{timeLimit},()=>.5,0),g=s.game;begin(g,1000);
    const correct=questionFor(g).correct;assert.equal(answer(g,correct,1000+timeLimit*500),true);assert.equal(g.lastPoints,500);assert.equal(g.scores[0],500);
    assert.equal(answer(g,correct,1001),false);assert.equal(g.scores[0],500);advance(g);begin(g,40000);
    answer(g,questionFor(g).correct,g.deadline);assert.equal(g.lastPoints,0);assert.equal(g.choice,null);
  }
});
test('v1/v2 mentés a régi 25 mp / 100 pontos szabályt őrzi',()=>{
  const legacy={version:1,players:['Te'],scores:[0],order:[0,1,2,3,4,5,6,7],turn:0,phase:'ready',deadline:0,choice:null};
  const v2=createSession(['Te']).game;v2.version=2;delete v2.durationMs;delete v2.lastPoints;
  for(const raw of [legacy,v2]){const g=validatedGame(raw);assert.ok(g);begin(g,100);assert.equal(g.deadline,25100);answer(g,questionFor(g).correct,24000);assert.equal(g.scores[0],100);}
});
test('saját kvíz mentés és archívum: az eredeti kulcs nem változik, nincs csendes felülírás',()=>{
  const store=new Store({'tarsas.quiz.local.v1':'eredeti'});const s=createSession(['Miri']);writeSession(store,s);assert.equal(readSession(store).id,s.id);
  assert.throws(()=>writeSession(store,createSession(['Oli'])),/befejezetlen/);
  const stale=readSession(store);begin(s.game);writeSession(store,s);
  assert.throws(()=>writeSession(store,stale),/másik ablakban/);assert.throws(()=>archiveSession(store,stale),/másik ablakban/);
  archiveSession(store,s);assert.equal(store.getItem(ACTIVE_KEY),null);assert.equal(store.getItem('tarsas.quiz.local.v1'),'eredeti');
  const archived=JSON.parse(store.getItem('tarsasest.quiz.archive.v1.'+s.id));assert.equal(archived.completed,false);assert.equal(archived.closed,true);
});
test('archiválási tárhelyhiba nem törli az aktív partit; sérült és túl új adat nem írható felül',()=>{
  const store=new Store(),s=createSession(['Miri']);writeSession(store,s);const original=store.getItem(ACTIVE_KEY);
  const set=store.setItem.bind(store);store.setItem=(key,value)=>{if(key.includes('.archive.'))throw Error('quota');set(key,value);};
  assert.throws(()=>archiveSession(store,s),/quota/);assert.equal(store.getItem(ACTIVE_KEY),original);
  store.data.set(ACTIVE_KEY,'{');assert.throws(()=>readSession(store),/sérült/);assert.throws(()=>writeSession(store,s));assert.equal(store.getItem(ACTIVE_KEY),'{');
  assert.equal(validatedGame({...s.game,version:99}),null);
});
test('importált konkrét kvíz folytatható; eredeti csomag változatlan, token eldobva',async()=>{
  const store=new Store(),s=createSession(['Régi játékos'],{timeLimit:15});
  const preview=previewImport({format:'tarsasest-export',version:1,items:{'tarsas.quiz.local.v1.topic.filmek':s.game}});const imported=await commitImport(store,preview);const raw=store.getItem(imported.key);
  const run=importSession(store,imported.key,0);assert.deepEqual(run.game,s.game);begin(run.game,100);answer(run.game,questionFor(run.game).correct,100);writeSession(store,run);
  assert.equal(store.getItem(imported.key),raw);assert.equal(readSession(store).game.lastPoints,1000);
  const clean=validatedGame({...s.game,token:'SECRET',privateAnswer:'SECRET'});assert.equal(JSON.stringify(clean).includes('SECRET'),false);
  assert.throws(()=>importSession(store,'tarsas.v1',0));
});
test('szavazás: külön 18+ beleegyezés, nincs óra/pont, egyéni válasz nem kerül tárolóba',()=>{
  assert.throws(()=>createSession(['Miri'],{kind:'poll'}));const s=createSession(['Miri','Oli'],{kind:'poll',adult:true}),store=new Store();
  begin(s.game,100);assert.equal(s.game.deadline,0);answer(s.game,1,999999);assert.equal(s.game.scores[0],0);writeSession(store,s);archiveSession(store,s);assert.equal(store.length,0);
});
test('holtverseny azonos helyezést kap',()=>{
  const s=createSession(['Oli','Miri']);s.game.scores=[1500,1500];assert.deepEqual(ranking(s.game).map(p=>p.rank),[1,1]);
});
test('páros alapcsomagok: 48+48, a forrás szövege és a két opció változatlan',()=>{
  const source=readFileSync(new URL('../../paros/data.js',import.meta.url));assert.equal(pair.sourceSha256,createHash('sha256').update(source).digest('hex'));
  const ctx={window:{}};vm.createContext(ctx);vm.runInContext(source.toString(),ctx);
  assert.equal(pair.closer.length,48);assert.equal(pair.radar.length,48);assert.equal(new Set(pair.closer.map(c=>c.id)).size,48);
  assert.deepEqual(pair.closer.map(c=>c.text),Array.from(ctx.window.PAIR_DATA.closer,q=>typeof q==='string'?q:q.t));
  assert.deepEqual(pair.radar.map(c=>[c.text,...c.options]),Array.from(ctx.window.PAIR_DATA.radar,q=>Array.from(q).slice(0,3)));
});
test('beszélgetés: fokozatos mélység, passz büntetés nélkül, tiltásnál nincs néma lazítás',()=>{
  const s=createPairSession('closer',pair.closer,{length:5},()=>.5);assert.deepEqual(s.deck.map(c=>c.level),[1,2,2,3,3]);talkNext(s,true);assert.equal(s.skipped,1);assert.equal(s.done,0);assert.equal('scores' in s,false);
  const empty=createPairSession('closer',pair.closer,{excluded:pair.closer.map(c=>c.text)});assert.equal(empty.phase,'empty');assert.equal(empty.deck.length,0);
  const light=createPairSession('closer',pair.closer,{length:20,level:1});assert.ok(light.deck.every(c=>c.level===1));assert.ok(light.deck.length<20);
});
test('Flörtradar: mindkét teljes titkos blokk után eredmény, passz kimarad, nyers válasz törlődik',()=>{
  const s=createPairSession('radar',pair.radar,{length:5},()=>.5);assert.equal(s.phase,'cover');assert.equal(selectPair(s,0),false);openPair(s);
  for(let i=0;i<5;i++){selectPair(s,i===1?-1:0);assert.equal(confirmPair(s),true);assert.equal(confirmPair(s),false);}
  assert.equal(s.player,1);assert.equal(s.phase,'cover');assert.deepEqual(s.rows,[]);openPair(s);
  for(let i=0;i<5;i++){selectPair(s,i===2?-1:1);confirmPair(s);}
  assert.equal(s.phase,'result');assert.equal(s.rows.length,3);assert.ok(s.rows.every(r=>r.values.length===2&&!r.same));assert.deepEqual(s.answers,[[],[]]);
  coverPair(s);assert.equal(s.phase,'cover');assert.equal(s.coveredFrom,'result');openPair(s);assert.equal(s.phase,'result');clearPair(s);assert.deepEqual(s.rows,[]);assert.deepEqual(s.answers,[[],[]]);assert.equal(s.phase,'closed');
});
test('takaráskor a félkész választás elvész, a lezárt privát kör nem nyitható újra',()=>{
  const s=createPairSession('radar',pair.radar);openPair(s);selectPair(s,1);coverPair(s);assert.equal(s.selected,null);assert.equal(confirmPair(s),false);openPair(s);assert.equal(s.phase,'answer');clearPair(s);assert.equal(openPair(s),false);assert.equal(confirmPair(s),false);
});

test('ismeretlen kérdésbank-verzió és pontatlan revíziószám nem írható felül',()=>{
  for(const patch of [{contentVersion:'future-bank-99'},{revision:1e30}]){
    const s=createSession(['Te']),raw=JSON.stringify({...s,...patch}),store=new Store({[ACTIVE_KEY]:raw});
    assert.throws(()=>readSession(store),/verziója/);assert.throws(()=>writeSession(store,s),/verziója/);
    assert.equal(store.getItem(ACTIVE_KEY),raw);
  }
});
