# PROJEKT – tarsasest

> Vázlat: a projektvezető ügynök írta 2026-12-12-én a README, a `docs/releases/v3.0.0.md`, a `docs/phase-4/QA.md`, a kód és a lezárt PR-ek alapján. A kiadás definícióját JT hagyja jóvá. Ezt a fájlt az ügynök soha nem merge-eli automatikusan.

## Mi ez

A Társasest és a Páros est közös magyar játékklubja (Nexus 3.0), statikus kliens a GitHub Pages-en (`https://jtdevzero.github.io/tarsasest/`), külön kvíz Workerrel és külön Node-os Activity Live szobaszerverrel.

| Rész | Mi ez | Állapot |
|---|---|---|
| gyökér (`index.html`, `app.mjs`, `shared/`) | Nexus kezdőlap, katalógus (30 társas, 14 páros), Esttervező, Kvízaréna, Party Hub, Ultimate (10 játék), offline csomag | v3.0.0 kiadva (tag), README szerint „karbantartás” |
| `tarsas/` | Régi Társasest játékoldalak dokumentumadapterben (kvíz, Activity 18, Harry Potter, Mini Arcade stb.) | megőrzött, eredeti logikával |
| `paros/` | Régi Páros est oldal, jackpot | megőrzött |
| `backends/` | Kvíz Worker és HP-backend forrása | telepítés külön workflow-val (`quiz-worker.yml`) |
| `scripts/preview-club.mjs` + `shared/activity-live/` | Activity Live szobaszerver (Node, SQLite) | külön Node-szerver kell |

## Kiadás definíciója (vázlat, JT jóváhagyására vár)

- [x] A v3.0.0 forráskiadás megvan (GitHub Release), a CI a main ágon zöld (2026-12-12).
- [ ] A GitHub Pages kezdőlap és minden katalógusbelépő mobilon (390px), asztalon és TV-n (1920px) konzolhiba nélkül betölt.
- [ ] TV-n a kezdőlap, a katalógus, a Kvízaréna közös kijelzője és a Party Hub nyilakkal és Enterrel bejárható, a fókusz mindig látszik.
- [ ] A fő út működik élesben: kezdőlap → Játékok → helyi kvíz végig; Kvízaréna szoba TV-n → 2 telefon csatlakozik QR-ral/kóddal → parti → eredmény.
- [ ] Minden `localStorage`-hozzáférés try/catch-ben van, sérült vagy tiltott tárolóval is indul az app; a mentés → újratöltés → visszaolvasás működik.
- [ ] A páros személyes válaszok soha nem kerülnek web storage-ba (AGENTS.md szabály).
- [ ] A kvíz Worker éles és a kliens verziójával egyezik (`node scripts/check-live-quiz.mjs` sikeres a telepítés után).
- [ ] Nincs titok a kódban és a git-történetben; a Worker CORS-a és költségkorlátja ellenőrzött.
- [ ] ❓ JT döntése: az Activity Live (külön Node-szerver) része-e a kiadásnak, és ha igen, hol fut tartósan (a „Társasest élő szobaszerver telepítése” workflow 2026-12-12-én lefutott – ez erre vonatkozik?).
- [ ] ❓ JT döntése: kell-e fizikai iPhone/Android/TV próba (QR-olvasás, hang, teljes képernyő) a kiadás feltételeként. A kiadási jegyzet szerint még nem történt meg.

## Hátralévő lépések

Prioritás szerint (kritikus hiba → kiadást blokkoló hiányzó funkció → fontos hiba → csiszolás). Mindegyik egy PR-nyi feladat.

