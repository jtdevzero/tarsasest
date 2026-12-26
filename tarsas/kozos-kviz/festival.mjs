import {atlas,timeline} from '../../shared/runtime/world5.mjs';
import {scenes,miniatures,noises} from '../../shared/runtime/packs5.mjs';
import {rooms,files,chamber,investigation,episodes} from '../../shared/runtime/adventure5.mjs';
// Shared, self-contained game decks. Only a public prompt is sent to online players.
import {cinemaCards,bonusCards} from './film-pool.mjs';
export const festival={
 melody:['Zenefelismerő','♫','100 dallam. Hallgasd meg a mintát, majd keresd meg a hozzá illő hangkártyát!'],
 rebus:['Emoji rejtély','☀','2500 fejtörő, köztük 1000 filmes rejtvény, képes jelenetek, sorozatok, játékok, hírességek, magyar retró és szólások.'],
 era:['Idővonal','◷','Keresd a legkorábbi vagy legkésőbbi eseményt.'],
 atlas:['Földrajzi kaland','◎','Utazz városról városra földrajzi nyomok alapján.'],
 vault:['Szabadulószoba','⚿','15 helyszín, szobánként 10 zár. Találjátok meg a kijáratot!'],
 casebook:['Nyomozós est','◈','20 új ügy és a klasszikus színházi rejtély. Kövessétek a bizonyítékokat!'],
 echo:['Hangutánzó','≋','Csak hangokkal segíts a többieknek kitalálni a feladványt.'],
 tale:['Közös történet','✎','Alkossatok mesét közös döntésekből.'],
 recall:['Memóriabajnokság','✧','Jegyezd meg a sorrendet, mielőtt eltűnik.'],
 derby:['Csapatpárbaj','⚑','Versenyezzetek csapatokban, váltakozó feladatokkal.']
};
const songs=[
 ['Örömóda','EEFGGFEDCCDEEDD'],['Hull a pelyhes','CCGGAAGFFEEDDC'],
 ['Boci, boci tarka','CECEGGECECEGGE'],['János bácsi','CDECCDECEFG EFG'],
 ['Csendes éj','GAG E GAG E d d B c c G'],['Jingle Bells','EEE EEE EGCDE'],
 ['London Bridge','GAGFED EFG DEF'],['Mary Had a Little Lamb','EDCDEEE DDD EGG']
];
const emoji=[
 ['🐦✋🌳','Jobb ma egy veréb, mint holnap egy túzok'],['🐴🦵4','A lónak négy lába van, mégis megbotlik'],
 ['🤫🥇','Hallgatni arany'],['🐶🗣🚫🦷','Amelyik kutya ugat, az nem harap'],
 ['🐦🪶👨🤝','Madarat tolláról, embert barátjáról'],['⏰💰','Az idő pénz'],
 ['🐌💧🏝','Lassú víz partot mos'],['🌅🪙','Ki korán kel, aranyat lel'],
 ['👀🚫❤️🚫','Amit a szem nem lát, a szív nem fájlal'],['🌧️💨🧥','Eső után köpönyeg'],
 ['🪨🪨🏰','Sok kicsi sokra megy'],['🛏️😴','Ki mint veti ágyát, úgy alussza álmát'],
 ['🐺🌲🗣','Farkast emleget'],['🐇🐇🏃','Két nyulat kerget'],
 ['🌳👀🚫🌲','Nem látja a fától az erdőt'],['👅🦴🚫','A nyelv nem csont'],

 ['🌧️🌧️☔','Szakad az eső'],['🪲➡️🐘','Bolhából elefántot csinál'],['🐟💧','Él, mint hal a vízben'],
 ['🧊❤️','Jégszívű'],['🐴🦷🔍','Ajándék lónak ne nézd a fogát'],['🐈🛍️','Zsákbamacska'],
 ['🌳🍎⬇️','Nem esik messze az alma a fájától'],['🪡🌾🔍','Tűt keres a szénakazalban'],
 ['🦉🐦👀','Bagoly mondja verébnek'],['🐶🥓🚫','Kutyából nem lesz szalonna'],
 ['☀️🌻','Napraforgó'],['❄️👨🥕','Hóember'],['🐊💧','Krokodilkönnyek'],['👂➡️👂','Egyik fülén be, a másikon ki']
];
export const rebusFilms=Object.freeze(cinemaCards.map(([q,t])=>[q,t]));
export const allRebus=[...cinemaCards,...bonusCards,...scenes,...emoji.map(([q,t])=>[q,t,'szolas'])];
export const rebusLabels={jelenet:'Képes jelenetek',alap:'Közönségkedvenc',klasszikus:'Filmtörténet',mozi:'Mozi',magyar:'Magyar film',mese:'Animáció',hos:'Képregényfilm',akcio:'Akció',kaland:'Kaland és sci-fi',sorozat:'Sorozat',jatekok:'Videójáték',hires:'Híres ember',retro:'Magyar retró',szolas:'Szólás vagy szófordulat'};
export function selectRebus(category='mix',history=[],count=10,random=Math.random){
 const pool=category==='mix'?allRebus:category==='film'?cinemaCards:allRebus.filter(row=>row[2]===category);
 if(!pool.length)throw Error('Ismeretlen témakör');
 const last=new Map(history.map((q,i)=>[q,i]));
 const unseen=pool.filter(([q])=>!last.has(q));
 for(let i=unseen.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));[unseen[i],unseen[j]]=[unseen[j],unseen[i]];
 }
 const seen=pool.filter(([q])=>last.has(q)).sort((a,b)=>last.get(a[0])-last.get(b[0]));
 return [...unseen,...seen].slice(0,Math.min(30,count));
}
const cities=[
 ['A Tejo torkolatánál sárga villamos vár.','Lisszabon'],['Az Akropolisz tövében jársz.','Athén'],
 ['A Szajna partján állsz az Eiffel-toronynál.','Párizs'],['A Károly hídon kelsz át a Moldván.','Prága'],
 ['A Váci utcából a Duna-partra sétálsz.','Budapest'],['A Tiberis partján az Angyalvárhoz érsz.','Róma'],
 ['A Temzén átkelve a London Eye óriáskerekét látod.','London'],['A Ringstraße mentén az Operához érsz.','Bécs'],
 ['A Boszporuszon áthajózol Ázsiába.','Isztambul'],['A Spree partján a Reichstagot látod.','Berlin'],
 ['A Lánchíd városából a Duna mentén északra, a szlovák fővárosba érsz.','Pozsony'],['A kikötőben a kis hableány szobra vár.','Koppenhága'],
 ['A Sagrada Família tornyai között sétálsz.','Barcelona'],['A csatornák fölött gondolák siklanak.','Velence'],
 ['A Vörös téren a Vaszilij-székesegyház kupolái emelkednek.','Moszkva'],['A Shibuya kereszteződés fényei között állsz.','Tokió'],
 ['A felhőkarcolók alatt a Central Park zöldje terül el.','New York'],['A Golden Gate hídnál fúj a Csendes-óceán szele.','San Francisco'],
 ['A Megváltó Krisztus szobra a város fölé magasodik.','Rio de Janeiro'],['A gízai piramisok felé nézel a Nílus partjáról.','Kairó'],
 ['A Sárga-folyó fölötti régi városfalon sétálsz.','Peking'],['Az Operaház vitorlái a kikötő fölött ragyognak.','Sydney'],
 ['A Table Mountain alatt találkozol két óceánnal.','Fokváros'],['A sivatag szélén a Burdzs Kalifa magasodik.','Dubai'],
 ['A Dóm kupolájára nézel a reneszánsz városban.','Firenze'],['A középkori vár fölött a Visztula folyik.','Krakkó'],
 ['A Ha’penny hídon kelsz át a Liffey folyón.','Dublin'],['A Giralda harangtornya fölött narancsvirág illata száll.','Sevilla'],
 ['A kikötő fölötti dombon színes házak sorakoznak.','Valparaíso'],['A La Boca színes házai között tangó szól.','Buenos Aires'],
 ['A csatornákon biciklik sorakoznak a hidak mellett.','Amszterdam'],['A fjord fölött az Operaház márványtetője emelkedik.','Oslo'],
 ['A fehér dóm mellett a kikötőre nézel.','Helsinki'],['A várkastély sziklája uralja a várost.','Edinburgh'],
 ['A Zócalo téren a katedrális előtt állsz.','Mexikóváros'],['A hegyek között a világ közepének emlékműve áll.','Quito'],
 ['Az óvárosi autók között salsa szól.','Havanna'],['A Jemaa el-Fnaa téren fűszerek illata terjeng.','Marrákes'],
 ['A torii kapuk ezrei vezetnek fel a hegyoldalra.','Kiotó'],['A Marina Bay fölött a három tornyos hotel ragyog.','Szingapúr']
];
const locks=[
 ['1. A kapu kódja minden lépésnél duplázódik. 3, 6, 12, 24, …','48','36','42','96'],
 ['2. A lépcsőn 4 fokot fel, 1-et le lépsz, háromszor. Hány fokkal vagy feljebb?','9','7','11','12'],
 ['3. A műhely ajtaján A=1, B=2, C=3. Milyen kód a CAB?','312','123','321','213'],
 ['4. A ládán ez áll: S C L U K. Olvasd visszafelé!','KULCS','KLUCS','LUKCS','CSUKL'],
 ['5. A lámpa 5 másodpercenként villan. Az első a 0. másodpercben. Mikor jön a hetedik?','30 mp','35 mp','25 mp','40 mp'],
 ['6. A fény északra mutat. Jobbra 90°, balra 180°. Melyik kijárat nyílik?','Nyugat','Észak','Dél','Kelet']
];
const mystery=[
 ['Eltűnt a bross. A vitrin 20:10-kor még tele volt, 20:15-kor üres. Mikor tűnhetett el?','20:13','20:08','20:18','20:01'],
 ['20:13. A felvételen csíkos kabát látszik. Éva és Pál egyszínűt, Nóra és Imre csíkosat viselt. Kik maradnak?','Nóra és Imre','Pál és Éva','Éva és Imre','Nóra és Pál'],
 ['Imre 20:05 és 20:20 között végig a színpadon volt. Melyik csíkos kabátost látták a vitrinnél?','Nórát','Imrét','Pált','Évát'],
 ['Nóra egy jegyet hagyott ott. A sor száma a 2, 3 és 4 szorzata. Hova ülsz?','24. sor','9. sor','14. sor','18. sor'],
 ['A szék alatt egy cetli: „A bross ott van, ahol a színészek arcát festik.” Merre indulsz?','Sminkszoba','Zenekari árok','Ruhatár','Nézőtér'],
 ['A sminkszobában három zárt táska és egy nyitott doboz van. A tükörképen egyetlen nyitott tárolóban csillan az ékszer. Hol van?','A dobozban','A piros táskában','A kék táskában','A zöld táskában']
];
const sounds=['Kávéfőző','Vihar','Béka','Gőzmozdony','Macska','Mentőautó','Ajtócsengő','Porszívó','Galamb','Kakukkos óra','Szél','Szúnyog','Lovaskocsi','Farkas','Elefánt','Dobpergés'];
sounds.push('Mennydörgés','Harang','Kutyaugatás','Lónyerítés','Kacsa','Kígyó sziszegése','Csecsemősírás','Nevetés','Tüsszentés','Kézi fűrész','Kalapács','Papírtépés','Eső az ablakon','Hajszárító','Mikrohullámú sütő','Vonat','Repülőgép','Helikopter','Motorbicikli','Kerékpárcsengő','Kosárlabda pattogása','Focilabda rúgása','Tűzropogás','Jégkocka pohárban','Kulcscsomó','Lépcső nyikorgása','Tintahal fröccsenése','Harkály kopogása','Pulyka','Bagoly huhogása');
sounds.push('Cipzár','Ketyegő óra','Szélcsengő','Gőzölgő teáskanna','Elektromos fogkefe','Tűzijáték','Botmixer','Padlórecsegés','Esőcsatorna','Fütyülő bíró','Tépőzár','Pattogó kukorica','Dugóhúzás','Tekeredő redőny','Gördeszka','Légkalapács','Autóriasztó','Ébresztőóra','Üveggolyó gurulása','Kézszárító');
const tale=[
 ['Ki indult útnak?','Egy álmos róka','Egy üvegember','Egy bohóc','Egy nyugdíjas sárkány'],
 ['Hol kezdődött a kaland?','egy felhővárosban','egy óriás zsebében','a Holdon','az éjféli vásárban'],
 ['Mit talált?','egy beszélő kulcsot','egy csillagtérképet','egy időgépet','egy láthatatlan biciklit'],
 ['Ki csatlakozott hozzá?','egy kék manó','egy vándorzenész','egy bátor kisegér','egy szomorú király'],
 ['Milyen akadály várta őket?','egy kacagó hegy','egy eltévedt folyó','egy végtelen lépcső','egy titkos kapu'],
 ['Hogyan jutottak át?','énekelve','hátrafelé sétálva','egy kívánsággal','egy vicc segítségével'],
 ['Mi volt a jutalmuk?','egy doboz napfény','három szabadnap','egy új otthon','egy repülő kert'],
 ['Mihez kezdtek ezután?','hazatértek','zenekart alapítottak','újra útnak indultak','meghívtak mindenkit vacsorára']
];
mystery.push(...[
  'A bross megkerült, de a doboz kulcsa eltűnt. Csak az ügyelő és a súgó járt bent. A súgó végig a kamerába nézett, mindkét kezében könyvvel. Ki vihette ki kézben a kulcsot?|Az ügyelő|A súgó|A szerelő|A jegyszedő',
  'Az ügyelő 20:18-kor indult el, hat perc múlva ért a büfébe. Mikor érkezett meg?|20:24|20:12|20:22|20:26',
  'A kulcsot egy zöld kabát zsebébe csúsztatták. A 12-es és a 14-es kabát zöld, de a 12-esnek nincs zsebe. Melyiket vizsgálod meg?|14|12|13|15',
  'A zsebben széttépett jegy lapul. A keresett sor kettővel a 23. sor előtt van. Melyik sorba mész?|21|20|22|23',
  'Az ülés alján nyíl mutat balra. A székszámok balról jobbra nőnek egyesével. Hová jutsz a 16-osból három székkel balra?|13|19|12|14',
  'Egy órát találsz. Pontosan kilenc percet siet, és 20:40-et mutat. Mennyi a pontos idő?|20:31|20:49|20:39|20:29',
  'Egy cetlin ez áll: „A kulcs ott van, ahol az előadás hangerejét szabályozzák.” Hová indulsz?|Hangpult|Jelmeztár|Nézőtér|Pénztár',
  'A pult négy kapcsolója közül a két szélső piros. A keresett kapcsoló a bal szélső jobb oldali szomszédja. Balról hányadik?|Második|Első|Harmadik|Negyedik',
  'A felvételen előbb taps, aztán csengő, végül ajtócsapódás hallatszik. Mi előzte meg közvetlenül az ajtócsapódást?|Csengő|Taps|Fütty|Kopogás',
  'A zár három számjegye különböző. Az első 4, az utolsó 2, az összegük 13. Mi a kód?|472|462|482|742',
  'A szekrényben három mappa van. A kék a piros alatt, a piros a fehér alatt fekszik. Melyik van középen?|Piros|Kék|Fehér|Egyik sem',
  'Egy név tükörírással szerepel a lapon. A betűk sorrendje A R Ó N. Kié a név visszafelé olvasva?|Nóra|Áron|Róna|Nóri',
  'Nóra szerint a pótkulcs a második emelet felett két szinttel van. Melyik emeletre mész?|Negyedik|Első|Harmadik|Ötödik',
  'A folyosón egyetlen páratlan számú ajtó nyitott. Melyik lehet az?|37|32|34|38',
  'Az ajtó mögött két cipőnyom van. Az egyik sima, a másik csillagos. A sima később keletkezett. Melyik volt ott előbb?|A csillagos|A sima|Egyszerre keletkeztek|Nem dönthető el',
  'A cipőtárban a csillagos cipők mind feketék, de csak egy fekete pár fűzős. A nyomban fűződarab maradt. Mit keresel?|Fekete fűzős cipőt|Fehér csizmát|Fekete papucsot|Barna szandált',
  'A cipőben egy számla van. Három azonos árú elem együtt 960 forintba került. Mennyi volt egy elem?|320 Ft|310 Ft|360 Ft|480 Ft',
  'Az elemek egy lámpába valók. A lámpa öt másodpercenként villan, először a nulladik másodpercben. Mikor villan negyedszer?|15 mp|20 mp|10 mp|25 mp',
  'A fényben felirat látszik: „Minden második betűt olvass a másodiktól!” Mit ad az A K B E C R D T sor?|KERT|ABCD|KÉP|TEREM',
  'A kertben a szökőkúttól északra nézel. Jobbra fordulsz, majd még egyszer jobbra. Merre nézel?|Délre|Keletre|Északra|Nyugatra',
  'Négy láda áll sorban. A nyitott láda a jobb szélsőtől balra a második. Balról hányadik?|Második|Első|Harmadik|Negyedik',
  'A ládában három kulcs van. A réz rövidebb az ezüstnél, a vas hosszabb az ezüstnél. Melyik a legrövidebb?|A réz|A vas|Az ezüst|Mind egyforma',
  'A rézkulcs címkéje szerint a hozzá tartozó zár száma egyszerre osztható hárommal és öttel. Melyik zárat próbálod?|45|35|27|22',
  'A zár mögött a keresett kulcs és egy átvételi lap van. A kulcsot kizárólag a doboz tulajdonosa veheti át. A doboz Éváé. Kinek adod?|Évának|Nórának|Az ügyelőnek|A súgónak'
].map(line=>line.split('|')));
tale.push(...[
  'Egy híd eltűnt a ködben. Hogyan kelnek át?|tutajt építettek|átúsztak|átugrották a folyót|kompot hívtak',
  'Egy holló levelet hoz. Mit tesznek?|felbontották a levelet|választ írtak|elrejtették a borítékot|megkeresték a feladót',
  'Kialszanak a csillagok. Mivel világítanak?|lámpást gyújtottak|szentjánosbogarakat hívtak|fényt kértek a Holdtól|tábortüzet raktak',
  'Egy óriás sír. Hogyan vigasztalják meg?|meséltek neki|meghallgatták|sütit vittek neki|megölelték',
  'Elveszett az útjelző. Kit követnek?|egy rókát követtek|a postással mentek|a fecskék után eredtek|egy csigára bízták magukat',
  'Hó borítja a völgyet. Hogyan haladnak tovább?|szánra ültek|hótalpat kötöttek|alagutat ástak|síelni kezdtek',
  'Kinyílik egy kincsesláda. Mit visznek el?|egy órát választottak|aranyat vittek el|eltettek egy gyöngyöt|üres kézzel távoztak',
  'A város elfelejtett nevetni. Mit találnak ki?|bábszínházat rendeztek|bukfenceztek|tréfákat meséltek|versenyt grimaszoltak',
  'A tenger egy üveget sodor partra. Mi a terv?|kihalászták az üveget|visszadobták|átadták a kapitánynak|kiállították a múzeumban',
  'Vihar közeleg. Hol várják ki?|barlangba bújtak|fogadóba mentek|sátrat vertek|egy várban húzódtak meg',
  'Egy macska elállja az utat. Mivel csalogatják el?|labdát gurítottak|halat kínáltak|fonalat húztak|egérhangot utánoztak',
  'Éjfélt üt az óra. Mit kívánnak?|békét kívántak|szárnyakat kértek|nyarat kívántak|még egy órát kértek',
  'Egy tó tükrében másik világ látszik. Mit tesznek?|beugrottak a tóba|kavicsot dobtak bele|lerajzolták a látványt|továbbmentek',
  'Bálra hívják őket. Minek öltöznek?|kalóznak öltöztek|tündérnek álltak|lovagi páncélt húztak|bagolymaszkot vettek fel',
  'A kertben egyetlen mag maradt. Mi lesz vele?|elültették|elajándékozták|eltették tavaszra|odaadták egy madárnak',
  'Egy sárkány főzni tanul. Mit készítenek együtt?|levest főztek|kenyeret sütöttek|fagylaltot kevertek|palacsintát sütöttek',
  'A szél elfújja a térképet. Hogyan tájékozódnak?|iránytűt kerestek|a Napot figyelték|útbaigazítást kértek|emlékezetből haladtak',
  'Egy király próbára teszi őket. Mit vállalnak?|kiálltak párbajra|találós kérdést kértek|verset mondtak|futóversenyre neveztek',
  'Megáll az idő. Hogyan indítják újra?|felhúzták az órát|tapsoltak|megfordították a homokórát|visszaszámoltak tíztől',
  'Egy hajó indul. Hová kérnek jegyet?|északra indultak|egy szigetre hajóztak|a kikötőben maradtak|a világ végéig utaztak',
  'Ünnepet rendeznek nekik. Mivel köszönik meg?|dalt írtak|fát ültettek|ajándékot osztottak|lakomát adtak',
  'Hogyan őrzik meg a kaland emlékét?|könyvet írtak róla|szobrot faragtak|képet festettek|elmesélték a gyerekeknek'
].map(line=>line.split('|')));

