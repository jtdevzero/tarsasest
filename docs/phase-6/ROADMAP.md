# 6. fázis – natív többtelefonos Kvízaréna

Az 5. fázis helyi játékai és a dokumentumadapterek megmaradnak. Az új kliens ugyanazt a meglévő szoba-API-t használja; nem készül második éles szolgáltatás. Új függőség nincs. A forrás új backendfunkciói ebben a fázisban helyben teszteltek, nem telepítettek.

| ID | Prioritás | Feladat / elfogadás | Állapot | Fájlok / bizonyíték | Kiadás |
|---|---|---|---|---|---|
| R6-01 | P0 | Fix API-origin, átirányítás tiltása, saját verziózott belépés, régi tokenkulcs megőrzése | Tesztelt | `shared/core/room-client.mjs`, `room-client.test.mjs` | Forrásjelölt |
| R6-02 | P1 | Natív telefonos létrehozás/csatlakozás, 12 atlaszavatar, élő lobby, meghívó, kérdés és ranglista | Tesztelt | `shared/runtime/online-quiz.mjs`, `shared/ui/room.css`, `online-browser.cjs` | Éles frontend még nincs |
| R6-03 | P0 | Kijelző nem válaszol, nem pontozódik, nem foglal helyet; TV-n mind a négy válasz látszik | Tesztelt | `worker.js`, 2/5/8-as szerver- és böngészős menet | Új backend szükséges |
| R6-04 | P0 | Csak hiteles házigazda zárhat le; adatmegőrzés, idempotencia, késői válasz/körváltás elutasítása | Tesztelt | `room-server.test.mjs`, Worker `close` végpont | Új backend szükséges |
| R6-05 | P0 | Régi API mellett nincs hamis kijelzőígéret; régi TV-adapter, szerepek, régi szobák megmaradnak | Tesztelt | Képességjelzés és változatlan régi 45 kvízteszt | Visszafelé kompatibilis |
| R6-06 | P0 | Reload, hálózatvesztés, host visszatérés, dupla/lejárt válasz, elavult state-védelem, fókuszmegőrzés és bizonytalan beküldés egyeztetése | Tesztelt | Külön Chromium-tárak + valódi helyi HTTP/SQLite | Emuláció, nem fizikai készülék |
| R6-07 | P0 | Meglévő Site és DB-identitás, helyes újrepo-provenance, működő csomagolt Worker | Tesztelt | `room-package.test.mjs`, `managed/stage.mjs` | Szintetikus csomagteszt; nem deploy |
| R6-08 | P1 | Kezdőlapi kódos csatlakozás egy lépésben, két téma, 7 szélesség + fekvő nézet, 44 px avatarcél | Tesztelt | `#join-online`, 64 online elrendezés, 16 axe-vizsgálat | Fizikai Safari még nincs |
| R6-09 | P0 | Új frontend Pages-kiadás és valós URL-ellenőrzés | Blokkolt | GitHub Pages admin API 403; tulajdonosi Source: GitHub Actions beállítás | Nincs igazolt új éles URL |
| R6-10 | P3 | Meglévő éles backend frissítése és élő 2/5/8-as próba | Blokkolt | `AGENTS.md` külön backenddöntés; automatikus katalógus-GET 403/1010 | Nem telepített |

A commit/PR és távoli CI eredménye a kiadási bejegyzésben és a GitHub Checks alatt kerül rögzítésre. A forrásjelölt nem publikált frontend vagy éles szerver bizonyítéka.

## Termékviselkedés

- Telefonos házigazda válaszolhat és pontozódik. TV-házigazda kizárólag kijelző és vezérlő; a résztvevők saját tokennel csatlakoznak. Egy kijelző mellé legfeljebb 24 válaszoló fér.
- Régi API esetén a TV-mód a megőrzött kvízre mutat. A natív kijelzőszerep csak `catalog.features.displayHost` alapján indítható. A lezárás csak szerverjelzett támogatásnál jelenik meg.
- A kérdésidőt, válaszrögzítést és pontokat a szerver adja. A kliens 1,5 másodperces, látható laphoz igazított REST-lekérdezéssel frissít; ez nem WebSocket/P2P.
- A házigazda felfed és léptet. Kapcsolatvesztéskor nincs automatikus jogátadás; a belépés megmarad, visszatéréskor folytathatja. Lejárt választ a szerver addig sem fogad el. Új játék az eredmény után, vagy szabályos házigazdai lezárással indítható.
- Késői belépés a meglévő szabály szerint a lobby után 409-es, magyar visszajelzést kap. Nem állítunk játék közbeni automatikus beszállást.
- A 18+ szavazáshoz minden résztvevő külön beleegyezése kell; nincs óra/pontverseny, az API összesítést mutat. Képes online kérdésnél a szerver órája képbetöltési hiba esetén is tovább jár; ezt a felület jelzi.
- A korábbi helyi kvíz és privát páros körök tárolási szabályai nem változtak. Az új online kulcs csak azonosító/belépő, nem szavazat, helyes válasz vagy pontforrás.

## Tartalom és grafika

A meglévő 5000 rekordos bank és 8 kép változatlan. A 12 korábban elkészült karaktert használjuk, új képgenerálás nélkül; az atlasz 1152×864, 4×3 négyzetes cella, torzítás nélkül. Az aktív TV/telefon képernyő a közös élénk A–D rendszert és Figtree betűt használja.

## Forráskiadási nyilvántartás

PR: https://github.com/jtdevzero/tarsasest/pull/5 . Első jelölt: `e38e81da72367581be25f29b9eaa9ba0a7e31fd0`, sikeres CI: https://github.com/jtdevzero/tarsasest/actions/runs/46871379496 . Az utána beépített fókusz- és bizonytalan válaszbeküldési javítás 35 magteszten és 64 elrendezési / 16 axe / 9 online folyamatcsoporton helyben sikeres; a végleges PR-fej CI-je a Checks alatt ellenőrizendő. Forrásmerge önmagában nem éles telepítés.
