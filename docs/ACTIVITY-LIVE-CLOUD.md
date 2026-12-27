# Activity Live a Kvízaréna szerverén

A 10.5-ös kiadás a Cloudflare Worker elé útvonalválasztót tesz. A /api/activity/ útvonalakat a közös Activity szabálymotor és a D1 tároló kezeli. Az összes többi kérést az eredeti kvíz Worker kapja. A Node előnézet ugyanazt a motort SQLite tárolóval használja. A korábbi Node-only leírás a helyi változatra vonatkozik.

## Játék

Nyisd meg a shared/activity-live/ oldalt a tévén. Válassz világot, távot, köridőt és 2–6 csapatot. A 18 mezős régi mód külön szabályokkal fut. A többiek a tévén látható QR-kóddal vagy a hat karakteres szobakóddal csatlakoznak. Egy telefon egy játékos, csapatonként legalább két játékossal. A rendszer sorrendben osztja ki a csapatokat, a játékos a váróban válthat.

A TV a szobagazda. A játékosok felváltva adnak elő. Csak az aktuális előadó indíthatja el a kártyát. A rajz legfeljebb 1200 pont, a telefon 300 ms-onként küldhet módosítást, a többi kliens 800 ms-onként kér frissítést. Az új táblákon minden ötödik mező nyílt, a TV ítéli oda a lépést. A TV játék közben szüneteltethet, dobás előtt és a kör végén javíthat. A hosszú játék az első célba érés teljes csapatkörének végén zárul. A helyi expedíció különleges mezői helyett a Live nyílt köröket használ.

## Tárolás és ellenőrzés

Az activity_live_v2 tábla tárolja a szoba állását, a játékneveket, az aktuális rajzot és a belépőkulcsok lenyomatát. A létrehozás után 24 órával a szoba elérhetetlenné válik, az új szobák létrehozása takarítja a lejárt rekordokat. Az azonos böngésző helyi tárában tárolt szobakulcs biztosítja a visszatérést. A QR-kód csak a nyilvános belépési URL-t és a szobakódot tartalmazza. A D1 verzióellenőrzéssel ír, ütközéskor 409 választ ad. A szoba létrehozásához és a műveletekhez a meglévő quiz_api_limits tábla külön Activity kulcsokat használ. A gyakori lekérdezések D1 olvasási és Worker kérési költséggel járhatnak.

A deploy előfeltétele a GitHubban tárolt CLOUDFLARE_API_TOKEN és CLOUDFLARE_ACCOUNT_ID. A quiz-worker.yml az idempotens schema-deploy.sql fájlt alkalmazza. Ellenőrizd a /api/activity/health végpontot, majd QR-belépést, laprejtést, rajzolást és visszacsatlakozást valódi eszközökön. Hibánál állítsd vissza az előző Worker-verziót, a táblákat hagyd meg. A Pages belépő csak sikeres állapotellenőrzés után érhető el az Activity beállításainál.
