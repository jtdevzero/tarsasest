import { esc } from '../runtime/ui.mjs';

export const names = ['● Narancs', '◆ Kék', '▲ Zöld', '★ Lila'];
const modes = ['Mondd körül!', 'Mutogasd!'];
const marks = ['Szó', 'Jel'];
const button = (action, label, team) =>
  `<button data-action="${action}" ${team === undefined ? '' : 'data-team="' + team + '"'}>${label}</button>`;

export function setup() {
  return `<details><summary>Gyors játék és pályás játék szabályai</summary><p>Gyors játékban két csapat gyűjt találatokat. A pályán az előadó dob, a célmező szabja meg a feladatot: a Jel mezőn mutogass, a Szó mezőn írd körül a feladványt. Találatkor a megfejtő csapat lép, passznál vagy lejáratkor mindenki marad. Nyílt körben minden csapat tippelhet, a házigazda dönt a tévén. A célba érő nyer. Csapatonként nyolc kör után a legmesszebb álló csapat nyer. Megosztott első helyen döntetlen.</p></details>
  <fieldset><legend>Pályás játék</legend><label>Csapatok száma<select id="count"><option>2</option><option>3</option><option>4</option></select></label><label>Köridő<select id="seconds"><option>30</option><option selected>45</option><option>60</option></select> másodperc</label>${button('boardroom', 'Pályás szobát nyitok')}</fieldset><p>Gyors játék · két csapat</p>`;
}

function track(s) {
  const tiles = Array.from({ length: s.finish + 1 }, (_, n) => {
    const title = !n ? 'START' : n === s.finish ? 'CÉL' : String(n);
    const pawns = s.scores
      .map((pos, i) =>
        pos === n
          ? `<b class="pawn p${i}" aria-label="${names[i]}">${names[i][0]}</b>`
          : '',
      )
      .join('');
    return `<li class="${n && n % 3 === 0 ? 'open' : ''} ${s.target === n ? 'target' : ''}"><strong>${title}</strong><small>${n ? (n % 3 === 0 ? 'Nyílt · ' : '') + marks[n % 2] : 'Indulás'}</small><span>${pawns}</span></li>`;
  });
  return `<ol class="track" aria-label="Játékpálya">${tiles.join('')}</ol>`;
}

export function boardGame(s) {
  const tv = s.role === 'tv';
  const teams = names.slice(0, s.count);
  const presenter = s.players.find((p) => p.id === s.presenter);
  const mine = presenter?.id === s.you;
  const roster = teams
    .map((name, i) => {
      const members = s.players.filter((p) => p.team === i);
      return `<section><strong class="p${i}">${name}</strong><div>${s.phase === 'lobby' ? members.map((p) => esc(p.name)).join(', ') || 'Még üres' : s.scores[i] + ' / ' + s.finish}</div></section>`;
    })
    .join('');
  if (s.phase === 'lobby') {
    const enough = teams.every(
      (_, i) => s.players.filter((p) => p.team === i).length >= 2,
    );
    const own = s.players.find((p) => p.id === s.you);
    return `<h1>Szobakód <span id="code">${s.code}</span></h1><p>${s.count} csapat · ${s.seconds} mp · legalább két játékos csapatonként</p><div class="standings">${roster}</div>${tv ? (enough ? button('start', 'Meccs indítása') : 'Várjuk a csapattagokat.') : '<h2>Válassz csapatot!</h2><p>Csapatod: ' + names[own.team] + '</p><div class="row">' + teams.map((t, i) => button('team', t, i)).join('') + '</div>'}`;
  }
  const leaders = teams.filter((_, i) => s.scores[i] === Math.max(...s.scores));
  let title,
    controls = '';
  if (s.phase === 'finished') {
    title =
      leaders.length > 1
        ? 'Döntetlen! ' + leaders.join(' és ')
        : leaders[0] + ' nyert!';
    controls = tv
      ? button('rematch', 'Visszavágó ugyanitt')
      : 'Várjuk a visszavágót.';
  } else if (s.phase === 'summary') {
    title = 'Kör vége';
    controls =
      (s.winner != null
        ? names[s.winner] + ' lépett.'
        : s.passes
          ? 'Passz. Mindenki marad.'
          : 'Lejárt az idő. Mindenki marad.') +
      (tv ? button('next', 'Következő előadó') : '');
  } else {
    title =
      s.phase === 'roll'
        ? 'Dobás következik'
        : (s.open ? 'Nyílt kör · ' : '') + modes[s.target % 2];
    if (s.phase === 'roll')
      controls = mine ? button('roll', 'Dobok a kockával') : 'Az előadó dob.';
    if (s.phase === 'ready')
      controls = mine
        ? button('begin', 'Kártya és óra indítása')
        : 'Az előadó indítja az órát.';
    if (s.phase === 'playing') {
      controls = '<div>Hátralévő idő <b id="clock"></b> mp</div>';
      if (mine)
        controls +=
          `<h2 class="card">${esc(s.card)}</h2>` +
          (s.open ? '' : button('hit', 'Találat')) +
          button('pass', 'Passz');
      if (s.open)
        controls +=
          '<p>Minden csapat tippelhet. A házigazda választ a tévén.</p>' +
          (tv
            ? '<div class="row">' +
              teams
                .map((t, i) => button('award', t + ' fejtette meg', i))
                .join('') +
              '</div>'
            : '');
    }
  }
  return `<div class="game"><p>${s.turn}/${s.total}. kör · ${names[s.team]} · Előadó: ${esc(presenter.name)}</p><h1>${title}</h1>${s.die ? '<div class="dice"><b>' + ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][s.die] + '</b> Dobás: ' + s.die + ' · Célmező: ' + s.target + '</div>' : ''}<div class="controls">${controls}</div><div class="standings">${roster}</div>${tv ? track(s) : ''}</div>`;
}
