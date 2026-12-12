import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {cover,covers} from '../../shared/runtime/covers.mjs';
import {additions} from '../../shared/runtime/ultimate.mjs';
import {feedback,releaseFeedback} from '../../shared/runtime/ui.mjs';

test('Nexus – 44 külön borító, aréna és páros nyitókép',()=>{
 const games=JSON.parse(readFileSync('shared/data/games.json'));
 const ids=[...games,...additions].map(g=>g.id).concat('pair-banner');
 assert.deepEqual([...covers].sort(),ids.sort());
 assert.equal(new Set(ids.map(cover)).size,46);
 assert.equal(cover('missing'),'');
 const names=['faces','deck-0','deck-1','deck-2','deck-3','deck-4'];
 let total=0;
 for(const name of names){
   const path='shared/ui/nexus/'+name+'.webp';
   assert.equal(readFileSync(path).toString('ascii',8,12),'WEBP');
   total+=statSync(path).size;
 }
 assert.ok(total<1024*1024);
});

test('Nexus – a hang csak bekapcsolva indul, kilépéskor elhallgat',t=>{
 const tones=[];
 const original=globalThis.window;
 t.after(()=>{releaseFeedback();if(original===undefined)delete globalThis.window;else globalThis.window=original;});
 globalThis.window={AudioContext:class {
   currentTime=0;
   createOscillator(){const tone={frequency:{},connect(){},start(){tones.push(this)},stop(at){this.stopAt=at}};return tone;}
   createGain(){return {connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}};}
   async close(){}
 }};
 feedback('end',{sound:false});
 assert.equal(tones.length,0);
 feedback('end',{sound:true});
 assert.deepEqual(tones.map(o=>o.frequency.value),[523,659,784,1047]);
 releaseFeedback();
 assert.ok(tones.every(o=>o.stopAt===undefined));
});
