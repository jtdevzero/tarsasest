// Activity Live pályás játék – kiegészítő végigjátszás a klubból indulva: 45 és 60 mp-es óra, döntetlen,
// célba érés, újracsatlakozás, titkos kártya, szűk mobil- és tévénézet. Futó `npm run preview:club` kell hozzá.
// Böngészős emuláció külön munkamenetekkel; nem fizikai eszközpróba.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');
const base = process.env.CLUB_TEST_URL || 'http://127.0.0.1:3101/club/';
const OUT = process.env.BOARD_SHOTS || 'test-artifacts/activity-extra';
const act = (p, name) => p.locator('[data-action="' + name + '"]');
const PHONES = [
  { width: 320, height: 568 },
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
];

async function room(browser, { count, seconds, tvSize, problems, contexts }) {
  async function visit(viewport) {
    const context = await browser.newContext({ viewport });
    contexts.push(context);
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror', (e) => problems.push(e.message));
    await page.goto(base);
    await page.getByRole('link', { name: 'Activity Live megnyitása' }).click();
    return page;
  }
  const tv = await visit(tvSize);
  await tv.selectOption('#count', String(count));
  await tv.selectOption('#distance','18');
  await tv.selectOption('#seconds', String(seconds));
  await act(tv, 'boardroom').click();
  const code = await tv.locator('#code').innerText();
  const players = [];
  for (let i = 0; i < count * 2; i++) {
    const p = await visit(PHONES[i % PHONES.length]);
    await p.locator('[name=code]').fill(code);
    await p.locator('[name=name]').fill('Játékos ' + (i + 1));
    await p.locator('[type=submit]').click();
    await p.locator('#code').waitFor();
    players.push(p);
  }
  await act(tv, 'start').click();
  return { tv, players, code, visit };
}
const fits = (p) =>
  p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const buttons = (p) =>
  p.evaluate(() =>
    [...document.querySelectorAll('button')]
      .filter((b) => b.offsetParent)
      .map((b) => {
        const r = b.getBoundingClientRect();
        return {
          label: b.textContent.trim(),
          inside: r.left >= -1 && r.right <= innerWidth + 1,
          height: Math.round(r.height),
        };
      }),
  );
// A soron következő előadó az, akinél a dobás gomb megjelenik.
async function presenter(players) {
  await Promise.race(players.map((p) => act(p, 'roll').waitFor()));
  for (const p of players) if (await act(p, 'roll').count()) return p;
}

