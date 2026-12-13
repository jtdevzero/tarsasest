// Shared, self-contained game decks. Only a public prompt is sent to online players.
import {topMovies,movieEmoji} from './film-pool.mjs';
export const festival={
 melody:['Zenefelismerő','♫','Ismerd fel a dallamot a lejátszott hangokból.'],
 rebus:['Emoji rejtély','☀','14 magyar szólás és 300 filmes emoji-feladvány, választható betűtippekkel.'],
 era:['Idővonal','◷','Keresd a legkorábbi vagy legkésőbbi eseményt.'],
 atlas:['Földrajzi kaland','◎','Utazz városról városra földrajzi nyomok alapján.'],
 vault:['Szabadulószoba','⚿','Hat zár választ el a világítótorony kijáratától.'],
 casebook:['Nyomozós est','◈','Kövesd az eltűnt ékszer útját a színházban.'],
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
 ['🌧️🌧️☔','Szakad az eső'],['🪲➡️🐘','Bolhából elefántot csinál'],['🐟💧','Él, mint hal a vízben'],
 ['🧊❤️','Jégszívű'],['🐴🦷🔍','Ajándék lónak ne nézd a fogát'],['🐈🛍️','Zsákbamacska'],
 ['🌳🍎⬇️','Nem esik messze az alma a fájától'],['🪡🌾🔍','Tűt keres a szénakazalban'],
 ['🦉🐦👀','Bagoly mondja verébnek'],['🐶🥓🚫','Kutyából nem lesz szalonna'],
 ['☀️🌻','Napraforgó'],['❄️👨🥕','Hóember'],['🐊💧','Krokodilkönnyek'],['👂➡️👂','Egyik fülén be, a másikon ki']
];
const films=[
 ['🚢🧊🌊','Titanic'],['👦🏠🎄🪤','Reszkessetek, betörők!'],['🦁👑🌅','Az oroszlánkirály'],
 ['🐠🔎🌊','Némó nyomában'],['🧸🤠🚀','Toy Story'],['🟢👹🏰🫏','Shrek'],
 ['🏠🎈👴🏻☁️','Fel!'],['🦖🚙🌴','Jurassic Park'],['🦈🌊🏖️','A cápa'],
 ['🚗⏰⚡','Vissza a jövőbe'],['💊🕶️💻','Mátrix'],['🌌⚔️🤖','Star Wars'],
 ['⚡🧙🏻‍♂️🦉🏰','Harry Potter'],['💍🧝🏻‍♂️🌋','A Gyűrűk Ura'],['🏴‍☠️💀🚢','A Karib-tenger kalózai'],
 ['🎭🕶️💣🏃','Mission: Impossible'],['🤖🔴👁️','Terminátor'],['👽🚀🌑','A nyolcadik utas: a Halál'],
 ['👻🚫🪤','Szellemirtók'],['🥊🏃‍♂️🏆','Rocky'],['✈️🕶️🏐','Top Gun'],
 ['💃🕺🍉🎶','Dirty Dancing'],['💗👱‍♀️👠','Barbie'],['⚛️💥🎩','Oppenheimer'],
 ['🏜️🪱🌕','Dűne'],['🚀🪐⏳','Csillagok között'],['🌀🛌🪙','Eredet'],
 ['💀🎸🌼','Coco'],['🐀👨‍🍳🍲','L’ecsó'],['🐼🥋🍜','Kung Fu Panda'],
 ['🌊🛶🐓','Vaiana'],['🏠🕯️🌺','Encanto'],['🧜‍♀️🐚🌊','A kis hableány'],
 ['🌹🫖🕯️🏰','A szépség és a szörnyeteg'],['🐱🕵️‍♂️🧀','Macskafogó'],
 ['🪿⚖️👊','Lúdas Matyi'],['🍉🕵️‍♂️🚬','A tanú'],['🐯🚚🥤','Üvegtigris'],
 ['🚇🎫🌃','Kontroll'],['🎬🇭🇺✈️','Valami Amerika']
];
const titleKey=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('hu').replace(/[^a-z0-9]/g,'');
export const rebusFilms=Object.freeze([...films,...topMovies.map(title=>[movieEmoji(title),title]).filter(([,title])=>!films.some(([,known])=>titleKey(known)===titleKey(title)))].slice(0,300));
const eras=['A gízai nagy piramis építése','Az első feljegyzett ókori olimpia','A Colosseum megnyitása','A magyar honfoglalás','Az Aranybulla kiadása','A mohácsi csata','A Lánchíd átadása','Budapest egyesítése','Az első újkori olimpia','Az első motoros Wright-repülés','Az első ember az űrben','Az első holdra lépés','A berlini fal leomlása','Magyarország EU-csatlakozása','A Római Birodalom bukása','A Magna Carta kiadása','Konstantinápoly elfoglalása','Amerika első európai elérése','A reformáció kezdete','Az angol polgárháború kezdete','Az Egyesült Államok függetlensége','A francia forradalom kezdete','A gőzmozdony első útja','A telefon szabadalmaztatása','Az Eiffel-torony átadása','Az első világháború kezdete','A második világháború vége','Az ENSZ megalakulása','Az első emberes űrrepülés','Az internet nyilvános elindulása'];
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
const tale=[
 ['Ki indult útnak?','Egy álmos róka','Egy üvegember','Egy bohóc','Egy nyugdíjas sárkány'],
 ['Hol kezdődött a kaland?','egy felhővárosban','egy óriás zsebében','a Holdon','az éjféli vásárban'],
 ['Mit talált?','egy beszélő kulcsot','egy csillagtérképet','egy időgépet','egy láthatatlan biciklit'],
 ['Ki csatlakozott hozzá?','egy kék manó','egy vándorzenész','egy bátor kisegér','egy szomorú király'],
 ['Milyen akadály várta őket?','egy kacagó hegy','egy eltévedt folyó','egy végtelen lépcső','egy titkos kapu'],
 ['Hogyan jutottak át?','énekelve','hátrafelé sétálva','egy kívánsággal','egy vicc segítségével'],
 ['Mi volt a jutalmuk?','egy doboz napfény','három szabadnap','egy új otthon','egy repülő kert'],
 ['Mi lett a vége?','hazatértek','zenekart alapítottak','újra útnak indultak','meghívtak mindenkit vacsorára']
];
export function narrative(a){
 const opening=[a[0],a[1]&&'útnak indult '+a[1]+'.',a[2]&&'Talált '+a[2]+'.',a[3]&&'Vele tartott '+a[3]+'.',a[4]&&'Útjukat állta '+a[4]+'.',a[5]&&'Átjutottak '+a[5]+'.',a[6]&&'Jutalmuk '+a[6]+' lett.',a[7]&&'Végül '+a[7]+'.'].filter(Boolean);
 return [...opening,...a.slice(8).map((beat,i)=>`A történet ${i+1}. új fordulatában ${beat}.`)].join(' ');
}
export function festivalDeck(game,random=Math.random,count=8){
 count=Math.max(1,Math.min(30,Number.isInteger(count)?count:8));
 const mix=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 const pick=(list,n=4)=>mix(list).slice(0,n);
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
   const expanded=[...songs];
   // The original eight tunes are kept intact; transposed versions add fresh
   // listening prompts for longer sessions without repeating an exact clip.
   const scale='CDEFGABcde',shift=(notes,steps)=>[...notes].map(ch=>{const i=scale.indexOf(ch);return i<0?ch:scale[(i+steps)%scale.length];}).join('');
   for(let octave=1;expanded.length<count;octave++)for(const [title,notes] of songs){if(expanded.length>=count)break;expanded.push([title+' · '+octave+'. hangfekvés',shift(notes,octave)]);}
   return mix(expanded).slice(0,count).map(([title,notes])=>card('Melyik dallamot hallod?',options(title,expanded.map(s=>s[0])),{notes}));
 }
 if(game==='rebus'||game==='atlas'){
   const pool=game==='rebus'?[...emoji,...rebusFilms]:cities;
   const expanded=pool;
   return pick(expanded,Math.min(count,expanded.length)).map(([q,a])=>card(q,options(a,pool.map(v=>v[1]))));
 }
 if(game==='era')return Array.from({length:count},(_,i)=>{
   const items=Array.from({length:4},(_,j)=>eras[(i*7+j*5)%eras.length]).sort((a,b)=>eras.indexOf(a)-eras.indexOf(b));
   return card(`${i+1}. idővonal · ${i%2?'Melyik történt legkésőbb?':'Melyik történt legkorábban?'}`,i%2?items.reverse():items);
 });
 if(game==='recall')return Array.from({length:count},(_,i)=>{
   const symbols=['◆','●','▲','★','☀','☂','♫','♥','☾'],length=4+Math.floor(i/5),sequence=Array.from({length},(_,j)=>symbols[(i*2+j)%symbols.length]);
   const pos=Math.floor(random()*sequence.length);
   return card('Mi volt a(z) '+(pos+1)+'. jel?',options(sequence[pos],sequence),{sequence});
 });
 if(game==='echo')return pick(sounds,Math.min(count,sounds.length)).map(word=>card('Melyik hangot utánozza az előadó?',options(word,sounds)));
 let list={vault:locks,casebook:mystery,tale}[game];
 if(list&&list.length<count){
   const extras=[];
   for(let i=0;extras.length<count-list.length;i++){
     if(game==='vault'){
       const n=i+3,type=i%6;
       if(type===0){const answer=String(n*4);extras.push([`Zár ${i+7}: mi következik? ${n}, ${n*2}, ${n*3}, …`,answer,String(n*3),String(n*5),String(n*4+2)]);}
       else if(type===1){const answer=String(n*2-2);extras.push([`Zár ${i+7}: ${n} fokot fellépsz, majd 1-et vissza; ezt kétszer teszed. Hány fokkal vagy feljebb?`,answer,String(n*2),String(n),String(n*2-1)]);}
       else if(type===2){const word=['KULCS','KAPU','FÉNY','KÓD','AJTÓ'][i%5],answer=[...word].reverse().join('');extras.push([`Zár ${i+7}: olvasd visszafelé a(z) ${word} szót!`,answer,word,word.slice(1)+word[0],word.slice(-1)+word.slice(0,-1)]);}
       else if(type===3){const answer=String((n+1)*5);extras.push([`Zár ${i+7}: a lámpa 5 másodpercenként villan. Az első a 0. másodpercben volt. Mikor jön a ${n+2}. villanás?`,answer,String((n+2)*5),String(n*5),String((n+3)*5)]);}
       else if(type===4){const answer=String(n*3);extras.push([`Zár ${i+7}: az első három fogaskerék ${n}, ${n*2}, ${n*3} fogú. Hány fogú a negyedik, ha az első három lépésben mindig ${n}-nel nő a szám?`,String(n*4),String(n*3),String(n*5),String(n*4+1)]);}
       else {const dirs=['Észak','Kelet','Dél','Nyugat'],start=i%4,answer=dirs[(start+1)%4];extras.push([`Zár ${i+7}: ${dirs[start]} felől nézve fordulj jobbra 90°. Merre nézel?`,answer,dirs[start],dirs[(start+2)%4],dirs[(start+3)%4]]);}
     }else if(game==='casebook'){
       const suspects=['Éva','Pál','Nóra','Imre','Dóri','Áron','Zsófi','Gergő'],traits=['csíkos kabát','piros sál','ezüst gyűrű','sáros cipő','kék kesztyű','esernyő','színházi jegy','festékes ujj'];
       const answer=suspects[i%suspects.length],trait=traits[i%traits.length];
       const candidates=suspects.filter(n=>n!==answer),start=(i*3)%candidates.length,distractors=Array.from({length:3},(_,j)=>candidates[(start+j)%candidates.length]);
       extras.push([`Ügy ${i+7}: a kamera egy ${trait} viselőjét mutatta a folyosón. Kit kerestek?`,answer,...distractors]);
     }else{
       const beats=['egy rejtett térképet','egy különös üzenetet','egy új útitársat','egy titkos ajtót','egy elveszett emléket','egy beszélő tárgyat','egy váratlan vendéget','egy nehéz döntést'];
       const choices=['egy bátor döntéssel','egy furfangos tervvel','segítséget kérve','egy közös dallal'];
       extras.push([`A mese ${i+9}. fordulata: hogyan reagáltok, amikor felbukkan ${beats[i%beats.length]}?`,...choices.map((v,j)=>j===i%choices.length?v+' · '+(i+1):v)]);
     }
   }
   list=[...list,...extras];
 }
 if(!list)throw Error('Ismeretlen játékmód.');
 return list.map(([q,...a])=>card(q,a));
}
