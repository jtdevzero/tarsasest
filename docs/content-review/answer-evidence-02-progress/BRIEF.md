# Társasest – 02. válaszellenőrzési csomag: ügynöki útmutató

Egy átfedésmentes csomag tudáskérdéseit ellenőrzöd: `/home/claude/work/packages/<CSOMAG>/input.json`.
A kérdésbankot NEM szerkeszted, a repóhoz NEM nyúlsz, nem commitolsz. Kizárólag a saját
`/home/claude/work/packages/<CSOMAG>/results.jsonl` fájlodba írsz (hozzáfűzéssel).

## Folytathatóság
- Indulás előtt olvasd be a `results.jsonl`-t; a benne már szereplő ID-kat hagyd ki.
- Legfeljebb 5–10 tételenként fűzd hozzá az eredményt (egy sor = egy JSON objektum, UTF-8).
  Soha ne írd felül a fájlt, ne törölj belőle.
- A végén futtasd: `python3 -I /home/claude/work/validate.py <CSOMAG>` és javítsd a jelzett sorokat
  úgy, hogy a hibás sor helyett ugyanarra az ID-ra egy új, helyes sort fűzöl hozzá (a későbbi sor érvényes).

## Mi számít bizonyítéknak
- Csak az, amit te magad WebFetch-csel megnyitott oldalon ténylegesen olvastál. Keresőtalálat kivonata
  (WebSearch snippet) és a saját/modell emlékezete NEM bizonyíték – a kereső csak az oldal megtalálására való.
- Forrássorrend: hivatalos/elsődleges (szervezet, kiadó, stúdió, műsorszolgáltató, előadó hivatalos oldala,
  szabályzat, nemzeti könyvtár/archívum, NASA, BIPM, IUPAC, CIA World Factbook, Britannica, Nobelprize.org,
  oscars.org, AFI Catalog, BFI, NFI, MEK/OSZK, kormányzati oldal) > rangos referenciamű > Wikipédia.
  Wikipédiát csak akkor használj, ha jobb forrást nem találtál és a tény nem vitatott; ilyenkor a `reason`-ben jelezd.
  Vitatott/bizonytalan ténynél kell egy második, független forrás is.
- Egy forrásoldal több tételt is igazolhat (pl. egy fővároslista, egy szereposztás), de minden tételnél külön
  rögzítsd, hogy az adott oldal pontosan mit állít az adott kérdésről (`evidence[].supports`).
- Időfüggő kérdésnél (rekord, aktuális tisztség, „legnagyobb”, népesség, legújabb stb.) add meg a
  `referenceDate`-et (milyen időpontra érvényes az állítás), és ha a kérdés nem rögzíti az időpontot és
  a válasz változhat, hagyd nyitva vagy javasolj időponttal pontosított szöveget.

## Minden tételnél
1. Vizsgáld meg MIND A NÉGY opciót: a kulcsolt válasz igaz-e, és a másik három biztosan hamis-e
   (pl. másik színész is játszotta a szerepet, a dal feldolgozása is ismert, több ország is jó, egy disztraktor
   is „kötődik” a fogalomhoz). Pontosan egy opció lehet helyes.
2. Ha a kulcs és a három rossz opció is igazolt → `status: "verified"`.
3. Ha bizonyíthatóan hibás a kulcs és a négy opció közül pontosan egy másik a helyes → `status: "corrected"`,
   `newCorrect` = az új index, forrással. Ha a kérdésszöveg kétértelmű, javasolhatsz `newText`-et, de csak akkor
   `corrected`, ha az új szövegre is van bizonyíték és vele pontosan egy opció helyes. Az opciókat
   (`newChoices`) csak végső esetben, igazolt hiba miatt módosítsd; ilyenkor mind a négy legyen különböző.
   A kategóriát, ID-t, sorrendet ne változtasd.
4. Ha nincs elég bizonyíték, több válasz is védhető, vagy a javításhoz nincs igazolt új szöveg →
   `status: "open"` és a `missing` mezőben írd le, mi hiányzik / miért kétértelmű.
5. Matematikai, logikai, mértékegység, karakterszámlálás, naptár típusú kérdést (`kind: "deterministic"`)
   ellenőrizz levezetéssel; ahol lehet, futtass ténylegesen egy python3 számítást, és a `derivation` mezőbe írd a
   levezetést / a lefuttatott kifejezést és eredményét. Ilyenkor `sources: []`.

