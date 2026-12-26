import {partyNext,get,recent} from './party5.mjs';
import {recordScores} from './league.mjs';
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
const combine=(a,b)=>a.split('|').flatMap(x=>b.split('|').map(y=>x+' '+y));
const add=(level,key,list)=>{packs[level][key]+='|'+list.join('|')};
add('easy','mime','nyújtózkodás|guggolás|súgás|nyelvöltés|lábujjhegyen járás|pacsizás|prüszkölés|hajvágás|borotva tisztítása|törölközés|arcfestés|szemcseppentés|szappanozás|körömvágás|fogöblítés|köhögés|könyöklés|sapkaigazítás|szalutálás|meghajlás|menetelés|ugróiskola|távolugrás|magasugrás|fekvőtámasz|felülés|kézilabdázás|görkorizás|bowlingozás|szörfözés|súrolókefe használata|korongozás|bábozás|gyurmázás|hímzés|horgolás|kötögetés|varrás|szeletelés|dagasztás|habverés|tálalás|hámozás|fagyizás|kóstolás|mosás|teregetés|zoknihúzás|szobafestés|pázsitlocsolás|ültetés|szüretelés|fűrészelés|csavarozás|szerelés|csomagküldés|ajtónyitás|kopogás|függönyhúzás|csengetés|kulcsfordítás|liftezés|taxileintés|pakolás|tankolás|motorozás|vitorlázás|hegymászás|sétálás|kutyaugatás|szárnycsapkodás|csipegetés|mézgyűjtés|vágtázás|rágcsálás|bólogatás|fejrázás|öklözés|pohárköszöntő|kínálás|tüsszentés elfojtása|karmesterkedés|furulyázás|trombitálás|rajzolás|írás|radírozás'.split('|'));
add('easy','talk','kifutó|villamos|pénztárca|pénz|telefon|hűtő|szekrény|asztal|paplan|takaró|só|bors|liszt|cukor|hagyma|uborka|eper|szilva|őszibarack|leves|sütőtök|kolbász|jég|homokozó|álom|szülinap|naptár|király|királynő|rendőr|orvos|tanár|sofőr|kertész|fodrász|boltos|postás|cirkusz|mozi|színház|víziló|majom|orrszarvú|nyúl|róka|farkas|kecske|malac|borjú|tehén|liba|szamár|oroszlán|mézeskalácsfigura|patkó|baba|pelenka|cumisüveg|függöny|folyosó|tornaterem|játszótér|járda|garázs|állatkert|terasz|erkély|lift|vonatsín|motor|járat|füzet|tolltartó|vonalzó|ecset|ragasztó|tévé|billentyűzet|rádió|mozdonyvezető|hídpillér|kanyar|kirándulás|szünet|vasárnap|reggel|nyár'.split('|'));
add('easy','draw','pálmafa|kör|négyzet|téglalap|téglafal|hófelhő|villám|csillagszóró|szemöldök|fül|orr|száj|láb|ujj|köröm|haj|bajusz|szakáll|szalmakalap|kesztyű|nadrág|póló|szoknya|ruha|öv|csat|nyakkendő|masni|szalag|nyalóka|fánk|keksz|kenyér|táblacsoki|ananász|narancs|citrom|málna|borsó|paprika|paradicsom|padlizsán|krumpli|tányér|lábas|serpenyő|üveg|pohár|kancsó|teáskanna|váza|kanna|fogkefe|fogas|zuhany|kád|léggömbcsokor|hintaágy|hóemberkalap|csónak|mentőöv|vitorla|bicikli|traktor|teherautó|helikopter|házikó kerítéssel|sámli|kanapé|ágyikó|járóka|bölcső|lakat|csavar|szög|kalapács|ásó|gereblye|lánc|focilabda|kocka|dominó|sakkfigura|gitár|zongora|furulya|mikrofon'.split('|'));
add('normal','mime',combine('ásító|mérges|fütyülő|lopakodó|nevető|didergő|tüsszögő|nagyképű|csukladozó|ugráló|sántikáló|szomjas','pincér|balett-táncos|kertész|rendőr|karmester|fogorvos|bokszoló|űrhajós|fodrász'));
add('normal','talk',combine('titkos|hajnali|váratlan|vasárnapi|téli|nyári|erdei|éjszakai|iskolai|családi|városi|falusi','kirándulás|találkozó|verseny|ünnepség|próba|előadás|vásár|vendégség|kaland'));
add('normal','draw',combine('szemüveges|szárnyas|pöttyös|kalapos|csíkos|koronás|bajuszos|háromszemű|szakállas|masnis|alvó|mosolygó','hóember|csiga|polip|kaktusz|robot|bálna|sárkány|gomba|elefánt'));
export const methods={mime:'Mutogasd!',talk:'Írd körül!',draw:'Rajzold le!'};
const size=level=>Object.values(packs[level]).reduce((total,words)=>total+words.split('|').length,0);
export function parsePack(raw){
 const words=raw.normalize('NFC').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 if(words.length>300||words.some(w=>w.length>64))throw Error('Legfeljebb 300 sor, soronként legfeljebb 64 karakter.');
 return [...new Map(words.map(w=>[w.toLocaleLowerCase('hu'),w])).values()];
}
export function hand(level,mode,n,custom=[],history=[]){
 const last=new Map(history.map((w,i)=>[w,i]));
 const shuffle=list=>{
  for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
  return list.sort((a,b)=>(last.get(a)??-1)-(last.get(b)??-1));
 };
 const keys=Object.keys(methods),own=shuffle(custom.slice());
 const pools=Object.fromEntries(keys.map(k=>[k,level==='own'?own:shuffle(packs[level][k].split('|'))]));
 if(keys.some(k=>pools[k].length<n))throw Error('Legalább '+n+' különböző feladvány kell a kiválasztott játékhoz.');
 return Array.from({length:n},(_,i)=>{
  const k=mode==='mix'?keys[i%3]:mode;
  return [k,pools[k].shift()];
 });
}
export function activity(root,signal){
 let deck=[],turn=0,scores,names,seconds,deadline,timer,phase,level,raw="";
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
   <label class="field">Pakli<select id="level"><option value="easy">Egyszerű · ${size('easy')} lap</option><option value="normal">Haladó · ${size('normal')} feladvány</option><option value="own">Saját pakli</option></select></label>
   <label class="field">Feladat<select id="method"><option value="mix">Váltakozó</option>${Object.entries(methods).map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')}</select></label>
   <label class="field">Feladványok száma<select id="howmany"><option>10</option><option>20</option><option>30</option></select></label>
   <label class="field">Idő (mp)<select id="duration"><option>60</option><option>45</option><option>30</option><option value="0">Időkorlát nélkül</option></select></label>
   ${[0,1].map(i=>'<label class="field">'+(i+1)+'. csapat<input maxlength="24" id="side'+i+'" placeholder="'+['Narancs','Kék'][i]+'"></label>').join('')}
   </div><div id="own5" hidden><label class="field">Soronként egy saját feladvány<textarea rows="6" maxlength="19800" id="words5">${esc(raw)}</textarea></label>
   <p>10–300 különböző sor. Megosztáshoz másold a szöveget, vagy mentsd el fájlba. A másik telefonon illeszd be ide.</p><button class="secondary" data-act="copy">Másolás</button> <button class="secondary" data-act="download">Mentés szövegfájlba</button></div><p role="status"></p>${btn('start','Kezdés')}`);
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
  paint(`<p>${late?'Lejárt az idő':hit?'Találat!':'Passz'}</p><h2>${esc(answer)}</h2>${scoresHTML()}${btn('next',turn===deck.length?'Eredmény':'Következő csapat')}`);
 }
 root.addEventListener('change',e=>{
  if(e.target.id==='level')root.querySelector('#own5').hidden=e.target.value!=='own';
 },{signal});
 root.addEventListener('click',async e=>{
  const k=e.target.closest('[data-act]')?.dataset.act;if(!k)return;
  const val=id=>root.querySelector('#'+id).value;
  if(phase==='setup'&&['copy','download'].includes(k)){
   const status=root.querySelector('[role=status]');raw=val('words5');
   try{
    const list=parsePack(raw);if(!list.length)throw Error('A pakli üres.');
    const data=list.join('\n');
    if(k==='copy'){await navigator.clipboard.writeText(data);status.textContent='Pakli a vágólapon.'}
    else{
     const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));a.download='activity.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    }
   }catch(error){status.textContent=error.message}
   return;
  }
  if(k==='start'&&phase==='setup'){
   names=['Narancs','Kék'].map((n,i)=>val('side'+i).trim()||n);scores=[0,0];turn=0;
   level=val('level');raw=val('words5');seconds=+val('duration');
   try{
    if(names[0].toLocaleLowerCase('hu')===names[1].toLocaleLowerCase('hu'))throw Error('Adjatok különböző csapatneveket.');
    deck=hand(level,val('method'),+val('howmany'),level==='own'?parsePack(raw):[],get('seen.activity'));pass()
   }catch(err){root.querySelector('[role=status]').textContent=err.message}
  }else if(k==='show'&&phase==='pass'){
   phase='reveal';deadline=Date.now()+seconds*1000;
   const [method,word]=deck[turn];if(level!=='own')recent('activity',[word]);
   paint(`${progress()}<span class="eyebrow">${methods[method]}</span><h1>${esc(word)}</h1><p>${{mime:'Hang nélkül!',talk:'A szó részeit se mondd ki!',draw:'Betűk és számok nélkül!'}[method]}</p><strong id="remaining">${seconds?seconds+' mp':'Nincs időkorlát'}</strong><div class="row">${btn('hit','Találat +1')}${btn('skip','Passz')}</div>`);
   if(seconds)timer=setInterval(()=>{const left=Math.ceil((deadline-Date.now())/1000);if(left<=0)resolve(false);else root.querySelector('#remaining').textContent=left+' mp'},200);
  }else if(k==='hit'||k==='skip')resolve(k==='hit');
  else if(k==='next'&&phase==='result'){
   if(turn<deck.length)return pass();
   phase='end';const recorded=recordScores('Activity',names,scores);paint(`<h1>${scores[0]===scores[1]?'Döntetlen!':esc(names[+(scores[1]>scores[0])])+' nyert!'}</h1>${scoresHTML()}${recorded?'<a href="#league">Eredmény a kupában</a>':''}${partyNext('activity')}${btn('again','Új játék')}`);
  }else if(k==='again')setup();
 },{signal});
 signal.addEventListener('abort',()=>clearInterval(timer),{once:true});setup();
}
