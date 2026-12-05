import test from 'node:test';import assert from 'node:assert/strict';
import {quizDB} from '../support/quiz-db.mjs';import {handle} from '../../tarsas/kozos-kviz/worker.js';import {bankQuestion} from '../../tarsas/kozos-kviz/room-bank.mjs';import {BID,DRAW,LIKELY} from '../../tarsas/kozos-kviz/party-content.mjs';
async function call(db,path,session={},body,now=1000000){const r=await handle(new Request('https://example.test/api/'+path,{method:body?'POST':'GET',headers:{...(session.token?{authorization:'Bearer '+session.token}:{}),...(session.hostToken?{'x-host-token':session.hostToken}:{})},...(body?{body:JSON.stringify(body)}:{})}),{DB:db},now);return {...await r.json(),http:r.status};}
async function room(db,party,names){const host=await call(db,'rooms',{}, {name:names[0],mode:'phones',party});assert.equal(host.http,200);const all=[host];for(const [i,name] of names.slice(1).entries())all.push(await call(db,'join',{}, {name,code:host.code},1000001+i));return {path:'rooms/'+host.code,all,steps:JSON.parse(db.sqlite.prepare('SELECT question_order FROM rooms WHERE code=?').get(host.code).question_order).refs};}
const score=(s,name)=>s.players.find(p=>p.name===name).score;
test('Társasjáték: katalógus, ismeretlen játék és minimális létszám',async()=>{const db=quizDB();try{
 const catalog=await call(db,'catalog');assert.equal(catalog.features.party,true);assert.deepEqual(Object.keys(catalog.partyGames),['likely','bluff','bid','draw','race']);
 assert.equal((await call(db,'rooms',{}, {name:'A',mode:'phones',party:'nincs'})).http,400);
 const {path,all}=await room(db,'likely',['Anna','Béla']);const lobby=await call(db,path,all[0]);assert.equal(lobby.status,'lobby');assert.equal(lobby.party.game,'likely');assert.equal((await call(db,path+'/start',all[0],{})).http,409,'három játékos kell');
 }finally{db.sqlite.close();}});
test('Ki a legvalószínűbb: többségi szavazat pontot ér, a kör magától halad',async()=>{const db=quizDB();try{
 const {path,all,steps}=await room(db,'likely',['Anna','Béla','Cili']);assert.equal(steps.length,8);let t=1000000;
 let s=await call(db,path+'/start',all[0],{},t);assert.equal(s.status,'question');assert.equal(s.party.prompt,LIKELY[steps[0].p]);assert.deepEqual(s.party.options.map(o=>o.name),['Anna','Béla','Cili']);assert.equal(s.durationMs,30000);
 assert.equal((await call(db,path+'/answer',all[0],{round:0,value:7},t)).http,400);
 await call(db,path+'/answer',all[0],{round:0,value:1},t+1000);await call(db,path+'/answer',all[1],{round:0,value:1},t+2000);
 const again=await call(db,path+'/answer',all[0],{round:0,value:2},t+2500);assert.equal(again.party.mine,1,'a megismételt szavazat nem ír felül');assert.equal(again.party.result,undefined);
 s=await call(db,path+'/answer',all[2],{round:0,value:0},t+3000);assert.equal(s.status,'reveal');assert.equal(s.party.result[0].name,'Béla');assert.equal(s.party.result[0].count,2);assert.equal(score(s,'Anna'),100);assert.equal(score(s,'Béla'),100);assert.equal(score(s,'Cili'),0);assert.equal(s.autoNextAt,t+9000);
 assert.equal((await call(db,path,all[1],undefined,t+8999)).round,0);s=await call(db,path,all[1],undefined,t+9000);assert.equal(s.round,1);assert.equal(s.status,'question');
 // lejárat: senki nem szavaz, a szerver felfed és továbblép
 s=await call(db,path,all[1],undefined,t+9000+31000);assert.equal(s.status,'reveal');s=await call(db,path,all[1],undefined,t+9000+31000+6000);assert.equal(s.round,2);
 }finally{db.sqlite.close();}});
