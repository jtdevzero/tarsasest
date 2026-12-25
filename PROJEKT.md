# PROJEKT – tarsasest

> Vázlat: a projektvezető ügynök írta 2026-12-12-én a README, a `docs/releases/v3.0.0.md`, a `docs/phase-4/QA.md`, a kód és a lezárt PR-ek alapján. A kiadás definícióját JT hagyja jóvá. Ezt a fájlt az ügynök soha nem merge-eli automatikusan.

## Mi ez

A Társasest és a Páros est közös magyar játékklubja (Nexus 3.0), statikus kliens a GitHub Pages-en (`https://jtdevzero.github.io/tarsasest/`), külön kvíz Workerrel és külön Node-os Activity Live szobaszerverrel.

| Rész | Mi ez | Állapot |
|---|---|---|
| gyökér (`index.html`, `app.mjs`, `shared/`) | Nexus kezdőlap, katalógus (30 társas, 14 páros), Esttervező, Kvízaréna, Party Hub, Ultimate (10 játék), offline csomag | v3.0.0 kiadva (tag), README szerint „karbantartás” |
| `tarsas/` | Régi Társasest játékoldalak dokumentumadapterben (kvíz, Activity 18, Harry Potter, Mini Arcade stb.) | megőrzött, eredeti logikával |
| `paros/` | Régi Páros est oldal, jackpot | megőrzött |
| `tarsas/kozos-kviz/` (`worker.js`, `wrangler.toml`, `bank/`) | Kvíz Worker (Cloudflare, D1) és a 8915 kérdéses bank | telepítés: `.github/workflows/quiz-worker.yml` („Társasest élő szobaszerver telepítése”) |
| `backends/hp/` | HP-backend (TMDB-útvonal rögzítve) | külön telepítés |
| `backends/activity-live/`, `shared/activity-live/`, `scripts/preview-club.mjs` | Activity Live szobaszerver (Node, SQLite) | külön Node-szerver kell, telepítő workflow nincs |

## Kiadás definíciója (vázlat, JT jóváhagyására vár)

- [x] A v3.0.0 forráskiadás megvan (GitHub Release), a CI a main ágon zöld (2026-12-12).
- [ ] A GitHub Pages kezdőlap és minden katalógusbelépő mobilon (390px), asztalon és TV-n (1920px) konzolhiba nélkül betölt.
- [ ] TV-n a kezdőlap, a katalógus, a Kvízaréna közös kijelzője és a Party Hub nyilakkal és Enterrel bejárható, a fókusz mindig látszik.
- [ ] A fő út működik élesben: kezdőlap → Kvízaréna → helyi kvíz végig; Kvízaréna szoba TV-n → 2 telefon csatlakozik QR-ral/kóddal → parti → eredmény.
- [ ] Minden `localStorage`-hozzáférés try/catch-ben van, sérült vagy tiltott tárolóval is indul az app; a mentés → újratöltés → visszaolvasás működik.
- [ ] A páros személyes válaszok soha nem kerülnek web storage-ba (AGENTS.md szabály).
- [ ] A kvíz Worker éles és a kliens verziójával egyezik (`node scripts/check-live-quiz.mjs` sikeres a telepítés után).
- [ ] Nincs titok a kódban és a git-történetben; a Worker CORS-a és költségkorlátja ellenőrzött.
- [ ] ❓ JT döntése: az Activity Live (külön Node-szerver) része-e a kiadásnak, és ha igen, hol fut tartósan. (A „Társasest élő szobaszerver telepítése” workflow a kvíz Workert telepíti, nem az Activity Live-ot.)
- [ ] ❓ JT döntése: kell-e fizikai iPhone/Android/TV próba (QR-olvasás, hang, teljes képernyő) a kiadás feltételeként. A kiadási jegyzet szerint még nem történt meg.

## Hátralévő lépések

Prioritás szerint (kritikus hiba → kiadást blokkoló hiányzó funkció → fontos hiba → csiszolás). Mindegyik egy PR-nyi feladat.

