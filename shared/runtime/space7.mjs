import {seals} from './depth10.mjs';
import {rooms} from './adventure5.mjs';
import {feedback} from './ui.mjs';
export const sites=[...rooms.map(([x,name])=>[x,name]),...('⚓ Szellemkomp|🪐 A Szaturnusz gyűrűje|🎨 Festőpadlás|🛸 Idegen állomás|🌲 A fák őre|💎 Kristálybánya|🌋 Tűztemplom|⚙️ A gépész titka|🏰 Északi torony|🐚 Korallpalota|🎥 Filmszalag|🗝️ Az elveszett széf|🌙 Holdkert|📡 Jeladó|🎪 Az illuzionista|🎹 Hangversenyterem|⏳ Homokvihar|🏔️ Hegyi bunker|🗿 Kőarcok|🌉 A híd alatt|🧊 Jégpalota|🥀 Tüskekastély|🛰️ Vészpálya|🔬 Az elhagyott labor|🧭 A végső expedíció').split('|').map(v=>[v.split(' ')[0],v.slice(v.indexOf(' ')+1)])];
export function lock(i){
 const left=1+(i*7)%9,right=1+Math.floor(i/9),offset=i%4+1;
 return {left,right,offset,code:(10*left+right)+offset,door:(i+2)%4};
}
export function roomAction(s,key){
 if(/^(site|gate)/.test(key))return Object.assign(s,{deep:key.startsWith('gate'),site:+key.slice(4),wall:0,turn:0,zone:0,lamp:false,dials:[0,0],visited:[]});
 const {door}=lock(s.site),p=puzzle(s.site),code=s.deep?p.code:lock(s.site).code;
 if(s.inner){
 if(key==='erase')s.answer=s.answer.slice(0,-1);
 if(/^num[0-9]$/.test(key)&&s.answer.length<2)s.answer+=key.at(-1);
 if(key==='unlock'){
 s.won=s.answer!==''&&Number(s.answer)===seals[s.site].value;
 if(!s.won){s.answer='';s.note='A pecsét zárva maradt. Ellenőrizd a számolást.'}
 }
 return;
 }
 if(key==='left'||key==='right')s.wall=(s.wall+(key==='left'?3:1))%4;
 if(key==='lamp')s.lamp=!s.lamp;
 if(key==='forward')s.zone=Math.min(2,s.zone+1);
 if(key==='back')s.zone=Math.max(0,s.zone-1);
 if(key==='turn')s.turn=(s.turn+1)%4;
 if(key==='search'&&s.lamp&&s.zone===2&&s.wall!==door)s.visited[s.wall]=true;
 if(key==='dial0'||key==='dial1'){const k=+key.at(-1);s.dials[k]=(s.dials[k]+1)%10}
 if(key==='open')s.won=s.wall===door&&s.zone===2&&(!s.deep||s.fixed===true)&&+s.dials.join('')===code&&s.visited.filter(Boolean).length===3&&s.turn===2;
 s.note=key==='open'&&!s.won?'A zár még tart. Ellenőrizd a jeleket és a tárcsákat.':'';
 if(key.startsWith('tool')&&s.visited[(door+1)%4]&&s.visited[(door+2)%4]){
 s.fixed=+key.slice(4)===p.key;s.note=s.fixed?'A szerkezet kinyílt.':'A szerkezet nem reagál. Próbálj másik eszközt.';
 }
 if(s.won&&s.deep){s.inner=true;s.won=false;s.answer='';s.note='';return}
 if(key==='open'&&!s.won)feedback('miss');
}
export function space(h){
 const {s,button:b,show,finish}=h;
 if(s.site==null)return show('Térkapuk','40 kamarapálya. Fordulj a falakhoz, lépj közel, és lámpával keresd a rejtett jeleket.',sites.map(([x,n],k)=>b(x+' '+n,'gate'+k)).join(''));
 const [icon,name]=sites[s.site],{left,right,offset,door}=lock(s.site);
 if(s.won)return finish('Megnyílt a titkos átjáró',name+' · A zár kódja '+s.dials.join('')+'. '+(s.deep?'Megtalált lelet · '+puzzle(s.site).relic:''),100);
 if(s.inner){
 const item=seals[s.site];
 return show(name,'Belső pecsét · '+puzzle(s.site).relic,`<blockquote>${item.question}</blockquote>
 <h2 aria-live="polite">Megfejtés · ${s.answer||'–'}</h2><div class="grid7">${[1,2,3,4,5,6,7,8,9,0].map(n=>b(String(n),'num'+n)).join('')}${b('Törlés','erase')}${b('Nyitás','unlock',true)}</div>
 <p role="status">${s.note}</p><details><summary>Rávezetés</summary><p>${item.hint}</p></details>`);
 }
 const role=k=>(k+4-door)%4,labels=['Átjáró','Bal oldali jel','Jobb oldali jel','Kristály'],dir=['Észak','Kelet','Dél','Nyugat'];
 const known=k=>s.visited[(door+k)%4];
 const digit=k=>[icon,left,right,'◇'][role(k)];
 const art=k=>`<div class="wall7"><strong>${s.visited[k]?digit(k):role(k)===0?'⚿':icon}</strong><small>${dir[k]}</small></div>`;
 show(name,dir[s.wall]+' · '+labels[role(s.wall)]+' · '+['Bejárat','Szoba közepe','Fal mellett'][s.zone],`
 <div class="viewport7" aria-hidden="true"><div class="world7">${[0,1,2,3].map(art).join('')}<div class="ground7"></div></div></div>
 <div class="keys7">${b('↶ Balra','left')}${b('Előre','forward')}${b('Jobbra ↷','right')}${b('Hátra','back')}${b(s.lamp?'Fény ki':'Lámpa','lamp',s.lamp)}</div>
 ${s.zone===2&&role(s.wall)?s.lamp?b('Rejtekhely átvizsgálása','search'):'<p>Kapcsold fel a lámpát!</p>':'<p>A falnál lámpával kereshetsz. A kapunál állítsd be a kódot.</p>'}
 <p>Bal jel · ${known(1)?left:'?'}　Jobb jel · ${known(2)?right:'?'}</p>
 ${s.deep?inventory(s,b,known):''}
 ${known(3)?'<div class="gem7"><i>◇</i><i>+'+offset+'</i></div>'+b('Kristály forgatása','turn')+'<p>A hátoldali értéket add a megfejtéshez. Hagyd a hátoldalt elöl.</p>':''}
 ${s.zone===2&&s.wall===door?'<div class="keys7">'+b('Tízes · '+s.dials[0],'dial0')+b('Egyes · '+s.dials[1],'dial1')+b('Nyitás','open')+'</div>':''}
 <p role="status">${s.note||''}</p><details><summary>Segítség</summary>Mindhárom rejtekhelyet vizsgáld át. A kristályt kétszer fordítsd el. A kapunál a számjegyekre koppintva állítsd be az eredményt. Egyjegyű szám elé írj nullát.</details>`);
}

