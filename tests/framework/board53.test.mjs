import test from 'node:test';
import assert from 'node:assert/strict';
import {roll,move,done,modeAt,board} from '../../shared/runtime/board53.mjs';
test('Kocka és lépések minden indulási helyről',()=>{
 for(let d=1;d<=6;d++){
  assert.equal(roll(()=>(d-.5)/6),d);
  for(let n=0;n<24;n++){
   assert.equal(move(n,d,false),n);
   assert.equal(move(n,d,true),Math.min(24,n+d));
  }
 }
});
test('Mindkét csapat azonos számú dobást kap',()=>{
 assert(!done(9,30,[24,21]));assert(done(10,30,[24,24]));
 assert(done(10,30,[23,24]));assert(done(10,10,[12,12]));
 assert(!done(10,30,[15,12]));
});
test('Pálya, jelölés, feladateloszlás és fix feladat',()=>{
 const html=board([0,0],4,'mix');
 assert.equal(html.match(/data-kind=/g).length,25);
 assert.equal(html.match(/aim53/g).length,1);
 for(const k of ['talk','mime','draw']){
  assert.equal(Array.from({length:24},(_,i)=>modeAt(i+1)).filter(v=>v===k).length,8);
  assert.equal(board([1,1],null,k).split('data-kind="'+k+'"').length,26);
 }
});

import {cube} from '../../shared/runtime/board53.mjs';
import {hue} from '../../shared/runtime/prism58.mjs';
test('Nexus 5.8 • ugyanaz a szín a polcon és játék közben',()=>{
 for(const id of ['melody','rebus','atlas','casebook'])assert.equal(hue('fest-'+id),hue('solo/'+id));
 assert.notEqual(hue('activity'),hue('activity18'));
});
test('Nexus 5.8 • a kocka elülső lapja mutatja a dobást',()=>{
 for(let d=1;d<=6;d++){
  const faces=[...cube(d).matchAll(/<i>(.*?)<\/i>/g)].map(m=>m[1].split('<u ').length-1);
  assert.equal(faces[0],d);
  for(let i=0;i<6;i+=2)assert.equal(faces[i]+faces[i+1],7);
  assert.deepEqual(faces.sort(),[1,2,3,4,5,6]);
 }
});

test('Activity – mindhárom híd azonos szabályokat és eltérő anyagot kap',()=>{
 const maps=['castle','island','space'].map(id=>board([0,2,2,9,23,24],4,'mix',true,id));
 assert.equal(new Set(maps).size,3);
 for(const map of maps){
  assert.equal(map.match(/data-kind=/g).length,25);
  assert.equal(map.match(/data-team-id=/g).length,6);
  assert.match(map,/aim53" aria-label="4. Mutogatás/);
  assert.equal(map.match(/★/g).length,4);
  assert.doesNotMatch(map,/NaN|undefined/);
 }
});
