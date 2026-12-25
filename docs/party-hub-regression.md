# Party Hub – játékhossz és többkészülékes ellenőrzés

A Party Hubban a kiválasztott 10, 20 vagy 30 feladat a játékok közötti váltáskor is érvényes. A képes játék a rendelkezésre álló nyolc portrét használja. A Hazugságvadász írási és választási szakasza egy feladatnak számít. A külön indított, korábbi szobatípusok alapbeállításai megmaradtak.

## Ellenőrzés

- Az npm test ellenőrzi a vegyes listák tényleges pakliméretét, a nyomozás és a történet 30 eltérő jelenetét.
- Az npm run test:load helyi HTTP és SQLite környezetben TV-vel és 24 játékossal végigvisz tíz kört. A záró rangsort azonosító és pontszám szerint hasonlítja össze. A mért időt a párhuzamos terhelés befolyásolja.
- A tests/framework/hub-browser.cjs három önálló telefonos munkamenettel, Full HD kijelzővel, újratöltéssel és játékváltással vizsgálja a közös estét.
- A böngészős teszt emulált nézeteket használ. Fizikai TV, iOS Safari és éles hálózat külön ellenőrzést igényel.

## Megjelenés

A főoldal, katalógus, esttervező és történetindító 360 × 800 és 1920 × 1080 méretben közös tipográfiát, navigációt és kártyastílust használ. Az esttervező, a szobanyitás és a helyi játékindítás fő gombja a kiemelt játék lila színátmenetét kapta. A páros felület saját színvilága megmaradt.

## Közös megjelenés a következő kiadásban

A Páros est és a külön megnyíló játékok a klub három palettáját használják. A közös színeket a shared/ui/palette.css tartalmazza. A régi belépési pontokhoz a build relatív útvonalon kapcsolja hozzá a betűket, a palettát és a shared/ui/legacy.css fájlt. Az importált játéklapok saját navigációja, illusztrációi és játék közbeni jelzései megmaradtak. Mentett választás hiányában az alapértelmezett téma sötét.

A test:catalog része a theme-bridge.cjs. Három natív nézetben és tizenkét önálló belépési ponton ellenőrzi a palettaváltozók egyezését és a mobilos szélességet. Az offline gyorsítótár verziója a társasjátékoknál 86, a páros felületen 48. A korábbi lapok bezárása után az új verzió a szokásos frissítési ciklusban aktiválódik.

## Nexus 3.0.1 ellenőrzés

A portál mind a 20 verziózott belépőfájljának szerepelnie kell a v86 offline listában. Az Activity Live kliens a művelet alatt letiltja a gombokat. Az öt böngészős próba minden passznál ellenőrzi a szerver válaszát, az új kártyát és a TV-n megjelenő köreredményt. Az első kör időre jár le, a többit az előadó zárja le.

A gyökérben lévő wrangler.toml a tarsasest statikus előnézetét a dist könyvtárból szolgálja ki. A GitHub Pages továbbra is a /tarsasest/ útvonalat használja. A külön kvízszerver és az Activity API telepítése nincs ebben a csomagban.
