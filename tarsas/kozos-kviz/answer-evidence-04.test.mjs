import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SOURCE_BANK} from './bank.mjs';
const read=name=>JSON.parse(readFileSync(new URL('../../docs/content-review/'+name,import.meta.url)));
const a=read('answer-evidence-04.json');
const followup=['answer-evidence-04-corrections-20261209.json', 'answer-evidence-04-corrections-20261209-am.json', 'answer-evidence-04-corrections-20261209-noon.json', 'answer-evidence-04-corrections-20261209-pm.json', 'answer-evidence-04-corrections-20261210-nature.json', 'answer-evidence-04-corrections-20261210-final.json'].flatMap(name=>read(name).evidence);
const laterCorrections=new Map(followup.map(x=>[x.id,x]));
assert.equal(laterCorrections.size,followup.length);
const question=q=>({text:q.text,choices:q.answers,correct:q.correct});
test('04. válaszellenőrzés: minden tétel a jelenlegi kérdéshez, opciókhoz és kulcshoz kötött',()=>{
 const rows=new Map(SOURCE_BANK.map(q=>[q.id,q]));
 assert.equal(rows.size,5000);
 assert.equal(a.records.length,a.remainingBefore);
 assert.equal(a.remainingBefore,read('answer-evidence-03.json').remainingAfter);
 const earlier=new Set([...read('answer-evidence-01.json').evidence.map(x=>x.id),...read('answer-evidence-02.json').evidence.map(x=>x.id),...read('answer-evidence-03.json').evidence.map(x=>x.id),...read('duplicate-replacements.json').corrections.map(x=>x.id),...read('release-corrections.json').additional.map(x=>x.id),...read('editorial-patch.json').records.filter(x=>x.scope==='source-checked-disambiguation').map(x=>x.id)]);
 const ids=new Set(),counts={verified:0,corrected:0,open:0},kinds={deterministic:0,source:0};
 for(const x of a.records){
  const q=rows.get(x.id);
  assert.ok(q&&!ids.has(x.id)&&!earlier.has(x.id),x.id);
  ids.add(x.id);
  assert.equal(q.kind,'quiz',x.id);
  assert.equal(q.category,x.category,x.id);
  const latest=laterCorrections.get(x.id);
  const recorded={text:x.text,choices:x.choices,correct:x.newCorrect};
  if(latest){
   assert.equal(x.status,'open',x.id);
   assert.deepEqual(latest.before,recorded,x.id);
  }
  assert.deepEqual(question(q),latest?.after??recorded,x.id);
  assert.equal(new Set(q.answers.map(v=>v.trim().toLocaleLowerCase('hu'))).size,4,x.id);
  ++counts[x.status];
  if(x.status==='open'){assert.ok(x.missing,x.id);continue;}
  ++kinds[x.kind];
  assert.ok(x.reason&&x.checkedOn,x.id);
  if(x.kind==='source'){
   assert.ok(x.sources.length&&x.sources.every(u=>new URL(u).protocol==='https:'),x.id);
   assert.ok(x.evidence.length&&x.evidence.every(e=>e.supports&&x.sources.includes(e.url)),x.id);
  }else{assert.equal(x.sources.length,0,x.id);assert.ok(x.derivation,x.id);}
 }
 assert.deepEqual(counts,a.counts);
 assert.deepEqual(kinds,a.closedByKind);
 assert.equal(a.remainingAfter,counts.open);
 const corrected=new Set(a.records.filter(x=>x.status==='corrected').map(x=>x.id));
 assert.equal(a.changes.length,corrected.size);
 for(const c of a.changes){
  assert.ok(corrected.has(c.id),c.id);
  assert.notDeepEqual(c.before,c.after,c.id);
  const q=rows.get(c.id);
  assert.deepEqual({text:q.text,choices:q.answers,correct:q.correct},c.after,c.id);
 }
});
