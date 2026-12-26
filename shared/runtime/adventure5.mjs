// A feladatokban a helyes válasz az első. A kliens minden kártyát külön kever.
export const rooms=`🌊|A köd tornya|A zátonyhoz hajó közelít. Indítsátok újra a jelzőfényt!|FÉNY|Felfelé nő, mégis lefelé folyik, ha gyertya tartja.|viasz|homok|olaj|víz
🚂|Éjféli expressz|A szerelvény a lezárt alagút felé tart. Keressétek meg a váltó kulcsát!|VÁLTÓ|Két fémszál, párban futnak, de sosem érnek össze.|sínpár|alagút|híd|peron
🔭|Az üres csillagda|A kupola beragadt. Hajnal előtt kell lefotózni az üstököst.|ÉGBOLT|Melyik műszer gyűjti össze a távoli csillagok fényét?|távcső|iránytű|óra|rádió
🌿|Az üvegház|A fűtés leállt. Mentsétek meg az utolsó virágzó orchideát!|SZIROM|Melyik növényi rész veszi fel közvetlenül a talajvizet?|gyökér|virág|termés|tüske
🏺|A homokkamra|Homok pereg a mennyezetből. Zárjátok el a felső nyílást!|HOMOK|Üveghasú őr, szemekkel számolja az időt.|homokóra|korsó|ablak|lámpás
🎭|A néma színpad|Eltűnt a kijárat a díszlet mögött. A súgó hagyott egy üzenetet.|ÁLARC|Játék közben a nézők nem látnak, de segítek, ha elakad a szöveg.|súgó|néző|főhős|statiszta
⚓|A roncs gyomra|Megnyílt a lék. Oldjátok ki a mentőcsónakot!|HORGONY|A víz alá dobnak, hogy a felszínen maradó ne sodródjon el.|horgony|vitorla|mentőöv|zászló
📚|Tiltott olvasóterem|A könyvtár bezárult. Egy könyv gerince a titkos kapcsoló.|KÖTET|A helyed őrzöm akkor is, ha senki sem olvas.|könyvjelző|lámpa|szótár|pecsét
🧊|Jégállomás|A viharban elnémult a rádió. Adjatok le segélykérést!|FAGY|Melyik olvad el szobahőmérsékleten?|jég|üveg|acél|kő
⏳|Óraműves műhely|A főtér órája visszafelé jár. Fordítsátok meg a hajtást!|RUGÓ|Foga van, nem harap, a szomszédját forgatja.|fogaskerék|fésű|fűrész|villa
🚀|Holdkomp|A dokkolózár nem enged. Állítsátok helyre a navigációt!|ORBIT|Napfényből áramot állítok elő.|napelem|antenna|rakéta|oxigénpalack
🎪|Eltűnt porond|A sátor minden ajtaja tükörnek látszik. Találjátok meg a valódit!|POROND|Nincs súlya, mégis minden mozdulatodat utánozza a falon a fényben.|árnyék|kötél|zsonglőr|súlyzó
🏰|A vár alatti járat|Hajnalban lezárják a kaput. Húzzátok fel a rácsot!|PAJZS|Nyelem a csapást, karon hordanak, de nem óra vagyok.|pajzs|sisak|kürt|nyereg
🎹|A lezárt stúdió|Szalagra került a titkos jel. Fejtsétek meg az utolsó ütemet!|AKKORD|Fekete és fehér soraim vannak, kalapácsaim húrokat ütnek.|zongora|furulya|dob|gitár
🌋|Lávabarlang|Melegszik a kő. Indítsátok el a felszínre vezető liftet!|BAZALT|A mélyben magma, a felszínen mi a neve?|láva|hamu|gőz|gránit`.split('\n').map(s=>s.split('|'));
const digits=(n,d=1)=>[n,n+d,n-d,n+2*d].map(String);
const compass=['észak','kelet','dél','nyugat'];
export function chamber(i){
 const [icon,name,intro,word,riddle,...answers]=rooms[i],n=i+3,m=n%5+2,r=n%4;
 const reverse=[...word].reverse().join(''),k=n%word.length;
 const dirs=[1,2,3,0].map(x=>compass[(x+r)%4]);
 const a=(i*3+1)%10,b=(a+3)%10,c=(b+4)%10;
 return [
 [intro+' '+riddle,...answers],
 [`A falon tükörírással ez áll: ${reverse}. Mi az eredeti jelszó?`,word,reverse,word.slice(1)+word[0],word[0]+reverse.slice(0,-1)],
 [`A jelző ${m} másodpercenként villan. Az első villanás most van. Hány másodperc múlva jön a ${n}. villanás?`,...digits((n-1)*m,m)],
 [`A padlón a nyíl ${compass[r]} felé mutat. Kövesd, majd fordulj jobbra! Merre indulsz?`,...dirs],
 [`A táblán három számjegy áll: ${a} ${b} ${c}. Előre kerül a középső, utána az utolsó, végül az első. Mi a kód?`,''+b+c+a,''+a+c+b,''+c+a+b,''+c+b+a],
 [`A következő rekesz száma a ${word} felirat ${k+1}. karakterének helye az ABCDEFGHIJKLMNOPQRSTUVWXYZ sorban. Az ékezetet hagyd el, A = 1.`,...digits(word.normalize('NFD').replace(/\p{M}/gu,'')[k].charCodeAt(0)-64)],
 [`A mérlegen ${m} egyforma kulcs és egy ${n} grammos súly egyensúlyoz ${m*n+n} grammot. Hány gramm egy kulcs?`,...digits(n)],
 [`A zár felváltva ad hozzá ${m} és 1 egységet. Folytasd: ${n}, ${n+m}, ${n+m+1}, ${n+2*m+1}, …`,...digits(n+2*m+2)],
 [`A kijárat ${n} méterrel feljebb van. Egy emelés ${m} métert visz, az utolsó rövidebb is lehet. Legalább hány emelés kell?`,...digits(Math.ceil(n/m))],
 [`Az utolsó panelen minden aktív lámpa duplán számít. ${n} lámpából ${m-1} sötét, azok nullát érnek. Mennyi a kijárati kód?`,...digits((n-m+1)*2)]
 ].map(([q,...options],j)=>({q:`${icon} ${name} · ${j+1}/10 — ${q}`,options,scene:name,step:j}));
}
export const files=`🎻|Hamis ráadás|próbaterem|hegedű|gyantapor|A tokban műanyag másolat lapul. A tettes a fellépés előtt akarta eladni az eredetit.|hangszerész
🚆|Az utolsó járat|pályaudvar|menetlevél|lyukasztott papír|A hiányzó irat egy szabálytalan különjáratot bizonyít.|kalauz
🎂|Kihűlt nyom|cukrászda|receptfüzet|mandulaliszt|A rivális pékség rendelési lapja kilóg a füzetből.|cukrász
🖼️|A hiányzó vászon|galéria|tájkép|okkersárga festék|A vászon hátán egy korábbi kép hitelesítése olvasható.|restaurátor
🌹|Téli rózsa|kertészet|maggyűjtemény|virágföld|A bemutatóra szánt ritkaságokat átcsomagolták.|kertész
📸|Az utolsó kocka|fotólabor|negatív|előhívófolt|Az utolsó képen a hamis aláírás készítője látszik.|fényképész
🧭|Észak nélkül|kikötő|iránytű|kátrány|Valaki késleltetni akarta a verseny indulását.|hajós
🎩|A kettős fenék|varieté|cilinder|aranyflitter|A bélés egy új trükk leírását rejti.|bűvész
🐾|Néma mancsok|állatmenhely|beléptetőkártya|macskaszőr|A kártyával egy elveszett kutya adatlapját módosították.|gondozó
🛎️|Lakosztály kilátás nélkül|szálloda|vendégkönyv|vörös szőnyegszál|A kivágott lap egy álnéven érkezett vendéget leplez le.|portás
🏁|A csendes motor|garázs|indítókulcs|motorolaj|A győztes autót akarták kivonni a döntőből.|szerelő
🎙️|Élő adás|rádióstúdió|hangszalag|mágnesszalagdarab|A felvétel bizonyítja, hogy a telefonos játékot előre rögzítették.|hangmérnök
🕰️|Öt perc késés|toronyóra|ingasúly|rézreszelék|A megállított óra hamis alibit adott volna.|órás
🧵|Vörös fonal|jelmeztár|jelmezterv|selyemszál|A tervet saját néven akarták bemutatni a pályázaton.|szabó
📜|Törölt sorok|levéltár|alapítólevél|pecsétviasz|A levél második oldala egy elhallgatott örököst nevez meg.|levéltáros
💎|Fénytörés|ékszerüzlet|gyémánt|csiszolópor|A valódi követ üveggel helyettesítették.|ötvös
🛰️|Elveszett jel|irányítóterem|memóriakártya|ezüstfólia|A kártya egy eltitkolt mérési hibát rögzített.|technikus
🏆|Ezüstérem|sportcsarnok|serleg|fényezőpaszta|A talpazatban lapult az eredeti pontozólap.|edző
🎞️|Vágatlanul|mozi|filmtekercs|filmszalag|A hiányzó jelenet mutatja meg az eredeti befejezést.|gépész
📦|Címzett ismeretlen|postahivatal|csomag|ragasztószalag|A feladó címkéje alatt egy másik címzett neve rejtőzött.|kézbesítő`.split('\n').map(x=>x.split('|'));
export function investigation(i,shuffle){
 const [icon,name,site,object,trace,ending,job]=files[i];
 const names=shuffle(['Anna','Bálint','Csilla','Dénes','Emese','Fülöp','Gréta','Huba']).slice(0,4);
 const [culprit,witness,guard,visitor]=names;
 const colors=shuffle(['zöld','piros','sárga','kék']),places=shuffle(['raktár','lépcsőház','előcsarnok','öltöző']);
 const h=13+i%8,t=12+i,d=3+i%6;
 const options=(correct,list)=>[correct,...list.filter(v=>v!==correct).slice(0,3)];
 const badge=shuffle([1,2,3,4]);const ledger=shuffle(names.map((v,j)=>v+' – '+colors[j]+' – '+badge[j])).join(' / ');
 return [
 [`Helyszín: ${site}. Eltűnt tárgy: ${object}. A pulton ${trace} maradt. Milyen nyomot kell lefotózni?`,...options(trace,[1,5,9].map(n=>files[(i+n)%20][4]))],
 [`A ${job} ${h}:${t}-kor még látta a tárgyat. A riasztás ${d} perccel később indult. Hány perckor az órán belül?`,...digits(t+d)],
 [`A riasztó ${d+1} percet siet. A kijelző ${h}:${t+d+1}-et mutat. Mennyi a valódi percérték?`,...digits(t)],
 [`Csak a következő festék volt friss a kijáratnál – ${colors[0]}. A tettes rálépett. Milyen színt keress a cipőjén?`,...colors],
 [`A cipőfotón a ${colors[0]} folt mellett egy szám helye látható. A másik három cipő száma: ${badge.slice(1).join(', ')}. Melyik hiányzik az 1–4 sorból?`,...badge.map(String)],
 [`${witness} és ${visitor} együtt voltak. ${guard} a kamerán látható. A névsor: ${shuffle(names).join(', ')}. Kinek nincs igazolt alibije?`,...names],
 [`A tettes a ${places[1]} után a ${places[2]} felé indult. Közben egyszer megállt. Sem a ${places[3]}, sem az út végpontjai nem lehettek a rejtekhely. Hol állt meg?`,...places],
 [`A ${places[0]} egyik rekeszén két számjegy van. Első a cipő száma (${badge[0]}), a második ennek duplája. Mi a kód?`,...digits(badge[0]*12)],
 [`A rekeszben az eltűnt tárgy van. Az ügy helyszíne: ${site}. Mi került elő?`,...options(object,[3,7,11].map(n=>files[(i+n)%20][3]))],
 [`A tettes cipőjén a szám ${badge[0]}. Az ajtónál talált ${trace} is rajta van. A lefoglalt lista: ${ledger}. Kit neveztek meg?`,culprit,witness,guard,visitor]
 ].map(([q,...options],step)=>({q:`${icon} ${name} · ${step+1}/10 — ${q}`,options,scene:name,step,ending:step===9?ending:''}));
}
const places='Az erdő szélén|A sziget partján|A kastély udvarán|A hegyi ösvényen|A vásártéren|A kikötőben|A szélmalomnál|A forrás mellett|A felhők között|Az üvegkertben'.split('|');
const beats=`egy síró felhőt találnak. Hogyan vigasztalják meg?|dalt énekeltek a felhőnek|megölelték a felhőt|viccet meséltek a felhőnek|tükröt adtak a felhőnek
egy térkép darabjait hordja a szél. Mit tesznek?|összerakták a térképet|a szél nyomába eredtek|új térképet rajzoltak|megkérdezték az égtájakat
egy kőszobor kér segítséget. Mire van szüksége?|kalapot adtak a szobornak|megtisztították a szobrot|szobrászt kerestek|árnyékot építettek a szobornak
eltűnnek a színek. Melyiket hozzák vissza először?|az ég kékjét mentették meg|a pipacs pirosát választották|zöldre festették a füvet|arany lett a napfény
egy csengő szól a távolban. Ki hívja őket?|egy postástól levelet kaptak|egy árussal alkudoztak|találkoztak a harangozóval|egy tündérhez siettek
különös lábnyomok vezetnek egy ládához. Mi van benne?|egy csizmát húztak elő|egy tojást találtak|kiszabadítottak egy manót|egy régi naplót olvastak
egy óriás elaludt az úton. Hogyan jutnak tovább?|átmásztak az óriáson|megkerülték az óriást|csiklandozni kezdték az óriást|aludtak egyet az óriás mellett
egy manó csereberélne. Miben egyeznek meg?|mesét adtak egy dióért|dalt cseréltek kenyérre|elcserélték az árnyékukat|nem kötöttek üzletet
mindenki csak kérdésekben beszél. Hogyan válaszolnak?|rajzokkal válaszoltak|kérdéssel feleltek|táncolva válaszoltak|csendben bólogattak
egy apró ajtó nyílik. Hová vezet?|egy madárfészekbe léptek|egy műhelyben kötöttek ki|egy könyvbe csöppentek|egy toronyban találták magukat
a hold kölcsönkéri a fényüket. Mit adnak neki?|lámpást adtak a Holdnak|tükröt küldtek az égre|csillagokat gyűjtöttek|fényt festettek az égre
egy órás megállítja az időt. Mit csinálnak?|végre kialudták magukat|felhúzták az órákat|megtréfálták az órást|megtanultak zsonglőrködni
egy madár levelet ejt le. Ki kapja meg?|a királynak vitték a levelet|a nagymamának postázták|visszaadták a madárnak|átadták az erdő őrének
egy eltévedt hajó lebeg. Hogyan segítenek?|szelet fújtak a vitorlákba|utat mutattak a kapitánynak|horgonyt dobtak a hajóról|kötelet vittek a hajósoknak
a sötétből zene szól. Hogyan csatlakoznak?|doboltak a térdükön|együtt fütyültek|elővették a hegedűket|kart karba öltve táncoltak
egy aranymag kikel. Mi nő belőle?|gyümölcsöt szedtek az új fáról|megcsodálták az óriásvirágot|felmásztak a babra|sövényt nyírtak
egy őr jelszót kér. Mivel próbálkoznak?|a saját nevüket mondták|egy verset szavaltak|füttyjelet adtak|kimondták a tiltott szót`.split('\n').map(s=>s.split('|'));
export const episodes=places.flatMap(place=>beats.map(([q,...a])=>[place+' '+q,...a.map(v=>place.toLocaleLowerCase('hu')+' '+v)]));