test('Hazugságvadász: hazugság írása, saját válasz tiltva, pont az igazságért és a megtévesztésért',async()=>{const db=quizDB();try{
 const {path,all,steps}=await room(db,'bluff',['Anna','Béla','Cili']);assert.equal(steps.length,10);assert.deepEqual(steps.slice(0,2).map(s=>s.t),['write','pick']);let t=1000000;
 const q=bankQuestion(steps[0].q),truth=q.a[q.correct];let s=await call(db,path+'/start',all[0],{},t);assert.equal(s.party.type,'write');assert.equal(s.party.prompt,q.q);assert.equal(JSON.stringify(s).includes(truth),false,'az igazság írás közben nem szivárog');
 assert.equal((await call(db,path+'/answer',all[0],{round:0,value:' '+truth.toUpperCase()+'. '},t)).http,409);assert.equal((await call(db,path+'/answer',all[0],{round:0,value:''},t)).http,400);
 await call(db,path+'/answer',all[0],{round:0,value:'Anna hazugsága'},t+1000);await call(db,path+'/answer',all[1],{round:0,value:'Béla hazugsága'},t+1000);s=await call(db,path+'/answer',all[2],{round:0,value:'béla  hazugsága!'},t+1000);
 assert.equal(s.round,1,'írás után rögtön jön a választás');assert.equal(s.party.type,'pick');assert.equal(s.party.options.length,3,'azonos hazugság egyszer szerepel');assert.ok(s.party.options.some(o=>o.text===truth));assert.equal(s.party.options.filter(o=>o.own).length,1);assert.equal(s.party.result,undefined);
 const index=text=>s.party.options.findIndex(o=>o.text===text);
 assert.equal((await call(db,path+'/answer',all[0],{round:1,value:index('Anna hazugsága')},t+2000)).http,409,'saját hazugság nem választható');
 await call(db,path+'/answer',all[0],{round:1,value:index(truth)},t+2000);await call(db,path+'/answer',all[1],{round:1,value:index('Anna hazugsága')},t+2000);s=await call(db,path+'/answer',all[2],{round:1,value:index('Anna hazugsága')},t+2000);
 assert.equal(s.status,'reveal');assert.equal(score(s,'Anna'),500+2*250);assert.equal(score(s,'Béla'),0);const lie=s.party.result.find(o=>o.text.toLowerCase().startsWith('béla'));assert.deepEqual(lie.authors.sort(),['Béla','Cili']);assert.equal(s.party.result.find(o=>o.truth).text,truth);assert.equal(s.party.roundNo,1);assert.equal(s.party.rounds,5);
 }finally{db.sqlite.close();}});
test('Licit-kvíz: a legközelebbi tipp nyer a tét szerint, a vesztes tét levonódik',async()=>{const db=quizDB();try{
 const {path,all,steps}=await room(db,'bid',['Anna','Béla']);assert.equal(steps.length,6);let t=1000000;const [prompt,truth]=BID[steps[0].b];
 let s=await call(db,path+'/start',all[0],{},t);assert.equal(s.party.prompt,prompt);assert.equal(s.party.truth,undefined);
 assert.equal((await call(db,path+'/answer',all[0],{round:0,value:1.5,wager:1},t)).http,400);assert.equal((await call(db,path+'/answer',all[0],{round:0,value:5,wager:4},t)).http,400);
 await call(db,path+'/answer',all[0],{round:0,value:truth,wager:3},t+1000);s=await call(db,path+'/answer',all[1],{round:0,value:truth+10,wager:2},t+1000);
 assert.equal(s.status,'reveal');assert.equal(s.party.truth,truth);assert.equal(score(s,'Anna'),300*3+200);assert.equal(score(s,'Béla'),0,'a levonás nem visz nulla alá');assert.equal(s.party.result[0].name,'Anna');assert.equal(s.party.result[1].off,10);
 }finally{db.sqlite.close();}});
