export const alibis=`A karanténkulcsot reggel leadtam.|A naplóban még nincs aláírás. A kabátom az esőtől nedves.
Csak a borítókkal dolgozom.|A festék a címlapról került rám. Igaz, az csak fekete volt.
Egész nap a lelátón ültem.|A pályagép vezetője láthatott. Ha felnézett.
A pálmaházban nappal öntözök.|A locsoló időzítőjét éjfélre állítottam. Nem hittem, hogy akkor nyílik.
A zsűri távozása után már nem jártam bent.|A retusasztal fiókját én zártam be. A zsűri sosem figyel rá.
Csak a húrokat cseréltem ki.|A húrok útban voltak. Alattuk zörgött valami.
Én csak a bójákat kötöztem le.|A zászlókötélre is én kötöttem azt a dupla csomót. Még tegnap.
A fejet meg sem tudnám emelni.|A talicska kereke azért fehér, mert gipszet hoztam.
A mintákhoz csak a zsűri nyúlhatott.|A tálcákat én forgattam meg, hogy olvasható legyen a szám.
A karórámról olvastam le a zárórát.|Az enyém is pontosan délben állt meg. Azóta sem húztam fel.
A döntőt a büféből néztem.|A szervánál pont a vonal mellett álltam. Csak egy pillanatra.
A királyt az első felvonásban láttam utoljára.|A koronát külön tettem el, nehogy a díszlet alá guruljon.
A csapot már a váltás előtt elzártam.|A vödör azért ragad, mert felfogtam az első pár litert.
A váltóházban végig sötét volt.|A postakocsi ablaka alatt találtam meg a zseblámpámat.
A szirénát a tetőről hallgattam.|Füldugó volt rajtam, inkább a lámpát figyeltem.
A telefonomat az öltözőben hagytam.|A vakut én kapcsoltam ki, mert becsillant a tubusokon.
A gépházat a vetítés előtt lezártuk.|A lencse kupakját később hoztam le a vetítőtől.
Reggel nem volt nálam adó.|A dallamot én választottam ki a tegnapi próbán.
A bajnokot csak a kifutón láttam.|A boksz reteszét megolajoztam, mert zavarta a lovat.
Az irattár kulcsát leadtam a portán.|A tintapárnát még visszavittem a dátumbélyegző mellé.
A szalag mellett csak dobozokat hajtogattam.|A nyomtató megakadt, egyetlen címkét újra lehúztam.
Az üvegdíjat kesztyűben sem fogtam meg.|A csomagolását én béleltem ki. A másolat ugyanolyan nehéz.
A mérleget tegnap hitelesítették.|A félkilós súlyt alul hagytam, hogy ne zörögjön.
A gyűjteményt csukott albumban hoztam.|A pauszlap a hátsó oldalra tapadt, amikor elraktam.
A különjárat végig a főúton maradt.|A rakparti kitérő csak pár perc volt, még jegyet sem adtam.
A szelencét már üresen vettem át.|A felső fedelet kinyitottam. Az alsóhoz nem volt kulcsom.
A keverőpulton csak a hangerőt igazítottam.|A szóló elejét és végét megjelöltem. Az csak munkajel.
A tálakhoz égetés előtt tilos hozzáérni.|A monogramot nedves agyagba kell nyomni. Én csak megmutattam.
A lámpa egész éjjel észak felé nézett.|A forgatókart megmozgattam. A csónak akkor már a partnál volt.
A keverés után végig az asztalon volt a kezem.|A tartalék csomagot én bontottam ki. Egy lap sarka meghajlott.`.split('\n').map(x=>x.split('|'));

