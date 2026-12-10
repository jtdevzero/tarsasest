import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SOURCE_BANK} from './bank.mjs';
const reviews=JSON.parse(readFileSync(new URL('../../docs/content-review/duplicate-replacements.json',import.meta.url)));
// A 04. válaszellenőrzési csomag dokumentált, bizonyítékkal alátámasztott javításai felülírhatják a korábbi állapotot.
const second=new Map(JSON.parse(readFileSync(new URL('../../docs/content-review/answer-evidence-04.json',import.meta.url))).changes.map(x=>[x.id,x]));
const followupCorrections=['answer-evidence-04-corrections-20261209.json', 'answer-evidence-04-corrections-20261209-am.json', 'answer-evidence-04-corrections-20261209-noon.json', 'answer-evidence-04-corrections-20261209-pm.json', 'answer-evidence-04-corrections-20261210-nature.json', 'answer-evidence-04-corrections-20261210-final.json'].flatMap(name=>JSON.parse(readFileSync(new URL('../../docs/content-review/'+name,import.meta.url))).evidence);
for(const x of followupCorrections){
  assert.ok(!second.has(x.id),x.id);
  second.set(x.id,x);
}
test('60 korábbi ismétlés helyén külön feladvány, stabil azonosítóval és besorolással',()=>{
  const byId=new Map(SOURCE_BANK.map(q=>[q.id,q]));
  assert.equal(reviews.corrections.length,60);
  assert.equal(new Set(reviews.corrections.map(x=>x.id)).size,60);
  for(const entry of reviews.corrections){
    const row=byId.get(entry.id);
    for(const field of ['correct','kind','category','difficulty','audience'])assert.equal(row[field],entry[field],entry.id+' '+field);
    assert.equal(row.text,entry.after.text,entry.id);
    assert.deepEqual(row.answers,entry.after.answers,entry.id);
    assert.equal(new Set(row.answers).size,4,entry.id);
    assert.ok(entry.reason);
    const pairText=entry.before.text.replace(/^(?:Figyelem, beugrató|Találós kérdés, második esély) #\d+: /,''),later=second.get(entry.originalPairId);
    if(later){assert.equal(later.before.text,pairText,entry.originalPairId);assert.equal(byId.get(entry.originalPairId).text,later.after.text,entry.originalPairId);}
    else assert.equal(byId.get(entry.originalPairId).text,pairText);
  }
  assert.ok(!SOURCE_BANK.some(q=>/^(?:Figyelem, beugrató|Találós kérdés, második esély) #\d+: /.test(q.text)));
});
test('202 popkulturális kérdés egyértelmű irányú, változatlan opcióval és kulccsal',()=>{
 const batch=JSON.parse(readFileSync(new URL('../../docs/content-review/editorial-patch.json',import.meta.url)));
 const followup=JSON.parse(readFileSync(new URL('../../docs/content-review/answer-evidence-01.json',import.meta.url)));
 const newer=new Map(followup.changes.map(x=>[x.id,x]));
 const byId=new Map(SOURCE_BANK.map(q=>[q.id,q]));
 assert.deepEqual(batch.counts,{editorialOnly:194,sourceCheckedAfterRewrite:8});
 assert.equal(batch.records.length,new Set(batch.records.map(x=>x.id)).size);
 for(const entry of batch.records){
  const q=byId.get(entry.id);
  assert.equal(q.category,entry.category,entry.id);
  const superseding=newer.get(entry.id);
  if(superseding)assert.equal(superseding.before,entry.after.text,entry.id);
  const latest=second.get(entry.id);
  if(latest){
   assert.deepEqual(latest.before,{text:superseding?.after??entry.after.text,choices:entry.before.answers,correct:entry.before.correct},entry.id);
   assert.deepEqual({text:q.text,choices:q.answers,correct:q.correct},latest.after,entry.id);
   continue;
  }
  assert.equal(q.text,superseding?.after??entry.after.text,entry.id);
  assert.notEqual(q.text,entry.before.text,entry.id);
  assert.deepEqual(q.answers,entry.before.answers,entry.id);
  assert.equal(q.correct,entry.before.correct,entry.id);
  if(entry.scope==='source-checked-disambiguation')assert.match(entry.source,/^https:\/\//);
 }
});
