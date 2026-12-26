import {cover} from './covers.mjs';
import {esc} from './ui.mjs';

export const packs={
 easy:{
  mime:'fogmosás|alvás|úszás|futás|táncolás|olvasás|fésülködés|vezetés|evés|ivás|ugrálás|sírás|nevetés|dobolás|gitározás|horgászás|fotózás|focizás|síelés|mosogatás|seprés|vasalás|zuhanyozás|integetés|tapsolás|ásítás|tüsszentés|repülés|biciklizés|palacsintasütés|éneklés|gépelés|súlyemelés|kutyasétáltatás|telefonálás|gereblyézés|festés|cipőkötés|evezés|lovaglás|hajszárítás|sátorverés|porszívózás|zongorázás|fűnyírás|hólapátolás|csónakázás|borotválkozás|kúszás|kalapálás|ablakmosás|hajfonás|súrolás|fúrás|szögelés|bukfenc|korcsolyázás|ugrókötelezés|teniszezés|kosarazás|sípolás|libikókázás|hintázás|lépcsőzés|hegedülés|ölelés|tekerés|dajkálás|simogatás|kacsintás|sántítás|lopakodás|didergés|szaglászás|legyezés|csuklás|lufifújás|búvárkodás|kötélhúzás|mászás',
  talk:'alma|vonat|macska|szék|banán|zokni|teknős|esernyő|pizza|labda|kalap|ajtó|tükör|kert|könyv|fagyi|hó|kifli|méz|torta|zebra|iskola|tenger|hegy|kávé|sapka|szappan|autó|víz|kutya|doboz|kulcs|mező|tej|ágy|ceruza|csokoládé|kígyó|sátor|párna|bálna|méhecske|szendvics|gyöngy|tűzoltó|kenguru|joghurt|papucs|palota|kabát|iskolatáska|tó|ablak|elefánt|rágógumi|homok|görögdinnye|pék|tigris|kagyló|sál|úszógumi|radír|dob|busz|ébresztőóra|kakaó|fészek|póni|úszoda|piac|fahéj|sár|tojás|hangya|sün|kórház|cseresznye|bőrönd|lámpa',
  draw:'nap|hold|szív|ház|fa|virág|szem|kéz|hal|hajó|csillag|lufi|csiga|eső|létra|gomba|óra|papírsárkány|szemüveg|pók|zászló|lepke|levél|hóember|híd|répa|korona|felhő|vár|bögre|gyertya|körte|olló|szivárvány|fog|nyíl|sajt|hullám|fésű|ajándék|kacsa|vödör|kanál|szőlő|csizma|hópehely|kémény|cápa|horgony|gyűrű|seprű|szánkó|villa|napraforgó|perec|boríték|pingvin|kút|gyík|karácsonyfa|sárgarigó|kuka|harang|szellem|kés|nyaklánc|kerítés|gomb|toll|hinta|labirintus|bagoly|sálas maci|szaloncukor|kosár|vonatjegy|űrrakéta|háromszög|bohóc|repülő'
 },
 normal:{
  mime:'elkésett postás|beragadt lift|elszökő léggömb|szeles séta|haragos szakács|kilyukadt gumimatrac|rossz cipőméret|álmos zongorista|elfogyott az üzemanyag|fagyos tó|becsípődött kabát|karmester a szélben|sárba ragadt csizma|csúszós lépcső|harapós kisállat|pókháló az arcon|ingatag kötéltáncos|szökevény hörcsög|beragadt cipzár|olvadó jégkrém|bőröndpakolás|tűbefűzés|túl erős kávé|vonaton alvás|piknik hangyákkal|zoknikeresés|talicskázás|toronyépítés|sötétben öltözés|némafilm|fordítva felvett nadrág|karatézó balerina|kieső kontaktlencse|darázs a sisakban|csípős leves|kilyukadt esernyő|elgurult aprópénz|elrontott bűvészmutatvány|állva elalvó őr|szakadó bevásárlószatyor|forró homok|ijedős fogorvos|korcsolyázó pincér|futás a busz után|remegő fotós|menekülés a locsoló elől|túl szűk farmer|éjjeli szúnyogvadászat|kiszökött pezsgődugó|rágógumi a hajban|csörgő telefon a moziban|kormos kéményseprő|szökőkútba eső turista|fáradt súlyemelő|megégett pirítós|szélben teregetés|elromlott porszívó|csiklandós masszőr|riadt ejtőernyős|kiborult festék',
  talk:'tériszony|időjárás-jelentés|áramszünet|metszőfog|könyvtár|kirakós játék|visszhang|űrhajós|búvárszemüveg|pillangóhatás|tűzijáték|emlékezet|szerencsekerék|lidércfény|lovagi torna|papírrepülő|szabadulószoba|türelmetlenség|toronyóra|sebességkorlát|titkosírás|gyalogátkelő|világtérkép|súlytalanság|időutazás|jégverés|vásárcsarnok|hullámvasút|naplemente|hátizsák|kettős mérce|vakáció|tartalékkerék|hangsebesség|hajnali köd|kalandpark|zenekari próba|vízválasztó|kölcsönkönyv|hátszél|látóhatár|balszerencse|szélcsend|célfotó|útelágazás|lakótárs|kíváncsiság|madártávlat|csattanó|véletlen egybeesés|pótvizsga|szélárnyék|születésnapi meglepetés|elsősegélydoboz|lámpaláz|kilátótorony|utolsó pillanat|vendégkönyv|dalverseny|csillaghullás',
  draw:'vízesés|iránytű|mozdony|mentőautó|kötélhíd|forgószél|mézeskalács|tengeralattjáró|fényképezőgép|kukoricás|földgömb|ejtőernyő|hőlégballon|gyalogosátkelő|napfogyatkozás|kaktusz|jéghegy|közlekedési lámpa|szélmalom|papagáj|kincses sziget|világítótorony|virágcsokor|felvonó|forró csoki|tábortűz|madárijesztő|távcső|focipálya|sárkányhajó|vonat a hídon|fagylaltos kocsi|lakókocsi|havas vulkán|szélkakas|gördeszkás béka|kalóztérkép|felnyíló híd|szivárványos esernyő|horgászó medve|barlangrajz|gólyafészek|buszmegálló|robotkutya|hajótörött|tükörtojás|teknős hátizsákkal|zongorabillentyűzet|kétpúpú teve|futópad|méhkas|sárkányeregetés|pálmafa hóban|vízimalom|csigalépcső|roncsautó|csillagvizsgáló|fejjel lefelé lógó denevér|erdei faház|körhinta'
 }
};
export const methods={mime:'Mutogasd!',talk:'Írd körül!',draw:'Rajzold le!'};
const size=level=>Object.values(packs[level]).reduce((total,words)=>total+words.split('|').length,0);
export function hand(level,mode,n){
 const pools=Object.fromEntries(Object.keys(methods).map(k=>[k,packs[level][k].split('|')]));
 return Array.from({length:n},(_,i)=>{
  const k=mode==='mix'?Object.keys(methods)[i%3]:mode;
  const pool=pools[k];return [k,pool.splice(Math.floor(Math.random()*pool.length),1)[0]];
 });
}
export function activity(root,signal){
 let deck=[],turn=0,scores,names,seconds,deadline,timer,phase;
 const btn=(k,label)=>'<button type="button" class="'+(k==='skip'?'secondary':'primary')+'" data-act="'+k+'">'+label+'</button>';
 function paint(body){
  root.innerHTML='<section class="section v4 nx-act"><a href="#home">← Klub</a><div class="panel stage4 '+phase+'" tabindex="-1">'+body+'</div></section>';
  root.querySelector('.stage4').focus();
 }
 function setup(){
  phase='setup';
  paint(`<header class="act-intro"><div><span class="eyebrow">Egy telefon · két csapat</span><h1>Activity <em>zsebben</em></h1>
   <p>Mutogass, magyarázz vagy rajzolj! Minden találat egy pontot ér. A rajzoláshoz készítsetek papírt.</p></div>${cover('act')}</header>
   <div class="act-grid">
   <label class="field">Pakli<select id="level"><option value="easy">Egyszerű · ${size('easy')} szó</option><option value="normal">Haladó · ${size('normal')} feladvány</option></select></label>
   <label class="field">Feladat<select id="method"><option value="mix">Váltakozó</option>${Object.entries(methods).map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')}</select></label>
   <label class="field">Feladványok száma<select id="howmany"><option>10</option><option>20</option><option>30</option></select></label>
   <label class="field">Idő (mp)<select id="duration"><option>60</option><option>45</option><option>30</option><option value="0">Időkorlát nélkül</option></select></label>
   ${[0,1].map(i=>'<label class="field">'+(i+1)+'. csapat<input maxlength="24" id="side'+i+'" placeholder="'+['Narancs','Kék'][i]+'"></label>').join('')}
   </div>${btn('start','Kezdés')}`);
 }
 const scoresHTML=()=>'<div class="act-score">'+names.map((n,i)=>`<span>${esc(n)} <b>${scores[i]}</b></span>`).join('')+'</div>';
 const progress=()=>`<div class="act-progress">${turn+1}. / ${deck.length} <progress aria-label="Feladvány" value="${turn+1}" max="${deck.length}"></progress></div>`;
 function pass(){
  phase='pass';
  paint(`${scoresHTML()}${progress()}<h2>${esc(names[turn%2])}</h2><p>Most csak az előadó nézzen ide!</p>${btn('show','Mutasd a kártyát')}`);
 }
 function resolve(hit){
  if(phase!=='reveal')return;
  clearInterval(timer);phase='result';
  const late=seconds && Date.now()>=deadline;
  if(hit&&!late)scores[turn%2]++;
  const answer=deck[turn++][1];
  paint(`<p>${late?'Lejárt az idő':hit?'Találat!':'Passz'}</p><h2>${answer}</h2>${scoresHTML()}${btn('next',turn===deck.length?'Eredmény':'Következő csapat')}`);
 }
 root.addEventListener('click',e=>{
  const k=e.target.closest('[data-act]')?.dataset.act;if(!k)return;
  const val=id=>root.querySelector('#'+id).value;
  if(k==='start'&&phase==='setup'){
   names=['Narancs','Kék'].map((n,i)=>val('side'+i).trim()||n);scores=[0,0];turn=0;
   seconds=+val('duration');deck=hand(val('level'),val('method'),+val('howmany'));pass();
  }else if(k==='show'&&phase==='pass'){
   phase='reveal';deadline=Date.now()+seconds*1000;
   const [method,word]=deck[turn];
   paint(`${progress()}<span class="eyebrow">${methods[method]}</span><h1>${word}</h1><p>${{mime:'Hang nélkül!',talk:'A szó részeit se mondd ki!',draw:'Betűk és számok nélkül!'}[method]}</p><strong id="remaining">${seconds?seconds+' mp':'Nincs időkorlát'}</strong><div class="row">${btn('hit','Találat +1')}${btn('skip','Passz')}</div>`);
   if(seconds)timer=setInterval(()=>{const left=Math.ceil((deadline-Date.now())/1000);if(left<=0)resolve(false);else root.querySelector('#remaining').textContent=left+' mp'},200);
  }else if(k==='hit'||k==='skip')resolve(k==='hit');
  else if(k==='next'&&phase==='result'){
   if(turn<deck.length)return pass();
   phase='end';paint(`<h1>${scores[0]===scores[1]?'Döntetlen!':esc(names[+(scores[1]>scores[0])])+' nyert!'}</h1>${scoresHTML()}${btn('again','Új játék')}`);
  }else if(k==='again')setup();
 },{signal});
 signal.addEventListener('abort',()=>clearInterval(timer),{once:true});setup();
}
