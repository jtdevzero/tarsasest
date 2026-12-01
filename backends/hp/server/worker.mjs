import { getDecisionState, submitDecision, DecisionError } from './decisions.mjs';
import { AccessError, accessConfiguration, authenticated, verifyPassword, issueAccessToken } from './access.mjs';
import { handleHPAPI } from './hp.mjs';

const TMDB_ORIGIN = 'https://api.themoviedb.org/3';
const ROOM_LIFETIME = 24 * 60 * 60 * 1000;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const cache = new Map();
const limits = new Map();

class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
  },
});

function assertMethod(request, method) {
  if (request.method !== method) throw new ApiError(405, 'Ez a művelet ezen az útvonalon nem érhető el.');
}

function checkRequest(request) {
  if (request.method === 'POST') {
    if (!(request.headers.get('Content-Type') || '').toLowerCase().startsWith('application/json')) {
      throw new ApiError(415, 'JSON formátumú kérés szükséges.');
    }
  }
  const ip = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Real-IP') || 'local';
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '');
  const hp = path === '/api/hp' || path.startsWith('/api/hp/');
  const costly = request.method === 'POST' && ['/api/rooms', '/api/rooms/join', '/api/hp/rooms', '/api/hp/rooms/join'].includes(path);
  const unlock = request.method === 'POST' && path === '/api/access/unlock';
  const key = `${ip}:${unlock ? 'unlock' : costly ? 'room' : hp ? 'hp' : 'api'}`;
  const now = Date.now();
  let entry = limits.get(key);
  if (!entry || entry.until <= now) { entry = { count: 0, until: now + 60000 }; limits.set(key, entry); }
  entry.count++;
  if (limits.size > 4000) for (const [k, v] of limits) if (v.until <= now) limits.delete(k);
  if (entry.count > (unlock ? 8 : costly ? 12 : hp ? 800 : 240)) throw new ApiError(429, 'Egy kicsit túl gyors a tempó. Próbáld újra egy perc múlva.');
}

async function readBody(request) {
  const maxBytes = 16384;
  if (Number(request.headers.get('Content-Length') || 0) > maxBytes) {
    request.body?.cancel().catch(() => {});
    throw new ApiError(413, 'Túl nagy kérés.');
  }
  const chunks = [];
  let size = 0;
  if (request.body) {
    const reader = request.body.getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBytes) {
          reader.cancel().catch(() => {});
          throw new ApiError(413, 'Túl nagy kérés.');
        }
        chunks.push(value);
      }
    } finally { reader.releaseLock(); }
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  const text = new TextDecoder().decode(bytes);
  try {
    const body = JSON.parse(text);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
    return body;
  } catch { throw new ApiError(400, 'A kérés formátuma hibás.'); }
}

function ids(value, label) {
  const list = value == null || value === '' ? [] : Array.isArray(value) ? value : String(value).split(',');
  if (list.length > 20) throw new ApiError(400, `Legfeljebb 20 ${label} választható.`);
  if (list.some(x => !['string', 'number'].includes(typeof x) || !/^\d{1,9}$/.test(String(x)) || Number(x) < 1)) throw new ApiError(400, `Hibás ${label}.`);
  return [...new Set(list.map(Number))];
}

function numeric(value, fallback, min, max, label) {
  if (value == null || value === '') return fallback;
  const n = Number(value);
  if (!Number.isFinite(n) || n < min || n > max) throw new ApiError(400, `Hibás ${label}.`);
  return n;
}

export function normalizeFilters(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new ApiError(400, 'Hibás szűrők.');
  const type = normalizeMediaType(input.mediaType);
  const runtime = numeric(input.runtime, null, 30, 360, 'játékidő');
  if (type === 'tv' && runtime != null) throw new ApiError(400, 'Sorozatoknál az epizódhossz szerinti szűrés nem érhető el.');
  const genres = ids(input.genres, 'műfaj');
  const excludedGenres = ids(input.excludedGenres, 'kizárt műfaj');
  if (genres.some(id => excludedGenres.includes(id))) throw new ApiError(400, 'Ugyanaz a műfaj nem lehet kiválasztott és kizárt is.');
  const yearFrom = optionalYear(input.yearFrom);
  const yearTo = optionalYear(input.yearTo);
  if (yearFrom != null && yearTo != null && yearFrom > yearTo) throw new ApiError(400, 'A kezdő év nem lehet későbbi a záró évnél.');
  return {
    mediaType: type,
    providers: ids(input.providers, 'szolgáltató'),
    genres, excludedGenres, yearFrom, yearTo,
    runtime,
    rating: numeric(input.rating, 0, 0, 10, 'értékelés'),
  };
}

function optionalYear(value) {
  if (value == null || value === '') return null;
  const year = Number(value);
  if (!['string', 'number'].includes(typeof value) || !/^\d{4}$/.test(String(value)) || !Number.isInteger(year) || year < 1870 || year > new Date().getUTCFullYear() + 5) {
    throw new ApiError(400, `Az év 1870 és ${new Date().getUTCFullYear() + 5} közötti egész szám legyen.`);
  }
  return year;
}

