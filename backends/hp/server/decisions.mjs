/** Shared final ballot for one movie night. All schema is migration-owned. */
export class DecisionError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const mutualCount = '(SELECT COUNT(DISTINCT member_hash) FROM votes WHERE room_code = ? AND movie_id = ? AND choice = \'yes\') = 2';
const currentRoomRound = 'EXISTS (SELECT 1 FROM rooms WHERE code = ? AND round_version = ?)';

function expectedRound(context) {
  return Number(context.room.round_version ?? 1);
}

async function assertCurrentRound(context) {
  const current = await context.db.prepare('SELECT round_version FROM rooms WHERE code = ?').bind(context.room.code).first();
  if (!current || Number(current.round_version) !== expectedRound(context)) {
    throw new DecisionError(409, 'A moziest időközben új körre váltott. Frissítsd a válogatást.');
  }
}

async function checkedState(context, state) {
  await assertCurrentRound(context);
  return state;
}

function authorize({ room, members, memberHash }) {
  if (!room?.code || !Array.isArray(members) || !members.some(member => member.token_hash === memberHash)) {
    throw new DecisionError(403, 'Ehhez a moziesthez előbb csatlakoznod kell.');
  }
  if (members.length > 2) throw new DecisionError(409, 'A döntőkör két résztvevővel használható.');
}

async function currentMatches({ db, room, matches = [] }) {
  // Re-read votes rather than trusting a room snapshot taken before a concurrent
  // vote. The room's deck supplies the original, server-owned movie summaries.
  const result = await db.prepare("SELECT movie_id FROM votes WHERE room_code = ? AND choice = 'yes' GROUP BY movie_id HAVING COUNT(DISTINCT member_hash) = 2").bind(room.code).all();
  const ids = new Set((result.results || []).map(row => Number(row.movie_id)));
  let deck;
  try { deck = JSON.parse(room.deck_json); } catch { deck = matches; }
  if (!Array.isArray(deck)) deck = matches;
  return deck.filter(movie => ids.has(Number(movie.id)));
}

function parseCandidates(round) {
  let candidates;
  try { candidates = JSON.parse(round.candidates_json); } catch { candidates = null; }
  if (!Array.isArray(candidates) || candidates.length !== 3 || new Set(candidates.map(movie => movie.id)).size !== 3) {
    throw new DecisionError(500, 'A döntőkör adatai most nem olvashatók.');
  }
  return candidates;
}

async function readRound(db, code) {
  return db.prepare('SELECT * FROM decision_rounds WHERE room_code = ?').bind(code).first();
}

async function ensureRound(context, matches) {
  const { db, room, members } = context;
  let round = await readRound(db, room.code);
  const ids = new Set(matches.map(movie => Number(movie.id)));
  if (round) {
    const candidates = parseCandidates(round);
    // A final choice remains stable while that movie is still a mutual yes.
    // Before the final choice, every finalist must remain a mutual yes.
    const valid = round.winner_movie_id != null
      ? ids.has(Number(round.winner_movie_id))
      : candidates.every(movie => ids.has(Number(movie.id)));
    if (!valid) {
      await db.prepare(`DELETE FROM decision_rounds WHERE room_code = ? AND version = ? AND ${currentRoomRound}`).bind(room.code, round.version, room.code, expectedRound(context)).run();
      await assertCurrentRound(context);
      round = await readRound(db, room.code);
    }
  }
  if (!round && members.length === 2 && matches.length >= 3) {
    const candidates = matches.slice(0, 3);
    const version = crypto.randomUUID();
    await db.prepare(`INSERT INTO decision_rounds (room_code, version, candidates_json, created_at)
      SELECT ?, ?, ?, ? WHERE ${mutualCount} AND ${mutualCount} AND ${mutualCount} AND ${currentRoomRound}
      ON CONFLICT(room_code) DO NOTHING`).bind(
      room.code, version, JSON.stringify(candidates), Date.now(),
      room.code, candidates[0].id, room.code, candidates[1].id, room.code, candidates[2].id,
      room.code, expectedRound(context),
    ).run();
    await assertCurrentRound(context);
    round = await readRound(db, room.code);
  }
  return round;
}

function emptyState(context, matches) {
  return {
    status: 'collecting', candidates: [], myPick: null, submittedCount: 0,
    memberCount: context.members.length, matchCount: matches.length,
    winner: null, resolution: null, tiedCandidates: [], version: null,
  };
}

async function ballotsFor(context, round) {
  const result = await context.db.prepare('SELECT member_hash, movie_id FROM decision_ballots WHERE room_code = ? AND round_version = ?').bind(context.room.code, round.version).all();
  const members = new Set(context.members.map(member => member.token_hash));
  const candidates = new Set(parseCandidates(round).map(movie => Number(movie.id)));
  return (result.results || []).filter(ballot => members.has(ballot.member_hash) && candidates.has(Number(ballot.movie_id)));
}

