
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { easyCards } from './easy.mjs';
import { cards } from './cards.mjs';

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const digest = token => createHash('sha256').update(token).digest('hex');
const secret = () => randomBytes(24).toString('hex');
const reply = (body, status = 200) =>
  Response.json(body, {
    status,
    headers: { 'cache-control': 'no-store, private' },
  });
const fail = (message, status = 409) => reply({ error: message }, status);

function draw(room) {
  const mode = room.mode==='draw'?'talk':room.mode;
  if (!room.bags[mode].length) {
    room.bags[mode] = (room.easy ? easyCards : cards)[mode].filter((word) => word !== room.card);
  }
  const bag = room.bags[mode];
  return bag.splice(randomInt(bag.length), 1)[0];
}

const FINISH = 18;
const turnLimit = (room) =>
  room.board ? room.world ? null : room.count * 8 : room.players.length * 2;
function prepareTurn(room) {
  const team = room.turn % room.count;
  const members = room.players.filter((p) => p.team === team);
  const lap = Math.floor(room.turn / room.players.length);
  room.presenter =
    members[Math.floor(room.turn / room.count) % members.length].id;
  room.mode = lap % 2 ? 'talk' : 'mime';
  room.phase = room.board ? 'roll' : 'ready';
  room.ink=[];room.inkVersion=0;
  room.target = null;
  room.die = 0;
  room.open = false;
  room.winner = null;
  room.card = null;
  room.deadline = 0;
  room.hits = 0;
  room.passes = 0;
}