test('Rajzolj és találd ki: a szó csak a rajzolónál, vonások összefűzve, találat időarányos pont',async()=>{const db=quizDB();try{
 const {path,all,steps}=await room(db,'draw',['Anna','Béla','Cili']);assert.equal(steps.length,8);let t=1000000;const word=DRAW[steps[0].w];
 let s=await call(db,path+'/start',all[0],{},t);assert.equal(s.party.drawer,'Anna');assert.equal(s.party.word,word);assert.equal(s.party.drawing,true);
 const guest=await call(db,path,all[1],undefined,t);assert.equal(guest.party.word,undefined);assert.equal(guest.party.length,word.length);assert.equal(JSON.stringify(guest).includes('"'+word+'"'),false);
 await call(db,path+'/answer',all[0],{round:0,strokes:[[1,2,3,4]]},t+1000);s=await call(db,path+'/answer',all[0],{round:0,strokes:[[5,6,7,8]]},t+2000);assert.deepEqual(s.party.strokes,[[1,2,3,4],[5,6,7,8]]);assert.equal(s.answered,false);
 assert.equal((await call(db,path+'/answer',all[0],{round:0,strokes:[[1,2,3]]},t+2000)).http,400);s=await call(db,path+'/answer',all[0],{round:0,strokes:[[9,9,9,9]],clear:true},t+2500);assert.deepEqual(s.party.strokes,[[9,9,9,9]]);
 const miss=await call(db,path+'/answer',all[1],{round:0,value:'valami más'},t+3000);assert.equal(miss.miss,true);assert.equal(miss.answered,false);
 s=await call(db,path+'/answer',all[1],{round:0,value:' '+word.toUpperCase()+'! '},t+7000);assert.equal(s.answered,true);assert.equal(s.status,'question');assert.deepEqual(s.party.found,['Béla']);assert.deepEqual((await call(db,path,all[2],undefined,t+7000)).party.strokes,[[9,9,9,9]]);
 s=await call(db,path+'/answer',all[2],{round:0,value:word},t+35000);assert.equal(s.status,'reveal');assert.equal(s.party.word,word);assert.equal(score(s,'Béla'),200+270);assert.equal(score(s,'Cili'),200+150);assert.equal(score(s,'Anna'),200);
 s=await call(db,path,all[2],undefined,t+35000+5000);assert.equal(s.round,1);assert.equal(s.party.drawer,'Béla');assert.equal(s.party.word,undefined);
 }finally{db.sqlite.close();}});
test('Villámkör: csak a leggyorsabb helyes válasz ér pontot, a hibás tipp levonás, találatra a kör lezár',async()=>{const db=quizDB();try{
 const {path,all,steps}=await room(db,'race',['Anna','Béla','Cili']);assert.equal(steps.length,10);let t=1000000;const q=bankQuestion(steps[0].q),bad=(q.correct+1)%4;
 let s=await call(db,path+'/start',all[0],{},t);assert.equal(s.party.type,'race');assert.deepEqual(s.party.options,q.a);assert.equal(s.party.correct,undefined);assert.equal(s.durationMs,15000);
 s=await call(db,path+'/answer',all[0],{round:0,value:bad},t+1000);assert.equal(s.status,'question','hibás tipp után megy tovább a kör');assert.equal(s.answered,true);
 s=await call(db,path+'/answer',all[1],{round:0,value:q.correct},t+2000);assert.equal(s.status,'reveal');assert.equal(s.party.winner,'Béla');assert.deepEqual(s.party.wrong,['Anna']);assert.equal(score(s,'Béla'),300);assert.equal(score(s,'Anna'),0);
 assert.equal((await call(db,path+'/answer',all[2],{round:0,value:q.correct},t+2500)).http,409,'találat után nincs több válasz');
 s=await call(db,path,all[2],undefined,t+6000);assert.equal(s.round,1);
 // a második körben Anna előbb téved (−50), Béla megint talál: 600; Anna nem megy nulla alá
 const q2=bankQuestion(steps[1].q);await call(db,path+'/answer',all[0],{round:1,value:(q2.correct+1)%4},t+7000);s=await call(db,path+'/answer',all[1],{round:1,value:q2.correct},t+8000);assert.equal(score(s,'Béla'),600);assert.equal(score(s,'Anna'),0);
 }finally{db.sqlite.close();}});