function normalizeMediaType(value) {
  const type = value == null || value === '' ? 'movie' : value;
  if (type !== 'movie' && type !== 'tv') throw new ApiError(400, 'Filmet vagy sorozatot válassz.');
  return type;
}

function validateName(value) {
  const name = typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, '').trim() : '';
  if (!name || name.length > 30) throw new ApiError(400, 'Adj meg egy 1–30 karakteres nevet.');
  return name;
}

function validateCode(value) {
  const code = typeof value === 'string' ? value.trim().toUpperCase() : '';
  if (!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/.test(code)) throw new ApiError(400, 'Nyolc karakteres szobakódot adj meg.');
  return code;
}

function requireDB(env) {
  if (!env.DB) throw new ApiError(503, 'A közös szobák adatbázisa még nincs beállítva.');
  return env.DB;
}

function randomCode() {
  return [...crypto.getRandomValues(new Uint8Array(8))].map(x => CODE_ALPHABET[x % CODE_ALPHABET.length]).join('');
}

function randomToken() {
  return [...crypto.getRandomValues(new Uint8Array(32))].map(x => x.toString(16).padStart(2, '0')).join('');
}

async function tokenHash(token) {
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) throw new ApiError(401, 'A szobához érvényes csatlakozás szükséges.');
  return hashText(token);
}

async function hashText(value) {
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))].map(x => x.toString(16).padStart(2, '0')).join('');
}

async function requestProfile(request, required = false) {
  const account = request.headers.get('oai-authenticated-user-id');
  if (account) return { key: `account:${await hashText(account)}`, storage: 'account' };
  const capability = request.headers.get('X-Maeste-Profile');
  if (capability) {
    if (!/^[a-f0-9]{64}$/.test(capability)) throw new ApiError(400, 'A mentett profil azonosítója hibás.');
    return { key: `device:${await hashText(capability)}`, storage: 'device' };
  }
  if (required) throw new ApiError(401, 'A látott filmek mentéséhez profilazonosító szükséges.');
  return null;
}

async function seenRows(env, profile, mediaType) {
  if (!profile) return [];
  const statement = mediaType
    ? requireDB(env).prepare('SELECT movie_id, media_type, movie_json FROM watched_movies WHERE profile_key = ? AND media_type = ? ORDER BY updated_at DESC, movie_id').bind(profile.key, mediaType)
    : requireDB(env).prepare('SELECT movie_id, media_type, movie_json FROM watched_movies WHERE profile_key = ? ORDER BY updated_at DESC, movie_id').bind(profile.key);
  const result = await statement.all();
  return result.results || [];
}

async function libraryState(env, profile) {
  return { seen: (await seenRows(env, profile)).map(row => ({ ...JSON.parse(row.movie_json), media_type: row.media_type || 'movie' })), storage: profile.storage };
}

function storeSeenStatement(db, profile, movie) {
  return db.prepare('INSERT INTO watched_movies (profile_key, media_type, movie_id, movie_json, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(profile_key, media_type, movie_id) DO UPDATE SET movie_json = excluded.movie_json, updated_at = excluded.updated_at').bind(profile.key, movie.media_type, movie.id, JSON.stringify(movie), Date.now());
}

async function validatedSummary(env, id, type) {
  const movie = await tmdb(env, `/${type}/${id}`);
  if (movie.adult) throw new ApiError(422, 'Ez a cím nem menthető a látottak közé.');
  return movieSummary(movie, type);
}

function validateMovieId(value) {
  if (!['string', 'number'].includes(typeof value) || !/^\d{1,9}$/.test(String(value)) || Number(value) < 1) throw new ApiError(400, 'Hibás filmazonosító.');
  return Number(value);
}

function recommendationOptions(input = {}) {
  const seeds = ids(input.seeds, 'kedvelt film');
  if (seeds.length > 5) throw new ApiError(400, 'Legfeljebb öt kedvelt film alapján kérhetsz ajánlást.');
  const dismissed = ids(input.dismissed, 'elutasított cím');
  if (dismissed.length > 5) throw new ApiError(400, 'Legfeljebb öt elutasított cím alapján kérhetsz ajánlást.');
  return { seeds, dismissed: dismissed.filter(id => !seeds.includes(id)), personalized: input.personalized === true || input.personalized === '1' };
}

async function tmdb(env, path, params = {}, ttl = 5 * 60 * 1000) {
  const token = env.TMDB_TOKEN || env.TMDB_READ_ACCESS_TOKEN;
  const key = env.TMDB_API_KEY;
  if (!token && !key) throw new ApiError(503, 'A filmadat-kapcsolat még nincs beállítva.');
  const query = new URLSearchParams({ language: 'hu-HU', ...params });
  if (!token) query.set('api_key', key);
  const cacheKey = `${path}?${query}`;
  const stored = cache.get(cacheKey);
  if (stored && stored.until > Date.now()) return stored.data;
  let response;
  try {
    response = await fetch(`${TMDB_ORIGIN}${path}?${query}`, {
      headers: token ? { Authorization: `Bearer ${token}`, Accept: 'application/json' } : { Accept: 'application/json' },
      signal: AbortSignal.timeout(12000),
    });
  } catch { throw new ApiError(502, 'A filmadatok most nem érhetők el. Próbáld újra hamarosan.'); }
  if (!response.ok) {
    if (response.status === 404) throw new ApiError(404, 'Ez a film nem található.');
    if (response.status === 401 || response.status === 403) throw new ApiError(503, 'A filmadat-kapcsolat hitelesítése sikertelen.');
    if (response.status === 429) throw new ApiError(503, 'A filmes szolgáltatás most túlterhelt. Próbáld újra egy perc múlva.');
    throw new ApiError(502, 'A filmadatok lekérése most nem sikerült.');
  }
  const data = await response.json();
  if (cache.size > 300) cache.delete(cache.keys().next().value);
  cache.set(cacheKey, { data, until: Date.now() + ttl });
  return data;
}

