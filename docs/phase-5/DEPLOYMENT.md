# Az új repó kiadási útja

Cél: nyilvános `jtdevzero/tarsasest`. Az eredeti `onismeret` Pages, a külön kvíz és a HP-backend e workflow-tól független; sem domain-, sem backend-, sem adatbázis-módosítást nem végzünk.

1. PR a main ágba. A teljes `ci.yml` ellenőrzi a megőrzött forrást, a buildet, a régi játékokat, a HP valódi helyi backendkapcsolatát, a páros alkalmazást, a közös felületet és a natív játékokat.
2. Sikeres PR-CI és szabályos merge után a main pontos merge commitjára is sikeres teljes CI szükséges.
3. Az új GitHub Pages csak külön kézi kiadással indul: repository Settings → Pages → Source: GitHub Actions. A `.github/workflows/pages.yml` kizárólag `workflow_dispatch`, nem publikál pushra. Futtatás a main ágon; a workflow megtagadja a buildet, ha a pontos SHA-hoz nincs sikeres main/push CI. `gh workflow run pages.yml --repo jtdevzero/tarsasest --ref main` az indító parancs, önmagában nem korábbi telepítési bizonyíték.
4. A függőségmentes Python-build `/tarsasest/` prefixet rögzít; a teljes statikus csomag kerül a Pages-artifactba. Backend, .env, valódi adatbázis és tesztkörnyezet nincs benne. GitHub beépített `GITHUB_TOKEN` és OIDC szolgál a kiadásra; külön személyes token nem kell a repóba.
5. Kiadás után a tényleges `page_url` ellenőrzendő. A várható `https://jtdevzero.github.io/tarsasest/` cím csak sikeres deployment és HTTP/böngészős ellenőrzés után nevezhető publikáltnak. Vizsgálandó: főoldal, katalógus, 3 natív játék, megőrzött játékútvonalak, offline-cache verzió és mobilos megjelenés.

## Offline és frissítés

A gyökér `sw.js` a build során készül, a 78 natív erőforrás tartalmából képzett SHA-256 verzióval. Scope-alapú `tarsasest.shell.<scope>.<version>` cache, kizárólag saját statikus allowlist, nincs API-cache vagy személyes adat. A telepítés csak teljes letöltéskor sikeres. A régi alkalmazások saját scope-ja és cache-e megmarad. Nincs automatikus `skipWaiting`; új kiadáskor a meglévő kliens továbbjátssza a betöltött verziót, az új a régi lapok bezárása után aktiválódik. A régi cache-verziók `tarsas-v73` és `paros-v45` ebben a fázisban nem változtak.

## Jelenlegi korlát

A kézi kiadási workflow elkészült, de ez nem jelent aktivált Pages-szolgáltatást vagy végrehajtott publikálást. Új éles backendhez továbbra is külön telepítési döntés és hozzáférés kell; a meglévő online adapter az eredeti API-t használja.

## Ellenőrzött hozzáférési blokkoló

2026-12-01: az új Pages bekapcsolását a GitHub-integráció HTTP 403-mal (`Resource not accessible by integration`) megtagadta. A repó forrása/PR-jei és CI-je elérhető, a Pages-adminisztráció külön jogosultság. A tulajdonosnak a Settings → Pages → Source: GitHub Actions beállítást kell elvégeznie. Ezután előbb `GET /repos/jtdevzero/tarsasest/pages` állapotellenőrzés, majd a pontos sikeres main commitra kézi workflow-indítás szükséges. A hozzáférési korlát nem kerülhető meg automatikus enablementtel vagy másik fiókkal. Titok/PAT bekérése nem szükséges ehhez a kézi beállításhoz.
