# Activity Live – zárópróba és kiadási kapuk

## 1. Kiadás előtt

- A TV, a telefonok és a szobaszerver ugyanazon, változatlan kiadási jelöltet használja. Fusson le sikeresen a 2–4 csapatos pályás próba, a gyors mód, az extra Activity-tesztek, az öt partijáték és az újraindítási regresszió.
- Fizikai próba: egy TV, négy telefon, két csapat, lehetőleg iPhone és Android is. Ellenőrizd a távirányító fókuszát/OK gombját, a dobást, a lejáró visszaszámlálót, a nyílt körben másik csapatnak adott pontot, a telefon visszacsatlakozását, és hogy csak az előadó látja a kártyát. Visszavágókor a csapatok maradjanak meg, az állás nullázódjon. Csak játékneveket használj. Dokumentáld a típust, böngészőt és az eredményt; az emuláció nem fizikai eszközpróba.
- A README szerinti helyi előnézet ugyanazon megbízható Wi-Fi hálózaton használható. Indítsd újra a Node-folyamatot egy aktív körben. Ellenőrizd a pontszámot, a hátralévő időt és az előadó szerepét. Ne használd a helyi előnézeti szervert nyilvános szerverként.

## 2. A két külön szerver

- A jelenlegi kvízhez tartozó Cloudflare Worker és D1 külön komponens. A [#25-ös, kézi Cloudflare-kiadási PR](https://github.com/jtdevzero/tarsasest/pull/25) nem szolgálja ki az Activity Live Node-szobáit. Ez a próba nem futtatja, nem módosítja és nem igényli a publikus kvíz adatbázisát.
- Az Activity Live-hoz a Node-szobaszolgáltatás és a vele kompatibilis frontend kell. Egy statikus Pages-kiadás csak a webfájlokat viszi ki. Külön stagingen válassz jóváhagyott Node-hostot, tedd a konkrét webbuildet és az Activity API-t azonos HTTPS-eredetre, és ellenőrizd a belépést és a teljes meccset. A helyi szerver egyetlen Node-folyamatban, tartós SQLite-fájllal működik. Külön hoszton az `openRooms` tárolónak tartós, privát fájlútvonalat adj át, és a kapott tárolót add át a `createActivityAPI({rooms})` hívásnak. Fájlútvonal nélkül a teszttároló memóriában marad. Több példányra átállás előtt kell a közös állapottárolási terv.

## 3. Éles kiadás és visszaállítás

- Valódi próba + pontos kiadási commit zöld CI + külön tulajdonosi jóváhagyás után indulhat. Rögzítsd a jelenlegi publikus verziót, a kapcsolódó szolgáltatások címét és a korábbi frontend/szerver verziókapcsolatot. Ne módosíts régi linket, közönséget vagy D1-t ezen a javításon keresztül.
- Előbb az új szobaszolgáltatás készüljön el és legyen tesztelve, csak utána legyen elérhető nyilvánosan a hozzá tartozó Activity Live belépő. Élesben futtass végig egy tesztszobát, és külön nyisd meg a korábbi kvízfelületeket.
- Hiba esetén rejtsd el az új belépőt és állítsd vissza a korábbi frontend-verziót. A régi kvíz adatbázisához ne nyúlj. Az 1.1 memóriában tárolt szobái nem emelhetők át. Visszaállításkor őrizd meg az 1.2 adatbázist, a régebbi szerver nem tudja olvasni.
