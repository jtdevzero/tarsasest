import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { handleAPI } from '../server/worker.mjs';
import { applyLocalMigrations, createD1 } from '../server/local.mjs';
import { questions } from '../server/hp-questions.mjs';

let requestId = 0;
const settings = { films: [1], mode: 'choice', count: 5, seconds: 20 };
async function fixture(extraEnv = {}) {
  const database = new DatabaseSync(':memory:');
  database.exec('PRAGMA foreign_keys = ON');
  await applyLocalMigrations(database);
  const env = { DB: createD1(database), APP_ALLOWED_ORIGINS: 'https://jtdevzero.github.io', ...extraEnv };
  const call = async (path, body, token, extra = {}) => {
    const headers = { 'CF-Connecting-IP': `hp-test-${++requestId}`, ...(token ? { 'X-HP-Token': token } : {}), ...extra.headers };
    const method = extra.method || (body === undefined ? 'GET' : 'POST');
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const response = await handleAPI(new Request(`https://backend.example/api/hp${path}`, { method, headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }), env);
    let value = null; if (response.status !== 204) value = await response.json();
    return { status: response.status, body: value, headers: response.headers };
  };
  const create = async (options = {}) => {
    const response = await call('/rooms', { name: 'Anna', settings: { ...settings, ...options } });
    assert.equal(response.status, 200, JSON.stringify(response.body)); return response.body;
  };
  const join = async (room, name = 'Bence') => {
    const response = await call('/rooms/join', { code: room.code.toLowerCase(), name });
    assert.equal(response.status, 200, JSON.stringify(response.body)); return response.body;
  };
  const action = (room, command, body = { round: room.round }) => call(`/rooms/${room.code}/${command}`, body, room.memberToken);
  const state = room => call(`/rooms/${room.code}`, undefined, room.memberToken);
  return { database, env, call, create, join, action, state };
}

function correctAnswer(question) {
  const original = questions.find(item => item.id === question.id);
  assert.ok(original);
  return question.type === 'number' ? original.answer : question.options.indexOf(original.options[original.answer]);
}
function assertHidden(state) {
  assert.equal(Object.hasOwn(state, 'reveal'), false);
  if (state.question) {
    assert.equal(Object.hasOwn(state.question, 'answer'), false);
    assert.equal(Object.hasOwn(state.question, 'explanation'), false);
  }
  for (const player of state.players) assert.equal(Object.hasOwn(player, 'answer'), false);
  assert.equal(JSON.stringify(state).includes('token_hash'), false);
}

test('HP rooms authenticate independently of the MaEste password and expose no answer keys', async () => {
  const f = await fixture({ APP_ACCESS_REQUIRED: '1', APP_PASSWORD_VERIFIER: `pbkdf2-sha256$100000$${'ab'.repeat(16)}$${'cd'.repeat(32)}`, APP_SESSION_SECRET: 'ef'.repeat(32) });
  try {
    assert.equal((await f.call('/health')).status, 200);
    const protectedMovie = await handleAPI(new Request('https://backend.example/api/config'), f.env);
    assert.equal(protectedMovie.status, 401);
    const host = await f.create();
    assert.match(host.code, /^[A-Z2-9]{8}$/); assert.match(host.memberToken, /^[a-f0-9]{64}$/);
    assert.equal(host.phase, 'lobby'); assert.equal(host.me.isHost, true); assertHidden(host);
    assert.ok(host.expiresAt > Date.now() + 23 * 60 * 60 * 1000);
    for (const token of [undefined, 'ab'.repeat(32), 'invalid']) {
      const denied = await f.call(`/rooms/${host.code}`, undefined, token);
      assert.equal(denied.status, 401); assert.equal(denied.body.code, 'HP_SESSION_REQUIRED');
    }
    const guest = await f.join(host); assert.equal(guest.me.isHost, false);
    assert.equal(JSON.stringify(guest).includes(host.memberToken), false);
    assert.equal((await f.action(guest, 'start')).status, 403);
    assert.equal((await f.action(host, 'start')).status, 200);
    const running = (await f.state(guest)).body; assert.equal(running.phase, 'question'); assertHidden(running);
    assert.ok(running.deadline > running.serverNow);
    assert.equal(running.question.film, 1); assert.equal(running.question.type, 'choice');
    assert.equal((await f.call('/rooms/join', { code: host.code, name: 'Late player' })).status, 409);
    assert.equal((await f.action(guest, 'reveal')).status, 403);
    assert.equal((await f.action(guest, 'next')).status, 403);
  } finally { f.database.close(); }
});

