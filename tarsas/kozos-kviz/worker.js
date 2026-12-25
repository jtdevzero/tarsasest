import {timeLimitMs,timePoints} from './scoring.mjs';
import { QUESTIONS, PACKS, questionsForPack } from './questions.js';
import {festival,festivalDeck,narrative} from './festival.mjs';
import {bankQuestion,bankRound,bankCatalog} from './room-bank.mjs';
import {partySpec,partyRoom,PARTY_GAMES} from './party.mjs';
const DEFAULT_CATALOG={questions:QUESTIONS,packs:PACKS,questionsForPack};

const ORIGINS = new Set(['https://jtdevzero.github.io', 'http://localhost:3000', 'http://127.0.0.1:3000']);
const CLOCK = 25000;
// A szobákban a portré semleges nevű másolatát küldjük ki, hogy a fájlnév ne árulja el a választ.
export const PICTURE_ALIASES = Object.freeze({'images/person-einstein.webp':'images/person-cthktrhg.webp','images/person-curie.webp':'images/person-cmfkwvkh.webp','images/person-tesla.webp':'images/person-rpwzftgj.webp','images/person-darwin.webp':'images/person-wnwscvwb.webp','images/person-newton.webp':'images/person-xqfhdznt.webp','images/person-lovelace.webp':'images/person-cxgzxdft.webp','images/person-mozart.webp':'images/person-cpncdwsf.webp','images/person-beethoven.webp':'images/person-qbkmcnmc.webp'});
const publicImage = path => PICTURE_ALIASES[path] || path;
// Időzített körben a határidő után ennyivel a szerver maga fedi fel a választ.
// Időzített körben a határidő után ennyivel a szerver maga fedi fel a választ.
const AUTO_REVEAL_GRACE = 1000;
const AUTO_NEXT_DELAY = 3000;
// Csavarok: lopós kör, egyszeri duplázó joker, dupla finálé.
const STEAL_PENALTY = 150, JOKER_PENALTY = 200;
const ROOM_LIFETIME = 24 * 60 * 60 * 1000;
const STALE_ROOM_AGE = ROOM_LIFETIME + 60 * 60 * 1000;
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
const fail = (message, status = 400) => json({ error: message }, status);
const token = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), n => n.toString(16).padStart(2, '0')).join('');
const code = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), n => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n % 32]).join('');
const normalize = name => String(name ?? '').trim().replace(/\s+/g, ' ').slice(0, 24);
export const AVATARS = ['🦊','🐼','🐻','🐰','🐧','🐸','🦄','🐉','🧙','🧚','🦁','🐙','🦥','🦙','🐔','🦝','🐷','🦆','👽','🤖','🥑','🌵','👻','🦖'];
const avatar = value => AVATARS.includes(value) ? value : AVATARS[0];
// Egy szobában minden figura egyszer szerepelhet: foglalt választás helyett az első szabad jár.
const freeAvatar = (value, taken) => { const want = avatar(value); return taken.includes(want) ? AVATARS.find(a => !taken.includes(a)) || want : want; };
const headerToken = req => (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');

const quizThemes=bankCatalog().categoriesByKind.quiz;
const changed = result => (result.meta?.changes ?? result.changes) === 1;
const themeSettings = p => ({kind:p.kind||'quiz', category:p.category||'', difficulty:p.difficulty||'', timeLimit:p.timeLimit||30, adultConfirmed:p.adultConfirmed===true, ...(p.count?{count:Number(p.count)}:{})});
function eveningSettings(payload, playerId) {
  const settings = themeSettings(payload);
  const plan = Array.isArray(payload.plan) ? payload.plan : [];
  if (plan.length && (plan.length !== 2 || settings.kind==='poll')) throw Error('A háromfordulós esthez három tudás- vagy képes fordulót válassz.');
  const upcoming = plan.map(part => {
    if (!part || !['quiz','picture'].includes(part.kind)) throw Error('Ismeretlen fordulótípus.');
    const config = themeSettings({...settings,...part,adultConfirmed:false});
    bankRound(config);
    return config;
  });
  return {owner:playerId, settings, upcoming, cafe:payload.cafe===true && settings.kind!=='poll', generation:0, serial:0, again:[]};
}

export async function handle(request, env, now = Date.now(), catalog = DEFAULT_CATALOG) {
  const {questions:QUESTIONS,packs:PACKS,questionsForPack}=catalog;
  if (!env?.DB) return fail('Az adatbázis nincs beállítva.', 503);
  const u = new URL(request.url);
  const path = u.pathname.replace(/^\/api/, '').replace(/\/$/, '') || '/';
  const method = request.method;
  if (path === '/health' && method === 'GET') {
    try {
      await env.DB.prepare('SELECT 1 AS ok').bind().first();
      return json({ status: 'ok', storage: 'ready' });
    } catch { return fail('Az adatbázis nem érhető el.', 503); }
  }
  if(path==='/catalog'&&method==='GET')return json({apiVersion:2,features:{ultimate:true,hub:true,displayHost:true,closeRoom:true,evening:true,autoReveal:true,twists:true,party:true,teams:true,questionCount:true},partyGames:{...PARTY_GAMES},...bankCatalog(),legacyPacks:PACKS.map((p,id)=>({id,title:p.title,adult:!!p.adult}))});
  if (!['GET', 'POST'].includes(method)) return fail('Nem támogatott kérés.', 405);
  if (method === 'POST' && Number(request.headers.get('content-length') || 0) > 4096)
    return fail('A kérés túl nagy.', 413);
  let payload = {};
  if (method === 'POST') {
    try {
      const raw = await request.text();
      if (raw.length > 4096) return fail('A kérés túl nagy.', 413);
      payload = JSON.parse(raw);
      if (!payload || Array.isArray(payload) || typeof payload !== 'object') return fail('Érvénytelen kérés.');
    } catch { return fail('Érvénytelen kérés.'); }
  }
  try {
    if(env.ENABLE_API_LIMITS){const limited=await limitRequest(request,env,now,path,method);if(limited)return limited;}
    if (path === '/rooms' && method === 'POST') {
      if (!['stage', 'phones'].includes(payload.mode)) return fail('Válassz játékmódot.');
      const name = normalize(payload.name);
      if (!name) return fail('Add meg a neved.');
      const hostToken = token(), playerToken = token(), playerId = token();
      const pack = Number.isInteger(payload.pack) && PACKS[payload.pack] ? payload.pack : 0;
      let order;try{order=payload.party!==undefined?partySpec(String(payload.party)):payload.source==='bank'?bankRound(payload):questionsForPack(pack);}catch(error){return fail(error.message);}
      if(payload.source!=='bank'&&payload.timeLimit!==undefined){try{order={version:2,source:'legacy',scoring:'time1000',durationMs:timeLimitMs(payload.timeLimit),kind:PACKS[pack]?.adult?'poll':'quiz',refs:order,title:PACKS[pack].title};}catch(error){return fail(error.message);}}
      if(payload.twists===true && payload.source==='bank' && !Array.isArray(order) && order.scoring==='time1000' && order.kind!=='poll' && payload.cafe!==true) order.twists=true;
      if([2,3,4].includes(payload.teams) && payload.source==='bank' && payload.party===undefined && !Array.isArray(order) && order.scoring==='time1000' && order.kind!=='poll' && payload.cafe!==true) order.teams=payload.teams;
      if(payload.evening===true && payload.source==='bank' && payload.party===undefined){
        try{Object.assign(order, eveningSettings(payload,playerId));}catch(e){return fail(e.message);}
      }
      if(payload.hub===true){
        const plan=payload.playlist;
        if(payload.source!=='bank'||payload.kind!=='quiz'||payload.party!==undefined||!Array.isArray(plan)||!plan.length||plan.length>12||!plan.every(g=>typeof g==='string'&&Object.hasOwn(hubTitles,g)))
          return fail('Érvénytelen esti program.',400);
        const rounds=payload.rounds===undefined?10:Number(payload.rounds);
        const rebusMode=payload.rebusMode===undefined?'choice':payload.rebusMode;
        if(![10,20,30].includes(rounds))return fail('A Party Hub játékhossza 10, 20 vagy 30 feladvány lehet.',400);
        if(!['choice','typed'].includes(rebusMode))return fail('Érvénytelen Emoji-rejtély nehézség.',400);
        order=hubPack(plan[0],playerId,{history:[],count:0,seed:0,plan,ended:false,rounds,rebusMode},0,'');
      }
      if(payload.hostRole!==undefined&&!['player','display'].includes(payload.hostRole))return fail('Érvénytelen házigazdai szerep.');
      if(payload.hostRole==='display'){
        if(payload.mode!=='stage'||Array.isArray(order))return fail('A kijelzőszerep közös képernyős, új pontozású szobához választható.');
        order={...order,displayHostId:playerId};
      }
      if(payload.source!=='bank'&&PACKS[pack]?.adult&&payload.adultConfirmed!==true)return fail('A 18+ módhoz önkéntes nagykorú részvétel szükséges.');
      // Lejárt szobák takarítása kis adagokban; hiba esetén a létrehozás nem áll meg.
      try {
        const stale = "SELECT code FROM rooms WHERE created_at < ? ORDER BY created_at LIMIT 20";
        await env.DB.batch([
          env.DB.prepare(`DELETE FROM answers WHERE room_code IN (${stale})`).bind(now - STALE_ROOM_AGE),
          env.DB.prepare(`DELETE FROM players WHERE room_code IN (${stale})`).bind(now - STALE_ROOM_AGE),
          env.DB.prepare(`DELETE FROM rooms WHERE code IN (${stale})`).bind(now - STALE_ROOM_AGE)
        ]);
      } catch (err) { console.error('quiz room cleanup failure', err?.name || 'Error'); }
      for (let attempts = 0; attempts < 4; attempts++) {
        const roomCode = code();
        try {
          await env.DB.batch([
            env.DB.prepare('INSERT INTO rooms(code,host_token,mode,question_order,created_at,pack) VALUES(?,?,?,?,?,?)').bind(roomCode, hostToken, payload.mode, JSON.stringify(order), now, pack),
            env.DB.prepare('INSERT INTO players(id,room_code,name,token,joined_at,avatar) VALUES(?,?,?,?,?,?)').bind(playerId, roomCode, name, playerToken, now, avatar(payload.avatar))
          ]);
          return json({ code: roomCode, token: playerToken, hostToken });
        } catch (err) { if (!String(err).includes('UNIQUE')) throw err; }
      }
      return fail('Nem sikerült szobát létrehozni.', 503);
    }
    if (path === '/join' && method === 'POST') {
      const roomCode = String(payload.code || '').trim().toUpperCase();
      const name = normalize(payload.name);
      if (!/^[A-HJ-NP-Z2-9]{6}$/.test(roomCode) || !name) return fail('Hatkarakteres szobakód és név szükséges.');
      const room = await env.DB.prepare('SELECT status,created_at,pack,question_order FROM rooms WHERE code=?').bind(roomCode).first();
      if (!room) return fail('Nincs ilyen szoba.', 404);
      if (now - room.created_at >= ROOM_LIFETIME) return fail('Ez a szoba lejárt. Indítsatok újat!', 410);
      const spec=JSON.parse(room.question_order);
      if(Object.hasOwn(spec,'closedAt'))return fail('A házigazda lezárta ezt a szobát.',410);
      const displayId=spec.displayHostId||'';
      if((spec.kind==='poll'||Array.isArray(spec)&&PACKS[room.pack]?.adult)&&payload.adultConfirmed!==true)return fail('A 18+ szobához minden játékos önkéntes nagykorú részvétele szükséges.');
      if(spec.hub&&room.status!=='lobby')return fail('A következő játék várójában csatlakozhatsz.',409);
      if (room.status !== 'lobby' && payload.wait===true && spec.owner) {
        const queue=spec.queue||[];
        const members=await env.DB.prepare('SELECT name,avatar FROM players WHERE room_code=? AND id<>?').bind(roomCode,displayId).all();
        if(members.results.length+queue.length>=24)return fail('A várólista megtelt.',409);
        if([...members.results,...queue].some(p=>p.name.toLocaleLowerCase('hu')===name.toLocaleLowerCase('hu')))return fail('Ez a név már foglalt.',409);
        const entry={id:token(),token:token(),name,avatar:freeAvatar(payload.avatar,[...members.results,...queue].map(p=>p.avatar))};
        const next={...spec,queue:[...queue,entry],serial:spec.serial+1};
        const saved=await env.DB.prepare('UPDATE rooms SET question_order=? WHERE code=? AND question_order=? AND status=?').bind(JSON.stringify(next),roomCode,room.question_order,room.status).run();
        return changed(saved)?json({code:roomCode,token:entry.token}):fail('Közben megváltozott a várólista. Próbáld újra!',409);
      }
      if (room.status !== 'lobby') return json({error:'A játék már elkezdődött.',canWait:!!spec.owner},409);
      const count = displayId?await env.DB.prepare('SELECT COUNT(*) AS n FROM players WHERE room_code=? AND id<>?').bind(roomCode,displayId).first():await env.DB.prepare('SELECT COUNT(*) AS n FROM players WHERE room_code=?').bind(roomCode).first();
      if (count.n >= 24) return fail('A szoba megtelt.', 409);
      const existing = displayId?await env.DB.prepare('SELECT id FROM players WHERE room_code=? AND name=? COLLATE NOCASE AND id<>?').bind(roomCode,name,displayId).first():await env.DB.prepare('SELECT id FROM players WHERE room_code=? AND name=? COLLATE NOCASE').bind(roomCode, name).first();
      if (existing) return fail('Ez a név már foglalt ebben a szobában.', 409);
      const playerToken = token();
      const others=async()=>(displayId?await env.DB.prepare('SELECT token,avatar FROM players WHERE room_code=? AND id<>? ORDER BY joined_at,rowid').bind(roomCode,displayId).all():await env.DB.prepare('SELECT token,avatar FROM players WHERE room_code=? ORDER BY joined_at,rowid').bind(roomCode).all()).results;
      const figure=freeAvatar(payload.avatar,(await others()).map(p=>p.avatar));
      // Recheck capacity and duplicate names inside the write itself: two joins may
      // have passed the optimistic checks above at the same time.
      const inserted = displayId?await env.DB.prepare(`INSERT INTO players(id,room_code,name,token,joined_at,avatar)
        SELECT ?,?,?,?,?,? WHERE EXISTS (SELECT 1 FROM rooms WHERE code=? AND status='lobby' AND created_at > ?)
        AND (SELECT COUNT(*) FROM players WHERE room_code=? AND id<>?) < 24
        AND NOT EXISTS (SELECT 1 FROM players WHERE room_code=? AND name=? COLLATE NOCASE AND id<>?)`)
        .bind(token(),roomCode,name,playerToken,now,figure,roomCode,now-ROOM_LIFETIME,roomCode,displayId,roomCode,name,displayId).run():await env.DB.prepare(`INSERT INTO players(id,room_code,name,token,joined_at,avatar)
        SELECT ?,?,?,?,?,? WHERE EXISTS (SELECT 1 FROM rooms WHERE code=? AND status='lobby' AND created_at > ?)
        AND (SELECT COUNT(*) FROM players WHERE room_code=?) < 24
        AND NOT EXISTS (SELECT 1 FROM players WHERE room_code=? AND name=? COLLATE NOCASE)`)
        .bind(token(), roomCode, name, playerToken, now, figure, roomCode, now - ROOM_LIFETIME, roomCode, roomCode, name).run();
      if (inserted.meta?.changes === 0 || inserted.changes === 0) return fail('A szoba megtelt, a név foglalt, vagy a játék már elkezdődött.', 409);
      // Két egyszerre érkező belépő ugyanazt a figurát kaphatta: a később érkező szabadot kap.
      let final=figure;
      for(let pass=0;pass<6;pass++){
        const seated=await others(),mine=seated.findIndex(p=>p.token===playerToken);
        if(mine<0||!seated.slice(0,mine).some(p=>p.avatar===seated[mine].avatar))break;
        const clash=seated.filter((p,n)=>seated.slice(0,n).some(q=>q.avatar===p.avatar)),kept=seated.filter(p=>!clash.includes(p)).map(p=>p.avatar),free=AVATARS.filter(a=>!kept.includes(a));
        if(!free.length)break;
        final=free[clash.findIndex(p=>p.token===playerToken)%free.length];
        await env.DB.prepare('UPDATE players SET avatar=? WHERE room_code=? AND token=?').bind(final,roomCode,playerToken).run();
      }
      return json({ code: roomCode, token: playerToken, ...(final!==avatar(payload.avatar)?{avatarTaken:true}:{}) });
    }
    const match = path.match(/^\/rooms\/([A-HJ-NP-Z2-9]{6})(?:\/(start|answer|reveal|next|close|deputy|transfer|takeover|rematch|again|joker|hub))?$/);
    if (!match) return fail('Ismeretlen végpont.', 404);
    const [, roomCode, action] = match;
    const room = await env.DB.prepare('SELECT * FROM rooms WHERE code=?').bind(roomCode).first();
    if (!room) return fail('A szoba nem található.', 404);
    if (now - room.created_at >= ROOM_LIFETIME) return fail('Ez a szoba lejárt. Indítsatok újat!', 410);
    const bearer = headerToken(request);
    const player = await env.DB.prepare('SELECT id,name FROM players WHERE room_code=? AND token=?').bind(roomCode, bearer).first();
    const spec=JSON.parse(room.question_order),modern=!Array.isArray(spec)&&spec.version===2;
    if (!player) {
      if(method==='GET'&&!action&&!spec.closedAt&&spec.queue?.some(p=>p.token===bearer))
        return json({code:roomCode,waiting:true,status:'lobby',round:0,total:8,serverTime:now,deadline:0,durationMs:0,countAnswered:0,players:[]});
      return fail('Érvénytelen játékosazonosító.',401);
    }
    const host=spec.owner ? player.id===spec.owner : request.headers.get('x-host-token')===room.host_token;
    if(action&&spec.owner&&Number(payload.generation??0)!==spec.generation)return fail('Időközben új parti indult.',409);
    if(action==='close'){
      if(method!=='POST')return fail('A művelethez POST szükséges.',405);
      if(!host)return fail('Csak a házigazda zárhatja le a szobát.',403);
      if(Object.hasOwn(spec,'closedAt'))return json({closed:true});
      // A lezárás nem töröl játékost, választ vagy pontot; a régi kliens 410-et kap.
      const closedSpec=modern?{...spec,closedAt:now}:{version:2,source:'legacy',refs:spec,closedAt:now};
      const changed=await env.DB.prepare("UPDATE rooms SET status='finished',question_order=? WHERE code=? AND host_token=? AND question_order=?")
        .bind(JSON.stringify(closedSpec),roomCode,room.host_token,room.question_order).run();
      if(changed.meta?.changes===0||changed.changes===0)return fail('A szoba közben megváltozott. Próbáld újra!',409);
      return json({closed:true});
    }
    if(Object.hasOwn(spec,'closedAt'))return fail('A házigazda lezárta ezt a szobát.',410);
    const displayId=modern?spec.displayHostId||'':'';
    if(action==='hub'){
      if(method!=='POST')return fail('POST szükséges.',405);
      return await hubAction({room,spec,player,host,displayId,payload,env,request,now,catalog});
    }
    if(spec.hub&&action){
      if(spec.hub.ended||!['start','answer','reveal','next'].includes(action))return fail('Ez a művelet most nem érhető el.',409);
      if(action==='start'&&(spec.hub.count||spec.source==='festival')){
        const n=await env.DB.prepare('SELECT COUNT(*) AS n FROM players WHERE room_code=? AND id<>?').bind(roomCode,displayId).first();
        if(n.n<hubMinimum(spec.hub.game))return fail('Ehhez a játékhoz több játékos kell.',409);
        if(n.n<spec.hub.count)return fail('Minden csapatba kell játékos.',409);
      }
    }
    const gameJson=view=>{if(spec.hub)hubView(spec,view);return json(view);};
    if(modern&&spec.source==='party')return partyRoom({env,now,roomCode,room,spec,player,host,displayId,action,payload,method,json:gameJson,fail});

    if(['deputy','transfer','takeover','rematch','again'].includes(action)){
      if(method!=='POST'||!spec.owner)return fail('Ez a szobaművelet nem érhető el.',400);
      let next={...spec,serial:spec.serial+1};
      const guard='code=? AND question_order=? AND status=? AND round=?';
      const args=[roomCode,room.question_order,room.status,room.round];
      if(action==='again'){
        if(room.status!=='finished'||player.id===displayId)return fail('A visszavágóra a végeredménynél szavazhatsz.',409);
        await env.DB.prepare(`UPDATE rooms SET question_order=json_set(
          json_insert(question_order,'$.again[#]',?), '$.serial', json_extract(question_order,'$.serial')+1)
          WHERE code=? AND status='finished' AND json_extract(question_order,'$.closedAt') IS NULL
          AND json_extract(question_order,'$.generation')=?
          AND NOT EXISTS (SELECT 1 FROM json_each(question_order,'$.again') WHERE value=?)`)
          .bind(player.id,roomCode,spec.generation,player.id).run();
      }else if(action==='rematch'){
        if(!host||room.status!=='finished')return fail('A házigazda indíthat új partit a végeredménynél.',409);
        const upcoming=[...spec.upcoming];
        const series=upcoming.length>0;
        const settings=series?upcoming.shift():{...spec.settings};
        if(!series && settings.kind!=='poll' && payload.category!==undefined){settings.category=String(payload.category);settings.kind='quiz';}
        let pack;try{pack=bankRound(settings);}catch(e){return fail(e.message);}
        const snapshot=await handle(new Request(new URL('/api/rooms/'+roomCode,request.url),{headers:request.headers}),env,now,catalog);
        if(!snapshot.ok)return snapshot;
        const prior=await snapshot.json();
        if(prior.generation!==spec.generation||prior.status!=='finished')return fail('A szoba már továbblépett.',409);
        const totals=series?Object.fromEntries(prior.players.map(p=>[p.id,p.eveningScore])):{};
        next={...next,...pack,settings,upcoming,totals,generation:spec.generation+1,serial:0,again:[],queue:[],jokers:{}};
        const batch=[env.DB.prepare('DELETE FROM answers WHERE room_code=? AND EXISTS (SELECT 1 FROM rooms WHERE '+guard+')').bind(roomCode,...args)];
        for(const entry of spec.queue||[])batch.push(env.DB.prepare('INSERT INTO players(id,room_code,name,token,joined_at,avatar) SELECT ?,?,?,?,?,? WHERE EXISTS (SELECT 1 FROM rooms WHERE '+guard+')').bind(entry.id,roomCode,entry.name,entry.token,now,entry.avatar,...args));
        batch.push(env.DB.prepare("UPDATE rooms SET question_order=?,status='lobby',round=0,round_started=0 WHERE "+guard).bind(JSON.stringify(next),...args));
        const result=await env.DB.batch(batch);
        if(!changed(result.at(-1)))return fail('A szoba közben megváltozott.',409);
      }else if(action==='takeover'){
        if(player.id!==spec.deputy)return fail('Csak a kijelölt helyettes veheti át az irányítást.',403);
        next.owner=player.id;next.deputy=null;
      }else{
        if(!host)return fail('Csak a házigazda adhatja át az irányítást.',403);
        const target=await env.DB.prepare('SELECT id FROM players WHERE room_code=? AND id=?').bind(roomCode,String(payload.target)).first();
        if(!target||target.id===player.id)return fail('Válassz másik szobatagot.',400);
        if(action==='transfer'){next.owner=target.id;next.deputy=null;}else next.deputy=target.id;
      }
      if(action!=='rematch'&&action!=='again'){
        const saved=await env.DB.prepare('UPDATE rooms SET question_order=? WHERE '+guard).bind(JSON.stringify(next),...args).run();
        if(!changed(saved))return fail('A szoba közben megváltozott. Próbáld újra!',409);
      }
      return handle(new Request(new URL('/api/rooms/'+roomCode,request.url),{headers:request.headers}),env,now,catalog);
    }

    const order=modern?spec.refs:spec;
    if(!Array.isArray(order)||!order.length)return fail('A szoba kérdéssorrendje sérült.',503);
    const resolve=ref=>spec.source==='festival'?ref:typeof ref==='string'?bankQuestion(ref):QUESTIONS[ref];
    const q=resolve(order[Math.min(room.round,order.length-1)]);
    const isAdult=modern?spec.kind==='poll':!!PACKS[room.pack]?.adult;
    const isVote=!!q?.adult;
    const echo=spec.source==='festival'&&spec.kind==='echo';
    const storytellers=spec.source==='festival'&&spec.kind==='tale';
    const performers=echo?(await env.DB.prepare('SELECT id,name FROM players WHERE room_code=? AND id<>? ORDER BY joined_at,id').bind(roomCode,displayId).all()).results:[];
    const actor=r=>performers[r%performers.length];
    const timed=modern&&spec.scoring==='time1000';
    const roundDuration=timed&&[15000,30000].includes(spec.durationMs)?spec.durationMs:CLOCK;
    const duration=modern&&(isVote||spec.cafe)?0:roundDuration;
    const expired = room.status === 'question' && duration>0 && now >= room.round_started + duration;
    let autoRevealed = false;
    if (timed && expired && now >= room.round_started + duration + AUTO_REVEAL_GRACE) {
      // Ha a házigazda nem fed fel, a kör nem áll meg: bármelyik kérés lezárja a lejárt kérdést.
      await env.DB.prepare("UPDATE rooms SET status='reveal' WHERE code=? AND status='question' AND round=? AND round_started=? AND question_order=?")
        .bind(roomCode, room.round, room.round_started, room.question_order).run();
      room.status = 'reveal'; autoRevealed = true;
    }
    const twists = modern && spec.twists === true && timed && !spec.cafe;
    const stealRound = twists && order.length >= 5 ? order.length - 3 : -1;
    if (action === 'joker') {
      if (method !== 'POST') return fail('A művelethez POST szükséges.', 405);
      if (!twists || isVote) return fail('Ebben a szobában nincs joker.', 409);
      if (displayId === player.id) return fail('A közös kijelző nem játszik jokert.', 403);
      if (room.status !== 'question' || expired || payload.round !== room.round) return fail('Jokert a futó kérdésnél, válasz előtt lehet kijátszani.', 409);
      if (spec.jokers?.[player.id] !== undefined) return fail('A jokeredet már kijátszottad.', 409);
      if (await env.DB.prepare('SELECT 1 AS ok FROM answers WHERE room_code=? AND player_id=? AND round=?').bind(roomCode, player.id, room.round).first()) return fail('Erre a kérdésre már válaszoltál.', 409);
      const played = await env.DB.prepare("UPDATE rooms SET question_order=? WHERE code=? AND question_order=? AND status='question' AND round=?")
        .bind(JSON.stringify({...spec, jokers: {...spec.jokers, [player.id]: room.round}, serial: (spec.serial || 0) + 1}), roomCode, room.question_order, room.round).run();
      if (!changed(played)) return fail('A szoba közben megváltozott. Próbáld újra!', 409);
      return handle(new Request(new URL('/api/rooms/' + roomCode, request.url), {headers: request.headers}), env, now, catalog);
    }
    if (action) {
      if (method !== 'POST') return fail('A művelethez POST szükséges.', 405);
      if (action === 'answer') {
        if(displayId===player.id)return fail('A közös kijelző nem válaszoló játékos.',403);
        // Az automatikus felfedés után megismételt (újraküldött) válasz ne hibának látsszon: akinek már van rögzített válasza, az állapotot kapja vissza.
        const settled = modern && room.status === 'reveal' && payload.round === room.round
          && !!(await env.DB.prepare('SELECT 1 AS ok FROM answers WHERE room_code=? AND player_id=? AND round=? AND round_started=?').bind(roomCode, player.id, room.round, room.round_started).first());
        if (!settled) {
        if (room.status !== 'question' || expired) return fail('Ez a kör már lezárult.', 409);
        if((modern||env.REQUIRE_ROUND_MATCH||payload.round!==undefined)&&payload.round!==room.round)return fail('Ez már egy másik kérdés. Frissítsd a kört!',409);
        if(echo&&actor(room.round)?.id===player.id)return fail('Az előadó ebben a körben nem tippel.',403);
        if(q.sequence&&now<room.round_started+4000)return fail('Még tart a megfigyelés.',409);
        const typedRebus=spec.hub?.game==='rebus'&&spec.hub.rebusMode==='typed';
        let choice;
        if(typedRebus){
          if(typeof payload.answerText!=='string'||payload.answerText.length>80)return fail('Írd be a film címét (legfeljebb 80 karakter).');
          const normalizeAnswer=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('hu').replace(/[^a-z0-9]/g,'');
          choice=normalizeAnswer(payload.answerText)===normalizeAnswer(q.a[q.correct])?q.correct:-1;
        }else choice=isVote&&payload.choice===null?-1:payload.choice;
        if (!Number.isInteger(choice) || choice < (isVote||typedRebus?-1:0) || choice >= q.a.length) return fail('Érvénytelen válasz.');
        // Validate the round again at insertion time, not only against the
        // earlier read. This closes a race with a host reveal/round transition.
        const inserted = await env.DB.prepare(`INSERT OR IGNORE INTO answers(room_code,player_id,round,choice,answered_at,round_started)
          SELECT ?,?,?,?,?,? WHERE EXISTS (
            SELECT 1 FROM rooms WHERE code=? AND status='question' AND round=?
            AND round_started=? AND (?=0 OR ? < round_started + ?))`)
          .bind(roomCode, player.id, room.round, choice, now, room.round_started,
            roomCode, room.round, room.round_started, duration, now, duration).run();
        if (inserted.meta?.changes === 0 || inserted.changes === 0) {
          // Duplicate replies intentionally stay idempotent; stale rounds fail.
          const current = await env.DB.prepare('SELECT status,round,round_started FROM rooms WHERE code=?').bind(roomCode).first();
          if (current.status !== 'question' || current.round !== room.round || current.round_started !== room.round_started || (duration>0&&now >= current.round_started + duration))
            return fail('Ez a kör már lezárult.', 409);
        }
        }
      } else {
        if (!host) return fail('Csak a házigazda vezérelheti a játékot.', 403);
        if(action!=='start'&&(modern||env.REQUIRE_ROUND_MATCH||payload.round!==undefined)&&payload.round!==room.round)return fail('A kör közben megváltozott. Frissítsd a játékot!',409);
        if(action==='start'&&displayId){const count=await env.DB.prepare('SELECT COUNT(*) AS n FROM players WHERE room_code=? AND id<>?').bind(roomCode,displayId).first();if(!count.n)return fail('Várjatok legalább egy válaszoló játékosra.',409);}
        if (action === 'start' && room.status === 'lobby') await env.DB.prepare("UPDATE rooms SET status='question',round_started=? WHERE code=? AND status='lobby' AND question_order=?").bind(now, roomCode,room.question_order).run();
        else if (action === 'reveal' && (autoRevealed || (modern && room.status === 'reveal'))) { /* a szerver már felfedte; a kérés ismételhető */ }
        else if (action === 'reveal' && room.status === 'question') {
          // A delayed reveal must never close a newer question that started
          // while this request was waiting for the database.
          const changed = await env.DB.prepare("UPDATE rooms SET status='reveal' WHERE code=? AND status='question' AND round=? AND round_started=? AND question_order=?")
            .bind(roomCode, room.round, room.round_started,room.question_order).run();
          if (changed.meta?.changes === 0 || changed.changes === 0)
            return fail('A kör közben megváltozott. Frissítsd a játékot!', 409);
        }
        else if (action === 'next' && room.status === 'reveal') await env.DB.prepare("UPDATE rooms SET round=round+1,status=?,round_started=? WHERE code=? AND status='reveal' AND round=? AND question_order=?").bind(room.round + 1 >= order.length ? 'finished' : 'question', now, roomCode, room.round,room.question_order).run();
        else return fail('Ez a művelet most nem végezhető el.', 409);
      }
    } else if (method !== 'GET') return fail('A művelet nem támogatott.', 405);
    // Tudáskérdésnél a kör magától halad: ha mindenki válaszolt (vagy lejárt az idő), felfedés, majd 3 mp múlva a következő kérdés.
    let autoNextAt = 0;
    if (modern) {
      const live = await env.DB.prepare('SELECT status,round,round_started,question_order FROM rooms WHERE code=?').bind(roomCode).first();
      const liveQuestion = resolve(order[Math.min(live.round, order.length - 1)]);
      if (live.question_order === room.question_order && !liveQuestion?.adult && (live.status === 'question' || live.status === 'reveal')) {
        const tally = await env.DB.prepare(`SELECT (SELECT COUNT(*) FROM players WHERE room_code=? AND id<>?) AS n, COUNT(*) AS m, MAX(answered_at) AS last
          FROM answers WHERE room_code=? AND round=? AND round_started=? AND player_id IN (SELECT id FROM players WHERE room_code=? AND id<>?)`)
          .bind(roomCode, displayId || '', roomCode, live.round, live.round_started, roomCode, displayId || '').first();
        const all = tally.n > 0 && tally.m >= tally.n-(echo?1:0);
        if (all && live.status === 'question') {
          await env.DB.prepare("UPDATE rooms SET status='reveal' WHERE code=? AND status='question' AND round=? AND round_started=? AND question_order=?")
            .bind(roomCode, live.round, live.round_started, live.question_order).run();
          live.status = 'reveal';
        }
        const timeout = timed && duration > 0 ? live.round_started + duration + AUTO_REVEAL_GRACE : 0;
        const revealAt = all ? tally.last : timeout && now >= timeout ? timeout : 0;
        if (revealAt && live.status === 'reveal') {
          if (now >= revealAt + AUTO_NEXT_DELAY) await env.DB.prepare("UPDATE rooms SET round=round+1,status=?,round_started=? WHERE code=? AND status='reveal' AND round=? AND round_started=? AND question_order=?")
            .bind(live.round + 1 >= order.length ? 'finished' : 'question', now, roomCode, live.round, live.round_started, live.question_order).run();
          else autoNextAt = revealAt + AUTO_NEXT_DELAY;
        }
      }
    }
    const updated = await env.DB.prepare('SELECT status,round,round_started,mode,question_order FROM rooms WHERE code=?').bind(roomCode).first();
    if(updated.question_order!==room.question_order)return handle(new Request(new URL('/api/rooms/'+roomCode,request.url),{headers:request.headers}),env,now,catalog);
    if(Object.hasOwn(JSON.parse(updated.question_order),'closedAt'))return fail('A házigazda lezárta ezt a szobát.',410);
    const players = (await env.DB.prepare('SELECT id,name,avatar FROM players WHERE room_code=? ORDER BY joined_at,id').bind(roomCode).all()).results;
    const answers = (await env.DB.prepare('SELECT player_id,round,choice,answered_at,round_started FROM answers WHERE room_code=?').bind(roomCode).all()).results;
    const revealed = updated.status === 'reveal' || updated.status === 'finished';
    const contestants = players.filter(p=>p.id!==displayId);
    if(storytellers){
      for(let r=0;r<order.length;r++){
        const counts=[0,0,0,0];
        for(const a of answers)if(a.round===r)counts[a.choice]++;
        order[r].correct=counts.indexOf(Math.max(...counts));
      }
    }
    const twistScore = twists ? Object.fromEntries(contestants.map(p => [p.id, 0])) : null;
    if (twists) for (let r = 0; r <= Math.min(updated.round, order.length - 1); r++) {
      if (r === updated.round && !revealed) break;
      const question = resolve(order[r]);
      if (!question || question.adult) continue;
      const right = id => { const a = answers.find(a => a.player_id === id && a.round === r); return a && a.choice === question.correct ? a : null; };
      const winners = contestants.filter(p => right(p.id)).length;
      const losers = contestants.length - winners;
      for (const p of contestants) {
        const a = right(p.id), joker = spec.jokers?.[p.id] === r;
        let points = a ? timePoints(a.answered_at - a.round_started, roundDuration) : 0;
        if (joker) points = a ? points * 2 : -JOKER_PENALTY;
        if (r === stealRound && winners && losers) points += a ? Math.floor(STEAL_PENALTY * losers / winners) : -STEAL_PENALTY;
        if (r === order.length - 1 && points > 0) points *= 2;
        twistScore[p.id] += points;
      }
    }
    const leaderboard = contestants.map(p => {
      const performanceBonus=echo?order.reduce((sum,card,i)=>{
        if(i>updated.round||i===updated.round&&!revealed||actor(i)?.id!==p.id)return sum;
        const hits=answers.filter(a=>a.round===i&&a.choice===card.correct).length;
        return sum+Math.round(1000*hits/Math.max(1,contestants.length-1));
      },0):0;
      const score = twists ? Math.max(0, twistScore[p.id]) : answers.reduce((sum, a) => {
        if (a.player_id !== p.id || a.round>updated.round || (a.round === updated.round && !revealed)) return sum;
        const question = resolve(order[a.round]);
        if (!question||question.adult||a.choice !== question.correct) return sum;
        if(storytellers)return sum+100;
        if(spec.cafe)return sum+1;
        if(timed)return sum+timePoints(a.answered_at-a.round_started,roundDuration);
        const bonus = Math.max(0, Math.floor((CLOCK - Math.max(0, a.answered_at - a.round_started)) / 5000));
        return sum + 100 + Math.min(5, bonus) * 10;
      }, 0);
      return { name: p.name, avatar: p.avatar, score:score+performanceBonus, id: p.id };
    }).sort((a,b) => b.score - a.score || a.name.localeCompare(b.name, 'hu'));
    // Csapatmód: a játékosok belépési sorrendben körbe kerülnek a csapatokba; a bábu körönként 0–3 mezőt lép a csapat találati aránya szerint.
    const teamCount = modern && [2,3,4].includes(spec.teams) && timed && !spec.cafe ? spec.teams : 0;
    const teamOf = Object.fromEntries(contestants.map((p, i) => [p.id, teamCount ? i % teamCount : 0]));
    let teams = null;
    if (teamCount) {
      teams = Array.from({length: teamCount}, (_, i) => ({name: ['Piros','Kék','Sárga','Lila'][i], position: 0, score: 0, members: contestants.filter(p => teamOf[p.id] === i).length}));
      for (let r = 0; r <= Math.min(updated.round, order.length - 1); r++) {
        if (r === updated.round && !revealed) break;
        const question = resolve(order[r]); if (!question || question.adult) continue;
        teams.forEach((team, i) => { if (!team.members) return; const hits = contestants.filter(p => teamOf[p.id] === i && answers.some(a => a.player_id === p.id && a.round === r && a.choice === question.correct)).length; team.position += Math.round(3 * hits / team.members); });
      }
      teams.forEach((team, i) => { if (team.members) team.score = Math.round(leaderboard.filter(p => teamOf[p.id] === i).reduce((sum, p) => sum + p.score, 0) / team.members); });
    }
    const current = resolve(order[Math.min(updated.round, order.length - 1)]);
    const result = { code: roomCode, mode: updated.mode, status: updated.status, round: updated.round, total: order.length,
      durationMs:duration,maxPoints:spec.cafe?1:timed?1000:150,scoring:spec.cafe?'cafe':timed?'time1000':'legacy',
      deadline: duration?updated.round_started + duration:0, serverTime: now, host, you: player.id,
      role:displayId===player.id?'display':'player',features:{displayHost:true,closeRoom:true,...(spec.owner?{evening:true}:{})},
      ...(spec.owner?{displayMember:displayId?{id:displayId,name:players.find(p=>p.id===displayId)?.name||'TV'}:null,generation:spec.generation,upcoming:spec.upcoming.length,againCount:spec.again?.length||0,votedAgain:spec.again?.includes(player.id)||false,deputy:spec.deputy===player.id,deputyName:players.find(p=>p.id===spec.deputy)?.name||'',ownerName:players.find(p=>p.id===spec.owner)?.name||'',queueCount:spec.queue?.length||0,series:!!(spec.upcoming.length||Object.keys(spec.totals||{}).length),categories:updated.status==='finished'&&!isAdult?quizThemes:[]}:{}),
      revision:(spec.generation||0)*1000000000+(spec.serial||0)*100+updated.round*4+({lobby:0,question:1,reveal:2,finished:3}[updated.status]||0),vote:!!current.adult,adult:isAdult,
      pack: modern?spec.title:PACKS[room.pack]?.title || PACKS[0].title,
      ...(teams ? { teams, trackLength: order.length * 3 } : {}),
      players: leaderboard.map(({ name, avatar, score, id }) => ({ name, avatar, score, ...(teams ? { team: teamOf[id] } : {}), ...(spec.owner?{id,eveningScore:score+(spec.totals?.[id]||0)}:{}), isYou: id === player.id })),
      answered: answers.some(a => a.player_id === player.id && a.round === updated.round),
      countAnswered: answers.filter(a => a.round === updated.round).length,
      ...(updated.status === 'reveal' && autoNextAt ? { autoNextAt } : {}),
      ...(twists ? { twists: { kind: updated.round === stealRound ? 'steal' : updated.round === order.length - 1 ? 'final' : '', jokerRound: spec.jokers?.[player.id] ?? null, jokers: contestants.filter(p => spec.jokers?.[p.id] === updated.round).length } } : {}) };
    if (updated.status !== 'lobby') {const hideOptions=spec.hub?.game==='rebus'&&spec.hub.rebusMode==='typed'&&!revealed;result.question = { category: current.category, text: current.q, ...(hideOptions?{}:{options:current.a}), ...(current.image?{image:publicImage(current.image)}:{}),...(revealed&&!current.adult ? { correct: current.correct } : {}) };}
    if(revealed&&current.adult){result.votes=current.a.map((_,i)=>answers.filter(a=>a.round===updated.round&&a.choice===i).length);result.passCount=answers.filter(a=>a.round===updated.round&&a.choice===-1).length;}
    if(spec.source==='festival'&&result.question){
      if(current.notes)result.question.notes=current.notes;
      if(current.sequence&&updated.status==='question'&&now<updated.round_started+4000){
        result.question.sequence=current.sequence;
        result.question.hideAt=updated.round_started+4000;
      }
      if(echo){
        const performer=actor(Math.min(updated.round,order.length-1));
        result.question.actor=performer?.name;
        if(performer?.id===player.id&&updated.status==='question')result.question.secret=current.a[current.correct];
      }
      if(storytellers)result.story=narrative(order.slice(0,updated.round+(revealed?1:0)).map(c=>c.a[c.correct]));
    }
    return gameJson(result);
  } catch (err) {
    console.error('quiz api failure',err?.name||'Error');
    return fail('Átmeneti szerverhiba.', 500);
  }
}

export function createQuizWorker(catalog=DEFAULT_CATALOG){return {
  async fetch(request, env) {
    const origin = request.headers.get('origin');
    if (origin && !ORIGINS.has(origin) && origin !== new URL(request.url).origin) return fail('Nem engedélyezett eredet.', 403);
    const headers = { 'access-control-allow-origin': origin || new URL(request.url).origin, 'vary': 'Origin', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'Authorization, Content-Type, X-Host-Token' };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    const response = await handle(request,{...env,REQUIRE_ROUND_MATCH:env.REQUIRE_ROUND_MATCH??true,ENABLE_API_LIMITS:env.ENABLE_API_LIMITS??true},Date.now(),catalog);
    const output = new Response(response.body, response);
    for (const [k,v] of Object.entries(headers)) output.headers.set(k,v);
    return output;
  }
};}
export default createQuizWorker();

const memoryHits=new Map();let memoryWindow=0;
async function limitRequest(request,env,now,path,method){
 const kind=path==='/rooms'&&method==='POST'?'create':path==='/join'&&method==='POST'?'join':'traffic';
 const max=kind==='create'?30:kind==='join'?240:3000,start=Math.floor(now/60000)*60000;
 const ip=request.headers.get('cf-connecting-ip')||'unattributed';
 if(kind==='traffic'&&method==='GET'){
  // Az állapotlekérdezés a leggyakoribb kérés: ezt példányonként memóriában számoljuk, adatbázisírás nélkül.
  if(memoryWindow!==start){memoryWindow=start;memoryHits.clear();}
  if(memoryHits.size>20000)memoryHits.clear();
  const hits=(memoryHits.get(ip)||0)+1;memoryHits.set(ip,hits);
  if(hits>max)return json({error:'Túl sok kérés. Rövidesen próbáld újra.',retryAfter:Math.ceil((start+60000-now)/1000)},429,{'retry-after':String(Math.ceil((start+60000-now)/1000))});
  return null;
 }
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip))),n=>n.toString(16).padStart(2,'0')).join('');
 const row=await env.DB.prepare('INSERT INTO quiz_api_limits(bucket,hits,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits').bind(kind+':'+start+':'+hash,start+60000).first();
 if(row.hits>max)return json({error:'Túl sok kérés. Rövidesen próbáld újra.',retryAfter:Math.ceil((start+60000-now)/1000)},429,{'retry-after':String(Math.ceil((start+60000-now)/1000))});
 if(kind==='create')await env.DB.prepare('DELETE FROM quiz_api_limits WHERE bucket IN (SELECT bucket FROM quiz_api_limits WHERE expires_at<? LIMIT 50)').bind(now-300000).run();
 return null;
}