(async () => {
  const browser = await chromium.launch();
  const problems = [],
    contexts = [],
    flows = [],
    findings = [];
  fs.mkdirSync(OUT, { recursive: true });
  try {
    // ---- A: 2 csapat, 45 mp, mindenki passzol → döntetlen a körlimitnél ----
    {
      const { tv, players } = await room(browser, {
        count: 2, seconds: 45, tvSize: { width: 1920, height: 1080 }, problems, contexts,
      });
      let turns = 0;
      for (;;) {
        const p = await presenter(players);
        await act(p, 'roll').click();
        await act(p, 'begin').click();
        await p.locator('.card').waitFor();
        await tv.locator('#clock').waitFor();
        if (turns === 0) {
          const left = Number(await tv.locator('#clock').innerText());
          assert.ok(left >= 42 && left <= 45, '45 mp-es óra a tévén: ' + left);
          const card = (await p.locator('.card').innerText()).trim();
          assert.ok(card.length > 1);
          for (const other of [tv, ...players.filter((x) => x !== p)]) {
            await other.locator('#clock').waitFor();
            assert.ok(!(await other.locator('body').innerText()).includes(card), 'a titkos kártya csak az előadónál látszik');
            assert.equal(await other.locator('.card').count(), 0);
          }
          for (const [i, x] of players.entries()) {
            assert.ok(await fits(x), 'vízszintes túlcsordulás a ' + PHONES[i].width + ' px-es telefonon');
            const bs = await buttons(x);
            assert.ok(bs.every((b) => b.inside), 'gomb kilóg: ' + JSON.stringify(bs));
            const small = bs.filter((b) => b.height < 44);
            if (small.length) findings.push(`${PHONES[i].width} px: 44 px-nél alacsonyabb gomb: ${small.map((b) => b.label + ' ' + b.height + 'px').join(', ')}`);
          }
          const tvGeo = await tv.evaluate(() => ({
            track: document.querySelector('.track').getBoundingClientRect().bottom <= innerHeight,
            clock: parseFloat(getComputedStyle(document.querySelector('#clock')).fontSize),
            tile: parseFloat(getComputedStyle(document.querySelector('.track li strong')).fontSize),
            title: parseFloat(getComputedStyle(document.querySelector('h1')).fontSize),
          }));
          assert.ok(tvGeo.track, 'a pálya elfér a tévén');
          findings.push(`TV 1920×1080 pályán: cím ${tvGeo.title}px, óra ${tvGeo.clock}px, mezőfelirat ${tvGeo.tile}px`);
          await tv.screenshot({ path: OUT + '/tv-palya-1920.png' });
          await players[0].screenshot({ path: OUT + '/telefon-320.png' });
          await p.screenshot({ path: OUT + '/eloado.png' });
          // újracsatlakozás: az előadó bezárja a lapot, majd a klubból újra megnyitja
          const context = p.context();
          await p.close();
          const again = await context.newPage();
          again.setDefaultTimeout(15000);
          await again.goto(base);
          await again.getByRole('link', { name: 'Activity Live megnyitása' }).click();
          assert.equal((await again.locator('.card').innerText()).trim(), card, 'újranyitás után ugyanaz a kártya');
          players[players.indexOf(p)] = again;
          // egy néző hálózata kiesik, majd visszajön; a tévé frissít
          const viewer = players.find((x) => x !== again);
          await viewer.context().setOffline(true);
          await viewer.waitForTimeout(2500);
          await viewer.context().setOffline(false);
          await tv.reload();
          await tv.locator('#clock').waitFor();
          assert.equal(await act(tv, 'roll').count(), 0);
          await act(again, 'pass').click();
          await viewer.locator('text=Passz. Mindenki marad.').first().waitFor();
        } else await act(p, 'pass').click();
        turns++;
        await tv.waitForFunction(() => document.querySelector('[data-action=next],[data-action=rematch]'));
        if (await act(tv, 'rematch').count()) break;
        await act(tv, 'next').click();
      }
      assert.equal(turns, 16, 'körlimit: 2 csapat × 8');
      assert.match(await tv.locator('h1').innerText(), /^Döntetlen!/);
      for (const p of players) await p.locator('h1', { hasText: /^Döntetlen!/ }).waitFor();
      assert.deepEqual(await tv.locator('.standings section div').allTextContents(), ['0 / 18', '0 / 18']);
      await tv.screenshot({ path: OUT + '/tv-dontetlen.png' });
      await act(tv, 'rematch').click();
      await presenter(players);
      flows.push('2 csapat, 4 telefon (320/360/390/430 px), 45 mp: titkos kártya csak az előadónál, előadó lapbezárás utáni visszatérése ugyanazzal a kártyával, néző hálózatkiesése, tévé újratöltése, 16 kör passzal → döntetlen, visszavágó');
    }
    // ---- B: 3 csapat, 60 mp, kisebb tévé: találatokkal célba érés ----
    {
      const { tv, players } = await room(browser, {
        count: 3, seconds: 60, tvSize: { width: 1280, height: 720 }, problems, contexts,
      });
      let turns = 0, opens = 0;
      for (;;) {
        const p = await presenter(players);
        await act(p, 'roll').click();
        await act(p, 'begin').click();
        await p.locator('.card').waitFor();
        await tv.locator('#clock').waitFor();
        if (turns === 0) {
          const left = Number(await tv.locator('#clock').innerText());
          assert.ok(left >= 57 && left <= 60, '60 mp-es óra a tévén: ' + left);
          assert.ok(await fits(tv));
          assert.ok(await tv.evaluate(() => document.querySelector('.track').getBoundingClientRect().bottom <= innerHeight), 'a pálya elfér 1280×720-on');
          await tv.screenshot({ path: OUT + '/tv-palya-1280.png' });
        }
        if (await act(tv, 'award').count()) {
          // nyílt kör: mindig az előadó utáni csapat fejti meg
          const awards = act(tv, 'award');
          await awards.nth(((turns % 3) + 1) % 3).click();
          opens++;
        } else await act(p, 'hit').click();
        turns++;
        await tv.waitForFunction(() => document.querySelector('[data-action=next],[data-action=rematch]'));
        if (await act(tv, 'rematch').count()) break;
        await act(tv, 'next').click();
      }
      const standings = await tv.locator('.standings section div').allTextContents();
      assert.ok(standings.includes('18 / 18'), 'valaki célba ért: ' + standings);
      assert.ok(turns < 24, 'a meccs a cél elérésekor véget ér, nem a körlimitnél: ' + turns);
      assert.match(await tv.locator('h1').innerText(), /nyert!$/);
      for (const p of players) await p.locator('h1', { hasText: /nyert!$/ }).waitFor();
      await tv.screenshot({ path: OUT + '/tv-cel.png' });
      flows.push(`3 csapat, 6 telefon, 60 mp, 1280×720-as tévé: ${turns} kör után célba érés (${standings.join(', ')}), ${opens} nyílt körben másik csapat lépett`);
    }
    assert.deepEqual(problems, []);
    const report = { flows, findings, environment: 'Playwright Chromium emuláció, külön böngészőkontextus eszközönként, helyi Node szobaszerver; nem fizikai eszköz' };
    fs.writeFileSync(OUT + '/report.json', JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await Promise.all(contexts.map((c) => c.close().catch(() => {})));
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