function movieSummary(movie, type = movie.media_type || 'movie') {
  return {
    id: movie.id, media_type: type, title: type === 'tv' ? movie.name || movie.title : movie.title,
    original_title: type === 'tv' ? movie.original_name || movie.original_title : movie.original_title,
    overview: movie.overview, poster_path: movie.poster_path, backdrop_path: movie.backdrop_path,
    release_date: type === 'tv' ? movie.first_air_date || movie.release_date : movie.release_date,
    vote_average: movie.vote_average, vote_count: movie.vote_count,
    genre_ids: movie.genre_ids || (movie.genres || []).map(genre => genre.id), original_language: movie.original_language,
  };
}

export function discoveryParams(filters, page = 1) {
  const params = {
    include_adult: 'false', include_video: 'false', sort_by: 'popularity.desc',
    'vote_count.gte': '50', page: String(page), watch_region: 'HU', region: 'HU',
  };
  if (filters.providers.length) {
    params.with_watch_providers = filters.providers.join('|');
    params.with_watch_monetization_types = 'flatrate';
  }
  if (filters.genres.length) params.with_genres = filters.genres.join('|');
  if (filters.excludedGenres?.length) params.without_genres = filters.excludedGenres.join(',');
  const dateField = filters.mediaType === 'tv' ? 'first_air_date' : 'primary_release_date';
  if (filters.yearFrom != null) params[`${dateField}.gte`] = `${filters.yearFrom}-01-01`;
  if (filters.yearTo != null) params[`${dateField}.lte`] = `${filters.yearTo}-12-31`;
  if (filters.runtime != null) params['with_runtime.lte'] = String(filters.runtime);
  if (filters.rating > 0) params['vote_average.gte'] = String(filters.rating);
  return params;
}

async function preferenceModel(env, options, type = 'movie', excludedGenres = []) {
  const weights = new Map();
  let seedCount = 0;
  let dismissedCount = 0;
  const signals = [...options.seeds.map(id => ({ id, weight: 2 })), ...(options.dismissed || []).map(id => ({ id, weight: -0.65 }))];
  if (options.personalized && signals.length) {
    const movies = await Promise.all(signals.map(async signal => {
      try { return { movie: await tmdb(env, `/${type}/${signal.id}`), weight: signal.weight }; }
      catch (error) { if (error instanceof ApiError && error.status === 404) return null; throw error; }
    }));
    for (const signal of movies) {
      if (!signal || signal.movie.adult) continue;
      if (signal.weight > 0) seedCount++; else dismissedCount++;
      for (const id of new Set(movieSummary(signal.movie, type).genre_ids)) weights.set(id, (weights.get(id) || 0) + signal.weight);
    }
  }
  const forbidden = new Set(excludedGenres);
  const genreIds = [...weights].filter(([id, weight]) => weight > 0 && !forbidden.has(id)).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 4).map(([id]) => id);
  return { weights, recommendation: { personalized: weights.size > 0, seedCount, dismissedCount, genreIds, mediaType: type } };
}

function meetsHardContentFilters(movie, filters, type) {
  const genres = movie.genre_ids || (movie.genres || []).map(genre => genre.id);
  if ((filters.excludedGenres || []).length && !Array.isArray(genres)) return false;
  if ((filters.excludedGenres || []).some(id => genres.includes(id))) return false;
  if (filters.yearFrom == null && filters.yearTo == null) return true;
  const date = type === 'tv' ? movie.first_air_date : movie.release_date;
  const match = typeof date === 'string' ? date.match(/^(\d{4})-(\d{2})-(\d{2})$/) : null;
  if (!match) return false;
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > new Date(Date.UTC(year, month, 0)).getUTCDate()) return false;
  return (filters.yearFrom == null || year >= filters.yearFrom) && (filters.yearTo == null || year <= filters.yearTo);
}

function rankMovies(movies, weights) {
  const score = movie => (movie.genre_ids || []).reduce((sum, id) => sum + (weights.get(id) || 0), 0);
  return weights.size ? [...movies].sort((a, b) => score(b) - score(a)) : movies;
}

