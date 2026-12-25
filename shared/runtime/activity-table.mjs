import {esc} from './ui.mjs';

export const packs={
 easy:{
  mime:'fogmosás|alvás|úszás|futás|táncolás|olvasás|fésülködés|vezetés|evés|ivás|ugrálás|sírás|nevetés|dobolás|gitározás|horgászás|fotózás|focizás|síelés|mosogatás|seprés|vasalás|zuhanyozás|integetés|tapsolás|ásítás|tüsszentés|repülés|biciklizés|palacsintasütés|éneklés|gépelés|súlyemelés|kutyasétáltatás|telefonálás|gereblyézés|festés|cipőkötés|evezés|lovaglás',
  talk:'alma|vonat|macska|szék|banán|zokni|teknős|esernyő|pizza|labda|kalap|ajtó|tükör|kert|könyv|fagyi|hó|kifli|méz|torta|zebra|iskola|tenger|hegy|kávé|sapka|szappan|autó|víz|kutya|doboz|kulcs|mező|tej|ágy|ceruza|csokoládé|kígyó|sátor|párna',
  draw:'nap|hold|szív|ház|fa|virág|szem|kéz|hal|hajó|csillag|lufi|csiga|eső|létra|gomba|óra|papírsárkány|szemüveg|pók|zászló|lepke|levél|hóember|híd|répa|korona|felhő|vár|bögre|gyertya|körte|olló|szivárvány|fog|nyíl|sajt|hullám|fésű|ajándék'
 },
 normal:{
  mime:'elkésett postás|beragadt lift|elszökő léggömb|szeles séta|haragos szakács|kilyukadt gumimatrac|rossz cipőméret|álmos zongorista|elfogyott az üzemanyag|fagyos tó|becsípődött kabát|karmester a szélben|sárba ragadt csizma|csúszós lépcső|harapós kisállat|pókháló az arcon|ingatag kötéltáncos|szökevény hörcsög|beragadt cipzár|olvadó jégkrém|bőröndpakolás|tűbefűzés|túl erős kávé|vonaton alvás|piknik hangyákkal|zoknikeresés|talicskázás|toronyépítés|sötétben öltözés|némafilm',
  talk:'tériszony|időjárás-jelentés|áramszünet|metszőfog|könyvtár|kirakós játék|visszhang|űrhajós|búvárszemüveg|pillangóhatás|tűzijáték|emlékezet|szerencsekerék|lidércfény|lovagi torna|papírrepülő|szabadulószoba|türelmetlenség|toronyóra|sebességkorlát|titkosírás|gyalogátkelő|világtérkép|súlytalanság|időutazás|jégverés|vásárcsarnok|hullámvasút|naplemente|hátizsák',
  draw:'vízesés|iránytű|mozdony|mentőautó|kötélhíd|forgószél|mézeskalács|tengeralattjáró|fényképezőgép|kukoricás|földgömb|ejtőernyő|hőlégballon|gyalogosátkelő|napfogyatkozás|kaktusz|jéghegy|közlekedési lámpa|szélmalom|papagáj|kincses sziget|világítótorony|virágcsokor|felvonó|forró csoki|tábortűz|madárijesztő|távcső|focipálya|sárkányhajó'
 }
};
export const methods={mime:'Mutogasd!',talk:'Írd körül!',draw:'Rajzold le!'};
export function hand(level,mode,n){
 const pools=Object.fromEntries(Object.keys(methods).map(k=>[k,packs[level][k].split('|')]));
 return Array.from({length:n},(_,i)=>{
  const k=mode==='mix'?Object.keys(methods)[i%3]:mode;
  const pool=pools[k];return [k,pool.splice(Math.floor(Math.random()*pool.length),1)[0]];
 });
}
export function activity(root,signal){
 let deck=[],turn=0,scores,names,seconds,deadline,timer,phase;
 const btn=(k,label)=>'<button type="button" class="primary" data-act="'+k+'">'+label+'</button>';
 function paint(body){
  root.innerHTML='<section class="section v4"><a href="#home">← Klub</a><div class="panel stage4" tabindex="-1">'+body+'</div></section>';
  root.querySelector('.stage4').focus();
 }
 function setup(){
  phase='setup';
  paint(`<span class="eyebrow">Egy telefon · két csapat</span><h1>Activity zsebben</h1>
   <p>Adjátok körbe a telefont. A feladványt csak az előadó nézze meg. A találat egy pont, a passz nulla. Rajzhoz készítsetek papírt.</p>
   <label class="field">Pakli<select id="level"><option value="easy">Egyszerű · 120 hétköznapi szó</option><option value="normal">Haladó · 90 feladvány</option></select></label>
   <label class="field">Feladat<select id="method"><option value="mix">Váltakozó</option>${Object.entries(methods).map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')}</select></label>
   <label class="field">Feladványok száma<select id="howmany"><option>10</option><option>20</option><option>30</option></select></label>
   <label class="field">Idő (mp)<select id="duration"><option>60</option><option>45</option><option>30</option><option value="0">Időkorlát nélkül</option></select></label>
   ${[0,1].map(i=>'<label class="field">'+(i+1)+'. csapat<input maxlength="24" id="side'+i+'" placeholder="'+['Narancs','Kék'][i]+'"></label>').join('')}
   ${btn('start','Kezdés')}`);
 }
 const scoresHTML=()=>names.map((n,i)=>esc(n)+' · '+scores[i]).join(' &nbsp; / &nbsp; ');
 function pass(){
  phase='pass';
  paint(`<p>${scoresHTML()}</p><h2>${turn+1}. / ${deck.length} · ${esc(names[turn%2])}</h2><p>Most csak az előadó nézzen ide!</p>${btn('show','Mutasd a kártyát')}`);
 }
 function resolve(hit){
  if(phase!=='card')return;
  clearInterval(timer);phase='result';
  const late=seconds && Date.now()>=deadline;
  if(hit&&!late)scores[turn%2]++;
  const answer=deck[turn++][1];
  paint(`<p>${late?'Lejárt az idő':hit?'Találat!':'Passz'}</p><h2>${answer}</h2><p>${scoresHTML()}</p>${btn('next',turn===deck.length?'Eredmény':'Következő csapat')}`);
 }
 root.addEventListener('click',e=>{
  const k=e.target.closest('[data-act]')?.dataset.act;if(!k)return;
  const val=id=>root.querySelector('#'+id).value;
  if(k==='start'&&phase==='setup'){
   names=['Narancs','Kék'].map((n,i)=>val('side'+i).trim()||n);scores=[0,0];turn=0;
   seconds=+val('duration');deck=hand(val('level'),val('method'),+val('howmany'));pass();
  }else if(k==='show'&&phase==='pass'){
   phase='card';deadline=Date.now()+seconds*1000;
   const [method,word]=deck[turn];
   paint(`<span class="eyebrow">${methods[method]}</span><h1>${word}</h1><p>${{mime:'Hang nélkül!',talk:'A szó részeit se mondd ki!',draw:'Betűk és számok nélkül!'}[method]}</p><strong id="remaining">${seconds?seconds+' mp':'Nincs időkorlát'}</strong><div class="row">${btn('hit','Találat +1')}${btn('skip','Passz')}</div>`);
   if(seconds)timer=setInterval(()=>{const left=Math.ceil((deadline-Date.now())/1000);if(left<=0)resolve(false);else root.querySelector('#remaining').textContent=left+' mp'},200);
  }else if(k==='hit'||k==='skip')resolve(k==='hit');
  else if(k==='next'&&phase==='result'){
   if(turn<deck.length)return pass();
   phase='end';paint(`<h1>${scores[0]===scores[1]?'Döntetlen!':esc(names[+(scores[1]>scores[0])])+' nyert!'}</h1><p>${scoresHTML()}</p>${btn('again','Új játék')}`);
  }else if(k==='again')setup();
 },{signal});
 signal.addEventListener('abort',()=>clearInterval(timer),{once:true});setup();
}
