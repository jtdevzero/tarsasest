import {cover,covers} from '../../shared/runtime/covers.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {games6,mix,days,auction,chronology} from '../../shared/runtime/table6.mjs';
import {puzzle} from '../../shared/runtime/escape6.mjs';
import {rooms} from '../../shared/runtime/adventure5.mjs';
test('Tárgyvadászat – 15 elérhető kód, egyedi eszközök',()=>{
 const devices=new Set();
 rooms.forEach((_,i)=>{
 const {parts,code,a,b,c}=puzzle(i);devices.add(parts[2]);
 assert.equal(code,[c*(a+b),a*b+c,Number(String(a)+b)-c][i%3]);assert.ok(code>0);
 });
 assert.equal(devices.size,15);
});
test('Egyedi borítók, külön QR-kód és 18+ kép',()=>{
 const ids=[...covers,...games6.map((_,i)=>'table-'+i),'activity-hub'];
 assert.equal(new Set(ids.map(cover)).size,ids.length);
 assert.match(cover('party18'),/deck-club/);
 assert.equal(cover('table-8'),'');
});
test('Nyolc asztali játék, egyedi licit, időrend, túlélési útvonalak',()=>{
 assert.equal(games6.length,8);assert.equal(auction([9,9,3,2]),3);assert.equal(auction([1,1]),0);assert.deepEqual(mix([]),[]);
 for(let i=0;i<100;i++)assert.equal(new Set(chronology().map(x=>x[0])).size,5);
 let paths=[[4,4,4]];
 for(const [,a,b] of days)paths=paths.flatMap(s=>[a,b].map(opt=>s.map((v,k)=>v+opt[k+1]))).filter(s=>Math.min(...s)>0);
 assert.ok(paths.length>0&&paths.length<32);
});
