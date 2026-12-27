import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {quizDB} from '../support/quiz-db.mjs';
import worker from '../../backends/activity-live/worker.mjs';

test('Activity D1 – szerepek, rajz, szünet, ütközés és kvíz elkülönítése',async t=>{
 const DB=quizDB();t.after(()=>DB.sqlite.close());
 const schema=readFileSync('tarsas/kozos-kviz/schema-deploy.sql','utf8');
 DB.sqlite.exec(schema);DB.sqlite.exec(schema);
 let path='/api/activity/rooms';
 const request=(suffix,token,body,origin='https://jtdevzero.github.io')=>worker.fetch(new Request('https://quiz.example'+path+suffix,{
  method:body?'POST':'GET',headers:{origin,'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined
 }),{DB});
 async function call(suffix,token,body,status=200){
  const res=await request(suffix,token,body);
  const out=await res.json();assert.equal(res.status,status,out.error);
  assert.match(res.headers.get('cache-control'),/no-store/);
  return out;
 }
 assert.equal((await request('',null,{},'https://invalid.example')).status,403);
 const tv=await call('',null,{variant:'board',world:'castle',count:6,finish:150,seconds:60},201);
 path+='/'+tv.code;
 const phones=[];
 for(let i=0;i<12;i++)phones.push((await call('/join',null,{name:'P'+i},201)).token);
 const host=tv.token;
 let s=await call('/start',host,{revision:12});
 const act=async(action,token,extra={})=>s=await call('/'+action,token,{revision:s.revision,...extra});
 await call('/roll',phones[1],{revision:s.revision},403);
 await act('adjust',host,{team:0,delta:1});
 await act('roll',phones[0]);
 // Deterministic drawing fixture in isolated SQLite, irrespective of the random die.
 DB.sqlite.exec("UPDATE activity_live_v2 SET snapshot=json_set(snapshot,'$.mode','draw','$.open',json('false'))");
 await act('begin',phones[0]);
 assert.ok(s.card);
 for(const token of [host,...phones.slice(1)]){
  const other=await call('',token);
  assert.ok(!('card' in other));assert.ok(!JSON.stringify(other).includes(s.card));
 }
 const drawing={revision:s.revision,version:0,points:[[3,5,1],[9,9,0]]};
 await call('/ink',phones[6],drawing,403);
 await call('/ink',phones[0],drawing);
 assert.deepEqual((await call('',host)).ink,drawing.points);
 await act('pause',host);assert.equal(s.phase,'paused');
 assert.ok(!('card' in await call('',phones[0])));
 await act('resume',host);
 const pair=await Promise.all([1,2].map(()=>request('/hit',phones[0],{revision:s.revision})));
 assert.deepEqual(pair.map(r=>r.status).sort(),[200,409]);
 s=await call('',host);assert.equal(s.stats.hits,1);
 await act('next',host);assert.equal(s.presenter,s.players[1].id);
 assert.equal(DB.sqlite.prepare('select count(*) n from rooms').get().n,0);
});
