// Canonical server quiz bank; keep in sync with onismeret/tarsas/harry-potter/questions.js.
export const films = [
  "A bölcsek köve",
  "A Titkok Kamrája",
  "Az azkabani fogoly",
  "A Tűz Serlege",
  "A Főnix Rendje",
  "A Félvér Herceg",
  "A Halál ereklyéi – 1. rész",
  "A Halál ereklyéi – 2. rész"
];
export const questions = [
  {
    "id": 1,
    "film": 1,
    "type": "choice",
    "text": "Melyik házba osztja a Teszlek Süveg Harryt?",
    "options": [
      "Griffendél",
      "Mardekár",
      "Hollóhát",
      "Hugrabug"
    ],
    "answer": 0,
    "explanation": "Harry a Griffendél ház tagja lesz."
  },
  {
    "id": 2,
    "film": 1,
    "type": "choice",
    "text": "Ki vezeti be Harryt először az Abszol útra?",
    "options": [
      "Hagrid",
      "Dumbledore",
      "Piton",
      "Ron"
    ],
    "answer": 0,
    "explanation": "Hagrid kíséri el Harryt az iskolai felszerelésekért."
  },
  {
    "id": 3,
    "film": 1,
    "type": "choice",
    "text": "Melyik poszton játszik Harry a kviddicscsapatban?",
    "options": [
      "Fogó",
      "Őrző",
      "Terelő",
      "Hajtó"
    ],
    "answer": 0,
    "explanation": "Harry feladata az aranycikesz elkapása."
  },
  {
    "id": 4,
    "film": 1,
    "type": "number",
    "text": "Hányadik születésnapján tudja meg Harry Hagridtól, hogy varázsló?",
    "answer": 11,
    "explanation": "Hagrid Harry tizenegyedik születésnapján érkezik meg."
  },
  {
    "id": 5,
    "film": 1,
    "type": "picture",
    "text": "Melyik állatot kapja Harry Hagridtól ajándékba?",
    "options": [
      "Hóbaglyot",
      "Macskát",
      "Varangyot",
      "Patkányt"
    ],
    "answer": 0,
    "explanation": "Hedvig egy hóbagoly.",
    "image": "owl"
  },
  {
    "id": 6,
    "film": 2,
    "type": "choice",
    "text": "Ki figyelmezteti Harryt, hogy ne térjen vissza Roxfortba?",
    "options": [
      "Dobby",
      "Kreacher",
      "Sirius",
      "Lupin"
    ],
    "answer": 0,
    "explanation": "Dobby megpróbálja megakadályozni Harry visszatérését."
  },
  {
    "id": 7,
    "film": 2,
    "type": "choice",
    "text": "Milyen lény él a Titkok Kamrájában?",
    "options": [
      "Baziliszkusz",
      "Sárkány",
      "Hippogriff",
      "Dementor"
    ],
    "answer": 0,
    "explanation": "A kamrában egy hatalmas baziliszkusz rejtőzik."
  },
  {
    "id": 8,
    "film": 2,
    "type": "choice",
    "text": "Ki nyitja ki a kamrát Tom Denem befolyása alatt?",
    "options": [
      "Ginny Weasley",
      "Hermione Granger",
      "Luna Lovegood",
      "Cho Chang"
    ],
    "answer": 0,
    "explanation": "Tom Denem naplója Ginnyt keríti hatalmába."
  },
  {
    "id": 9,
    "film": 2,
    "type": "number",
    "text": "Hány évvel korábbi eseményeket mutat meg Harrynek Tom Denem naplója?",
    "answer": 50,
    "explanation": "A napló ötven évvel korábbi roxforti eseményekhez viszi Harryt."
  },
  {
    "id": 10,
    "film": 2,
    "type": "picture",
    "text": "Melyik tárgyat pusztítja el Harry egy baziliszkusz méregfogával?",
    "options": [
      "Tom Denem naplóját",
      "A Tekergők Térképét",
      "A Teszlek Süveget",
      "A Tűz Serlegét"
    ],
    "answer": 0,
    "explanation": "Harry a naplót döfi át a méregfoggal.",
    "image": "diary"
  },
  {
    "id": 11,
    "film": 3,
    "type": "choice",
    "text": "Ki Harry keresztapja?",
    "options": [
      "Sirius Black",
      "Remus Lupin",
      "Arthur Weasley",
      "Perselus Piton"
    ],
    "answer": 0,
    "explanation": "Sirius Black James Potter barátja és Harry keresztapja."
  },
  {
    "id": 12,
    "film": 3,
    "type": "choice",
    "text": "Milyen állat alakját veszi fel Harry patrónusa?",
    "options": [
      "Szarvas",
      "Farkas",
      "Vidra",
      "Ló"
    ],
    "answer": 0,
    "explanation": "Harry patrónusa egy szarvasbika."
  },
  {
    "id": 13,
    "film": 3,
    "type": "choice",
    "text": "Ki tanítja Harryt a patrónusbűbájra?",
    "options": [
      "Remus Lupin",
      "Minerva McGalagony",
      "Gilderoy Lockhart",
      "Dolores Umbridge"
    ],
    "answer": 0,
    "explanation": "Lupin segít Harrynek védekezni a dementorok ellen."
  },
  {
    "id": 14,
    "film": 3,
    "type": "number",
    "text": "Hány fordulatot teker Hermione az időnyerőn a kórházi szárnyban?",
    "answer": 3,
    "explanation": "Dumbledore tanácsára Hermione három fordulatot teker."
  },
  {
    "id": 15,
    "film": 3,
    "type": "picture",
    "text": "Melyik tárgyon követhetők a Roxfortban mozgó emberek?",
    "options": [
      "A Tekergők Térképén",
      "Egy roxforti órarenden",
      "Tom Denem naplójában",
      "A Reggeli Prófétában"
    ],
    "answer": 0,
    "explanation": "A Tekergők Térképe nevekkel jelzi az emberek helyét.",
    "image": "map"
  },
  {
    "id": 16,
    "film": 4,
    "type": "choice",
    "text": "Melyik iskolából érkezik Viktor Krum?",
    "options": [
      "Durmstrang",
      "Beauxbatons",
      "Roxfort",
      "Ilvermorny"
    ],
    "answer": 0,
    "explanation": "Viktor Krum a Durmstrang bajnoka."
  },
  {
    "id": 17,
    "film": 4,
    "type": "choice",
    "text": "Ki hal meg a temetőben Harry mellett?",
    "options": [
      "Cedric Diggory",
      "Viktor Krum",
      "Neville Longbottom",
      "Percy Weasley"
    ],
    "answer": 0,
    "explanation": "Cedricet Voldemort parancsára ölik meg."
  },
  {
    "id": 18,
    "film": 4,
    "type": "choice",
    "text": "Ki rejtőzik Rémszem Mordon alakjában?",
    "options": [
      "Ifjabb Barty Kupor",
      "Lucius Malfoy",
      "Peter Pettigrew",
      "Igor Karkarov"
    ],
    "answer": 0,
    "explanation": "Ifjabb Barty Kupor százfűlé-főzettel veszi fel Mordon alakját."
  },
  {
    "id": 19,
    "film": 4,
    "type": "number",
    "text": "Hány bajnok versenyez ténylegesen a Trimágus Tusán Harry kiválasztása után?",
    "answer": 4,
    "explanation": "Harry, Cedric, Fleur és Viktor: összesen négy bajnok."
  },
  {
    "id": 20,
    "film": 4,
    "type": "picture",
    "text": "Melyik tárgy választja ki a Trimágus Tusa bajnokait?",
    "options": [
      "A Tűz Serlege",
      "A Teszlek Süveg",
      "A Merengő",
      "A Trimágus Kupa"
    ],
    "answer": 0,
    "explanation": "A Tűz Serlege adja ki a bajnokok nevét.",
    "image": "goblet"
  },
  {
    "id": 21,
    "film": 5,
    "type": "choice",
    "text": "Mi a Harry által tanított titkos diákkör neve?",
    "options": [
      "Dumbledore Serege",
      "A Főnix Rendje",
      "A Tekergők",
      "A Halálfalók"
    ],
    "answer": 0,
    "explanation": "A diákok Dumbledore Serege néven gyakorolnak."
  },
  {
    "id": 22,
    "film": 5,
    "type": "choice",
    "text": "Hol tartják a titkos védekezésórákat?",
    "options": [
      "A Szükség Szobájában",
      "A Titkok Kamrájában",
      "A Nagyteremben",
      "A Bagolyházban"
    ],
    "answer": 0,
    "explanation": "A Szükség Szobája biztosít helyet a gyakorláshoz."
  },
  {
    "id": 23,
    "film": 5,
    "type": "choice",
    "text": "Ki öli meg Sirius Blacket?",
    "options": [
      "Bellatrix Lestrange",
      "Lucius Malfoy",
      "Dolores Umbridge",
      "Perselus Piton"
    ],
    "answer": 0,
    "explanation": "Bellatrix támadása után Sirius átesik a fátylon."
  },
  {
    "id": 24,
    "film": 5,
    "type": "number",
    "text": "Hány diák indul Londonba Harryvel együtt, Harryt is beleszámítva?",
    "answer": 6,
    "explanation": "Harry, Ron, Hermione, Ginny, Neville és Luna indul el."
  },
  {
    "id": 25,
    "film": 5,
    "type": "picture",
    "text": "Milyen tárggyal bünteti Umbridge Harryt, amely sebet ejt a kezén?",
    "options": [
      "Egy különleges írótollal",
      "Egy varázspálcával",
      "Egy ezüstkéssel",
      "Egy megbűvölt gyűrűvel"
    ],
    "answer": 0,
    "explanation": "A büntetőtoll a leírt szavakat a kézfejbe vési.",
    "image": "quill"
  },
  {
    "id": 26,
    "film": 6,
    "type": "choice",
    "text": "Ki a Félvér Herceg?",
    "options": [
      "Perselus Piton",
      "Tom Denem",
      "Horatius Lumpsluck",
      "Albus Dumbledore"
    ],
    "answer": 0,
    "explanation": "Piton maga árulja el Harrynek, hogy ő a Félvér Herceg."
  },
  {
    "id": 27,
    "film": 6,
    "type": "choice",
    "text": "Kitől próbál Dumbledore és Harry egy fontos emléket megszerezni?",
    "options": [
      "Horatius Lumpslucktól",
      "Rubeus Hagridtól",
      "Minerva McGalagonytól",
      "Sybill Trelawney-tól"
    ],
    "answer": 0,
    "explanation": "Lumpsluck emléke árulja el Tom Denem horcruxok iránti érdeklődését."
  },
  {
    "id": 28,
    "film": 6,
    "type": "choice",
    "text": "Melyik tárgyon keresztül jutnak be a halálfalók Roxfortba?",
    "options": [
      "A volt-nincs szekrényen",
      "A Merengőn",
      "Az Edevis tükrén",
      "Az időnyerőn"
    ],
    "answer": 0,
    "explanation": "Draco megjavítja a volt-nincs szekrényt."
  },
  {
    "id": 29,
    "film": 6,
    "type": "number",
    "text": "Hány részre akarja osztani a lelkét Tom Denem Lumpsluck emlékében?",
    "answer": 7,
    "explanation": "Hét lélekrészről beszél: hat horcrux és a testében maradó rész."
  },
  {
    "id": 30,
    "film": 6,
    "type": "picture",
    "text": "Melyik bájitalból nyer Harry egy kis üveggel Lumpsluck óráján?",
    "options": [
      "Felix Felicis",
      "Százfűlé-főzet",
      "Veritaserum",
      "Amortentia"
    ],
    "answer": 0,
    "explanation": "A Felix Felicis folyékony szerencsét ad.",
    "image": "potion"
  },
  {
    "id": 31,
    "film": 7,
    "type": "choice",
    "text": "Ki pusztítja el Mardekár medálját?",
    "options": [
      "Ron Weasley",
      "Harry Potter",
      "Hermione Granger",
      "Neville Longbottom"
    ],
    "answer": 0,
    "explanation": "Ron a Griffendél kardjával pusztítja el a medált."
  },
  {
    "id": 32,
    "film": 7,
    "type": "choice",
    "text": "Ki menti ki Harryéket a Malfoy-kúriából?",
    "options": [
      "Dobby",
      "Kreacher",
      "Lupin",
      "McGalagony"
    ],
    "answer": 0,
    "explanation": "Dobby hoppanálva szabadítja ki a foglyokat."
  },
  {
    "id": 33,
    "film": 7,
    "type": "choice",
    "text": "Kinek az esküvőjén törik meg a védelmet a halálfalók?",
    "options": [
      "Bill és Fleur",
      "Ron és Hermione",
      "Harry és Ginny",
      "Lupin és Tonks"
    ],
    "answer": 0,
    "explanation": "Bill Weasley és Fleur Delacour esküvőjén érkezik a figyelmeztetés."
  },
  {
    "id": 34,
    "film": 7,
    "type": "number",
    "text": "Hány testvérről szól A három testvér meséje?",
    "answer": 3,
    "explanation": "A mese a három Peverell testvérről és az ereklyékről szól."
  },
  {
    "id": 35,
    "film": 7,
    "type": "picture",
    "text": "Melyik horcruxot viselik felváltva a bujkálás során?",
    "options": [
      "Mardekár medálját",
      "Hugrabug kelyhét",
      "Hollóháti Hedvig diadémját",
      "Tom Denem naplóját"
    ],
    "answer": 0,
    "explanation": "A medál negatívan hat arra, aki viseli.",
    "image": "locket"
  },
  {
    "id": 36,
    "film": 8,
    "type": "choice",
    "text": "Ki pusztítja el Naginit?",
    "options": [
      "Neville Longbottom",
      "Ron Weasley",
      "Draco Malfoy",
      "Seamus Finnigan"
    ],
    "answer": 0,
    "explanation": "Neville Griffendél kardjával végez Naginivel."
  },
  {
    "id": 37,
    "film": 8,
    "type": "choice",
    "text": "Melyik bankból menekülnek el egy sárkány hátán?",
    "options": [
      "Gringotts",
      "A Varázslóbank",
      "A Roxforti Kincstár",
      "A Mágiaügyi Bank"
    ],
    "answer": 0,
    "explanation": "A Gringotts mélyén őrzött sárkány segíti a menekülést."
  },
  {
    "id": 38,
    "film": 8,
    "type": "choice",
    "text": "Hol található Hollóháti Hedvig diadémja?",
    "options": [
      "A Szükség Szobájában",
      "Dumbledore irodájában",
      "A Tiltott Rengetegben",
      "A Bagolyházban"
    ],
    "answer": 0,
    "explanation": "A diadém az elrejtett tárgyakkal teli Szükség Szobájában van."
  },
  {
    "id": 39,
    "film": 8,
    "type": "number",
    "text": "Hány évvel később játszódik a film pályaudvari zárójelenete?",
    "answer": 19,
    "explanation": "A zárójelenet tizenkilenc évvel a csata után játszódik."
  },
  {
    "id": 40,
    "film": 8,
    "type": "picture",
    "text": "Melyik három tárgy együtt a Halál ereklyéi?",
    "options": [
      "A pálca, a kő és a köpeny",
      "A kard, a medál és a kehely",
      "A napló, a gyűrű és a diadém",
      "A térkép, a seprű és az időnyerő"
    ],
    "answer": 0,
    "explanation": "A bodzapálca, a feltámadás köve és a láthatatlanná tévő köpeny alkotják az ereklyéket.",
    "image": "hallows"
  }
];
