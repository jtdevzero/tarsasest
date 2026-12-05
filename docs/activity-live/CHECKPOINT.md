# Activity Live – átvételi checkpoint (2026-12-05)

## Állapot

- Kiindulás: `main` = `e7cd45b`. Munkaág: `claude/confident-brown-w408eo`.
- **Az Activity Live forrása nincs a távoli repóban.** A 15 távoli ág egyikében sincs „Activity Live” kód, és az `e46ee236` commit a GitHubon nem létezik. A többcsapatos pálya ezért nem ellenőrizhető és nem lett újraépítve.
- Ugyanígy hiányzik a `main`-ből a Kvízaréna QR-kódja, a házigazdaátadás, a visszavágó és a 30/45/60 másodperces óra (a `main` 15/30 másodpercet ismer).

## Mi kell a folytatáshoz

A korábbi Codex-környezet munkakönyvtárából az alábbiak egyike:

```sh
# 1. ág feltöltése (a legjobb): a nem commitolt módosításokkal együtt
git checkout -b feat/activity-live && git add -A && git commit -m "Activity Live: többcsapatos pálya (WIP)" && git push -u origin feat/activity-live
# 2. vagy patch a main-hez képest (commitolt + nem commitolt + új fájlok)
git add -A -N && git diff --binary e7cd45b > activity-live.patch
# 3. vagy a teljes munkakönyvtár ZIP-ben, .git mappával, node_modules és dist nélkül
```

## Utolsó sikeres tesztek ezen az ágon

`npm test`, `test:legacy`, `test:hp:server`, `test:hp`, `test:paros`, `test:browser`, `test:native`, `test:online`, `test:arena`, `test:catalog`, `audit:questions`, `test:performance`, `tarsas/tests/visual-feedback-flow.cjs` – mind hibátlan. Böngészős emuláció, nem fizikai eszközpróba.

## Következő parancs az Activity Live megérkezése után

```sh
git fetch origin feat/activity-live && git checkout -b claude/activity-live-verify origin/feat/activity-live
npm ci && npm run build && (npm start &) && npm run test:online && npm run test:arena
```

Ezután jön a 2/3/4 csapatos, 4/6/8 telefonos teljes pályás meccs és visszavágó friss futtatása.