async function discover(env, filters, page = 1, context = {}) {
  const options = context.options || { seeds: [], dismissed: [], personalized: false };
  const type = filters.mediaType || 'movie';
  const model = context.model || await preferenceModel(env, options, type, filters.excludedGenres);
  const watched = context.seen || new Set((await seenRows(env, context.profile, type)).map(row => row.movie_id));
  const excluded = new Set([...watched, ...options.seeds, ...(options.dismissed || [])]);
  const inferred = context.allowInferredGenres !== false && !filters.genres.length && model.recommendation.genreIds.length > 0;
  const effective = inferred ? { ...filters, genres: model.recommendation.genreIds } : filters;
  async function scan(activeFilters) {
    let cursor = page;
    let last;
    let hadExcluded = false;
    for (let attempt = 0; attempt < 4; attempt++) {
      const data = await tmdb(env, `/discover/${type}`, discoveryParams(activeFilters, cursor));
      const raw = data.results || [];
      const results = raw.filter(movie => !movie.adult && !excluded.has(movie.id) && meetsHardContentFilters(movie, filters, type)).map(movie => movieSummary(movie, type));
      hadExcluded ||= raw.some(movie => excluded.has(movie.id));
      const actualPage = Number(data.page) || cursor;
      const totalPages = Math.min(Number(data.total_pages) || 0, 500);
      last = { results: rankMovies(results, model.weights), page: actualPage, total_pages: totalPages,
        hasMore: actualPage < totalPages, nextPage: actualPage < totalPages ? actualPage + 1 : null,
        emptyReason: results.length ? null : hadExcluded ? 'seen' : 'no_results' };
      if (results.length || !last.hasMore) break;
      cursor = actualPage + 1;
    }
    return last;
  }
  let found = await scan(effective);
  let fallback = false;
  if (!found.results.length && inferred) { found = await scan(filters); fallback = true; }
  return { ...found, recommendation: { ...model.recommendation, fallback } };
}

async function buildRoomDeck(env, filters, startPage, context) {
  const first = await discover(env, filters, startPage, context);
  let deck = first.results;
  let nextPage = first.nextPage;
  for (let attempt = 0; attempt < 3 && nextPage && deck.length < 40; attempt++) {
    const next = await discover(env, filters, nextPage, context);
    deck = [...new Map([...deck, ...next.results].map(movie => [movie.id, movie])).values()];
    nextPage = next.nextPage;
  }
  return { deck: rankMovies(deck, context.model?.weights || new Map()).slice(0, 40), nextPage: nextPage || 0, recommendation: first.recommendation };
}

function currentRound(room) { return Number(room.round_version ?? 1); }

function assertRoundVersion(body, room, required = false) {
  if (body.roundVersion === undefined && !required) return currentRound(room);
  if (!Number.isInteger(body.roundVersion) || body.roundVersion < 1) throw new ApiError(400, 'Érvényes körverzió szükséges.');
  if (body.roundVersion !== currentRound(room)) throw new ApiError(409, 'A moziest közben új körre váltott. Frissítsd a válogatást.');
  return body.roundVersion;
}

async function authorizedRoom(env, code, token) {
  const db = requireDB(env);
  const room = await db.prepare('SELECT * FROM rooms WHERE code = ?').bind(code).first();
  if (!room || room.expires_at <= Date.now()) throw new ApiError(404, 'Ez a moziest nem található vagy lejárt. Indítsatok újat.');
  const hash = await tokenHash(token);
  const member = await db.prepare('SELECT token_hash, name FROM members WHERE room_code = ? AND token_hash = ?').bind(code, hash).first();
  if (!member) throw new ApiError(403, 'Ehhez a moziesthez előbb csatlakoznod kell.');
  return { db, room, hash };
}

async function roomContext(env, code, token, known) {
  const { db, room, hash } = known || await authorizedRoom(env, code, token);
  const [membersResult, votesResult] = await Promise.all([
    db.prepare('SELECT token_hash, name, created_at FROM members WHERE room_code = ? ORDER BY created_at, token_hash').bind(code).all(),
    db.prepare('SELECT member_hash, movie_id, choice FROM votes WHERE room_code = ?').bind(code).all(),
  ]);
  const members = membersResult.results || [];
  const votes = votesResult.results || [];
  const { recommendation: storedRecommendation, ...storedFilters } = JSON.parse(room.filters_json);
  const filters = normalizeFilters(storedFilters);
  const recommendation = { personalized: false, seedCount: 0, dismissedCount: 0, genreIds: [], ...storedRecommendation, mediaType: filters.mediaType };
  const deck = JSON.parse(room.deck_json).map(movie => movieSummary(movie, filters.mediaType));
  const myVotes = Object.fromEntries(votes.filter(v => v.member_hash === hash).map(v => [v.movie_id, v.choice]));
  const matches = members.length === 2 ? deck.filter(movie => members.every(member => votes.some(v => v.movie_id === movie.id && v.member_hash === member.token_hash && v.choice === 'yes'))) : [];
  const memberStates = members.map(member => ({ name: member.name, voted: votes.filter(vote => vote.member_hash === member.token_hash && deck.some(movie => movie.id === vote.movie_id)).length }));
  return { db, room, matches, members, memberHash: hash, state: {
    code, deck, filters, recommendation, myVotes, matches,
    members: memberStates,
    roundVersion: currentRound(room),
    roundReady: members.length === 2 && deck.length > 0 && matches.length === 0 && memberStates.every(member => member.voted >= deck.length),
    hasMoreRounds: Number(room.next_page ?? 1) > 0,
    expiresAt: room.expires_at,
  } };
}

