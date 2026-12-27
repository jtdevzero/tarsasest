import {rooms} from './adventure5.mjs';
import {feedback} from './ui.mjs';
export const sites=[...rooms.map(([x,name])=>[x,name]),...('⚓ Szellemkomp|🪐 A Szaturnusz gyűrűje|🎨 Festőpadlás|🛸 Idegen állomás|🌲 A fák őre|💎 Kristálybánya|🌋 Tűztemplom|⚙️ A gépész titka|🏰 Északi torony|🐚 Korallpalota|🎥 Filmszalag|🗝️ Az elveszett széf|🌙 Holdkert|📡 Jeladó|🎪 Az illuzionista|🎹 Hangversenyterem|⏳ Homokvihar|🏔️ Hegyi bunker|🗿 Kőarcok|🌉 A híd alatt|🧊 Jégpalota|🥀 Tüskekastély|🛰️ Vészpálya|🔬 Az elhagyott labor|🧭 A végső expedíció').split('|').map(v=>[v.split(' ')[0],v.slice(v.indexOf(' ')+1)])];
export function lock(i){
 const left=1+(i*7)%9,right=1+Math.floor(i/9),offset=i%4+1;
 return {left,right,offset,code:(10*left+right)+offset,door:(i+2)%4};
}
export function roomAction(s,key){
 if(key.startsWith('site'))return Object.assign(s,{site:+key.slice(4),wall:0,turn:0,zone:0,lamp:false,dials:[0,0],visited:[]});
 const {code,door}=lock(s.site);
 if(key==='left'||key==='right')s.wall=(s.wall+(key==='left'?3:1))%4;
 if(key==='lamp')s.lamp=!s.lamp;
 if(key==='forward')s.zone=Math.min(2,s.zone+1);
 if(key==='back')s.zone=Math.max(0,s.zone-1);
 if(key==='turn')s.turn=(s.turn+1)%4;
 if(key==='search'&&s.lamp&&s.zone===2&&s.wall!==door)s.visited[s.wall]=true;
 if(key==='dial0'||key==='dial1'){const k=+key.at(-1);s.dials[k]=(s.dials[k]+1)%10}
 if(key==='open')s.won=+s.dials.join('')===code&&s.visited.filter(Boolean).length===3&&s.turn===2;
 s.note=key==='open'&&!s.won?'A zár még tart. Ellenőrizd a jeleket és a tárcsákat.':'';
 if(['search','open','turn'].includes(key))feedback(key==='open'?(s.won?'end':'miss'):'tap');
}
export function space(h){
 const {s,button:b,show,finish}=h;
 if(s.site==null)return show('Térkapuk','40 kamarapálya. Fordulj a falakhoz, lépj közel, és lámpával keresd a rejtett jeleket.',sites.map(([x,n],k)=>b(x+' '+n,'site'+k)).join(''));
 const [icon,name]=sites[s.site],{left,right,offset,door}=lock(s.site);
 if(s.won)return finish('Megnyílt a titkos átjáró',name+' · A két számjegy és a kristály összege feloldotta a zárat.',100);
 const role=k=>(k+4-door)%4,labels=['Átjáró','Bal oldali jel','Jobb oldali jel','Kristály'],dir=['Észak','Kelet','Dél','Nyugat'];
 const known=k=>s.visited[(door+k)%4];
 const digit=k=>[icon,left,right,'◇'][role(k)];
 const art=k=>`<div class="wall7" style="--angle:${k*90}deg"><strong>${s.visited[k]?digit(k):role(k)===0?'⚿':icon}</strong><small>${dir[k]}</small></div>`;
 show(name,dir[s.wall]+' · '+labels[role(s.wall)]+' · '+['Bejárat','Szoba közepe','Fal mellett'][s.zone],`
 <div class="viewport7" aria-hidden="true" style="--h:${s.site*47};--light:${s.lamp?1:.48}"><div class="world7" style="transform:translateZ(${s.zone*28}px) rotateY(${-90*s.wall}deg)">${[0,1,2,3].map(art).join('')}<div class="ground7"></div></div></div>
 <div class="keys7">${b('↶ Balra','left')}${b('Előre','forward')}${b('Jobbra ↷','right')}${b('Hátra','back')}${b(s.lamp?'Fény ki':'Lámpa','lamp',s.lamp)}</div>
 ${s.zone===2&&role(s.wall)?s.lamp?b('Rejtekhely átvizsgálása','search'):'<p>Kapcsold fel a lámpát!</p>':'<p>Két lépésre van a fal a bejárattól.</p>'}
 <p>Bal jel · ${known(1)?left:'?'}　Jobb jel · ${known(2)?right:'?'}</p>
 ${known(3)?'<div class="gem7" style="transform:perspective(300px) rotateY('+s.turn*90+'deg)"><i>◇</i><i>+'+offset+'</i></div>'+b('Kristály forgatása','turn')+'<p>A hátoldali értéket add a két számjegyből képzett számhoz. Hagyd a hátoldalt elöl.</p>':''}
 ${s.zone===2&&s.wall===door?'<div class="keys7">'+b('Tízes · '+s.dials[0],'dial0')+b('Egyes · '+s.dials[1],'dial1')+b('Nyitás','open')+'</div>':''}
 <p role="status">${s.note||''}</p><details><summary>Segítség</summary>Mindhárom rejtekhelyet vizsgáld át. A kristályt kétszer fordítsd el. A kapunál a számjegyekre koppintva állítsd be az összeget.</details>`);
}