test('server scoring ignores supplied points, preserves single answers and reveals only after all participants', async () => {
  const f = await fixture();
  try {
    const host = await f.create(), guest = await f.join(host);
    const running = (await f.action(host, 'start')).body, answer = correctAnswer(running.question);
    const first = await f.action(host, 'answer', { round: 0, answer, score: 999999999, elapsed: 0 });
    assert.equal(first.status, 200); assert.equal(first.body.phase, 'question'); assert.equal(first.body.me.answered, true); assertHidden(first.body);
    const retry = await f.action(host, 'answer', { round: 0, answer }); assert.equal(retry.status, 200);
    assert.equal((await f.action(host, 'answer', { round: 0, answer: (answer + 1) % 4 })).status, 409);
    const final = await f.action(guest, 'answer', { round: 0, answer: (answer + 1) % 4 });
    assert.equal(final.status, 200); assert.equal(final.body.phase, 'reveal');
    assert.equal(final.body.reveal.answer, answer); assert.ok(final.body.reveal.explanation);
    assert.equal(final.body.players.find(player => player.id === host.me.id).score, 1000);
    assert.equal(final.body.players.find(player => player.id === guest.me.id).score, 0);
    assert.equal((await f.action(host, 'answer', { round: 0, answer })).status, 200, 'Lost answer response can safely be retried after automatic reveal');
    const afterReload = (await f.state(host)).body;
    assert.equal(afterReload.players.find(player => player.id === host.me.id).score, 1000, 'Retry does not award points twice');
    const nextResults = await Promise.all([f.action(host, 'next', { round: 0 }), f.action(host, 'next', { round: 0 })]);
    assert.deepEqual(nextResults.map(result => result.status).sort(), [200, 409]);
    const next = (await f.state(host)).body; assert.equal(next.round, 1); assert.equal(next.phase, 'question'); assertHidden(next);
    assert.equal((await f.action(guest, 'answer', { round: 0, answer: 0 })).status, 409);
  } finally { f.database.close(); }
});

test('simultaneous answers close one round and numerical scoring is calculated on the server', async () => {
  const f = await fixture();
  try {
    const host = await f.create({ mode: 'number' }), guest = await f.join(host);
    const running = (await f.action(host, 'start')).body; assert.equal(running.total, 1);
    const exact = correctAnswer(running.question);
    const answers = await Promise.all([
      f.action(host, 'answer', { round: 0, answer: exact }),
      f.action(guest, 'answer', { round: 0, answer: exact + 1, points: 100000 }),
    ]);
    assert.ok(answers.every(result => result.status === 200));
    const reveal = (await f.state(host)).body;
    assert.equal(reveal.phase, 'reveal');
    assert.equal(reveal.players.find(player => player.id === host.me.id).score, 1000);
    assert.equal(reveal.players.find(player => player.id === guest.me.id).score, 500);
    assert.equal((await f.action(host, 'next', { round: 0 })).body.phase, 'end');
  } finally { f.database.close(); }
});

test('concurrent lobby joins respect the eight-player capacity and duplicate names are rejected', async () => {
  const f = await fixture();
  try {
    const host = await f.create();
    assert.equal((await f.action(host, 'start')).status, 409);
    assert.equal((await f.call('/rooms/join', { code: host.code, name: 'Anna' })).status, 409);
    const attempts = await Promise.all(Array.from({ length: 10 }, (_, index) => f.call('/rooms/join', { code: host.code, name: `Player ${index + 1}` })));
    assert.equal(attempts.filter(result => result.status === 200).length, 7);
    assert.equal(attempts.filter(result => result.status === 409).length, 3);
    assert.equal((await f.state(host)).body.players.length, 8);
  } finally { f.database.close(); }
});

test('settings, answer values and trusted-origin preflights are validated', async () => {
  const f = await fixture();
  try {
    for (const invalid of [{ films: [] }, { films: [9] }, { mode: 'anything' }, { count: 500 }, { seconds: 1 }]) {
      assert.equal((await f.call('/rooms', { name: 'Anna', settings: { ...settings, ...invalid } })).status, 400);
    }
    const untrusted = await f.call('/rooms', { name: 'Anna', settings }, undefined, { headers: { Origin: 'https://evil.example' } });
    assert.equal(untrusted.status, 403); assert.equal(untrusted.headers.has('Access-Control-Allow-Origin'), false);
    const preflight = await f.call('/rooms/ABCDEFGH', undefined, undefined, { method: 'OPTIONS', headers: { Origin: 'https://jtdevzero.github.io', 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'x-hp-token' } });
    assert.equal(preflight.status, 204); assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), 'https://jtdevzero.github.io');
    const host = await f.create(), guest = await f.join(host);
    await f.action(host, 'start');
    for (const answer of [-1, 4, 1.5, '0', {}, []]) assert.equal((await f.action(host, 'answer', { round: 0, answer })).status, 400);
    assert.equal((await f.action(host, 'answer', { round: 0, answer: null })).status, 200);
    assert.equal((await f.action(guest, 'answer', { round: 0, answer: null })).body.phase, 'reveal');
    assert.ok((await f.state(host)).body.players.every(player => player.score === 0));
  } finally { f.database.close(); }
});

test('server deadlines reject late answers, reveal unanswered rounds and room expiry blocks further access', async () => {
  const f = await fixture();
  try {
    const host = await f.create(), guest = await f.join(host);
    await f.action(host, 'start');
    f.database.prepare('UPDATE hp_rooms SET deadline = ? WHERE code = ?').run(Date.now() - 5, host.code);
    const late = await f.action(guest, 'answer', { round: 0, answer: 0 });
    assert.equal(late.status, 409);
    const revealed = (await f.state(host)).body;
    assert.equal(revealed.phase, 'reveal');
    assert.ok(revealed.players.every(player => player.score === 0));
    assert.equal(f.database.prepare('SELECT COUNT(*) AS n FROM hp_answers WHERE room_code = ?').get(host.code).n, 0);
    f.database.prepare('UPDATE hp_rooms SET expires_at = ? WHERE code = ?').run(Date.now() - 5, host.code);
    for (const response of [await f.state(host), await f.action(host, 'next', { round: 0 }), await f.call('/rooms/join', { code: host.code, name: 'Csilla' })]) {
      assert.equal(response.status, 410); assert.equal(response.body.code, 'HP_ROOM_EXPIRED');
    }
  } finally { f.database.close(); }
});
