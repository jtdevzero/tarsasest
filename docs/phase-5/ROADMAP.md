# 5. fázis – tényleges helyi játékmenetek

A 4. fázis lezárt auditja történeti állapot. Ez a nyilvántartás az azt követő natív fejlesztés eltéréseit vezeti. A régi 296+12 forrásfájl megmarad, párhuzamos globális runtime nélkül. Új függőség nincs.

| ID | Prioritás | Feladat és elfogadás | Állapot | Érintett fájlok | Bizonyíték / publikálás |
|---|---|---|---|---|---|
| LOCAL-01 | P0 | A–D válasz valóban kattintható; csak egy végleges válasz; idő és pont a megőrzött magból | Tesztelt | `shared/core/quiz-session.mjs`, `shared/runtime/local-quiz.mjs` | `runtime.test.mjs`, `native-browser.cjs`; kiadás még nincs |
| SAVE-02 | P0 | Konkrét saját/importált parti folytatható; félkész parti nem írható felül; v1/v2 100 pontos szabály megmarad; ismeretlen bankverzió nem írható át | Tesztelt | `quiz-session.mjs`, `save-index.mjs`, `app.mjs` | Tárhelyhiba, régi kulcs, archiválás, v2 import tesztek; kiadás még nincs |
| QUIZ-03 | P1 | 15/30 mp, maximum1000; 4 élénk gomb; csak A–D; világos és sötét; aktív kérdés egy képernyő | Tesztelt | `shared/ui/game.css`, `shared/runtime/local-quiz.mjs` | 7 előírt szélesség + fekvő emuláció; QA-futtatás külön rögzítve |
| PICTURE-04 | P0 | Kép nélküli kérdésre nem ketyeg az óra; hiba és újrapróbálás | Tesztelt | `local-quiz.mjs` | Hálózati képhiba + újrapróbálás Playwrightban |
| POLL-05 | P0 | Külön 18+; nincs óra, pont vagy szavazat-mentés; telefonátadáskor előző válasz rejtett | Tesztelt | `quiz-session.mjs`, `local-quiz.mjs` | Mag- és tényleges kétjátékos böngészős teszt |
| PAIR-06 | P1 | Közelebb: 5/10/20 lap, fokozatos mélység, passz, nincs pont; 48 változatlan alaplap | Tesztelt | `pair-session.mjs`, `pair-base.mjs`, `pair-base.json` | Forrás-SHA és pontos szövegteszt; 5 lapos böngészős menet |
| PAIR-07 | P0 | Flörtradar: 2 teljes titkos blokk után közös eredmény; passz kimarad; válasz/eredmény kizárólag RAM | Tesztelt | `pair-session.mjs`, `pair-base.mjs` | 48 lap forráshű, 2×5 valódi válasz; Escape/pagehide és újratöltés |
| SIGNAL-08 | P2 | Kért hang és rezgési API-jelzés; külön privát páros opt-in; kikapcsolva is látható visszajelzés | Tesztelt | `shared/runtime/ui.mjs`, `app.mjs` | Fizikai készüléken még nem tesztelt; API-teszt QA-ban |
| OFFLINE-09 | P0 | A natív kvíz és két páros alapjáték sikeres letöltés után újranyitható hálózat nélkül; más cache és személyes tár érintetlen | Tesztelt | `offline.mjs`, `scripts/shell-sw.js`, `scripts/build.py` | Valódi Service Worker Chromiumban; frissítés nem kényszeríti újra az aktív lapot |
| REMOTE-10 | P0 | Új nyilvános `jtdevzero/tarsasest` feltöltése, CI, Pages, éles visszamérés | Blokkolt | GitHub integráció | #1–#3 beolvasztva, PR- és pontos main-CI sikeres. A Pages bekapcsolását az integráció HTTP 403-mal elutasította; felhasználói Settings → Pages → Source: GitHub Actions beállítás kell. Új éles URL nincs igazolva. |
| LOAD-14 | P1 | Hideg kezdőlapi CLS javítása; közvetlen játéklink első képkockája megfelelő elrendezésben/témában; méréssel védett regresszió | Tesztelt | `bootstrap.js`, `app.mjs`, `shared/ui/app.css`, `shared/ui/game.css`, `tests/framework/performance.cjs` | 3–3 hideg mérés, kezdőlap ~0,1095 → <0,001 CLS; kvíz <0,002; külön javító PR |
| PAIR-11 | P2 | További 12 páros játék és csomag/saját jelölés natív átállítása | Tervezett | Megőrzött `paros/` adapter | A teljes régi játék elérhető; nincs elveszett tartalom |
| ONLINE-12 | P3 | Natív online TV/telefon állapotgép, nem versenyző TV-szerep és jogosult szobalezárás | Tervezett | `BACKEND-ROLE-01`, `BACKEND-CLOSE-02` | E ciklusban backend és éles hozzáférés nem változott |

