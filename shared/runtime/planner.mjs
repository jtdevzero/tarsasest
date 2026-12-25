import {esc} from './ui.mjs';

const key='tarsasest.planner.v1';
const styles={
 funny:'echo rebus likely never bluff homlok taboo act impostor story party:likely party:bluff party:draw',
 fast:'derby recall bomb quickfive arcade act taboo homlok party:race party:bid',
 calm:'melody era atlas closer radar dreams memories match honest future wave scale picture quiz',
 creative:'casebook vault tale story codes dreams act party:draw party:bluff',
 bold:'never activity18 truth dice wish jackpot scene',
};
const groups={family:'melody rebus atlas codes bomb act estimate quickfive arcade story quiz picture party:draw party:race',
 friends:'echo derby impostor likely bluff never party:likely party:bluff party:bid',
 work:'casebook recall era codes act taboo wave scale quiz picture party:bid party:draw',
 pair:'pair-quiz closer radar match memories future honest bucket'};
const active='echo act homlok activity18 taboo bomb'.split(' ');
const cooperative='vault tale casebook codes act taboo homlok story closer memories future bucket party:draw'.split(' ');
const has=(list,id)=>list?.split(' ').includes(id);
export function suggest(games,p,favorites=[],offset=0){
  const ranked=games.filter(g=>g.product!=='arena'&&(g.product!=='pair'||p.group==='pair')&&g.minPlayers<=p.players&&g.maxPlayers>=p.players
    &&g.minutes<=p.minutes&&(!g.adult||p.adult&&p.group!=='family')
    &&(g.festival?(p.device!=='one'||p.players<=8||['tale','vault','casebook','derby'].includes(g.festival)):p.device==='one'?!g.kind:g.kind&&g.kind!=='poll')
    &&(!p.only||favorites.includes(g.id)))
  .map((g,i)=>{
    const id=g.festival||g.kind||(g.product==='pair'&&g.id==='quiz'?'pair-quiz':g.id),why=[];
    if(has(styles[p.mood],id))why.push('hangulat');
    if(has(groups[p.group],id))why.push('társaság');
    if(p.activity==='move'&&active.includes(id)||p.activity==='sit'&&!active.includes(id))why.push('aktivitás');
    if(p.play==='together'&&cooperative.includes(id)||p.play==='contest'&&!cooperative.includes(id))why.push('játékstílus');
    if(favorites.includes(g.id))why.push('kedvenc');
    return {...g,why,weight:why.length*10+((i*17+offset*7)%29)/3};
  }).sort((a,b)=>b.weight-a.weight);
  let left=p.minutes;
  const plan=ranked.filter(g=>{if(g.minutes>left)return false;left-=g.minutes;return true;}).slice(0,12);
  return {ranked,plan};
}
const defaults={players:4,minutes:60,mood:'funny',device:'tv',group:'friends',activity:'any',play:'any'};
function read(){
  try{return JSON.parse(localStorage.getItem(key))||{};}catch{return {};}
}
let prefs={...defaults,...read().prefs,adult:false,only:false};
const initial=read();
const favorites=new Set(Array.isArray(initial.favorites)?initial.favorites:[]);
const launches={...read().launches};
let planned=Array.isArray(initial.planned)?[...new Set(initial.planned)].slice(0,12):null,offset=0;
function save(){
  try{localStorage.setItem(key,JSON.stringify({prefs:{...prefs,adult:false,only:false},favorites:[...favorites],launches,planned}));}
  catch{const msg=document.querySelector('#plan-save');if(msg)msg.textContent='A módosítás csak ezen a lapon marad meg.';}
}
export function recordLaunch(id){
  if(!id)return;
  launches[id]=(Number(launches[id])||0)+1;save();
}
const options=(field,label,values)=>`<label>${label}<select name="${field}">${Object.entries(values).map(([v,t])=>`<option value="${v}" ${prefs[field]===v?'selected':''}>${t}</option>`).join('')}</select></label>`;
export function planner(){
 return `<section class="section evening"><div class="night"><span class="eyebrow">01 / Esttervező</span><h1>Mi legyen a program?</h1><p>Egy telefon körbejár, vagy mindenki a sajátján játszik? Állítsd össze a mai estét.</p></div>
 <form id="plan-form" class="panel">
 <label>Létszám<input name="players" type="number" min="2" max="24" required value="${esc(prefs.players)}"></label>
 <label>Idő (perc)<input name="minutes" type="number" min="5" max="120" required value="${esc(prefs.minutes)}"></label>
 ${options('device','Eszközök',{tv:'TV + telefonok',phones:'Több telefon',one:'Egy telefon'})}
 ${options('mood','Hangulat',{funny:'Vicces',fast:'Pörgős',calm:'Nyugodt',creative:'Kreatív',bold:'Merész'})}
 ${options('group','Társaság',{friends:'Barátok',family:'Család',work:'Kollégák',pair:'Kettesben'})}
 ${options('activity','Aktivitás',{any:'Mindegy',sit:'Ülős',move:'Mozgásos'})}
 ${options('play','Játékstílus',{any:'Vegyes',together:'Együttműködés',contest:'Versengés'})}
 <label><input type="checkbox" name="only" ${prefs.only?'checked':''}> Csak kedvencek</label>
 <label><input type="checkbox" name="adult" ${prefs.adult?'checked':''}> 18+ ajánlások egy telefonon</label>
 <button class="primary">Új programot kérek</button></form>
 <p id="plan-save" role="status"></p><div id="program"></div></section>`;
}
export function bindPlanner(root,games,url){
 const form=root.querySelector('#plan-form');
 const dest=root.querySelector('#program');
 const byId=id=>games.find(g=>g.id===id);
 function draw(reset=false){
   const {ranked,plan}=suggest(games,prefs,[...favorites],offset);
   const ids=new Set(ranked.map(g=>g.id));
   if(reset||!planned||planned.some(id=>!ids.has(id))||planned.reduce((s,id)=>s+byId(id).minutes,0)>prefs.minutes)planned=plan.map(g=>g.id);
   save();
   const current=planned.map(byId),used=current.reduce((s,g)=>s+g.minutes,0);
   const row=(g,i,chosen)=>`<article class="pick">
      <div><small>${i+1} · ${g.minutes} perc ${g.adult?'· 18+':''}</small><h3>${esc(g.title)}</h3>
      <small>${chosen?esc(g.description):g.why.join(' · ')||'Megfelelő idő és létszám'}</small></div>
      <div class="row"><button data-star="${g.id}" aria-pressed="${favorites.has(g.id)}" aria-label="Kedvenc – ${esc(g.title)}">${favorites.has(g.id)?'♥':'♡'}</button>
      ${chosen?`${i?'<button data-up="'+i+'" aria-label="Előrébb">↑</button>':''}<button data-remove="${i}" aria-label="Eltávolítás">−</button>
      ${prefs.device==='one'?`<a class="secondary" data-game="${g.id}" href="${esc(url(g))}">Indítás</a>`:''}`:`<button data-add="${g.id}" ${used+g.minutes>prefs.minutes||planned.length>=12?'disabled':''}>Hozzáadom</button>`}</div></article>`;
   const extra=ranked.filter(g=>!planned.includes(g.id));
   const played=games.filter(g=>launches[g.id]>0).sort((a,b)=>launches[b.id]-launches[a.id]);
   dest.innerHTML=`<section class="panel"><span class="eyebrow">02 / Mai program</span><h2 aria-live="polite">${planned.length} játék · kb. ${used} / ${esc(prefs.minutes)} perc</h2>
   <progress max="${esc(prefs.minutes)}" value="${used}"></progress>
   ${current.map((g,i)=>row(g,i,true)).join('')||'<p>Nincs kiválasztott játék. Adj hozzá egyet alul, vagy módosítsd a feltételeket.</p>'}
   ${current.length&&prefs.device!=='one'?`<a class="primary" href="#hub/${prefs.device==='tv'?'stage':'phones'}/${current.map(g=>g.festival||g.kind.replace('party:','')).join(',')}">Party Hub · közös est indítása →</a>`:''}
   <p class="muted">A létszám, idő és eszköz szűr. A többi preferencia a sorrendet alakítja. A bajnokságban 17 pontozható mód választható.</p></section>
   ${extra.length?`<details class="panel" open><summary>További ajánlatok · ${extra.length}</summary>${extra.map((g,i)=>row(g,i,false)).join('')}</details>`:''}
   <details class="panel"><summary>Kedvencek és helyi statisztika</summary><p>${games.filter(g=>favorites.has(g.id)).map(g=>esc(g.title)).join(' · ')||'Még nincs kedvenc.'}</p>
   <h3>Indítások ezen az eszközön</h3>${played.map(g=>`<p>${esc(g.title)} · ${Number(launches[g.id])}</p>`).join('')||'<p>Még nincs indítás.</p>'}
   <button data-clear="yes">Indítási számlálók nullázása</button></details>`;
 }
 function change(){if(!form.checkValidity())return;const f=new FormData(form);prefs={...Object.fromEntries(f),players:Number(f.get('players')),minutes:Number(f.get('minutes')),adult:f.has('adult'),only:f.has('only')};save();draw(true);}
 form.onchange=change;
 form.onsubmit=e=>{e.preventDefault();offset++;change();};
 dest.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const d=b.dataset;
   if(d.star){if(favorites.has(d.star))favorites.delete(d.star);else favorites.add(d.star);}
   if(d.add)planned.push(d.add);
   if(d.remove!==undefined)planned.splice(+d.remove,1);
   if(d.up){const i=+d.up;[planned[i-1],planned[i]]=[planned[i],planned[i-1]];}
   if(d.clear)for(const id of Object.keys(launches))delete launches[id];
   save();draw();
 };
 draw();
}
