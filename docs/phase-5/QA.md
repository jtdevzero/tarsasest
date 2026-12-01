# 5. fázis – ellenőrzési jegyzőkönyv

Dátum: 2026-12-01 UTC. Helyi build, Node.js 24, Python 3, Playwright Chromium, axe-core. Eredeti import296+HP12 hash ellenőrzés sikeres, továbbra is 4 korábban dokumentált eltéréssel; e fázis nem módosít megőrzött játékforrást.

## Sikeresen futtatva

| Parancs | Eredmény |
|---|---|
| `python3 scripts/verify-import.py` | 296 főrepós + 12 HP-fájl, 4 nyilvántartott eltérés; sikeres |
| `npm test` | 22 sikeres, 0 hiba, 0 kihagyott; három base path: `/`, `/tarsasest/`, `/onismeret/` |
| `npm run test:native` | 176 elrendezés, 44 axe-ellenőrzés, 9 funkcionális folyamatcsoport, 0 JS-hiba |
| `npm run test:performance` | 6 hideg laborfutás + késleltetett közvetlen sötét játékindítás; minden CLS 0,1 alatt |
| `npm run test:browser` | 112 közös felületi elrendezés, 28 axe-ellenőrzés, keresés/szűrés/név/téma/import/navigáció; 0 JS-hiba |
| `npm run test:legacy` | Megőrzött Társasest-, új játék-, Activity18- és kvízszerver-regresszió sikeres |
| `npm run build` | 266 statikus fájl; backend, teszt és node_modules nem kerül a webes csomagba |

A natív teszt 320, 375, 390, 430, 768, 1024, 1440 px szélességen és 844×390 fekvő nézetben vizsgálja mindkét témát. Kvíz: leghosszabb kérdés, felfedés, leghosszabb válasz, képes kérdés, szavazás és összesítés. Páros: beállítás, beszélgetés, takarás, válaszadás, eredmény. Aktív kérdésnél nincs vízszintes vagy függőleges túlcsordulás; páros képernyőn a függőleges görgetés szándékosan megengedett. A beállítások és végeredmények szintén görgethetők.

A bevetett kérdésbank 5000 forrásrekordja a buildbe kerül. A 48+48 páros alaplap forrás-SHA-ja és pontos szövege/opciói egyeznek az eredetivel.

## Funkcionális bizonyíték

- Két játékos 16 tényleges válasza, 7,5 mp alatt 750 pont, duplán küldött kattintás nem ad pontot. Újratöltés és folytatás után végeredmény 6000–6000, holtversenyes első hely.
- Lejárt kérdés visszatöltéskor egyszeri nulla pont; korábbi parti nem írható át új játékkal.
- Konkrét v2 import a korábbi parti kifejezett lezárása után, változatlan 25 mp / 100 pontos régi szabállyal.
- Képhiba esetén marad a készültségi állapot, nulla határidő; újrapróbálás után indul az idő.
- 18+ beleegyezés nélkül a szavazás nem indul. Nincs timer/pont; telefonátadáskor előző választás nincs DOM-ban; közös összesítés csak az utolsó játékos után. Nincs új szavazat-mentés.
- Közelebb: 5 tényleges lapból 1 passz és 4 beszélgetés, pontozás nélkül.
- Flörtradar: mindkét 5 kérdéses titkos blokk után eredmény, közös passz kimarad. Escape és pagehide eltávolítja a privát DOM-ot; megnyitás tudatos. Újratöltéskor új beállítás, privát válaszok nem kerülnek localStorage-ba.
- Hang/rezgés API: alapból nincs hívás; bekapcsolás után van. A páros kör nem örökli a klub opt-injét. Ez API-hívást igazol, nem fizikai hangot vagy rezgést.
- Valódi Service Workerrel a teljes natív kvíz és Flörtradar hálózat nélküli újratöltés után is elindul. Más alkalmazás teszt-cache-e megmarad. A 176 elrendezési eset determinisztikus mintái különülnek a tényleges teljes játékfolyamatoktól.

A gépi natív jelentés: [native-verification.json](native-verification.json). A képernyőképek és futási logok a `test-artifacts/` könyvtárban keletkeznek; CI-ben artifactként kerülnek megőrzésre, nem forrásfájlként.

