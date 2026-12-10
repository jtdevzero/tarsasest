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
  for (const corrections of ['answer-evidence-04-corrections-20261209.json', 'answer-evidence-04-corrections-20261209-am.json', 'answer-evidence-04-corrections-20261209-noon.json', 'answer-evidence-04-corrections-20261209-pm.json', 'answer-evidence-04-corrections-20261210-nature.json', 'answer-evidence-04-corrections-20261210-final.json'].map(read)) {
    assert.equal(pending.size, corrections.remainingBefore);
    for (const x of corrections.evidence) {
      const p = pending.get(x.id), q = live.get(x.id);
      assert.ok(p && q && q.kind === 'quiz', x.id);
      assert.equal(x.category, p.category, x.id);
      assert.equal(q.category, x.category, x.id);
      assert.deepEqual(x.before, {text:p.text, choices:p.choices, correct:p.newCorrect}, x.id);
      assert.deepEqual(x.after, {text:q.text, choices:q.answers, correct:q.correct}, x.id);
      assert.notDeepEqual(x.before, x.after, x.id);
      assert.equal(x.before.correct, x.after.correct, x.id);
      assert.ok(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < 4, x.id);
      assert.equal(q.answers.length, 4, x.id);
      assert.equal(new Set(q.answers.map(a => a.normalize('NFC').trim().toLocaleLowerCase('hu'))).size, 4, x.id);
      assert.equal(x.status, 'corrected', x.id);
      assert.ok(x.reason && x.checkedOn, x.id);
      if (x.kind === 'source') {
        assert.ok(x.sources.length && x.sources.every(s => new URL(s).protocol === 'https:'), x.id);
        assert.ok(x.evidence.length && x.evidence.every(e => e.supports && x.sources.includes(e.url)), x.id);
      } else {
        assert.equal(x.kind, 'deterministic', x.id);
        assert.equal(x.id, 'q-5489cdb7bbfc402dde87');
        assert.equal(x.sources.length + x.evidence.length, 0, x.id);
        assert.ok(x.derivation, x.id);
        const result = new Set();
        for (let a = 1; a < 7; a++) for (let b = 1; b < 7 - a; b++) {
          const c = 7 - a - b;
          result.add([a, b, c].reduce((sum, scoops) => sum + 400 + (scoops - 1) * 300, 0));
        }
        assert.deepEqual([...result].map(v => v + ' Ft'), [q.answers[q.correct]], x.id);
      }
      pending.delete(x.id);
    }
    assert.equal(pending.size, corrections.remainingAfter);
  }
  assert.equal(pending.size, 0);
});
