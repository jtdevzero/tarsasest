import {strategyStart,strategy,titles,rules,play} from './strategy7.mjs';
import {space,roomAction} from './space7.mjs';
import {detective,investigate,portrait} from './cases7.mjs';
import {roster} from './league.mjs';
import {esc,feedback,releaseFeedback} from './ui.mjs';
import {cover} from './covers.mjs';
import {put} from './party5.mjs';
const date=new Date(),season=date.getFullYear()+' / '+(1+Math.floor(date.getMonth()/3))+'. negyedév';
const art=['codes','impostor','estimate','bomb','fest-era','wolf','fest-atlas','fest-casebook'];
const key='tarsasest.progress.v7';
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
function clear(k){try{localStorage.removeItem(k)}catch{}}
export function balance(players){
 const teams=[[],[]],points=[0,0];
 for(const p of [...players].sort((a,b)=>b.xp-a.xp)){
 const j=teams[0].length>=Math.ceil(players.length/2)?1:teams[1].length>=Math.ceil(players.length/2)?0:points[0]===points[1]?Number(teams[0].length>teams[1].length):Number(points[0]>points[1]);
 teams[j].push(p.name);points[j]+=p.xp;
 }
 return teams;
}
export function seven(root,route,signal){
 const id=Number(route.split('/')[1]),game=Number.isInteger(id)&&id>=0&&id<8,crime=route==='cases',world=route==='space';
 const store='tarsasest.session.v7.'+route,canSave=crime||world||game&&![1,5].includes(id);
 const names=roster();if(!names.length)names.push('Vendég');
 const raw=read(key),data=Array.isArray(raw)?raw.filter(x=>typeof x?.name==='string'&&[x.xp,x.games,x.best,x.avatar,x.current].every(y=>Number.isSafeInteger(y)&&y>=0)):[];
 function profile(name,k){
 let p=data.find(x=>x.name===name);
 if(!p){p={name,xp:0,games:0,best:0,current:0,avatar:k,season};data.push(p)}
 if(p.season!==season){p.season=season;p.current=0}
 return p;
 }
 const crew=names.map(profile);
 let active=crew.findIndex(x=>x.name===read(key+'.active'));if(active<0)active=0;
 let s=game?strategyStart(id):{},note='',awarded=false,history=[];
 const b=(label,k,on=false)=>'<button type="button" class="'+(on?'primary':'secondary')+'" data-seven="'+k+'">'+esc(label)+'</button>';
 function show(title,description,body){
 root.innerHTML=`<section class="section six hub7"><a href="${game||world||crime?'#seven':'#home'}">← ${game||world||crime?'Kalandok':'Klub'}</a>
 <h1>${esc(title)}</h1><p>${esc(description)}</p><div class="panel stage7">${body}</div>
 ${game||world||crime?'<div class="row">'+b('Újrakezdés','reset')+'<a href="#profile">Profil · '+esc(names[active])+'</a></div>':''}
 <small role="status">${esc(note)}</small></section>`;
 }
 function finish(title,msg,xp){
 const p=crew[active];
 if(!awarded){p.xp+=xp;p.current+=xp;p.games++;p.best=Math.max(p.best,xp);awarded=true;
 note=save(key,data)?'A profil frissült.':'A profil ezen az eszközön nem menthető.';clear(store);feedback('end')}
 show(title,msg,'<div class="award7">'+portrait(p.avatar)+'<strong>'+esc(p.name)+' · +'+xp+' XP</strong><p>'+Math.floor(p.xp/300+1)+'. szint</p></div>'+b('Új játék','reset')+'<a class="secondary" href="#league">Bajnokság</a>');
 }
 function profiles(){
 show('A társaság',season+' · Az aktív profil kapja a kalandok teljesítési pontjait. 300 XP egy szint.',`
 <a href="#players">Játékosok szerkesztése</a>
 ${crew.map((p,i)=>'<article class="profile7">'+portrait(p.avatar)+'<h2>'+esc(p.name)+'</h2><p>'+Math.floor(p.xp/300+1)+'. szint · '+p.xp+' XP · '+p.games+' játék</p><progress max="300" value="'+p.xp%300+'"></progress><p>Rekord: '+p.best+' XP · Szezon: '+p.current+' XP</p><p>'+(p.games>=10?'🏆 Rutinos kalandor':p.games?'⭐ Első küldetés':'Első küldetés előtt')+'</p>'+b('Avatar','avatar'+i)+b(active===i?'Aktív':'Kiválasztás','active'+i,active===i)+'</article>').join('')}
 <h2>Szezonranglista</h2><ol>${[...crew].sort((a,b)=>b.current-a.current).map(p=>'<li>'+esc(p.name)+' · '+p.current+'</li>').join('')}</ol>
 ${crew.length>1?'<h2>XP alapján javasolt csapatok</h2>'+balance(crew).map((a,i)=>'<p>'+['🟠','🔵'][i]+' '+a.map(esc).join(', ')+'</p>').join(''):''}
 <h2>Játékest összeállítása</h2><p>Az alábbi választás új sorrendet állít be a Játékmesterben.</p>
 ${b('Rövid · 3 játék','plan3')}${b('Hosszú · 5 játék','plan5')}<a href="#league">Társaságok és kupák</a>`);
 }
 const hub={s,show,finish,button:b};
 function draw(){
 hub.s=s;
 if(game)return strategy(hub);
 if(crime)return detective(hub);
 if(world)return space(hub);
 if(route==='profile')return profiles();
 show('Kalandok és stratégia','Válasszatok asztalt. A közös játékokat egy kijelzőn irányíthatjátok.',`
 <div class="tiles6"><a href="#space">${cover('fest-vault')}<b>Térkapuk · 40 szoba</b></a><a href="#cases">${cover('fest-casebook')}<b>Ügytár · 30 nyomozás</b></a>
 ${titles.map((v,i)=>'<a href="#seven/'+i+'">'+cover(art[i])+'<b>'+v+'</b><small>'+['2 fő','4 fő','2 fő','1–6 fő','1–6 fő','4 fő','2 fő','1–6 fő'][i]+'</small><p>'+rules[i]+'</p></a>').join('')}</div><a class="primary" href="#profile">Profilok és szezonok</a>`);
 }
 const advance=k=>game?play(s,k):crime?investigate(s,k):roomAction(s,k);
 const old=canSave?read(store):null;
 if(Array.isArray(old)&&old.length&&old.length<1000&&old.every(k=>typeof k==='string'&&/^[a-z0-9]{1,14}$/.test(k))){
 try{
 for(const k of old){
 if(id===3&&/^wave[012]{6}$/.test(k))s.threat=k.slice(4).split('').map(Number);
 else {draw();if(!root.querySelector('[data-seven="'+k+'"]'))throw Error();advance(k);if(s.result||s.won||s.closed)throw Error()}
 }
 history=old;note='A mentett játék folytatódik.';
 }catch{s=game?strategyStart(id):{};clear(store)}
 }
 if(id===3&&!history.length)history=['wave'+s.threat.join('')];
 function reset(){clear(store);s=game?strategyStart(id):{};history=id===3?['wave'+s.threat.join('')]:[];note='';awarded=false}
 root.addEventListener('click',e=>{
 const k=e.target.closest('[data-seven]')?.dataset.seven;if(!k)return;
 const scroll=root.closest('#shell'),y=scroll.scrollTop;
 if(k==='reset')reset();
 else if(route==='profile'){
 const i=+k.match(/\d+$/)[0];
 if(k.startsWith('avatar')){crew[i].avatar=(crew[i].avatar+1)%20;save(key,data)}
 if(k.startsWith('active')){active=i;save(key+'.active',names[i])}
 if(k.startsWith('plan')){
 if(!confirm('Új programot állítsunk össze a jelenlegi helyett?'))return;
 const pool=crew.length>=4?['activity','derby','echo','atlas','rebus']:['casebook','recall','vault','era','tale'];
 if(!put('queue',pool.slice(0,i))){note='A program mentése nem sikerült.';return draw()}
 location.hash='party5';return;
 }
 }else{
 advance(k);
 if(canSave){history.push(k);note=save(store,history)?'Automatikus mentés ezen az eszközön.':'A mentés nem sikerült.'}
 }
 draw();
 scroll.scrollTop=awarded||/^(reset|site|file)/.test(k)?0:y;
 },{signal});
 signal.addEventListener('abort',releaseFeedback,{once:true});
 draw();
}
