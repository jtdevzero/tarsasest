import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SOURCE_BANK } from './bank.mjs';

const read = name => JSON.parse(readFileSync(new URL('../../docs/content-review/' + name, import.meta.url)));
test('A 04. csomag utóellenőrzése csak pontosan egyező, korábban nyitott tételeket zár', () => {
  const prior = read('answer-evidence-04.json');
  const batches = ['20261205', '20261206', '20261207', '20261207-pop', '20261207-nature', '20261207-mixed', '20261208-symbols', '20261208-retro', '20261208-person', '20261208-screen'].map(d => read('answer-evidence-04-followup-' + d + '.json'));
  const pending = new Map(prior.records.filter(x => x.status === 'open').map(x => [x.id, x]));
  const live = new Map(SOURCE_BANK.map(q => [q.id, q]));
  for (const batch of batches) {
    assert.equal(pending.size, batch.remainingBefore);
    for (const x of batch.evidence) {
      const p = pending.get(x.id), q = live.get(x.id);
      assert.ok(p && q && q.kind === 'quiz', x.id);
      assert.deepEqual([x.category, x.text, x.choices, x.newCorrect], [p.category, p.text, p.choices, p.newCorrect], x.id);
      assert.deepEqual([x.category, x.text, x.choices, x.newCorrect], [q.category, q.text, q.answers, q.correct], x.id);
      assert.equal(x.oldCorrect, x.newCorrect, x.id);
      assert.equal(x.status, 'verified');
      assert.ok(x.reason && x.checkedOn && x.evidence.length);
      assert.ok(x.sources.length && x.sources.every(s => new URL(s).protocol === 'https:'));
      assert.ok(x.evidence.every(e => e.supports && x.sources.includes(e.url)));
      pending.delete(x.id);
    }
    assert.equal(pending.size, batch.remainingAfter);
  }
});