## Sorformátum (minden mező kötelező, ha nincs jelölve másként)
```json
{"id":"q-…","status":"verified|corrected|open","kind":"source|deterministic",
 "text":"<a kérdés pontos jelenlegi szövege, változatlanul az input.json-ból>",
 "choices":["<pontosan az input négy opciója>"],"oldCorrect":0,
 "newCorrect":0,                      // verified/open esetén = oldCorrect
 "newText":"…",                       // csak ha szöveget javasolsz
 "newChoices":["…"],                  // csak ha opciót kell cserélni (ritka)
 "reason":"Magyarul: miért helyes a kulcs ÉS miért hibás a másik három (vagy mi a hiba).",
 "sources":["https://…"],             // source esetén ≥1, deterministic esetén []
 "evidence":[{"url":"https://…","supports":"az oldal konkrét állítása erről a tételről"}],
 "derivation":"…",                    // deterministic esetén kötelező
 "referenceDate":"YYYY-MM-DD",        // időfüggő tételnél
 "missing":"…",                       // open esetén kötelező
 "checkedOn":"2026-12-03"}
```
Minden URL https legyen és olyan oldal, amit ténylegesen megnyitottál.

## Hatékonyság
- Csoportosítsd a tételeket témánként, és keress olyan forrást, amely egyszerre sokat igazol.
- A WebFetch promptot célzottan fogalmazd (pl. „List the cast and which actor plays Aragorn; does Sean Bean play
  Aragorn?”), hogy a disztraktorokat is ellenőrizni tudd.
- Ne állj meg félúton: a csomag összes tételére legyen sor (verified/corrected/open). Ha egy tételt nem tudsz
  igazolni, inkább `open`, mint gyenge bizonyíték.
- A végén röviden jelentsd: hány verified / corrected / open, és a validátor kimenetét.

## Kiegészítés (2026-12-04, folytatáshoz)
- **Mit dolgozz fel:** azokat az ID-kat, amelyek nincsenek a results.jsonl-ben, ÉS azokat, amelyeknek a legutolsó sora `open`, de csak keret/limit/elérhetetlenség miatt (nem tartalmi kétértelműség miatt). A valódi tartalmi okkal nyitott tételekhez ne nyúlj.
- **Keretkímélés:** a WebSearch-keret kimerülhet. URL-t közvetlenül is megnyithatsz WebFetch-csel, ha az nyilvánvaló (pl. https://en.wikipedia.org/wiki/<Cím>, https://www.britannica.com/...). Ha a WebFetch RATE_LIMIT/5 órás limitet jelez, ne írj `open` sort, egyszerűen állj meg és jelentsd az első feldolgozatlan ID-t.
- **Magyar cím/név:** a hu.wikipedia gyakran nem érhető el. A magyar forgalmazási címet vagy szereplőnevet igazoló oldal (pl. NFI/filmarchiv, port.hu, mafab, műsorszolgáltató, sajtócikk, wikiwand hu-tükör) kell. Ha a kérdés helyessége a magyar névalakon múlik és ezt nem tudod igazolni, a státusz `open`, nem `verified`.
- **Disztraktorok:** a `verified` feltétele, hogy a három rossz opció kizárása is a megnyitott oldalakon alapuljon (pl. a szereposztás/szerzőség/lista nem tartalmazza őket). Ha egy disztraktor kizárására nincs bizonyíték és az ésszerűen kétséges lehet, `open`.
- Segédszkriptet csak a saját /tmp/<csomag>/ könyvtáradba írj.

## Kiegészítés 2 (2026-12-04 este): Wikidata elsőként
- A WebFetch-keret szűkös, ezért **elsőként a Wikidata-segédet használd** (shellből, keret nélkül, cache-elve):
  - `python3 -I /home/claude/tarsasest/scripts/wd.py find "Titanic" "James Cameron"` → QID-k (pontos hu/en címke/alias) leírással
  - `python3 -I /home/claude/tarsasest/scripts/wd.py claims Q44578 P57 P161` → állítások (rendező, szereposztás stb.)
  - `python3 -I /home/claude/tarsasest/scripts/wd.py links Q1,Q2 Q3,Q4` → közvetlen kapcsolatok
  - `python3 -I /home/claude/tarsasest/scripts/wd.py sparql "SELECT ..."` → bármilyen lekérdezés (pl. születési dátum P569, főváros P36, előadó P175, szerző P50, gyártó P176, díj P166, népesség P1082 időponttal)
- Wikidata-bizonyíték rögzítése: `sources` = az érintett elemek URL-je (https://www.wikidata.org/wiki/Qxxx), `evidence[].supports` = az állítás pontosan (pl. „Titanic (Q44578) –director (P57)→ James Cameron (Q42574)”), a `reason`-ben írd: „Wikidata (lekérdezve 2026-12-04)”, és add hozzá: `"method":"wikidata-sparql"`. A disztraktorokat is ellenőrizd: a feloldott elemük ne szerepeljen az adott állításban (pl. nincs a P161 listában).
- A Wikidata közösségi forrás (Wikipédia-szintű). Vitatott, időfüggő vagy „legnagyobb/első” típusú állításnál kell mellé független forrás (WebFetch), vagy `open`.
- Magyar címkénél (hu label) jelezd, ha csak a Wikidata hu címkéje igazolja a magyar névalakot; ha a válasz kizárólag ezen múlik és a címke nem egyezik pontosan, `open`.
- Ami Wikidatában nem található (találós, asszociációs, logóleírás, furcsa tény), arra WebFetch, takarékosan.