async function roomState(env, code, token, known) {
  const context = await roomContext(env, code, token, known);
  const decision = await getDecisionState(context);
  const normalize = movie => movieSummary(movie, context.state.filters.mediaType);
  return { ...context.state, decision: { ...decision,
    candidates: decision.candidates.map(normalize), tiedCandidates: decision.tiedCandidates.map(normalize),
    winner: decision.winner ? normalize(decision.winner) : null,
  } };
}

async function createRoom(request, env) {
  const db = requireDB(env);
  const body = await readBody(request);
  const filters = normalizeFilters(body.filters);
  const name = validateName(body.name);
  const options = recommendationOptions(body);
  const profile = await requestProfile(request);
  const model = await preferenceModel(env, options, filters.mediaType, filters.excludedGenres);
  const seen = new Set((await seenRows(env, profile, filters.mediaType)).map(row => row.movie_id));
  const context = { options, model, seen };
  const { deck, nextPage, recommendation } = await buildRoomDeck(env, filters, 1, context);
  if (!deck.length) throw new ApiError(422, 'Ezekkel a szűrőkkel nincs új film. Próbálj tágabb feltételeket.');
  const memberToken = randomToken();
  const hash = await tokenHash(memberToken);
  const now = Date.now();
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = randomCode();
    try {
      await db.batch([
        db.prepare('INSERT INTO rooms (code, filters_json, deck_json, created_at, expires_at, next_page, history_json) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(code, JSON.stringify({ ...filters, recommendation,
          recommendationSeeds: options.seeds, recommendationDismissed: options.dismissed,
          recommendationPersonalized: options.personalized, recommendationInference: true,
        }), JSON.stringify(deck), now, now + ROOM_LIFETIME, nextPage, JSON.stringify(deck.map(movie => movie.id))),
        db.prepare('INSERT INTO members (token_hash, room_code, name, created_at, profile_key) VALUES (?, ?, ?, ?, ?)').bind(hash, code, name, now, profile?.key || null),
      ]);
      return json({ ...await roomState(env, code, memberToken), memberToken }, 201);
    } catch (error) {
      if (!String(error.message).includes('UNIQUE') || attempt === 4) throw error;
    }
  }
  throw new ApiError(503, 'A moziest létrehozása most nem sikerült.');
}

async function joinRoom(request, env) {
  const db = requireDB(env);
  const body = await readBody(request);
  const code = validateCode(body.code);
  const name = validateName(body.name);
  recommendationOptions(body);
  const profile = await requestProfile(request);
  const room = await db.prepare('SELECT * FROM rooms WHERE code = ?').bind(code).first();
  if (!room || room.expires_at <= Date.now()) throw new ApiError(404, 'Ez a moziest nem található vagy lejárt.');
  const memberToken = randomToken();
  const hash = await tokenHash(memberToken);
  const deckIds = new Set(JSON.parse(room.deck_json).map(movie => movie.id));
  const type = normalizeMediaType(JSON.parse(room.filters_json).mediaType);
  const watched = (await seenRows(env, profile, type)).filter(row => deckIds.has(row.movie_id));
  const now = Date.now();
  const results = await db.batch([
    db.prepare('INSERT INTO members (token_hash, room_code, name, created_at, profile_key) SELECT ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM members WHERE room_code = ?) < 2 AND EXISTS (SELECT 1 FROM rooms WHERE code = ? AND expires_at > ?)').bind(hash, code, name, now, profile?.key || null, code, code, now),
    ...watched.map(row => db.prepare('INSERT INTO votes (room_code, member_hash, movie_id, choice, updated_at) SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM members WHERE token_hash = ? AND room_code = ?) ON CONFLICT(room_code, member_hash, movie_id) DO NOTHING').bind(code, hash, row.movie_id, 'seen', now, hash, code)),
  ]);
  if (!results[0].meta?.changes) throw new ApiError(409, 'Ez a moziest már megtelt. Indítsatok egy újat.');
  return json({ ...await roomState(env, code, memberToken), memberToken }, 201);
}

