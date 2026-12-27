import {timeline} from './world5.mjs';
import {esc,feedback} from './ui.mjs';
import {roster} from './league.mjs';
import {cover} from './covers.mjs';
export const games6=[
 ['Hazugságvizsgáló','bluff',3,'Írj két igaz és egy hamis állítást. A többiek titokban szavaznak.'],
 ['Vaklicit','estimate',2,'Öt árverés, fejenként 20 érme. Minden licit elvész, a legmagasabb egyedi ajánlat nyer.'],
 ['Gondolatolvasó','wave',2,'Írjátok le külön az első szót, ami eszetekbe jut. Az egyezések pontot érnek.'],
 ['Időutazó','fest-era',1,'Rendezzetek öt eseményt a legrégebbitől a legújabbig.'],
 ['Rajztelefon','act',3,'Egy mondatból rajz, a rajzból új mondat lesz. A végén nézzétek meg a teljes láncot.'],
 ['Titkos küldetés','impostor',2,'Mindenki húz egy titkos feladatot. Az este végén közösen ellenőrizzétek.'],
 ['Túlélők','fest-vault',1,'Öt nap a szigeten. A készletek egyike sem fogyhat el. A döntéseket együtt hozzátok meg.'],
 ['Ki vagyok én?','homlok',2,'A többiek látják a nevet. Igen-nem kérdésekkel találd ki, ki vagy!']
];
import {people,prompts,missions,island} from './content7.mjs';
export const days=[
 ['Vihar közeleg.',['Építs tetőt',-1,-1,3],['Gyűjts esővizet',3,0,-1]],
 ['A zátonyon halraj villan.',['Halássz',-1,4,-1],['Javítsd meg a hálót',0,-1,2]],
 ['Tűző nap.',['Keress forrást',4,-1,-1],['Pihenj árnyékban',-1,-1,2]],
 ['Éjszaka szétnyílt a tető.',['Foltozd be',-2,-1,3],['Szedj gyümölcsöt',1,3,-2]],
 ['Hajó közeledik.',['Rakj jelzőtüzet',-1,0,-2],['Evezz elé',-2,-2,0]]
];
export function mix(list){
 const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;
}
export function auction(bids){return Math.max(0,...bids.filter(n=>bids.indexOf(n)===bids.lastIndexOf(n)))}
export function chronology(){
 const years=new Set(),a=[];
 for(const row of mix(timeline)){if(years.has(row[0]))continue;years.add(row[0]);a.push(row);if(a.length===5)break}
 return a;
}
export function table(root,g,signal){
 if(!games6[g]){
  root.innerHTML='<section class="section six"><a href="#home">← Klub</a><h1>Asztali játékok</h1><p>Egy telefon elég. A válaszok csak a játék végéig maradnak meg.</p><div class="tiles6">'+games6.map(([title,img,min,desc],i)=>'<a href="#table/'+i+'">'+cover('table-'+i)+'<b>'+title+'</b><small>'+min+'–8 fő</small><p>'+desc+'</p></a>').join('')+'</div></section>';return;
 }
 const [title,img,min,desc]=games6[g];
 let island7,N,n,r,score,cash,secret,rows,choices,answers,chain,stock,words,done,seconds,timer;
 let names=[],rounds=5;
 const player=k=>esc(names[k]||'Játékos '+(k+1));
 function options(){
 const saved=roster().slice(0,8);
 const count=Math.max(min,saved.length);
 const size='<label class="field">Játékosok<select name="players">'+Array.from({length:9-min},(_,i)=>'<option'+(min+i===count?' selected':'')+'>'+(min+i)+'</option>').join('')+'</select></label>';
 const who=[3,6].includes(g)?'':'<label class="field">Nevek (opcionális)<input name="names" autocomplete="off" maxlength="240" placeholder="Anna, Bence" value="'+esc(saved.join(', '))+'"><small>Vesszővel elválasztva, a megadott létszámig. A hiányzó nevek helyére sorszám kerül.</small></label>';
 const length=g===2?'<label class="field">Fordulók<select name="rounds"><option>5</option><option>10</option><option>20</option><option>30</option></select></label>':'';
 return '<div class="table-options">'+([3,6].includes(g)?'<input type="hidden" name="players" value="1">':size)+who+length+'</div>';
 }
 const btn=(text,key='ok',secondary=false)=>'<button type="button" class="'+(secondary?'secondary':'primary')+'" data-six="'+key+'">'+esc(text)+'</button>';
 const input=(key,label)=>'<label class="field">'+label+'<input autocomplete="off" name="'+key+'" required maxlength="90" pattern=".*\\S.*"></label>';
 const form=(fields,label='Kész')=>'<form>'+fields+'<button class="primary">'+label+'</button></form>';
 const list=a=>a.map((v,k)=>btn(v,k,true)).join('');
 const state=()=>score.map((v,k)=>player(k)+' · '+v+' pont').join(' / ');
 let action;
 function show(body,fn){
 clearInterval(timer);action=fn;
 root.innerHTML='<section class="section six"><a href="#table">← Asztali játékok</a><h1>'+title+'</h1><div class="panel">'+body+'</div></section>';
 root.querySelectorAll('[data-picture]').forEach(c=>c.getContext('2d').drawImage(chain[+c.dataset.picture],0,0));
 root.closest('#shell').scrollTop=0;
 }
 function setup(){show(cover('table-'+g)+'<p>'+desc+'</p>'+form((g===6?'<label class="field">Sziget<select name="island">'+Array.from({length:30},(_,i)=>'<option value="'+i+'">'+island(i).name+'</option>').join('')+'</select></label>':'')+options(),'Kezdés'),(_,data)=>{
 N=+data.get('players');rounds=Number(data.get('rounds'))||5;
 names=String(data.get('names')||'').split(',').slice(0,N).map(v=>v.trim().slice(0,24));n=r=0;score=Array(N).fill(0);cash=Array(N).fill(20);island7=island(+data.get("island"));stock=island7.stock;choices=[];chain=[];answers=[];words=mix([prompts,missions,people][g===7?2:g===5?1:0]);
 [lie,bid,match,time,draw,mission,survive,guess][g]();
 })}
 function end(body){feedback('end');show('<h2 class="win6">Vége a játéknak</h2>'+body+btn('Új játék'),setup)}
 function pass(label,next){show('<h2>'+label+'</h2><p>Most csak te nézz a képernyőre.</p>'+btn('Mutasd'),next)}
 function lie(){pass(player(r),()=>show('<h2>Két igaz, egy hamis</h2>'+form(input('a','Igaz')+input('b','Igaz')+input('c','Hamis')),(_,d)=>{
 rows=mix(['a','b','c']);secret=rows.indexOf('c');choices=rows.map(k=>d.get(k));n=0;answers=[];vote();
 }))}
 function vote(){
 if(n===r)n++;
 if(n===N){
 answers.forEach(([k,v])=>score[v===secret?k:r]++);
 return show('<h2>Ez volt a hazugság</h2><p>'+esc(choices[secret])+'</p><p>'+answers.map(([k,v])=>player(k)+' → '+(v+1)+'.').join(' · ')+'</p><p>'+state()+'</p>'+btn('Tovább'),()=>++r===N?end(state()):lie());
 }
 pass(player(n),()=>show('<h2>Melyik a hamis?</h2>'+list(choices),(v)=>{answers.push([n++,+v]);vote()}))
 }
 function bid(){
 const value=[3,6,4,8,7][r];
 pass(player(n),()=>show('<h2>'+['Ezüstkulcs','Napkorona','Jádegyűrű','Holdkő','Aranymaszk'][r]+' · '+value+' pont</h2>'+form('<label class="field">Licit · maradt '+cash[n]+' érme<input type="number" required name="bid" min="0" max="'+cash[n]+'" step="1"></label>'),(_,d)=>{
 const v=+d.get('bid');answers.push(v);cash[n]-=v;if(++n<N)return bid();
 const best=auction(answers);if(best)score[answers.indexOf(best)]+=value;
 show('<h2>'+(best?player(answers.indexOf(best))+' nyert':'Nincs nyertes')+'</h2><p>Ajánlatok: '+answers.join(' · ')+'</p><p>'+state()+'</p>'+btn('Tovább'),()=>{n=0;answers=[];if(++r===5)end(state());else bid()})
 }))
 }
 function match(){pass(player(n),()=>show(form(input('word',(r+1)+' / '+rounds+' · Mi jut eszedbe erről? '+words[r])),(_,d)=>{
 answers.push(d.get('word').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('hu'));if(++n<N)return match();
 answers.forEach((v,k)=>{score[k]+=answers.filter(x=>x===v).length-1});
 show('<h2>'+words[r]+'</h2><p>'+answers.map(esc).join(' · ')+'</p><p>'+state()+'</p>'+btn('Tovább'),()=>{answers=[];n=0;if(++r===rounds)end(state());else match()})
 }))}
 function time(){
 rows=chronology();choices=[];
 function pick(){show('<h2>Mi történt előbb?</h2><p>Válassz időrendben! '+choices.length+' / 5</p>'+list(rows.map(v=>v[1]))+(choices.length?btn('Visszavonás','undo',true):''),k=>{
 if(k==='undo')rows.push(choices.pop());else choices.push(rows.splice(+k,1)[0]);
 if(rows.length)return pick();
 const sorted=[...choices].sort((a,b)=>a[0]-b[0]);end('<p>'+choices.filter((x,j)=>x===sorted[j]).length+' / 5 jó helyen</p>'+sorted.map(([year,name])=>'<p>'+(year<0?'Kr. e. '+(-year):year)+' · '+esc(name)+'</p>').join(''))
 })}pick()
 }
 function draw(){
 const last=chain.at(-1),image=x=>'<canvas width="640" height="420" data-picture="'+chain.indexOf(x)+'" aria-label="Az előző játékos rajza"></canvas>';
 if(n===N)return end(chain.map((v,k)=>'<p>'+player(k)+'</p>'+(k%2?image(v):'<strong>'+esc(v)+'</strong>')).join(''));
 pass(player(n),()=>{
 if(n%2===0)return show((n?image(last):'')+form(input('text',n?'Mit látsz?':'Írj egy rövid jelenetet')),(_,d)=>{chain.push(d.get('text'));n++;draw()});
 show('<h2>'+esc(last)+'</h2><canvas width="640" height="420" aria-label="Rajzold le a jelenetet"></canvas>'+btn('Törlés','clear',true)+btn('Tovább'),k=>{
 if(k==='clear')return clear();if(!ink)return;chain.push(c);n++;draw()
 });
 const c=root.querySelector('canvas'),ctx=c.getContext('2d');let ink=false;
 function clear(){ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ink=false;root.querySelector('[data-six=ok]').disabled=true}
 clear();ctx.lineWidth=6;ctx.lineCap='round';
 function point(e){const b=c.getBoundingClientRect();return [(e.clientX-b.left)*640/b.width,(e.clientY-b.top)*420/b.height]}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(...point(e))};
 c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId)){ctx.lineTo(...point(e));ctx.stroke();ink=true;root.querySelector('[data-six=ok]').disabled=false}}
 })
 }
 function mission(){
 if(n===N){n=0;return show('<h2>A küldetések elindultak</h2><p>Az este végéig próbáljátok teljesíteni őket. Tartsátok nyitva ezt az oldalt.</p>'+btn('Esti értékelés'),check)}
 pass(player(n),()=>show('<h2>'+words[n]+'</h2>'+btn('Elrejtem'),()=>{n++;mission()}))
 }
 function check(){show('<h2>'+player(n)+'</h2><p>'+words[n]+'</p>'+list(['Sikerült','Kimaradt']),k=>{score[n]=+k===0?1:0;if(++n<N)check();else end(state())})}
 function survive(){
 const [event,...actions]=days[island7.order[r]];
 show('<p>'+island7.name+' · '+island7.intro+'</p><h2>'+(r+1)+'. nap · '+event+'</h2><p>Víz · Étel · Menedék</p><strong>'+stock.join(' / ')+'</strong>'+list(actions.map(([label,...delta])=>label+' ('+delta.map(x=>x>0?'+'+x:x).join(' / ')+')')),k=>{
 stock=stock.map((x,j)=>x+actions[k][j+1]);if(Math.min(...stock)<=0)return end('<p class="loss6">Elfogyott egy készlet. A csapat visszafordult.</p>');
 if(++r===5)end('Megmenekültetek! Maradt: '+stock.join(' / '));else survive()
 })
 }
 function guess(){pass('Mindenki, kivéve '+player(n),()=>show('<h2>'+words[n]+'</h2><p>Jegyezzétek meg, majd rejtsétek el!</p>'+btn('Elrejtés és indítás'),()=>{
 seconds=60;show('<h2>'+player(n)+' kérdez</h2><strong id="tick6">60</strong>'+list(['Kitalálta','Passz']),k=>{if(+k===0&&Date.now()<done)score[n]++;reveal()});
 done=Date.now()+60000;timer=setInterval(()=>{let left=Math.ceil((done-Date.now())/1000);if(left<=0)return reveal();if(left!==seconds&&left<=5)feedback('tap');seconds=left;root.querySelector('#tick6').textContent=left},200);
 }))}
 function reveal(){show('<h2>'+words[n]+'</h2><p>'+state()+'</p>'+btn('Tovább'),()=>++n<N?guess():end(state()))}
 signal.addEventListener('abort',()=>clearInterval(timer),{once:true});
 root.addEventListener('submit',e=>{e.preventDefault();action('form',new FormData(e.target))},{signal});
 root.addEventListener('click',e=>{const b=e.target.closest('[data-six]');if(b){if(b.dataset.six!=='clear')feedback('tap');action(b.dataset.six)}},{signal});
 setup();
}