export const melodies=[...songs,...miniatures];
export const soundBank=[...new Map([...sounds,...noises].map(v=>[v.toLocaleLowerCase('hu'),v])).values()].slice(0,300);
export const storySize=tale.length+episodes.length;
export function narrative(a){
 const opening=[a[0],a[1]&&'útnak indult '+a[1]+'.',a[2]&&'Talált '+a[2]+'.',a[3]&&'Vele tartott '+a[3]+'.',a[4]&&'Útjukat állta '+a[4]+'.',a[5]&&'Átjutottak '+a[5]+'.',a[6]&&'Jutalmuk '+a[6]+' lett.',a[7]&&'Ezután '+a[7]+'.'].filter(Boolean);
 return [...opening,...a.slice(8).map(beat=>beat[0].toLocaleUpperCase('hu')+beat.slice(1)+'.')].join(' ');
}
export function festivalDeck(game,random=Math.random,count=8,settings={}){
 count=Math.max(1,Math.min(30,Number.isInteger(count)?count:8));
 const mix=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 const pick=(list,n=4)=>mix(list).slice(0,n);
 const last=new Map((settings.history||[]).map((v,i)=>[v,i]));
 const fresh=(items,key=x=>x)=>mix(items).sort((a,b)=>(last.get(key(a))??-1)-(last.get(key(b))??-1));
 const options=(correct,list)=>[correct,...pick([...new Set(list.filter(v=>v!==correct))],3)];
 const card=(q,choices,cue={})=>{
   const a=mix(choices);
   return {q,a,category:festival[game][0],correct:a.indexOf(choices[0]),...cue};
 };
 if(game==='derby'){
   const games=['era','rebus','atlas','recall'],decks=Object.fromEntries(games.map(g=>[g,festivalDeck(g,random,count)])),used=Object.fromEntries(games.map(g=>[g,0]));
   return Array.from({length:count},(_,i)=>{const g=games[i%games.length];return decks[g][used[g]++];});
 }
 if(game==='melody'){
   return fresh(melodies,x=>x[0]).slice(0,count).map(([title,notes])=>card('Melyik dallamot hallod?',options(title,melodies.map(s=>s[0])),{notes,seenId:title}));
 }
 if(game==='rebus'){
   return selectRebus(settings.category,settings.history,count,random).map(([q,a,kind])=>{
     const choices=options(a,allRebus.filter(row=>row[2]===kind).map(row=>row[1]));
     return card(q,choices);
   });
 }
 if(game==='atlas'){
   const countries=[...new Set(atlas.map(x=>x[1]))];
   const pool=[...cities.map(([q,a])=>[q,a,cities.map(x=>x[1])]),...atlas.map(([place,country])=>['Melyik országban található '+place+'?',country,countries])];
   return fresh(pool,row=>row[0]).slice(0,count).map(([q,a,list])=>card(q,options(a,list),{seenId:q}));
 }
 if(game==='era'){
   const pool=timeline.filter(x=>!settings.era||x[2]===settings.era);
   const order=fresh(pool,x=>x[1]);
   return Array.from({length:count},(_,i)=>{
     const items=[order.shift()];
     for(let j=0;items.length<4&&j<order.length;j++){
       if(items.every(x=>x[0]!==order[j][0]))items.push(order[j]);
     }
     if(items.length<4)for(const x of mix(pool)){
       if(items.every(t=>t[0]!==x[0]))items.push(x);
       if(items.length===4)break;
     }
     for(const x of items.slice(1))order.push(...order.splice(order.indexOf(x),1));
     order.push(items[0]);
     items.sort((a,b)=>a[0]-b[0]);const latest=i%2;
     const dates=items.map(([y,n])=>n+' ('+(y<0?'i. e. '+(-y):y)+')').join(' → ');
     return card(`${i+1}. idővonal · Melyik történt leg${latest?'később':'korábban'}?`,(latest?items.reverse():items).map(x=>x[1]),{dates,events:items.map(x=>x[1])});
   });
 }
 const sequences=new Set();
 if(game==='recall')return Array.from({length:count},(_,i)=>{
   const symbols=['◆','●','▲','★','☀','☂','♫','♥','☾'],length=Math.min(9,4+Math.floor(i/5)+(settings.challenge||0)),sequence=mix(symbols).slice(0,length);
   for(let j=1;sequences.has(sequence.join(''));j++){
     const a=j%length,b=(a+1+Math.floor(j/length)%(length-1))%length;
     [sequence[a],sequence[b]]=[sequence[b],sequence[a]];
     if(j>24){sequence.splice(0,sequence.length,...Array.from({length},(_,k)=>symbols[(k+i)%9]));break;}
   }
   sequences.add(sequence.join(''));
   const pos=Math.floor(random()*sequence.length);
   return card('Mi volt a(z) '+(pos+1)+'. jel?',options(sequence[pos],sequence),{sequence});
 });
 if(game==='echo')return fresh(soundBank).slice(0,count).map(word=>card('Melyik hangot utánozza az előadó?',options(word,soundBank),{seenId:word}));
 if((game==='vault'||game==='casebook')&&settings.mission!=='classic'&&(game==='vault'||settings.mission!=null)){
   const vault=game==='vault',bank=vault?rooms:files;
   const order=fresh(bank.map((_,i)=>i),i=>bank[i][1]);
   const selected=Number(settings.mission);
   if(order.includes(selected))order.unshift(...order.splice(order.indexOf(selected),1));
   return order.slice(0,Math.ceil(count/10)).flatMap(i=>vault?chamber(i):investigation(i,mix)).slice(0,count)
    .map(({q,options,scene,step,ending})=>card(q,options,{scene,step,ending,seenId:scene}));
 }
 if(game==='tale'&&settings.adventure){
   const parts=[...tale.slice(0,8),...fresh([...tale.slice(8),...episodes],x=>x[0]).slice(0,Math.max(0,count-8))].slice(0,count);
   // A korábbi nyolc nyitómondat továbbra is ugyanazt a nyelvtani szerkezetet használja.
   return parts.map(([q,...a])=>card(q,a,{seenId:q}));
 }
 let list={vault:locks,casebook:mystery,tale}[game];
 if(game==='vault'&&list.length<count)list=[...locks,...rooms.slice(0,3).flatMap((_,i)=>chamber(i).map(x=>[x.q,...x.options]))];
 if(!list)throw Error('Ismeretlen játékmód.');
 return list.slice(0,count).map(([q,...a])=>card(q,a));
}
