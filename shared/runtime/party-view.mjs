// Társasjáték-szobák nézete: Ki a legvalószínűbb, Hazugságvadász, Licit-kvíz, Rajzolj és találd ki.
import {esc, button} from './ui.mjs';

const number = value => Number(value).toLocaleString('hu-HU');
const names = list => list.map(esc).join(', ');

function vote(p, state, avatar, reveal, display) {
  if (reveal) return `<h2 class="party-sub">${p.result[0]?.count ? 'A társaság szerint: ' + esc(p.result[0].name) : 'Senki nem szavazott.'}</h2><ul class="party-bars">${p.result.map(r => `<li${r.count && r.count === p.result[0].count ? ' class="top"' : r.count ? '' : ' class="none"'}>${avatar(r.avatar)}<span>${esc(r.name)}</span><strong>${r.count} szavazat</strong></li>`).join('')}</ul>`;
  return `<div class="party-people">${p.options.map((o, i) => `<button class="party-person${p.mine === i ? ' chosen' : ''}" data-action="party-pick" data-value="${i}"${display || state.answered ? ' disabled' : ''}>${avatar(o.avatar)}<span>${esc(o.name)}</span></button>`).join('')}</div>`;
}
function write(p, state, display) {
  if (display) return '<p class="party-wait">Mindenki a telefonján ír egy hihető hamis választ.</p>';
  if (state.answered) return `<p class="party-wait">Beküldve: <strong>${esc(p.mine || '')}</strong>. Várjuk a többieket!</p>`;
  return `<form id="party-form" class="party-form"><label class="field">Írj egy hihető, de hamis választ<input name="value" maxlength="60" required autocomplete="off" enterkeyhint="send"></label><button type="submit" class="primary">Beküldöm</button></form>`;
}
function pick(p, state, reveal, display) {
  if (reveal) return `<ul class="party-options">${p.result.map(o => `<li class="${o.truth ? 'truth' : 'lie'}"><strong>${esc(o.text)}</strong><small>${o.truth ? '✓ Ez az igazság' : 'Írta: ' + names(o.authors)}${o.pickedBy.length ? ' · ' + (o.truth ? 'Eltalálta: ' : 'Bedőlt: ') + names(o.pickedBy) : ''}</small></li>`).join('')}</ul>`;
  return `<div class="party-options">${p.options.map((o, i) => `<button class="party-option${p.mine === i ? ' chosen' : ''}" data-action="party-pick" data-value="${i}"${display || state.answered || o.own ? ' disabled' : ''}>${esc(o.text)}${o.own ? '<small>a te hazugságod</small>' : ''}</button>`).join('')}</div>`;
}
function bid(p, state, reveal, display) {
  const unit = p.unit ? ' ' + esc(p.unit) : '';
  if (reveal) return `<h2 class="party-sub">A helyes válasz: ${number(p.truth)}${unit}</h2><ul class="party-bars">${p.result.map((r, i) => `<li${r.off === p.result[0].off ? ' class="top"' : ''}><span>${esc(r.name)}</span><span>${number(r.value)}${unit} · ${r.wager}× tét</span><strong>${r.off ? number(r.off) + ' eltérés' : 'telitalálat'}</strong></li>`).join('') || '<li>Senki nem tippelt.</li>'}</ul>`;
  if (display) return '<p class="party-wait">Tippeljetek és tegyetek tétet a telefonon.</p>';
  if (state.answered) return `<p class="party-wait">A tipped: <strong>${number(p.mine?.v ?? 0)}${unit}</strong> · ${p.mine?.w ?? 1}× tét. Várjuk a többieket!</p>`;
  return `<form id="party-form" class="party-form"><label class="field">A tipped${unit ? ' (' + esc(p.unit) + ')' : ''}<input name="value" type="number" inputmode="numeric" min="0" max="1000000000" step="1" required autocomplete="off"></label><fieldset class="party-wager"><legend>Tét · a legközelebbi tipp nyer</legend>${[[1, 'Biztos · +300, nincs veszteség'], [2, 'Merész · +600 vagy −100'], [3, 'Mindent bele · +900 vagy −200']].map(([w, label]) => `<label><input type="radio" name="wager" value="${w}"${w === 1 ? ' checked' : ''}> ${w}× ${label}</label>`).join('')}</fieldset><button type="submit" class="primary">Tippelek</button></form>`;
}
function race(p, state, reveal, display) {
  if (reveal) return `<h2 class="party-sub">${p.winner ? 'A leggyorsabb: ' + esc(p.winner) : 'Senki nem találta el.'}</h2><ul class="party-options party-compact">${p.options.map((o, i) => `<li class="${i === p.correct ? 'truth' : 'lie'}"><strong>${esc(o)}</strong>${i === p.correct ? '<small>✓ Helyes válasz</small>' : ''}</li>`).join('')}</ul>${p.wrong.length ? `<p class="muted">Elsiette (−50 pont): ${names(p.wrong)}</p>` : ''}`;
  return `<div class="party-options">${p.options.map((o, i) => `<button class="party-option${p.mine === i ? ' chosen' : ''}" data-action="party-pick" data-value="${i}"${display || state.answered ? ' disabled' : ''}>${esc(o)}</button>`).join('')}</div>`;
}
function draw(p, state, reveal, display, missed) {
  const canvas = `<canvas class="party-canvas" id="party-canvas" width="600" height="600" aria-label="${p.drawing ? 'Rajzvászon' : esc(p.drawer) + ' rajza'}"></canvas>`;
  const found = `<p class="muted" id="party-found">${p.found.length ? 'Kitalálta: ' + names(p.found) : 'Még senki nem találta ki.'}</p>`;
  if (reveal) return `<h2 class="party-sub">A megfejtés: ${esc(p.word)}</h2>${canvas}${found}`;
  if (p.drawing) return `<h2 class="party-sub">Rajzold le: ${esc(p.word)}</h2>${canvas}<div class="row">${button('Törlés', 'party-clear', 'secondary')}</div>${found}`;
  const hint = `<p class="party-wait">${esc(p.drawer)} rajzol · ${p.length} betű</p>`;
  if (display) return hint + canvas + found;
  return hint + canvas + (state.answered ? '<p class="party-wait"><strong>Eltaláltad!</strong> Várjuk a többieket.</p>' : `<form id="party-form" class="party-form party-guess"><label class="field">Mi ez?<input name="value" maxlength="40" required autocomplete="off" autocapitalize="none" enterkeyhint="send"></label><button type="submit" class="primary">Tipp</button></form>${missed ? '<p class="error" role="status">Nem ez az. Próbáld újra!</p>' : ''}`) + found;
}

