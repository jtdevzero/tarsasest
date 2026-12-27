import {lengths,title as titles,camera,jump,landing} from './expedition.mjs';
import {extend} from './content7.mjs';
import {bounce,layout,emblem,pawn,travel,board,roll,cube,modeAt,sketch} from './board53.mjs';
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
const add=(level,key,list)=>{packs[level][key]+='|'+list.join('|')};
add('easy','mime','nyújtózkodás|guggolás|súgás|nyelvöltés|lábujjhegyen járás|pacsizás|prüszkölés|hajvágás|borotva tisztítása|törölközés|arcfestés|szemcseppentés|szappanozás|körömvágás|fogöblítés|köhögés|könyöklés|sapkaigazítás|szalutálás|meghajlás|menetelés|ugróiskola|távolugrás|magasugrás|fekvőtámasz|felülés|kézilabdázás|görkorizás|bowlingozás|szörfözés|súrolókefe használata|korongozás|bábozás|gyurmázás|hímzés|horgolás|kötögetés|varrás|szeletelés|dagasztás|habverés|tálalás|hámozás|fagyizás|kóstolás|mosás|teregetés|zoknihúzás|szobafestés|pázsitlocsolás|ültetés|szüretelés|fűrészelés|csavarozás|szerelés|csomagküldés|ajtónyitás|kopogás|függönyhúzás|csengetés|kulcsfordítás|liftezés|taxileintés|pakolás|tankolás|motorozás|vitorlázás|hegymászás|sétálás|kutyaugatás|szárnycsapkodás|csipegetés|mézgyűjtés|vágtázás|rágcsálás|bólogatás|fejrázás|öklözés|pohárköszöntő|kínálás|tüsszentés elfojtása|karmesterkedés|furulyázás|trombitálás|rajzolás|írás|radírozás'.split('|'));
add('easy','talk','kifutó|villamos|pénztárca|pénz|telefon|hűtő|szekrény|asztal|paplan|takaró|só|bors|liszt|cukor|hagyma|uborka|eper|szilva|őszibarack|leves|sütőtök|kolbász|jég|homokozó|álom|szülinap|naptár|király|királynő|rendőr|orvos|tanár|sofőr|kertész|fodrász|boltos|postás|cirkusz|mozi|színház|víziló|majom|orrszarvú|nyúl|róka|farkas|kecske|malac|borjú|tehén|liba|szamár|oroszlán|mézeskalácsfigura|patkó|baba|pelenka|cumisüveg|függöny|folyosó|tornaterem|játszótér|járda|garázs|állatkert|terasz|erkély|lift|vonatsín|motor|járat|füzet|tolltartó|vonalzó|ecset|ragasztó|tévé|billentyűzet|rádió|mozdonyvezető|hídpillér|kanyar|kirándulás|szünet|vasárnap|reggel|nyár'.split('|'));
add('easy','draw','pálmafa|kör|négyzet|téglalap|téglafal|hófelhő|villám|csillagszóró|szemöldök|fül|orr|száj|láb|ujj|köröm|haj|bajusz|szakáll|szalmakalap|kesztyű|nadrág|póló|szoknya|ruha|öv|csat|nyakkendő|masni|szalag|nyalóka|fánk|keksz|kenyér|táblacsoki|ananász|narancs|citrom|málna|borsó|paprika|paradicsom|padlizsán|krumpli|tányér|lábas|serpenyő|üveg|pohár|kancsó|teáskanna|váza|kanna|fogkefe|fogas|zuhany|kád|léggömbcsokor|hintaágy|hóemberkalap|csónak|mentőöv|vitorla|bicikli|traktor|teherautó|helikopter|házikó kerítéssel|sámli|kanapé|ágyikó|járóka|bölcső|lakat|csavar|szög|kalapács|ásó|gereblye|lánc|focilabda|kocka|dominó|sakkfigura|gitár|zongora|furulya|mikrofon'.split('|'));
add('normal','mime',`szemüveg keresése a homlokon|szélben újságolvasás|lábujjhegyen lopakodás|spárgázó kapus|buborékfújás rágógumival|cipőbe szorult kavics|sárkányt eregető nagypapa|csomagtartóba préselt bőrönd|szelfi egy zsiráffal
kártyavár összeomlása|homokvárat elmosó hullám|hajvágás tükör nélkül|zseblámpás nyomozás|egykezes tojástörés|szálka kihúzása|palackposta kihalászása|éneklés a zuhany alatt|gombostű keresése a szőnyegen
két kutya egy pórázon|elakadt lemezjátszó|pattogó kukorica|csúszkálás zokniban|elromlott forgóajtó|túl magas polc|golfütés mellé|sátrat bontó vihar|elejtett születésnapi torta
görcs a lábban|elefánt a porcelánboltban|mágneshorgászat|karácsonyfa befaragása|tűzoltó a rúdon|mozgólépcső rossz irányban|párás szemüveg törölgetése|hajó billegése|szilvás gombóc gyúrása
súgás vizsgán|eltűnő tinta|futópadon telefonálás|forró leves fújása|szélvédő jégtelenítése|paplanhuzat cseréje|karnyújtásnyi távirányító|szoruló befőttesüveg|pórul járt bűvészinas
kismadár etetése|párnacsata az ágyon|zongora felcipelése|futás pocsolyák között|krokodil fogmosása|mezítláb a kavicson|elszabadult kerti slag|barlangi tapogatózás|szoborrá dermedés
túlterhelt bevásárlókocsi|görkorcsolyás kutyasétáltatás|csomóra kötött fülhallgató|lufira ülés|kötélen leereszkedés|jégtáblán egyensúlyozás|tűzrakás két bottal|víz alatti fényképezés|ajtónyitás teli kézzel
ragasztószalag végének keresése|csúszda tetején meggondolod magad|lovagi párbaj|ébresztés tollpihével|alkudozás a piacon|díjátvétel könnyek között|túlfújt gumicsónak|göröngyös buszozás|álló taps
függőágyból kiszállás|egér a nadrágszárban|sátorban öltözés|süteménylopás lábujjhegyen|focibíró piros lappal|vízisíelés kezdőknek|leszakadt kilincs|ostorcsattogtatás|tévedésből felvett kabát
mentőmellény felvétele|hólabda elől elhajlás|sátorcipzár keresése|csőtörés a mosogató alatt|durranó pezsgő bontása|tányérpörgetés|megfordult esernyő|leégés a strandon|saját árnyéktól megijedés
lemerült robot|széken hintázás|túl hosszú spagetti|elrontott tánclépés|tollaslabda a fán|gombóc a torokban|két kézzel zsonglőrködés|célfotós befutó|buszjegy lyukasztása
lepke befogása|fáról szedett cseresznye|kínos kézfogás|feszülő cipőfűző|pukkanó szappanbuborék|hálózsákba bújás|súlytalanságban fogmosás|esőben térképolvasás|légpárnás matrac felfújása`.trim().split(/[|\n]/));
add('normal','talk',`mosolyszünet|szélhámos|szemfényvesztés|bűnbak|kiskapu|vakvágány|zsákutca|láthatatlan tinta|féltékenység
patthelyzet|időkapszula|árnyjáték|térképjel|közvélemény|szerencsehozó kabala|nézőpont|türelmi idő|felhőkarcoló
körforgalom|cserbenhagyás|szellemhajó|önarckép|fényév|fényképalbum|levegővétel|álruhás király|könyvmoly
vakmerőség|szállóige|örökmozgó|lélekjelenlét|első benyomás|katasztrófafilm|töréspont|visszajátszás|mérföldkő
második esély|időeltolódás|idegenvezető|színfalak mögött|forgatókönyv|környezetvédelem|futótűz|nagyító alá vesz|világpremier
irányváltás|sakk-matt|főpróba|bemelegítés|közös nevező|baklövés|néma csend|szívesség|tartalékterv
repülő üzemmód|gyalogtúra|találmány|szóbeszéd|hamisítvány|kakukktojás|hajszálpontosság|szerepcsere|optikai csalódás
közönségkedvenc|vándorserleg|győzelmi kör|lakatlan sziget|éjszakai műszak|vesztegzár|kísértetkastély|árnyoldal|borítékolható eredmény
végállomás|utcazenész|kívánságlista|trónörökös|párhuzamos világ|árverés|árapály|gólyatábor|kerekasztal
pihenőnap|büszkeség|tombola|borravaló|pletykafészek|bűvésztrükk|útlevél-ellenőrzés|színvak|távmunka
könyvjelző|díszvendég|napforduló|hangulatjel|vészkijárat|időzített bomba|gondolatolvasás|döntetlen|léghajó
szabadtéri mozi|földrengés|dobpergés|villámcsapás|légvonal|társasági élet|sárkányrepülés|lelkiismeret|lakásavató`.trim().split(/[|\n]/));
add('normal','draw',`macska az akváriumban|hajó a palackban|kígyóbűvölő|holdjáró|mézeskalács házikó|fészek a kéményen|esőben ázó hóember|ablakban ülő cica|útkereszteződés
sündisznó almával|felhők fölötti vár|műhold|lyukas zokni|kutya a holdon|buborékfújó hal|kirakós hiányzó darabbal|kidőlt fa|papírhajó a tóban
kincsesláda a víz alatt|biciklis postás|zár a szíven|halacska koronával|óriáskerék|pókhálós padlás|sárkány a toronyban|hegymászó kötéllel|felhőből hulló pénz
kapus a hálóban|békakirály|kétfejű sárkány|csúszós út tábla|csónak a híd alatt|pizzafutár|vakondtúrás|boszorkányüst|napernyős strand
lufikkal repülő ház|kettétört ceruza|egér a sajtban|vonat az alagútban|teherautó létrával|napszemüveges ananász|robot a töltőn|vitorlás naplementében|kenguru az erszényében kicsinyével
méhek a virág körül|repülő szőnyeg|kutyaház csonttal|egyensúlyozó artista|kártyavár|fejjel lefelé álló ház|vulkánkitörés|tojásból kibújó csibe|szellem a lepedő alatt
félig teli pohár|esernyő alatt két ember|halászháló|árbócon lobogó kalózzászló|pingvin a jégtáblán|csillagkép|ugró delfin|távcsöves kalóz|torta gyertyákkal
fa mögül kikukucskáló róka|óriáslábnyom|pálmafa alatti függőágy|kalapos napocska|elfújt gyertya|zuhanyzó elefánt|fejhallgatós teknős|kalitkából szabaduló madár|cipősdoboz
kacsacsalád a tavon|háromágú szigony|jégkunyhó|csörgő ébresztőóra|mérleghinta|létrán mászó tűzoltó|félszemű óriás|űrállomás|kenyérpirítóból kiugró pirítós
célkereszt|szalagos ajándékdoboz|üveggolyó|dombtetőn álló kápolna|kutyaszán|szélben hajló fa|kerékpárkosár virággal|világító lámpás|esőcsepp a levélen
hajszárító|vízzel teli csizma|tűpárna|görbe tükör|szélzsák|ablaktörlő|hosszú nyakú dinoszaurusz|kéményseprő a tetőn|lovaskocsi
félbevágott görögdinnye|kompátkelő|korcsolyázó hóember|szivárvány végén arany|törött szív|űrhajós a zászlóval|gombaház|körbefutó vasút|bálnából spriccelő víz`.trim().split(/[|\n]/));
extend(packs);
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
 if(level==='kids')level='easy';
 const keys=Object.keys(methods),own=shuffle(custom.slice());
 const pools=Object.fromEntries(keys.map(k=>[k,level==='own'?own:shuffle((level==='family'?packs.easy[k]+'|'+packs.normal[k]:packs[level][k]).split('|'))]));
 if(keys.some(k=>pools[k].length<n))throw Error('Legalább '+n+' különböző feladvány kell a kiválasztott játékhoz.');
 const used=new Set();
 return Array.from({length:n},(_,i)=>{
  const k=mode==='mix'?keys[i%3]:mode;
  const tokens=v=>v.toLocaleLowerCase('hu').split(/\s+/).slice(0,2);
  const pool=pools[k];
  const pos=['hard','extreme'].includes(level)?pool.findIndex(v=>(last.get(v)??-1)===(last.get(pool[0])??-1)&&tokens(v).every(t=>!used.has(t))):0;
  const [word]=pool.splice(Math.max(0,pos),1);tokens(word).forEach(t=>used.add(t));
  return [k,word];
 });
}
export function activity(root,signal){
 const team=['Narancs','Kék','Zöld','Lila','Piros','Sárga'];let steal,bonus;
 const worlds={castle:'Varázsbirodalom',island:'Kincses szigetek',space:'Galaktikus kaland'};
 let world='castle',end=72,events=true,limited=false,zoom=1,view,step,focus=0;
 const key='tarsasest.activity.expedition.v1';
 function readSave(){
  try{
   const a=JSON.parse(localStorage.getItem(key));
   if(!a||!lengths.includes(a.end)||!Object.hasOwn(worlds,a.world)||!['easy','normal','hard','extreme','family','kids','own'].includes(a.level)||!['mix','draw','mime','talk'].includes(a.mode)||![0,30,45,60].includes(a.seconds))return;
   if(!Array.isArray(a.names)||a.names.length<2||a.names.length>6||!a.names.every(n=>typeof n==='string'&&n.length<=24)||!Array.isArray(a.scores)||a.scores.length!==a.names.length||!a.scores.every(n=>Number.isInteger(n)&&n>=0&&n<=a.end)||!Number.isSafeInteger(a.turn)||a.turn<0||a.turn>100000)return;
   return a;
  }catch{}
 }
 function save(){
  const status=root.querySelector('.saveState');
  try{
   const data=JSON.stringify({world,end,events,mode,seconds,names,scores,turn,level,bonus,steal});
   localStorage.setItem(key,data);
   status.textContent=readSave()&&localStorage.getItem(key)===data?'Állás mentve ezen az eszközön.':'Sikertelen mentés.';
  }catch{status.textContent='A böngésző nem engedi a mentést.'}
 }
 function refill(){
  const custom=level==='own'?parsePack(raw):[];
  if(level==='own'&&custom.length<10)throw Error('Legalább 10 különböző feladvány kell.');
  const count=level==='own'?Math.min(30,custom.length):30;
  const history=get('seen.activity');
  deck=hand(level,mode,count,custom,history);
  if(mode==='mix'&&level!=='own')bags=Object.fromEntries(Object.keys(methods).map(m=>[m,hand(level,m,count,[],history)]));
 }
 const finished=()=>race?(turn%names.length===0&&scores.includes(end))||(limited&&turn>=deck.length):turn>=deck.length;
 const mapHTML=target=>board(scores,target,mode,bonus,world,end,events,!limited);

 let race=false,die=0,mode,bags;
 let deck=[],turn=0,scores,names,seconds,deadline,timer,phase,level,raw="";
 const btn=(k,label)=>'<button type="button" class="'+(k==='skip'?'secondary':'primary')+'" data-act="'+k+'">'+label+'</button>';
 function paint(body){
  root.innerHTML='<section class="section v4 nx-act"><a href="#home">← Klub</a><div class="panel stage4 '+phase+'" tabindex="-1">'+body+'</div></section>';
  if(race&&phase!=='setup'){
   const stage=root.querySelector('.stage4');
   stage.classList.add(world,'journey');
   const map=stage.querySelector('.expedition');
   if(map){
    if(!limited){
     map.tabIndex=0;
     map.insertAdjacentHTML('afterend','<nav class="atlasTools" aria-label="Pályanézet"><button data-lens="0.74">Távol</button><button data-lens="1">Alap</button><button data-lens="1.45">Közel</button><button data-lens="tilt">3D</button><button data-lens="home">Követés</button></nav>');
    }
    const title=document.createElement('header');title.className='mapTitle';title.textContent=worlds[world];stage.prepend(title);
   }
  }
  layout(root);view=race&&!limited?camera(root,world,end,focus,zoom,z=>zoom=z):null;bounce(root);root.querySelector('.stage4').focus();
 }
 function setup(){
  phase='setup';
  if(location.hostname==='jtdevzero.github.io'){
   fetch('https://tarsasest-kozos-kviz.turcsanyijozsef1002.workers.dev/api/activity/health',{cache:'no-store',signal}).then(r=>r.ok?r.json():null).then(info=>{
    const a=root.querySelector('#liveActivity');if(a&&info?.activity===2)a.hidden=false;
   }).catch(()=>{});
  }else queueMicrotask(()=>root.querySelector('#liveActivity')?.removeAttribute('hidden'));
  paint(`<header class="act-intro"><div><span class="eyebrow">Egy telefon · 2–6 csapat</span><h1>Activity</h1>
   <p>Mutogass, magyarázz vagy rajzolj! Gyors módban a találat egy pont. Rajzolhatsz a képernyőre vagy papírra.</p></div>${cover('act')}</header>
   <a class="secondary" id="liveActivity" href="shared/activity-live/" hidden>Activity Live · TV és telefonok →</a>
   <a class="secondary adult59" href="tarsas/activity18/">Activity 18+ · Külön játék felnőtteknek →</a>
   ${readSave()?btn('resume','Mentett verseny folytatása · '+readSave().end+' mező')+' <button data-act="forget" class="secondary">Mentés törlése</button>':''}
   <fieldset class="variant53"><legend>Játékmód</legend><label><input type="radio" name="variant53" value="fast" checked> Gyors játék</label><label><input type="radio" name="variant53" value="race"> ⚄ Táblás verseny</label></fieldset>
   <fieldset class="worlds" hidden><legend>Válassz pályát</legend>${Object.entries(worlds).map(([id,title])=>`<label class="${id}"><input type="radio" name="world" value="${id}" ${world===id?'checked':''}><span>${title}</span></label>`).join('')}</fieldset>
   <div id="rules53" hidden>
   <label class="field">Pályahossz<select id="distance">${lengths.map((v,i)=>`<option value="${v}" ${v===72?'selected':''}>${titles[i]} · ${v} mező</option>`).join('')}</select></label>
   <label><input id="events" type="checkbox" checked> Különleges mezők</label>
   <p>Találatkor léptek. Bónusz +2, rövidítés +3. Csapdánál passz esetén két mezőt visszaléptek, legfeljebb az utolsó zászlóig. Párbajnál a soron következő csapat is tippelhet. Ha gyorsabb, egy mezőt lép helyettetek. A zászlók 16 mezőnként védenek.</p>
   <p>Az első célba érés után minden csapat befejezi a kört. A pakli szükség esetén újrakeveredik. A térképet húzással járhatod be.</p>
   <label><input id="limited" type="checkbox"> Rövidített verseny · 24 mező, feladványszám szerint</label></div>
   <div class="act-grid">
   <label class="field">Pakli<select id="level"><option value="easy">Egyszerű · ${size('easy')} lap</option><option value="normal">Haladó · ${size('normal')} feladvány</option><option value="hard">Nehéz · 996</option><option value="extreme">Extrém · 999</option><option value="kids">Gyerek · 501 egyszerű lap, idő nélkül</option><option value="family">Családi · egyszerű és haladó</option><option value="own">Saját pakli</option></select></label>
   <label class="field">Feladat<select id="method"><option value="mix">Váltakozó</option>${Object.entries(methods).map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')}</select></label>
   <label class="field">Feladványok száma<select id="howmany"><option>10</option><option>20</option><option>30</option></select></label>
   <label class="field">Idő (mp)<select id="duration"><option>60</option><option>45</option><option>30</option><option value="0">Időkorlát nélkül</option></select></label>
   <label class="field">Csapatok<select id="teams7">${[2,3,4,5,6].map(n=>'<option>'+n+'</option>').join('')}</select></label>
   ${team.map((name,i)=>'<label class="field" data-team="'+i+'" '+(i>=2?'hidden':'')+'>'+(i+1)+'. csapat<input maxlength="24" id="side'+i+'" placeholder="'+name+'"></label>').join('')}
   </div><label><input type="checkbox" id="steal7"> Rablás passz után · egy másik csapat egy pontot szerezhet</label>
   <label><input type="checkbox" id="bonus7"> Táblás bónusz · minden ötödik mezőn még egy lépés találatkor</label>
   <p>A választott hossz teljes csapatkörre felfelé kerekedik. Gyerekmódban nincs időkorlát.</p><div>
   </div><div id="own5" hidden><label class="field">Soronként egy saját feladvány<textarea rows="6" maxlength="19800" id="words5">${esc(raw)}</textarea></label>
   <p>10–300 különböző sor. Megosztáshoz másold a szöveget, vagy mentsd el fájlba. A másik telefonon illeszd be ide.</p><button class="secondary" data-act="copy">Másolás</button> <button class="secondary" data-act="download">Mentés szövegfájlba</button></div><p role="status"></p>${btn('start','Kezdés')}`);
 }
 const scoresHTML=()=>'<div class="act-score">'+names.map((n,i)=>`<span>${pawn(i)} ${esc(n)} <b>${scores[i]}</b></span>`).join('')+'</div>';
 const progress=()=>race&&!limited?`<small>${Math.floor(turn/names.length)+1}. kör · Cél: ${end}</small>`:`<div class="act-progress">${turn+1}. / ${deck.length} <progress aria-label="Feladvány" value="${turn+1}" max="${deck.length}"></progress></div>`;
 function pass(){
  die=0;
  if(race){
   phase='roll';focus=scores[turn%names.length];
   if(!limited&&turn&&turn%deck.length===0)refill();
   return paint(`${scoresHTML()}${progress()}<strong>${esc(names[turn%names.length])} dob</strong>${btn('roll','Dobás')}${mapHTML(null)}${limited?'':'<button class="secondary" data-act="save">Állás mentése</button><small class="saveState" role="status">Egy mentés ezen az eszközön, csapatnevekkel. A korábbi mentést felülírja. A saját paklit újra meg kell adni.</small>'}`);
  }
  phase='pass';
  paint(`${scoresHTML()}${progress()}<h2>${esc(names[turn%names.length])}</h2><p>Most csak az előadó nézzen ide!</p>${btn('show','Mutasd a kártyát')}`);
 }
 function resolve(hit,thief=-1){
  if(phase!=='reveal')return;
  clearInterval(timer);phase='result';
  const late=seconds && Date.now()>=deadline;
  if(steal&&!hit&&thief<0&&!(race&&step.kind==='Párbaj')){
   phase='steal';paint('<h2>Rablás</h2><p>Melyik csapat találta ki?</p>'+names.map((n,i)=>i===turn%names.length?'':btn('take'+i,esc(n))).join('')+btn('take9','Senki'));return;
  }
  const mover=thief>=0&&thief<names.length?thief:turn%names.length,origin=scores[mover];
  if(thief>=0&&thief<names.length)scores[thief]=Math.min(race?end:Infinity,scores[thief]+1);
  if(hit&&!late)scores[mover]=race?step.success:scores[mover]+1;
  else if(race&&step.kind==='Csapda')scores[turn%names.length]=step.failure;
  focus=scores[mover];
  const answer=deck[turn%deck.length][1];turn++;
  paint(`<p>${thief>=0&&thief<names.length?esc(names[thief])+' +1':late?'Lejárt az idő':hit?'Találat!':'Passz'}</p><h2>${esc(answer)}</h2>${scoresHTML()}${btn('next',finished()?'Eredmény':'Következő csapat')}${race?mapHTML(scores[mover]):''}`);
  if(race){if(limited)travel(root,mover,origin,scores[mover]);else jump(view,mover,origin,scores[mover])}
 }
 root.addEventListener('change',e=>{
  if(e.target.id==='teams7')root.querySelectorAll('[data-team]').forEach(label=>label.hidden=+label.dataset.team>=+e.target.value);
  if(e.target.id==='level')root.querySelector('#duration').disabled=e.target.value==='kids';
  if(e.target.name==='variant53'||e.target.id==='limited'){
   const quick=root.querySelector('[name=variant53]:checked').value!=='race',short=root.querySelector('#limited').checked;
   root.querySelector('.worlds').hidden=root.querySelector('#rules53').hidden=quick;
   root.querySelector('#howmany').closest('label').hidden=!quick&&!short;
   root.querySelector('#distance').disabled=root.querySelector('#events').disabled=short;
  }
  if(e.target.id==='level')root.querySelector('#own5').hidden=e.target.value!=='own';
 },{signal});
 root.addEventListener('click',async e=>{
  const k=e.target.closest('[data-act]')?.dataset.act;if(!k)return;
  const val=id=>root.querySelector('#'+id).value;
  if(k==='save'&&phase==='roll'){save();return}
  if(k==='forget'&&phase==='setup'){try{localStorage.removeItem(key);setup()}catch{root.querySelector('[role=status]').textContent='Nem sikerült törölni.'}return}
  if(k==='resume'&&phase==='setup'){
   const a=readSave();if(!a)return;
   try{
    ({world,end,events,mode,seconds,names,scores,turn,level,bonus,steal}=a);race=true;limited=false;
    raw=val('words5');
    if(level==='own')root.querySelector('#own5').hidden=false;
    refill();pass();
   }catch(err){root.querySelector('[role=status]').textContent=err.message}
   return;
  }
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
   names=team.slice(0,+val('teams7')).map((n,i)=>val('side'+i).trim()||n);scores=names.map(()=>0);turn=0;
   level=val('level');raw=val('words5');seconds=level==='kids'?0:+val('duration');steal=root.querySelector('#steal7').checked;bonus=root.querySelector('#bonus7').checked;
   try{
    if(new Set(names.map(x=>x.toLocaleLowerCase('hu'))).size!==names.length)throw Error('Adjatok különböző csapatneveket.');
    world=root.querySelector('[name=world]:checked').value;mode=val('method');race=root.querySelector('[name=variant53]:checked').value==='race';
    limited=root.querySelector('#limited').checked;end=limited?24:+val('distance');events=!limited&&root.querySelector('#events').checked;
    if(race&&!limited){refill();pass();return}
    const count=Math.ceil(+val('howmany')/names.length)*names.length,history=get('seen.activity');
    deck=hand(level,mode,count,level==='own'?parsePack(raw):[],history);
    if(race&&mode==='mix'&&level!=='own')bags=Object.fromEntries(Object.keys(methods).map(m=>[m,hand(level,m,count,[],history)]));
    pass()
   }catch(err){root.querySelector('[role=status]').textContent=err.message}
  }else if(k==='roll'&&phase==='roll'){
   phase='pass';die=roll();
   step=landing(scores[turn%names.length],die,end,events,bonus);focus=step.target;
   const target=step.target,task=mode==='mix'?modeAt(target):mode;
   if(mode==='mix')deck[turn%deck.length]=level==='own'?[task,deck[turn%deck.length][1]]:bags[task].shift();
   paint(`<div class="die53"><aside>${cube(die)}</aside><div>${esc(names[turn%names.length])} · ${die} → ${target}. mező<br>${methods[task]}${step.kind==='Párbaj'?' · Párbaj: '+esc(names[(turn+1)%names.length]):step.kind?' · '+step.kind:''}</div></div>${btn('show','Mutasd a kártyát')}<small>Csak az előadó nézzen ide!</small>${scoresHTML()}${mapHTML(target)}`);
  }else if(k==='show'&&phase==='pass'){
   phase='reveal';deadline=Date.now()+seconds*1000;
   const [method,word]=deck[turn%deck.length];if(level!=='own')recent('activity',[word]);
   paint(`${progress()}<span class="eyebrow">${methods[method]}</span><h1 id="secret53">${emblem(method)}${esc(word)}</h1>${method==='draw'?btn('sketch','Rajztábla · szó elrejtése'):''}<p>${{mime:'Hang nélkül!',talk:'A szó részeit se mondd ki!',draw:'Betűk és számok nélkül!'}[method]}</p><strong data-clock="${seconds>0}" id="remaining">${seconds?seconds+' mp':'Nincs időkorlát'}</strong><div class="row">${btn('hit',race?'Találat · '+die:'Találat +1')}${btn('skip','Passz')}</div>`);
   if(seconds)timer=setInterval(()=>{const left=Math.ceil((deadline-Date.now())/1000);if(left<=0)resolve(false);else {const clock=root.querySelector('#remaining');clock.textContent=left+' mp';clock.style.setProperty('--left',left/seconds);clock.classList.toggle('urgent',left<=5)}},200);
  }else if(k==='sketch'&&phase==='reveal'){
   const word=root.querySelector('#secret53');
   if(!word)return;
   word.remove();
   e.target.closest('button').outerHTML='<div class="pad53"><canvas width="960" height="720" aria-label="Rajzfelület"></canvas><div class="row"><label>Szín <input type="color" id="ink7" value="#19132d"></label><label>Vonal <select id="pen7"><option value="7">Vékony</option><option value="18">Vastag</option></select></label><button class="secondary" data-undo53>Visszavonás</button><button class="secondary" data-clear53>Törlés</button></div></div>';
   sketch(root);root.querySelector('canvas').scrollIntoView({block:'center'});
  }else if(phase==='steal'&&/^take[0-59]$/.test(k)){phase='reveal';resolve(false,+k.slice(-1))}
  else if(k==='hit'&&phase==='reveal'&&race&&step.kind==='Párbaj'){
   if(seconds&&Date.now()>=deadline){resolve(false);return}
   clearInterval(timer);phase='duel';
   const rival=(turn+1)%names.length;
   paint('<h2>Ki mondta először?</h2>'+btn('won',esc(names[turn%names.length])+' · lépés')+btn('rival',esc(names[rival])+' · +1'));
  }else if(phase==='duel'&&['won','rival'].includes(k)){
   phase='reveal';deadline=Infinity;resolve(k==='won',k==='won'?-1:(turn+1)%names.length);
  }
  else if(k==='hit'||k==='skip')resolve(k==='hit');
  else if(k==='next'&&phase==='result'){
   if(!finished())return pass();
   phase='end';const recorded=recordScores(race?'Activity Ultimate':'Activity',names,scores);paint(`<div class="podium53">${race&&scores.includes(end)?'<strong>Célba érés · '+end+' mező</strong>':''}${emblem('cup')}${'<i></i>'.repeat(32)}</div><h1>${scores.filter(x=>x===Math.max(...scores)).length>1?'Döntetlen!':esc(names[scores.indexOf(Math.max(...scores))])+' nyert!'}</h1>${scoresHTML()}${recorded?'<a href="#league">Eredmény a kupában</a>':''}${partyNext('activity')}${btn('again','Új játék')}`);
  }else if(k==='again'&&phase==='end')setup();
 },{signal});
 signal.addEventListener('abort',()=>clearInterval(timer),{once:true});setup();
}
