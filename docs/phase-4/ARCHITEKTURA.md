# 4. fázis — átemelés és közös keret

## Forrás és függőségi zárás

Forrás-main: `8bc797da6ee6976587e1d5e536f011eeaa8f548f`. A `migration/source-manifest.json` a 296 kiválasztott fájlt bájtösszeggel azonosítja. Teljes `tarsas/`, `paros/`, közös dokumentáció, a két játékgyűjtemény gyökértesztjei, `assets/party-premium.css` és a látványtervek helyi betűi kerültek át. A másik négy monorepó-alkalmazás nem szükséges a futáshoz.

A főrepóból származó fájlok változatlanok a `migration/patches.json` két dokumentált tesztjavításán és az SVG-audit nyilvántartásának pontosításán kívül. A 20 társas SVG közvetlen XML-feldolgozása sikeres volt: a 3. fázisban leírt escape/fájlhiba téves következtetés volt a megjelenített kimenetből. Az eredeti SVG-ket nem módosítottuk. A nagy avatárszélek külön vizuális megítélését ez nem zárja le.

A Harry Potter API a külön `appgprj_6ad8e86c7078819199dca03a80319445` Site 34. verziójának `550e5a06543356203286a6e6b4c5e891224bc183` forrásából jött. A 12 fájlos szerverfüggőségi zárás a HP-modult, kérdéseket, eredeti biztonsági wrapper-függőségeket, migrációkat és HP-tesztet tartalmazza. A filmrandi frontendje, adatbázisa, személyes listái, hitelesítése és `.openai` beállítása nem került át. A `backends/hp/provenance.json` külön ellenőrizhető. Ez nem új HP-szerver-deploy.

A kvíz saját backendje a megőrzött `tarsas/kozos-kviz/worker.js`, SQL és `managed/` forrásból építhető a meglévő Sites célra. A két szolgáltatás külön protokoll marad (6 és 8 karakteres kód; saját tokentípus), nem tévesztjük össze a csatlakozásukat.

## Határok

| Réteg | Feladat | Készültség |
|---|---|---|
| `app.mjs`, `index.html` | Közös belépő, tényleges szűrés és saját beállítások | Implementált |
| `shared/data/games.json` | 35 játékleírás és valós célútvonal | Implementált; játéklogika az eredeti adapterben |
| `shared/ui/` | Két termék, két téma, 14 saját vektorborító | Implementált |
| `catalog.mjs` | Ékezetfüggetlen szűrés, biztonságos dokumentumadapter URL | Implementált |
| `migration.mjs` | Engedélyezett kulcsok, kanonikus validált adatok, új boríték, visszaolvasás, idempotencia | Implementált mintahatókörben |
| `private-session.mjs` | RAM-ban tartott privát állapot, takarás/megnyitás/törlés | Implementált és tesztelt alap; nincs éles páros körhöz kötve |
| `contracts.d.ts` | Játék/tároló/adapter/privát szerződés | Deklarált; tsc-futtatás nincs |
| `scripts/build.py` | Statikus többbelépős build három prefixre, külön PWA-scope-ok megőrzése | Implementált |
| Kvíz/páros új körképernyők | Szerződés szerinti tényleges játékmenet | Következő fázis |

Az új kód ES-modulos, a jó minőségű régi játékmagok megmaradnak. A függőségmentes build igazolja az útvonalakat és a különálló frontendeket; Vite/React nem lett indok nélkül telepítve. TypeScript fordító bevezetéséhez később külön fejlesztői függőségdöntés kell.

## Mentési szerződés megvalósított része

- Exportformátum: `tarsasest-export`, `version:1`, engedélyezett kulcsok `items` térképe.
- Támogatott: társas nevek, páros két név, téma; helyi kvíz v1/v2/v3 és témamentések, eredeti ID/sorrend/szabály/pont változatlan. Külön új opt-in nélkül nincs páros sajátkártya- vagy kedvencjáték-import.
- A kvíz adatát csak a dokumentált mezőkből építjük újra, majd a meglévő `restore` validálja. Egy odacsempészett token/extra mező nem másolódik át.
- Az új, SHA-256 tartalomazonosítós `tarsasest.import.v1.*` rekord egyetlen írásban tartalmazza a validált adatot. Írás után bájtpontos visszaolvasás kell. Nincs külön, túl korán megírt migrációs sikerjelző.
- Nincs eredeti kulcstörlés, régi kulcsba visszaírás vagy másik alkalmazás tárának tömeges olvasása. A duplán átadott azonos csomag ugyanarra a célra vezet.
- Nincs titkos szerep/run, online csatlakozási token, páros határ vagy privát körválasz az exportban. A tárhelyhiba nem jelenik meg sikeres átvételként.
- A profilok/játékarchívumok új játékmenetbe történő végleges helyreállítása még külön adapterfeladat; az archivált import nem ígér működő „Folytatás” gombot.
- Másik domain adatát csak a régi domainen készült, felhasználó által átadott exportból lehet olvasni. `postMessage`-os kiskapu és szerveres személyes adatgyűjtés nincs.

## Nyitott kapuk

GitHub `createRepository` jogosultság; új repó feltöltése és CI futása; új Pages-kiadás; fizikai készülékes/screen reader QA; új kvíz/páros runtime bekötése; teljes `BACKEND-ROLE-01` és `BACKEND-CLOSE-02`; #127 tartalmi összeegyeztetése az új stabil ID-k előtt. A régi aktív szobák és mentések közben saját szabályaikkal élnek tovább.
