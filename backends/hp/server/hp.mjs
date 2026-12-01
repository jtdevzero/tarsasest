import { questions } from './hp-questions.mjs';

const ROOM_TTL = 24 * 60 * 60 * 1000;
const MAX_PLAYERS = 8;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const encoder = new TextEncoder();

class HPError extends Error {
  constructor(status, message, code) { super(message); this.status = status; this.code = code; }
}
function fail(status, message, code) { throw new HPError(status, message, code); }
function method(request, expected) { if (request.method !== expected) fail(405, 'Ez a művelet itt nem érhető el.'); }
function database(env) { if (!env.DB?.prepare) fail(503, 'A közös játék most nem érhető el. Próbáld újra később.'); return env.DB; }
function hex(bytes) { return [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join(''); }
function randomHex(size) { return hex(crypto.getRandomValues(new Uint8Array(size))); }
async function hash(value) { return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)))); }
function randomBelow(max) {
  const ceiling = Math.floor(0x100000000 / max) * max;
  let value; do { value = crypto.getRandomValues(new Uint32Array(1))[0]; } while (value >= ceiling);
  return value % max;
}
function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) { const j = randomBelow(i + 1); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy;
}
function roomCode() { return Array.from({ length: 8 }, () => CODE_ALPHABET[randomBelow(CODE_ALPHABET.length)]).join(''); }
function validateCode(value) {
  if (typeof value !== 'string') fail(400, 'Add meg a nyolc karakteres szobakódot.');
  const code = value.trim().toUpperCase();
  if (!/^[A-HJ-NP-Z2-9]{8}$/.test(code)) fail(400, 'A szobakód nyolc betűből és számból áll.');
  return code;
}
function validateName(value) {
  if (typeof value !== 'string' || /[\u0000-\u001f\u007f]/.test(value)) fail(400, 'A név 1–24 karakter lehet.');
  const name = value.normalize('NFKC').trim().replace(/\s+/gu, ' ');
  if (!name || [...name].length > 24) fail(400, 'A név 1–24 karakter lehet.');
  return { name, key: name.toLowerCase() };
}
function validateSettings(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(400, 'Válaszd ki a játék beállításait.');
  const films = value.films;
  if (!Array.isArray(films) || !films.length || films.length > 8 || films.some(film => !Number.isInteger(film) || film < 1 || film > 8)) fail(400, 'Válassz legalább egy filmrészt az első nyolcból.');
  if (!['mixed', 'choice', 'picture', 'number'].includes(value.mode)) fail(400, 'Ismeretlen kérdéstípus.');
  if (![5, 10, 15, 20, 40].includes(value.count) || ![20, 30, 45, 60].includes(value.seconds)) fail(400, 'Hibás kérdésszám vagy időkorlát.');
  return { films: [...new Set(films)].sort((a, b) => a - b), mode: value.mode, count: value.count, seconds: value.seconds };
}
function createDeck(settings) {
  const pool = questions.filter(q => settings.films.includes(q.film) && (settings.mode === 'mixed' || q.type === settings.mode));
  if (!pool.length) fail(400, 'Ehhez a válogatáshoz nincs kérdés.');
  return shuffle(pool).slice(0, settings.count).map(q => {
    if (!q.options) return { ...q };
    const order = shuffle(q.options.map((_, index) => index));
    return { ...q, options: order.map(index => q.options[index]), answer: order.indexOf(q.answer) };
  });
}
function roundNumber(body, room) {
  if (!Number.isSafeInteger(body.round) || body.round !== room.round_index) fail(409, 'Közben új kérdés kezdődött. Frissítjük a játékot.', 'HP_CONFLICT');
  return body.round;
}
function points(question, answer) {
  if (answer === null || answer === undefined) return 0;
  return question.type === 'number' ? Math.round(1000 / (1 + Math.abs(question.answer - answer))) : answer === question.answer ? 1000 : 0;
}
async function getRoom(db, code) {
  const room = await db.prepare('SELECT * FROM hp_rooms WHERE code = ?').bind(code).first();
  if (!room) fail(404, 'Ez a szoba nem található. Ellenőrizd a kódot.');
  if (room.expires_at <= Date.now()) fail(410, 'A szoba lejárt. Indítsatok új közös játékot.', 'HP_ROOM_EXPIRED');
  return room;
}
async function authenticate(request, db, code) {
  const token = request.headers.get('X-HP-Token') || '';
  if (!/^[a-f0-9]{64}$/.test(token)) fail(401, 'Csatlakozz újra a szobához.', 'HP_SESSION_REQUIRED');
  const member = await db.prepare('SELECT * FROM hp_members WHERE room_code = ? AND token_hash = ?').bind(code, await hash(token)).first();
  if (!member) fail(401, 'Ez a hozzáférés nem tartozik a szobához.', 'HP_SESSION_REQUIRED');
  return member;
}
function requireHost(member) { if (!member.is_host) fail(403, 'Ezt a műveletet a házigazda indíthatja el.'); }
async function autoReveal(db, code, now = Date.now()) {
  await db.prepare(`UPDATE hp_rooms SET phase = 'reveal', deadline = NULL
    WHERE code = ? AND phase = 'question' AND expires_at > ? AND
    (deadline <= ? OR
      (SELECT COUNT(*) FROM hp_answers WHERE room_code = hp_rooms.code AND round_index = hp_rooms.round_index) >=
      (SELECT COUNT(*) FROM hp_members WHERE room_code = hp_rooms.code))`).bind(code, now, now).run();
}
async function state(db, code, member) {
  await autoReveal(db, code);
  const room = await getRoom(db, code);
  const settings = JSON.parse(room.settings_json), deck = JSON.parse(room.deck_json), question = deck[room.round_index];
  const members = (await db.prepare('SELECT id, name, is_host FROM hp_members WHERE room_code = ? ORDER BY joined_at, id').bind(code).all()).results;
  const answers = (await db.prepare('SELECT member_id, round_index, answer_json FROM hp_answers WHERE room_code = ? ORDER BY round_index').bind(code).all()).results;
  const current = new Map(answers.filter(answer => answer.round_index === room.round_index).map(answer => [answer.member_id, JSON.parse(answer.answer_json)]));
  const revealed = room.phase === 'reveal' || room.phase === 'end';
  const totals = new Map(members.map(player => [player.id, 0]));
  for (const answer of answers) {
    if (answer.round_index < room.round_index || (revealed && answer.round_index === room.round_index)) {
      totals.set(answer.member_id, (totals.get(answer.member_id) || 0) + points(deck[answer.round_index], JSON.parse(answer.answer_json)));
    }
  }
  const result = {
    code, phase: room.phase, round: room.round_index, total: deck.length, settings,
    revision: room.round_index * 3 + ({ lobby: 0, question: 1, reveal: 2, end: 3 })[room.phase],
    serverNow: Date.now(), expiresAt: room.expires_at, deadline: room.phase === 'question' ? room.deadline : null,
    me: { id: member.id, name: member.name, isHost: Boolean(member.is_host), answered: current.has(member.id), ...(current.has(member.id) ? { answer: current.get(member.id) } : {}) },
    players: members.map(player => ({ id: player.id, name: player.name, score: totals.get(player.id) || 0, answered: current.has(player.id), ...(revealed ? { gain: points(question, current.get(player.id)) } : {}) })),
  };
  if (room.phase !== 'lobby') {
    result.question = { id: question.id, film: question.film, type: question.type, text: question.text, ...(question.options ? { options: question.options } : {}), ...(question.image ? { image: question.image } : {}) };
  }
  if (revealed) result.reveal = { answer: question.answer, explanation: question.explanation, results: members.map(player => ({ id: player.id, answer: current.has(player.id) ? current.get(player.id) : null, gain: points(question, current.get(player.id)) })) };
  return result;
}
async function createRoom(db, body) {
  const name = validateName(body.name), settings = validateSettings(body.settings), deck = createDeck(settings), now = Date.now();
  await db.prepare('DELETE FROM hp_rooms WHERE code IN (SELECT code FROM hp_rooms WHERE expires_at <= ? ORDER BY expires_at LIMIT 100)').bind(now).run();
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = roomCode(), token = randomHex(32), id = randomHex(8);
    try {
      await db.batch([
        db.prepare('INSERT INTO hp_rooms (code, settings_json, deck_json, created_at, expires_at) VALUES (?, ?, ?, ?, ?)').bind(code, JSON.stringify(settings), JSON.stringify(deck), now, now + ROOM_TTL),
        db.prepare('INSERT INTO hp_members (room_code, id, token_hash, name, name_key, is_host, joined_at) VALUES (?, ?, ?, ?, ?, 1, ?)').bind(code, id, await hash(token), name.name, name.key, now),
      ]);
      return { memberToken: token, ...await state(db, code, { id, name: name.name, is_host: 1 }) };
    } catch (error) {
      if (!/UNIQUE constraint|PRIMARY KEY constraint/i.test(String(error?.message)) || !await db.prepare('SELECT code FROM hp_rooms WHERE code = ?').bind(code).first()) throw error;
    }
  }
  fail(503, 'Most nem sikerült új szobát nyitni. Próbáld újra.');
}
async function joinRoom(db, body) {
  const code = validateCode(body.code), name = validateName(body.name), room = await getRoom(db, code);
  if (room.phase !== 'lobby') fail(409, 'Ez a játék már elindult. Kérj új szobakódot.');
  const token = randomHex(32), id = randomHex(8), now = Date.now();
  const result = await db.prepare(`INSERT INTO hp_members (room_code, id, token_hash, name, name_key, is_host, joined_at)
    SELECT ?, ?, ?, ?, ?, 0, ? FROM hp_rooms WHERE code = ? AND phase = 'lobby' AND expires_at > ?
    AND (SELECT COUNT(*) FROM hp_members WHERE room_code = ?) < ?
    AND NOT EXISTS (SELECT 1 FROM hp_members WHERE room_code = ? AND name_key = ?)`).bind(code, id, await hash(token), name.name, name.key, now, code, now, code, MAX_PLAYERS, code, name.key).run();
  if (!result.meta?.changes) {
    const fresh = await getRoom(db, code);
    if (fresh.phase !== 'lobby') fail(409, 'Ez a játék már elindult. Kérj új szobakódot.');
    if (await db.prepare('SELECT id FROM hp_members WHERE room_code = ? AND name_key = ?').bind(code, name.key).first()) fail(409, 'Ez a név már foglalt a szobában. Válassz másikat.');
    fail(409, 'A szoba megtelt. Legfeljebb nyolcan játszhattok.');
  }
  return { memberToken: token, ...await state(db, code, { id, name: name.name, is_host: 0 }) };
}
async function action(db, code, member, name, body) {
  await autoReveal(db, code);
  const room = await getRoom(db, code), now = Date.now(), deck = JSON.parse(room.deck_json);
  if (name === 'start') {
    requireHost(member);
    if (room.phase === 'question' && room.round_index === 0) return state(db, code, member);
    if (room.phase !== 'lobby') fail(409, 'A játék már elindult.');
    const settings = JSON.parse(room.settings_json);
    const result = await db.prepare(`UPDATE hp_rooms SET phase = 'question', deadline = ? WHERE code = ? AND phase = 'lobby' AND expires_at > ?
      AND (SELECT COUNT(*) FROM hp_members WHERE room_code = ?) >= 2`).bind(now + settings.seconds * 1000, code, now, code).run();
    if (!result.meta?.changes) fail(409, 'A kezdéshez legalább két játékos szükséges.');
    return state(db, code, member);
  }
  const round = roundNumber(body, room);
  if (name === 'answer') {
    const question = deck[round], answer = body.answer;
    if (answer !== null && (typeof answer !== 'number' || !Number.isFinite(answer) || (question.type === 'number' ? answer < 0 || answer > 1000000 : !Number.isInteger(answer) || answer < 0 || answer >= question.options.length))) fail(400, 'Adj meg érvényes választ.');
    const serialized = JSON.stringify(answer);
    const existing = await db.prepare('SELECT answer_json FROM hp_answers WHERE room_code = ? AND round_index = ? AND member_id = ?').bind(code, round, member.id).first();
    if (existing) {
      if (existing.answer_json !== serialized) fail(409, 'A válaszodat már rögzítettük, ezen a körön nem módosítható.');
      return state(db, code, member);
    }
    if (room.phase !== 'question' || room.deadline <= now) fail(409, 'Ez a kérdés már lezárult. Frissítjük a játékot.', 'HP_CONFLICT');
    const result = await db.prepare(`INSERT INTO hp_answers (room_code, round_index, member_id, answer_json, created_at)
      SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM hp_rooms WHERE code = ? AND phase = 'question' AND round_index = ? AND deadline > ? AND expires_at > ?)
      ON CONFLICT(room_code, round_index, member_id) DO NOTHING`).bind(code, round, member.id, serialized, now, code, round, now, now).run();
    if (!result.meta?.changes) {
      const prior = await db.prepare('SELECT answer_json FROM hp_answers WHERE room_code = ? AND round_index = ? AND member_id = ?').bind(code, round, member.id).first();
      if (!prior || prior.answer_json !== serialized) fail(409, 'Ez a kérdés már lezárult, vagy a válaszodat már rögzítettük.', 'HP_CONFLICT');
    }
    return state(db, code, member);
  }
  requireHost(member);
  if (name === 'reveal') {
    if (room.phase === 'reveal') return state(db, code, member);
    if (room.phase !== 'question') fail(409, 'Most nincs lezárható kérdés.');
    const result = await db.prepare("UPDATE hp_rooms SET phase = 'reveal', deadline = NULL WHERE code = ? AND phase = 'question' AND round_index = ? AND expires_at > ?").bind(code, round, now).run();
    if (!result.meta?.changes) fail(409, 'A játék közben továbblépett. Frissítjük az állapotot.', 'HP_CONFLICT');
    return state(db, code, member);
  }
  if (name === 'next') {
    if (room.phase !== 'reveal') fail(409, 'Előbb zárd le az aktuális kérdést.');
    const last = round + 1 >= deck.length, settings = JSON.parse(room.settings_json);
    const result = await db.prepare("UPDATE hp_rooms SET phase = ?, round_index = ?, deadline = ? WHERE code = ? AND phase = 'reveal' AND round_index = ? AND expires_at > ?").bind(last ? 'end' : 'question', last ? round : round + 1, last ? null : now + settings.seconds * 1000, code, round, now).run();
    if (!result.meta?.changes) fail(409, 'A játék közben továbblépett. Frissítjük az állapotot.', 'HP_CONFLICT');
    return state(db, code, member);
  }
  fail(404, 'Ez a játékművelet nem található.');
}