async function nextRoomRound(request, env, code, body, known) {
  const expected = assertRoundVersion(body, known.room, true);
  if (body.relax !== undefined && typeof body.relax !== 'boolean') throw new ApiError(400, 'A feltételek tágításához igaz vagy hamis érték szükséges.');
  const context = await roomContext(env, code, body.memberToken, known);
  if (!context.state.roundReady) throw new ApiError(409, 'Új kör akkor indulhat, ha mindketten végeztetek, és nincs közös találat.');
  const stored = JSON.parse(known.room.filters_json);
  const previousFilters = normalizeFilters(stored);
  const filters = body.relax ? { ...previousFilters, genres: [], runtime: null, rating: 0 } : previousFilters;
  const startPage = body.relax ? 1 : Number(known.room.next_page ?? 1);
  if (!startPage) throw new ApiError(422, 'Ezekkel a feltételekkel elfogytak az új címek. Tágítsátok a feltételeket.');
  const history = new Set([...JSON.parse(known.room.history_json || '[]'), ...context.state.deck.map(movie => movie.id)]);
  const memberProfiles = await known.db.prepare('SELECT profile_key FROM members WHERE room_code = ? AND profile_key IS NOT NULL').bind(code).all();
  const actorProfile = await requestProfile(request);
  const profileKeys = [...new Set([...(memberProfiles.results || []).map(member => member.profile_key), actorProfile?.key].filter(Boolean))];
  const seen = new Set(history);
  if (profileKeys.length) {
    const rows = await known.db.prepare(`SELECT movie_id FROM watched_movies WHERE media_type = ? AND profile_key IN (${profileKeys.map(() => '?').join(',')})`).bind(filters.mediaType, ...profileKeys).all();
    for (const row of rows.results || []) seen.add(row.movie_id);
  }
  const options = recommendationOptions({ seeds: stored.recommendationSeeds, dismissed: stored.recommendationDismissed,
    personalized: stored.recommendationPersonalized ?? Boolean(stored.recommendation?.personalized) });
  const model = await preferenceModel(env, options, filters.mediaType, filters.excludedGenres);
  const allowInferredGenres = !body.relax && stored.recommendationInference !== false;
  const next = await buildRoomDeck(env, filters, startPage, { options, model, seen, allowInferredGenres });
  if (!next.deck.length) throw new ApiError(422, 'Ezekkel a feltételekkel nincs több új cím. A jelenlegi kör megmaradt.');
  for (const movie of next.deck) history.add(movie.id);
  const transition = crypto.randomUUID();
  const guard = 'EXISTS (SELECT 1 FROM rooms WHERE code = ? AND round_version = ? AND round_transition = ?)';
  const results = await known.db.batch([
    known.db.prepare(`UPDATE rooms SET filters_json = ?, deck_json = ?, next_page = ?, history_json = ?, round_version = round_version + 1, round_transition = ?
      WHERE code = ? AND round_version = ? AND expires_at > ?
      AND (SELECT COUNT(*) FROM members WHERE room_code = rooms.code) = 2
      AND NOT EXISTS (SELECT 1 FROM members AS member WHERE member.room_code = rooms.code
        AND (SELECT COUNT(DISTINCT vote.movie_id) FROM votes AS vote WHERE vote.room_code = rooms.code AND vote.member_hash = member.token_hash
          AND vote.movie_id IN (SELECT json_extract(value, '$.id') FROM json_each(rooms.deck_json))) < json_array_length(rooms.deck_json))
      AND NOT EXISTS (SELECT vote.movie_id FROM votes AS vote WHERE vote.room_code = rooms.code AND vote.choice = 'yes'
        AND vote.movie_id IN (SELECT json_extract(value, '$.id') FROM json_each(rooms.deck_json))
        GROUP BY vote.movie_id HAVING COUNT(DISTINCT vote.member_hash) = 2)`).bind(
      JSON.stringify({ ...filters, recommendation: next.recommendation,
        recommendationSeeds: options.seeds, recommendationDismissed: options.dismissed,
        recommendationPersonalized: options.personalized, recommendationInference: allowInferredGenres,
      }), JSON.stringify(next.deck), next.nextPage,
      JSON.stringify([...history]), transition, code, expected, Date.now(),
    ),
    known.db.prepare(`DELETE FROM decision_rounds WHERE room_code = ? AND ${guard}`).bind(code, code, expected + 1, transition),
    known.db.prepare(`DELETE FROM votes WHERE room_code = ? AND ${guard}`).bind(code, code, expected + 1, transition),
  ]);
  if (!results[0].meta?.changes) throw new ApiError(409, 'A moziest közben megváltozott. Frissítsd az aktuális kört.');
  return json(await roomState(env, code, body.memberToken));
}

