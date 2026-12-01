# Natív játékképernyők

A jóváhagyott 3. fázis és az önálló 4. fázis tokenrendszerét folytatjuk. A smaragdzöld nem márkaszín. A klub világos alapja meleg krém, sötét alapja mély padlizsán; a Páros est külön korall/bordó felület. Helyben tárolt Figtree az olvasáshoz és a teljes kvízhez, Young Serif a páros szerkesztett kártyákhoz.

## Kvíz

- Választómezők: piros `#cc1648`, kék `#2355d9`, sárga `#ffda3d`, lila `#7039ce`. Fehér szöveg az első, második és negyedik mezőn; sötét szöveg a sárgán. A betűjelek a bal felső sarokban vannak, nincs párhuzamos háromszög/kör/rombusz jelölés.
- Egyetlen teljes válaszgomb, teljes érinthető felülettel. Beküldés után disabled állapot és szöveges helyes/saját válasz-jelölés: a szín önmagában nem közöl eredményt.
- Az aktív kérdés `100dvh` rács. A kérdés és a válaszok két-két sorban, alul rövid visszajelzés és egy tovább/passz gomb. A beállítás, telefonátadás és eredmény külön állapot, szükség esetén görgethető.
- A kérdés alatt nincs ismételt magyarázat, újparti-gomb vagy visszatérő katalogizáló blokk. Fejléc: játékos/kör, megjelenésváltás, kilépés. Új parti csak a befejezés vagy a régi parti kifejezett lezárása után indulhat.
- Képes kérdésnél aránytartó portré, semleges helyettesítő szöveg. A kép sikeres betöltése előtt nem indul az óra. A felfedett válasznál képforrás-hivatkozás.
- A képernyőolvasó kap válaszidőt és visszajelzést, de nem másodpercenkénti timer-felolvasást. A felfedésnél a visszajelzés kap fókuszt.

## Páros est

- Nyugodtabb, saját tempójú, görgethető játékkártya. Nincs álverseny vagy fölösleges időnyomás.
- Közelebb: fokozatos mélység, passz és átbeszélt lapok száma. Flörtradar: választás, külön rögzítés, teljes első és második titkos blokk, majd közös összegzés.
- Takaráskor a kérdés, opciók és eredmény kikerül a DOM-ból. A félkész választás elvész. Escape, háttérbe lépés és oldalváltás is takar; az újbóli megnyitás tudatos művelet.
- A privát játék hangja és rezgése minden körre külön kérhető; nem örökli a klub hangbeállítását.

## Közös viselkedés

44 px-es vagy nagyobb érintési célok; látható billentyűzetfókusz; normál és sötét téma; safe-area mind a négy oldalon; reduced-motion támogatás. A fontos állapotokat hang és rezgés nélkül is jelöljük. Az automatizált axe-ellenőrzés nem helyettesíti a fizikai telefonos és képernyőolvasós vizsgálatot.
