# Ellenőrzési nyilvántartás – 2026-12-02

A forrásváltozásokhoz új függőség nem került. Node24, Python3, meglévő Playwright1.63 és axe4.10.2. A távoli CI a pontos PR/main commitot ellenőrzi; a munkafa előzetes eredménye önmagában nem végleges kiadási bizonyíték.

- 34 megőrzött belépő/beállító képernyő × 8 viewport × 2 téma = 544 elrendezés; nincs vízszintes túlcsordulás vagy JS-hiba. Kötelező szélességek: 320, 375, 390, 430, 768, 1024, 1440; fekvő 844×390.
- 48 célzott axe: Társasest beállítás/Impostor, Activity18, Homlok, HP, Átkozott döntések és kérdésbank 320/390/1440 szélességen, két témában. Korábbi célzott mobilos/asztali hibákat javítottuk; a reduced-motion kirajzolását két frame után mérjük.
- Páros est: a teljes meglévő funkcionális, jackpot/WebGL és 60 akadálymentességi teszt sikeres a valódi világos/sötét témával. Privát válaszok nem kerülnek tárolóba.
- Közös keret: 112 elrendezés, 28 axe, keresés/szűrő/névsor/téma/import, új gyorsválasztó és a mai társaság ellenőrzött.
- Mag: a 35 korábbi teszt mellé kosárpontozás, hiányzó nehézségek, nyers forrásmegőrzés, duplikált megoldás és típusonkénti kategória teszt került. A teljes végső futás eredményét a CI rögzíti.
- Kosár: teljes kétjátékos háromdobásos kihívás tényleges billentyűzettel, tiszta kosarak, 100 pontos körök és helyes holtverseny; a meglévő Arcade ranglistáját használja.
- Offline: a teljes Társasest és Páros est precache/vezérlés, hálózat nélküli reload, működő Klub-link és idegen sentinel-cache megőrzése. A bankböngésző modul téves build-kizárása okozta telepítési hibát javítottuk. Minden v74 portálbelépő cache-verziója egyezik; v46 Páros est nem használ automatikus skipWaitinget.

## Éles backend

A v11 telepítés sikeres, ugyanazon `appgprj_6b0c142de9588191abe81a532f5c2af1` public Site/DB-kötéssel. Forrás: `aabc95563e82c5929db07dfab3d1406760b73cb8`, telepítés: `appgdep_6b10091382cc8191b891d4f3bb8fec84`. Korábbi v10 forrását kiadás előtt archiváltuk. A migrációs journal és a hosting manifest nem változott; nincs adattörlés vagy új SQL-séma.

Hitelesítés nélküli health/catalog HTTP200, storage ready, displayHost/closeRoom képesség aktív. A korábbi automatikus 403/1010 a friss telepítés után nem jelentkezett. Hat tényleges éles API-szoba: TV + 2/5/8 válaszoló és telefonos mód összesen 2/5/8 válaszolóval. CORS a GitHub originre, egyszeri válasz, tiltott nem-host léptetés, helyes felfedés/pontszám, következő kör, tokenes visszatérés és saját QA-szoba lezárása sikeres. Ez API-szintű éles ellenőrzés, nem fizikai telefon.

Két elkülönített Chromium-kontextus a ténylegesen közzétett Site-felületen: host létrehozás, vendég belépés, négy válasz, válaszrögzítés, felfedés és saját QA-szoba lezárása sikeres. Nem használtunk privát platform-bypass tokent vagy böngészős Origin-hamisítást. Az új GitHub frontend éles UI-ja Pages hiányában még nem ellenőrizhető.

## Tartalom

5000 nyers rekord, 5000 stabil ID, 4186 tudáskvíz, 814 külön kezelt 18+ szavazás. Tisztítva 4106 tudáskérdésszöveg; 75 duplikált csoportban 80 többletrekord, 0 ellentmondó megoldás. A nyers bank változatlan; sorsoláskor a meglévő deduplikáció működik. A 173 hiányzó tudáskérdés-nehézség szerkesztői besorolást kapott, szubjektív játéktervezői címkékkel. A konkrét szorzásos feladatok megoldását automatikusan is ellenőrizzük. Ez nem 5000 független tudáskérdés, önálló kvíz vagy teljes külső tényellenőrzés.

## Nyitott elfogadási pontok

Pages tulajdonosi aktiválás és tényleges frontend-kiadás/URL/cache visszaellenőrzés. A végleges tartalmi metadata backendkiadása a sikeres main után. Fizikai iPhone/Android/Safari/VoiceOver/TalkBack/TV és valós készülékes 2/5/8-as próba nincs. INP és valós mobilos Web Vitals nincs. A bank teljes külső tény-/nyelvi lektorálása nincs. Az axe nem WCAG-tanúsítvány.

## Nyilvános frontend a meglévő Site-on

A hash-ellenőrzött `/club/` build ugyanazon backend Worker statikus csomagjába kerül. A régi `/` kvíz, az `/api/` és a DB/journal megmarad. A csomagteszt HTML-, JS-, SVG- és WOFF2-választ, prefix átirányítást és tiltott forrásútvonal 404-et ellenőriz; a gzip méret 10 MiB alatt kell legyen. A forrás csak a pontos pusholt Site-commitból csomagolható/menthető. Az új native gyökér scope-hoz kötött webmanifesttel, meglévő ikonokkal és témához igazodó böngészőszínnel telepíthető; a meglévő PWA-k saját scope-ja megmarad. A tényleges éles eredmény a kiadási bejegyzésben szerepel.

A helyi teljes klubcsomag mért mérete ~15,34 MB Worker-forrás, ~7,45 MB gzip. Ez a kiszolgáló telepítési csomagja, nem a böngészőnek egyben letöltött JavaScript; a látogató az egyes szükséges HTML/JS/kép/font erőforrásokat kéri. A helyi, lassítás nélküli hat hideg minta LCP-je 100–220 ms, CLS-e 0,00074–0,00166; nem éles telefonos mérés, INP nincs.
