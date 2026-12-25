const qr = '<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M2 2h7v7H2zM15 2h7v7h-7zM2 15h7v7H2zM14 13v5h4v4m3-9v4m-8 4h2m5 0h3"/></svg>';

export function nexusHome(room) {
  return `<section class="nx-start">
    <h1>Indulhat<br>az este?</h1>
    <div class="nx-dice" aria-hidden="true"></div>
    <div class="nx-actions">
      <button class="nx-cta" data-menu><span aria-hidden="true">▶︎</span> Játsszunk!</button>
      <a class="nx-join" href="#join-online">${qr} Csatlakozás kóddal</a>
      ${room?'<a class="nx-return" href="#play-online">Vissza a szobába →</a>':''}
      <a class="nx-plan" href="#planner">Esttervező <span aria-hidden="true">→</span></a>
    </div>
  </section>
  <section class="nx-menu" aria-labelledby="nx-title">
    <h2 tabindex="-1" id="nx-title">Mit játszunk?</h2>
    <a class="nx-party" href="#games"><strong>Parti</strong><span>Játékot választok →</span></a>
    <a class="nx-host" href="#play-online">${room?'Szoba megnyitása':'Szobát indítok'} <span aria-hidden="true">→</span></a>
    <a class="nx-cup" href="#arena">Kvízaréna</a>
    <a class="nx-love" href="#pair">Páros est</a>
  </section>
  <div class="duo4"><a href="#activity"><b>Activity</b><span>Egyszerű szavak · egy telefon →</span></a><a href="#league"><b>Esti bajnokság</b><span>Profilok, pontok és trófeák →</span></a></div>`;
}

export const featured = `<section class="nx-feature">
  <span>Kiemelt játék</span><h2>Nyomozós est</h2>
  <div class="row"><a class="nx-cta" href="#solo/casebook">Játsszunk!</a>
  <a class="nx-join" href="#hub/phones/casebook">Több telefon</a></div>
</section>`;
