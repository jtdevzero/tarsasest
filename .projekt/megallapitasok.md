# Megállapítások – tarsasest

- 2026-12-12: A repót az onismeret repóból emelték ki (`migration/source-manifest.json`); az eltérések a `migration/patches.json`-ban vannak. Tartalmi átemelés csak ott dokumentálva.
- A `dist/` generált (`npm run build`), kézzel nem szerkesztendő.
- Két globális runtime (régi `tarsas/` és `paros/`) nem tölthető be egy oldalon – dokumentumadapter választja el őket.
- Páros személyes válasz csak RAM-ban lehet (AGENTS.md). Ezt minden PR-nél ellenőrizni kell.
- A kvíz Worker és az Activity Live telepítése külön workflow; a forráskiadásból az éles állapot nem látszik.
- 2026-12-12: A kvíz Worker a `tarsas/kozos-kviz/` alatt van, nem a `backends/`-ben; a "Társasest élő szobaszerver telepítése" workflow (quiz-worker.yml) ezt telepíti.
