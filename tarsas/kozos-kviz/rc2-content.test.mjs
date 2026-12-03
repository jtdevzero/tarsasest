import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SOURCE_BANK, BANK} from './bank.mjs';
import {questionKey} from './question-copy.mjs';
import {QUESTIONS} from './questions.js';

const review=JSON.parse(readFileSync(new URL('../../docs/content-review/release-corrections.json',import.meta.url)));
test('RC2: 4186 különböző tudáskérdés és a hét forrásolt javítás',()=>{
  const quiz=BANK.filter(q=>q.kind==='quiz');
  assert.equal(quiz.length,4186);
  assert.equal(new Set(quiz.map(questionKey)).size,4186);
  for(const item of review.additional){
    const row=SOURCE_BANK.find(q=>q.id===item.id);
    assert.equal(row.text,item.after,item.id);
    assert.equal(row.answers[row.correct],item.answer,item.id);
  }
  assert.equal(QUESTIONS.length,100);
  for(const item of review.legacy){
    assert.ok(QUESTIONS.some(q=>q.q===item.after));
    assert.ok(!QUESTIONS.some(q=>q.q===item.before));
  }
});
test('RC2: 70 logikai feladat és 60 karakterhossz-feladat visszaszámolva',()=>{
  const families={'rank':0,'bell':0,'characters':0};
  for(const q of SOURCE_BANK){
    const rank=q.text.match(/^Egy (\d+) fős futóversenyen megelőzöd a (\d+)\. helyezettet\. Hányadik leszel\?$/u);
    const bell=q.text.match(/^Egy csengő (\d+) alkalommal szól, a csengések közt (\d+) másodperc telik el\. Mennyi idő telik el az elsőtől az utolsóig\?$/u);
    const chars=q.text.match(/^Ne siesd el: hány írott karakterből áll pontosan ez a szó: „(.+)”\?$/u);
    if(!((q.category==='agycsavaro-logika'&&(rank||bell))||(q.category==='agycsavaro-figyelem'&&chars)))continue;
    const value=rank?Number(rank[2]):bell?(Number(bell[1])-1)*Number(bell[2]):[...chars[1].normalize('NFC')].length;
    families[rank?'rank':bell?'bell':'characters']++;
    assert.equal(Number.parseInt(q.answers[q.correct],10),value,q.id);
    assert.equal(q.answers.filter(a=>Number.parseInt(a,10)===value).length,1,q.id);
  }
  assert.deepEqual(families,{rank:35,bell:35,characters:60});
});
