import test from 'node:test';import assert from 'node:assert/strict';
import {quizDB} from '../support/quiz-db.mjs';import {handle} from '../../tarsas/kozos-kviz/worker.js';import {bankQuestion} from '../../tarsas/kozos-kviz/room-bank.mjs';
async function call(db,path,session={},body,now=1000000){const r=await handle(new Request('https://example.test/api/'+path,{method:body?'POST':'GET',headers:{...(session.token?{authorization:'Bearer '+session.token}:{}),...(session.hostToken?{'x-host-token':session.hostToken}:{})},...(body?{body:JSON.stringify(body)}:{})}),{DB:db},now);return {...await r.json(),http:r.status};}
for(const size of [2,5,8])test(`TV-kijelző és ${size} telefon: nincs fantomjátékos, szerverpont és egyszeri válasz`,async()=>{
 const db=quizDB();try{const host=await call(db,'rooms',{}, {name:'Kijelző',mode:'stage',hostRole:'display',source:'bank',timeLimit:30});assert.equal(host.http,200);const path='rooms/'+host.code;
 assert.equal((await call(db,path+'/start',host,{})).http,409);
 const guests=await Promise.all(Array.from({length:size},(_,i)=>call(db,'join',{}, {name:'Játékos '+i,code:host.code,avatar:i?'🐼':'🦊'})));
 const start=await call(db,path+'/start',host,{});assert.equal(start.role,'display');assert.equal(start.players.length,size);assert.equal(start.question.correct,undefined);assert.equal(start.countAnswered,0);
 const row=db.sqlite.prepare('SELECT question_order FROM rooms WHERE code=?').get(host.code);const correct=bankQuestion(JSON.parse(row.question_order).refs[0]).correct;
 assert.equal((await call(db,path+'/answer',host,{round:0,choice:correct})).http,403);
 for(const action of ['reveal','next','close'])assert.equal((await call(db,path+'/'+action,guests[0],{round:0})).http,403);
 await Promise.all(guests.map(g=>call(db,path+'/answer',g,{round:0,choice:correct},1007500)));
 const twice=await call(db,path+'/answer',guests[0],{round:0,choice:(correct+1)%4},1008000);assert.equal(twice.countAnswered,size);assert.ok(twice.players.every(p=>p.score===0));
 const reveal=await call(db,path+'/reveal',host,{round:0},1009000);assert.equal(reveal.question.correct,correct);assert.equal(reveal.countAnswered,size);assert.ok(reveal.players.every(p=>p.score===750));
 const next=await call(db,path+'/next',host,{round:0},1010000);assert.equal(next.round,1);assert.equal((await call(db,path+'/answer',guests[0],{round:0,choice:correct},1011000)).http,409);
 assert.equal((await call(db,path+'/answer',guests[0],{round:1,choice:correct},1040000)).http,409);assert.equal((await call(db,'join',{}, {name:'Késő',code:host.code},1011000)).http,409);
 assert.equal((await call(db,path,host,undefined,1012000)).role,'display');assert.equal((await call(db,path,guests[0],undefined,1012000)).role,'player');
 assert.equal((await call(db,path+'/close',host,{})).closed,true);assert.equal((await call(db,path+'/close',host,{})).closed,true);assert.equal((await call(db,path,guests[0])).http,410);
 assert.equal(db.sqlite.prepare('SELECT COUNT(*) AS n FROM answers').get().n,size);assert.equal(db.sqlite.prepare('SELECT COUNT(*) AS n FROM players').get().n,size+1);
 assert.equal((await call(db,'join',{}, {code:host.code,name:'Új'})).http,410);
 }finally{db.sqlite.close();}
});
test('régi játszó házigazda és régi kliens: a lezárt szoba 410-et ad, nincs adatvesztés',async()=>{const db=quizDB();try{const h=await call(db,'rooms',{}, {name:'Régi',mode:'phones'});const p='rooms/'+h.code;assert.equal((await call(db,p,h)).players.length,1);assert.equal((await call(db,p+'/close',{hostToken:h.hostToken},{})).http,401);await call(db,p+'/close',h,{});assert.equal((await call(db,p,h)).http,410);assert.equal(db.sqlite.prepare('SELECT COUNT(*) AS n FROM rooms').get().n,1);}finally{db.sqlite.close();}});
test('kijelző és 24 válaszoló: a kijelző nem fogyaszt helyet',async()=>{const db=quizDB();try{const h=await call(db,'rooms',{}, {name:'TV',mode:'stage',hostRole:'display',source:'bank',timeLimit:15});for(let i=0;i<24;i++)assert.equal((await call(db,'join',{}, {name:'J'+i,code:h.code})).http,200);assert.equal((await call(db,'join',{}, {name:'Tele',code:h.code})).http,409);assert.equal((await call(db,'rooms/'+h.code,h)).players.length,24);}finally{db.sqlite.close();}});

test('lezárás és válasz/körváltás versenye: nincs késői pont vagy ál-végeredmény',async()=>{
 for(const action of ['answer','next']){const db=quizDB();try{const host=await call(db,'rooms',{}, {name:'Host',mode:'phones',source:'bank',timeLimit:30});const path='rooms/'+host.code;await call(db,path+'/start',host,{});if(action==='next')await call(db,path+'/reveal',host,{round:0});
 const prepare=db.prepare.bind(db);let fired=false;db.prepare=sql=>{const wrapped=prepare(sql);if(!fired&&(action==='answer'?sql.startsWith('INSERT OR IGNORE INTO answers'):sql.startsWith('UPDATE rooms SET round=round+1')))return {bind(...values){const stmt=wrapped.bind(...values);return {...stmt,run:async()=>{fired=true;await call(db,path+'/close',host,{});return stmt.run();}};}};return wrapped;};
 const result=await call(db,path+'/'+action,host,{round:0,choice:0});assert.equal(result.http,action==='answer'?409:410);assert.equal(db.sqlite.prepare('SELECT COUNT(*) AS n FROM answers').get().n,0);assert.equal((await call(db,path,host)).http,410);
 }finally{db.sqlite.close();}}
});
