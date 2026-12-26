import {rooms} from './adventure5.mjs';
import {feedback} from './ui.mjs';

const tools=[
 'kanóc|olaj|mécses|A láng fényében két szám rajzolódik ki a falon.',
 'fogantyú|acélrúd|váltókar|A váltó átfordul, a sín mellett két tábla emelkedik fel.',
 'lencse|rézcső|távcső|A kupola résében két számozott csillagot látsz.',
 'szórófej|víztartály|permetező|A párás üvegen két szám válik láthatóvá.',
 'ecsetfej|nyél|porecset|A kőbe két számot véstek a homok alatt.',
 'izzó|lámpatest|reflektor|Fény esik a függönyre varrt két számra.',
 'mágnes|zsinór|mágneses horog|Egy számpárt húzol ki a vízből.',
 'színes fólia|keret|olvasószűrő|A vörös tinta eltűnik, két szám marad.',
 'elem|hősugárzó|jégolvasztó|A jégbe fagyott lemez két számot rejt.',
 'fogaskerék|rugó|óramű|Két számláló áll meg egyszerre.',
 'antenna|vevő|rádió|Az adás két számot ismétel.',
 'festék|bélyegző|pecsét|A jegyen két szám jelenik meg.',
 'kova|acél|szikravető|A fáklya fényében két szám látszik a pajzson.',
 'kazetta|magnó|lejátszó|A felvétel két számot diktál.',
 'szűrő|szemüveg|hővédő szemüveg|A ragyogás mögött két számot látsz.'
].map(s=>s.split('|'));
export function puzzle(i){
 const a=4+i%6,b=1+(i*3)%4,c=2+i%4;
 const rules=['Add össze a két számot, majd szorozd meg az összeget a pecsét értékével.','Szorozd össze a két számot, majd add hozzá a pecsét értékét.','A két számot olvasd össze balról jobbra, majd vond ki a pecsét értékét.'];
 return {a,b,c,rule:rules[i%3],code:[(a+b)*c,a*b+c,10*a+b-c][i%3],parts:tools[i]};
}
export function escapeRoom(root,signal){
 let i,found,selected,built,used,hints,msg,finished;
 function setup(){
 root.innerHTML='<section class="section six"><a href="#solo/vault">← Szabadulószoba</a><h1>Tárgyvadászat</h1><p>Kutasd át a helyszínt, párosíts két tárgyat, majd nyisd ki a kijáratot.</p><div class="tiles6">'+rooms.map(([icon,name],n)=>'<button class="secondary" data-room="'+n+'">'+icon+' '+name+'</button>').join('')+'</div></section>';
 }
 const btn=(k,label,on=false)=>'<button class="'+(on?'primary':'secondary')+'" data-key="'+k+'">'+label+'</button>';
 function draw(){
 const [icon,name,intro]=rooms[i],{a,b,c,rule,parts}=puzzle(i);
 const bag=[parts[0],parts[1],'pecsét · '+c,'kódlap'];
 const slots=['Fiók','Polc','Láda','Képkeret'];
 const slot=k=>(k+i)%4;
 root.innerHTML=`<section class="section six"><a href="#games">← Játékok</a><h1>${icon} ${name}</h1>
 <div class="panel">${finished?`<h2>${hints?'Kijutottatok!':'Mesteri szökés!'}</h2><p>${hints?'A segítséggel sikerült kinyitni az ajtót.':'Segítség nélkül minden titkot megfejtettetek.'}</p>${btn('rooms','Másik helyszín')}`:`
 <p>${intro}</p>
 <div class="room6" style="--h:${i*23}"><svg aria-hidden="true" viewBox="0 0 360 180"><path fill="#03041c88" d="M0 0L70 30V132L0 180ZM360 0L290 30V132L360 180ZM0 180L70 132H290L360 180Z"/><path fill="#121328" stroke="#fdd994" stroke-width="2" d="M135 145V66a45 45 0 0 1 90 0V145Z"/><text x="180" y="95" text-anchor="middle" font-size="40">${icon}</text><circle cx="211" cy="106" r="4" fill="gold"/></svg>
 ${slots.map((s,k)=>btn(k,found.has(slot(k))?'✓ '+s:s,found.has(slot(k)))).join('')}</div>
 <h2>Hátizsák · ${found.size}/4</h2><div class="row">${[...found].filter(k=>!built||k>1).map(k=>btn('bag'+k,bag[k],selected.has(k))).join('')}${built?btn('use',parts[2]+' használata',true):found.size>=2?btn('join','Összeillesztés'):''}</div>
 ${found.has(3)?'<p>Kódlap · '+rule+'</p>':''}
 ${used?'<p>'+parts[3]+' <strong>'+a+' · '+b+'</strong></p>':''}
 <p role="status">${msg}</p>
 ${used&&found.size===4?'<form><label class="field">Kijárati kód<input required inputmode="numeric" maxlength="3"></label><button class="primary">Nyitás</button></form>':''}
 <div class="row">${btn('hint','Segítség · '+hints+'/3')}${btn('rooms','Helyszínek')}</div>`}</div></section>`;
 }
 root.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 if(el.hasAttribute('data-room')){i=+el.dataset.room;found=new Set();selected=new Set();built=used=finished=false;hints=0;msg='Érintsd meg a négy rejtekhelyet!';return draw()}
 const k=el.dataset.key;if(!k)return;
 const {parts,code}=puzzle(i);
 if(k==='rooms')return setup();
 if(k==='hint'){hints=Math.min(3,hints+1);msg=['Nézz be mind a négy helyre. A pecsét és a kódlap a számoláshoz kell.',parts[0]+' + '+parts[1]+' → '+parts[2]+'. Használd az elkészült eszközt!','A kijárat kódja '+code+'.'][hints-1]}
 else if(k==='use'){used=true;msg='A két számot a kódlap szerint használd.'}
 else if(k==='join'){built=selected.size===2&&selected.has(0)&&selected.has(1);selected.clear();msg=built?'Elkészült az eszköz. Próbáld ki!':'Két összeillő tárgyat jelölj ki.';feedback(built?'correct':'miss')}
 else if(k.startsWith('bag')){const n=+k.slice(3);if(selected.has(n))selected.delete(n);else selected.add(n);msg='Kijelölve: '+selected.size}
 else {found.add((+k+i)%4);msg=found.size===4?'Minden megvan. Használd a hátizsákot!':'Tárgy a hátizsákban.'}
 draw();
 },{signal});
 root.addEventListener('submit',e=>{e.preventDefault();finished=+e.target.querySelector('input').value===puzzle(i).code;msg='A zár nem enged. Ellenőrizd a sorrendet!';feedback(finished?'end':'miss');draw()},{signal});
 setup();
}
