import assert from 'node:assert/strict';
import {startQuizServer} from '../support/quiz-http.mjs';

const server = await startQuizServer();
const times = [];
async function request(path, session, body) {
  const started = performance.now();
  const response = await fetch(server.url + '/api/' + path, {
    method: body ? 'POST' : 'GET',
    headers: session ? {authorization:'Bearer ' + session.token} : {},
    body: JSON.stringify(body)
  });
  const result = await response.json();
  assert.equal(response.status, 200, path + ' ' + result.error);
  times.push(performance.now() - started);
  return result;
}
try {
  const tv = await request('rooms', null, {name:'TV', mode:'stage', hostRole:'display',
    source:'bank', kind:'quiz', hub:true, playlist:['rebus','derby']});
  const room = 'rooms/' + tv.code;
  const players = await Promise.all(Array.from({length:24}, (_,i) =>
    request('join', null, {code:tv.code, name:'Vendég ' + (i+1)})));
  await Promise.all(players.map(p => request(room + '/hub', p, {generation:0, op:'vote', game:'atlas'})));
  const lobby = await request(room, tv);
  assert.equal(lobby.hub.options.find(o => o.id === 'atlas').votes, players.length);
  await request(room + '/start', tv, {generation:0});
  for (let i=0; i<10; i++) {
    await Promise.all([...players,tv].map(async p => {
      const state = await request(room, p);
      assert.equal(state.players.length, players.length);
      assert.equal(state.status, 'question');
      assert.equal(state.question.correct, undefined);
    }));
  }
  times.sort((a,b) => a-b);
  console.log('24 játékos + TV, %d kérés, helyi p95 %d ms', times.length, Math.ceil(times[Math.ceil(times.length*.95)-1]));
} finally {
  await server.close();
}