## Méretek és mérési korlátok

Az offline-csomag zárt listája 78 statikus erőforrás, megközelítőleg 2,62 MB tömörítés nélküli tartalom. Ez buildből összegzett fájlméret; nem mobilhálózati adatforgalom vagy Core Web Vitals-mérés. A letöltés a normál oldalbetöltés után indul, és csak teljes siker után jelez offline-kész állapotot. Futó parti közben nincs kényszerített service worker-aktiválás.

Éles Core Web Vitals-mérés továbbra sincs. Helyi laborban 3–3 hideg Chromium-kontextust mértünk 390×844 nézetben, service worker nélkül, CPU-/hálózati lassítás nélkül. A kezdőlap betöltési CLS-e javítás előtt mindhárom mintában ~0,1095 volt; a forrás a helyfoglalás nélküli aszinkron tartalom miatt felugró lábléc. A javítás tartalomhelyet foglal, és közvetlen játéklinknél már az első képkockára beállítja a játékelrendezést és a mentett témát.

A [laboreredmény](performance-verification.json) javítás utáni mintái: kezdőlap CLS 0,00074–0,00074, kvízbeállítás CLS 0,00166–0,00166. LCP a hat helyi mintában 256–3280 ms. Ezek nem éles vagy valódi mobilos eredmények; INP-t nem mértünk. A főoldal script-erőforrásai megközelítőleg 23 KB, a kvízbeállítás a megőrzött teljes kérdésbankkal megközelítőleg 1,43 MB tömörítés nélkül. A bank későbbi bontása teljesítményfeladat marad, tartalomvesztés nélkül. A CI új `test:performance` lépése minden hideg mintában legfeljebb 0,1 CLS-t vár, és késleltetett katalógusbetöltéssel külön ellenőrzi a közvetlen játéklink első elrendezését/sötét témáját. Fizikai iPhone, Android, Safari, VoiceOver/TalkBack, valódi TV/projektor és teljes kérdésbank-tényellenőrzés még nincs. Az axe nem bizonyít teljes WCAG 2.2 AA megfelelést. A régi többtelefonos backend e ciklusban nem változott, új 2/5/8 készülékes élő teszt nem történt. A megőrzött HP- és teljes régi páros tesztsor a #1 PR és a main CI-jében is sikeres; az új privát pilotot ezen felül külön teszteltük. A CI-státusz és lépései ellenőrizhetők; a távoli artifact ZIP letöltését a szolgáltatás 403-mal elutasította, ezért a távoli képeket külön nem ellenőriztük.

## Kiadás

A kezdetben blokkolt új nyilvános repó időközben elérhető: `https://github.com/jtdevzero/tarsasest`. Az inicializáló README és a távoli előzmény megőrzendő. A feltöltés/PR/CI és a tényleges publikálás külön kiadási bejegyzésben szerepel; ez a helyi jegyzőkönyv nem éles működési bizonyíték. Az eredeti `onismeret` Pages és backend változatlan marad e ciklusban.

Kiegészítő P0-védelem: ismeretlen saját kérdésbank-verzió és nem biztonságos egész revíziószám elutasítva. A teszt igazolja, hogy olvasás/írás sem írja felül az ilyen eredeti mentést. Az örökölt v1/v2/v3 import továbbra is a saját validált adapterén jön át.

Külön felületi témateszt: Filmek és Földrajz, könnyű nehézség; mindkét új partiban mind a8 kiválasztott kérdés kizárólag a kért témába és szintbe tartozott. A labor-LCP minták változékonysága miatt éles gyorsasági következtetést nem állítunk.

Távoli végső bizonyíték: #3 PR-CI és a `053a9786fd17a1aa192d3ba1166eff0dd2c38380` main teljes ellenőrzése sikeres (`46669485048`, `46670535897`). Az új frontend publikálását a Pages-adminisztráció HTTP 403-as integrációs korlátja blokkolja, ezért nincs éles UI-ellenőrzési állítás. A régi éles service workerek olvasó visszaellenőrzése HTTP 200: `tarsas-v73`, `paros-v45`.