1. **[Kritikus hiba] Az online Emoji „Teljes cím begépelése” mód induljon el**: a Worker elrejti az `options` mezőt (`tarsas/kozos-kviz/worker.js:458`), a kliens viszont mindig 4 opciót vár (`shared/core/room-client.mjs:13`).
2. **[Fontos hiba] Pontozási hibák az új 10/20/30 körös játékokban** (`tarsas/kozos-kviz/festival.mjs`): Idővonal sorrendje, elfogyó nyomok a Nyomozós estben, kettős helyes válasz a Zenefelismerőben.
3. **[Fontos hiba] Emoji betűtippes mód**: a számot tartalmazó filmcímek is megfejthetők legyenek (`shared/runtime/ultimate.mjs:138`).
4. **[Fontos hiba] Tiltott localStorage mellett is induljon a helyi és az online kvíz** (`local-quiz.mjs:9`, `online-quiz.mjs:18`: memóriás tartalék try/catch-csel).
5. **[Kiadást blokkoló] Élő szolgáltatás ellenőrzése** a Pages-en: a Party Hub és az Ultimate többtelefonos mód csak az új kvíz Workerrel működik; a kiadás előtti éles katalógus csak a közös kijelzőt és a szobalezárást jelezte (`docs/releases/v3.0.0.md`).
6. **[Kiadást blokkoló] TV-navigáció**: térbeli nyílnavigáció és kezdő fókusz a Nexus kezdőlapon és a katalógusban.
7. **[Fontos] Fizikai eszközös próba** jegyzőkönyve (JT vagy tesztelő): iPhone, Android, TV.
8. **[Csiszolás] Dokumentáció rendezése**: a README sok fázis-leírást tartalmaz (1.3–1.5, 1.6–2.0, Nexus, 3.0); egy rövid felhasználói és egy fejlesztői rész elég lenne.

## Ismert hibák