async function handleAPIRoute(request, env) {
  try {
    checkRequest(request);
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '');
    if (path === '/api/hp' || path.startsWith('/api/hp/')) return await handleHPAPI(request, env, { json, readBody });
    if (path === '/api/health') {
      assertMethod(request, 'GET');
      return json({ ok: true, configured: Boolean(env.TMDB_TOKEN || env.TMDB_READ_ACCESS_TOKEN || env.TMDB_API_KEY), database: Boolean(env.DB) });
    }
    const access = accessConfiguration(env);
    if (path === '/api/access/status') {
      assertMethod(request, 'GET');
      return json({ required: access.required, authenticated: await authenticated(request, access) });
    }
    if (path === '/api/access/unlock') {
      assertMethod(request, 'POST');
      const body = await readBody(request);
      if (!access.required) return json({ required: false, authenticated: true });
      if (!await verifyPassword(body.password, access)) throw new AccessError(401, 'Hibás jelszó.', 'ACCESS_DENIED');
      return json(await issueAccessToken(access));
    }
    if (!await authenticated(request, access)) throw new AccessError(401, 'A folytatáshoz add meg az alkalmazás jelszavát.', 'ACCESS_REQUIRED');
    if (path === '/api/config') {
      assertMethod(request, 'GET');
      const type = normalizeMediaType(url.searchParams.get('mediaType'));
      const [genres, providers] = await Promise.all([
        tmdb(env, `/genre/${type}/list`, {}, 3600000),
        tmdb(env, `/watch/providers/${type}`, { watch_region: 'HU' }, 3600000),
      ]);
      return json({ genres: genres.genres || [], providers: (providers.results || []).map(p => ({ provider_id: p.provider_id, provider_name: p.provider_name, logo_path: p.logo_path })), region: 'HU', mediaType: type });
    }
    if (path === '/api/search') {
      assertMethod(request, 'GET');
      const rawQuery = url.searchParams.get('query');
      if (typeof rawQuery !== 'string' || /[\u0000-\u001f\u007f-\u009f]/.test(rawQuery)) throw new ApiError(400, 'A keresőkifejezés nem tartalmazhat vezérlőkaraktert.');
      const query = rawQuery.trim();
      if ([...query].length < 2 || [...query].length > 100) throw new ApiError(400, 'A keresőkifejezés 2–100 karakter hosszú legyen.');
      const type = normalizeMediaType(url.searchParams.get('mediaType'));
      const page = numeric(url.searchParams.get('page'), 1, 1, 500, 'oldalszám');
      if (!Number.isInteger(page)) throw new ApiError(400, 'Hibás oldalszám.');
      const data = await tmdb(env, `/search/${type}`, { query, page: String(page), include_adult: 'false' });
      const actualPage = Math.max(1, Math.min(Number(data.page) || page, 500));
      const totalPages = Math.max(0, Math.min(Number(data.total_pages) || 0, 500));
      const results = (data.results || []).filter(movie => !movie.adult && (!movie.media_type || movie.media_type === type)).map(movie => movieSummary(movie, type));
      return json({ results, page: actualPage, total_pages: totalPages,
        total_results: Math.max(0, Number(data.total_results) || 0),
        hasMore: actualPage < totalPages, nextPage: actualPage < totalPages ? actualPage + 1 : null,
      });
    }
    if (path === '/api/library') {
      assertMethod(request, 'GET');
      return json(await libraryState(env, await requestProfile(request, true)));
    }
    if (path === '/api/library/seen' || path === '/api/library/seen/remove') {
      assertMethod(request, 'POST');
      const profile = await requestProfile(request, true);
      const db = requireDB(env);
      const body = await readBody(request);
      const movieId = validateMovieId(body.movieId);
      const type = normalizeMediaType(body.mediaType);
      if (path.endsWith('/remove')) {
        await db.prepare('DELETE FROM watched_movies WHERE profile_key = ? AND media_type = ? AND movie_id = ?').bind(profile.key, type, movieId).run();
      } else {
        await storeSeenStatement(db, profile, await validatedSummary(env, movieId, type)).run();
      }
      return json(await libraryState(env, profile));
    }
    if (path === '/api/library/import') {
      assertMethod(request, 'POST');
      const profile = await requestProfile(request, true);
      const db = requireDB(env);
      const body = await readBody(request);
      if (!Array.isArray(body.items) || !body.items.length || body.items.length > 10) throw new ApiError(400, 'Egyszerre 1–10 címet importálhatsz.');
      const items = body.items.map(item => {
        if (!item || typeof item !== 'object' || Array.isArray(item)) throw new ApiError(400, 'Hibás importlista.');
        return { id: validateMovieId(item.id), type: normalizeMediaType(item.media_type) };
      });
      const unique = [...new Map(items.map(item => [`${item.type}:${item.id}`, item])).values()];
      const movies = await Promise.all(unique.map(item => validatedSummary(env, item.id, item.type)));
      await db.batch(movies.map(movie => storeSeenStatement(db, profile, movie)));
      return json(await libraryState(env, profile));
    }
    if (path === '/api/discover') {
      assertMethod(request, 'GET');
      const filters = normalizeFilters(Object.fromEntries(url.searchParams));
      const page = numeric(url.searchParams.get('page'), 1, 1, 500, 'oldalszám');
      if (!Number.isInteger(page)) throw new ApiError(400, 'Hibás oldalszám.');
      const options = recommendationOptions(Object.fromEntries(url.searchParams));
      const profile = await requestProfile(request);
      return json(await discover(env, filters, page, { options, profile }));
    }
    const movieRoute = path.match(/^\/api\/movies\/(\d{1,9})$/);
    if (movieRoute) {
      assertMethod(request, 'GET');
      if (Number(movieRoute[1]) < 1) throw new ApiError(400, 'Hibás filmazonosító.');
      const type = normalizeMediaType(url.searchParams.get('mediaType'));
      const raw = await tmdb(env, `/${type}/${movieRoute[1]}`, { append_to_response: 'videos,watch/providers' });
      const movie = { ...raw, ...movieSummary(raw, type), runtime: type === 'tv' ? (raw.episode_run_time || []).find(minutes => Number.isFinite(minutes) && minutes > 0) || null : raw.runtime };
      if (!(movie.videos?.results || []).length) {
        try {
          const english = await tmdb(env, `/${type}/${movieRoute[1]}/videos`, { language: 'en-US' });
          movie.videos = english;
        } catch { /* The film remains useful when no trailer is available. */ }
      }
      return json(movie);
    }
    const availabilityRoute = path.match(/^\/api\/availability\/(\d{1,9})$/);
    if (availabilityRoute) {
      assertMethod(request, 'GET');
      const id = validateMovieId(availabilityRoute[1]);
      const type = normalizeMediaType(url.searchParams.get('mediaType'));
      const availability = await tmdb(env, `/${type}/${id}/watch/providers`, {}, 3600000);
      const providers = [...new Map((availability.results?.HU?.flatrate || []).map(provider => [provider.provider_id, {
        provider_id: provider.provider_id, provider_name: provider.provider_name, logo_path: provider.logo_path,
      }])).values()];
      return json({ providers, available: providers.length > 0 });
    }
    if (path === '/api/rooms') { assertMethod(request, 'POST'); return await createRoom(request, env); }
    if (path === '/api/rooms/join') { assertMethod(request, 'POST'); return await joinRoom(request, env); }
    const roomRoute = path.match(/^\/api\/rooms\/([A-Za-z0-9]{8})(\/vote|\/round|\/decision(?:\/draw)?)?$/);
    if (roomRoute) {
      const code = validateCode(roomRoute[1]);
      if (!roomRoute[2]) {
        assertMethod(request, 'GET');
        return json(await roomState(env, code, url.searchParams.get('memberToken')));
      }
      assertMethod(request, 'POST');
      const body = await readBody(request);
      const known = await authorizedRoom(env, code, body.memberToken);
      if (roomRoute[2] === '/round') return await nextRoomRound(request, env, code, body, known);
      const roundVersion = assertRoundVersion(body, known.room);
      if (roomRoute[2].startsWith('/decision')) {
        const context = await roomContext(env, code, body.memberToken, known);
        const draw = roomRoute[2] === '/decision/draw';
        await submitDecision({ ...context, movieId: draw ? undefined : validateMovieId(body.movieId), draw });
        return json(await roomState(env, code, body.memberToken, known));
      }
      const movieId = Number(body.movieId);
      if (!Number.isInteger(movieId) || !JSON.parse(known.room.deck_json).some(m => m.id === movieId)) throw new ApiError(400, 'Ez a film nem része a közös válogatásnak.');
      if (!['yes', 'no', 'seen'].includes(body.choice)) throw new ApiError(400, 'Hibás szavazat.');
      const result = await known.db.prepare('INSERT INTO votes (room_code, member_hash, movie_id, choice, updated_at) SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM rooms WHERE code = ? AND round_version = ? AND expires_at > ?) ON CONFLICT(room_code, member_hash, movie_id) DO UPDATE SET choice = excluded.choice, updated_at = excluded.updated_at').bind(code, known.hash, movieId, body.choice, Date.now(), code, roundVersion, Date.now()).run();
      if (!result.meta?.changes) throw new ApiError(409, 'A moziest közben új körre váltott. Frissítsd a válogatást.');
      return json(await roomState(env, code, body.memberToken, known));
    }
    throw new ApiError(404, 'Ez az oldal nem található.');
  } catch (error) {
    if (error instanceof ApiError || error instanceof DecisionError || error instanceof AccessError) return json({ error: error.message, ...(error.code ? { code: error.code } : {}) }, error.status);
    // Do not log request URLs or upstream errors: these can contain credentials.
    console.error('MaEste: an internal API operation failed.');
    return json({ error: 'Valami nem sikerült. Próbáld újra hamarosan.' }, 500);
  }
}