// A szám a helyszíni rejtvény válasza, a második mező a levezetés.
const riddles=`Két egymást követő villanás között három másodperc telik el. Mennyi idő az elsőtől a negyedikig?|3 × 3|9
A szerelvény 23:48-kor indul, 00:17-kor ér be. Hány perc az út?|12 + 17|29
Egy óránként 15 fokot forduló kupolát két órája indítottak. Hány fokot fordult?|15 × 2|30
A békalencse naponta duplázódik. A 18. napon fedi be a tavat. Hányadik napon fedte a felét?|18 − 1|17
A homokóra 7 perces. Kétszer teljesen lepereg. Hány perc telt el?|7 + 7|14
Nyolc színész páronként egyszer kezet fog. Hány kézfogás történik?|8 × 7 ÷ 2|28
A roncs 36 méter mélyen van. Feljössz az út harmadáig. Hány méter mélyen vagy?|36 − 12|24
A könyv 21. oldalától a 33. oldalig minden oldalon pecsét van. Hány pecsét ez?|33 − 21 + 1|13
Hajnalban mínusz 13 fok volt, délben plusz 6. Hány fokkal melegedett?|13 + 6|19
A fogaskerék 60 fogából egy fordulat alatt minden ötödik cseng. Hány csengést hallasz?|60 ÷ 5|12
A holdkomp 72 egységnyi levegőjének negyede maradt. Mennyi ez?|72 ÷ 4|18
A körben minden harmadik szék kék. Kilenc kék van, teljes hármasokban. Hány szék van?|9 × 3|27
Öt egymásba nyíló terem előtti őrök száma 1, 2, 4, 8, 16. Hány őr van összesen?|1 + 2 + 4 + 8 + 16|31
A felvétel 44 perc. Másfélszeres helyett kétszeres sebességgel hallgatod. Hány perc kell hozzá?|44 ÷ 2|22
A láva percenként 4 métert halad. Hány perc alatt ér a 100 méterre álló hídhoz?|100 ÷ 4|25
A komp 7 sorában 6 ülés van. Nyolc üres. Hány utas ül?|42 − 8|34
Két hold 5 és 7 óránként tér vissza. Hány óra múlva találkoznak először a kiindulópontban?|5 és 7 legkisebb közös többszöröse|35
Hat alapszínből két eltérőt választasz. A sorrend mindegy. Hány keverék lehet?|6 × 5 ÷ 2|15
Az idegen számláló kettes számrendszerben 10101-et jelez. Mi ez tízesben?|16 + 4 + 1|21
Hány éves a fa, ha 41 évgyűrűt számolsz, és évente egy nő?|41 × 1|41
Hét bányász fejenként hat követ talál. Hány kő van?|7 × 6|42
A templom 64 fáklyájának fele kialudt. Hány ég?|64 ÷ 2|32
A hajtómű 180 fordulatot tesz 5 perc alatt. Mennyi egy perc alatt?|180 ÷ 5|36
A toronyban 50 fok vezet fel. A 11. lépcsőn vagy. Hány maradt?|50 − 11|39
Négy kagylóban 8, 9, 10 és 11 gyöngy van. Mennyi összesen?|8 + 9 + 10 + 11|38
A film 24 képkocka másodpercenként. Hány kocka két másodperc?|24 × 2|48
A széf száma a legkisebb kétjegyű prímszám. Melyik az?|A 10 páros, a következő csak 1-gyel és önmagával osztható|11
A holdkertben 9 ágyásban 5 virág nyílik ágyásonként. Hány virág?|9 × 5|45
Az antenna 6 percenként jelez. Az elsőtől a tizedik jelzésig hány perc telik el?|9 × 6|54
A bűvész 52 lapból négy ászt és négy királyt vesz ki. Hány lap marad?|52 − 8|44
A zongorán 88 billentyűből 36 fekete. Hány fehér?|88 − 36|52
A karaván óránként 8 km-t megy. Mennyit tesz meg hét óra alatt?|8 × 7|56
A bunker 81 adagjának harmadát kiosztották, hármat félretettek. Hány szabad adag van?|81 − 27 − 3|51
A szobrok számai 1, 3, 7, 15, 31. Mindig duplázz, majd adj egyet. Mi jön?|31 × 2 + 1|63
A híd 12 pillére egyenes vonalban, 6 méterenként áll. Milyen messze van az első az utolsótól?|11 × 6|66
Nyolcszor nyolc jéglapból hat eltörik. Hány ép marad?|64 − 6|58
A rózsa három ágán 21-21 tövis van. Négy letörik. Mennyi marad?|63 − 4|59
Három körpálya 12, 18 és 24 perc alatt zárul. Mikor érnek egyszerre újra a rajthoz?|A legkisebb közös többszörös|72
A laboroldat 300 ml. Negyede színezék. Hány ml a színezék?|300 ÷ 4|75
Kilenc expedíció mindegyike kilenc térképet hozott. Mennyi van összesen?|9 × 9|81`;
export const seals=riddles.split('\n').map(row=>{const [question,hint,n]=row.split('|');return {question,hint,value:Number(n)}});

