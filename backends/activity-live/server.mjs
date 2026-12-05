import { randomBytes, randomInt } from 'node:crypto';
import { cards } from './cards.mjs';

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const secret = () => randomBytes(24).toString('hex');
const reply = (body, status = 200) =>
  Response.json(body, {
    status,
    headers: { 'cache-control': 'no-store, private' },
  });
const fail = (message, status = 409) => reply({ error: message }, status);

function draw(room) {
  const mode = room.mode;
  if (!room.bags[mode].length) {
    room.bags[mode] = cards[mode].filter((word) => word !== room.card);
  }
  const bag = room.bags[mode];
  return bag.splice(randomInt(bag.length), 1)[0];
}

function prepareTurn(room) {
  const team = room.turn % 2;
  const members = room.players.filter((p) => p.team === team);
  const lap = Math.floor(room.turn / room.players.length);
  room.presenter = members[Math.floor(room.turn / 2) % members.length].id;
  room.mode = lap % 2 ? 'talk' : 'mime';
  room.phase = 'ready';
  room.card = null;
  room.deadline = 0;
  room.hits = 0;
  room.passes = 0;
}

function endTurn(room) {
  room.card = null;
  room.deadline = 0;
  room.phase =
    room.turn + 1 === room.players.length * 2 ? 'finished' : 'summary';
}

function view(room, member, serverTime) {
  const presenting = member.id === room.presenter;
  return {
    serverTime,
    code: room.code,
    phase: room.phase,
    revision: room.revision,
    role: member.role,
    you: member.id,
    players: room.players.map(({ id, name, team }) => ({ id, name, team })),
    team: room.turn % 2,
    turn: room.turn + 1,
    total: room.players.length * 2,
    presenter: room.presenter,
    mode: room.mode,
    scores: room.scores,
    hits: room.hits,
    passes: room.passes,
    deadline: room.deadline,
    ...(presenting && room.phase === 'playing' ? { card: room.card } : {}),
  };
}

// One authoritative Node process. All state transitions below are synchronous after parsing.
export function createActivityAPI({ now = Date.now, seconds = 45 } = {}) {
  const rooms = new Map();
  return async function activity(request) {
    const path = new URL(request.url).pathname;
    const method = request.method;
    let data = {};
    if (method === 'POST') {
      if (!request.headers.get('content-type')?.startsWith('application/json'))
        return fail('JSON szükséges.', 415);
      try {
        data = await request.json();
      } catch {
        return fail('Hibás kérés.', 400);
      }
      if (!data || typeof data !== 'object' || Array.isArray(data))
        return fail('Hibás kérés.', 400);
    }
    const time = now();
    for (const [key, room] of rooms)
      if (room.expires <= time) rooms.delete(key);
    if (path === '/api/activity/rooms' && method === 'POST') {
      if (rooms.size >= 1000)
        return fail('Jelenleg minden asztal foglalt.', 503);
      let code;
      do {
        code = Array.from(
          { length: 6 },
          () => alphabet[randomInt(alphabet.length)],
        ).join('');
      } while (rooms.has(code));
      const tv = { id: 'tv', role: 'tv', token: secret() };
      const room = {
        code,
        tv,
        players: [],
        expires: time + 86400000,
        revision: 0,
        turn: 0,
        scores: [0, 0],
        phase: 'lobby',
        bags: { mime: [], talk: [] },
      };
      rooms.set(code, room);
      return reply({ code, token: tv.token }, 201);
    }
    const match = path.match(
      /^\/api\/activity\/rooms\/([A-HJ-NP-Z2-9]{6})(?:\/(join|start|begin|hit|pass|end|next|rematch))?$/,
    );
    const room = match && rooms.get(match[1]);
    if (!room) return fail('A szoba nem található vagy lejárt.', 404);
    const action = match[2];
    if (action === 'join' && method === 'POST') {
      const name = typeof data.name === 'string' ? data.name.trim() : '';
      if (!name || name.length > 24)
        return fail('Adj meg egy 1–24 karakteres nevet.', 400);
      if (room.phase !== 'lobby' || room.players.length >= 12)
        return fail('A szoba már játszik vagy megtelt.');
      if (
        room.players.some(
          (p) =>
            p.name.toLocaleLowerCase('hu') === name.toLocaleLowerCase('hu'),
        )
      )
        return fail('Ez a név már foglalt.');
      const member = {
        name,
        id: randomBytes(8).toString('hex'),
        token: secret(),
        role: 'player',
        team: room.players.length % 2,
      };
      room.players.push(member);
      room.revision++;
      return reply({ code: room.code, token: member.token }, 201);
    }
    const auth = request.headers.get('authorization');
    const member = [room.tv, ...room.players].find(
      (m) => auth === 'Bearer ' + m.token,
    );
    if (!member) return fail('Érvénytelen szobabelépés.', 401);
    if (room.phase === 'playing' && time >= room.deadline) {
      endTurn(room);
      room.revision++;
    }
    if (!action && method === 'GET') return reply(view(room, member, time));
    if (!action || method !== 'POST') return fail('Ismeretlen művelet.', 405);
    const hostAction = ['start', 'next', 'rematch'].includes(action);
    if (hostAction ? member !== room.tv : member.id !== room.presenter)
      return fail('Ezt a saját szerepedben nem végezheted el.', 403);
    if (data.revision !== room.revision)
      return fail('A játék már továbblépett.');
    switch (action) {
      case 'start':
        if (
          room.phase !== 'lobby' ||
          room.players.length < 4 ||
          room.players.length % 2
        )
          return fail('Két egyforma csapat kell, legalább két-két játékossal.');
        prepareTurn(room);
        break;
      case 'begin':
        if (room.phase !== 'ready') return fail('A kör már elindult.');
        room.phase = 'playing';
        room.deadline = time + seconds * 1000;
        room.card = draw(room);
        break;
      case 'hit':
      case 'pass':
      case 'end':
        if (room.phase !== 'playing') return fail('A kör véget ért.');
        if (action === 'end') {
          endTurn(room);
          break;
        }
        if (action === 'hit') {
          room.scores[room.turn % 2]++;
          room.hits++;
        } else room.passes++;
        room.card = draw(room);
        break;
      case 'next':
        if (room.phase !== 'summary') return fail('A kör még tart.');
        room.turn++;
        prepareTurn(room);
        break;
      case 'rematch':
        if (room.phase !== 'finished') return fail('A meccs még tart.');
        room.turn = 0;
        room.scores = [0, 0];
        prepareTurn(room);
        break;
      default:
        return fail('Ismeretlen művelet.', 400);
    }
    room.revision++;
    return reply(view(room, member, time));
  };
}
