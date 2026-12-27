# Társasest · Nexus 10.1 · Party Edition

A Társasest és Páros est közös magyar nyelvű játékklubja. A katalógusból helyi játékok, többtelefonos szobák és a korábbi játékoldalak érhetők el.

[Nexus 4.0 – új játékok, pontozás és telepítés](docs/nexus4.md) · [Játékklub](https://jtdevzero.github.io/tarsasest/)

Az alábbiak a korábbi kiadások fejlesztési jegyzetei.

## Mi működik ebben a fázisban?

- Új közös kezdőlap és katalógus: 30 társas játék, 14 páros játék és külön Kvízaréna.
- Ékezetfüggetlen keresés, létszám/idő/nehézség/korhatár/kapcsolat szűrők, üres állapot, világos és sötét nézet, külön keretes névsor.
- A megőrzött játékok pontos saját útvonala nyílik meg, teljes dokumentumváltással. A két globális játékállapot nem töltődik egymásra.
- A megőrzött 5000 rekordos alapkészlet mellett a többtelefonos kvíz a bővített, 8915 kérdésből álló bankot használja. Az éles ellenőrző szkript ugyanebből a készletből dolgozik.
- Ellenőrzött adatátvételi csomag nevekhez, témához, helyi kvíz v1/v2/v3 mentésekhez; külön hozzájárulással két páros opt-in tárhoz. Az eredeti kulcsok megmaradnak, az ismételt import nem dupláz.
- Külön HP-backend forrás és helyi SQLite-os teszt, a korábban kimaradt böngészős integráció bevonásához.

- Natív helyi kvíz: 15/30 másodperc, legfeljebb 1000 időarányos pont, képfelismerés, külön 18+ szavazás, mentés és konkrét importált v1/v2/v3 parti folytatása. Régi parti régi pontszabállyal folytatódik.
- Két páros alapjáték 48–48 forráshű lappal: fokozatos beszélgetés és két teljes titkos válaszblokk. Privát válasz/eredmény csak RAM, háttérbe lépéskor letakarva.
- Verziózott, scope-hoz kötött natív offline-csomag. Az aktív lapot frissítés nem tölti újra. A teljes letöltésről külön állapotjelzés tájékoztat.

**Kiadás.** A GitHub Release a verziózott forrást jelöli. A GitHub Pages a statikus klienst publikálja. A kvíz Worker és az Activity Live telepítése külön történik. A forráskiadásból az éles szolgáltatások állapota nem állapítható meg.

A két páros alapjáték natív; a további csomagok és játékok teljes dokumentumadapterben, eredeti logikájukkal maradnak. Közös klub-visszalépés, valódi világos/sötét téma és 34 belépő 544 elrendezési esete ellenőrzött. A Mini Arcade négy minijátékot, köztük háromdobásos kosárkihívást tartalmaz. A kérdésbank 173 hiányzó nehézsége besorolt; a nyers bank változatlan. Fizikai készülékes QA és teljes külső tényellenőrzés még nincs.

## Futtatás

Node.js 24 és Python 3 szükséges. A két meglévő devfüggőség Playwright 1.63.0 és axe-core 4.10.2; új runtime-csomag nincs.

```sh
npm ci
npx playwright install chromium
npm run build
npm start
```

Az előnézet a buildet szolgálja ki a 3000-es porton. `npm run build -- --...` helyett a Python-build kapcsolói közvetlenül használhatók:

```sh
python3 scripts/build.py --base /tarsasest/
python3 scripts/build.py --base /onismeret/ --out /tmp/tarsasest-base-proof
```

A frontend relatív modulútvonalai mindkét projekt-prefixen és a `/` gyökéren is működnek. A régi `/tarsas/`, `/paros/` és játékalútvonalak megmaradnak az új repo gyökeréhez képest. A build csak a konkrét régi GitHub Pages visszahivatkozást teszi prefixfüggetlen, relatív hivatkozássá; a meglévő API-origin változatlan.

## Közös kvíz helyi kipróbálása

Az `npm run preview:club` a 3101-es porton indítja a klubot és a saját, memóriában tárolt kvízszobáit. A kiírt /club/ címet nyisd meg külön böngészőprofilokban. Ez az előnézet ugyanazon a gépen működik; a szobák a folyamat leállásakor megszűnnek.

Az új szobáknál a házigazda választhat kávéházi pontozást és háromfordulós estet. A váróban a Játékvezetés alatt jelölhet ki helyettest vagy adhatja át a vezetést. Parti közben ezek a lehetőségek a partimenüben találhatók. A kijelölt helyettes maga kezdeményezi az átvételt. Az eredményoldalról indított következő parti megőrzi a kódot, a játékosokat és a figurákat; ekkor csatlakoznak a várólistások is. A korábbi szerverrel az eredeti játékmódok érhetők el.

## Ellenőrzés

```sh
python3 scripts/verify-import.py
npm test
npm run test:legacy
npm run test:hp:server
npm run test:hp
npm run test:paros
npm run test:browser
npm run test:native
npm run test:online
npm run test:catalog
npm run audit:questions
npm run test:performance
TARSAS_TEST_ORIGIN=http://127.0.0.1:3000 node tarsas/tests/visual-feedback-flow.cjs
```

A [QA és státusz](docs/phase-4/QA.md), [architektúra](docs/phase-4/ARCHITEKTURA.md) és [átemelési nyilvántartás](migration/source-manifest.json) rögzíti a tényleges bizonyítékokat. A `shared/core/contracts.d.ts` szerződésdeklaráció, **nem** lefuttatott TypeScript-típusellenőrzés: nincs tsc/Vite vagy új keretrendszer-függőség.

## Adatok és kiadás

Az eredeti onismeret-oldalak külön maradnak. A kvíz szolgáltatás frissítésekor tartsd meg a meglévő DB-kötést és a migrációs naplót. A telepítés után a `node scripts/check-live-quiz.mjs` olvasási próba ellenőrzi a szolgáltatást. A Party Hubhoz a katalógus `hub`, az új játékokhoz az `ultimate` jelzője is szükséges.

## Activity Live – első játszható változat

Node 24 vagy újabb verzióval futtasd az `npm run preview:club` parancsot. Nyisd meg a kiírt klubcímet, majd válaszd az **Activity Live megnyitása** hivatkozást. Egy böngészőablakban válaszd a **Szobát nyitok a TV-n** lehetőséget. Négy telefonon vagy négy külön böngészőmunkamenetben nyisd meg az Activity Live-ot és csatlakozz a hatkarakteres kóddal. A telefonokon a név és a szobakód elegendő. Szobánként 4–12 játékos indulhat, páros létszámmal.

Saját, megbízható helyi hálózaton a `CLUB_PREVIEW_HOST=0.0.0.0 npm run preview:club` parancs után minden eszközön a szervergép helyi IP-címét használd, pl. `http://192.168.1.10:3101/club/`. A naplóban megjelenő loopback cím a szervergépen használható. Azonos hálózat és elérhető TCP-port szükséges.

A szerver felváltva osztja két csapatba a belépőket. Az első körsorozatban mindenki egyszer mutogat, a másodikban mindenki egyszer körülír. Az előadó indítja a 45 másodperces órát, találatot vagy passzt rögzíthet, és korábban is lezárhatja a körét. A TV a következő előadóra léptet és a meccs végén visszavágót indíthat. A meccsen belül egy helyes megfejtés egy pont. A játékos ugyanazon böngészőprofilban frissítéskor és a klub újranyitásakor visszakapja a szerepét.

A feladványtár a szerver forrásában van, a statikus webbuild kizárólag a felületet tartalmazza. A teljes játékhoz a Node szobaszervernek is futnia kell. A helyi Node-előnézet az Activity-szobákat a webes builden kívül, a `.data/activity.sqlite` fájlban tárolja. Ugyanazon fájllal és böngészőprofillal a játék szerverújraindítás után folytatódik. A kör órája közben tovább jár. A szoba létrehozás után 24 óráig használható. A szerver induláskor, kéréskor és percenként törli a lejárt szobákat. A fájl játékosneveket, feladványokat és belépési kulcsok lenyomatait tartalmazza. Tartsd privát, tartós köteten, egyetlen szerverfolyamattal. A helyi kvíz adatbázisa továbbra is ideiglenes. Indított előnézet mellett a `npm run test:activity-live` futtatja a TV és négy telefon teljes böngészős próbáját.

### Activity Live pályás játék

A klub kezdőlapján válaszd az **Activity Live megnyitása** gombot. A tévén válassz 2–4 csapatot és 30, 45 vagy 60 másodpercet, majd nyiss pályás szobát. A telefonok a hatkarakteres kóddal lépnek be. A váróban szabad a csapatválasztás, induláshoz mindegyik csapatba legalább két játékos kell. A szoba legfeljebb 12 játékost fogad.

Az előadó telefonon dob, majd felfedi a kártyát és elindítja az órát. A „Jel” mezőn mutogatni kell, a „Szó” mezőn körülírni. A nyílt mezőkön mindenki tippelhet, a tévén a házigazda ítéli meg a találatot. A megfejtő csapat a saját bábujával lép a dobás értékével. A cél a 18. mező. Ha nyolcszor sorra került minden csapat, a helyezés dönt, azonos első helyen döntetlen van. A korábbi gyors mód külön indítható.

Helyi Wi-Fi-próbához futtasd: `CLUB_PREVIEW_HOST=0.0.0.0 npm run preview:club`. A tévén és minden telefonon ugyanazt a `http://<számítógép-IP>:3101/club/` címet nyisd meg. Az elkülönített böngészős meccseket futó szerver mellett az `npm run test:activity-board` indítja.

## 1.3–1.5 · Esttervező, Party Hub és bajnokság

A kezdőlap **Esttervező** gombja a `#planner` útvonalat nyitja. A program 2–24 főre, 5–120 perces keretre tervez. A hangulat, a társaság, az aktivitás, a játékstílus és a kedvencek befolyásolják a sorrendet. A játékidők becslések. Az egytelefonos tervből a játékok egyenként indíthatók. A 18+ ajánlás külön bekapcsolható, családi beállításnál mindig ki van kapcsolva. A terv, preferenciák, kedvencek és indításszámok ezen a böngészőn maradnak. Az indításszám nem befejezett meccsek száma. A tervező nem ment játékosneveket vagy páros válaszokat.

Több telefon vagy TV választásakor a szerkesztett program egyetlen szobában indul. A TV házigazda, külön telefonos módban a házigazda is versenyez. Az új játékosok a váróban csatlakozhatnak. A pontozott módok a tudás- és képes kvíz, a Ki a legvalószínűbb?, a Hazugságvadász, a Licit-kvíz, a Rajzolj és találd ki és a Villámkör. A szavazás javaslat, a következő játékot a házigazda választja. A szobakód, a játékosok és a megszerzett bajnoki pontok maradnak. Az Activity Live külön Node-szerverrel működik. A páros játékok és a 18+ szavazások külön maradnak.

A házigazda az első rajt előtt 2–4 csapatot állíthat be. A létszámkülönbség legfeljebb egy fő. A játékok között a tagok újrakeverhetők, a csapatok eddigi eredménye megmarad. Helyezésenként 10, 7, 5, 3, majd 1 bajnoki pont jár. Azonos eredménynél azonos pont jár, a csapatokat tagjaik játékpontjainak átlaga rangsorolja. A díjátadó egy befejezett játék után kézzel, a tizenkettedik után automatikusan jelenik meg. A részletes pontok a szobában a pontozási naplóban olvashatók. A szoba meglévő lejárata továbbra is érvényes.

A Party Hubhoz a kliens és a kvíz Worker azonos verziója kell. A meglévő adatbázissémát használja. Ha a szerver nem jelzi a támogatást, a kliens letiltja az új bajnokság létrehozását. A helyi ellenőrzéshez futtasd az `npm run preview:club` parancsot, majd külön terminálban a `node tests/framework/hub-browser.cjs` próbát. A CI ezt önálló lépésként a klub előnézetében is végrehajtja.

## 1.6–2.0 · Ultimate

A `#ultimate` oldalon tíz új játék érhető el egy készüléken, valamint a Party Hubban telefonokkal vagy TV-vel. A zenefelismerő dallamait a böngésző gombnyomásra szintetizálja. Az emojirejtvény, az időrend, a földrajz, a szabadulószoba és a nyomozás négy válaszlehetőséget kínál. A Hangutánzóban csak az előadó nézze meg a titkot. A közös történet elágazásait a játékosok választják. A memóriajátékban négy másodpercig látható a sorozat. A csapatpárbajhoz legalább két játékos kell.

## Hosszabb játékmenetek és Emoji-rejtély

Az Ultimate mind a tíz játéka 10, 20 vagy 30 feladvánnyal indítható egy készüléken és Party Hubban is. A paklik a kiválasztott hosszra ismétlés nélkül adnak egyedi kártyákat. Az Emoji-rejtély 14 magyar szólást és 300 különböző filmcímet tartalmaz; helyben választható a négy opciós vagy a hat hibalehetőséges betűtippes mód, online a házigazda választhat feleletválasztást vagy begépelős megfejtést. A filmes válogatás a Rotten Tomatoes 300 Best Movies listájának 2025. decemberi kiadásából merít, a korábbi magyar filmfeladványok megőrzésével.

A kliens és a Worker együtt frissítendő, mert az online Party Hub a beállított körszámot a szerveroldali pakligenerátornak adja át.

A megjelenésben három színvilág választható. Az animációk figyelembe veszik a rendszer csökkentett mozgás beállítását. Az első online betöltés és a gyorsítótár feltöltése után az új játékok helyi módja offline is működik. A telepítés lehetősége böngészőfüggő. A közös szobákhoz hálózat és a frissített kvíz Worker szükséges. A régi játékoldalak teljes offline működését nem garantáljuk.

Az `npm test` egy szobában végigjátssza mind a tíz módot. A buildet a 3000-es porton kiszolgálva az `npm run test:ultimate` offline Chromium-próbát végez. Az `npm run test:load` helyi SQLite-adatbázissal, API-korlátozás nélkül ellenőrzi 24 játékos és egy kijelző párhuzamos forgalmát. A mért késleltetés csak a tesztkörnyezetre vonatkozik. A 2.0 a fejlesztési ütemterv jelölése, a kiadási címkék ettől függetlenek.

## Nexus Edition · kezdőlap és katalógus

A Játsszunk! gomb a főmenühöz görget és átadja a billentyűzetfókuszt. A kódos csatlakozás és az Esttervező közvetlenül elérhető. A Játékok oldalon a Nyomozós est helyben vagy telefonos szobában indítható. Első látogatáskor sötét a felület, a mentett témabeállítás elsőbbséget élvez. A négy új illusztráció egy közös WebP-fájlban töltődik be. A böngészős teszt a kezdőlapról a kiemelt játékig vezető útvonalat is ellenőrzi.

## 3.0 · Nexus Edition

A 30 társas és 14 páros játék, valamint a nyolc online mód azonosító alapján kap borítót. A névtől és sorrendtől független kiosztás a `shared/runtime/covers.mjs` fájlban található. Az öt borítólap és a 24 figurát tartalmazó kép összesen 1 MiB alatt marad. Az offline telepítő a közös grafikákat menti, a korábbi borítókat a régi játékoldalak igény szerint töltik be.

A közös kijelzőn legalább 1000 képpont szélességtől egymás mellett látható a meghívó és a játékoslista. Az időzített kvíz utolsó öt másodpercét külön szín jelzi. A hangjelzések a Beállításokban kapcsolhatók be. A páros játékok személyes válaszai továbbra is csak memóriában maradnak. A saját oldalon futó régi játékok szabályai és egyedi felületei megmaradtak, a közös társas és páros dokumentum a Nexus színeit használja sötét módban.

A 3.0 a felület neve. A kiadás külön művelet. A böngészős ellenőrzés Chromiumot használ, fizikai telefonon és TV-n külön érdemes kipróbálni a QR-olvasást, hangot és a teljes képernyőt.

## Nexus 5.0 · Party Edition

A Játékmester (#party5) négy tematikus, szerkeszthető sorrendet kínál. A műsorvezető lépteti a sort, a játékok a saját indítóképernyőjükre nyílnak. A kupa (#league) azonos névsor esetén átveszi az egyéni eredményeket és a kétcsapatos Activity pontjait. Nyolc korábbi névsor és az utolsó ötven lezárt kupa sorrendje helyben marad, a törlés a profiloknál érhető el. A TV nézet ugyanazon böngészőprofil másik lapjának mentéseit is követi.

A két helyi Activity 1005 és 1500 lapot kínál, az utóbbiban 540 új, szabály szerint párosított szókapcsolattal. A saját lapok soronként írhatók be vagy illeszthetők be, és csak kérésre exportálódnak. A saját szöveg kimarad az ismétlődést szűrő előzményekből.

Az Ultimate helyi játékaiban 15 tízzáras szoba, 20 új nyomozás és a klasszikus ügy, 200 történetkártya, 300 hang, 100 dallam és 2500 emoji van. Az új képes jelenetek 45 szereplőt és 30 cselekvést párosítanak. A szobák közös logikai feladattípusokat, a nyomozások kevert tanúlistát és helyszíni nyomokat használnak. A dallamokat meghallgatással lehet összevetni. A 92 új, saját dallam a meglévő Web Audio hangszeren szólal meg. A kért segítség az első felfedett betűnél, illetve a választós kizárásnál nullázza az adott kör pontértékét. Az automatikus segítség ingyenes.

A földrajzi pakli 40 városi nyomot és 460 hely–ország kérdést tartalmaz. Az idővonal 100 történelmi eseményét 100 amerikai mozibemutató és 300 díjazás egészíti ki. Forrásadatok a [Vega filmadatokból](https://github.com/vega/vega-datasets/blob/main/data/movies.json) és a [TidyTuesday Nobel-összesítéséből](https://github.com/rfordatascience/tidytuesday/tree/master/data/2019/2019-05-14). Az összehasonlítás alapja az év, egy kérdésben négy különböző év szerepel.

Az új modulok a shared/ könyvtárból automatikusan bekerülnek a verziózott offline csomagba. Az Éjfél után saját gyorsítótárral működik az első online betöltése után. A Pages kiadása nem telepít szobaszervert vagy Workert. A teljes ellenőrzés része az npm test és a tests/framework/club4-browser.cjs.

## 5.1–5.3 · Activity Ultimate

A [helyi Activity](https://jtdevzero.github.io/tarsasest/#activity) gyors és táblás módot kínál. A 24 lépéses pályán a két csapat felváltva dob. A jelölt mezőre csak találatkor lépnek. A célt elérve a megkezdett forduló végigmegy. Ha elfogytak a kártyák, a megtett távolság dönt. A célon túldobás 24-et ér. A fix feladattípus felülírja a mező típusát.

A rajztábla megnyitása eltávolítja a szót. A rajz, a saját pakli és a félbehagyott táblás kör nem kerül tartós tárba. A 324 kombinált haladó lap helyét egyenként írt feladványok vették át. Mindhárom módban 167 könnyű és 168 haladó lap van. A teljes, offline böngészős próba a club4-browser.cjs része. A külön Activity Live szerver változatlan.

## 5.8 · Nexus megjelenés

Az 5.4–5.7 funkciók elé hozott vizuális kiadás. A klub és a játékoldalak a közös palettát használják. A játékok kiemelőszíne az azonosítóból származik. A Beállítások → Stúdió → Grafika energiatakarékos módja kikapcsolja a klub animációit és egyszerűsíti az árnyékokat. Az önálló játékok saját játékmeneti animációit megtartjuk. Az Activity kockája a dobás eredményét jeleníti meg, a szám szövegként is látszik.

Ellenőrzés: node --test tests/framework/board53.test.mjs, majd a builddel futó club4-browser.cjs és ultimate-browser.cjs (mobil, offline, energiatakarékos mód).

### 5.8.1 · Mobil játéktár
A játéktár menüje 900 px-ig együtt gördül az oldallal. A kereső teljes sort kap, 520 px-ig a játékok egy oszlopban látszanak. A club4-browser.cjs hat szélességen ellenőrzi a térközöket és a navigációt.

### 5.8.2 · Rögzített alsó menü
A játéktár mobilon külön görgethető a hatgombos menü felett. A menü alatti távolság követi a készülék biztonsági margóját. A böngészőteszt az utolsó kártyáig görgetve is ellenőrzi a menüsáv helyét.

## 5.4 · Nyomozós est (az 5.8 után beépítve)

A #solo/casebook húsz beépített ügyéhez külön tárgyrajz és négy vallomás tartozik. A megoldott nyomokat az ügy bizonyítéktáblája gyűjti. A hatodik állomáson a kamera helyszínét és az alibiket kell összevetni. A következő ügy üres táblával indul. A klasszikus színházi ügy változatlan. A klub az előrehozott Nexus 5.8 felületet használja.

### 5.8.4 · Kezdőlap

Az Activity egy helyről indítható. A Gyors játék és a Táblás verseny mellett az Activity 18+ külön, saját korhatár-ellenőrzéssel nyílik. A Live hivatkozás GitHub Pagesen nem jelenik meg. A szervezési lehetőségek közös blokkba kerültek. Telefonon a kezdőlap a rögzített menü fölött görgethető.

Mobilos elrendezési ellenőrzés: a club4-browser.cjs 9 kluboldalt vizsgál 11 szélességen (320–900 px, fekvő nézettel). A menüsor helyét, a belső vízszintes túlcsordulást és a kezdőlap, illetve az Activity fő vezérlőinek átfedését méri. A színkontrasztot és a világos/sötét témát a browser.cjs külön vizsgálja.

### 5.9 · Vizuális ellenőrzés
A visual59.cjs az összes katalóguscímet, a klub fő oldalait és a tíz Ultimate indítóképernyőt öt képernyőméreten fényképezi. A test-artifacts/design mappában a routes.json adja a képek sorrendjét. A teszt ellenőrzi a vízszintes túlcsordulást és a menü helyét.

## 6.0 · Egytelefonos est

- A #escape útvonalon 15 szobában lehet tárgyakat keresni, párosítani és használni. Három segítség és két befejezés érhető el. A korábbi tízállomásos játék a #solo/vault címen marad.
- A #table nyolc új játékot kínál egy eszközön. A válaszok és a rajzok csak memóriában élnek, a játékból kilépve elvesznek.
- A Beállításokban kapcsolható a helyben szintetizált kíséret. Alapból néma, gombnyomásra indul a két új modulban. A háttérbe tett oldal leállítja a zenét. A hangerő az új kíséretet és a közös hangjelzéseket szabályozza.
- Az új modulok igény szerint töltődnek be. A six-browser.cjs offline végigjátszást végez, a six.test.mjs a szabályokat ellenőrzi. Az audit az új indítóoldalakat is tartalmazza.

## 7.0 · Első szakasz
Az Activity-játékok külön-külön 3000 kártyával, az Emoji rejtély 5000 képsorral, a hangfelismerő 300 saját mintával működik. A kiegészítések szerkesztett szókészletből kombinált jeleneteket is tartalmaznak. Az Activity egy telefonon 2–6 csapatot, négy nehézséget, gyerek- és családi módot, rablást és színes rajzot támogat.

## 7.0 · Kalandok és stratégia

A #seven központból elérhető nyolc stratégiai minijáték, a #space 40 léptethető CSS 3D szobája és a #cases 30 külön esete. A meglévő 20 ügy a #solo/casebook, a 15 eredeti szoba a #escape címen marad. Az ügyek és szobák közös szabályrendszerre épülnek. A privát Astra motor nem része a nyilvános kliensnek.

A #profile az aktív helyi profilhoz írja a kalandok XP-jét. Az avatarok, szezonpontok és rekordok az adott böngészőben maradnak. A meghívott játékosokat a Játékosok névsora vagy az aktív bajnokság adja. Az Alvilág és A Tanács titkos fordulói nem mentődnek. Más új kalandok az adott eszközön folytathatók. A 6.0-s, átadással játszott játékok érzékeny válaszai továbbra is csak memóriában élnek.

Ellenőrzés: node --test tests/framework/seven.test.mjs. A club4-browser.cjs az offline végigjátszást és a profil jóváírását a seven-browser.cjs segítségével ellenőrzi. Az új oldalak szerepelnek a visual59.cjs képernyőképes tesztjében.

## Nexus 8.0 – a meglévő kalandok második rétege

A #cases 30 külön jelentéssel és három ítélettel zárulhat. A #space 40 leletén öt szerszám és öt számítási szabály osztozik. A 7.0 mentett ügyek és szobák a régi megoldással fejezhetők be. A stratégiai asztalok új döntéseit a játékszabályok és a műveletgombok jelzik. A #profile naplója helyi, profilhoz kötött. Egy stratégiai pecsét végigjátszást jelez, vereséggel is jár. A titkos szerepek és szavazatok csak memóriában maradnak.

A normál Activity két felső nehézségi szintjén 36 feladványt cseréltünk ki. A pakli nagy része továbbra is kombinációkból épül fel.

Ellenőrzés: node --test tests/framework/{seven,eight,club4}.test.mjs és a club4-browser beépített offline útvonala. A megoldhatóságot ezek ellenőrzik, a nehézség és a játékidő értékeléséhez társas próba szükséges.

## Nexus 9.0 · A hetes móló

A #cases és #space elején külön gombbal indul a Mélységi csend és A köd tornya összefüggő rendezői változata. Az eredeti változatokkal közös a pecsét. A négy tanú, a két helyszín és az öt befejezés offline is elérhető. A #seven/2 első lépése előtt választható haladó piacon hat hír sorrendje változik, a kereslet befolyásolja a záróárat, és naponta változik a kezdő befektető.

Tesztek a nine.test.mjs és seven-browser.cjs fájlban. Az illusztráció saját generált WebP-atlasz, külső képforrás nélkül.

## Nexus 10.0 · Premium Edition

A Kalandok és stratégia asztalain külön névhez tartozik az új helyi mentés. A név nélküli korábbi állás átvételéhez egyszer kérünk megerősítést. Az eredeti kulcs megmarad. A mentett történetet sikeres pontjóváírás után töröljük. Az Alvilág és A Tanács titkos fordulói csak memóriában futnak. A pontokat a közösen kezelt asztal aktív profilja kapja. Passzív teljesítésért a Birodalmak és a Tőzsdecápák nem ad pontot. Az Időhurok két hatkapcsolós szakaszból áll. Az Ostrom és a Hibátlan premier külön választható nehezítés.

Az Ügytár harminc alapügyében külön tettesvallomások szerepelnek. A Századik oldal és a Fagyott ígéret rövid döntési változatban is indítható. A Térkapuk negyven műhelyét saját számrejtvény zárja, az expressz váltói és a csillagda gyűrűi külön is játszhatók. A 12 új illusztráció egy közös WebP képfájlban van. Az Activity felső nehézségein a húzás előnyben részesíti az eltérő szókezdetű lapokat.

Fejlesztéshez lásd az AGENTS.md előírásait. A tests/framework/ten.test.mjs a profiltárolót, a pontozást, a történeteket és az új feladványokat ellenőrzi. Az offline végigjátszások a seven-browser.cjs fájlban vannak.

## Nexus 10.1 · Asztali játékok

A nyolc asztal saját borítót kapott, a Pikáns körök, a Kvízaréna, a páros nyitókép és az Activity központ szintén. A névvel játszott hat asztal felajánlja a klub névsorát, a helyi módosítások csak az adott játékra érvényesek. Az Időutazó és a Túlélők közös feladvány. A Gondolatolvasóban 5, 10, 20 vagy 30 forduló választható.

Az offline böngészőteszt mind a nyolc asztalt végigjátssza, öt szélességen ellenőrzi a kezdést, dekódolja a borítót és név szerint ellenőrzi a tízfordulós eredményt.
