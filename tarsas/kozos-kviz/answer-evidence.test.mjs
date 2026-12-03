import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SOURCE_BANK} from './bank.mjs';
const a=JSON.parse(readFileSync(new URL('../../docs/content-review/answer-evidence-01.json',import.meta.url)));
test('01. válaszellenőrzés: az igazolás a kérdés és opciók pontos kiadásához kötött',()=>{
 const rows=new Map(SOURCE_BANK.map(q=>[q.id,q]));
 assert.equal(rows.size,5000);
 assert.equal(a.evidence.length,92);
 assert.equal(a.remainingBefore-a.remainingAfter,a.evidence.length);
 const ids=new Set();
 const kinds={deterministic:0,source:0};
 for(const x of a.evidence){
  const q=rows.get(x.id);
  assert.ok(q&&!ids.has(x.id),x.id);
  ids.add(x.id);
  assert.equal(q.kind,'quiz',x.id);
  assert.equal(q.text,x.text,x.id);
  assert.deepEqual(q.answers,x.choices,x.id);
  assert.equal(q.correct,x.correctIndex,x.id);
  assert.equal(q.answers[q.correct],x.answer,x.id);
  assert.ok(x.reason);
  if(x.kind==='source')assert.ok(x.sources.length&&x.sources.every(u=>new URL(u).protocol==='https:'));
  else assert.equal(x.sources.length,0);
  ++kinds[x.kind];
 }
 assert.deepEqual(kinds,a.counts);
 assert.equal(a.changes.length,12);
 for(const x of a.changes){assert.notEqual(x.before,x.after);assert.equal(rows.get(x.id).text,x.after);assert.ok(ids.has(x.id));}
 for(const x of a.unresolvedFlags)assert.ok(rows.has(x.id)&&!ids.has(x.id));
});
