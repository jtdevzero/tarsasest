import test from 'node:test';
import assert from 'node:assert/strict';
import {seven} from '../../shared/runtime/seven.mjs';
import {strategyStart,play} from '../../shared/runtime/strategy7.mjs';
test('Passz és kivárás önmagában nem ad XP-t',()=>{
 for(const id of [0,2]){const s=strategyStart(id);for(let n=0;n<12;n++)play(s,'rest');assert.equal(s.xp,0)}
});
test('Hat kapcsoló, két teljes szakasz',()=>{
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
 const s=strategyStart(4);play(s,'m'+i);play(s,'m'+j);assert.equal(s.phase,1);assert.ok(!s.result)
 }
 const s=strategyStart(4);for(const n of [0,2,4,0,1,2])play(s,'m'+n);assert.equal(s.xp,90);
});
test('Profilváltás, megtelt tároló, újrapróbálás, egyszeri jóváírás',t=>{
 const map=new Map([['tarsasest.players.v1','["A","B"]']]),profile='tarsasest.progress.v7',session='tarsasest.session.v10.seven/4.A';
 let fail=false;
 const prev=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>map.get(k),setItem:(k,v)=>{if(fail&&k===profile)throw Error();map.set(k,v)},removeItem:k=>map.delete(k)}});
 t.after(()=>{if(prev)Object.defineProperty(globalThis,'localStorage',prev);else delete globalThis.localStorage});
 function mount(route){let click;const root={innerHTML:'',addEventListener:(x,f)=>click=f,closest:()=>({scrollTop:0}),querySelector:q=>q.startsWith('[')&&root.innerHTML.includes(q.slice(1,-1))};seven(root,route,new AbortController().signal);return k=>click({target:{closest:()=>({dataset:{seven:k}})}})}
 const a=mount('seven/4');for(const n of [0,2,4,0,1])a('m'+n);
 const before=map.get(session);assert.ok(before);
 mount('profile')('active1');mount('seven/4')('m2');assert.equal(map.get(session),before);assert.ok(!map.has(profile));
 mount('profile')('active0');fail=true;mount('seven/4')('m2');assert.equal(map.get(session),before);
 const resume=mount('seven/4');resume('m2');fail=false;resume('retry');assert.ok(!map.has(session));
 assert.deepEqual(JSON.parse(map.get(profile)).map(p=>p.xp),[90,0]);
});

import {alibis,seals,extraMove} from '../../shared/runtime/depth10.mjs';
test('Külön vallomások és egyedi zárókódok',()=>{
 for(const a of [alibis.map(x=>x[0]),alibis.map(x=>x[1]),seals.map(x=>x.value),seals.map(x=>x.question)])assert.equal(new Set(a).size,a.length);
 assert.equal(seals.length,40);assert.equal(alibis.length,30);
});
test('Váltók, gyűrűk és mindkét történet három lezárása',()=>{
 for(const key of ['pressroom','icecase'])for(const [x,y,z,end] of [[0,0,0,1],[1,1,1,2],[0,1,0,3]]){
 const s={};for(const k of [key,'choice'+x,'choice'+y,'choice'+z])extraMove(s,k);assert.equal(s.closed,end)
 }
 for(let m=0;m<8;m++){const s={};extraMove(s,'railway');for(let i=0;i<3;i++)if(m&(1<<i))extraMove(s,'lever'+i);extraMove(s,'testline');assert.equal(s.won,m===5)}
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
 const s={};extraMove(s,'stars');for(let n=0;n<i;n++)extraMove(s,'rotate0');for(let n=0;n<j;n++)extraMove(s,'rotate1');extraMove(s,'testline');assert.equal(s.won,i===3&&j===3)
 }
});
test('Ostrom és hibátlan premier',()=>{
 const s=strategyStart(3);play(s,'ration');for(const t of s.threat)play(s,'m'+t);assert.equal(s.xp,135);
 const f=strategyStart(7);for(const k of ['director','m2','m0','m1'])play(f,k);assert.equal(f.xp,150);
});
