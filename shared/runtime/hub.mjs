import {esc,header,button} from './ui.mjs';

import {festival} from '../../tarsas/kozos-kviz/festival.mjs';
const names={...Object.fromEntries(Object.entries(festival).map(([id,[title]])=>[id,title])),quiz:'Tudáskvíz',picture:'Képes kvíz',likely:'Ki a legvalószínűbb?',bluff:'Hazugságvadász',bid:'Licit-kvíz',draw:'Rajzolj és találd ki',race:'Villámkör'};
const teams=['Korall','Indigó','Arany','Menta'];
export function parseHub(hash){
 const [,mode,list]=hash.split('/');
 const playlist=list?.split(',')||[];
 return ['phones','stage'].includes(mode)&&playlist.length>0&&playlist.length<=12&&playlist.every(k=>Object.hasOwn(names,k))?{mode,playlist}:null;
}
export function hubSetup(config,catalog,busy,notice){
 const tv=config.mode==='stage';
 const supported=catalog?.features?.hub&&(!config.playlist.some(id=>Object.hasOwn(festival,id))||catalog.features.ultimate);
 return `<div class="game-flow">${header('Party Hub')}<section class="game-setup"><div class="night">
 <span class="eyebrow">Egy szoba · Egy bajnokság</span><h1>Az egész este együtt.</h1>
 <ol>${config.playlist.map(id=>'<li>'+names[id]+(id==='picture'?' · fix 8 portré':'')+'</li>').join('')}</ol></div>
 ${notice}${busy?'<p role="status">A szobaszerver ellenőrzése…</p>':supported?`
 <form id="room-form" data-join="false" class="panel stack">
 <label class="field">${tv?'A kijelző neve':'Játékosneved'}<input name="name" required maxlength="24" value="${tv?'TV':''}"></label>
 ${config.playlist.some(id=>id!=='picture')?`<label class="field">Feladványok játékonként<select name="hubRounds">${[10,20,30].map(n=>`<option value="${n}" ${Number(config.rounds||10)===n?'selected':''}>${n} feladvány</option>`).join('')}</select></label>`:''}
 ${config.playlist.includes('rebus')?`<label class="field">Emoji-rejtély nehézsége<select name="rebusMode"><option value="choice">Négy válaszlehetőség</option><option value="typed">Teljes cím begépelése</option></select></label>`:''}
 <p>${tv?'A TV vezeti a játékot. A játékosok telefonon csatlakoznak.':'Házigazdaként te is versenyzel.'}</p>
 <button type="submit" class="primary">Közös szoba létrehozása</button></form>`:
 '<p>Ez a szobaszerver még nem támogatja a Party Hubot.</p>'+button('Újrapróbálom','catalog')}
 <a class="secondary" href="#planner">Vissza a programhoz</a></section></div>`;
}
export function standings(h){
 return `<h3>Egyéni állás</h3>${h.standings.map(p=>`<div class="hub-line"><strong>${esc(p.name)}${p.isYou?' · te':''} ${teams[p.team]?' · '+teams[p.team]:''}</strong><span>${p.points} pont · ${p.wins} győzelem</span></div>`).join('')}
 ${h.teamScores.length?'<h3>Csapatverseny</h3>'+h.teamScores.map(t=>`<div class="hub-line"><strong>${teams[t.index]}</strong>${t.points} pont</div>`).join(''):''}`;
}
export function hubPanel(s){
 const h=s.hub;if(!h)return '';
 const finished=s.status==='finished',n=h.history.length;
 const control=(label,op,value='',selected=false,disabled=false)=>`<button type="button" data-action="hub" data-op="${op}" data-value="${esc(value)}" aria-pressed="${selected}" ${disabled?'disabled':''}>${esc(label)}</button>`;
 const awards=h.ended||n===12;
 const leaders=h.standings.filter(p=>p.points===h.standings[0].points);
 const top=h.teamScores.filter(t=>t.points===h.teamScores[0].points);
 const plan=h.plan.slice(finished?1:0);
 return `<section class="hub-box"><span class="eyebrow">Party Hub · ${n} / 12 befejezett játék · ${h.game==="picture"?8:h.rounds||10} feladvány ebben a játékban</span>
 ${awards?`<div class="night"><h2>🏆 Az est bajnoka${leaders.length>1?'i':''}</h2><p>${leaders.map(p=>esc(p.name)).join(' · ')}</p>
 ${top.length?'<p>Győztes csapat · '+top.map(t=>teams[t.index]).join(' · ')+'</p>':''}</div>`:`
 <h2>${finished?'Mi legyen a következő?':names[h.game]}</h2>
 ${plan.length?'<p>Program · '+plan.map(id=>names[id]).join(' → ')+'</p>':''}
 <p>Szavazzatok, a házigazda választ. A szobakód változatlan marad.</p>
 <div class="hub-modes">${[...h.options].sort((a,b)=>b.votes-a.votes).map(o=>`<div>
 <strong>${esc(o.title)} · ${o.votes} szavazat</strong>
 ${s.role==='display'?'':control(h.voted===o.id?'Rá szavaztál':'Szavazok','vote',o.id,h.voted===o.id,s.players.length<o.min)}
 ${s.host?control(!finished&&o.id===h.game?'Kiválasztva':o.id===plan[0]?'Program szerint →':'Kiválasztom','switch',o.id,!finished&&o.id===h.game,!finished&&o.id===h.game):''}
 <small>Legalább ${o.min} játékos</small></div>`).join('')}</div>
 ${s.host&&!finished?`<h3>Csapatbeosztás</h3><div class="row">${(n?[h.teamScores.length]:h.game==='derby'?[2,3,4]:[0,2,3,4]).map(c=>control(c?c+' csapat · keverés':'Egyéni','teams',c,h.teamScores.length===c)).join('')}</div>`:''}
 ${s.host&&finished?button('Est lezárása és díjátadó','hub','primary','data-op="end"'):''}`}
 ${standings(h)}
 <details><summary>Pontozás és eredménynapló</summary><p>Helyezésenként 10, 7, 5, 3, majd 1 pont jár. Holtversenynél azonos pontot kaptok. A csapatokat a tagok játékbeli átlagpontja rangsorolja. Az est végén minden azonos pontú első díjat kap.</p>
 <ol>${h.history.map(r=>`<li>${names[r.game]} · ${r.winners.map(esc).join(', ')}<ul>${r.results.map(p=>`<li>${esc(p.name)} · ${p.score} játékpont · +${p.points} bajnoki pont</li>`).join('')}</ul></li>`).join('')}</ol></details>
 ${awards?button('Új est indítása','new','secondary'):''}</section>`;
}
