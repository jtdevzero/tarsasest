import {seals} from '../../shared/runtime/depth10.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {report,evidence,investigate} from '../../shared/runtime/cases7.mjs';
import {roomAction,puzzle,lock} from '../../shared/runtime/space7.mjs';
import {strategyStart,play} from '../../shared/runtime/strategy7.mjs';
test('Ügytár • 30 jelentés, helyes, részleges és téves ítélet',()=>{
 const texts=new Set();
 for(let i=0;i<30;i++){
 const d=evidence(i),r=report(i),s={},act=k=>investigate(s,k);
 texts.add(r.text);assert.equal(r.answers[r.correct],d.motive);
 act('story'+i);
 for(let k=0;k<4;k++)for(const p of ['find','ask','check','time'])act(p+k);
 for(const k of ['clue0','coat'+d.culprit,'link','review'])act(k);
 for(let j=0;j<3;j++){
 const copy={...s};investigate(copy,'reason'+j);investigate(copy,'blame'+d.culprit);
 assert.equal(copy.closed,j===r.correct?1:3);
 }
 act('reason'+r.correct);act('blame'+(d.culprit+1)%4);assert.equal(s.closed,2);
 }
 assert.equal(texts.size,30);
});
test('Térkapuk • rossz eszköz, zárt ajtó, megoldás mind a 40 helyszínen',()=>{
 const items=new Set();
 for(let i=0;i<40;i++){
 const s={},act=k=>roomAction(s,k),{key,relic,code}=puzzle(i),{door}=lock(i);
 items.add(relic);act('gate'+i);act('forward');act('forward');act('lamp');
 for(let n=0;n<4;n++){act('search');act('right')}
 for(let n=0;n<door;n++)act('right');
 act('turn');act('turn');for(let n=0;n<Math.floor(code/10);n++)act('dial0');for(let n=0;n<code%10;n++)act('dial1');
 act('tool'+(key+1)%5);act('open');assert.ok(!s.won);
 act('tool'+key);act('open');assert.ok(s.inner);assert.ok(!s.won);act('num0');act('unlock');assert.ok(!s.won);for(const n of String(seals[i].value))act('num'+n);act('unlock');assert.ok(s.won);
 }
 assert.equal(items.size,40);
});
test('Erőd, kötvény, tartalék, átkelés és szereposztás',()=>{
 function run(i,...moves){const s=strategyStart(i);for(const move of moves)play(s,move);return s}
 const s=run(0,'m1','m7','m4','rest','fort','m4');assert.equal(s.land[4],1);assert.equal(s.fort[4],false);
 assert.match(run(2,'bond',...Array(11).fill('rest')).result,/55 \/ 50/);
 assert.equal(run(3,'aid','aid').city[0],7);
 assert.equal(run(6,'bridge','m2').pos[0],2);
 assert.equal(run(7,'m2','double','m2').stars,3);
 assert.ok(run(1).hideout);assert.equal(run(4,'mirror').round,1);
});
