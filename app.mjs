import {audioControls,bindSound,soundtrack} from './shared/runtime/sound6.mjs';
import {releaseFeedback} from './shared/runtime/ui.mjs';
bindSound();
import {hue} from './shared/runtime/prism58.mjs';
import {director} from './shared/runtime/party5.mjs';
import {activity} from './shared/runtime/activity-table.mjs';
import {league} from './shared/runtime/league.mjs';
import {cover} from './shared/runtime/covers.mjs';
import {nexusHome,featured} from './shared/runtime/nexus.mjs';
import {additions,collection,localGame,initStudio} from './shared/runtime/ultimate.mjs';
import {planner,bindPlanner,recordLaunch} from './shared/runtime/planner.mjs';
import {readRoom} from './shared/core/room-client.mjs';
import {updateThemeColor} from './shared/core/theme.mjs';
import {activeQuizSummary,importedQuizSummaries} from './shared/core/save-index.mjs';
import {filterGames,launchURL} from './shared/core/catalog.mjs';
const content=document.querySelector('#content'),shell=document.querySelector('#shell');
document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();content.focus();content.scrollIntoView();});
const studio=initStudio();
const base=new URL('./',import.meta.url);
const newFilters=()=>({query:'',players:'',minutes:'',difficulty:'',mode:'',audience:'',type:''});
const clubFilters=newFilters(), pairFilters=newFilters();
let filters=clubFilters;
const onlineGames=[
 ['quiz','Tudáskvíz','Pontozott kérdések, választható témákkal.',1,'kvíz'],
 ['picture','Képes kvíz','Ismerjétek fel a képen látható személyt!',1,'kvíz'],
 ['poll','Társasági szavazás','Felnőtteknek szóló szavazás.',2,'szavazás'],
 ['party:likely','Ki a legvalószínűbb?','Szavazzatok egymásra!',3,'szavazás'],
 ['party:bluff','Hazugságvadász','Találj ki hihető válaszokat!',3,'blöff'],
 ['party:bid','Licit-kvíz','Becsülj és tegyél tétet!',2,'kvíz'],
 ['party:draw','Rajzolj és találd ki','Rajzolj a telefonodon, a többiek tippelnek.',3,'rajz'],
 ['party:race','Villámkör','A leggyorsabb helyes válasz nyer.',2,'gyorsaság']
].map(([kind,title,description,minPlayers,tag])=>({
 kind,id:'online-'+kind.replace(':','-'),title,description,minPlayers,maxPlayers:24,
 tags:[tag,'online'],mode:'online',product:'club',minutes:15,difficulty:'Könnyű',adult:kind==='poll'
}));
let games=[],preview=null,epoch=0,gameController=null,gameDisposer=null,pendingQuizImport=null;
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(text,href,kind='primary')=>`<a class="${kind}" href="${esc(href)}">${esc(text)}</a>`;
const notice=text=>{document.querySelector('#status').textContent=text;};
function theme(){try{return localStorage.getItem('tarsas.theme.v1')==='light'?'light':'dark';}catch{return 'light';}}
document.documentElement.dataset.theme=theme();
document.querySelector('#theme').addEventListener('click',()=>{
 const next=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;updateThemeColor();
 try{localStorage.setItem('tarsas.theme.v1',next);}catch{notice('A megjelenést most nem tudjuk megjegyezni.');}
});
function partyNames(){try{const names=JSON.parse(localStorage.getItem('tarsasest.players.v1'));return Array.isArray(names)?[...new Set(names.filter(n=>typeof n==='string'&&n.trim()&&n.length<=24).map(n=>n.trim()))].slice(0,24):[];}catch{return [];}}
function quickPicks(){const names=partyNames();return `<nav class="quick-picks" aria-label="Gyors játékválasztás"><button class="secondary" data-quick="two">Csak ketten</button><button class="secondary" data-quick="quick">Belefér 10 percbe</button><button class="secondary" data-quick="party">Hatfős társaság</button></nav>${names.length?`<section class="home-crew"><h2>A mai társaság</h2><p>${names.map(esc).join(' · ')}</p>${link('Névsor módosítása','#players','')}</section>`:''}`;}
function cards(items){return items.map(g=>`<a class="card" style="--tone:${hue(g.id)}" data-game="${esc(g.id)}" href="${esc(g.festival?(filters.mode==='online'?'#hub/phones/':'#solo/')+g.festival:g.kind?'#play-online/'+g.kind:g.product==='pair'&&['closer','radar'].includes(g.id)?'#play-'+g.id:launchURL(g,base))}">${cover(g.id)||(g.cover?`<img src="${esc(new URL(g.cover,base))}" alt="" loading="lazy" width="640" height="400">`:'')}<div class="card-body">${g.adult?'<span class="badge">18+ · felnőtt játék</span>':''}<span class="category-label">${esc(g.tags[0]||'Játék')}</span><h3>${esc(g.title)}</h3><p>${esc(g.description)}</p><div class="meta"><span>${g.minPlayers}–${g.maxPlayers} fő</span><span>${g.minutes} perc</span><span>${esc(g.difficulty)}</span></div><span class="launch">Játék indítása →</span></div></a>`).join('');}
content.addEventListener('click',event=>{
 if(!event.target.closest('[data-menu]'))return;
 const title=document.getElementById('nx-title');
 title.focus({preventScroll:true});
 title.scrollIntoView({block:'start'});
});
function home(pair=false){
 const picks=games.filter(g=>g.product===(pair?'pair':'club'));
 let room=null;try{if(!pair)room=readRoom(localStorage);}catch{}
 let saved=null;try{if(!pair)saved=activeQuizSummary(localStorage);}catch{}const intro=pair?`<section class="hero nx-pair">${cover('pair-banner')}<div class="hero-copy"><span class="eyebrow">Ma este ti ketten</span><h1>Egy lappal közelebb.</h1><p>Kevesebb képernyőidő. Több egymásra figyelés.</p><div class="row">${link('Húzzunk egy lapot','#play-closer')}${link('Játékot választunk','#pair-games','secondary')}</div></div></section>`:nexusHome(room,!location.hostname.endsWith('.github.io'));
 if(!pair)return `<div class="home59">${saved?`<section class="notice row"><div><strong>Vár egy félbemaradt kvíz.</strong><p>${saved.turn+1} / ${saved.total}. válasz · ${saved.players.map(esc).join(', ')}</p></div>${link('Folytatás →','#play-quiz')}</section>`:''}${intro}${quickPicks()}</div>`;
 return `${intro}<div class="under">${link('Összes páros játék →','#pair-games','')}${link('Lepj meg!', '#random','')}</div><section class="section"><h2>A saját tempótokban</h2><p>Alapcsomaggal is kezdhettek. Az intim témákhoz külön beleegyezés kell.</p></section><div class="grid">${cards(picks.slice(0,6))}</div>`;
}
function options(values,value){return values.map(([v,label])=>`<option value="${esc(v)}"${String(v)===String(value)?' selected':''}>${esc(label)}</option>`).join('');}
function library(pair=false){filters=pair?pairFilters:clubFilters;if(filters.type&&![...games,...onlineGames,...additions].some(g=>g.product===(pair?'pair':'club')&&g.tags.includes(filters.type)))filters.type='';return `${pair?'':featured+'<div class="row"><a class="secondary" href="#seven">Kalandok és stratégia</a><a class="secondary" href="#table">8 asztali játék</a><a class="secondary" href="#activity">Activity</a><a class="secondary" href="#league">Esti bajnokság</a></div>'}<section class="section"><span class="eyebrow">${pair?'Kettesben':'A klub játéktára'}</span><h1>${pair?'Milyen közel ma este?':'Ma miben vagytok benne?'}</h1><p>Válasszatok létszámot, időt és hangulatot.</p></section><div class="filters"><label class="field">Keresés<input id="query" type="search" value="${esc(filters.query)}" placeholder="Játék neve vagy hangulata"></label><label>Létszám<select data-filter="players">${options([['','Bármennyi'],[1,'Egyedül'],[2,'2 fő'],[4,'4 fő'],[6,'6 fő'],[8,'8 fő']],filters.players)}</select></label><label>Legfeljebb ennyi idő<select data-filter="minutes">${options([['','Bármennyi'],[10,'10 perc'],[15,'15 perc'],[20,'20 perc']],filters.minutes)}</select></label><label>Hangulat vagy játéktípus<select data-filter="type">${options([['','Mindegy'],...[...new Set([...games,...onlineGames,...additions].filter(g=>g.product===(pair?'pair':'club')).flatMap(g=>g.tags))].sort().map(t=>[t,t])],filters.type)}</select></label><details class="catalog-extra"${filters.difficulty||filters.mode||filters.audience?' open':''}><summary>További szűrők</summary><div class="filters"><label>Nehézség<select data-filter="difficulty">${options([['','Mindegy'],['Könnyű','Könnyű'],['Közepes','Közepes'],['Összetettebb','Összetettebb']],filters.difficulty)}</select></label><label>Tartalom<select data-filter="audience">${options([['','Összes'],['family','Családi / alap'],['adult','Felnőtt']],filters.audience)}</select></label><label>Kapcsolat<select data-filter="mode">${options([['','Mindegy'],['offline','Helyben játszható'],['online','Online is játszható']],filters.mode)}</select></label></div></details></div><p id="count" role="status" class="muted"></p><a class="secondary" href="#planner">Esttervező és kedvencek</a><div class="grid" id="results"></div>`;}
function drawGames(){const libraryGames=[...games,...additions];const pair=location.hash==='#pair-games',items=filterGames(!pair&&(filters.mode==='online'||(!filters.mode&&(filters.query||filters.type)))?[...libraryGames,...onlineGames]:libraryGames,{...filters,product:pair?'pair':'club'});document.querySelector('#count').textContent=`${items.length} játék`;const results=document.querySelector('#results');results.innerHTML=items.length?cards(items):'<div class="empty"><h2>Most nincs ilyen játék a polcon.</h2><p>Próbálj másik szót, vagy engedj el egy szűrőt.</p><button class="secondary" id="reset-filters">Szűrők törlése</button></div>';}
function importedGameList(){let rows=[];try{rows=importedQuizSummaries(localStorage);}catch{return '<p class="muted">A helyi tár most nem olvasható.</p>';}
 return rows.length?`<h3>Korábban átvett kvízek</h3><div class="stack">${rows.map(r=>`<div class="notice"><strong>${r.kind==='poll'?'Szavazás':'Kvíz'} · ${r.players.map(esc).join(', ')}</strong><p>${r.turn+1} / ${r.total}. válasz · ${r.version===3?'1000 pontos időszabály':'korábbi 100 pontos szabály'}</p><button class="secondary" data-import-key="${r.key}" data-import-index="${r.index}">Ezt a kvízt folytatom</button></div>`).join('')}</div>`:'<p class="muted">Még nincs átvett kvíz.</p>';}
