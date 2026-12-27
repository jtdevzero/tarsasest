import {extras,extraMove,extraView,painting} from './depth10.mjs';
import {coast,coastMove,feature9} from './coast9.mjs';
import {strategyStart,strategy,titles,rules,play} from './strategy7.mjs';
import {space,roomAction} from './space7.mjs';
import {detective,investigate,portrait} from './cases7.mjs';
import {roster} from './league.mjs';
import {esc,feedback,releaseFeedback} from './ui.mjs';
import {cover} from './covers.mjs';
import {put} from './party5.mjs';
const date=new Date(),season=date.getFullYear()+' / '+(1+Math.floor(date.getMonth()/3))+'. negyedév';

const key='tarsasest.progress.v7';
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function save(k,v){try{const encoded=JSON.stringify(v);localStorage.setItem(k,encoded);return localStorage.getItem(k)===encoded}catch{return false}}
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
 const legacy='tarsasest.session.v7.'+route,canSave=crime||world||game&&![1,5].includes(id);
 const names=roster();if(!names.length)names.push('Vendég');
 const raw=read(key),data=Array.isArray(raw)?raw.filter(x=>typeof x?.name==='string'&&[x.xp,x.games,x.best,x.avatar,x.current].every(y=>Number.isSafeInteger(y)&&y>=0)):[];
 function profile(name,k){
 let p=data.find(x=>x.name===name);
 if(!p){p={name,xp:0,games:0,best:0,current:0,avatar:k,season};data.push(p)}
 if(p.season!==season){p.season=season;p.current=0}
 return p;
 }
 const crew=names.map(profile);
 for(const p of crew)p.stamps=[...new Set((Array.isArray(p.stamps)?p.stamps:[]).filter(x=>typeof x==='string'&&/^(c[0-2]?\d|r[0-3]?\d|g[0-7])$/.test(x)))];
 const stamp=()=>crime?'c'+s.caseId:world?'r'+s.site:'g'+id;
 function journal(){
 const stamps=crew[active].stamps;
 return '<details class="journal8"><summary>Expedíciós napló · '+stamps.length+' / 78</summary><p>Egy pecsét jár minden bizonyított ügyért, nyitott kapuért és végigjátszott stratégiai asztalért. Minden tízedik pecsét +100 XP.</p>'+[['c',30,'Ügytár','#cases'],['r',40,'Térkapuk','#space'],['g',8,'Stratégia','#seven']].map(([prefix,total,name,url])=>{
 const n=stamps.filter(x=>x.startsWith(prefix)).length;
 return '<a href="'+url+'">'+name+' · '+n+' / '+total+'</a><progress max="'+total+'" value="'+n+'"></progress>'
 }).join('')+'</details>';
 }
 let active=crew.findIndex(x=>x.name===read(key+'.active'));if(active<0)active=0;
 const store='tarsasest.session.v10.'+route+'.'+encodeURIComponent(names[active]);
 let pending=null;
 let s=game?strategyStart(id):{},note='',awarded=false,history=[];
 const b=(label,k,on=false)=>'<button type="button" class="'+(on?'primary':'secondary')+'" data-seven="'+k+'">'+(/^(gate|story)/.test(k)&&crew[active].stamps.includes((world?'r':'c')+k.match(/\d+/)[0])?'✓ ':'')+esc(label)+'</button>';
 function show(title,description,body){
 root.innerHTML=`<section class="section six hub7"><a href="${game||world||crime?'#seven':'#home'}">← ${game||world||crime?'Kalandok':'Klub'}</a>
 <h1>${esc(title)}</h1><p>${esc(description)}</p>${route==='profile'||route==='seven'||crime&&s.caseId==null||world&&s.site==null?journal():''}<div class="panel stage7">${game?painting(id):crime&&s.caseId!=null&&!s.chapter&&!s.extra?skyline(8):''}${crime&&s.caseId==null||world&&s.site==null?feature9(b,crime)+extras(b,crime):''}${body}</div>
 ${(game||world||crime)&&!awarded?'<div class="row">'+b('Újrakezdés','reset')+'<a href="#profile">Profil · '+esc(names[active])+'</a></div>':''}
 <small role="status">${esc(note)}</small></section>`;
 const viewport=root.querySelector('.viewport7');
 if(viewport){
 viewport.style.setProperty('--h',String(s.site*47));
 viewport.style.setProperty('--light',s.lamp?'1':'.48');
 viewport.querySelectorAll('.wall7').forEach((wall,k)=>wall.style.setProperty('--angle',k*90+'deg'));
 viewport.querySelector('.world7').style.transform=`translateZ(${s.zone*28}px) rotateY(${-90*s.wall}deg)`;
 const gem=root.querySelector('.gem7');if(gem)gem.style.transform=`perspective(300px) rotateY(${[0,76,180,284][s.turn]}deg)`;
 }
 }
 function finish(title,msg,xp){
 const p=crew[active];
 if(!awarded&&xp>0){if((!crime||s.closed===1)&&(!world||s.won!==2)&&!p.stamps.includes(stamp())){p.stamps.push(stamp());if(p.stamps.length%10===0){xp+=100;msg+=' · Fejezetbónusz +100 XP'}}p.xp+=xp;p.current+=xp;p.games++;p.best=Math.max(p.best,xp);awarded=true;
 pending={title,msg,xp};persist();feedback('end')}
 if(xp===0){awarded=true;clear(store);note='Erre a befejezésre nem jár XP vagy pecsét.'}
 show(title,msg,'<div class="award7">'+portrait(p.avatar)+'<strong>'+esc(p.name)+' · '+(pending?'Függőben · ':'+')+xp+' XP</strong><p>'+Math.floor(p.xp/300+1)+'. szint</p></div>'+(pending?b('Mentés újrapróbálása','retry',true):'')+(s.chapter==='dive'?'<a class="primary" href="#space">Folytatás · A köd tornya</a>':'')+b('Új játék','reset')+'<a class="secondary" href="#league">Bajnokság</a>');
 }
 function persist(){
 if(save(key,data)){clear(store);pending=null;note='A profil frissült.'}
 else note='A pontokat nem sikerült menteni. Szabadíts fel helyet, majd próbáld újra.';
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
 if(s.extra)return extraView(hub);
 if(s.chapter)return coast(hub);
 if(game)return strategy(hub);
 if(crime)return detective(hub);
 if(world)return space(hub);
 if(route==='profile')return profiles();
 show('Kalandok és stratégia','Válasszatok asztalt. A közös játékokat egy kijelzőn irányíthatjátok.',`
 <div class="tiles6"><a href="#space">${cover('fest-vault')}<b>Térkapuk · 40 szoba</b></a><a href="#cases">${cover('fest-casebook')}<b>Ügytár · 30 nyomozás</b></a>
 ${titles.map((v,i)=>'<a href="#seven/'+i+'">'+painting(i)+'<b>'+(crew[active].stamps.includes('g'+i)?'✓ ':'')+v+'</b><small>'+['2 fő','4 fő','2 fő','1–6 fő','1–6 fő','4 fő','2 fő','1–6 fő'][i]+'</small><p>'+rules[i]+'</p></a>').join('')}</div><a class="primary" href="#profile">Profilok és szezonok</a>`);
 }
 const advance=k=>s.extra||['pressroom','icecase','railway','stars'].includes(k)?extraMove(s,k):s.chapter||k==='tower'||k==='dive'?coastMove(s,k):game?play(s,k):crime?investigate(s,k):roomAction(s,k);
 let old=canSave?read(store):null;
 if(canSave&&!old&&Array.isArray(read(legacy))&&!read(legacy+'.bound')&&confirm('Korábbi, név nélküli mentést találtam. Ehhez a profilhoz tartozik? '+names[active])){
 const original=read(legacy);
 if(save(store,original)){old=original;save(legacy+'.bound',true)}
 }
 if(Array.isArray(old)&&old.length&&old.length<1000&&old.every(k=>typeof k==='string'&&/^[a-z0-9]{1,14}$/.test(k))){
 try{
 for(const k of old){
 if(id===2&&/^news[0-5]{6}$/.test(k)&&new Set(k.slice(4)).size===6&&!s.round&&!s.market){advance('market');s.market=k.slice(4).split('').map(Number)}
 else if(id===3&&/^wave[012]{6}$/.test(k))s.threat=k.slice(4).split('').map(Number);
 else {draw();if(!root.querySelector('[data-seven="'+k+'"]'))throw Error();advance(k);if(s.result||s.won||s.closed)throw Error()}
 }
 history=old;note='A mentett játék folytatódik.';
 }catch{s=game?strategyStart(id):{};note='Ez az állás nem tölthető vissza.'}
 }
 if(id===3&&!history.length)history=['wave'+s.threat.join('')];
 function reset(){pending=null;clear(store);s=game?strategyStart(id):{};history=id===3?['wave'+s.threat.join('')]:[];note='';awarded=false}
 root.addEventListener('click',e=>{
 const k=e.target.closest('[data-seven]')?.dataset.seven;if(!k)return;
 const scroll=root.closest('#shell'),y=scroll.scrollTop;
 if(pending&&k!=='retry'&&k!=='reset')return;
 if(k==='retry'&&pending){const {title,msg,xp}=pending;persist();return finish(title,msg,xp)}
 if(k==='reset'){if(pending&&!confirm('A pontok mentése még nem sikerült. Eldobod az állást?'))return;reset()}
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
 if(k!=='open'&&!s.result&&!s.won&&!s.closed)feedback(k==='link'||k.startsWith('tool')?(s.linked||s.fixed?'correct':'miss'):crime?'paper':world?'gate':'piece');
 if(canSave&&!s.result&&!s.won&&!s.closed){history.push(k==='market'?'news'+s.market.join(''):k);note=save(store,history)?'Automatikus mentés ezen az eszközön.':'A mentés nem sikerült.'}
 }
 draw();
 scroll.scrollTop=awarded||/^(reset|pressroom|icecase|railway|stars|choice|open|tower|dive|trial|return|site|file|gate|story|review|board)/.test(k)?0:y;
 },{signal});
 signal.addEventListener('abort',releaseFeedback,{once:true});
 draw();
}

