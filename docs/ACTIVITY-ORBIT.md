# Activity • Csillagösvény

A helyi táblás verseny 25 pozíciója azonos sorrendben szerepel a DOM-ban és az útvonalon. Dobáskor csak a cél világít. A lépés találat vagy sikeres rablás után látható, a bónusszal együtt. A rajzfelület és a rejtett szó külön állapotban marad. A mozgás kikapcsolható.

Astra 6.0 – a görgetéshez kötött jelenet és a WebGL-kompozitor önmagában nem ad társasjáték-fizikát. A publikus kliens saját SVG-t, CSS 3D-t és Web Animations API-t használ. Az ugrás és a kamera előre számított, a dobás eredménye véletlen, a függőleges pattogás csillapított. A figurák stilizált rétegekből állnak.

## Dizájnellenőrzés

A visual59.cjs WebKit-futtatása 77 útvonalat vizsgált 375, 412, 768, 1366 és 1920 px szélességen. Az első sorozatban nem jelentkezett dokumentumszintű túlcsordulás, üres oldal vagy dokkolási hiba. A képernyőképek és a külön vezérlőteszt további eltéréseket mutattak.

- A kezdőlapon a Kvízaréna és a Páros est csempéje a következő sorba lógott WebKitben. A rögzített képarányt rugalmas magasság váltotta fel.
- Activity – a CSP miatt az inline koordináták és a dobókocka pontjai elvesztek. Az értékeket CSSOM állítja be. A böngészőteszt ellenőrzi a különálló pozíciókat és a dobás értékét.
- Az önálló játékok borítói jól elkülöníthetők. A régi társas és páros játékok mobilos nyitóképein ismétlődő, szövegsűrű panelek dominálnak. Elsőként a páros kérdéskártyák tipográfiáját és a régi társasjátékok indítóképeit érdemes egyedivé tenni.
- A képernyőaudit a belépőnézetekre terjed ki. A 320 px-es külön játékteszt és a CI kezeli a köröket. A WebKit offline újratöltés helyben belső hibát adott, ezért az offline Chromium-ellenőrzést a kiadási CI végzi.
