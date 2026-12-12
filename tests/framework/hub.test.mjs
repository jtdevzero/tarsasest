import test from 'node:test';
import assert from 'node:assert/strict';
import {quizDB} from '../support/quiz-db.mjs';
import {handle} from '../../tarsas/kozos-kviz/worker.js';
import {bankQuestion} from '../../tarsas/kozos-kviz/room-bank.mjs';
import {suggest} from '../../shared/runtime/planner.mjs';
import {parseHub} from '../../shared/runtime/hub.mjs';

test('Esttervező – keret, eszközök, családi mód és kedvencek',()=>{
 const games=['a','b','c','d'].map((id,i)=>({id,minPlayers:2,maxPlayers:5,minutes:15,adult:i===1,kind:i===2?'party:bid':''}));
 const prefs={players:3,minutes:15,device:'one',group:'family',adult:true};
 const {ranked,plan}=suggest(games,prefs,['d']);
 assert.deepEqual(ranked.map(g=>g.id),['d','a']);assert.equal(plan.length,1);
 assert.equal(suggest(games,{...prefs,players:6}).plan.length,0);
 assert.equal(suggest(games,{...prefs,minutes:10}).plan.length,0);
 assert.equal(suggest(games,{...prefs,device:'tv'}).plan[0].id,'c');
 assert.equal(parseHub('#hub/stage/poll'),null);
 assert.deepEqual(parseHub('#hub/phones/quiz,bid').playlist,['quiz','bid']);
});

test('Party Hub – egy belépés, 3 telefon, szavazás, bajnokság, több játékmód és díjátadó',async t=>{
 const db=quizDB();t.after(()=>db.sqlite.close());let time=Date.now();
 async function api(path,session,body,status=200){
   const req=new Request('https://example.test/api/'+path,{headers:session?{authorization:'Bearer '+session.token}:{},method:body?'POST':'GET',body:JSON.stringify(body)});
   const response=await handle(req,{DB:db},time++);
   const result=await response.json();assert.equal(response.status,status,path+' '+JSON.stringify(body)+' '+result.error);return result;
 }
 const settings={mode:'stage',hostRole:'display',source:'bank',kind:'quiz',name:'TV',hub:true,playlist:['quiz','race']};
 await api('rooms',null,{...settings,playlist:['poll']},400);
 const host=await api('rooms',null,settings),code=host.code,path='rooms/'+code;
 const guests=[];
 for(const name of ['Anna','Béla','Cili'])guests.push(await api('join',null,{code,name}));
 const command=(op,who,extra={},generation=0,status)=>api(path+'/hub',who,{generation,op,...extra},status);
 await command('switch',guests[0],{game:'race'},0,403);
 await command('vote',host,{game:'race'},0,409);
 await command('vote',guests[0],{game:'quiz'});
 const ballot=await command('vote',guests[0],{game:'race'});
 assert.equal(ballot.hub.options.reduce((s,o)=>s+o.votes,0),1);
 await Promise.all(guests.map(g=>command('vote',g,{game:'bid'})));
 const after=await api(path,host);
 assert.equal(after.hub.options.find(o=>o.id==='bid').votes,3);
 const teams=await command('teams',host,{count:2});assert.equal(teams.hub.teamScores.length,2);
 await api(path+'/start',host,{generation:0});
 await command('switch',host,{game:'race'},0,409);
 const spec=JSON.parse(db.sqlite.prepare('select question_order from rooms where code=?').get(code).question_order);
 let s;
 for(const [round,ref] of spec.refs.entries()){
   await api(path+'/answer',guests[0],{round,generation:0,choice:bankQuestion(ref).correct});
   await api(path+'/reveal',host,{round,generation:0});
   s=await api(path+'/next',host,{round,generation:0});
 }
 assert.equal(s.status,'finished');assert.equal(s.hub.standings[0].points,10);
 assert.equal(s.hub.standings[0].name,'Anna');
 s=await command('switch',host,{game:'race'});
 assert.equal(s.status,'lobby');assert.equal(s.generation,1);assert.equal(s.players.length,3);
 assert.equal(s.hub.standings[0].points,10);
 assert.equal(s.hub.history.length,1);
 assert.equal(s.hub.teamScores[0].points,10);
 await command('switch',host,{game:'quiz'},0,409);
 assert.equal(db.sqlite.prepare('select count(*) n from answers').get().n,0);
 await api(path+'/start',host,{generation:1});
 for(let round=0;round<10;round++){
   await api(path+'/reveal',host,{generation:1,round});
   s=await api(path+'/next',host,{generation:1,round});
 }
 assert.equal(s.hub.history.length,2);
 assert.equal(s.hub.standings[0].points,20);
 await command('end',guests[0],{},1,403);
 const final=await command('end',host,{},1);
 assert.equal(final.hub.ended,true);
 assert.deepEqual((await api(path,guests[2])).hub.history,final.hub.history);
 await command('switch',host,{game:'picture'},1,409);
});