1. **[Ellenőrzés] Független QA a main ágra** (repo-qa): konzol, 390/1440/1920 nézet, TV-navigáció, tárolás, biztonsági kör (Worker CORS, nyitott proxy, XSS a kérdésbankból és a szobaüzenetekből). Ennek eredménye adja a valódi hibalistát.
2. **[Kiadást blokkoló] Élő szolgáltatás ellenőrzése** a Pages-en: a Party Hub és az Ultimate többtelefonos mód csak az új kvíz Workerrel működik; a kiadás előtti éles katalógus csak a közös kijelzőt és a szobalezárást jelezte (`docs/releases/v3.0.0.md`).
3. **[Kiadást blokkoló] TV-navigáció** a Nexus kezdőlapon és a közös kijelzőn (QA erősítse meg, hol hiányzik).
4. **[Fontos] Fizikai eszközös próba** jegyzőkönyve (JT vagy tesztelő): iPhone, Android, TV.
5. **[Csiszolás] Dokumentáció rendezése**: a README sok fázis-leírást tartalmaz (1.3–1.5, 1.6–2.0, Nexus, 3.0); egy rövid felhasználói és egy fejlesztői rész elég lenne.

## Ismert hibák

Még nincs független QA a v3.0.0 main ágra. A dokumentációból ismert korlátok:

- Fizikai iPhone/Android/Safari, képernyőolvasós kézi vizsgálat és valós hardveres hang/haptika nincs igazolva (`docs/phase-4/QA.md:44`, `docs/releases/v3.0.0.md`).
- Valós LCP/INP/CLS mérés nincs (`docs/phase-4/QA.md:45`).
- A régi játékoldalak (`tarsas/`, `paros/`) teljes offline működése nem garantált (README, 1.6–2.0).
- A #127 tartalmi ág (onismeret repó) nincs beolvasztva (`docs/phase-4/QA.md:43`).

## Utolsó QA-ítélet

Még nem futott független QA. Az első ítélet ennek a PR-nek a kommentjébe kerül.

## Mentett adatok formátuma

Ha ezek közül bármelyik kulcs vagy szerkezet megváltozik, a PR-t nem lehet automatikusan merge-elni.

### localStorage / web storage
| Kulcs | Mire | Hely |
|---|---|---|
| `tarsas.theme.v1` | téma (világos/sötét/színvilág) | `app.mjs`, `bootstrap.js`, `shared/runtime/ui.mjs` |
| `tarsasest.players.v1` | játékosnevek | `app.mjs`, `shared/runtime/local-quiz.mjs` |
| `tarsasest.feedback.club.v1` | hangjelzés/visszajelzés beállítás | `app.mjs`, `shared/runtime/ui.mjs` |
| `tarsasest.planner.v1` | Esttervező: terv, preferenciák, kedvencek, indításszám | `shared/runtime/planner.mjs` |
| `tarsasest.pair.names.v1` | páros nevek (válaszok NEM) | `shared/runtime/pair-base.mjs` |
| `tarsasest.quiz.run.v1`, `tarsasest.quiz.archive.v1.*` | helyi kvíz parti és archívum | `shared/core/quiz-session.mjs`, `save-index.mjs` |
| `tarsasest.quiz.online.v1` | online szoba visszacsatlakozás | `shared/core/room-client.mjs` |
| `tarsasest.activity.session.v1` | Activity Live szerep visszaadása | `shared/activity-live/live.mjs` |
| `tarsasest.import.v1.*` | adatátvételi napló | `shared/core/migration.mjs` |
| régi forráskulcsok (csak olvasás, importhoz): `tarsas.v1`, `tarsas.quiz.local(.v1)`, `tarsas.shared.*`, `paros.custom.v1`, `paros.preferences.v1`, `paros.favorite-games.v1` | migráció, az eredeti kulcsot nem törli | `shared/core/migration.mjs` |

A régi `tarsas/` és `paros/` oldalak saját kulcsai is érvényesek (pl. `tarsas.shared.activePlayer.v1`, `tarsas.shared.results.v1`).

### JSON-adatfájlok
- `data/` (kérdésbank: 5000-es alapkészlet és a 8915 kérdéses bővített bank), `migration/source-manifest.json`, `migration/patches.json`.

### Szervertárolás
- Kvíz Worker adatbázisa (meglévő séma, migrációs napló – ne töröld).
- Activity Live: `.data/activity.sqlite` (játékosnevek, feladványok, belépési kulcsok lenyomata; 24 órás lejárat).
