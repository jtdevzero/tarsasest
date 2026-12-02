# Társasest · önálló repó

A Társasest és Páros est külön fejleszthető, magyar nyelvű játékklubja. Az új közös belépő és katalógus mellett az 5. fázisban saját helyi kvíz, Közelebb hozzád és Flörtradar alapjáték működik. A többi játék megőrzött dokumentumadapterben indul.

**GitHub-cél:** `jtdevzero/tarsasest`, a felhasználó döntése alapján nyilvános. A kezdeti `createRepository` elutasítás után a felhasználó által létrehozott repó elérhetővé vált. A forrás és a tesztek feltölthetők; a repó megléte önmagában nem éles alkalmazás vagy sikeres CI bizonyítéka.

## Mi működik ebben a fázisban?

- Új közös kezdőlap és katalógus: 20 társas játék, 14 páros játék és külön Kvízaréna.
- Ékezetfüggetlen keresés, létszám/idő/nehézség/korhatár/kapcsolat szűrők, üres állapot, világos és sötét nézet, külön keretes névsor.
- A megőrzött játékok pontos saját útvonala nyílik meg, teljes dokumentumváltással. A két globális játékállapot nem töltődik egymásra.
- A meglévő játékok és 5000 rekordos kvízbank megőrzött forrása. A 20 társasjáték-borító változatlan; 14 új, kis méretű saját SVG párosborító.
- Ellenőrzött adatátvételi csomag nevekhez, témához, helyi kvíz v1/v2/v3 mentésekhez; külön hozzájárulással két páros opt-in tárhoz. Az eredeti kulcsok megmaradnak, az ismételt import nem dupláz.
- Külön HP-backend forrás és helyi SQLite-os teszt, a korábban kimaradt böngészős integráció bevonásához.

- Natív helyi kvíz: 15/30 másodperc, legfeljebb 1000 időarányos pont, képfelismerés, külön 18+ szavazás, mentés és konkrét importált v1/v2/v3 parti folytatása. Régi parti régi pontszabállyal folytatódik.
- Két páros alapjáték 48–48 forráshű lappal: fokozatos beszélgetés és két teljes titkos válaszblokk. Privát válasz/eredmény csak RAM, háttérbe lépéskor letakarva.
- Verziózott, scope-hoz kötött natív offline-csomag. Az aktív lapot frissítés nem tölti újra. A teljes letöltésről külön állapotjelzés tájékoztat.

**Az átállás még nem teljes:** a további páros csomagok és kártyajelölések a megőrzött teljes alkalmazásban érhetők el. A többtelefonos kvíz továbbra is az eredeti online adaptert és szervert használja; új backend nincs telepítve. Az új repo CI- és publikálási státuszát a fázisnyilvántartás rögzíti. Lásd az [5. fázis nyilvántartását](docs/phase-5/ROADMAP.md).

Az új online kliens forrása a 6. fázisban elkészült: közvetlen kódos csatlakozás, avatarok, lobby, telefonos kérdés/ranglista és képességjelzett TV-szerep. A meglévő éles backend új funkciói még nem telepítettek. A régi API-n a TV-adapter megmarad; az elérést ténylegesen ellenőrizni kell. [6. fázis állapota és kiadási terv](docs/phase-6/ROADMAP.md).

## Futtatás

Node.js 24 és Python 3 szükséges. A két meglévő devfüggőség Playwright 1.63.0 és axe-core 4.10.2; új runtime-csomag nincs.

```sh
npm ci
npx playwright install chromium
npm run build
npm start
```

Az előnézet a buildet szolgálja ki a 3000-es porton. `npm run build -- --...` helyett a Python-build kapcsolói közvetlenül használhatók:

```sh
python3 scripts/build.py --base /tarsasest/
python3 scripts/build.py --base /onismeret/ --out /tmp/tarsasest-base-proof
```

A frontend relatív modulútvonalai mindkét projekt-prefixen és a `/` gyökéren is működnek. A régi `/tarsas/`, `/paros/` és játékalútvonalak megmaradnak az új repo gyökeréhez képest. A build csak a konkrét régi GitHub Pages visszahivatkozást teszi prefixfüggetlen, relatív hivatkozássá; a meglévő API-origin változatlan.

## Ellenőrzés

```sh
python3 scripts/verify-import.py
npm test
npm run test:legacy
npm run test:hp:server
npm run test:hp
npm run test:paros
npm run test:browser
npm run test:native
npm run test:online
npm run test:performance
TARSAS_TEST_ORIGIN=http://127.0.0.1:3000 node tarsas/tests/visual-feedback-flow.cjs
```

A [QA és státusz](docs/phase-4/QA.md), [architektúra](docs/phase-4/ARCHITEKTURA.md) és [átemelési nyilvántartás](migration/source-manifest.json) rögzíti a tényleges bizonyítékokat. A `shared/core/contracts.d.ts` szerződésdeklaráció, **nem** lefuttatott TypeScript-típusellenőrzés: nincs tsc/Vite vagy új keretrendszer-függőség.

## Adatok és kiadás

A mostani éles oldalak és háttérszolgáltatások változatlanok. Nem történt adatbázis-migráció, Site-deploy, új publikus alkalmazásindítás vagy hozzáférésváltás. A GitHub repó létrejötte után a forrás feltölthető, de a régi URL-ek kivezetése és az új Pages élesítése külön kiadási kapu. A külső API ugyanazon `jtdevzero.github.io` originről tudja fogadni a kéréseket; új domain vagy előnézeti origin külön CORS-ellenőrzést kíván.