A 2026-12-15-i független QA a main ágon (fb7622b, az #50–#54 PR-ek után):

- **Kritikus:** a Party Hub online Emoji játéka „Teljes cím begépelése” módban nem indul el, minden kliens a váróban marad.
- **Fontos:** Idővonal – az `eras` lista bővítése nem időrendben van, a kód viszont index szerint dönti el a helyes választ (`festival.mjs:46`, `:127`). A Csapatpárbaj is ezt a paklit használja.
- **Fontos:** Nyomozós est – a 7. kártyától nincs nyom (`festival.mjs:149`).
- **Fontos:** Emoji betűtippes mód – 11, számot tartalmazó cím nem fejthető meg (pl. Paddington 2), mert csak a–z gomb van.
- **Fontos:** Zenefelismerő – az eredeti dallam és a „hangfekvés” változata egyszerre lehet opció (`festival.mjs:114`).
- Apró: 46 filmnek csak 🎬🔍 a nyoma (`film-pool.mjs:307`); néhány film magyar és angol címmel is szerepel; a party18 „Játékmód-választás” gombja stílus nélküli, kb. 21 px magas.
- A lenti két fontos hiba (TV-nyilak, tiltott localStorage) továbbra is fennáll. Az API-korlát (`ENABLE_API_LIMITS`) már alapból bekapcsol (`worker.js:486`); a localhost-originek még a listán vannak (`worker.js:8`).

A 2026-12-12-i független QA (PR #49) a main ágon:

- **Fontos:** TV-n a nyilak nem mozgatják a fókuszt a kezdőlapon és a katalógusban (nyílkezelés csak `shared/runtime/online-quiz.mjs:129`); betöltéskor nincs kezdő fókusz.
- **Fontos:** teljesen tiltott localStorage mellett a helyi kvíz nem indul (`shared/runtime/local-quiz.mjs:9`, hasonló: `shared/runtime/online-quiz.mjs:18` – `localStorage` elérése try/catch nélkül).
- Apró: mobilon a kártyaleírás 13px, a navigáció 10.5px; TV-n a szövegek 24px alatt.
- Apró: a katalógusban a „kvíz” keresés nem hozza a helyi kvízt (csak a Kvízaréna alól érhető el).
- Ellenőrizendő: a kvíz Worker kéréskorlátja csak `ENABLE_API_LIMITS` mellett él (`tarsas/kozos-kviz/worker.js:74`), ezt sem a `wrangler.toml`, sem a workflow nem állítja; az éles Origin-listán a `http://localhost:3000` is szerepel.

A dokumentációból ismert korlátok:

- Fizikai iPhone/Android/Safari, képernyőolvasós kézi vizsgálat és valós hardveres hang/haptika nincs igazolva (`docs/phase-4/QA.md:44`, `docs/releases/v3.0.0.md`).
- Valós LCP/INP/CLS mérés nincs (`docs/phase-4/QA.md:45`).
- A régi játékoldalak (`tarsas/`, `paros/`) teljes offline működése nem garantált (README, 1.6–2.0).
- A #127 tartalmi ág (onismeret repó) nincs beolvasztva (`docs/phase-4/QA.md:43`).

## Utolsó QA-ítélet

2026-12-15 – **Javítás után élesíthető** (main, fb7622b): 1 kritikus és 6 fontos hiba; `npm test` 77/77, konzolhiba 0, megerősített biztonsági találat nincs, a mentett adatok formátuma nem változott. Nem ellenőrzött: élő Worker, valódi TV, iPhone-hang.

Korábbi:

2026-12-12 – **Javítás után élesíthető** (PR #49, dokumentáció; a pontatlanságok ugyanazon az ágon javítva). App: kritikus hiba és megerősített biztonsági találat nincs; 2 fontos hiba (TV-nyílnavigáció, tiltott localStorage). UX: mobil 7/8, asztali 6/6, TV 6/8.

## Mentett adatok formátuma

Ha ezek közül bármelyik kulcs vagy szerkezet megváltozik, a PR-t nem lehet automatikusan merge-elni.

### localStorage / web storage
| Kulcs | Mire | Hely |
|---|---|---|
| `tarsas.theme.v1` | téma (világos/sötét) | `app.mjs`, `bootstrap.js`, `shared/runtime/ui.mjs`, `online-quiz.mjs`, `shared/core/migration.mjs`, `tarsas/theme.js` |
| `tarsasest.palette`, `tarsasest.motion` | színvilág, csökkentett mozgás | `shared/runtime/ultimate.mjs:116-117` |
| `tarsasest.players.v1` | játékosnevek | `app.mjs`, `shared/runtime/local-quiz.mjs` |
| `tarsasest.feedback.club.v1` | hangjelzés/visszajelzés beállítás | `app.mjs`, `shared/runtime/ui.mjs` |
| `tarsasest.planner.v1` | Esttervező: terv, preferenciák, kedvencek, indításszám | `shared/runtime/planner.mjs` |
| `tarsasest.pair.names.v1` | páros nevek (válaszok NEM) | `shared/runtime/pair-base.mjs` |
| `tarsasest.quiz.run.v1`, `tarsasest.quiz.archive.v1.*` | helyi kvíz parti és archívum | `shared/core/quiz-session.mjs`, `save-index.mjs` |
| `tarsasest.quiz.online.v1` | online szoba visszacsatlakozás | `shared/core/room-client.mjs` |
| `tarsasest.activity.session.v1` | Activity Live szerep visszaadása | `shared/activity-live/live.mjs` |
| `tarsasest.import.v1.*` | adatátvételi napló | `shared/core/migration.mjs` |
| régi forráskulcsok (csak olvasás, importhoz): `tarsas.v1`, `tarsas.quiz.local(.v1)`, `tarsas.shared.*`, `paros.custom.v1`, `paros.preferences.v1`, `paros.favorite-games.v1` | migráció, az eredeti kulcsot nem törli | `shared/core/migration.mjs` |

A régi `tarsas/` és `paros/` oldalak saját kulcsai is érvényesek (pl. `tarsas.shared.activePlayer.v1`, `tarsas.shared.results.v1`, `tarsas.run.v1`, `tarsas.results.v1`, `paros.together.v1`, `paros.marks.v1`).

### JSON-adatfájlok
- `data/kviz-forras-5000.csv` és `data/provenance.json` (5000-es alapkészlet), `tarsas/kozos-kviz/bank/` (8915 kérdéses bővített bank), `migration/source-manifest.json`, `migration/patches.json`.

### Szervertárolás
- Kvíz Worker adatbázisa (meglévő séma, migrációs napló – ne töröld).
- Activity Live: `.data/activity.sqlite` (játékosnevek, feladványok, belépési kulcsok lenyomata; 24 órás lejárat).
