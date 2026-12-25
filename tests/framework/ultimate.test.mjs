import test from 'node:test';
import assert from 'node:assert/strict';
import {festival,festivalDeck,narrative} from '../../tarsas/kozos-kviz/festival.mjs';
import {quizDB} from '../support/quiz-db.mjs';
import {handle} from '../../tarsas/kozos-kviz/worker.js';

test('Ultimate – tíz csomag, egyértelmű opciók, újrajátszhatóság',()=>{
 assert.equal(Object.keys(festival).length,10);
 for(const game of Object.keys(festival))for(let i=0;i<30;i++){
   const cards=festivalDeck(game);
   assert.ok(cards.length>=6);
   for(const c of cards){
     assert.equal(c.a.length,4);assert.equal(new Set(c.a).size,4);
     assert.ok(c.q&&c.a[c.correct]);
     if(c.sequence)assert.equal(c.a[c.correct],c.sequence[Number(c.q.match(/\d+/)[0])-1]);
     if(c.notes)assert.match(c.notes,/^[A-Gcde ]+$/);
   }
 }
 for(const game of Object.keys(festival))for(const rounds of [10,20,30]){
   const cards=festivalDeck(game,()=>.5,rounds);
   assert.equal(cards.length,rounds,game+' / '+rounds);
   assert.ok(cards.every(c=>c&&c.a.length===4&&new Set(c.a).size===4),game+' / '+rounds);
   assert.equal(new Set(cards.map(c=>JSON.stringify([c.q,c.a[c.correct],c.notes,c.sequence]))).size,rounds,game+' / repeated prompt');
 }
 assert.ok(narrative(festivalDeck('tale').map(c=>c.a[0])).length>80);
});
test('Party Hub: házigazda 10, 20 vagy 30 feladványt választhat, hibás szám elutasítva',async t=>{
 const DB=quizDB();t.after(()=>DB.sqlite.close());let now=Date.now();
 async function call(path,body,status=200){const response=await handle(new Request('https://test.invalid/api/'+path,{method:'POST',body:JSON.stringify(body)}),{DB},now++);const data=await response.json();assert.equal(response.status,status,data.error);return data;}
 const host=await call('rooms',{mode:'phones',source:'bank',kind:'quiz',name:'Anna',hub:true,playlist:['rebus'],rounds:20});
 const spec=JSON.parse(DB.sqlite.prepare('select question_order from rooms where code=?').get(host.code).question_order);
 assert.equal(spec.refs.length,20);assert.equal(spec.hub.rounds,20);
 await call('rooms',{mode:'phones',source:'bank',kind:'quiz',name:'Béla',hub:true,playlist:['rebus'],rounds:25},400);
});
test('Emoji-rejtély gépelős mód: a válaszlista rejtve marad, a szerver ellenőrzi a címeket',async t=>{
 const DB=quizDB();t.after(()=>DB.sqlite.close());let now=Date.now();
 async function call(path,s,body,status=200){const response=await handle(new Request('https://test.invalid/api/'+path,{method:body?'POST':'GET',headers:s?{authorization:'Bearer '+s.token}:{},body:JSON.stringify(body)}),{DB},now++);const data=await response.json();assert.equal(response.status,status,path+' '+JSON.stringify(body)+' '+data.error);return data;}
 const host=await call('rooms',null,{mode:'phones',source:'bank',kind:'quiz',name:'Anna',hub:true,playlist:['rebus'],rounds:10,rebusMode:'typed'});
 const guest=await call('join',null,{name:'Béla',code:host.code}),path='rooms/'+host.code;
 let state=await call(path,host);assert.equal(state.hub.rebusMode,'typed');
 state=await call(path+'/start',host,{round:state.round,generation:state.generation});
 assert.equal(state.question.options,undefined);assert.equal(state.question.correct,undefined);
 const spec=JSON.parse(DB.sqlite.prepare('select question_order from rooms where code=?').get(host.code).question_order),ref=spec.refs[0];
 await call(path+'/answer',host,{round:0,generation:state.generation,answerText:'nem ez a film'});
 state=await call(path+'/answer',guest,{round:0,generation:state.generation,answerText:ref.a[ref.correct].toLocaleUpperCase('hu')});
 assert.equal(state.status,'reveal');assert.equal(state.question.options[ref.correct],ref.a[ref.correct]);assert.equal(state.question.correct,ref.correct);
});
test('Ultimate – tíz egymást követő játék, titkos hang, történet és csapatpontok',async t=>{
 const DB=quizDB();t.after(()=>DB.sqlite.close());let now=Date.now();
 async function call(path,s,body,status=200){
   const response=await handle(new Request('https://test.invalid/api/'+path,{method:body?'POST':'GET',headers:s?{authorization:'Bearer '+s.token}:{},body:JSON.stringify(body)}),{DB},now++);
   const data=await response.json();assert.equal(response.status,status,path+' '+JSON.stringify(body)+' '+data.error);return data;
 }
 const playlist=Object.keys(festival);
 const host=await call('rooms',null,{mode:'stage',hostRole:'display',source:'bank',kind:'quiz',name:'TV',hub:true,playlist});
 const path='rooms/'+host.code,players=[];
 for(const name of ['Anna','Béla','Cili','Dani'])players.push(await call('join',null,{name,code:host.code}));
 let state=await call(path,host);
 for(const [generation,game] of playlist.entries()){
   if(generation)state=await call(path+'/hub',host,{op:'switch',game,generation:generation-1});
   assert.equal(state.hub.game,game);assert.equal(state.players.length,4);
   state=await call(path+'/start',host,{generation});
   const spec=JSON.parse(DB.sqlite.prepare('select question_order from rooms where code=?').get(host.code).question_order);
   for(const [round,ref] of spec.refs.entries()){
     assert.equal(state.status,'question');assert.equal(state.question.correct,undefined);
     assert.equal(state.question.secret,undefined);
     if(ref.notes)assert.ok(state.question.notes);
     if(ref.sequence){
       assert.ok(state.question.sequence);
       await call(path+'/answer',players[0],{round,generation,choice:0},409);
       now+=4100;assert.equal((await call(path,players[0])).question.sequence,undefined);
     }
     let actors=0;
     const screens=await Promise.all(players.map(p=>call(path,p)));
     for(const index of [0,1,2,3].sort((a,b)=>Number(!!screens[b].question.secret)-Number(!!screens[a].question.secret))){
       const screen=screens[index],player=players[index];
       if(screen.question.secret){
         actors++;assert.equal(screen.question.secret,ref.a[ref.correct]);
         await call(path+'/answer',player,{round,generation,choice:0},403);
       }else{
         state=await call(path+'/answer',player,{round,generation,choice:game==='tale'?2:ref.correct});
       }
     }
     assert.equal(actors,game==='echo'?1:0);
     assert.equal(state.status,'reveal');
     assert.equal(state.question.correct,game==='tale'?2:ref.correct);
     state=await call(path+'/next',host,{generation,round});
   }
   assert.equal(state.status,'finished');assert.equal(state.hub.history.length,generation+1);
   if(game==='tale')assert.equal(state.story,narrative(spec.refs.map(r=>r.a[2])));
   if(game==='derby')assert.equal(state.hub.teamScores.length,2);
 }
});

