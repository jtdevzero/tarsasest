# Activity – három választható pálya

A helyi Activity Táblás verseny módjában választható a Varázsbirodalom, a Kincses szigetek és a Galaktikus kaland. A Gyors játék változatlan. A pályaválasztás egy játékra szól, az új játék beállításainál a legutóbbi választás látszik.

A három új illusztráció és a figurák az elfogadott koncepciók alapján készültek. A híd spline mentén számolt, vetített SVG geometria, a kamera a sikeres lépéseket követi. A kocka CSS 3D, a figurák átlátszó képrétegek. Ez fix nézőpontú, térhatású megoldás. Az Astra privát forrásai nem kerültek a kliensbe.

A Pages és az offline gyorsítótár a shared/ui képeit használja. A külön /club/ csomaghoz a scripts/compact változatok kellenek a 10 MiB-os tömörített méretkorlát miatt. Új világ hozzáadásakor mindkét változatot ellenőrizd a room-package és a board53 tesztekkel.

Próba 320, 390, 768, 1366 és 1920 px szélességen hat csapattal, bónusszal, találattal és passzal. Ellenőrizd a 25 különböző mezőt és a hat bábut. Kis kijelzőn a teljes nézet görgethető.

## 10.4 – expedíció

A táblás játék alapértelmezésben 72 mezős. A további távok 24, 48, 100 és 150. A feladványok újrakeverése nem zárja le a versenyt. Az első célba érés után minden csapat azonos számú lehetőséget kap. A külön rövidített beállítás megtartja a korábbi 24 mezős, lapszámra játszható pályát.

A három útvonal különböző szélességű és ívű kanyarokból épül. A 16 mezős szakaszok saját neveket, eltérő színeket és kivágásokat kapnak a három meglévő háttérből. A térkép húzható, a három nagyítás mellett a 3D gomb perspektivikusan elfordítja a rétegeket. A bábuk továbbra is illusztrációk. A Követés gomb visszavisz a soron lévő csapathoz vagy a célmezőhöz.

A különleges mezők kikapcsolhatók. A csapda sikertelen próbánál két mezőt vesz el az utolsó zászlóig. A párbajban a következő csapat is tippelhet, a bónusz és a rövidítés találatkor 2 vagy 3 extra mezőt ad. A bónuszok nem indítanak láncreakciót.

Dobás előtt az állás helyben egyetlen mentési helyre írható. A mentés tartalmazza a neveket, pozíciókat, a soron következő kört és a játékszabályokat. Betöltéskor frissen kevert lapokkal folytatódik a játék, a saját paklit újra meg kell adni. A mentés a beállításoknál törölhető.

Chromiumban 150 mezőn mentés, újratöltés, visszaállítás és célba érés is ellenőrizve. A rövidített verseny és a gyors játék külön regressziós tesztet kap.
