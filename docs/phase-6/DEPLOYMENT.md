# 6. fázis – kiadási terv, éles művelet nélkül

Frontend: `jtdevzero/tarsasest`, a meglévő kézi Pages-workflow. A GitHub adminisztráció 403-mal letiltotta a Pages bekapcsolását; a tulajdonosnak a Settings → Pages → Source: GitHub Actions beállítást kell elvégeznie. Ezután a pontos main commit sikeres CI-je után indítható a kiadás. Az eredeti `onismeret` oldalhoz nem kell hozzányúlni.

Backendcél: a már létező `appgprj_6b0c142de9588191abe81a532f5c2af1`, https://tarsasest-kozos-kviz.turcsi.chatgpt.site . A Sites olvasó lekérdezése megerősítette az aktív, public szolgáltatást és a tulajdonosi szerepet; a legutóbbi tárolt verzió száma 10. Ez nem jelenti új verzió telepítését. Nincs új Site vagy közönségváltás.

A repó [AGENTS.md](../../AGENTS.md) előírása: „Új éles backend-telepítés, hozzáférésváltás vagy adatvesztési művelet külön döntés.” Az új szerverváltozat itt helyi, tesztelt kiadási jelölt. A külön éles döntés előtt nem kérünk írási hitelesítést és nem módosítjuk a szolgáltatást.

## A bővítés

- A kompatibilis `apiVersion:2` mellett `features.displayHost` és `features.closeRoom` jelzi az új funkciókat.
- Csak az új, kifejezetten `hostRole:display` szobában kerül az opcionális kijelzőazonosító a verziózott `question_order` JSON-ba. Régi szoba/házigazda változatlan.
- `POST /api/rooms/:code/close`: játékosbearer és helyes hosttoken kell. A szoba befejezett státuszba kerül, a JSON lezárási időt kap; nincs sor- vagy válasz-/ponttörlés. A lezárt szoba olvasása 410, a hiteles ismételt lezárás idempotens. Késői írásokat állapot- és körfeltétel védi.
- Nincs új SQL-oszlop vagy migráció ebben a fázisban. Az eredeti `0002_api_limits` régi migráció változatlan; valódi staging előtt ellenőrizni kell, hogy a Site-on már alkalmazott migrációk és DB-kötés változatlanok.

## Engedélyezés után végzendő lépések

1. Friss `get_site` és verzió/provenance ellenőrzés; közönség, DB és az aktuális forrás mentése. Ha a jelenlegi konfiguráció eltér, előbb tisztázni kell; másik Site nem hozható létre.
2. A sikeres main commitból staging az eredeti `managed/stage.mjs` segítségével. A provenance már `jtdevzero/tarsasest`; a régi Site-azonosító és DB-kötés ellenőrzése megmarad. A helperhez szükséges ideiglenes forráshitelesítés kizárólag memóriában/hidden stdin-en kezelhető, nem repóban, fájlban, argumentumban vagy naplóban.
3. Az eredeti migrációk/journal változatlanságának ellenőrzése, csomagolt Worker és a 2/5/8-as protokolltesztek. A szintetikus `room-package.test.mjs` már ellenőrzi a staginget és a valóban összecsomagolt új szerepet/lezárást; ez nem a valódi Site telepítése.
4. A pontos pusholt Site-forráscommitból elkészített archívum mentése, ugyanazon public Site megfelelő telepítési művelete, eredmény ellenőrzése. Magán-hozzáférési titokkal vagy alternatív identitással nem helyettesíthető a barátok számára ténylegesen működő elérés.
5. Valódi böngészős health/catalog, CORS, host+vendég, TV-szerep, 15/30 mp, pontozás, lejárat, dupla válasz, tiltott körváltás, kapcsolatvesztés és lezárás. Ezután publikus frontend-kód/hash/cache és mobilos ellenőrzés.

## Visszaállítás

A DB-migráció nélküli kódfrissítés nem töröl korábbi adatot. Az új `displayHostId`/`closedAt` mezőkkel létrehozott szobák értelmezését visszaállításkor is meg kell őrizni a 24 órás élettartamukig; a régi parser vak visszatelepítése egy lezárt partit rendes végeredményként mutathatna. Hiba esetén előbb a funkciók hirdetését/létrehozását kell kikapcsoló kompatibilis javítás, nem adatbázistörlés.

## Megfigyelt elérési korlát

A külön, hitelesítés nélküli automatikus `GET /api/catalog` HTTP 403-at, `error code:1010` választ adott. A Sites metaadata public/active állapotot mutat. A megfigyelés nem bizonyítja, hogy minden felhasználói böngészőből elérhetetlen, de élő többtelefonos működést sem igazol. Nem változtatunk a közönségen, nem kerülünk meg CDN-/hozzáférési korlátot; a kiadás előtt ezt rendes, engedélyezett klienssel tisztázni kell.
