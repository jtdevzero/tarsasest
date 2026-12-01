import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {filterGames,launchURL} from '../../shared/core/catalog.mjs';
import {collectLegacy,previewImport,commitImport} from '../../shared/core/migration.mjs';
import {createPrivateSession} from '../../shared/core/private-session.mjs';
import {createGame} from '../../tarsas/kozos-kviz/local-logic.mjs';
const games=JSON.parse(readFileSync(new URL('../../shared/data/games.json',import.meta.url)));
class Store{constructor(data={}){this.data=new Map(Object.entries(data));}get length(){return this.data.size;}key(i){return [...this.data.keys()][i];}getItem(k){return this.data.has(k)?this.data.get(k):null;}setItem(k,v){this.data.set(k,v);}}
test('35 játékleírás; 20 társas, 14 páros, külön aréna, helyes régi útvonalak',()=>{
 assert.equal(games.length,35);assert.equal(new Set(games.map(g=>g.id)).size,35);
 assert.equal(games.filter(g=>g.product==='club').length,20);assert.equal(games.filter(g=>g.product==='pair').length,14);
 for(const base of ['https://jtdevzero.github.io/tarsasest/','https://jtdevzero.github.io/onismeret/','http://localhost:3000/'])for(const game of games){const u=launchURL(game,base);assert.ok(u.startsWith(base));}
 assert.throws(()=>launchURL({href:'https://example.com',adapter:'legacy-document'},'https://a.test/'));
});
test('ékezet nélküli keresés, kombinált szűrők, korhatár és üres találat',()=>{
 assert.equal(filterGames(games,{query:'verfarkas'})[0].id,'wolf');
 assert.ok(filterGames(games,{players:2,audience:'family',minutes:15,product:'club'}).every(g=>g.minPlayers<=2&&!g.adult&&g.minutes<=15));
 assert.equal(filterGames(games,{query:'NincsIlyenJáték'}).length,0);assert.ok(filterGames(games,{type:'Titkos választás'}).every(g=>g.product==='pair'));assert.ok(filterGames(games,{mode:'offline'}).some(g=>g.id==='harry-potter'));
 assert.ok(filterGames(games,{audience:'adult'}).every(g=>g.adult));
});
test('átvételi kulcsengedélyezés: nincs titkos szerep, online token vagy idegen app',()=>{
 const s=new Store({'tarsas.v1':JSON.stringify({players:['Miri'],run:{secret:'x'}}),'tarsas.theme.v1':'dark','tarsas.run.v1':'secret','tarsas-multiquiz-session-v1':'token','other.app':'private','paros.custom.v1':JSON.stringify({cards:[{t:'Kérdés',kind:'talk'}]})});
 const doc=collectLegacy(s);assert.deepEqual(Object.keys(doc.items).sort(),['tarsas.theme.v1','tarsas.v1']);
 const preview=previewImport(doc);assert.equal(preview.summary.profiles,1);assert.equal(JSON.stringify(preview).includes('secret'),false);
 assert.equal(previewImport(collectLegacy(s,{includePairSaved:true}),{includePairSaved:true}).records.length,3);
});
test('kvíz v1/v2/v3 validálás: szabály, ID, sorrend és pont megőrzése, plusz token eldobása',()=>{
 for(const version of [1,2,3]){
  const game=createGame(['Miri']);
  if(version===2){game.version=2;delete game.durationMs;delete game.lastPoints;}
  if(version===1){game.version=1;game.order=Array.from({length:8},(_,i)=>i);delete game.durationMs;delete game.lastPoints;}
  const key='tarsas.quiz.local.v1.topic.filmek';const preview=previewImport({format:'tarsasest-export',version:1,items:{[key]:{...game,token:'SECRET'}}});
  assert.deepEqual(preview.records[0].payload,game);assert.equal(preview.summary.quiz,1);
 }
 assert.throws(()=>previewImport({format:'tarsasest-export',version:1,items:{'tarsas.quiz.local.v1':{version:99}}}));
});
test('ismételt import idempotens; eredeti kulcs és idegen tároló változatlan',async()=>{
 const original=JSON.stringify({players:['Miri','Oli']});const s=new Store({'tarsas.v1':original,'other.app':'data'});
 const preview=previewImport(collectLegacy(s));const a=await commitImport(s,preview),b=await commitImport(s,preview);
 assert.equal(a.duplicate,false);assert.equal(b.duplicate,true);assert.equal(a.key,b.key);assert.equal(s.length,3);assert.equal(s.getItem('tarsas.v1'),original);assert.equal(s.getItem('other.app'),'data');
});
test('tárhelyhiba és hibás visszaolvasás nem ad sikeres átvételt',async()=>{
 const preview=previewImport({format:'tarsasest-export',version:1,items:{'tarsas.theme.v1':'dark'}});
 await assert.rejects(commitImport({getItem:()=>null,setItem:()=>{throw Error('quota');}},preview),/quota/);
 await assert.rejects(commitImport({getItem:()=>null,setItem:()=>{}},preview),/visszaellenőrizni/);
});
test('közben visszavont hozzájárulás vagy elhagyott nézet nem ír új adatot',async()=>{
 const s=new Store();const preview=previewImport({format:'tarsasest-export',version:1,items:{'tarsas.theme.v1':'dark'}});
 await assert.rejects(commitImport(s,preview,{isCurrent:()=>false}),/megszakadt/);assert.equal(s.length,0);
});
test('sérült JSON, túl nagy/túl új fájl, hibás kedvencek és saját lapok elutasítva',()=>{
 for(const doc of ['{','a'.repeat(2_000_001),{format:'tarsasest-export',version:2,items:{}},{format:'tarsasest-export',version:1,items:{'paros.favorite-games.v1':{keys:['missing']}}},{format:'tarsasest-export',version:1,items:{'paros.custom.v1':{cards:[{t:'',kind:'talk'}]}}}])assert.throws(()=>previewImport(doc,{includePairSaved:true}));
});
test('privát munkamenet: takarás alatt nincs visszaadott válasz, törlés végleges, nincs tároló',()=>{
 const session=createPrivateSession({answer:'csak RAM'});assert.equal(session.reveal(),null);session.open();assert.equal(session.reveal().answer,'csak RAM');session.cover();assert.equal(session.reveal(),null);session.clear();session.open();assert.equal(session.reveal(),null);assert.equal(session.persistence,'memory-only');assert.equal(JSON.stringify(session).includes('csak RAM'),false);
});
