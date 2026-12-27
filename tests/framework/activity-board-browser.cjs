const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');

async function match(browser, count) {
  const base = process.env.CLUB_TEST_URL || 'http://127.0.0.1:3101/club/';
  const contexts = [],
    players = [],
    problems = [],
    checks = [];
  const evidence = { count, rolls: [], openWins: 0, expired: 0, checked: 0 };
  const action = (p, name) => p.locator('[data-action="' + name + '"]');
  async function visit(tv) {
    const context = await browser.newContext({
      viewport: tv
        ? { width: 1920, height: 1080 }
        : { width: 390, height: 844 },
    });
    contexts.push(context);
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('response', (res) => {
      if (!res.url().includes('/api/activity/') || !res.ok()) return;
      checks.push(
        res
          .json()
          .then((s) => {
            if (!s.phase) return;
            evidence.checked++;
            assert.equal(
              typeof s.card === 'string',
              s.phase === 'playing' && s.presenter === s.you,
            );
          })
          .catch((e) => problems.push(e.message)),
      );
    });
    await page.goto(base);
    await page.getByRole('link', { name: 'Activity Live megnyitása' }).click();
    return page;
  }
  async function duplicate(page, button, endpoint) {
    const request = page.waitForRequest((r) =>
      r.url().endsWith('/' + endpoint),
    );
    await button.click();
    const original = await request;
    const copy = await page.request.post(original.url(), {
      headers: await original.allHeaders(),
      data: original.postData(),
    });
    assert.equal(copy.status(), 409);
  }
  try {
    const tv = await visit(true);
    await tv.selectOption('#count', String(count));
  await tv.selectOption('#distance','18');
    await tv.selectOption('#seconds', '30');
    await action(tv, 'boardroom').click();
    const code = await tv.locator('#code').innerText();
    for (let i = 0; i < count * 2; i++) {
      const p = await visit(false);
      await p.locator('[name=code]').fill(code);
      await p.locator('[name=name]').fill('Próba ' + (i + 1));
      await p.locator('[type=submit]').click();
      await p.locator('#code').waitFor();
      players.push(p);
    }
    await action(players[0], 'team').nth(1).click();
    await tv.waitForFunction(
      () => !document.querySelector('[data-action=start]'),
    );
    await action(players[0], 'team').first().click();
    if (count === 4 && process.env.BOARD_SHOTS) {
      fs.mkdirSync(process.env.BOARD_SHOTS, { recursive: true });
      await players[0].screenshot({
        path: process.env.BOARD_SHOTS + '/telefon.png',
      });
    }
    await action(tv, 'start').click();
    for (let turn = 0; turn < count * 8; turn++) {
      const p = players[turn % players.length];
      if (turn === 0) await duplicate(p, action(p, 'roll'), 'roll');
      else await action(p, 'roll').click();
      await action(p, 'begin').waitFor();
      const result = await p.locator('.dice').innerText();
      const die = Number(result.match(/Dobás: (\d)/)[1]);
      assert(die >= 1 && die <= 6);
      evidence.rolls.push(die);
      if (turn === 0) {
        await p.reload();
        await action(p, 'begin').waitFor();
        assert.equal(await p.locator('.dice').innerText(), result);
      }
      await action(p, 'begin').click();
      await p.locator('.card').waitFor();
      await tv.locator('#clock').waitFor();
      const open = (await p.locator('h1').innerText()).includes('Nyílt');
      if (turn === 0 && count === 4 && process.env.BOARD_SHOTS) {
        await tv.screenshot({ path: process.env.BOARD_SHOTS + '/palya.png' });
      }
      for (const client of [tv, p])
        assert(
          await client.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      assert(
        await tv.evaluate(
          () =>
            document.querySelector('.track').getBoundingClientRect().bottom <=
            innerHeight,
        ),
      );
      if (turn === 0 && count === 2) {
        await p.reload();
        await p.locator('.card').waitFor();
        await tv
          .locator('text=Lejárt az idő.')
          .first()
          .waitFor({ timeout: 35000 });
        evidence.expired++;
      } else if (open) {
        const award = action(tv, 'award').nth((turn + 1) % count);
        await duplicate(tv, award, 'award');
        evidence.openWins++;
      } else await action(p, 'hit').click();
      await tv.waitForFunction(() =>
        document.querySelector('[data-action=next],[data-action=rematch]'),
      );
      if (await action(tv, 'rematch').count()) break;
      await action(tv, 'next').click();
    }
    await action(tv, 'rematch').click();
    await action(players[0], 'roll').waitFor();
    assert.deepEqual(
      await tv.locator('.standings section div').allTextContents(),
      Array(count).fill('0 / 18'),
    );
    await Promise.all(checks);
    assert.deepEqual(problems, []);
    console.log(JSON.stringify(evidence));
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
}
(async () => {
  const browser = await chromium.launch();
  try {
    for (const count of process.argv.slice(2).length
      ? process.argv.slice(2).map(Number)
      : [2, 3, 4])
      await match(browser, count);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
