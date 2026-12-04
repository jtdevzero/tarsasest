# Társasest tartalmi átvétel és ellenőrzés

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

## 04. válaszellenőrzési csomag

A [tételes napló](answer-evidence-04.json) 73 fővárosos kvízválaszt igazol az ENSZ Demográfiai évkönyve alapján, külön oldalszámmal és az országhoz tartozó forrássorral. A kérdésbank változatlan. Tizenegy további kérdés egyelőre nyitott: ismétlés, pontosítandó megfogalmazás vagy külön forrás szükséges. A csomaggal 2609 tudáskérdés marad nyitva.
