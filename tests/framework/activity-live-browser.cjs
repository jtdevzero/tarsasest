const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const base = process.env.CLUB_TEST_URL || 'http://127.0.0.1:3101/club/';
  const { cards } = await import('../../backends/activity-live/cards.mjs');
  const deck = Object.values(cards).flat(),
    browser = await chromium.launch();
  const fs = require('node:fs'),
    path = require('node:path');
  function checkPublicFiles(directory) {
    for (const file of fs.readdirSync(directory, { withFileTypes: true })) {
      const target = path.join(directory, file.name);
      if (file.isDirectory()) checkPublicFiles(target);
      else {
        const data = fs.readFileSync(target);
        assert(
          !deck.some((word) => data.includes(Buffer.from(word))),
          target + ' contains a private card',
        );
      }
    }
  }
  checkPublicFiles(path.resolve(__dirname, '../../dist'));
  const checks = [],
    errors = [],
    players = [],
    order = [];
  async function visit(tv = false, existingContext) {
    const context =
      existingContext ||
      (await browser.newContext({
        viewport: tv
          ? { width: 1920, height: 1080 }
          : { width: 390, height: 844 },
      }));
    const p = await context.newPage();
    p.setDefaultTimeout(10000);
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('response', (response) => {
      if (!response.url().includes('/api/activity/') || !response.ok()) return;
      checks.push(
        response
          .json()
          .then((s) => {
            if (!s.phase) return;
            const { card, ...publicPart } = s;
            assert(
              !deck.some((word) => JSON.stringify(publicPart).includes(word)),
            );
            if (s.phase === 'playing' && s.you === s.presenter) {
              assert.equal(tv, false);
              assert(cards[s.mode].includes(card));
            } else assert.equal(card, undefined);
          })
          .catch((e) => errors.push(e.message)),
      );
    });
    await p.goto(base);
    await p.getByRole('link', { name: 'Activity Live megnyitása' }).click();
    return p;
  }
  const action = (p, name) => p.locator('[data-action="' + name + '"]');
  try {
    const tv = await visit(true);
    await action(tv, 'create').click();
    const code = await tv.locator('#code').innerText();
    for (const name of ['Alma', 'Béla', 'Cili', 'Dió']) {
      const p = await visit();
      await p.locator('[name=code]').fill(code);
      await p.locator('[name=name]').fill(name);
      await p.locator('[type=submit]').click();
      await p.locator('#code').waitFor();
      players.push(p);
    }
    await action(tv, 'start').click();
    for (let i = 0; i < 8; i++) {
      let presenter = players[i % 4];
      await action(presenter, 'begin').click();
      await presenter.locator('.card').waitFor();
      assert.equal(await tv.locator('.card').count(), 0);
      const selected = await presenter.locator('.card').innerText();
      assert(cards[i < 4 ? 'mime' : 'talk'].includes(selected));
      order.push((i % 4) + 1);
      if (i === 0) {
        assert.equal(await action(tv, 'hit').count(), 0);
        assert.equal(await action(players[1], 'hit').count(), 0);
        const profile = presenter.context();
        await presenter.close();
        presenter = players[0] = await visit(false, profile);
        await presenter.locator('.card').waitFor();
        assert.equal(await presenter.locator('.card').innerText(), selected);
      }
      const sent = presenter.waitForRequest((r) => r.url().endsWith('/hit'));
      await action(presenter, 'hit').click();
      const sentHit = await sent;
      await presenter.waitForFunction(
        (c) => document.querySelector('.card')?.innerText !== c,
        selected,
      );
      if (i === 0) {
        const result = await presenter.request.post(sentHit.url(), {
          headers: await sentHit.allHeaders(),
          data: sentHit.postData(),
        });
        assert.equal(result.status(), 409);
      }
      const [passed] = await Promise.all([
        presenter.waitForResponse((r) => r.url().endsWith('/pass') && r.request().method() === 'POST'),
        action(presenter, 'pass').click(),
      ]);
      assert.equal(passed.status(), 200);
      const turn = await passed.json();
      assert.equal(turn.hits, 1);
      assert.equal(turn.passes, 1);
      await presenter.waitForFunction(
        (card) => document.querySelector('.card')?.innerText === card,
        turn.card,
      );
      if (i === 0)
        await tv
          .getByRole('heading', { name: 'Kör vége' })
          .waitFor({ timeout: 52000 });
      else await action(presenter, 'end').click();
      if (i < 7) {
        await tv.getByText('1 találat · 1 passz').waitFor();
        await action(tv, 'next').click();
      }
    }
    await tv.getByRole('heading', { name: 'Döntetlen!' }).waitFor();
    assert.deepEqual(await tv.locator('.score b').allTextContents(), [
      '4',
      '4',
    ]);
    for (const p of players)
      await p.getByRole('heading', { name: 'Döntetlen!' }).waitFor();
    await action(tv, 'rematch').click();
    await action(players[0], 'begin').waitFor();
    assert.deepEqual(await tv.locator('.score b').allTextContents(), [
      '0',
      '0',
    ]);
    await Promise.all(checks);
    assert.deepEqual(errors, []);
    console.log(
      JSON.stringify({
        clients: 5,
        order,
        score: [4, 4],
        rematch: [0, 0],
        checkedResponses: checks.length,
        expiredTurns: 1,
        errors,
      }),
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