function endTurn(room) {
  room.card = null;
  room.deadline = 0;
  room.phase =
    (!room.world && room.turn + 1 >= turnLimit(room)) ||
    (room.board && room.scores.includes(room.finish||FINISH) && (!room.world || (room.turn+1)%room.count===0))
      ? 'finished'
      : 'summary';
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
    team: room.turn % room.count,
    turn: room.turn + 1,
    total: turnLimit(room),
    board: room.board,
    count: room.count,
    seconds: room.seconds,
    finish: room.finish||FINISH,
    world: room.world,
    inkVersion:room.inkVersion||0,
    ...(room.mode==='draw'&&['playing','paused'].includes(room.phase)?{ink:room.ink}:{}),
    nextPresenter:room.players.filter(p=>p.team===(room.turn+1)%room.count)[Math.floor((room.turn+1)/room.count)%Math.max(1,room.players.filter(p=>p.team===(room.turn+1)%room.count).length)]?.id,
    stats:room.stats||{},
    die: room.die,
    open: room.open,
    winner: room.winner,
    target: room.target,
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
export function createActivityAPI({
  rooms,
  now = Date.now,
  seconds = 45,
  roll = () => randomInt(1, 7),
} = {}) {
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
    rooms.expire(time);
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
      const token = secret();
      const tv = { id: 'tv', role: 'tv', digest: digest(token) };
      const board = data.variant === 'board';
      const count = board ? data.count : 2;
      const duration = board ? data.seconds : seconds;
      if(board && data.world!==undefined && (!['castle','island','space'].includes(data.world)||![24,48,72,100,150].includes(data.finish)))return fail('Érvénytelen pálya.',400);
      if (
        board &&
        (![2,3,4,5,6].includes(count) || ![30, 45, 60].includes(duration))
      )
        return fail('Érvénytelen csapatszám vagy köridő.', 400);
      if (data.level !== undefined && !['normal','easy'].includes(data.level))
        return fail('Ismeretlen nehézség.',400);
      const room = {
        world:board?data.world:undefined, finish:board&&data.world?data.finish:FINISH,
        stats:{hits:0,passes:0,timeouts:0},
        easy: data.level === 'easy',
        board,
        count,
        seconds: duration,
        code,
        tv,
        players: [],
        expires: time + 86400000,
        revision: 0,
        turn: 0,
        scores: Array(count).fill(0),
        phase: 'lobby',
        bags: { mime: [], talk: [] },
      };
      rooms.save(room);
      return reply({ code, token }, 201);
    }
    const match = path.match(
      /^\/api\/activity\/rooms\/([A-HJ-NP-Z2-9]{6})(?:\/(join|team|pause|resume|adjust|ink|roll|award|start|begin|hit|pass|end|next|rematch))?$/,
    );
    const room = match && rooms.get(match[1]);
    if (!room) return fail('A szoba nem található vagy lejárt.', 404);
    const action = match[2];
    if (action === 'join' && method === 'POST') {
      const name = typeof data.name === 'string' ? data.name.trim() : '';
      if (!name || name.length > 24)
        return fail('Adj meg egy 1–24 karakteres nevet.', 400);
      if (room.phase !== 'lobby' || room.players.length >= (room.world?24:12))
        return fail('A szoba már játszik vagy megtelt.');
      if (
        room.players.some(
          (p) =>
            p.name.toLocaleLowerCase('hu') === name.toLocaleLowerCase('hu'),
        )
      )
        return fail('Ez a név már foglalt.');
      const token = secret();
      const member = {
        name,
        id: randomBytes(8).toString('hex'),
        digest: digest(token),
        role: 'player',
        team: room.players.length % room.count,
      };
      room.players.push(member);
      room.revision++;
      rooms.save(room);
      return reply({ code: room.code, token }, 201);
    }
    const auth = request.headers.get('authorization');
    const supplied = auth?.startsWith('Bearer ') ? digest(auth.slice(7)) : null;
    const member = [room.tv, ...room.players].find(
      (m) => supplied === m.digest,
    );
    if (!member) return fail('Érvénytelen szobabelépés.', 401);
    room.stats??={hits:0,passes:0,timeouts:0};
    if (room.phase === 'playing' && time >= room.deadline) {
      room.stats.timeouts++;
      endTurn(room);
      room.revision++;
      rooms.save(room);
    }
    if (!action && method === 'GET') return reply(view(room, member, time));
    if (!action || method !== 'POST') return fail('Ismeretlen művelet.', 405);
    const hostAction = ['start','next','rematch','award','pause','resume','adjust'].includes(action);
    if (
      action === 'team'
        ? member.role !== 'player'
        : hostAction
          ? member !== room.tv
          : member.id !== room.presenter
    )
      return fail('Ezt a saját szerepedben nem végezheted el.', 403);
    // A váróban egy másik játékos belépése nem írhatja felül a saját
    // csapatválasztást. Minden játékbeli művelethez pontos revízió kell.
    const staleTeamChoice =
      action === 'team' &&
      room.board &&
      room.phase === 'lobby' &&
      Number.isInteger(data.revision) &&
      data.revision >= 0 &&
      data.revision < room.revision;
    if (data.revision !== room.revision && !staleTeamChoice)
      return fail('A játék már továbblépett.');
    switch (action) {
      case 'ink':
        if(room.phase!=='playing'||room.mode!=='draw'||data.version!==room.inkVersion)return fail('A rajz már megváltozott.');
        if(!Array.isArray(data.points)||data.points.length>1200||data.points.some(p=>!Array.isArray(p)||p.length!==3||p.some((v,i)=>!Number.isInteger(v)||v<0||v>[1000,600,1][i])))return fail('Érvénytelen rajz.',400);
        room.ink=data.points;room.inkVersion++;rooms.save(room);
        return reply({inkVersion:room.inkVersion});
      case 'pause':
        if(!room.world||room.phase!=='playing')return fail('Most nem szüneteltethető.');
        room.remaining=room.deadline-time;room.deadline=0;room.phase='paused';break;
      case 'resume':
        if(room.phase!=='paused')return fail('Nincs szünet.');
        room.deadline=time+room.remaining;room.phase='playing';break;
      case 'adjust':
        if(!room.world||!['roll','summary'].includes(room.phase)||!Number.isInteger(data.team)||data.team<0||data.team>=room.count||![-1,1].includes(data.delta))return fail('Most nem módosítható.');
        room.scores[data.team]=Math.max(0,Math.min(room.finish,room.scores[data.team]+data.delta));
        if(room.phase==='summary'&&(room.turn+1)%room.count===0&&room.scores.includes(room.finish))room.phase='finished';
        break;
      case 'team':
        if (
          !room.board ||
          room.phase !== 'lobby' ||
          !Number.isInteger(data.team) ||
          data.team < 0 ||
          data.team >= room.count
        )
          return fail('Most nem váltható csapat.');
        if (member.team === data.team) return reply(view(room, member, time));
        member.team = data.team;
        break;
      case 'roll':
        if (!room.board || room.phase !== 'roll')
          return fail('Már megtörtént a dobás.');
        room.die = roll();
        room.target = Math.min(
          room.finish||FINISH,
          room.scores[room.turn % room.count] + room.die,
        );
        room.mode = room.world?['draw','mime','talk'][room.target%3]:room.target%2?'mime':'talk';
        room.open = room.target % (room.world?5:3) === 0;
        room.phase = 'ready';
        break;
      case 'start':
        if (
          room.phase !== 'lobby' ||
          room.players.length < 4 ||
          (room.board
            ? room.scores.some(
                (_, i) => room.players.filter((p) => p.team === i).length < 2,
              )
            : room.players.length % 2)
        )
          return fail('Minden csapatba legalább két játékos kell.');
        prepareTurn(room);
        break;
      case 'begin':
        if (room.phase !== 'ready') return fail('A kör már elindult.');
        room.phase = 'playing';
        room.deadline = time + room.seconds * 1000;
        room.card = draw(room);
        break;
      case 'award':
      case 'hit':
      case 'pass':
      case 'end':
        if (room.phase !== 'playing') return fail('A kör véget ért.');
        if (room.board) {
          if (
            action === 'end' ||
            (action === 'hit' && room.open) ||
            (action === 'award' &&
              (!room.open ||
                !Number.isInteger(data.team) ||
                data.team < 0 ||
                data.team >= room.count))
          )
            return fail('Ez az elbírálás ebben a körben nem választható.');
          if (action !== 'pass') {
            room.winner =
              action === 'award' ? data.team : room.turn % room.count;
            room.scores[room.winner] = Math.min(
              room.finish||FINISH,
              room.scores[room.winner] + room.die,
            );
            room.hits++;room.stats.hits++;
          } else {room.passes++;room.stats.passes++;}
          endTurn(room);
          break;
        }
        if (action === 'award') return fail('Ez gyors játék.');
        if (action === 'end') {
          endTurn(room);
          break;
        }
        if (action === 'hit') {
          room.scores[room.turn % room.count]++;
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
        room.scores.fill(0);room.stats={hits:0,passes:0,timeouts:0};
        prepareTurn(room);
        break;
      default:
        return fail('Ismeretlen művelet.', 400);
    }
    room.revision++;
    rooms.save(room);
    return reply(view(room, member, time));
  };
}
