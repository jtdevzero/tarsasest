import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openRooms } from '../../backends/activity-live/store.mjs';
import { createActivityAPI } from '../../backends/activity-live/server.mjs';
import { activityRequest } from '../../shared/activity-live/request.mjs';

for (const board of [false,true]) test('Activity újraindítás, titkos lap, lejárat – '+(board?'pálya':'gyors'), async t=>{
  const dir=mkdtempSync(join(tmpdir(),'activity-'));
  const filename=join(dir,'rooms.sqlite');
  let rooms, api, time=100000;
  t.after(()=>{rooms?.close();rmSync(dir,{recursive:true,force:true});});
  function restart(){
    rooms?.close();
    rooms=openRooms(filename);
    api=createActivityAPI({rooms,now:()=>time,roll:()=>2});
  }
  restart();
  async function call(path,token,body,status=200){
    const res=await api(new Request('http://localhost/api/activity/rooms'+path,{
      method:body?'POST':'GET',headers:{authorization:'Bearer '+token,'content-type':'application/json'},
      body:JSON.stringify(body)
    }));
    assert.equal(res.status,status);
    return res.json();
  }
  const tv=await call('',null,board?{variant:'board',seconds:30,count:2}:{},201);
  const path='/'+tv.code, phones=[];
  for(const name of ['Anna','Béla','Cili','Dani'])
    phones.push((await call(path+'/join',null,{name},201)).token);
  restart();
  const lobby=await call(path,tv.token);
  assert.equal(lobby.players.length,4);
  let state=await call(path+'/start',tv.token,{revision:lobby.revision});
  if(board)state=await call(path+'/roll',phones[0],{revision:state.revision});
  state=await call(path+'/begin',phones[0],{revision:state.revision});
  if(!board)state=await call(path+'/hit',phones[0],{revision:state.revision});
  assert.ok(state.card);
  time+=1200;
  restart();
  const restored=await call(path,phones[0]);
  assert.deepEqual(restored,{...state,serverTime:time});
  assert.equal((await call(path,tv.token)).card,undefined);
  await call(path,'invalid',undefined,401);
  for(const token of [tv.token,...phones])assert.equal(readFileSync(filename).includes(token),false);
  time=state.deadline+1;
  await call(path+'/hit',phones[0],{revision:state.revision},409);
  restart();
  const ended=await call(path,tv.token);
  assert.equal(ended.phase,'summary');
  assert.equal(ended.revision,state.revision+1);
  assert.deepEqual(ended.scores,state.scores);
  time+=86400000;
  await call(path,tv.token,undefined,404);
  assert.equal(rooms.size,0);
});

for (const bodyStalls of [false,true]) test('Activity időkorlát, nincs dupla POST – '+(bodyStalls?'választörzs':'fejléc'),async()=>{
  let calls=0;
  const fetcher=async(_,options)=>{
    calls++;
    const stall=()=>new Promise((_,reject)=>options.signal.addEventListener('abort',()=>reject(Error('aborted')),{once:true}));
    return bodyStalls?{ok:true,json:stall}:stall();
  };
  await assert.rejects(activityRequest('/ABC234/hit',{revision:2},null,{fetcher,timeout:20}),/időben/);
  assert.equal(calls,1);
});
test('Activity kliens megőrzi a lejárt szoba státuszkódját',async()=>{
  await assert.rejects(activityRequest('/ABC234',null,null,{
    fetcher:async()=>Response.json({error:'Lejárt'},{status:404})
  }),{status:404,message:'Lejárt'});
});