function feedbackControls(){let prefs={};try{prefs=JSON.parse(localStorage.getItem('tarsasest.feedback.club.v1'))||{};}catch{}
 return `<section class="panel"><h2>Hang és rezgés</h2><label><input type="checkbox" data-feedback="sound"${prefs.sound===true?' checked':''}>Hang a válasznál és a kör végén</label><label><input type="checkbox" data-feedback="haptic"${prefs.haptic===true?' checked':''}>Rezgési jelzés, ha támogatott</label><p class="muted">A látható visszajelzés mindkettő nélkül is működik. Páros estnél a diszkrét jelzést minden körben külön választhatjátok.</p>${audioControls()}<p id="feedback-status" role="status"></p></section>`;
}
function settings(){return `<section class="section"><h1>Ahogy nektek jó.</h1>${studio()}<p>A megőrzött játékok saját hang- és rezgésbeállításai továbbra is náluk érhetők el.</p></section>${feedbackControls()}<div class="two"><section class="panel"><h2>Megjelenés</h2><p>A felső, félkör ikonos gomb vált a világos és sötét hangulat között.</p><h2>Adatok átvétele</h2><p>Az eredetit megőrizzük. A támogatott adatokat külön, ellenőrzött átvételi csomagba mentjük.</p><label><input id="pair-optin" type="checkbox">A korábban külön mentett páros kedvencjátékokat és saját kártyákat is átvennénk.</label><div class="row"><button id="scan" class="secondary">Régi adatok keresése ezen az oldalon</button></div><label class="field">Korábban exportált fájl<input type="file" id="import-file" accept="application/json,.json"></label><p class="muted">Másik webcímen tárolt adatokat a régi oldalról exportált fájlból tudtok átvenni. Titkos szerepet, online tokent és privát páros körválaszt ez az eszköz nem vesz át.</p></section><section class="panel"><h2>Átvételi előnézet</h2><div id="preview" role="status"></div><p class="muted">Az átvett kvízt a lista gombjával folytathatod az új felületen. Az eredeti archívum változatlan marad.</p><button id="commit-import" class="primary" disabled>Átvételi csomag megőrzése</button><button id="export" class="secondary" disabled>Átvételi fájl letöltése</button><div id="imported-games">${importedGameList()}</div><p class="muted">A befejezetlen privát páros körök szándékosan nem menthetők.</p></section></div>`;}
function players(){const names=partyNames();return `<section class="section"><h1>Ki ül az asztalhoz?</h1><a class="secondary" href="#profile">Profilok és szezonok</a><p>Jegyezd meg a mai társaságot. A játék indításakor még módosíthatjátok a csapatot.</p></section><section class="panel"><label class="field">Nevek, vesszővel elválasztva<input id="names" value="${esc(names.join(', '))}" maxlength="600" placeholder="Miri, Oli, Nóri"></label><button class="primary" id="save-names">Névsor megjegyzése</button><p id="name-status" role="status"></p><a href="#league">Profilok és bajnokság →</a></section>`;}
function arena(){return `<section class="section"><span class="eyebrow">Kvízaréna</span><h1>Ma ki vágja rá?</h1><p>Az egész társaság egyszerre válaszol TV-n és telefonokon, vagy egy telefon jár körbe. Ti választotok.</p></section><div class="two"><section class="panel"><h2>TV-n vagy több telefonon</h2><p>Szobakód, élő válaszok és közös ranglista. Válasszatok klubfigurát, és találkozzatok a várószobában.</p>${link('Közös kvíz indítása','#play-online')}</section><section class="panel"><h2>Egy készüléken</h2><p>Közös telefon, váltott körök. Internet nélkül is játszható a letöltött csomagból.</p>${link('Helyi kvíz egy telefonon','#play-quiz','secondary')}</section></div>`;}
function adult(){const club=games.filter(g=>g.adult&&g.product==='club'),pair=games.filter(g=>g.adult&&g.product==='pair');const tile=(icon,title,text,href)=>`<a class="card adult-tile" href="${esc(href)}"><div class="card-body"><span class="adult-icon" aria-hidden="true">${icon}</span><span class="badge">18+ · felnőtt játék</span><h3>${esc(title)}</h3><p>${esc(text)}</p><span class="launch">Játék indítása →</span></div></a>`;return `<section class="section"><span class="eyebrow">Csak felnőtteknek</span><h1>A pikáns asztal.</h1><p>Minden 18+ játék egy helyen. Csak nagykorúaknak, önkéntes részvétellel: bármelyik kérdés passzolható.</p></section><section class="section"><h2>Társaságban</h2><div class="grid">${tile('🌶️','18+ szavazás · több telefonon','Pikáns társasági kérdések szobakóddal. A Kvízarénában válaszd a 18+ szavazás csempét.','#play-online')}${tile('📱','18+ szavazás · egy telefonon','Körbejár a telefon, a társaság szavaz. A játéktípusnál válaszd a 18+ szavazást.','#play-quiz')}${cards(club)}</div></section><section class="section"><h2>Kettesben</h2><div class="grid">${cards(pair)}</div></section>`;}
function render(focus=false){delete document.documentElement.dataset.entry;epoch++;preview=null;gameController?.abort();gameDisposer?.();gameController=null;gameDisposer=null;document.body.classList.remove('in-game');const route=location.hash.startsWith('#hub/')||location.hash.startsWith('#play-online/')?'play-online':location.hash.slice(1)||'home';content.style.setProperty("--tone",hue(location.hash.slice(1)||"home"));shell.dataset.brand=route.startsWith('pair')||['play-closer','play-radar'].includes(route)?'pair':'club';shell.scrollTop=0;
 const active=route==='profile'?'players':route.startsWith('seven')||['space','cases','activity','ultimate','escape','table'].includes(route)||route.startsWith('table/')||route.startsWith('solo/')?'games':route;
 document.querySelectorAll('.nav a').forEach(a=>{if(a.hash==='#'+active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 if(/^(seven(\/[0-7])?|profile|space|cases)$/.test(route)){
  gameController=new AbortController();
  const {signal}=gameController;
  document.title='Nexus 10.0 · Kalandok';
  content.innerHTML='<p>Készül a játékasztal…</p>';
  import('./shared/runtime/seven.mjs').then(({seven})=>{
   if(signal.aborted)return;
   if(route==='space')soundtrack(content,signal,6);
   seven(content,route,signal);
  }).catch(()=>{if(!signal.aborted)content.innerHTML='<a href="#home">A játék nem töltődött be. Vissza a klubba</a>'});
  return;
 }
 if(route==='escape'||/^table(\/[0-7])?$/.test(route)){
  gameController=new AbortController();
  const {signal}=gameController,id=Number(route.split('/')[1]),vault=route==='escape';
  document.title=(vault?'Tárgyvadászat':'Asztali játékok')+' · Társasest';
  content.innerHTML='<p>Játék betöltése…</p>';
  (vault?import('./shared/runtime/escape6.mjs'):import('./shared/runtime/table6.mjs')).then(m=>{
   if(signal.aborted)return;
   signal.addEventListener('abort',releaseFeedback,{once:true});
   soundtrack(content,signal,vault?8:id);
   if(vault)m.escapeRoom(content,signal);else m.table(content,id,signal);
  }).catch(()=>{if(!signal.aborted)content.innerHTML='<a href="#home">A játék nem töltődött be. Vissza a klubba</a>'});
  return;
 }
 if(route==='party5'||route==='activity'||route==='league'){
 gameController=new AbortController();
 (route==='party5'?director:route==='activity'?activity:league)(content,gameController.signal);
 document.title=(route==='party5'?'Játékmester':route==='activity'?'Activity':'Bajnokság')+' · Társasest';
 window.scrollTo(0,0);return;
}
if(route.startsWith('solo/')){
 gameController=new AbortController();localGame(content,route.slice(5),gameController.signal);
 document.title='Ultimate · Társasest';window.scrollTo(0,0);return;
 }
 if(['play-quiz','play-online','join-online','play-closer','play-radar'].includes(route)){mountGame(route);return;}content.innerHTML=route==='ultimate'?collection():route==='planner'?planner():route==='home'?home():route==='pair'?home(true):route==='games'?library():route==='pair-games'?library(true):route==='arena'?arena():route==='adult'?adult():route==='settings'?settings():route==='players'?players():`<section class="empty"><h1>Ez az asztal most üres.</h1>${link('Vissza a klubba','#home')}</section>`;updateThemeColor();if(route==='games'||route==='pair-games')drawGames();
 if(route==='planner')bindPlanner(content,[...games,...onlineGames,...additions],g=>g.festival?'#solo/'+g.festival:g.product==='pair'&&['closer','radar'].includes(g.id)?'#play-'+g.id:launchURL(g,base));if(focus){content.focus();window.scrollTo(0,0);}document.title=(route.startsWith('pair')?'Páros est':'Társasest')+' · Játékklub';}
async function mountGame(route){document.title=(['play-quiz','play-online','join-online'].includes(route)?'Kvízaréna':route==='play-radar'?'Flörtradar':'Közelebb hozzád')+' · Társasest';const expected=epoch,controller=new AbortController();gameController=controller;document.body.classList.add('in-game');document.querySelector('#status').textContent='';content.innerHTML='<section class="game-center"><h1>Előkészítjük a játékot…</h1><p role="status">Egy pillanat.</p></section>';const imported=pendingQuizImport;pendingQuizImport=null;
 try{const module=await import(['play-online','join-online'].includes(route)?'./shared/runtime/online-quiz.mjs':route==='play-quiz'?'./shared/runtime/local-quiz.mjs':'./shared/runtime/pair-base.mjs');if(expected!==epoch||controller.signal.aborted)return;const dispose=await module.mount(content,{signal:controller.signal,kind:route==='play-radar'?'radar':'closer',preferredKind:onlineGames.find(g=>location.hash==='#play-online/'+g.kind)?.kind,initialJoin:route==='join-online',importRecord:imported,onExit:()=>{location.hash=['play-quiz','play-online','join-online'].includes(route)?'arena':'pair';}});if(expected!==epoch||controller.signal.aborted){dispose?.();return;}gameDisposer=dispose;content.focus({preventScroll:true});}
 catch(error){if(expected!==epoch||controller.signal.aborted)return;content.innerHTML='<section class="game-center"><h1>A játék most nem érkezett meg.</h1><p role="status">Próbáld újra. A mentett adatokat megőriztük.</p><a class="secondary" href="#home">Vissza a klubba</a></section>';}
}

function beginImport(){const serial=++epoch;preview=null;const control=document.querySelector('#commit-import');control.disabled=true;control.removeAttribute('aria-busy');document.querySelector('#export').disabled=true;return serial;}
async function showPreview(doc,expected=epoch){const includePairSaved=!!document.querySelector('#pair-optin')?.checked;const {previewImport}=await import('./shared/core/migration.mjs');if(expected!==epoch)return;preview=previewImport(doc,{includePairSaved});document.querySelector('#preview').textContent=`${preview.summary.profiles} név, ${preview.summary.quiz} kvízmentés, összesen ${preview.summary.records} támogatott adatrekord. A titkos és nem támogatott kulcsok kimaradnak.`;document.querySelector('#commit-import').disabled=preview.records.length===0;document.querySelector('#export').disabled=preview.records.length===0;}
function importError(error,expected=epoch){if(expected!==epoch||!document.querySelector('#preview'))return;preview=null;document.querySelector('#preview').textContent=error.name==='QuotaExceededError'?'Nincs elég szabad tárhely. Az eredeti adatok megmaradtak.':error.name==='SecurityError'?'A böngésző nem engedi a helyi tárolást.':error.message||'Az átvétel nem sikerült.';document.querySelector('#commit-import').disabled=true;document.querySelector('#export').disabled=true;}
document.addEventListener('input',e=>{if(e.target.id==='query'){filters.query=e.target.value;drawGames();}});
document.addEventListener('change',async e=>{
 if(['sound','haptic'].includes(e.target.dataset.feedback)){const prefs={sound:!!document.querySelector('[data-feedback=sound]')?.checked,haptic:!!document.querySelector('[data-feedback=haptic]')?.checked};try{localStorage.setItem('tarsasest.feedback.club.v1',JSON.stringify(prefs));document.querySelector('#feedback-status').textContent='A kvíz jelzéseit beállítottuk.';}catch{document.querySelector('#feedback-status').textContent='A jelzések beállítását nem sikerült megjegyezni.';}return;}
 if(e.target.dataset.filter){filters[e.target.dataset.filter]=e.target.value;drawGames();}
 if(e.target.id==='pair-optin'){beginImport();document.querySelector('#preview').textContent='A hozzájárulás változott. Kérj új előnézetet.';document.querySelector('#commit-import').disabled=true;document.querySelector('#export').disabled=true;}
 if(e.target.id==='import-file'){const file=e.target.files[0];if(!file)return;const expected=beginImport();try{if(file.size>2_000_000)throw Error('Legfeljebb 2 MB-os fájlt válassz.');await showPreview(await file.text(),expected);}catch(error){importError(error,expected);}}
});
document.addEventListener('click',async e=>{
 if(e.target.closest('a[href="#random"]')){e.preventDefault();const items=games.filter(g=>g.product==='club'&&!g.adult);if(items.length)location.assign(launchURL(items[crypto.getRandomValues(new Uint32Array(1))[0]%items.length],base));return;}
 const saved=e.target.closest('[data-import-key]');if(saved){pendingQuizImport={key:saved.dataset.importKey,index:Number(saved.dataset.importIndex)};location.hash='play-quiz';return;}
 const quick=e.target.closest('[data-quick]');if(quick){filters=clubFilters;Object.keys(filters).forEach(k=>filters[k]='');if(quick.dataset.quick==='quick')filters.minutes='10';else filters.players=quick.dataset.quick==='two'?'2':'6';location.hash='games';return;}
 const id=e.target.id;
 if(id==='reset-filters'){Object.keys(filters).forEach(k=>filters[k]='');render();}
 if(id==='save-names'){const names=[...new Set(document.querySelector('#names').value.split(',').map(n=>n.trim()).filter(Boolean))];if(names.length>24||names.some(n=>n.length>24)){document.querySelector('#name-status').textContent='Legfeljebb 24 nevet adj meg, egyenként legfeljebb 24 karakterrel.';return;}try{localStorage.setItem('tarsasest.players.v1',JSON.stringify(names));document.querySelector('#name-status').textContent='A névsort megjegyeztük.';}catch{document.querySelector('#name-status').textContent='A névsor most nem menthető.';}}
 if(id==='scan'){const expected=beginImport();try{const {collectLegacy}=await import('./shared/core/migration.mjs');if(expected!==epoch)return;await showPreview(collectLegacy(localStorage,{includePairSaved:document.querySelector('#pair-optin').checked}),expected);}catch(error){importError(error,expected);}}
 if(id==='commit-import'&&preview){const expected=epoch,selected=preview,control=e.target;control.disabled=true;control.setAttribute('aria-busy','true');try{const {commitImport}=await import('./shared/core/migration.mjs');if(expected!==epoch)return;const result=await commitImport(localStorage,selected,{isCurrent:()=>expected===epoch});if(expected!==epoch)return;document.querySelector('#preview').textContent=result.duplicate?'Ezt a csomagot már megőriztük. Nem készült másolat.':'Az átvételi csomag megőrizve és visszaellenőrizve. Az eredeti adatok megmaradtak.';document.querySelector('#imported-games').innerHTML=importedGameList();}catch(error){importError(error,expected);}finally{if(expected===epoch){control.disabled=!preview;control.removeAttribute('aria-busy');}}}
 if(id==='export'&&preview){const doc={format:'tarsasest-export',version:1,items:Object.fromEntries(preview.records.map(r=>[r.key,r.payload]))};const url=URL.createObjectURL(new Blob([JSON.stringify(doc,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='tarsasest-atvetel.json';a.click();URL.revokeObjectURL(url);}
});
document.addEventListener('click',e=>{
 const id=e.target.closest('a[data-game]')?.dataset.game;
 if(games.some(g=>g.id===id))recordLaunch(id);
},true);
window.addEventListener('hashchange',()=>{if(location.hash==='#random'){const items=games.filter(g=>g.product==='club'&&!g.adult);location.assign(launchURL(items[crypto.getRandomValues(new Uint32Array(1))[0]%items.length],base));return;}render(true);});
try{const response=await fetch(new URL('./shared/data/games.json',import.meta.url));if(!response.ok)throw Error();games=await response.json();render();}catch{content.innerHTML=`<section class="empty"><h1>A játéktár most nem érkezett meg.</h1><p>A megőrzött játékok közvetlenül elérhetők.</p>${link('Társasest','tarsas/')}${link('Páros est','paros/','secondary')}</section>`;}