/** Return only this member's pick; the other pick is hidden until both submit. */
export async function getDecisionState(context) {
  authorize(context);
  await assertCurrentRound(context);
  const { db, room, memberHash } = context;
  const matches = await currentMatches(context);
  if (context.members.length !== 2) return checkedState(context, emptyState(context, matches));
  let round = await ensureRound(context, matches);
  if (!round) return checkedState(context, emptyState(context, matches));
  let candidates = parseCandidates(round);
  let ballots = await ballotsFor(context, round);
  if (round.winner_movie_id == null && ballots.length === 2 && ballots[0].movie_id === ballots[1].movie_id) {
    const chosen = Number(ballots[0].movie_id);
    await db.prepare(`UPDATE decision_rounds SET winner_movie_id = ?, resolution = 'agreement'
      WHERE room_code = ? AND version = ? AND winner_movie_id IS NULL
      AND (SELECT COUNT(*) FROM decision_ballots WHERE room_code = ? AND round_version = ? AND movie_id = ?) = 2
      AND ${mutualCount} AND ${currentRoomRound}`).bind(chosen, room.code, round.version, room.code, round.version, chosen, room.code, chosen, room.code, expectedRound(context)).run();
    await assertCurrentRound(context);
    round = await readRound(db, room.code);
    if (!round) return checkedState(context, emptyState(context, await currentMatches(context)));
    candidates = parseCandidates(round);
    ballots = await ballotsFor(context, round);
  }
  const own = ballots.find(ballot => ballot.member_hash === memberHash);
  const winner = round.winner_movie_id == null ? null : candidates.find(movie => Number(movie.id) === Number(round.winner_movie_id)) || null;
  const different = ballots.length === 2 && ballots[0].movie_id !== ballots[1].movie_id;
  return checkedState(context, {
    status: winner ? 'decided' : different ? 'tie' : own ? 'waiting' : 'voting',
    candidates, myPick: own ? Number(own.movie_id) : null,
    submittedCount: ballots.length, memberCount: context.members.length,
    matchCount: matches.length, winner, resolution: winner ? round.resolution : null,
    tiedCandidates: !winner && different ? candidates.filter(movie => ballots.some(ballot => Number(ballot.movie_id) === Number(movie.id))) : [],
    version: round.version,
  });
}

/** Cast a finalist ballot, or explicitly resolve a split ballot with one draw. */
export async function submitDecision(context) {
  authorize(context);
  const { db, room, memberHash } = context;
  const state = await getDecisionState(context);
  if (state.status === 'collecting') throw new DecisionError(409, 'A döntőkörhöz három közös találat és két résztvevő kell.');
  const movieId = Number(context.movieId);
  if (state.status === 'decided') {
    if (context.draw || movieId === state.myPick) return checkedState(context, state);
    throw new DecisionError(409, 'A ma esti választás már megszületett.');
  }
  if (context.draw) {
    if (state.status !== 'tie' || state.tiedCandidates.length !== 2) throw new DecisionError(409, 'Sorsolni két eltérő végső szavazat után lehet.');
    const round = await readRound(db, room.code);
    if (!round || round.version !== state.version) throw new DecisionError(409, 'A döntőkör időközben megváltozott. Frissítsd a választást.');
    const ballots = await ballotsFor(context, round);
    if (ballots.length !== 2 || ballots[0].movie_id === ballots[1].movie_id) return getDecisionState(context);
    const random = crypto.getRandomValues(new Uint8Array(1))[0] % 2;
    const winnerId = Number(ballots[random].movie_id);
    // Compare both ballots and the round version inside the winner UPDATE.
    // Concurrent draws therefore return the same durable, first written winner.
    await db.prepare(`UPDATE decision_rounds SET winner_movie_id = ?, resolution = 'draw'
      WHERE room_code = ? AND version = ? AND winner_movie_id IS NULL
      AND EXISTS (SELECT 1 FROM decision_ballots WHERE room_code = ? AND round_version = ? AND member_hash = ? AND movie_id = ?)
      AND EXISTS (SELECT 1 FROM decision_ballots WHERE room_code = ? AND round_version = ? AND member_hash = ? AND movie_id = ?)
      AND ${mutualCount} AND ${currentRoomRound}`).bind(
      winnerId, room.code, state.version,
      room.code, state.version, ballots[0].member_hash, ballots[0].movie_id,
      room.code, state.version, ballots[1].member_hash, ballots[1].movie_id,
      room.code, winnerId,
      room.code, expectedRound(context),
    ).run();
    return getDecisionState(context);
  }
  if (!Number.isInteger(movieId) || !state.candidates.some(movie => Number(movie.id) === movieId)) {
    throw new DecisionError(400, 'A döntőkör három jelöltje közül válassz.');
  }
  await db.prepare(`INSERT INTO decision_ballots (room_code, member_hash, round_version, movie_id, updated_at)
    SELECT ?, ?, ?, ?, ? FROM decision_rounds WHERE room_code = ? AND version = ? AND winner_movie_id IS NULL AND ${currentRoomRound}
    ON CONFLICT(room_code, member_hash) DO UPDATE SET round_version = excluded.round_version, movie_id = excluded.movie_id, updated_at = excluded.updated_at`).bind(
    room.code, memberHash, state.version, movieId, Date.now(), room.code, state.version,
    room.code, expectedRound(context),
  ).run();
  return getDecisionState(context);
}