export async function handleHPAPI(request, env, { json, readBody }) {
  try {
    const path = new URL(request.url).pathname.replace(/\/+$/, '');
    if (path === '/api/hp/health') { method(request, 'GET'); database(env); return json({ ok: true, database: true }); }
    const db = database(env);
    if (path === '/api/hp/rooms') { method(request, 'POST'); return json(await createRoom(db, await readBody(request))); }
    if (path === '/api/hp/rooms/join') { method(request, 'POST'); return json(await joinRoom(db, await readBody(request))); }
    const route = path.match(/^\/api\/hp\/rooms\/([A-Za-z0-9]{8})(?:\/(start|answer|reveal|next))?$/);
    if (!route) fail(404, 'Ez a játékútvonal nem található.');
    const code = validateCode(route[1]);
    method(request, route[2] ? 'POST' : 'GET');
    await getRoom(db, code);
    const member = await authenticate(request, db, code);
    return json(route[2] ? await action(db, code, member, route[2], await readBody(request)) : await state(db, code, member));
  } catch (error) {
    if (error instanceof HPError) return json({ error: error.message, ...(error.code ? { code: error.code } : {}) }, error.status);
    // Shared helpers can reject invalid/oversized request bodies without exposing internals.
    if ([400, 413, 415].includes(error?.status)) return json({ error: error.message }, error.status);
    console.error('Harry Potter: an internal room operation failed.');
    return json({ error: 'A közös játék most nem érhető el. Próbáld újra.' }, 500);
  }
}
