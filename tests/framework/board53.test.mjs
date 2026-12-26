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
