# Activity Live és Kvízaréna – állapot (2026-12-05)

Ág: `claude/confident-brown-w408eo`. Nincs merge a főágba, nincs éles kiadás, nincs backend-telepítés.

## Mi van az ágon

- Activity Live többcsapatos pálya (2–4 csapat, 30/45/60 mp, szerveroldali dobás, nyílt kör, visszavágó) – a korábbi átadott ág beolvasztva.
- Kvízaréna: azonos szobás est (várólista, helyettes, átadás, átvétel, visszavágó, QR), lejárat utáni automatikus felfedés,
  semleges portrénevek, lejárt szobák takarítása, memóriás GET-korlát.
- Javítás: a menüből indított átadás/átvétel után a felület nem frissült (`closeDialog()` a `shared/runtime/online-quiz.mjs`-ben).
- Kvízaréna, tudáskérdés: ha mindenki válaszolt (vagy lejárt az idő), a szerver felfed, majd 3 mp múlva magától a következő kérdés jön; nincs kézi léptetés.
- Felület: középre igazított válaszszöveg, háromfokú dobogó ugráló figurákkal, 12 új klubfigura (`tarsas/images/club-avatars-v3.webp`).

## Helyi kipróbálás

```
npm ci
npm run preview:club      # http://127.0.0.1:3101/club/
```

## Tesztek

Statikus kiszolgálóval (`npm run build && python3 -m http.server 3000 --bind 127.0.0.1 --directory dist`):
`npm test`, `test:legacy`, `test:hp:server`, `test:hp`, `test:paros`, `test:browser`, `test:native`, `test:online`,
`test:arena`, `test:catalog`, `audit:questions`, `test:performance`, `python3 scripts/verify-import.py`.

Futó `npm run preview:club` mellett: `test:activity-live`, `test:activity-board`, `test:activity-extra`.

Mind böngészős emuláció helyi teszt-adatbázissal; nem fizikai eszközpróba és nem éles backend.

## Ismert, nyitott pontok

- Activity Live: ha a soron lévő bemutató kiesik, a TV nem tudja átugrani a kört.
- Kvízaréna: szavazásnál (18+) és ha valaki időkorlát nélküli módban nem válaszol, továbbra is a házigazda léptet.
- A `worker.js` szerveroldali változásai (köztük az új figurák elfogadása) csak külön backend-kiadás után élnek; addig az éles szerver az ismeretlen figurát rókára cseréli.
- Kérdésbank: a tételes ellenőrzés a nyitott audit-PR-okban folyik, ezek az ágon érintetlenek.