export const painting=i=>'<div class="painting10 tile10-'+i+'" aria-hidden="true"></div>';
const print=[
 ['A szedőteremben még meleg a prés. A regény utolsó sorában a „hazajött” helyett „elment” áll. A kiadó szerint ez a szerző utolsó kívánsága. Hol kezdesz?','A próbanyomatnál','A futárnál'],
 ['A kefelevonaton két kéz írása látszik. A fekete tinta alatt lila betűk derengenek.','Átvilágítom az ívet','Csak a felső réteget fotózom le'],
 ['A futár két azonos borítékot hozott. Az egyiken tegnapi bélyegző van, a másikat valaki ma dobta be.','A mai bélyegzőt vizsgálom','A tegnapi levél feladóját hívom'],
 ['A szerző válasza egyértelmű. „Az utolsó sort sosem javítottam. Csak egy nevet írtam a lap aljára.” A kihúzott név alatt átüt egy évszám.','Lefoglalom az eredetit','A kiadónak adom az egyetlen példányt'],
 ['Az igazgató sürget. „A teherautó a rámpán áll. A névre szóló példányért egy gyűjtő már fizetett.” A nyomdai ív még nincs hitelesítve.','Megállítom a szállítást','Elengedem a szállítmányt']
];
const rink=[
 ['A döntő előtt a vitrin üres. A jégen két párhuzamos karc vezet a palánkhoz. A bemondó még öt percet kér.','Megnézem a jeget','Visszanézem a közvetítést'],
 ['A karcok a pályagép alatt folytatódnak. A gép még jár, a hengerén aranyszínű por csillog.','Leállíttatom a gépet és mintát kérek','Megvárom, amíg befejezi a kört'],
 ['A közvetítésben a díj látszik, de az óra ugyanazt a percet mutatja kétszer.','A bemondót kérdezem','Elkérem a vágatlan fájlt'],
 ['Egy régi bajnok neve rajzolódik ki a rézlemezen. A jelenlegi döntős azt állítja, hogy a díj mindig névtelen volt.','Fotóval együtt jegyzőkönyvezem','Átadom a lemezt a döntősnek'],
 ['A díjat visszatették. A talp helyén friss ragasztó csillan. A zsűri már indulna a dobogóra.','Kérem a leltári képet','Engedem a díjátadót']
];
export function extraMove(s,k){
 if(k==='pressroom'||k==='icecase')return Object.assign(s,{caseId:k==='pressroom'?1:2,extra:true,step:0});
 if(k==='railway'||k==='stars')return Object.assign(s,{site:k==='railway'?1:2,extra:true,rails:[0,0,0],rings:[0,0],msg:''});
 const n=+k.at(-1);
 if(k.startsWith('choice')){
 if(!s.step)s.step=n+1;
 else if(s.step<3)s.step=n===s.step-1?3:4;
 else s.closed=n===1?2:s.step===3?1:3;
 }
 if(k.startsWith('lever'))s.rails[n]^=1;
 if(k.startsWith('rotate')){
 s.rings[n]=(s.rings[n]+1)%8;
 if(n===0)s.rings[1]=(s.rings[1]+2)%8;
 }
 if(k==='testline'){
 s.won=s.site===1?s.rails.join('')==='101':s.rings.join('')==='31';
 if(!s.won)s.msg=s.site===1?'A biztosítóberendezés blokkolta az indulást.':'A két csillag még nem fedi a célkeresztet.';
 }else s.msg='';
}
export function extraView({s,button:b,show,finish}){
 if(s.caseId){
 const first=s.caseId===1,name=first?'Századik oldal':'Fagyott ígéret';
 if(s.closed)return finish(name,(first?
 ['','Az eredeti ív megmarad. A gyűjtő a dedikálást kereste, a szövegcsere csak elterelés volt.','Az eredeti eltűnik a gyűjtő irattárában. A kéziratot már nem tudjátok hitelesíteni.','A fuvar leáll, de az aláírás eredete bizonyítatlan marad.']:
 ['','A fénykép és a lemez alapján helyreállítják a régi bajnok nevét.','A lecsiszolt névvel együtt a bizonyíték is eltűnik.','A leltárból kiderül a csere, de a tettes kiléte nyitott marad.'])[s.closed],s.closed===1?120:s.closed===3?30:0);
 const [scene,...actions]=(first?print:rink)[s.step];
 return show(name,'Döntési történet · '+(s.step===0?1:s.step<3?2:3)+' / 3',painting(first?8:10)+'<blockquote>'+scene+'</blockquote>'+actions.map((x,i)=>b(x,'choice'+i)).join(''));
 }
 const rail=s.site===1;
 if(s.won)return finish(rail?'Szabad a pálya':'A kupola kinyílt',rail?'A szerelvény a hídon át a harmadik vágányra ér.':'A két csillag egy vonalban áll a távcsővel.',120);
 show(rail?'Éjféli expressz':'Az üres csillagda',rail?'Az alagút lezárva. A hídra a jobb oldali ágon jutsz, utána a bal sín visz az állomásra. A harmadik vágány az utolsó elágazás jobb oldalán van.':'Mindkét gyűrű 0-tól 7-ig számozott. A külső minden lépése két osztással továbbviszi a belsőt is. A belső önállóan is forgatható.',
 painting(rail?9:11)+(rail?s.rails.map((v,i)=>b(['Híd','Állomás','Vágány'][i]+' · '+(v?'Jobb ↗':'Bal ↖'),'lever'+i,!!v)).join(''):
 '<blockquote>Cél · külső 3, belső 1</blockquote>'+s.rings.map((v,i)=>b((i?'Belső':'Külső')+' · '+v+' ↻','rotate'+i)).join(''))+b(rail?'Útvonal ellenőrzése':'Fókuszálás','testline',true)+'<p role="status">'+s.msg+'</p>');
}
export function extras(b,crime){
 return '<div class="extras10"><h2>'+(crime?'Döntési történetek':'Önálló szerkezetek')+'</h2>'+(crime?b('Századik oldal','pressroom')+b('Fagyott ígéret','icecase'):b('Éjféli expressz','railway')+b('Az üres csillagda','stars'))+'<h2>Klasszikus változatok</h2></div>';
}
