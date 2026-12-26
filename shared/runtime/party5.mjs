import {esc} from './ui.mjs';
import {cover} from './covers.mjs';
import {roster} from './league.mjs';
const store='tarsasest.party5.';
const ids={activity:'Activity',atlas:'Földrajzi kaland',era:'Idővonal',echo:'Hangutánzó',melody:'Zenefelismerő',rebus:'Emoji-rejtély',vault:'Szabadulószoba',casebook:'Nyomozós est',tale:'Közös történet',recall:'Memóriabajnokság',derby:'Csapatpárbaj'};
const sets={family:['Családi kaland','activity rebus tale atlas echo recall'],crime:['Rejtélyek éjszakája','casebook vault recall era rebus atlas'],stage:['Színpadra!','echo activity melody derby rebus tale'],cup:['Kupasorozat','atlas era rebus melody recall echo']};
const link=id=>id==='activity'?'#activity':'#solo/'+id;
export function get(key,initial=[]){
 try{const value=JSON.parse(localStorage.getItem(store+key));if(Array.isArray(value)&&value.every(v=>typeof v==='string'))return value;}catch{}
 return initial;
}
export function put(key,arr){try{localStorage.setItem(store+key,JSON.stringify(arr));return true}catch{return false}}
export function recent(key,values,max=1200){
 const previous=get('seen.'+key);
 put('seen.'+key,[...previous.filter(v=>!values.includes(v)),...values].slice(-max));
}
export function partyNext(id){
 const q=get('queue');
 return q[0]===id?'<a class="primary" href="#party5">Vissza a játékmesterhez →</a>':'';
}
export function director(root,signal){
 let queue=get('queue').filter(k=>Object.hasOwn(ids,k)),theme='family',count=3,notice='',tv=false;
 const button=(cmd,label)=>`<button type="button" class="secondary" data-host="${cmd}">${label}</button>`;
 const save=()=>{notice=put('queue',queue)?'':'A böngésző nem tudja megőrizni a sorrendet.';draw()};
 function draw(){
  const first=queue[0];
  root.innerHTML=`<section class="section v4 conductor ${tv?'tv5':''}"><div class="row"><a href="#home">← Klub</a><a href="#league">Kupa és TV-pontok</a>${button('tv',tv?'Kezelőnézet':'TV-nézet')}</div>
  <div class="stage4"><span class="eyebrow">Nexus 5.0 · Játékmester</span><h1>${first?'Következik':'Milyen legyen az este?'}</h1>
  ${first?`<article class="spot5">${cover(first==='activity'?'act':'fest-'+first)}<div><h2>${ids[first]}</h2><p>${esc(roster().join(' · '))||'Adjátok körbe a telefont.'}</p><a class="primary" href="${link(first)}">Indítás</a></div></article>
  <p>${queue.length} játék van hátra. A játék végén térjetek vissza ide, és jelöljétek késznek.</p>
  ${button('done','Kész · következő játék')} ${queue.length>1?button('skip','Tegyük a végére'):''}
  <ol class="queue5">${queue.map((id,i)=>`<li>${ids[id]} ${i?button('up'+i,'Előrébb'):''} ${button('del'+i,'Kivesz')}</li>`).join('')}</ol>`:''}
  ${tv?'':`<label class="field">Tematikus est<select id="theme5">${Object.entries(sets).map(([v,[s]])=>`<option value="${v}" ${theme===v?'selected':''}>${s}</option>`).join('')}</select></label>
  <label class="field">Program hossza<select id="length5">${[2,3,4,5,6].map(v=>`<option value="${v}" ${v===count?'selected':''}>${v} játék · kb. ${v*12} perc</option>`).join('')}</select></label>
  ${button('roll',first?'Új sorrend összeállítása':'Állítsd össze az estét')}
  <p>A kupasorozathoz előbb indítsatok kupát 2–8 névvel. Azonos névsorral az egyéni eredmények automatikusan bekerülnek. Csapatjáték után kézzel is beírhatjátok a pontokat.</p>
  <label class="field">Egy játék hozzáadása<select id="extra5">${Object.entries(ids).map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></label>${button('add','Hozzáadás')}`}</div><p role="status">${notice}</p></section>`;
 }
 root.addEventListener('click',e=>{
  const cmd=e.target.closest('[data-host]')?.dataset.host;
  if(!cmd)return;
  if(!tv){theme=root.querySelector('#theme5').value;count=+root.querySelector('#length5').value}
  if(cmd==='tv'){tv=!tv;return draw()}
  if(cmd==='roll'){
   if(queue.length&&!confirm('Lecseréled a mostani programot?'))return;
   const pool=sets[theme][1].split(' ');
   queue=Array.from({length:count},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  }
  if(cmd==='add')queue.push(root.querySelector('#extra5').value);
  if(cmd==='done')queue.shift();
  if(cmd==='skip')queue.push(queue.shift());
  if(cmd.startsWith('del'))queue.splice(+cmd.slice(3),1);
  if(cmd.startsWith('up')){const i=+cmd.slice(2);[queue[i-1],queue[i]]=[queue[i],queue[i-1]]}
  save();
 },{signal});draw();
}
