import test from 'node:test';
import assert from 'node:assert/strict';
import { createActivityAPI } from '../../backends/activity-live/server.mjs';
import { cards } from '../../backends/activity-live/cards.mjs';

import {easyCards} from '../../backends/activity-live/easy.mjs';
for (const level of ['normal','easy']) test(level+' · Activity Live: külön szerepek, kártyacsere, egyszeri pont és lejárat', async () => {
  let time = 100000;
  const api = createActivityAPI({ now: () => time });
  async function call(path, token, body) {
    const headers = {};
    if (token) headers.authorization = 'Bearer ' + token;
    if (body) headers['content-type'] = 'application/json';
    const response = await api(
      new Request('http://localhost/api/activity/rooms' + path, {
        method: body ? 'POST' : 'GET',
        headers,
        ...(body ? { body: JSON.stringify(body) } : {}),
      }),
    );
    return { status: response.status, data: await response.json() };
  }
  const tv = (await call('', null, {level})).data;
  const path = '/' + tv.code;
  const phones = [];
  for (const name of ['Egy', 'Kettő', 'Három', 'Négy']) {
    phones.push((await call(path + '/join', null, { name })).data.token);
  }
  const lobby = (await call(path, tv.token)).data;
  const ready = (
    await call(path + '/start', tv.token, { revision: lobby.revision })
  ).data;
  const first = (
    await call(path + '/begin', phones[0], { revision: ready.revision })
  ).data;
  assert((level==='easy'?easyCards:cards).mime.includes(first.card));
  const guests = [tv.token, ...phones.slice(1)];
  for (const token of guests) {
    const snapshot = (await call(path, token)).data;
    assert.equal(Object.hasOwn(snapshot, 'card'), false);
    assert.equal(JSON.stringify(snapshot).includes(first.card), false);
  }
  assert.equal(
    (await call(path + '/hit', phones[1], { revision: first.revision })).status,
    403,
  );
  const second = (
    await call(path + '/hit', phones[0], { revision: first.revision })
  ).data;
  assert.notEqual(second.card, first.card);
  assert.equal(
    (await call(path + '/hit', phones[0], { revision: first.revision })).status,
    409,
  );
  time += 45000;
  assert.equal(
    (await call(path + '/hit', phones[0], { revision: second.revision }))
      .status,
    409,
  );
  const ended = (await call(path, phones[0])).data;
  assert.equal(ended.phase, 'summary');
  assert.equal(Object.hasOwn(ended, 'card'), false);
  assert.deepEqual(ended.scores, [1, 0]);
});
test('Activity Live – mindkét módban 54 könnyű és 48 normál feladat',()=>{
 const all=[];
 for(const mode of ['mime','talk']){
  assert.equal(easyCards[mode].length,54);assert.equal(cards[mode].length,48);
  all.push(...easyCards[mode],...cards[mode]);
 }
 assert.equal(new Set(all.map(word=>word.trim().toLocaleLowerCase('hu'))).size,204);
});
