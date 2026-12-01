# Kiadási állapot

2026-12-01: az új `jtdevzero/tarsasest` nyilvános repó elérhető. Az eredeti, egyetlen README-t tartalmazó `611ef4122e7d49d40bab05f9f20d786de121d0e4` kezdőcommit megőrizve, erőltetett push és távoli előzmény-átírás nélkül.

- Alap és forrásátvétel: `7596950`, `5a2de79`, `02ed90a`.
- Natív játékmenetek és QA: `6262dbc`.
- Távoli inicializálás összekapcsolása: `1f57c98`.
- PR: https://github.com/jtdevzero/tarsasest/pull/1
- PR-CI: sikeres, https://github.com/jtdevzero/tarsasest/actions/runs/46647695842 .
- Main merge: `3e5eca245f1eeb6262ba2800a1c5098daf3c6838`; main-CI sikeres: https://github.com/jtdevzero/tarsasest/actions/runs/46665979933 .
- Pages: kézi, pontos commitra sikeres main-CI-t megkövetelő workflow előkészítve; nincs automatikus kiadás és nincs igazolt új éles URL.
- Az eredeti https://jtdevzero.github.io/onismeret/tarsas/ és külön backend e ciklusban változatlan.

Követő javítás: a hideg betöltéskor mért CLS célzott javítása, forráskód- és képernyőváltás helyfoglalásával, sötét téma felvillanásának megelőzésével, hat laborfutás és új CI-lépés mellett. A javító PR/main eredménye a GitHub Checks alatt ellenőrizhető; a workflow előkészítése továbbra sem jelent Pages-publikálást.

A betöltési javítás #2 PR-je beolvasztva: `48366544c88553da5fc7475b11ef50dc68ee7e59`; PR-CI sikeres: https://github.com/jtdevzero/tarsasest/actions/runs/46667849853 . Követő külön javítás: saját kvízmentés ismeretlen tartalomverziójának és nem biztonságos revíziószámának elutasítása, az eredeti adat megőrzésével;22 sikeres magteszt.

A mentésvédelmi #3 PR beolvasztva: `053a9786fd17a1aa192d3ba1166eff0dd2c38380`; PR-CI: https://github.com/jtdevzero/tarsasest/actions/runs/46669485048 ; pontos main-CI: https://github.com/jtdevzero/tarsasest/actions/runs/46670535897 ; mindkettő sikeres.

Pages-aktiválási kísérlet: a `POST /repos/jtdevzero/tarsasest/pages`, `build_type=workflow` hívást a GitHub `HTTP 403 – Resource not accessible by integration` hibával elutasította. Nincs új publikált frontend és nincs elindított Pages-deploy. A következő felhasználói lépés: https://github.com/jtdevzero/tarsasest/settings/pages → Source: GitHub Actions. Utána a már elkészült kézi workflow-val folytatható a kiadás. A korlátot nem kerüljük meg más hitelesítéssel vagy jogosultságemelő workflow-módosítással.