export function partyBody(state, {avatar, missed = false}) {
  const p = state.party, reveal = state.status === 'reveal', display = state.role === 'display';
  const body = p.type === 'vote' ? vote(p, state, avatar, reveal, display) : p.type === 'write' ? write(p, state, display) : p.type === 'pick' ? pick(p, state, reveal, display) : p.type === 'number' ? bid(p, state, reveal, display) : p.type === 'race' ? race(p, state, reveal, display) : draw(p, state, reveal, display, missed);
  const hint = {vote: 'Szavazz valakire a társaságból!', write: 'Hazugságvadász · tévesszétek meg egymást', pick: 'Melyik az igazság?', number: 'Becsüld meg!', race: 'Villámkör · csak a leggyorsabb helyes válasz ér pontot', draw: ''}[p.type];
  return `<section class="game-question party-question"><div class="row"><span class="eyebrow">${esc(p.category || hint)}</span>${!reveal && state.durationMs > 0 ? '<span class="game-timer" id="room-timer" aria-hidden="true"></span>' : ''}</div>${p.prompt ? `<h1 id="room-question-title">${esc(p.prompt)}</h1>` : ''}</section><div class="party-body">${body}</div>`;
}

function paint(canvas, strokes) {
  const c = canvas.getContext('2d'), k = canvas.width / 1000;
  c.clearRect(0, 0, canvas.width, canvas.height); c.fillStyle = '#fffaf2'; c.fillRect(0, 0, canvas.width, canvas.height);
  c.strokeStyle = '#2c213a'; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const s of strokes) { c.beginPath(); c.moveTo(s[0] * k, s[1] * k); if (s.length === 2) c.lineTo(s[0] * k + .1, s[1] * k + .1); for (let i = 2; i < s.length; i += 2) c.lineTo(s[i] * k, s[i + 1] * k); c.stroke(); }
}

// A rajzoló helyi vonásai a saját vásznán azonnal látszanak; a szerverre részletekben mennek fel.
export function createSketch(send) {
  let round = -1, strokes = [], pending = [], current = null, clear = false, sending = false;
  const reset = r => { round = r; strokes = []; pending = []; current = null; clear = false; };
  const point = (canvas, e) => { const r = canvas.getBoundingClientRect(); return [Math.max(0, Math.min(1000, Math.round((e.clientX - r.left) / r.width * 1000))), Math.max(0, Math.min(1000, Math.round((e.clientY - r.top) / r.height * 1000)))]; };
  function bind(root, state) {
    const canvas = root.querySelector('#party-canvas'), p = state.party; if (!canvas || !p) return;
    if (!p.drawing || state.status !== 'question') { paint(canvas, p.strokes || []); return; }
    if (round !== state.round) { reset(state.round); strokes = (p.strokes || []).map(s => [...s]); }
    paint(canvas, strokes);
    const finish = () => { if (!current) return; pending.push(current); current = null; };
    canvas.addEventListener('pointerdown', e => { e.preventDefault(); canvas.setPointerCapture?.(e.pointerId); current = point(canvas, e); strokes.push(current); paint(canvas, strokes); });
    canvas.addEventListener('pointermove', e => { if (!current) return; e.preventDefault(); const [x, y] = point(canvas, e), n = current.length; if (Math.abs(x - current[n - 2]) + Math.abs(y - current[n - 1]) < 6) return;
      if (n >= 120) { pending.push(current); current = [current[n - 2], current[n - 1]]; strokes.push(current); }
      current.push(x, y); paint(canvas, strokes); });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(type, finish);
  }
  function refresh(root, state) {
    const p = state?.party; if (!p || p.type !== 'draw') return;
    const canvas = root.querySelector('#party-canvas'), found = root.querySelector('#party-found');
    if (canvas && !(p.drawing && state.status === 'question')) paint(canvas, p.strokes || []);
    if (found) found.textContent = p.found.length ? 'Kitalálta: ' + p.found.join(', ') : 'Még senki nem találta ki.';
  }
  function wipe(root) { strokes = []; pending = []; current = null; clear = true; const canvas = root.querySelector('#party-canvas'); if (canvas) paint(canvas, strokes); }
  async function flush(state) {
    if (sending || !state?.party?.drawing || state.status !== 'question' || round !== state.round || (!pending.length && !clear)) return;
    const batch = []; let size = 0;
    while (pending.length && size + pending[0].length * 4 < 3000) { size += pending[0].length * 4; batch.push(pending.shift()); }
    const wasClear = clear; clear = false; sending = true;
    try { await send({strokes: batch, ...(wasClear ? {clear: true} : {})}); } catch { pending.unshift(...batch); if (wasClear) clear = true; } finally { sending = false; }
  }
  return {bind, refresh, wipe, flush};
}
