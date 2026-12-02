# 7–12. fázis – kiadás, egységesítés és végső ellenőrzés

A felhasználó 2026-12-02-án jóváhagyta az összes hátralévő lépést, a meglévő backend frissítésével együtt. Új általános design- vagy deploy-jóváhagyás nem kell. Külön döntés csak új adatvesztési vagy hozzáférés-változtatási művelethez szükséges. A forrás elsődleges helye a nyilvános `jtdevzero/tarsasest`; a régi onismeret oldal és adatai megmaradnak.

| ID | Prioritás | Feladat és konkrét elfogadás | Állapot | Fájlok / ellenőrzés | Publikálás |
|---|---|---|---|---|---|
| R7-01 | P0 | Ugyanazon Site és DB, TV/lezárási képesség, régi szobák kompatibilitása | Élesben ellenőrzött | v11, `aabc95563e82c5929db07dfab3d1406760b73cb8`; health/catalog, 2/5/8 token és valódi kétböngészős menet | Publikált a meglévő címen |
| R7-02 | P0 | Új frontend Pages, pontos sikeres main kiadása, élő URL/cache/útvonal-ellenőrzés | Blokkolt | Pages olvasó API 404, létrehozás korábbi 403; tulajdonosi Source: GitHub Actions kell | Még nincs új Pages-kiadás |
| R7-03 | P0 | A teljes új frontend ugyanazon public Site `/club/` útvonalán, régi gyökér/API megőrzésével | Tesztelt | Hash-ellenőrzött build, csomagolt HTML/JS/SVG/font, tiltott forrásútvonal 404 | A sikeres main után kiadandó |
| R8-01 | P1 | 34 megőrzött játék belépője, közös klub-visszalépés, nincs globális runtime-keverés | Tesztelt | `legacy-navigation.mjs`, buildadapter; 544 elrendezés | Új frontend kiadására vár |
| R8-02 | P2 | 5 másodperces valódi kör/pont; Arcade háromdobásos kosár, érintés és billentyűzet, helyes ranglista | Tesztelt | `arcade/{app,logic}.mjs`, `basket.css`; pontozás és végigjátszási regresszió | Új frontend kiadására vár |
| R9-01 | P1 | Valódi világos/sötét Páros est, közös paletta, fotókontraszt, reduced-motion | Tesztelt | `paros/theme.css`, `tarsas/theme.css`; 60 Páros est + 48 családi képernyő axe | Új frontend kiadására vár |
| R9-02 | P1 | Gyors kezdőlapi létszám/időválasztás, mentett társaság, kártyakategóriák | Tesztelt | `app.mjs`, `app.css`; 112 elrendezés, 28 axe | Új frontend kiadására vár |
| R10-01 | P0 | Nyers 5000 rekord és stabil ID megmarad, szerkezet/duplikáció/megoldáskonzisztencia ellenőrzött | Tesztelt | `audit-quiz-bank.mjs`, verziózott audit; 4186 tudás, 814 szavazás, 4106 külön tudásszöveg | Nyers bank megőrzött |
| R10-02 | P2 | Mind a 173 besorolatlan tudáskérdés kap nehézséget; szavazás és tudás témái külön | Tesztelt | `question-copy.mjs`, `room-bank.mjs`, helyi/online űrlap; célzott teszt | Következő backendkiadás része |
| R10-03 | P4 | Minden tudáskérdés külső forrásos tény- és nyelvi lektorálása | Folyamatban | Strukturális audit és konkrét szorzások igazoltak; teljes külső tényellenőrzés nincs | Nem minősített teljes lektorálásnak |
| R11-01 | P0 | PWA ténylegesen települ; bankböngésző modul megvan; offline reload működik, idegen cache marad | Tesztelt | `build.py`, v74/v46 SW; hiányzó `bank-browser.mjs` javítva, valós offline próba | Új frontend kiadására vár |
| R11-02 | P0 | Pontos PR/main teljes CI; régi, natív, online, kosár, mentés és privát állapot regresszió | Folyamatban | 39 magteszt helyben sikeres; CI a tényleges kimenet alapján zárható | Checks az irányadó |
| R11-03 | P5 | Fizikai iPhone/Android/Safari, segítő technológia és valódi TV/projektor | Blokkolt | Készülék-hozzáférés nincs; Chromium és élő API nem helyettesíti | Nem tesztelt |
| R12-01 | P0 | A teljes végleges forrás új backendkiadása, ugyanazon DB és közönség, visszaellenőrzés | Tervezett | Pontos sikeres main → staging/build/push/archive/save/deploy → élő mátrix | v11 már éles; új tartalmi meta még nem |
| R12-02 | P5 | Magyar átadási riport, build/Git-csomag és hash-ek, ismert korlátok | Folyamatban | `QA.md`, `DESIGN_SYSTEM.md`, végső átadási csomag | Nem helyettesíti az éles ellenőrzést |

A státuszok nem jelentik az összes régi játék natív újraírását: a megőrzött dokumentumadapter tudatos, működő integráció. A 544 elrendezés a belépő/beállító képernyőket fedi; a játékszabályokat és privát folyamatokat külön tesztek vizsgálják. Külső tényellenőrzés és fizikai QA nélkül nem állítunk teljes termékelfogadást.

A Pages-adminisztrációt nem kerüljük meg: az új frontend elérhetővé tételéhez a felhasználó által jóváhagyott meglévő Sites-kiadási hozzáférést használjuk. A `/club/` útvonal ugyanannak a GitHub-forrásnak hash-ellenőrzött buildje; nem második kódbázis és nem új Site. Kiadás után a tényleges státuszt a PR/kiadási bejegyzés és az átadási manifest rögzíti.