// Party Hub: public state never contains room credentials, answer keys or individual votes.
const hubTitles={...Object.fromEntries(Object.entries(festival).map(([id,[title]])=>[id,title])),quiz:'Tudáskvíz',picture:'Képes kvíz',...PARTY_GAMES};
const hubMinimum=game=>Object.hasOwn(festival,game)?2:['quiz','picture'].includes(game)?1:['bid','race'].includes(game)?2:3;
function hubPack(game,owner,hub,generation,displayHostId){
  const settings={kind:game,timeLimit:15,count:hub.rounds||10};
  if(game==='derby'&&!hub.count)hub.count=2;
  const pack=Object.hasOwn(festival,game)?
    {version:2,source:'festival',kind:game,scoring:'time1000',durationMs:30000,title:festival[game][0],refs:festivalDeck(game,Math.random,hub.rounds||10)}:
    Object.hasOwn(PARTY_GAMES,game)?partySpec(game,Math.random,settings.count):bankRound(settings,true);
  return {...pack,owner,displayHostId,settings,generation,serial:0,upcoming:[],queue:[],again:[],
    hub:{...hub,game,votes:{}}};
}
function teamMap(players,hub){
  const ordered=players.map(p=>p.id).sort();
  if(!hub.count)return {};
  // Seeded Fisher-Yates: the assignment survives reloads on every device.
  let seed=hub.seed;
  for(let i=ordered.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const j=seed%(i+1);
    [ordered[i],ordered[j]]=[ordered[j],ordered[i]];
  }
  return Object.fromEntries(ordered.map((id,i)=>[id,i%hub.count]));
}
function hubView(spec,view){
  const h=spec.hub,players=view.players,teams=teamMap(players,h);
  const completed=view.status==='finished';
  const round={game:h.game,points:{},scores:{},teams:[]};
  const award=(score,list)=>[10,7,5,3][list.filter(n=>n>score).length]??1;
  if(completed){
    for(const p of players){
      round.points[p.id]=award(p.score,players.map(x=>x.score));
      round.scores[p.id]=p.score;
    }
    const averages=Array.from({length:h.count},(_,i)=>{
      const members=players.filter(p=>teams[p.id]===i);
      return members.reduce((sum,p)=>sum+p.score,0)/Math.max(1,members.length);
    });
    round.teams=averages.map(score=>award(score,averages));
  }
  const history=completed?[...h.history,round]:h.history;
  const standings=players.map(p=>({name:p.name,team:teams[p.id],isYou:p.isYou,
    points:history.reduce((s,r)=>s+(r.points[p.id]||0),0),
    wins:history.filter(r=>r.points[p.id]===10).length,
    last:round.points[p.id]||0})).sort((a,b)=>b.points-a.points||b.wins-a.wins);
  const teamScores=Array.from({length:h.count},(_,i)=>({index:i,
    points:history.reduce((s,r)=>s+(r.teams[i]||0),0)})).sort((a,b)=>b.points-a.points);
  const options=Object.entries(hubTitles).map(([id,title])=>({id,title,min:hubMinimum(id),
    votes:Object.values(h.votes).filter(v=>v===id).length}));
  view.hub={game:h.game,options,standings,teamScores,ended:h.ended,plan:h.plan,rounds:h.rounds||10,rebusMode:h.rebusMode||'choice',
    voted:h.votes[view.you],history:history.map(r=>({game:r.game,
      winners:players.filter(p=>r.points[p.id]===10).map(p=>p.name),
      results:players.filter(p=>Object.hasOwn(r.points,p.id)).map(p=>({name:p.name,score:r.scores[p.id],points:r.points[p.id]}))}))};
  view.generation=spec.generation;
  if(view.party)view.revision+=spec.generation*1e9+spec.serial*100;
  return round;
}