function skyline(n){
 const hue=[258,196,222,347,173,274,201,323,193,245][n];
 const symbols=[
 'M280 71l-9-34 18 13 11-22 11 22 18-13-9 34zM280 79h40',
 'M265 44l35 7 35-7-8 23-19 1-8-7-8 7-19-1zM278 55l11 4m22 0 11-4',
 'M268 80V29m0 51h66m-58-17 16-16 14 9 23-27m-14 0h14v14',
 'M305 22l-29 37h21l-5 28 32-41h-20z',
 'M277 26h46m-46 56h46m-40-56c0 26 34 29 34 56m0-56c0 26-34 29-34 56',
 'M264 41l36-18 36 18zM270 79h60m-53-31v24m15-24v24m16-24v24m15-24v24',
 'M268 44l16-16h32l16 16-32 40zM268 44h64m-32 40-12-40 12-16 12 16z',
 'M270 43h60v38h-60zM270 43l-3-13 59-10 3 13zM282 31l6 9m9-12 6 9m9-12 6 9',
 'M285 49a19 19 0 1 0 38 0 19 19 0 1 0-38 0m5 14-18 18',
 'M276 81V50a24 24 0 0 1 48 0v31zM287 81V50a13 13 0 0 1 26 0v31M300 18v12'
 ];
 return `<svg class="scene8" viewBox="0 0 600 108" aria-hidden="true"><defs><radialGradient id="sky8"><stop stop-color="hsl(${hue} 66% 47%)"/><stop offset="1" stop-color="#111429"/></radialGradient></defs>
 <rect width="600" height="108" fill="url(#sky8)"/><path class="beam8" d="M0 0L600 80V108Z M600 0L0 90V100Z" fill="#abeaff" opacity=".14"/>
 ${Array.from({length:34},(_,i)=>`<circle cx="${i*113%600}" cy="${(i*i+17)%88}" r="${i%3*.45+.45}" fill="#f3f5ff"/>`).join('')}
 ${[0,1].map(j=>`<g transform="translate(${j*600} 0) scale(${1-2*j} 1)">${Array.from({length:13},(_,i)=>`<path d="M${20*i} 108v-${14+((n+5)*17+i*31)%54*(1-i/15)}h17v72" fill="#080e21"/><path d="M${20*i+8} 96v-6" stroke="#fdd79c"/>`).join('')}</g>`).join('')}
 <circle cx="300" cy="54" r="48" stroke="#dfc6ff" stroke-opacity=".6" fill="#100f33"/><path d="${symbols[n]}" stroke="#ffe0a2" stroke-width="3" stroke-linejoin="round" fill="none"/></svg>`;
}
