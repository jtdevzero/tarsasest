# Társasest – önálló repó

- A régi `tarsas/` és `paros/` alkalmazás dokumentumadapterrel működik. Egy oldalon ne tölts be két globális runtime-ot.
- A `migration/source-manifest.json` a forráscommit pontos másolatát rögzíti. Eltérést a `migration/patches.json` dokumentál; nincs néma tartalmi átemelés.
- Build: `npm run build`. Közös mag: `npm test`. Játékok: `npm run test:legacy`, `npm run test:paros`, `npm run test:hp:server`, `npm run test:hp`. Böngésző: `npm run test:browser`.
- A `dist/` generált, ne szerkeszd kézzel. Új függőség előtt egyeztess; jelenleg nincs új runtime-függőség.
- Személyes páros válasz és határlista csak RAM. Tilos web storage-ba, exportba, logba vagy analitikába írni. Mentésátvétel csak engedélyezett kulcsokból, új verziózott célba, validálás és visszaolvasás mellett; eredeti kulcsot ne törölj.
- Ne commitolj titkot, valódi adatbázist, sessiont vagy `.openai` hitelesítést. Az importált forrás Site-azonosítója nem jelent új telepítési engedélyt.
- Tesztelj és dokumentálj commit előtt. Új éles backend-telepítés, hozzáférésváltás vagy adatvesztési művelet külön döntés. Az eredeti nyilvános oldalak és régi linkek megőrzendők.
