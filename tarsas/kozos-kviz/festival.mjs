// Shared, self-contained game decks. Only a public prompt is sent to online players.
export const festival={
 melody:['Zenefelismerő','♫','Ismerd fel a dallamot a lejátszott hangokból.'],
 rebus:['Emoji rejtély','☀','Fejtsd meg a szólásokat és a híres filmcímeket emojikból.'],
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
const eras=['A gízai nagy piramis építése','Az első feljegyzett ókori olimpia','A Colosseum megnyitása','A magyar honfoglalás','Az Aranybulla kiadása','A mohácsi csata','A Lánchíd átadása','Budapest egyesítése','Az első újkori olimpia','Az első motoros Wright-repülés','Az első ember az űrben','Az első holdra lépés','A berlini fal leomlása','Magyarország EU-csatlakozása'];
const cities=[
 ['A Tejo torkolatánál sárga villamos vár.','Lisszabon'],['Az Akropolisz tövében jársz.','Athén'],
 ['A Szajna partján állsz az Eiffel-toronynál.','Párizs'],['A Károly hídon kelsz át a Moldván.','Prága'],
 ['A Váci utcából a Duna-partra sétálsz.','Budapest'],['A Tiberis partján az Angyalvárhoz érsz.','Róma'],
 ['A Temzén átkelve a London Eye óriáskerekét látod.','London'],['A Ringstraße mentén az Operához érsz.','Bécs'],
 ['A Boszporuszon áthajózol Ázsiába.','Isztambul'],['A Spree partján a Reichstagot látod.','Berlin'],
 ['A Lánchíd városából a Duna mentén északra, a szlovák fővárosba érsz.','Pozsony'],['A kikötőben a kis hableány szobra vár.','Koppenhága']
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
 return [a[0],a[1]&&'útnak indult '+a[1]+'.',a[2]&&'Talált '+a[2]+'.',a[3]&&'Vele tartott '+a[3]+'.',a[4]&&'Útjukat állta '+a[4]+'.',a[5]&&'Átjutottak '+a[5]+'.',a[6]&&'Jutalmuk '+a[6]+' lett.',a[7]&&'Végül '+a[7]+'.'].filter(Boolean).join(' ');
}
export function festivalDeck(game,random=Math.random){
 const mix=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 const pick=(list,n=4)=>mix(list).slice(0,n);
 const options=(correct,list)=>[correct,...pick(list.filter(v=>v!==correct),3)];
 const card=(q,choices,cue={})=>{
   const a=mix(choices);
   return {q,a,category:festival[game][0],correct:a.indexOf(choices[0]),...cue};
 };
 if(game==='derby')return ['era','rebus','atlas','recall','rebus','era','atlas','recall'].map((g,i)=>festivalDeck(g,random)[i]);
 if(game==='melody')return mix(songs).map(([title,notes])=>card('Melyik dallamot hallod?',options(title,songs.map(s=>s[0])),{notes}));
 if(game==='rebus'||game==='atlas'){
   const pool=game==='rebus'?[...emoji,...films]:cities;
   return pick(pool,8).map(([q,a])=>card(q,options(a,pool.map(v=>v[1]))));
 }
 if(game==='era')return Array.from({length:8},(_,i)=>{
   const items=pick(eras).sort((a,b)=>eras.indexOf(a)-eras.indexOf(b));
   return card(i%2?'Melyik történt legkésőbb?':'Melyik történt legkorábban?',i%2?items.reverse():items);
 });
 if(game==='recall')return Array.from({length:8},(_,i)=>{
   const sequence=pick(['◆','●','▲','★','☀','☂','♫','♥','☾'],4+Math.floor(i/2));
   const pos=Math.floor(random()*sequence.length);
   return card('Mi volt a(z) '+(pos+1)+'. jel?',options(sequence[pos],sequence),{sequence});
 });
 if(game==='echo')return pick(sounds,8).map(word=>card('Melyik hangot utánozza az előadó?',options(word,sounds)));
 const list={vault:locks,casebook:mystery,tale}[game];
 if(!list)throw Error('Ismeretlen játékmód.');
 return list.map(([q,...a])=>card(q,a));
}
