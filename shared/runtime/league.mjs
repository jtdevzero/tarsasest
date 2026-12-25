import {esc} from './ui.mjs';

const key='tarsasest.cup.v4';
const clean=s=>String(s).trim().slice(0,24);
const blank=()=>({names:[],rounds:[],closed:false,records:[]});
function load(){
 try{
  const c=JSON.parse(localStorage.getItem(key));
  if(!c||!Array.isArray(c.names)||!Array.isArray(c.rounds)||!Array.isArray(c.records))return blank();
  if(c.names.length>24||c.names.some(n=>typeof n!=='string'||clean(n)!==n)||
    c.rounds.some(r=>!Array.isArray(r.points)||r.points.length!==c.names.length||!r.points.every(Number.isSafeInteger))||
    c.records.some(r=>typeof r.name!=='string'||![r.points,r.wins,r.games,r.cups].every(Number.isSafeInteger)))return blank();
  return c;
 }catch{return blank()}
}
let cup=load(),volatile=false;
function save(){try{localStorage.setItem(key,JSON.stringify(cup));volatile=false}catch{volatile=true}}
export function standings(c){
 return c.names.map((name,i)=>({name,points:c.rounds.reduce((sum,r)=>sum+r.points[i],0),wins:c.rounds.filter(r=>r.points[i]>0&&Math.max(...r.points)===r.points[i]).length})).sort((a,b)=>b.points-a.points||b.wins-a.wins);
}
export function roster(){
 if(!cup.closed&&cup.names.length)return cup.names.slice();
 try{const a=JSON.parse(localStorage.getItem('tarsasest.players.v1'));return Array.isArray(a)?a.filter(n=>typeof n==='string').map(clean).filter(Boolean).slice(0,24):[]}catch{return []}
}
export function recordScores(game,names,points){
 if(cup.closed||!cup.names.length||cup.names.length!==names.length||new Set(names).size!==names.length||!cup.names.every(n=>names.includes(n)))return false;
 cup.rounds.push({game,points:cup.names.map(name=>points[names.indexOf(name)])});save();return true;
}
export function league(root,signal){
 let tv=false;
 const button=(act,txt,cls='secondary')=>`<button class="${cls}" data-cup="${act}">${txt}</button>`;
 function draw(){
  const rows=standings(cup);
  const hall=cup.records.slice().sort((a,b)=>b.cups-a.cups||b.points-a.points);
  const standing=rows.map((r,i)=>`<li><span>${rows.findIndex(x=>x.points===r.points&&x.wins===r.wins)+1}</span><b>${esc(r.name)}</b><strong>${r.points} pont</strong><small>${r.wins} győztes kör</small></li>`).join('');
  const active=rows.length&&!cup.closed;
  root.innerHTML=`<section class="section v4 ${tv?'tv4':''}">
   <div class="row"><a href="#home">← Klub</a>${rows.length?button('tv',tv?'Normál nézet':'TV-nézet'):''}</div>
   <div class="stage4 panel"><span class="eyebrow">Nexus kupa · ${cup.rounds.length} játék</span>
   <h1>${cup.closed?'🏆 '+rows.filter(r=>r.points===rows[0].points&&r.wins===rows[0].wins).map(r=>esc(r.name)).join(' · '):'Esti bajnokság'}</h1>
   ${rows.length?'<ol class="scores4">'+standing+'</ol>':''}
   ${tv?'':active?`<p>A pontok összeadódnak. Pontegyenlőségnél a több megnyert kör dönt.</p>
    ${cup.names.length<=8?'<a class="primary" href="#ultimate">Ultimate játék választása →</a><p>Azonos névsorral az egyéni Ultimate-játékok eredménye automatikusan bekerül a kupába.</p>':''}
    <details><summary>Más játék pontjainak hozzáadása</summary>
    <form id="points4"><label class="field">Játék neve<input name="game" maxlength="42" required value="Activity"></label>
    ${cup.names.map((name,i)=>`<label class="field">${esc(name)}<input name="p${i}" type="number" min="0" max="99999" required value="0"></label>`).join('')}
    <button class="primary">Pontok mentése</button></form></details>
    <div class="row">${cup.rounds.length?button('undo','Utolsó eredmény visszavonása')+button('close','Kupa lezárása','primary'):''}${button('cancel','Elvetés')}</div>`:
    `<form id="enroll4"><p>2–24 játékos vagy csapat. A profilokat és a kupákat ezen az eszközön őrizzük.</p>
    <label class="field">Nevek vesszővel elválasztva<input name="names" required maxlength="622" placeholder="Anna, Bence" value="${esc((cup.names.length?cup.names:roster()).join(', '))}"></label>
    <button class="primary">Új kupa indítása</button></form>`}
    <p role="status">${volatile?'A mentés csak a lap bezárásáig marad meg.':''}</p></div>
    ${tv?'':`<section class="panel"><h2>Eredmények</h2>${cup.rounds.map(r=>'<p>'+esc(r.game)+' · '+r.points.map((p,i)=>esc(cup.names[i])+' '+p).join(' / ')+'</p>').join('')||'Az első játék után itt lesznek a pontok.'}</section>
    <section class="panel"><h2>Trófeák és profilok</h2>${hall.map(r=>`<p>${r.cups?'🏆':'🎖️'} <b>${esc(r.name)}</b> · ${r.cups} kupa · ${r.games} játék · ${r.points} pont ${r.wins>=3?' · ⭐ Három győzelem':''}</p>`).join('')||'Zárj le egy kupát a trófeákhoz.'}${hall.length?button('erase','Statisztika törlése'):''}</section>`}
   </section>`;
 }
 root.addEventListener('submit',e=>{
  e.preventDefault();const f=new FormData(e.target);
  if(e.target.id==='enroll4'){
   const names=f.get('names').split(',').map(s=>s.trim()).filter(Boolean);
   if(names.length<2||names.length>24||new Set(names.map(s=>s.toLocaleLowerCase('hu'))).size!==names.length||names.some(n=>n.length>24)){
    root.querySelector('.stage4 [role=status]').textContent='Adj meg 2–24 különböző nevet, egyenként legfeljebb 24 karakterrel.';return;
   }
   cup={...blank(),records:cup.records,names};
  }else if(e.target.id==='points4')cup.rounds.push({game:f.get('game').trim(),points:cup.names.map((_,i)=>+f.get('p'+i))});
  else return;
  save();draw();
 },{signal});
 root.addEventListener('click',e=>{
  const k=e.target.closest('[data-cup]')?.dataset.cup;if(!k)return;
  if(k==='tv'){tv=!tv;draw();root.querySelector('[data-cup=tv]').focus();return}
  if(k==='undo')cup.rounds.pop();
  if(k==='cancel'&&confirm('Elveted a folyamatban lévő kupát?'))cup={...blank(),records:cup.records};
  if(k==='erase'&&confirm('Törlöd az összes helyi kupastatisztikát?'))cup.records=[];
  if(k==='close'&&!cup.closed&&cup.rounds.length){
   const rows=standings(cup);
   for(const r of rows){
    let profile=cup.records.find(v=>v.name===r.name);
    if(!profile){profile={name:r.name,cups:0,wins:0,games:0,points:0};cup.records.push(profile)}
    profile.games+=cup.rounds.length;profile.points+=r.points;profile.wins+=r.wins;
    if(r.points===rows[0].points&&r.wins===rows[0].wins)profile.cups++;
   }
   cup.closed=true;
  }
  save();draw();
 },{signal});
 draw();
}
