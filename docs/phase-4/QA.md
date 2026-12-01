# 4. fázis — valódi eredmények és kiadási kapuk

## Hatókör és státusz

Az önálló forrásátemelés és az új közös belépő helyben implementált. Ez nem az összes játék újraírása: a régi körök teljes dokumentumadapterben működnek. A GitHub-repólétrehozás blokkolt (`createRepository`, integrációs jogosultság), ezért remote push, új GitHub CI-futás és új Pages-publikálás nincs késznek jelölve.

A főrepóból átemelt **296 fájl** és a külön HP-forrásból átemelt **12 fájl** SHA-256 szerint ellenőrzött. A két tesztjavítás és a korábbi SVG-audit két dokumentációs pontosítása a `migration/patches.json` négy dokumentált eltérése. A forrás-main `8bc797da6ee6976587e1d5e536f011eeaa8f548f`.

## Sikeres ellenőrzések

| Parancs / vizsgálat | Eredmény |
|---|---|
| `python3 scripts/verify-import.py` | 296 + 12 fájl, 4 nyilvántartott eltérés; sikeres |
| `npm run build` | A statikus build a fontlicenceket is viszi; backend, node_modules és tesztkönyvtár nem része a webbuildnek |
| `npm test` | 10 teszt: közös mag és három base pathos build; sikeres |
| Base path | `/`, `/tarsasest/`, `/onismeret/`; minden megőrzött belépő és külön PWA-scope megmarad |
| `npm run test:legacy` | 28 társas regresszió + 6 új játéklogika + 69 Activity-eset + 45 kvíz/backend eset; sikeres |
| `npm run test:hp:server` | 6 valódi SQLite-os szerverteszt, köztük egyszeri válasz, határidő, jogosultság és konkurens csatlakozás; sikeres |
| `npm run test:hp` | 3 teszt, 0 kihagyás; külön eredetű valós lokális API-val több kliens, visszacsatlakozás, pontozás és egyéni kvíz; sikeres |
| `npm run test:paros` | Tartalmi/játékmagtesztek, 334 funkcionális, 72 jackpot-böngészős és 60 a11y ellenőrzés; sikeres |
| Közös keret böngészős mátrixa | 112 elrendezés, 28 axe vizsgálat, 0 észlelt automatikus sértés a 320/375/390/430/768/1024/1440 és fekvő 844 px nézetekben, két témával |
| Közös keret működési utak | Keresés, kombinált szűrés, üres találat, névsor/téma újratöltése, ismételt import, titok-kizárás, billentyűzetes ugrás, ismételt véletlen játék és HP-visszalink; sikeres |
| QA-01 képes kvíz és feedback | Rögzített idővel 7,5/30 mp = 750 pont, végén 3000/fő; kétfős képes kör, hangnémítás, Web Audio/rezgési hívás, látható robbanás és hibás kép újrapróbálása; sikeres |
| SVG/CSV | 20 eredeti + 14 új SVG érvényes XML; CSV 5000 rekorddal és 5000 stabil ID-val, a forrásbankból generálva |
| Titkos forrás/adat | Nincs token, `.env`, valódi adatbázis vagy személyes munkamenet az átadási körben |

A `tests/framework/browser.cjs` a teljes mátrix mellett külön késői import/útvonalváltást, magyar hibás-JSON jelzést és szimulált tárhelyhibát is vizsgál. A kártyák 16:10 arányára saját regressziós feltétel került a vizuális átnézés után. A végső futás gépi naplója az átadási ellenőrzési riportban szerepel.

Az eredeti HP-böngészőteszt első, korábban nem futtatott teljes próbája pollingos újratöltésnél időzített ki; a teszt konkrét DOM/phase feltételre vár, `networkidle` helyett. A backend pontozását, jogosultságát és határidejét nem lazítottuk. A forrás wrapper-válasz csak általános belső hibát mutat; valós titok vagy válasz nem került hibanaplóba.

## Adatok és tartalom

Az eredeti MJS-bank változatlan. A CSV forráshű export: **4186 tudáskvíz-rekord + 814 szavazókártya**. Ez nem 5000 külön tudáskérdés és nem 5000 önálló kvíz. A korábbi tisztítás 4106 külön tudáskérdés-szöveget talált; új teljes szerkesztői/tényellenőrzés ebben a fázisban nem történt. A további 8 képes kérdés és a régi összeállítások külön megőrzöttek. A felnőtt jelölés és a szavazási típus nem lett összemosva.

Az átvevő csak név/téma/helyi kvíz és külön opt-in két páros tár adatát ismeri. Az export nem tartalmaz `tarsas.run.v1` titkos szerepet, online tokent vagy privát páros körválaszt. A validált import új kulcson marad; a tényleges új játékmaghoz történő helyreállítás következő fázis, nem rejtett visszaírás régi kulcsokba.

## Korlátok és következő feladatok

- GitHub: új nyilvános, üres repó létrehozása és integrációs írásjog kell a feltöltéshez. A cél neve `jtdevzero/tarsasest`.
- Új éles URL, GitHub Pages konfigurálás és az új repó CI-jének sikeressége még nem bizonyított. A régi éles oldalak és háttérszolgáltatások változatlanok.
- A szerződésdeklarációkhoz nincs lefuttatott TypeScript-fordító; nincs Vite/React vagy új runtime-függőség. A JS-magok tényleges viselkedését tesztek ellenőrzik.
- A közös import első adapterkészlete/archívuma kész, az összes régi mentéstípus végleges migrációja nincs kész. Eredmények, szövegalapú jelölések és Kódnevek külön megfeleltetési munkát kívánnak; a régi játékok saját tárhelye közben használható.
- Az új kvíz/páros körképernyők, a backend nem versenyzői TV-szerepe és explicit szobalezárása nyitott. A #127 tartalmi ágat nem olvasztottuk be.
- Fizikai iPhone/Android/Safari, screen reader teljes kézi vizsgálat és valós hardveres haptika/hang nincs igazolva. A böngészős rezgési hívás megfigyelése nem készülékes rezgésteszt.
- Nincs új LCP/INP/CLS mérés vagy terhelésteszt. A forrásfájlok mérete és a helyi teszt futási ideje nem ilyen teljesítménymérés.

## Átadási státusz

**Helyben:** implementált és tesztelt első közös keret, megőrzött játékforrások, új Git-repó és verziózott átadási csomag. **GitHub:** a repólétrehozás blokkolt; feltöltés és publikálás nem történt. **Éles átállás:** nem történt. A 4. fázis nem minősül teljesen lezárt kiadásnak, amíg ezek és az új szerződések fennmaradó bekötései hiányoznak.