export async function handleAPI(request, env) {
  const origin = request.headers.get('Origin');
  const allowed = new Set(String(env.APP_ALLOWED_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean));
  const trusted = !origin || origin === new URL(request.url).origin || allowed.has(origin);
  if (!trusted) return json({ error: 'A műveletet az alkalmazásból indítsd el.' }, 403);
  let response;
  if (request.method === 'OPTIONS') {
    const method = request.headers.get('Access-Control-Request-Method');
    const requestedHeaders = (request.headers.get('Access-Control-Request-Headers') || '').split(',').map(value => value.trim().toLowerCase()).filter(Boolean);
    const headersAllowed = requestedHeaders.every(value => ['content-type', 'x-maeste-profile', 'x-maeste-access', 'x-hp-token'].includes(value));
    response = origin && ['GET', 'POST'].includes(method) && headersAllowed
      ? new Response(null, { status: 204, headers: { 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type, X-Maeste-Profile, X-Maeste-Access, X-HP-Token', 'Access-Control-Max-Age': '600' } })
      : json({ error: 'Ez a böngészős kérés nem engedélyezett.' }, 403);
  } else response = await handleAPIRoute(request, env);
  if (origin) {
    const headers = new Headers(response.headers);
    headers.set('Access-Control-Allow-Origin', origin);
    headers.append('Vary', 'Origin');
    return new Response(response.body, { status: response.status, headers });
  }
  return response;
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/api' || path.startsWith('/api/')) return handleAPI(request, env);
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response('MaEste assets are not configured.', { status: 503 });
  },
};
