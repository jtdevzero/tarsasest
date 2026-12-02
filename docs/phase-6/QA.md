# 6. fázis – tényleges ellenőrzés

2026-12-02. Node 24, Python 3, Playwright Chromium, axe-core. Új függőség nincs. A browser teszt külön helyi HTTP-s API-t és valódi memóriabeli SQLite-ot használ, külön tárolójú böngészőkontextusokkal. Nem fizikai telefon, nem az éles backend és nem manipulált HTML-képernyő.

| Ellenőrzés | Eredmény |
|---|---|
| `npm test` | 35 sikeres, 0 hiba, 0 kihagyott; mag, build, 2/5/8-as szerver, auth/lezárási verseny, valódi csomagolt Worker |
| `npm run test:legacy` | 28 Társasest + 6 új játék + 69 Activity18 + 45 kvízteszt sikeres |
| `npm run test:online` | 64 online elrendezési eset, 16 axe-vizsgálat, 9 funkcionális folyamatcsoport, 0 JS-hiba |
| `npm run test:browser` | 112 közös felületi elrendezés, 28 axe-vizsgálat, navigáció/név/téma/import sikeres |
| `npm run test:native` | Korábbi helyi kvíz/páros kör: 176 elrendezés, 44 axe-vizsgálat, 0 JS-hiba |
| `npm run test:performance` | 6 hideg Chromium-minta, minden CLS 0,1 alatt; közvetlen sötét játékindítás ellenőrzött |
| `python3 scripts/verify-import.py` | 296 főrepós + 12 HP-forrás, 7 pontosan dokumentált eltérés |
| `npm run build` | 269 statikus fájl; Worker és tesztszerver nem kerül a frontendbe |

A távoli CI az összes fenti ellenőrzést és a teljes megőrzött Páros est/HP tesztsorokat is futtatja. Távoli siker csak a tényleges Checks eredmény alapján állítható. A CI futtatókörnyezetet az elmozduló `ubuntu-latest` helyett Ubuntu 24.04 LTS-hez rögzítettük; ez nem garantálja külső csomagtükrök hibamentességét.

## Igazolt folyamatok

- Közvetlen kezdőlapi csatlakozás a `#join-online` kódmezőre, újratöltés után is.
- 2, 5 és 8 válaszoló saját kontextusban, külön nem versenyző TV-vel: minden válasz ugyanabban a sorrendben látszik, a kijelző kimarad a ranglistából, nem válaszolhat és nem foglal játékoshelyet.
- Egyidejű válaszok, egyszeri rögzítés, szerveroldali felfedés/pontozás, tiltott nem-host műveletek, lejárt/régi körre adott válasz elutasítása.
- Más játékos válaszszáma nem cseréli le a válaszgomb DOM-csomópontját és nem veszi el a billentyűzetfókuszt. Elveszett POST-visszajelzésnél új beküldés előtt GET-egyeztetés történik; egy korábban indult, későn beérkező GET sem oldhatja fel ezt a zárolást. A teszt szerveroldalon pontosan egy választ talál.
- Házigazda reload és hálózatvesztés/visszacsatlakozás, azonos szoba és belépő megőrzésével.
- Teljes 8 kérdéses telefonos parti; minden kliens azonos szerver-ranglistát mutat. A `finished` állapot `round=total` konvenciójának korábban kimaradt kezelését regressziós teszt rögzíti.
- Hosszú, 24 karakteres név lobbyban és eredményben 320 px-en is tördelődik.
- Külön 18+ vendégbeleegyezés; hiba után megmaradó kitöltött név; passz; csak közös szavazati összesítés; óra/pontmentes mód. Képes kör és a letiltott szűrők helyes payloadja.
- Csak hiteles host zárhat le; ismételt lezárás idempotens. A lezárás nem törli a játékos-, válasz- vagy pontadatokat. Lezárás/válasz és lezárás/körváltás versenye nem ad késői pontot vagy ál-végeredményt.
- Régi API képességjelzés nélkül nem kap natív kijelzőt; a korábbi TV-adapter linkje megmarad. A 45 régi kvízteszt változatlanul sikeres.
- Saját verziózott belépési kulcs, readback, idegen kérésútvonal/redirect tiltása; eredeti tokenkulcs megőrzése. Hibás vagy idő előtt megoldást tartalmazó state nem írhatja felül a korábbi érvényes állapotot.
- Szintetikus, meglévő Site-identitású staging, a korábbi journal megőrzése és ténylegesen összecsomagolt Worker új funkciói. Ez helyi kiadási teszt, nem éles forrás vagy DB módosítása.

Az online UI-mátrix mindkét témában 320, 375, 390, 430, 768, 1024, 1440 px, továbbá 844×390 fekvő nézetben vizsgálja a TV/telefon kérdését, létrehozó/avatárűrlapot és lobbyt. Aktív kérdésnél nincs oldalirányú/függőleges túlcsordulás; űrlap, lobby és eredmény görgethető. Képernyőképek: `test-artifacts/online/`, gépi jelentés: [online-verification.json](online-verification.json).

## Valós korlátok

Fizikai iPhone/Android/Safari, VoiceOver/TalkBack, tényleges TV és éles 2/5/8 készülékes próba nincs. Az axe nem teljes WCAG 2.2 AA megfelelőségi bizonyítvány. A késői csatlakozás a jelenlegi szabály szerint elutasított, a hostjog nem kerül automatikusan másik készülékhez. A kör felfedését és léptetését a host végzi; a határidőt/pontokat a szerver számolja.

A platformmeta olvasása aktív/public meglévő Site-ot és legutóbbi tárolt 10-es verziót mutatott. Az automatikus katalógus-GET 403/1010 választ adott. Ez külön bizonyíték, nem következtetünk belőle minden böngésző elérhetetlenségére; teljes élő játékmenetet nem igazol. Új szerverváltozat nem lett telepítve. Pages még tulajdonosi beállításra vár.

## Méretek és helyi labor

A natív offline-csomag 82 statikus erőforrás, megközelítőleg 2,89 MB tömörítés nélkül, az avatar-atlasszal és az új kliensmodulokkal együtt. API-válasz és hitelesítő adat nem kerül a cache-be. Ez nem hálózati tömörített forgalom.

A legutóbbi helyi, lassítás nélküli 390×844 laborban a hat hideg minta LCP-je 148–240 ms, a kezdőlap CLS-e ~0,00074, a helyi kvízbeállításé ~0,00166. Nem éles vagy valós mobilos mérés; INP nincs. Korábbi minták nagyobb változékonyságot mutattak, így tartós éles gyorsasági állítást nem teszünk. Adatok: [performance-verification.json](performance-verification.json).