## Tartalom

A bank továbbra is 5000 forrásrekord: 4186 tudáskvíz és 814 felnőtt szavazórekord; plusz 8 külön képfelismerő kérdés. Az 5000 nem 5000 külön tudáskérdés és nem 5000 önálló kvíz. A korábbi normalizált szövegelemzés 4106 külön tudáskérdés-szöveget talált; teljes tényszerű szakmai lektorálás nem történt. A natív mag a fordulón belül kiszűri azonos kérdések ismétlődését.

Páros alapcsomag: a `scripts/generate-pair-base.mjs` determinisztikusan kinyeri a 48+48 eredeti alaplapot; SHA-256 és pontos szöveg/opcióteszt rögzíti a származást. A további csomagokat nem helyettesíti kisebb csomaggal.

## Adat- és frissítési korlátok

A helyi pontozás egy készülék játékához tartozik, nem hiteles online pontforrás. A localStorage revíziószám segít elutasítani a már felismert elavult állapotot, de nem elosztott tranzakció és nem helyettesíti a szervert. Más originről az adatok kizárólag engedélyezett export/import útján jöhetnek át.

A szavazatok és páros válaszok nem kerülnek új tárolókulcsba. A nevek külön kérésre megjegyezhetők. A régi mentéskulcsokat és átvételi csomagokat nem töröljük. Az aktív saját kvíz csak ellenőrzött archívum után zárható le.

Az offline-csomag csak a natív alkalmazás zárt statikus függőséghalmazát tartalmazza; API-válasz, POST, token, személyes adat és régi alkalmazás-dokumentum nem kerül bele. Gyorsítótár-törlés csak a saját scope saját cache-prefixét érinti. Új verzió a nyitott lapok bezárása után aktiválódik. A régi játékok saját service workerei megmaradnak.

A pontos teszteredményeket és a futtatási korlátokat a [QA-jegyzőkönyv](QA.md) rögzíti. A fázis commitja/PR-je a Git-előzményben és a kiadási bejegyzésben követhető.

2026-12-01: meglévő kvíz-API csak olvasható ellenőrzése: `/api/health` HTTP200, `{"status":"ok","storage":"ready"}`; GitHub Pages Origin fejlécére `Access-Control-Allow-Origin: https://jtdevzero.github.io`. Ez állapot- és CORS-bizonyíték, nem helyettesít többkészülékes élő szobatesztet. Új backend-telepítés nem történt.

## Commit/PR és kiadási megfeleltetés

- LOCAL-01, SAVE-02 alap, QUIZ-03, PICTURE-04, POLL-05, PAIR-06, PAIR-07, SIGNAL-08, OFFLINE-09: `6262dbc`, [#1](https://github.com/jtdevzero/tarsasest/pull/1).
- LOAD-14: `7c5bf61`, [#2](https://github.com/jtdevzero/tarsasest/pull/2).
- SAVE-02 tartalomverzió-védelem: `af2a341`, [#3](https://github.com/jtdevzero/tarsasest/pull/3).
- Ellenőrzött alkalmazás-main: `053a9786fd17a1aa192d3ba1166eff0dd2c38380`; teljes CI sikeres: https://github.com/jtdevzero/tarsasest/actions/runs/46670535897 . Mindhárom PR és a hozzájuk tartozó main-futások sikeresek.
- E feladatok forrása nyilvános a GitHubon; az alkalmazás új Pages-publikálása és éles visszaellenőrzése a 403-as beállítási blokkoló miatt még nem teljesült. A további tervezett feladatokhoz még nincs implementációs commit.
