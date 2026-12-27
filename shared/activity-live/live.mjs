import {joinCode,display,drawing,syncDrawing} from './studio.mjs';
import { activityRequest } from './request.mjs';
import { esc } from '../runtime/ui.mjs';

import { setup, boardGame } from './track.mjs';

const board = document.querySelector('#board'),
  notice = document.querySelector('#notice');
const key = 'tarsasest.activity.session.v1',
  teams = ['Narancs', 'Kék'];
let session = null,
  state = null,
  busy = false,
  polling = false,
  clockOffset = 0,
  redraw = false;
try {
  session = JSON.parse(localStorage.getItem(key));
} catch {}
let incoming=new URLSearchParams(location.search).get('room');
if(incoming&&incoming!==session?.code)session=null;
const button = (id, label) =>
  `<button type="button" data-action="${id}">${label}</button>`;
function entry() {
  board.innerHTML = `<h1>Activity Live</h1><p><a href="#belepes">Belépés telefonról ↓</a></p><p>A TV mutatja a táblát. A titkos feladványt csak az előadó telefonja kapja meg.</p><label>Feladványok<select id="activity-level"><option value="normal">Eredeti</option><option value="easy">Egyszerű · rövid szavak és mozdulatok</option></select></label>${setup()}${button('create', 'Szobát nyitok a TV-n')}<form id="belepes"><h2>Belépés telefonról</h2><label>Szobakód<input name="code" maxlength="6" minlength="6" required autocapitalize="characters"></label><label>Játékosnév<input name="name" maxlength="24" required autocomplete="nickname"></label><button type="submit">Csatlakozom</button></form>`;
  if(/^[A-HJ-NP-Z2-9]{6}$/.test(incoming)){
    board.querySelector('[name=code]').value=incoming;
    board.querySelector('#belepes').scrollIntoView();
  }
}
function scoreboard(s) {
  return (
    '<div class="score">' +
    teams
      .map(
        (t, i) =>
          `<section><strong>${t}</strong><p><b>${s.scores[i]}</b> pont</p><p>${
            s.players
              .filter((p) => p.team === i)
              .map((p) => esc(p.name))
              .join(', ') || 'Várjuk a játékosokat'
          }</p></section>`,
      )
      .join('') +
    '</div>'
  );
}
function render() {
  const s = state,
    tv = s.role === 'tv',
    self = s.players.find((p) => p.id === s.you);
  const active = s.players.find((p) => p.id === s.presenter),
    presenting = active && active.id === s.you;
  let content;
  if (s.board) content = boardGame(s);
  else if (s.phase === 'lobby') {
    content = `<h1>Szobakód <span id="code">${esc(s.code)}</span></h1><p>A telefonokon nyissátok meg az Activity Live-ot, és írjátok be a kódot.</p>${scoreboard(s)}${tv ? (s.players.length >= 4 && s.players.length % 2 === 0 ? button('start', 'Meccs indítása') : '<p>Két egyforma csapatra várunk, legalább két-két játékossal.</p>') : '<p>A TV-ről indul a meccs.</p>'}`;
  } else if (s.phase === 'finished') {
    const title =
      s.scores[0] === s.scores[1]
        ? 'Döntetlen!'
        : teams[Number(s.scores[1] > s.scores[0])] + ' csapat nyert!';
    content = `<p>Végeredmény</p><h1>${title}</h1>${scoreboard(s)}${tv ? button('rematch', 'Visszavágó ugyanitt') : '<p>A TV-ről indítható visszavágó.</p>'}`;
  } else {
    const mode = s.mode === 'mime' ? 'Mutogasd!' : 'Mondd körül!';
    let controls = '';
    if (s.phase === 'ready')
      controls = presenting
        ? button('begin', 'Készen állok · kártya felfedése')
        : 'Az előadó a telefonjáról indítja az órát.';
    if (s.phase === 'playing') {
      controls = '<p>Hátralévő idő <b id="clock"></b> mp</p>';
      if (presenting)
        controls += `<h2 class="card">${esc(s.card)}</h2><div class="row">${button('hit', 'Találat +1')}${button('pass', 'Passz')}${button('end', 'Kör lezárása')}</div>`;
      else
        controls += tv
          ? 'Figyeljétek az előadót!'
          : self.team === s.team
            ? 'A ti csapatotok találgat.'
            : 'Most a másik csapat találgat.';
    }
    if (s.phase === 'summary')
      controls = `<h2>Kör vége</h2><p>${s.hits} találat · ${s.passes} passz</p>${tv ? button('next', 'Következő előadó') : 'A következő kört a TV-ről indítjátok.'}`;
    content = `<p>${s.turn}. / ${s.total}. kör · ${teams[s.team]} csapat</p><h1>${mode}</h1><h2>Előadó: ${esc(active.name)}</h2><p>${s.mode === 'mime' ? 'Szavak és hangok nélkül mutasd meg.' : 'Írd körül a kifejezést a benne szereplő szavak nélkül.'}</p>${controls}${scoreboard(s)}`;
  }
  const focused = document.activeElement?.dataset.action;
  if (s.phase === 'finished')
    content += button('newroom', 'Másik szobához lépek');
  board.innerHTML = content;
  if(tv&&s.phase==='lobby')joinCode(board,s.code);
  if(s.world){display(board,s);drawing(board,s,api)}
  if (focused) {
    const controls = [...board.querySelectorAll('button')];
    (controls.find((b) => b.dataset.action === focused) || controls[0])?.focus({
      preventScroll: true,
    });
  }
  tick();
}
const api = (path, body) => activityRequest(path, body, session);
let failures = 0, retryAt = 0;
function resetRetry() {
  failures = 0;
  retryAt = 0;
}
function accept(next) {
  resetRetry();
  if (state && next.revision < state.revision) return;
  clockOffset = next.serverTime - Date.now();
  if (state && next.revision === state.revision && !redraw){
    if(next.inkVersion>state.inkVersion){syncDrawing(board,next);state.inkVersion=next.inkVersion}
    return;
  }
  if(next.presenter===next.you&&next.presenter!==state?.presenter&&['roll','ready'].includes(next.phase))navigator.vibrate?.([100,60,130]);
  redraw = false;
  state = next;
  render();
}
async function refresh() {
  if (!session || busy || polling || document.hidden) return;
  if (!navigator.onLine || Date.now() < retryAt) return;
  polling = true;
  const current = session;
  try {
    const next = await api('/' + current.code);
    if (current !== session) return;
    accept(next);
    notice.textContent = '';
  } catch (e) {
    if (current !== session) return;
    retryAt = Date.now() + Math.min(15000, 800 * 2 ** Math.min(++failures, 5));
    if (e.status === 401 || e.status === 404) {
      session = null;
      state = null;
      try {
        localStorage.removeItem(key);
      } catch {}
      entry();
    }
    notice.textContent = e.message || 'A szoba nem elérhető.';
  } finally {
    polling = false;
  }
}
async function send(action, data = {}) {
  if (busy) return;
  if (action === 'newroom') {
    try {
      localStorage.removeItem(key);
    } catch {}
    session = null;
    state = null;
    history.replaceState(null,'',location.pathname);incoming=null;
    notice.textContent = '';
    entry();
    return;
  }
  busy = true;
  // Prevent a second tap (especially End after Pass) before the new revision arrives.
  const pending = board.querySelectorAll('button:enabled');
  for (const control of pending) control.disabled = true;
  const revision = state?.revision;
  try {
    if (action === 'create' || action === 'join') {
      const result = await api(
        action === 'create'
          ? ''
          : '/' + encodeURIComponent(data.code) + '/join',
        action === 'create' ? {...data,level:board.querySelector('#activity-level').value} : data,
      );
      session = result;
      try {
        localStorage.setItem(key, JSON.stringify(result));
      } catch {}
      accept(await api('/' + session.code));
    } else
      accept(
        await api('/' + session.code + '/' + action, { ...data, revision }),
      );
    notice.textContent = '';
  } catch (e) {
    notice.textContent = e.message;
  } finally {
    busy = false;
    for (const control of pending) if (control.isConnected) control.disabled = false;
    tick();
  }
}
function tick() {
  const clock = document.querySelector('#clock');
  if (!clock) return;
  const left = Math.max(
    0,
    Math.ceil((state.deadline - Date.now() - clockOffset) / 1000),
  );
  clock.textContent = left;
  clock.classList.toggle('urgent', left <= 5);
  if (!left) {
    board.querySelector('.card')?.remove();
    board.querySelectorAll('button').forEach((b) => (b.disabled = true));
  }
}
board.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  send('join', {
    code: String(data.get('code')).trim().toUpperCase(),
    name: data.get('name'),
  });
});
board.addEventListener('click', (e) => {
  const b = e.target.closest('[data-action]');
  if (!b) return;
  if(['minus','plus'].includes(b.dataset.action)){
    send('adjust',{team:Number(b.dataset.team),delta:b.dataset.action==='minus'?-1:1});
  }else if (b.dataset.action === 'boardroom') {
    send('create', {
      variant: 'board',
      ...(board.querySelector('#distance').value==='18'?{}:{world:board.querySelector('#world').value,finish:Number(board.querySelector('#distance').value)}),
      count: Number(board.querySelector('#count').value),
      seconds: Number(board.querySelector('#seconds').value),
    });
  } else
    send(
      b.dataset.action,
      b.hasAttribute('data-team') ? { team: Number(b.dataset.team) } : {},
    );
});
window.addEventListener('offline', () => {
  if (session) notice.textContent = 'Nincs kapcsolat. A belépésed megmaradt.';
});
window.addEventListener('online', () => {
  resetRetry();
  refresh();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) board.querySelector('.card')?.setAttribute('hidden', '');
  else {
    redraw = true;
    resetRetry();
    refresh();
  }
});
async function boot(){
 if(location.hostname==='jtdevzero.github.io'){
  try{
   const r=await fetch('https://tarsasest-kozos-kviz.turcsanyijozsef1002.workers.dev/api/activity/health',{cache:'no-store',signal:AbortSignal.timeout(6000)});
   if(!r.ok||(await r.json()).activity!==2)throw Error();
  }catch{
   board.innerHTML='<h1>Activity Live</h1><p>A szobaszerver most nem érhető el.</p><button id="retry">Újrapróbálás</button> <a href="../../#activity">Játék egy telefonon</a>';
   board.querySelector('#retry').onclick=()=>location.reload();return;
  }
 }
 if (session) {
  board.textContent = 'Kapcsolódás a szobához…';
  refresh();
} else entry();
setInterval(refresh, 800);
setInterval(tick, 250);
}
boot();

document.addEventListener('keydown', (e) => {
  if (
    !state ||
    state.role !== 'tv' ||
    !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)
  )
    return;
  const controls = [...document.querySelectorAll('a,button:not(:disabled)')];
  const forward = ['ArrowRight', 'ArrowDown'].includes(e.key);
  const index = controls.indexOf(document.activeElement);
  e.preventDefault();
  controls[
    (index + (forward ? 1 : -1) + controls.length) % controls.length
  ]?.focus();
});
