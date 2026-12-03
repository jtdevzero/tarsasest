# Társasest tartalmi átvétel és ellenőrzés

Az élő klub különálló repójába a [#127-es upstream audit](https://github.com/jtdevzero/onismeret/pull/127) 612 ellenőrzött átvételét alkalmaztuk a korábbi szöveg és opciók 612/612 pontos egyezése alapján. Nem lett áthúzva a teljes upstream módosításcsomag. A 318 tudáskvíz és 294 parti szavazás javítása a szövegre és választartalomra korlátozódott; az 5000 stabil ID, a sorrend, a korhatár, a nehézség, a kategória és a megoldásindex nem változott.

A kiadási javításokhoz hét további, forrással dokumentált tudáskérdés és két régi (100-as bankot érintő) pontosítás készült. A pontos szöveg és forrás a [javítási naplóban](release-corrections.json) van.

## Mi van ténylegesen ellenőrizve?

- A bank 4186 tudáskvíz és 814, megoldókulcs nélküli szavazás.
- A struktúraellenőrzés minden rekordot bejár. Az eddigi szövegnormalizáló vizsgálat nem mutat azonos tudáskérdésszöveget, de ez nem jelent szemantikai egyediséget: az előtagot lehántva 60 további azonos feladványpár azonosítható (35 beugrató, 25 találós). Ezek szerkesztése nyitott.
- A [korábbi rekordszintű napló](https://github.com/jtdevzero/onismeret/blob/abf1655749a9075f94fb349f478089fb9343ad67/docs/content-audit/question-review-ledger.jsonl) 3012 még igazolásra váró tudáskérdést rögzített. A mostani teszt ezekből 70 logikai feladatot és 60 karakterszámlálást újraszámol, hét további kérdéshez elsődleges forrást rögzítettünk. Így 2875 tudáskérdésnél marad nyitott a válasz bizonyítékának ellenőrzése. A számításos ellenőrzést nem számoljuk külső forrásellenőrzésnek.
- A valódi iPhone Safari / Android Chrome / TV és kisegítő technológiás elfogadási próba nincs kiváltva az automatizált tesztekkel.

A kiadás egyetlen adatbázis- vagy hozzáférési migrációt sem igényel. A régi Társasest másik repója és a különálló Páros Est forrása ehhez a célzott tartalmi átvételhez nem változott.
