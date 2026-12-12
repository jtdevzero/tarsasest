import test from 'node:test';import assert from 'node:assert/strict';
import {API_BASE,ROOM_KEY,readRoom,saveRoom,forgetRoom,sessionRecord,acceptRoom,roomRequest,remainingMs} from '../../shared/core/room-client.mjs';
const record=()=>sessionRecord({code:'ABC234',token:'a'.repeat(48),hostToken:'b'.repeat(48),answer:'PRIVATE'});
class Store{constructor(){this.data=new Map();}getItem(k){return this.data.get(k)??null;}setItem(k,v){this.data.set(k,v);}removeItem(k){this.data.delete(k);}}
test('online token csak saját verziózott kulcson, visszaellenőrzéssel; régi és ismeretlen mentés nem változik',()=>{const s=new Store();s.setItem('tarsas-multiquiz-session-v1','eredeti');const r=record();saveRoom(s,r);assert.deepEqual(readRoom(s),r);assert.ok(!s.getItem(ROOM_KEY).includes('PRIVATE'));assert.throws(()=>saveRoom(s,{...r,code:'DEF234'}),/másik szoba/);forgetRoom(s,{...r,token:'c'.repeat(48)});assert.ok(readRoom(s));forgetRoom(s,r);assert.equal(readRoom(s),null);assert.equal(s.getItem('tarsas-multiquiz-session-v1'),'eredeti');const unknown=JSON.stringify({...r,schemaVersion:99});s.setItem(ROOM_KEY,unknown);assert.throws(()=>saveRoom(s,r),/verziója/);assert.equal(s.getItem(ROOM_KEY),unknown);});
test('régi kör/kevesebb válasz nem írhatja vissza az újabb szobaállapotot',()=>{const current={code:'ABC234',status:'question',round:2,revision:9,countAnswered:4,serverTime:1,players:[],total:8,deadline:30000,durationMs:30000,question:{text:'Kérdés?',category:'Általános',options:['A','B','C','D']}};assert.equal(acceptRoom(current,{...current,revision:5,round:1}),current);assert.equal(acceptRoom(current,{...current,countAnswered:3}),current);const reveal={...current,status:'reveal',revision:10,question:{...current.question,correct:1}};assert.equal(acceptRoom(current,reveal),reveal);assert.equal(remainingMs({deadline:10000},1000,8000),1000);assert.equal(remainingMs({deadline:10000},1000,9999),0);});
test('hitelesítő adat kizárólag rögzített API-hoz; redirect és idegen útvonal tiltott',async()=>{let called=0;const r=record();await roomRequest('rooms/ABC234/answer',{session:r,body:{choice:2,round:0},fetcher:async(url,options)=>{called++;assert.equal(url.href,API_BASE+'rooms/ABC234/answer');assert.equal(options.redirect,'error');assert.equal(options.cache,'no-store');assert.equal(options.headers.authorization,'Bearer '+r.token);assert.deepEqual(JSON.parse(options.body),{choice:2,round:0});return Response.json({ok:true});}});assert.equal(called,1);await assert.rejects(roomRequest('https://other.test',{session:r,fetcher:()=>{throw Error('nem hívható');}}),/Ismeretlen/);});
test('hálózati hiba, timeout és HTTP hiba magyar üzenet; lejárt token megkülönböztethető',async()=>{await assert.rejects(roomRequest('catalog',{fetcher:async()=>{throw new TypeError('Failed to fetch');}}),/internetkapcsolatot/);await assert.rejects(roomRequest('catalog',{fetcher:async()=>Response.json({error:'Lezárt szoba'},{status:410})}),e=>e.status===410&&e.message==='Lezárt szoba');await assert.rejects(roomRequest('catalog',{timeoutMs:5,fetcher:(_,options)=>new Promise((resolve,reject)=>options.signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError'))))}),/időben/);});

test('hibás kérdés vagy idő előtti megoldás nem kerülhet a felület állapotába',()=>{const s={code:'ABC234',status:'question',round:0,total:8,serverTime:1,deadline:30000,durationMs:30000,countAnswered:0,players:[],question:{category:'Általános',text:'Kérdés?',options:['A','B','C','D']}};assert.equal(acceptRoom(null,s),s);assert.throws(()=>acceptRoom(s,{...s,question:{...s.question,correct:0}}),/formátuma/);assert.throws(()=>acceptRoom(s,{...s,players:[null]}),/hiányos/);assert.throws(()=>acceptRoom(s,{...s,question:null}),/formátuma/);});

test('régi API végállapota: round=total esetén is megjelenhet a szerver-ranglista',()=>{const finished={code:'ABC234',status:'finished',round:8,total:8,serverTime:1000,deadline:30000,durationMs:30000,countAnswered:2,players:[{name:'Ági',score:7500},{name:'Béla',score:7000}]};assert.equal(acceptRoom(null,finished),finished);assert.throws(()=>acceptRoom(null,{...finished,status:'question'}),/hiányos/);assert.throws(()=>acceptRoom(null,{...finished,round:9}),/hiányos/);});

test('Szobaváltás csak a kiválasztott korábbi belépést cseréli le',()=>{
  const storage=new Store(), old=record();
  const next=sessionRecord({code:'DEF567',token:'d'.repeat(48)});
  saveRoom(storage,old);
  assert.throws(()=>saveRoom(storage,next));
  assert.throws(()=>saveRoom(storage,next,{...old,token:'c'.repeat(48)}));
  assert.deepEqual(readRoom(storage),old);
  saveRoom(storage,next,old);
  forgetRoom(storage,old);
  assert.deepEqual(readRoom(storage),next);
});