async function hubAction({room,spec,player,host,displayId,payload,env,request,now,catalog}){
  const h=spec.hub,op=payload.op,game=payload.game;
  const lobby=room.status==='lobby',finished=room.status==='finished';
  if(!h||h.ended||(!lobby&&!finished)||payload.generation!==spec.generation)
    return fail('Az est közben továbblépett.',409);
  if(op!=='vote'&&!host)return fail('Ezt csak a házigazda teheti meg.',403);
  const db=env.DB;
  const people=(await db.prepare('SELECT id,name FROM players WHERE room_code=? AND id<>?').bind(room.code,displayId).all()).results;
  const guard='code=? AND status=? AND question_order=? AND (SELECT COUNT(*) FROM players WHERE room_code=? AND id<>?)=?';
  const args=[room.code,room.status,room.question_order,room.code,displayId,people.length];
  let next={...spec,serial:spec.serial+1},reset=false;
  if(op==='vote'){
    if(player.id===displayId||typeof game!=='string'||!Object.hasOwn(hubTitles,game)||people.length<hubMinimum(game))
      return fail('Erre a játékra most nem szavazhatsz.',409);
    // Different phones can vote at once. Only update this player's field.
    const ballot=await db.prepare(`UPDATE rooms SET question_order=json_set(question_order,
      ?,?, '$.serial', json_extract(question_order,'$.serial')+1)
      WHERE code=? AND status=? AND json_extract(question_order,'$.generation')=?
      AND json_extract(question_order,'$.hub.ended')=0
      AND json_extract(question_order,'$.closedAt') IS NULL`)
      .bind('$.hub.votes."'+player.id+'"',game,room.code,room.status,spec.generation).run();
    if(!changed(ballot))return fail('A szavazás már lezárult.',409);
    return handle(new Request(new URL('/api/rooms/'+room.code,request.url),{headers:request.headers}),env,now,catalog);
  }else if(op==='teams'){
    if(!lobby||h.game==='derby'&&!payload.count||![0,2,3,4].includes(payload.count)||h.history.length&&payload.count!==h.count)
      return fail('A csapatok száma csak az est kezdetén állítható.',409);
    h.count=payload.count;h.seed=crypto.getRandomValues(new Uint32Array(1))[0];
  }else if(op==='end'&&finished){
    h.ended=true;
  }else if(op==='switch'){
    if(typeof game!=='string'||!Object.hasOwn(hubTitles,game)||finished&&h.history.length>=11)
      return fail('Legfeljebb 12 játék fér egy bajnokságba.',409);
    if(finished){
      const response=await handle(new Request(new URL('/api/rooms/'+room.code,request.url),{headers:request.headers}),env,now,catalog);
      if(!response.ok)return response;
      const view=await response.json();
      if(view.status!=='finished'||view.generation!==spec.generation)return fail('Már új játék indult.',409);
      h.history.push(hubView(spec,view));
      if(h.plan.length)h.plan.shift();
    }
    h.plan[0]=game;
    next=hubPack(game,spec.owner,h,spec.generation+1,displayId);
    reset=true;
  }else return fail('Ismeretlen vagy lezárt művelet.',409);
  const batch=[];
  if(reset)batch.push(db.prepare('DELETE FROM answers WHERE room_code=? AND EXISTS (SELECT 1 FROM rooms WHERE '+guard+')').bind(room.code,...args));
  batch.push(db.prepare('UPDATE rooms SET question_order=?'+(reset?",status='lobby',round=0,round_started=0":'')+' WHERE '+guard).bind(JSON.stringify(next),...args));
  const result=await db.batch(batch);
  if(!changed(result.at(-1)))return fail('A szoba változott, próbáld újra.',409);
  return handle(new Request(new URL('/api/rooms/'+room.code,request.url),{headers:request.headers}),env,now,catalog);
}
