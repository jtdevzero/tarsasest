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
 await Promise.all(guests.slice(0,-1).map(g=>call(db,path+'/answer',g,{round:0,choice:correct},1007500)));
 const twice=await call(db,path+'/answer',guests[0],{round:0,choice:(correct+1)%4},1008000);assert.equal(twice.status,'question');assert.equal(twice.countAnswered,size-1);assert.ok(twice.players.every(p=>p.score===0));
 const last=await call(db,path+'/answer',guests.at(-1),{round:0,choice:correct},1007500);assert.equal(last.status,'reveal','az utolsó válasz után a szerver magától felfed');assert.equal(last.autoNextAt,1010500);assert.equal((await call(db,path+'/answer',guests[0],{round:0,choice:(correct+1)%4},1008000)).http,200,'a megismételt válasz nem hiba, de nem is ír felül');const reveal=await call(db,path+'/reveal',host,{round:0},1009000);assert.equal(reveal.http,200,'a felfedés megismételhető');assert.equal(reveal.question.correct,correct);assert.equal(reveal.countAnswered,size);assert.ok(reveal.players.every(p=>p.score===750));
 const next=await call(db,path+'/next',host,{round:0},1010000);assert.equal(next.round,1);assert.equal((await call(db,path+'/answer',guests[0],{round:0,choice:correct},1011000)).http,409);
 assert.equal((await call(db,'join',{}, {name:'Késő',code:host.code},1011000)).http,409);
 assert.equal((await call(db,path,guests[0],undefined,1040500)).status,'question','a határidő utáni türelmi időn belül még nincs felfedés');const auto=await call(db,path,guests[0],undefined,1041000);assert.equal(auto.status,'reveal','lejárt kört a szerver házigazda nélkül is felfed');assert.ok(Number.isInteger(auto.question.correct));assert.equal((await call(db,path+'/answer',guests[0],{round:1,choice:correct},1041500)).http,409);assert.equal((await call(db,path+'/reveal',host,{round:1},1042000)).http,200);assert.equal((await call(db,path+'/next',host,{round:1},1043000)).round,2);
 const second=bankQuestion(JSON.parse(row.question_order).refs[2]).correct;await Promise.all(guests.map(g=>call(db,path+'/answer',g,{round:2,choice:second},1045000)));const waiting=await call(db,path,guests[0],undefined,1047999);assert.equal(waiting.status,'reveal');assert.equal(waiting.round,2);assert.equal(waiting.autoNextAt,1048000);const moved=await call(db,path,guests[0],undefined,1048000);assert.equal(moved.status,'question','3 mp után a szerver magától továbblép');assert.equal(moved.round,3);assert.equal(moved.autoNextAt,undefined);assert.equal(moved.deadline,1078000);
 assert.equal((await call(db,path,host,undefined,1012000)).role,'display');assert.equal((await call(db,path,guests[0],undefined,1012000)).role,'player');
 assert.equal((await call(db,path+'/close',host,{})).closed,true);assert.equal((await call(db,path+'/close',host,{})).closed,true);assert.equal((await call(db,path,guests[0])).http,410);
 assert.equal(db.sqlite.prepare('SELECT COUNT(*) AS n FROM answers').get().n,size*2);assert.equal(db.sqlite.prepare('SELECT COUNT(*) AS n FROM players').get().n,size+1);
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
import {AVATARS as SERVER_AVATARS,PICTURE_ALIASES} from '../../tarsas/kozos-kviz/worker.js';import {AVATARS as CLIENT_AVATARS} from '../../shared/core/room-client.mjs';import {PICTURES} from '../../tarsas/kozos-kviz/pictures.mjs';import {existsSync,readFileSync} from 'node:fs';
test('a kliens és a szerver avatárlistája azonos',()=>assert.deepEqual(SERVER_AVATARS,CLIENT_AVATARS));
test('képes szoba: a kiküldött képnév semleges, létező és bájtra azonos másolat',async()=>{
 const names=PICTURES.flatMap(p=>p.answers).join(' ').toLowerCase();assert.deepEqual(Object.keys(PICTURE_ALIASES).sort(),PICTURES.map(p=>p.image).sort());assert.equal(new Set(Object.values(PICTURE_ALIASES)).size,PICTURES.length);
 for(const [source,alias] of Object.entries(PICTURE_ALIASES)){assert.match(alias,/^images\/person-[a-z]+\.webp$/);const word=alias.slice(14,-5);assert.ok(!names.includes(word),alias);const dir='tarsas/kozos-kviz/';assert.ok(existsSync(dir+alias),alias);assert.ok(readFileSync(dir+alias).equals(readFileSync(dir+source)),alias);}
 const db=quizDB();try{const h=await call(db,'rooms',{}, {name:'Kép',mode:'phones',source:'bank',kind:'picture'});const s=await call(db,'rooms/'+h.code+'/start',h,{});assert.ok(Object.values(PICTURE_ALIASES).includes(s.question.image),s.question.image);assert.ok(!Object.keys(PICTURE_ALIASES).includes(s.question.image));}finally{db.sqlite.close();}
});
test('lejárt szobák takarítása új szoba létrehozásakor; az élő szoba megmarad',async()=>{
 const db=quizDB();try{const day=24*60*60*1000,old=await call(db,'rooms',{}, {name:'Régi',mode:'phones',source:'bank',timeLimit:15},1000000),g=await call(db,'join',{}, {name:'Vendég',code:old.code},1000000);await call(db,'rooms/'+old.code+'/start',old,{},1001000);await call(db,'rooms/'+old.code+'/answer',g,{round:0,choice:0},1002000);
 const live=await call(db,'rooms',{}, {name:'Élő',mode:'phones',source:'bank',timeLimit:15},1000000+day);assert.equal(db.sqlite.prepare('SELECT COUNT(*) AS n FROM rooms').get().n,2,'a lejárat utáni egy órában még nem törlünk');
 await call(db,'rooms',{}, {name:'Új',mode:'phones',source:'bank',timeLimit:15},1000000+day+61*60*1000);
 assert.deepEqual(db.sqlite.prepare('SELECT code FROM rooms ORDER BY created_at').all().map(r=>r.code).includes(old.code),false);assert.equal(db.sqlite.prepare('SELECT COUNT(*) AS n FROM players WHERE room_code=?').get(old.code).n,0);assert.equal(db.sqlite.prepare('SELECT COUNT(*) AS n FROM answers WHERE room_code=?').get(old.code).n,0);assert.equal(db.sqlite.prepare('SELECT COUNT(*) AS n FROM rooms WHERE code=?').get(live.code).n,1);
 }finally{db.sqlite.close();}
});
test('az állapotlekérdezés kéréskorlátja nem ír az adatbázisba, a POST továbbra is számolódik',async()=>{
 const db=quizDB();try{const env={DB:db,ENABLE_API_LIMITS:true},req=(path,session,body)=>handle(new Request('https://example.test/api/'+path,{method:body?'POST':'GET',headers:{'cf-connecting-ip':'203.0.113.9',...(session?.token?{authorization:'Bearer '+session.token}:{}),...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),env,2000000);
 const h=await (await req('rooms',null,{name:'Gazda',mode:'phones',source:'bank',timeLimit:15})).json(),count=()=>db.sqlite.prepare('SELECT COALESCE(SUM(hits),0) AS n FROM quiz_api_limits').get().n,before=count();
 for(let i=0;i<5;i++)assert.equal((await req('rooms/'+h.code,h)).status,200);assert.equal(count(),before);
 let limited=0;for(let i=0;i<3001;i++)if((await req('rooms/'+h.code,h)).status===429)limited++;assert.ok(limited>=1,'a memóriás korlát is érvényesül');
 }finally{db.sqlite.close();}
});

test('Csavarok: joker egyszer, lopós kör, dupla finálé, pontszám nem megy nulla alá',async()=>{
 const db=quizDB();try{const host=await call(db,'rooms',{}, {name:'Anna',mode:'phones',source:'bank',timeLimit:30,twists:true});assert.equal(host.http,200);const path='rooms/'+host.code;
 const guest=await call(db,'join',{}, {name:'Béla',code:host.code});const refs=JSON.parse(db.sqlite.prepare('SELECT question_order FROM rooms WHERE code=?').get(host.code).question_order).refs;assert.equal(refs.length,8);
 let t=1000000,state=await call(db,path+'/start',host,{},t);assert.equal(state.twists.kind,'');assert.equal(state.twists.jokerRound,null);
 const play=async(round,a,b)=>{const ok=bankQuestion(refs[round]).correct,bad=(ok+1)%4;await call(db,path+'/answer',host,{round,choice:a?ok:bad},t+7500);const r=await call(db,path+'/answer',guest,{round,choice:b?ok:bad},t+7500);assert.equal(r.status,'reveal');const next=await call(db,path+'/next',host,{round},t+8000);t+=8000;return {r,next};};
 const score=(s,name)=>s.players.find(p=>p.name===name).score;
 // 0. kör: Béla jokerrel téved (−200, de nem megy nulla alá), Anna talál: 750
 assert.equal((await call(db,path+'/joker',guest,{round:1},t)).http,409,'csak a futó körre');const armed=await call(db,path+'/joker',guest,{round:0},t);assert.equal(armed.http,200);assert.equal(armed.twists.jokerRound,0);assert.equal((await call(db,path+'/joker',guest,{round:0},t)).http,409,'egy joker jár');
 let x=await play(0,true,false);assert.equal(score(x.r,'Anna'),750);assert.equal(score(x.r,'Béla'),0);
 // 1. kör: Anna jokerrel talál: +1500; válasz után már nem játszható ki
 assert.equal((await call(db,path+'/joker',host,{round:1},t)).http,200);x=await play(1,true,true);assert.equal(score(x.r,'Anna'),2250);assert.equal(score(x.r,'Béla'),750-200);assert.equal((await call(db,path+'/joker',guest,{round:2},t)).http,409);
 for(const round of [2,3,4]){x=await play(round,true,true);}assert.equal(x.next.twists.kind,'steal');assert.equal(score(x.r,'Anna'),4500);assert.equal(score(x.r,'Béla'),2800);
 // 5. kör lopós: Béla téved (−150), Anna megkapja (+150)
 x=await play(5,true,false);assert.equal(score(x.r,'Anna'),4500+750+150);assert.equal(score(x.r,'Béla'),2800-150);
 x=await play(6,false,false);assert.equal(x.next.twists.kind,'final');
 // 7. kör dupla finálé
 x=await play(7,false,true);assert.equal(score(x.r,'Béla'),2650+1500);assert.equal(score(x.r,'Anna'),5400);assert.equal(x.next.status,'finished');assert.equal(score(x.next,'Béla'),4150);
 // csavarok nélküli szobában nincs joker
 const plain=await call(db,'rooms',{}, {name:'Cili',mode:'phones',source:'bank',timeLimit:30});await call(db,'join',{}, {name:'Dani',code:plain.code});const ps=await call(db,'rooms/'+plain.code+'/start',plain,{},t);assert.equal(ps.twists,undefined);assert.equal((await call(db,'rooms/'+plain.code+'/joker',plain,{round:0},t)).http,409);
 }finally{db.sqlite.close();}
});

test('Csapatkvíz: körbeosztott csapatok, a bábu a találati arány szerint lép, csapatátlag',async()=>{
 const db=quizDB();try{const host=await call(db,'rooms',{}, {name:'Anna',mode:'phones',source:'bank',timeLimit:30,teams:2});const path='rooms/'+host.code;
 const all=[host];for(const [i,name] of ['Béla','Cili','Dani'].entries())all.push(await call(db,'join',{}, {name,code:host.code},1000001+i));
 const refs=JSON.parse(db.sqlite.prepare('SELECT question_order FROM rooms WHERE code=?').get(host.code).question_order).refs;let t=1000010;
 let s=await call(db,path+'/start',host,{},t);assert.equal(s.teams.length,2);assert.deepEqual(s.teams.map(x=>x.members),[2,2]);assert.equal(s.trackLength,24);const team=name=>s.players.find(p=>p.name===name).team;assert.equal(team('Anna'),0);assert.equal(team('Béla'),1);assert.equal(team('Cili'),0);assert.equal(team('Dani'),1);
 const ok=bankQuestion(refs[0]).correct,bad=(ok+1)%4;
 // Piros (Anna, Cili): mindketten találnak → 3 mező; Kék (Béla, Dani): egy talál → 2 mező (1,5 kerekítve)
 for(const [i,p] of all.entries())s=await call(db,path+'/answer',p,{round:0,choice:i===3?bad:ok},t+7500);
 assert.equal(s.status,'reveal');assert.deepEqual(s.teams.map(x=>x.position),[3,2]);assert.deepEqual(s.teams.map(x=>x.score),[750,375]);
 const plain=await call(db,'rooms',{}, {name:'Emma',mode:'phones',source:'bank',timeLimit:30});await call(db,'join',{}, {name:'Feri',code:plain.code});assert.equal((await call(db,'rooms/'+plain.code+'/start',plain,{},t)).teams,undefined);
 }finally{db.sqlite.close();}
});
test('egy szobában minden figura egyszer szerepel: foglalt választás helyett szabad jár',async()=>{
 const db=quizDB();try{const host=await call(db,'rooms',{}, {name:'Emma',mode:'phones',source:'bank',timeLimit:30,avatar:'🦊'});
 const same=await call(db,'join',{}, {name:'Feri',code:host.code,avatar:'🦊'});assert.equal(same.http,200);assert.equal(same.avatarTaken,true);
 const own=await call(db,'join',{}, {name:'Gizi',code:host.code,avatar:'🐸'});assert.equal(own.avatarTaken,undefined);
 const rush=await Promise.all(Array.from({length:21},(_,i)=>call(db,'join',{}, {name:'Vendég '+i,code:host.code,avatar:'🐸'})));assert.ok(rush.every(r=>r.http===200));
 const state=await call(db,'rooms/'+host.code,host);assert.equal(state.players.length,24);assert.equal(new Set(state.players.map(p=>p.avatar)).size,24);
 assert.equal(state.players.find(p=>p.name==='Emma').avatar,'🦊');assert.equal(state.players.find(p=>p.name==='Gizi').avatar,'🐸');
 const tv=await call(db,'rooms',{}, {name:'Kijelző',mode:'stage',hostRole:'display',source:'bank',timeLimit:30});const a=await call(db,'join',{}, {name:'Anna',code:tv.code,avatar:'🦊'}),b=await call(db,'join',{}, {name:'Béla',code:tv.code,avatar:'🦊'});
 assert.equal(a.avatarTaken,undefined);assert.equal(b.avatarTaken,true);const seen=await call(db,'rooms/'+tv.code,tv);assert.equal(new Set(seen.players.map(p=>p.avatar)).size,2);
 }finally{db.sqlite.close();}
});
test('választható kvízhossz: 8–20 kérdés, a ki nem tölthető szűrés érthető hibát ad',async()=>{
 const db=quizDB();try{const cat=await call(db,'catalog');assert.deepEqual(cat.counts,[8,12,16,20]);assert.equal(cat.features.questionCount,true);assert.equal(cat.pools[''].length,4);assert.ok(cat.pools[''][0]>=cat.pools[''][3]);
 for(const count of [8,12,16,20]){const host=await call(db,'rooms',{}, {name:'Emma',mode:'phones',source:'bank',timeLimit:30,count});await call(db,'join',{}, {name:'Feri',code:host.code});const s=await call(db,'rooms/'+host.code+'/start',host,{});assert.equal(s.total,count);}
 const plain=await call(db,'rooms',{}, {name:'Emma',mode:'phones',source:'bank',timeLimit:30});await call(db,'join',{}, {name:'Feri',code:plain.code});assert.equal((await call(db,'rooms/'+plain.code+'/start',plain,{})).total,8);
 const odd=await call(db,'rooms',{}, {name:'Emma',mode:'phones',source:'bank',timeLimit:30,count:999});await call(db,'join',{}, {name:'Feri',code:odd.code});assert.equal((await call(db,'rooms/'+odd.code+'/start',odd,{})).total,8);
 const small=Object.entries(cat.pools).find(([k,v])=>k&&v[0]>=8&&v[0]<20);assert.ok(small);const bad=await call(db,'rooms',{}, {name:'Emma',mode:'phones',source:'bank',timeLimit:30,count:20,category:small[0]});assert.equal(bad.http,400);assert.match(bad.error,/nincs 20 különböző kérdés/);
 }finally{db.sqlite.close();}
});