test('Vegyes bajnokságban a választott hossz a tényleges feladványok száma', async t=>{
 const db=quizDB();t.after(()=>db.sqlite.close());
 for(const rounds of [10,20,30])for(const game of ['bid','draw','bluff','likely','race','quiz','picture']){
   const response=await handle(new Request('https://local.test/api/rooms',{method:'POST',body:JSON.stringify({
     name:'TV',mode:'stage',hostRole:'display',source:'bank',kind:'quiz',hub:true,playlist:[game,'atlas'],rounds
   })}),{DB:db},Date.now());
   const {code,error}=await response.json();
   assert.ok(code,error);
   const spec=JSON.parse(db.sqlite.prepare('select question_order from rooms where code=?').get(code).question_order);
   const tasks=spec.refs.filter(step=>step.t!=='pick');
   assert.equal(tasks.length,game==='picture'?8:rounds,game);
   assert.equal(new Set(tasks.map(x=>x.q??x.p??x.w??x.b??x)).size,tasks.length);
 }
});

test('Nyomozás és történet – 30 eltérő jelenet, sorszámmal jelölt válaszok nélkül',()=>{
 for(const id of ['casebook','tale']){
   const cards=festivalDeck(id,Math.random,30);
   assert.equal(new Set(cards.map(c=>c.q.replace(/\d+/g,''))).size,30);
   assert.ok(cards.every(c=>c.a.every(a=>!a.includes(' · '))));
   for(const count of [10,20])assert.deepEqual(festivalDeck(id,Math.random,count).map(c=>c.q),cards.slice(0,count).map(c=>c.q));
 }
});