const relics='Fresnel-lencse|menetjegy|csillagtérkép|metszőolló|homokóra|súgópéldány|búvárharang|könyvjelző|jégcsákány|hajszálrugó|oxigénpalack|bűvészpálca|viaszpecsét|keverőpult|bazaltlap|horgony|gyűrűszilánk|ecset|űrszonda|makk|ametiszt|obszidián|fogaskerék|címer|gyöngy|filmtekercs|rézkulcs|holdkő|antenna|cilinder|hangvilla|iránytű|jelzőpisztoly|kőtábla|láncszem|jégvirág|tövis|napelem|pipetta|napló'.split('|');
const tools=['Prizma','Mágnes','Hangvilla','Tükör','Szénrúd'];
const puzzles=[
 ['A fehér fénysugár alatt három különböző színű érzékelő vár.','A színeket szét kell választani.','A vörös fény az első számjegyre esik. Duplázd meg a bal jelet, majd add hozzá a jobb jelet.'],
 ['A zárt üvegcső alján vasreszelék, fölötte egy kapcsoló.','Érintés nélkül emeld fel a vasat.','A reszelék szorzásjelet rajzol. Szorozd össze a két jelet.'],
 ['Az üvegen egyetlen hangjegy és egy rezgésérzékelő látszik.','Tiszta hangra van szükség.','Két visszhang érkezik jobbról. A bal jelhez add hozzá a jobb jel kétszeresét.'],
 ['A felirat betűi fordítva állnak. A teremőr bal keze a jobb oldalon van.','Olvasd visszafelé.','Cseréld fel a két számjegyet. A jobb jel lesz a tízes.'],
 ['A papír üres, de a körmöd apró barázdákba akad.','Satírozd át a lapot.','A lapra egy tízest és egy összeadásjelet írtak. A jelek összegéhez adj tízet.']
];
export function puzzle(i){
 const {left:a,right:b,offset}=lock(i),k=i%5;
 return {relic:relics[i],key:k,code:[2*a+b,a*b,a+2*b,b*10+a,10+a+b][k]+offset,lines:puzzles[k]};
}
function inventory(s,b,known){
 const {relic,lines}=puzzle(s.site);
 if(!known(1))return '<p>Az első szerszámkészlet a bal jel mögött van.</p>';
 if(!known(2))return '<p>Megvan a szerszámkészlet. Keress hozzá szerkezetet a jobb jelnél.</p>';
 if(s.fixed)return '<blockquote>Lelet · '+relic+'<br>'+lines[2]+' Végül add hozzá a kristály értékét.</blockquote>';
 return '<h2>Műhely · '+relic+'</h2><p>'+lines[0]+'</p><div class="tools8">'+tools.map((_,j)=>(j+3+Math.floor(s.site/4))%5).map(k=>b(tools[k],'tool'+k)).join('')+'</div><details><summary>Szerszámtipp</summary>'+lines[1]+'</details>';
}
