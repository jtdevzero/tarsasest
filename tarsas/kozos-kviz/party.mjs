// Társasjáték-szobák: Ki a legvalószínűbb, Hazugságvadász, Licit-kvíz, Rajzolj és találd ki.
// A kvízszoba tábláit használja séma nélkül: a szoba lépéseit a rooms.round, a válaszokat JSON-szövegként az answers.choice tárolja.
import {bankQuestion, bankRound} from './room-bank.mjs';
import {LIKELY, BID, DRAW} from './party-content.mjs';

export const PARTY_GAMES = Object.freeze({
  likely: 'Ki a legvalószínűbb?',
  bluff: 'Hazugságvadász',
  bid: 'Licit-kvíz',
  draw: 'Rajzolj és találd ki',
  race: 'Villámkör'
});
const DURATION = {vote: 30000, write: 60000, pick: 30000, number: 40000, draw: 70000, race: 15000};
const SHOW = {vote: 6000, write: 0, pick: 8000, number: 7000, draw: 5000, race: 4000};
const GRACE = 1000, MAX_STROKE_BYTES = 60000;
const BLUFF_SOURCES = ['Furcsa tények', 'Állatvilág', 'Földrajz', 'Általános műveltség', 'Gasztronómia'];

const shuffle = (list, random = Math.random) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clean = text => String(text ?? '').replace(/\s+/g, ' ').trim();
const key = text => clean(text).toLocaleLowerCase('hu').replace(/[.!?,;:„”"'’\-–]/g, '').replace(/\s+/g, ' ').trim();
function seeded(seed) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function partySpec(game, random = Math.random, count) {
  if (!Object.hasOwn(PARTY_GAMES, game)) throw Error('Ismeretlen társasjáték.');
  let steps;
  if (game === 'likely') steps = shuffle(LIKELY.map((_, i) => i), random).slice(0, count ?? 8).map(p => ({t: 'vote', p}));
  else if (game === 'bid') steps = shuffle(BID.map((_, i) => i), random).slice(0, count ?? 6).map(b => ({t: 'number', b}));
  else if (game === 'draw') steps = shuffle(DRAW.map((_, i) => i), random).slice(0, count ?? 8).map((w, d) => ({t: 'draw', w, d}));
  else if (game === 'race') {
    const pool = []; for (let i = 0; i < 4; i++) pool.push(...bankRound({kind: "quiz", count:20, timeLimit: 15}).refs);
    steps = shuffle([...new Set(pool)].filter(ref => !bankQuestion(ref)?.image), random).slice(0, count ?? 10).map(q => ({t: 'race', q}));
    if (steps.length < (count ?? 10)) throw Error('Ehhez a játékhoz most nincs elég kérdés.');
  } else {
    const pool = [];
    for (const category of BLUFF_SOURCES) { try { pool.push(...bankRound({kind: "quiz", count:20, category, timeLimit: 30}).refs); } catch { /* hiányzó kategória nem akadály */ } }
    const usable = [...new Set(pool)].filter(ref => { const q = bankQuestion(ref); return q && !q.image && clean(q.a[q.correct]).length <= 48 && clean(q.q).length <= 140; });
    if (usable.length < (count ?? 5)) throw Error('Ehhez a játékhoz most nincs elég kérdés.');
    steps = shuffle(usable, random).slice(0, count ?? 5).flatMap(q => [{t: 'write', q}, {t: 'pick', q}]);
  }
  return {version: 2, source: 'party', kind: 'party', scoring: 'party', party: game, title: PARTY_GAMES[game], refs: steps, durationMs: 0};
}

const parse = row => { try { const v = JSON.parse(row.choice); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
const drawerOf = (step, contestants) => contestants[step.d % contestants.length];

function pickOptions(roomCode, index, step, answers, contestants) {
  const truth = clean(bankQuestion(step.q).a[bankQuestion(step.q).correct]);
  const lies = new Map();
  for (const a of answers.filter(a => a.round === index - 1)) {
    const text = clean(parse(a).text); if (!text || !contestants.some(p => p.id === a.player_id)) continue;
    const k = key(text); if (k === key(truth)) continue;
    if (!lies.has(k)) lies.set(k, {text, authors: []}); lies.get(k).authors.push(a.player_id);
  }
  return shuffle([{text: truth, authors: [], truth: true}, ...lies.values()], seeded(roomCode + ':' + index));
}

function scoreStep(roomCode, index, step, answers, contestants, gain) {
  const mine = answers.filter(a => a.round === index && contestants.some(p => p.id === a.player_id));
  if (step.t === 'vote') {
    const counts = new Map(); for (const a of mine) { const v = parse(a).v; counts.set(v, (counts.get(v) || 0) + 1); }
    const top = Math.max(0, ...counts.values());
    for (const a of mine) if (top && counts.get(parse(a).v) === top) gain(a.player_id, 100);
  } else if (step.t === 'pick') {
    const options = pickOptions(roomCode, index, step, answers, contestants);
    for (const a of mine) { const option = options[parse(a).v]; if (!option) continue; if (option.truth) gain(a.player_id, 500); else for (const author of option.authors) gain(author, 250); }
  } else if (step.t === 'number') {
    const truth = BID[step.b][1], guesses = mine.map(a => ({id: a.player_id, ...parse(a)})).filter(g => Number.isFinite(g.v));
    const best = Math.min(Infinity, ...guesses.map(g => Math.abs(g.v - truth)));
    for (const g of guesses) { const w = [1, 2, 3].includes(g.w) ? g.w : 1; if (Math.abs(g.v - truth) === best) gain(g.id, 300 * w + (best === 0 ? 200 : 0)); else gain(g.id, -100 * (w - 1)); }
  } else if (step.t === 'race') {
    // Villámkör: csak a leggyorsabb helyes válasz ér pontot, a hibás tipp levonás.
    const correct = bankQuestion(step.q).correct, right = mine.filter(a => parse(a).v === correct).sort((a, b) => a.answered_at - b.answered_at || a.player_id.localeCompare(b.player_id));
    if (right[0]) gain(right[0].player_id, 300);
    for (const a of mine) if (parse(a).v !== correct) gain(a.player_id, -50);
  } else if (step.t === 'draw') {
    const drawer = drawerOf(step, contestants); let found = 0;
    for (const a of mine) { if (a.player_id === drawer.id) continue; const left = Math.max(0, 1 - (a.answered_at - a.round_started) / DURATION.draw); gain(a.player_id, 200 + Math.round(300 * left)); found++; }
    if (found) gain(drawer.id, 100 * found);
  }
}

export async function partyRoom({env, now, roomCode, room, spec, player, host, displayId, action, payload, method, json, fail}) {
  const steps = spec.refs, DB = env.DB;
  if (action && method !== 'POST') return fail('A művelethez POST szükséges.', 405);
  if (action && !['start', 'answer', 'reveal', 'next'].includes(action)) return fail('Ez a szobaművelet itt nem érhető el.', 400);
  const players = (await DB.prepare('SELECT id,name,avatar FROM players WHERE room_code=? ORDER BY joined_at,id').bind(roomCode).all()).results;
  const contestants = players.filter(p => p.id !== displayId);
  const load = async () => (await DB.prepare('SELECT player_id,round,choice,answered_at,round_started FROM answers WHERE room_code=?').bind(roomCode).all()).results;
  const current = () => steps[Math.min(room.round, steps.length - 1)];
  const expected = step => step.t === 'draw' ? contestants.filter(p => p.id !== drawerOf(step, contestants).id) : contestants;
  const guard = "code=? AND status=? AND round=? AND round_started=? AND question_order=?";
  const args = status => [roomCode, status, room.round, room.round_started, room.question_order];
  const advance = async () => {
    await DB.prepare(`UPDATE rooms SET round=round+1,status=?,round_started=? WHERE ${guard}`).bind(room.round + 1 >= steps.length ? 'finished' : 'question', now, ...args('reveal')).run();
    room = await DB.prepare('SELECT * FROM rooms WHERE code=?').bind(roomCode).first();
  };
  const reveal = async () => { await DB.prepare(`UPDATE rooms SET status='reveal' WHERE ${guard}`).bind(...args('question')).run(); room = await DB.prepare('SELECT * FROM rooms WHERE code=?').bind(roomCode).first(); };

  let miss = false;
  if (action === 'start') {
    if (!host) return fail('Csak a házigazda vezérelheti a játékot.', 403);
    if (room.status !== 'lobby') return fail('Ez a művelet most nem végezhető el.', 409);
    if (contestants.length < (['bid', 'race'].includes(spec.party) ? 2 : 3)) return fail(['bid', 'race'].includes(spec.party) ? 'Ehhez a játékhoz legalább két játékos kell.' : 'Ehhez a játékhoz legalább három játékos kell.', 409);
    await DB.prepare("UPDATE rooms SET status='question',round_started=? WHERE code=? AND status='lobby' AND question_order=?").bind(now, roomCode, room.question_order).run();
    room = await DB.prepare('SELECT * FROM rooms WHERE code=?').bind(roomCode).first();
  } else if (action === 'reveal' || action === 'next') {
    if (!host) return fail('Csak a házigazda vezérelheti a játékot.', 403);
    if (payload.round !== room.round) return fail('A kör közben megváltozott. Frissítsd a játékot!', 409);
    if (action === 'reveal' && room.status === 'question') await reveal();
    else if (action === 'next' && room.status === 'reveal') await advance();
    else if (!(action === 'reveal' && room.status === 'reveal')) return fail('Ez a művelet most nem végezhető el.', 409);
  } else if (action === 'answer') {
    if (displayId === player.id) return fail('A közös kijelző nem válaszoló játékos.', 403);
    const step = current(), duration = DURATION[step.t];
    if (room.status !== 'question' || payload.round !== room.round || now >= room.round_started + duration) return fail('Ez a kör már lezárult.', 409);
    const existing = await DB.prepare('SELECT choice FROM answers WHERE room_code=? AND player_id=? AND round=?').bind(roomCode, player.id, room.round).first();
    const save = value => DB.prepare(`INSERT OR IGNORE INTO answers(room_code,player_id,round,choice,answered_at,round_started) SELECT ?,?,?,?,?,? WHERE EXISTS (SELECT 1 FROM rooms WHERE ${guard})`)
      .bind(roomCode, player.id, room.round, JSON.stringify(value), now, room.round_started, ...args('question')).run();
    if (step.t === 'draw' && drawerOf(step, contestants).id === player.id) {
      // A rajzoló vonásai részletekben érkeznek, a szerver összefűzi őket.
      const add = Array.isArray(payload.strokes) ? payload.strokes : [];
      if (!add.every(s => Array.isArray(s) && s.length >= 2 && s.length <= 400 && s.length % 2 === 0 && s.every(n => Number.isInteger(n) && n >= 0 && n <= 1000))) return fail('Érvénytelen rajz.');
      const prior = existing ? parse(existing).s || [] : [], merged = payload.clear === true ? add : [...prior, ...add];
      const text = JSON.stringify({s: merged});
      if (text.length > MAX_STROKE_BYTES) return fail('A rajz megtelt. Töröld, vagy várd meg a kör végét!', 413);
      if (existing) await DB.prepare(`UPDATE answers SET choice=? WHERE room_code=? AND player_id=? AND round=? AND EXISTS (SELECT 1 FROM rooms WHERE ${guard})`).bind(text, roomCode, player.id, room.round, ...args('question')).run();
      else await save({s: merged});
    } else if (existing) {
      /* a megismételt válasz nem ír felül */
    } else if (step.t === 'race') {
      const v = payload.value; if (!Number.isInteger(v) || v < 0 || v > 3) return fail('Érvénytelen válasz.');
      await save({v});
    } else if (step.t === 'vote') {
      const v = payload.value; if (!Number.isInteger(v) || v < 0 || v >= contestants.length) return fail('Érvénytelen szavazat.');
      await save({v});
    } else if (step.t === 'write') {
      const text = clean(payload.value).slice(0, 60); if (text.length < 1) return fail('Írj be egy választ.');
      const q = bankQuestion(step.q); if (key(text) === key(q.a[q.correct])) return fail('Ez túl közel van az igazsághoz. Írj be valami mást!', 409);
      await save({text});
    } else if (step.t === 'pick') {
      const answers = await load(), options = pickOptions(roomCode, room.round, step, answers, contestants), v = payload.value;
      if (!Number.isInteger(v) || !options[v]) return fail('Érvénytelen válasz.');
      if (options[v].authors.includes(player.id)) return fail('A saját válaszodat nem választhatod.', 409);
      await save({v});
    } else if (step.t === 'number') {
      const v = Number(payload.value), w = Number(payload.wager);
      if (!Number.isFinite(v) || v < 0 || v > 1e9 || !Number.isInteger(v)) return fail('Egész számot adj meg.');
      if (![1, 2, 3].includes(w)) return fail('Válassz tétet.');
      await save({v, w});
    } else if (step.t === 'draw') {
      if (key(payload.value) !== key(DRAW[step.w])) miss = true; else await save({ok: true});
    }
  }

  // A kör magától halad: mindenki válaszolt vagy lejárt az idő → felfedés, majd rövid szünet után a következő lépés.
  let answers = await load(), autoNextAt = 0;
  if (room.status === 'question' || room.status === 'reveal') {
    const step = current(), need = expected(step), given = answers.filter(a => a.round === room.round && a.round_started === room.round_started && need.some(p => p.id === a.player_id));
    const all = need.length > 0 && (given.length >= need.length || step.t === 'race' && given.some(a => parse(a).v === bankQuestion(step.q).correct)), timeout = room.round_started + DURATION[step.t] + GRACE;
    if (room.status === 'question' && (all || now >= timeout)) await reveal();
    const revealAt = all ? Math.max(...given.map(a => a.answered_at)) : now >= timeout ? timeout : 0;
    if (room.status === 'reveal' && revealAt) { if (now >= revealAt + SHOW[step.t]) { await advance(); answers = await load(); } else autoNextAt = revealAt + SHOW[step.t]; }
  }

  const revealed = room.status === 'reveal' || room.status === 'finished';
  const score = Object.fromEntries(contestants.map(p => [p.id, 0])), gain = (id, n) => { if (id in score) score[id] += n; };
  for (let i = 0; i < steps.length && i <= room.round; i++) { if (i === room.round && !revealed) break; scoreStep(roomCode, i, steps[i], answers, contestants, gain); }
  const leaderboard = contestants.map(p => ({name: p.name, avatar: p.avatar, score: Math.max(0, score[p.id]), id: p.id})).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'hu'));
  const index = Math.min(room.round, steps.length - 1), step = steps[index], duration = room.status === 'lobby' || room.status === 'finished' ? 0 : DURATION[step.t];
  const mineRow = answers.find(a => a.round === room.round && a.player_id === player.id), mine = mineRow ? parse(mineRow) : null;
  const rounds = steps.filter(s => s.t !== 'pick').length, roundNo = steps.slice(0, index + 1).filter(s => s.t !== 'pick').length;
  const name = id => players.find(p => p.id === id)?.name || '';
  const view = {game: spec.party, title: spec.title, type: step.t, roundNo, rounds};
  if (room.status === 'question' || room.status === 'reveal') {
    const here = answers.filter(a => a.round === room.round);
    if (step.t === 'vote') { view.prompt = LIKELY[step.p]; view.options = contestants.map(p => ({name: p.name, avatar: p.avatar})); if (mine) view.mine = mine.v;
      if (revealed) view.result = contestants.map((p, i) => ({name: p.name, avatar: p.avatar, count: here.filter(a => parse(a).v === i).length})).sort((a, b) => b.count - a.count); }
    else if (step.t === 'write' || step.t === 'pick') { const q = bankQuestion(step.q); view.prompt = q.q; view.category = q.category;
      if (step.t === 'write') { if (mine) view.mine = mine.text; }
      else { const options = pickOptions(roomCode, room.round, step, answers, contestants); view.options = options.map(o => ({text: o.text, own: o.authors.includes(player.id)})); if (mine) view.mine = mine.v;
        if (revealed) view.result = options.map((o, i) => ({text: o.text, truth: !!o.truth, authors: o.authors.map(name), pickedBy: here.filter(a => parse(a).v === i).map(a => name(a.player_id))})); } }
    else if (step.t === 'number') { const [prompt, truth, unit] = BID[step.b]; view.prompt = prompt; view.unit = unit; if (mine) view.mine = {v: mine.v, w: mine.w};
      if (revealed) { view.truth = truth; view.result = here.filter(a => contestants.some(p => p.id === a.player_id)).map(a => ({name: name(a.player_id), ...parse(a)})).map(g => ({name: g.name, value: g.v, wager: g.w, off: Math.abs(g.v - truth)})).sort((a, b) => a.off - b.off); } }
    else if (step.t === 'race') { const q = bankQuestion(step.q); view.prompt = q.q; view.category = q.category; view.options = q.a; if (mine) view.mine = mine.v;
      if (revealed) { const right = here.filter(a => parse(a).v === q.correct && contestants.some(p => p.id === a.player_id)).sort((a, b) => a.answered_at - b.answered_at || a.player_id.localeCompare(b.player_id)); view.correct = q.correct; view.winner = right[0] ? name(right[0].player_id) : ''; view.wrong = here.filter(a => parse(a).v !== q.correct).map(a => name(a.player_id)); } }
    else if (step.t === 'draw') { const drawer = drawerOf(step, contestants), row = here.find(a => a.player_id === drawer.id);
      view.drawer = drawer.name; view.drawing = player.id === drawer.id; view.strokes = row ? parse(row).s || [] : []; view.length = DRAW[step.w].length;
      if (view.drawing || revealed) view.word = DRAW[step.w];
      if (mine?.ok) view.mine = true;
      view.found = here.filter(a => a.player_id !== drawer.id).map(a => name(a.player_id)); }
  }
  const need = room.status === 'question' || room.status === 'reveal' ? expected(step) : contestants;
  return json({code: roomCode, mode: room.mode, status: room.status, round: room.round, total: steps.length, durationMs: duration, maxPoints: 500, scoring: 'party',
    deadline: duration ? room.round_started + duration : 0, serverTime: now, host, you: player.id, role: displayId === player.id ? 'display' : 'player',
    features: {displayHost: true, closeRoom: true, party: true}, revision: room.round * 4 + ({lobby: 0, question: 1, reveal: 2, finished: 3}[room.status] || 0), vote: false, adult: false, pack: spec.title,
    players: leaderboard.map(({name, avatar, score, id}) => ({name, avatar, score, ...(spec.hub?{id}:{}), isYou: id === player.id})),
    answered: !!mineRow && !(step.t === 'draw' && view.drawing), countAnswered: answers.filter(a => a.round === room.round && need.some(p => p.id === a.player_id)).length, expected: need.length,
    ...(room.status === 'reveal' && autoNextAt ? {autoNextAt} : {}), ...(miss ? {miss: true} : {}), party: view});
}
