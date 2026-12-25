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
  // Full game, including a reconnect between rounds using the same session.
  for (let round=0; round<10; round++) {
    const current=await request(room,players[0]);
    assert.equal(current.round,round);
    assert.equal(current.status,'question');
    await Promise.all(players.map((p,i)=>request(room+'/answer',p,{
      round,generation:0,choice:i%4
    })));
    const reveal=await request(room,tv);
    assert.equal(reveal.status,'reveal');
    assert.equal(reveal.countAnswered,players.length);
    const next=await request(room+'/next',tv,{round,generation:0});
    assert.equal(next.status,round===9?'finished':'question');
  }
  const result=await request(room,tv);
  assert.equal(result.hub.history.length,1);
  assert.ok(result.players.some(p=>p.score>0));
  for (const screen of await Promise.all(players.map(p=>request(room,p)))) {
    assert.equal(screen.status,'finished');
    const scores=players=>players.map(({id,score})=>({id,score}));
    assert.equal(screen.players.filter(p=>p.isYou).length,1);
    assert.deepEqual(scores(screen.players),scores(result.players));
  }
  times.sort((a,b) => a-b);
  console.log('24 játékos + TV, %d kérés, helyi p95 %d ms', times.length, Math.ceil(times[Math.ceil(times.length*.95)-1]));
} finally {
  await server.close();
}
