import {cover} from './covers.mjs';
const qr = '<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M2 2h7v7H2zM15 2h7v7h-7zM2 15h7v7H2zM14 13v5h4v4m3-9v4m-8 4h2m5 0h3"/></svg>';

export function nexusHome(room,live=false) {
  return `<section class="nx-start">
    <h1>Indulhat<br>az este?</h1>
    <div class="nx-dice" aria-hidden="true"></div>
    <div class="nx-actions">
      <button class="nx-cta" data-menu><span aria-hidden="true">▶︎</span> Játsszunk!</button>
      <a class="nx-join" href="#join-online">${qr} Csatlakozás kóddal</a>
      ${room?'<a class="nx-return" href="#play-online">Vissza a szobába →</a>':''}

    </div>
  </section>
  <section class="nx-menu" aria-labelledby="nx-title">
    <h2 tabindex="-1" id="nx-title">Mit játszunk?</h2>
    <a class="nx-party" href="#games"><strong>Parti</strong><span>Játékot választok →</span></a>
    <a class="nx-cup" href="#arena">Kvízaréna</a>
    <a class="nx-love" href="#pair">Páros est</a>
  </section>
  <div class="shelf59">
    <div class="family59">
      <a href="#activity">${cover('activity-hub')}<span><b>Activity</b>Gyors játék · Táblás verseny · 18+</span></a>
      ${live?'<a class="live59" href="shared/activity-live/">Activity Live megnyitása</a>':''}
    </div>
    <a href="#ultimate">${cover('fest-casebook')}<span><b>10 játék offline</b>Nyomozás, rejtvények és kalandok</span></a>
    <a href="#table">${cover('table-1')}<span><b>8 asztali játék</b>Vaklicit, Rajztelefon és társai</span></a>
    <a href="#seven">${cover('fest-vault')}<span><b>Kalandok és stratégia</b>Térkapuk, ügytár és 8 stratégiai játék</span></a>
  </div>
  <section class="night59">
    <h2>Az este szervezése</h2>
    <div>
      <a href="#planner">Esttervező</a><a href="#party5">Játékmester</a>
      <a href="#league">Esti bajnokság</a><a href="#play-online">${room?'Szoba megnyitása':'Szobát indítok'}</a>
      <a href="#hub/stage/quiz,race,draw">Gyors bajnokság</a><a href="#random">Lepj meg!</a>
    </div>
  </section>`;
}

export const featured = `<section class="nx-feature">
  <span>Kiemelt játék</span><h2>Nyomozós est</h2>
  <div class="row"><a class="nx-cta" href="#solo/casebook">Játsszunk!</a>
  <a class="nx-join" href="#hub/phones/casebook">Több telefon</a></div>
</section>`;
