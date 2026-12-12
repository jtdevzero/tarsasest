import test from 'node:test';
import assert from 'node:assert/strict';
import { createActivityAPI } from '../../backends/activity-live/server.mjs';

test('Három csapat, hét játékos: nyílt kör, védett elbírálás, lejárat és döntetlen a körlimitnél', async () => {
  let time = 1000,
    dice = 0;
  const api = createActivityAPI({
    now: () => time,
    roll: () => {
      dice++;
      return 3;
    },
  });
  async function call(path, token, data, status = 200) {
    const response = await api(
      new Request('http://localhost/api/activity/rooms' + path, {
        method: data ? 'POST' : 'GET',
        headers: {
          'content-type': 'application/json',
          authorization: 'Bearer ' + token,
        },
        body: JSON.stringify(data),
      }),
    );
    assert.equal(response.status, status);
    return response.json();
  }
  const host = await call(
    '',
    null,
    { variant: 'board', count: 3, seconds: 60 },
    201,
  );
  const path = '/' + host.code;
  const players = [];
  for (let i = 0; i < 7; i++)
    players.push(
      (await call(path + '/join', null, { name: 'P' + i }, 201)).token,
    );
  let s = await call(path, host.token);
  const act = async (action, token, extra = {}) =>
    (s = await call(path + '/' + action, token, {
      revision: s.revision,
      ...extra,
    }));
  await act('start', host.token);
  for (let turn = 0; turn < 24; turn++) {
    const team = turn % 3;
    const members = players.filter((_, i) => i % 3 === team);
    const presenter = members[Math.floor(turn / 3) % members.length];
    assert.equal(s.team, team);
    await act('roll', presenter);
    assert.equal(s.die, 3);
    assert.equal(s.open, true);
    await call(path + '/roll', presenter, { revision: s.revision }, 409);
    assert.equal(dice, turn + 1);
    await act('begin', presenter);
    assert.equal(s.deadline, time + 60000);
    assert.ok(s.card);
    const publicView = await call(path, host.token);
    assert(!JSON.stringify(publicView).includes(s.card));
    if (turn < 2) {
      await call(path + '/hit', presenter, { revision: s.revision }, 409);
      await call(
        path + '/award',
        presenter,
        { revision: s.revision, team: 1 },
        403,
      );
      const revision = s.revision;
      await act('award', host.token, { team: 1 - team });
      await call(path + '/award', host.token, { revision, team: 2 }, 409);
    } else if (turn === 2) {
      time += 60000;
      s = await call(path, host.token);
      assert.equal(s.phase, 'summary');
      assert.deepEqual(s.scores, [3, 3, 0]);
    } else await act('pass', presenter);
    if (turn < 23) await act('next', host.token);
  }
  assert.equal(s.phase, 'finished');
  assert.deepEqual(s.scores, [3, 3, 0]);
  await act('rematch', host.token);
  assert.deepEqual(s.scores, [0, 0, 0]);
  assert.equal(s.phase, 'roll');
});

test('A pályás váróban egy új belépés nem nyeli el a saját csapatváltást', async () => {
  const api = createActivityAPI({ now: () => 1000, roll: () => 3 });
  async function call(path, token, data, status = 200) {
    const response = await api(
      new Request('http://localhost/api/activity/rooms' + path, {
        method: data ? 'POST' : 'GET',
        headers: {
          'content-type': 'application/json',
          authorization: 'Bearer ' + token,
        },
        body: JSON.stringify(data),
      }),
    );
    assert.equal(response.status, status);
    return response.json();
  }
  const host = await call('', null, { variant: 'board', count: 2, seconds: 30 }, 201);
  const path = '/' + host.code;
  const first = await call(path + '/join', null, { name: 'Alma' }, 201);
  const stale = await call(path, first.token);
  for (const name of ['Béla', 'Cili', 'Dió']) {
    await call(path + '/join', null, { name }, 201);
  }
  const fresh = await call(path, first.token);
  assert.ok(fresh.revision > stale.revision);
  await call(path + '/team', host.token, { team: 1, revision: stale.revision }, 403);
  await call(path + '/team', first.token, { team: 2, revision: stale.revision }, 409);
  await call(path + '/team', first.token, { team: 1, revision: fresh.revision + 1 }, 409);
  const moved = await call(path + '/team', first.token, { team: 1, revision: stale.revision });
  assert.equal(moved.players.find((p) => p.id === moved.you).team, 1);
  assert.deepEqual(moved.players.slice(1).map((p) => p.team), [1, 0, 1]);
  const same = await call(path + '/team', first.token, { team: 1, revision: stale.revision });
  assert.equal(same.revision, moved.revision);
  await call(path + '/start', host.token, { revision: moved.revision }, 409);
  const back = await call(path + '/team', first.token, { team: 0, revision: stale.revision });
  await call(path + '/start', host.token, { revision: stale.revision }, 409);
  const started = await call(path + '/start', host.token, { revision: back.revision });
  assert.equal(started.phase, 'roll');
  await call(path + '/team', first.token, { team: 1, revision: stale.revision }, 409);
  await call(path + '/roll', first.token, { revision: stale.revision }, 409);
  const rolled = await call(path + '/roll', first.token, { revision: started.revision });
  assert.equal(rolled.die, 3);

  const classic = await call('', null, { variant: 'classic' }, 201);
  const classicPath = '/' + classic.code;
  const classicMember = await call(classicPath + '/join', null, { name: 'Körte' }, 201);
  const classicView = await call(classicPath, classicMember.token);
  await call(classicPath + '/team', classicMember.token, { team: 1, revision: classicView.revision }, 409);
});
