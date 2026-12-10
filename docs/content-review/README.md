# Társasest tartalmi átvétel és ellenőrzés

**A forrásbank auditjának állása (2026. december 10.):** 4186 tudáskérdés, 0 nyitott a tételes naplóban; 814 véleményszavazás megoldókulcs nélkül. A lenti fejezetek történeti állapotokat is tartalmaznak. Ez nem igazolja az éles kiadást vagy a fizikai eszköztesztet.

Az élő klub különálló repójába a [#127-es upstream audit](https://github.com/jtdevzero/onismeret/pull/127) 612 ellenőrzött átvételét alkalmaztuk a korábbi szöveg és opciók 612/612 pontos egyezése alapján. Nem lett áthúzva a teljes upstream módosításcsomag. A 318 tudáskvíz és 294 parti szavazás javítása a szövegre és választartalomra korlátozódott; az 5000 stabil ID, a sorrend, a korhatár, a nehézség, a kategória és a megoldásindex nem változott.

A kiadási javításokhoz hét további, forrással dokumentált tudáskérdés és két régi (100-as bankot érintő) pontosítás készült. A pontos szöveg és forrás a [javítási naplóban](release-corrections.json) van.

## Mi van ténylegesen ellenőrizve?

- A bank 4186 tudáskvíz és 814, megoldókulcs nélküli szavazás.
- A struktúraellenőrzés minden rekordot bejár. Az eddigi szövegnormalizáló vizsgálat nem mutat azonos tudáskérdésszöveget, de ez nem jelent szemantikai egyediséget: az előtagot lehántva 60 további azonos feladványpár azonosítható (35 beugrató, 25 találós). Ezek szerkesztése nyitott.
- A [korábbi rekordszintű napló](https://github.com/jtdevzero/onismeret/blob/abf1655749a9075f94fb349f478089fb9343ad67/docs/content-audit/question-review-ledger.jsonl) 3012 még igazolásra váró tudáskérdést rögzített. A mostani teszt ezekből 70 logikai feladatot és 60 karakterszámlálást újraszámol, hét további kérdéshez elsődleges forrást rögzítettünk. Így 2875 tudáskérdésnél marad nyitott a válasz bizonyítékának ellenőrzése. A számításos ellenőrzést nem számoljuk külső forrásellenőrzésnek.
- A valódi iPhone Safari / Android Chrome / TV és kisegítő technológiás elfogadási próba nincs kiváltva az automatizált tesztekkel.

A kiadás egyetlen adatbázis- vagy hozzáférési migrációt sem igényel. A régi Társasest másik repója és a különálló Páros Est forrása ehhez a célzott tartalmi átvételhez nem változott.

## Következő auditcsomag

A külön nyilvántartott 60 ismétlődő párból a későbbi példányokat új feladványra cseréltük: 35 beugratós/logikai és 25 nyelvi/figyelmi tételre. Az első példány, a stabil azonosító, a helyes válasz pozíciója és minden besorolás változatlan. A [rekordonkénti napló](duplicate-replacements.json) tartalmazza a korábbi és új szöveget, a változatlanul hagyott pártag azonosítóját és a megoldás indoklását. Ez megszünteti a felderített 60 előtagos ismétléspárt, nem igazolja, hogy a teljes bankban nincs más szemantikai átfedés. Az új, helyben indokolt 60 válasz után 2815 korábbi tudáskérdés marad bizonyítékra váró státuszban.

A [popkulturális átnézés](editorial-patch.json) 194 tételnél a felcserélt szereplő–műsor, játék–karakter vagy alkotó–mű irányt tisztázza, a meglévő opciók és válaszkulcsok megőrzésével; ez a 194 nem számít tényellenőrzöttnek. Nyolc további, forrással ellenőrzött kérdésben a feladat szövegét pontosítottuk, hogy csak egy opció lehessen helyes (Macskafogó, Mézga család, Minecraft és Half-Life). Ezekkel az igazoltan nyitott tételek száma 2807, a teljes bank további ellenőrzése folytatódik.

## 01. válaszellenőrzési csomag

A [tételes naplóban](answer-evidence-01.json) 92 korábban függő tudáskérdés kapott igazolást: 42 ellenőrizhető levezetést és 50 forrást. Az igazolás az aktuális kérdésszöveghez, a négy választási lehetőséghez és a válaszindexhez kötött. Tizenkét kérdésnél előbb egyértelműsítettük a megfogalmazást; a válaszlehetőségek, a helyes válaszok indexei, az azonosítók és a sorrend változatlanok. Négy jelzett, továbbra is nyitott kérdés nem része a 92-nek.

A 4186 tudáskérdésből a mostani csomag után 2715 válasz igazolása van még nyitva. A 814 pontozás nélküli szavazás nem szerepel ebben a számításban.

## 02. válaszellenőrzési csomag

A [tételes napló](answer-evidence-02.json) 21 fizika tudáskérdés jelenlegi szövegét, négy opcióját és válaszkulcsát igazolja. A kérdésbank ebben a csomagban változatlan. Három fizika- és két irodalomkérdés további ellenőrzést vagy pontosítást igényel; ezek nem szerepelnek a 21-ben. A csomaggal 2694 tudáskérdés marad nyitva.

## 03. válaszellenőrzési csomag

A [tételes napló](answer-evidence-03.json) 10 csillagászati és két irodalmi választ igazol. Négy kérdés megfogalmazását pontosítottuk; a válaszlehetőségek, a válaszkulcsok és az ID-k változatlanok. A három szemantikai ismétléspár későbbi példányát nem számoltuk lezártnak. A csomag után 2682 tudáskérdés marad nyitva.

## 04. válaszellenőrzési csomag (teljes maradék)

A [tételes napló](answer-evidence-04.json) a 03. csomag után nyitva maradt mind a 2682 tudáskérdést tartalmazza; a szavazások nincsenek benne. A kiinduló darabszámot a feltöltött upstream ledgerből (sha256 egyezik) számoltuk újra: 3012 függő tételből 297 korábban lezárt (130 visszaszámolt, 7 + 8 forrásolt, 60 kicserélt, 92 az 01-ből), és a ledger óta egyetlen már igazolt tétel szövege sem változott.

| | darab |
|---|---|
| igazolt (verified) | 2518 |
| javított (corrected) | 77 |
| nyitott (open) | 87 |
| – ebből levezetés (deterministic) | 75 |
| – ebből forrás (source) | 2520 |

Minden rekord az aktuális kérdésszöveghez, a négy opcióhoz és a kulcshoz kötött (`tarsas/kozos-kviz/answer-evidence-04.test.mjs`). A javítások 77 rekordot érintenek: többségük kétértelmű kérdés pontosítása változatlan kulccsal (pl. az Oscar-gála éve, a Star Wars „első” része), három esetben kulcs- vagy opciócsere (Nemo-film, zászló, Grimm-mese), öt esetben az „Edward Ollókezű” hibás cím javítása „Ollókezű Edward”-ra. Az ID-k, a sorrend és a kategóriák változatlanok; az offline gyorsítótár v79.

**Forrásminőség, őszintén.** A bizonyítékok jelentős része Wikipédia-szintű forrás: angol Wikipédia (ügynöki WebFetch), a magyar Wikipédia helyi mentése (`scripts/wp.py`, dumps.wikimedia.org, letöltve 2026-12-04) és Wikidata-állítás (`scripts/wikidata_evidence.py`, `scripts/wd.py`). Ahol elérhető volt, hivatalos vagy elsődleges forrást használtunk (Britannica, Nobelprize.org, oscars.org, MEK, intézményi oldalak). A Wikidata- és huwiki-rekordok `method` mezője jelöli a módszert, és az eszközökkel újrafuttathatók. A zöld teszt a technikai épséget igazolja, nem a válaszok helyességét.

**Nyitott tételek (87).** Egy utókörben mind a 30 kétértelmű, hibás feltevésű vagy időfüggő tételt bizonyítható átírással vagy opciócserével lezártuk (pl. Fábry/Friderikusz – Legyen Ön is milliomos!, spanyol–portugál, Merkúr–Vénusz, Dumaszínház/Showder Klub, Élősködők, Gollam). A maradék 87 nyitott tételnél nem találtunk hibát, csak a helyi magyar Wikipédia-mentés és a Wikidata nem igazolja az állítást (főleg logóleírások, angol szójelentések, egyes „furcsa tények”); okuk tételenként a `missing` mezőben. A teljes válaszellenőrzés tehát **nem** kész: 87 tudáskérdés maradt nyitva.

A munkacsomagok (átfedésmentes ID-listák, tételenkénti eredmény, ügynöki útmutató, validátor) az [`answer-evidence-04-progress/`](answer-evidence-04-progress/) mappában vannak (az ügynöki útmutató és a csomagnevek a munka közbeni „02” munkanevet viselik); a `scripts/merge-answer-evidence.py` ezekből állítja elő a naplót és vezeti át a javításokat.

### 04. csomag – 2026. december 5-i forrásellenőrzés

Az eredetileg 87 nyitott tudáskérdésből négy meglévő válaszhoz került elsődleges bizonyíték: „bonjour” (Académie française), Coco (Pixar), Mitsubishi és Opel (a gyártók). A szöveg, a négy opció és a helyes válaszindex változatlan. A [külön utóellenőrzési napló](answer-evidence-04-followup-20261205.json) tételeit az eredeti csomaghoz számítva 2522 igazolt, 77 javított és **83 nyitott** rekord marad; a fenti táblázat a beolvasztáskori állapotot mutatja. A játék kérdésbankja és az éles kiadás nem változik ebben az ellenőrzésben.

### 04. csomag – 2026. december 6-i forrásellenőrzés

A [második utóellenőrzési napló](answer-evidence-04-followup-20261206.json) további 9 meglévő választ igazol intézményi vagy elsődleges forrással. A két utóellenőrzést együtt számítva **74 nyitott** tudáskérdés marad. A kérdések, az opciók és a válaszkulcs változatlanok. A tartalmi átfedésre gyanús második kolibri- és flamingótétel nem része a 9-nek.

### 04. csomag – 2026. december 7-i logóellenőrzés

A [harmadik utóellenőrzési napló](answer-evidence-04-followup-20261207.json) kilenc meglévő logókérdés válaszát erősíti meg a márkák saját arculati anyagaival vagy hivatalos leírásaival. A három utóellenőrzés után **65 nyitott** tudáskérdés marad. A játékbeli szöveg, opciók és válaszkulcs nem változtak.

### 04. csomag – 2026. december 7-i popkultúra-ellenőrzés

[A negyedik utóellenőrzési napló](answer-evidence-04-followup-20261207-pop.json) hét meglévő tudáskérdés válaszához ad hivatalos műsor-, kiadói vagy intézményi forrást. Az ellenőrzés után **58 nyitott** tudáskérdés marad. A játékbeli szöveg, opciók és válaszkulcs nem változtak. A Letterman-, Ken Jeong- és Blinky-tétel fordított irányú kérdéspárja nem része a hetes csomagnak.

### 04. csomag – 2026. december 7-i természettudományi ellenőrzés

Az [ötödik utóellenőrzési napló](answer-evidence-04-followup-20261207-nature.json) hat meglévő tudáskérdés válaszához ad intézményi vagy elsődleges forrást. Az ellenőrzés után **52 nyitott** tudáskérdés marad. A játékbeli szöveg, opciók és válaszkulcs nem változtak. A hasonló bőr-, polip- és vombatkérdések másik megfogalmazását ez a csomag nem zárja le.

### 04. csomag – 2026. december 7-i vegyes ellenőrzés

A [hatodik utóellenőrzési napló](answer-evidence-04-followup-20261207-mixed.json) két fordítás, a medúza anatómiája és a Kleopátra-idővonal válaszát igazolja. Utóbbinál a források évszámait is összevetettük. Az ellenőrzés után **48 nyitott** tudáskérdés marad. A játékbeli szöveg, opciók és válaszkulcs nem változtak.

### 04. csomag – 2026. december 8-i jelképelemzés

[A hetedik utóellenőrzési napló](answer-evidence-04-followup-20261208-symbols.json) három emblémát és a kettőskereszt elnevezését igazolja eredeti arculati anyaggal vagy nyelvészeti kiadvánnyal. Az ellenőrzés után **44 nyitott** tudáskérdés marad. A játékbeli szöveg, opciók és válaszkulcs nem változtak.

### 04. csomag – 2026. december 8-i digitális retró ellenőrzés

[A nyolcadik utóellenőrzési napló](answer-evidence-04-followup-20261208-retro.json) két emblémát és az ICQ, illetve a Vine egy-egy oda-vissza kérdéspárját igazolja. Ez hat banktétel, nem hat külön tény. Az ellenőrzés után **38 nyitott** tudáskérdés marad. A játékbeli szöveg, opciók és válaszkulcs nem változtak.

### 04. csomag – 2026. december 8-i popkultúra és retró ellenőrzés

[A kilencedik utóellenőrzési napló](answer-evidence-04-followup-20261208-person.json) hat meglévő kérdést igazol: két oda-vissza kérdéspárt és két másik popkulturális tételt. Az ellenőrzés után **32 nyitott** tudáskérdés marad. A játékbeli szöveg, opciók és válaszkulcs nem változtak.

### 04. csomag – 2026. december 8-i filmes ellenőrzés

[A tizedik utóellenőrzési napló](answer-evidence-04-followup-20261208-screen.json) Groot magyar mondatát és a Universal forgó földgömbös emblémáját igazolja. Az ellenőrzés után **30 nyitott** tudáskérdés marad. A játékbeli szöveg, opciók és válaszkulcs nem változtak.

### 04. csomag – 2026. december 9-i kérdéspontosítások

[A javítási napló](answer-evidence-04-corrections-20261209.json) az Eiffel-torony hőtágulását, az A minden6ó magyar címét, az IBM emblémáját és David Letterman Netflix-műsorát pontosítja. Az eredeti szöveg és opciók megmaradnak a naplóban; a játékban négy szöveg és egy válaszlehetőség változott, a helyes válaszok indexe nem. **26 nyitott** tudáskérdés marad.

### 04. csomag – 2026. december 9-i második javítás

[A javítási napló](answer-evidence-04-corrections-20261209-am.json) hat tételt pontosít: Rapunzel, a Csizmás kandúr első Shrek-szereplése, a DeLorean, a Belo embléma, az ujjak száma és a Mustang-jelvény. A kérdések azonosítója és a helyes válaszok indexe változatlan. **20 nyitott** tudáskérdés marad.

### 04. csomag – 2026. december 9-i harmadik javítás

[A javítási napló](answer-evidence-04-corrections-20261209-noon.json) a lepkék ízérzékelését, a zsiráf nyelvének színét, a cápák fejlődési vonalát, a Firefox ikonját és a Guinness időzónarekordját pontosítja. A kérdések azonosítója és a helyes válaszok indexe változatlan. **15 nyitott** tudáskérdés marad.

### 04. csomag – 2026. december 9-i negyedik javítás

[A javítási napló](answer-evidence-04-corrections-20261209-pm.json) a Cavendish banánfajtát, a Backrub keresőt, Alice és a Fehér Nyúl történetét, a Honda H-jelvényét és a gönci barackpálinka alapanyagát köti közvetlen forráshoz. A kérdések azonosítója és a helyes válaszok indexe változatlan. **10 nyitott** tudáskérdés marad.

### 04. csomag – 2026. december 10-i természetismereti javítás

[A javítási napló](answer-evidence-04-corrections-20261210-nature.json) öt ismétlődő tényt külön, forrásolt kérdéssel vált fel: kubai méhkolibri, vombaterszény, polip tapadókorongjai, felhám és flamingóbegytej. Az azonosító, a kategória, az opciók sorrendje és a helyes válasz indexe változatlan. **5 nyitott** tudáskérdés marad.

### 04. csomag – 2026. december 10-i záró javítás

[A záró napló](answer-evidence-04-corrections-20261210-final.json) négy digitális témájú kérdést közvetlen forráshoz köt, és egy igazolhatatlan szóvicc helyére kiszámítható feladványt tesz. Az auditnaplóban **0 nyitott** tudáskérdés marad: 4186 tudáskérdés, valamint 814 véleményszavazás helyes válasz nélkül. A módszert és a forrásokat a tételes naplók rögzítik; nem minden hivatkozás elsődleges. A változás nem éles kiadás.
