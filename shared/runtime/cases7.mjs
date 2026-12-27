export const cases=`Mélységi csend|akvárium|Leállt a korallmedence szivattyúja.|sós víz|a szűrőházban|Egy ritka kagylót akart átvinni a karanténból.|tépett uszony
Századik oldal|nyomda|Kicserélték a regény utolsó oldalát.|lila nyomdafesték|a prés alatt|A szerző titkos dedikálását kereste.|elszakadt borító
Fagyott ígéret|jégpálya|Eltűnt a döntő előtt az aranykorcsolya.|kék jégfesték|a pályagépnél|A talpba gravírozott nevet próbálta eltüntetni.|kioldott cipőfűző
Az éjféli kert|pálmaház|Valaki levágta az egyetlen éjszaka nyíló virágot.|sárga virágpor|a szellőzőnél|Egy rivális kertészetnek ígérte a virágot.|üres kaspó
Kettős expozíció|műterem|Eltűnt a pályázat nyertes fotója.|fekete tus|a retusasztalon|A képen látszott a hamisított háttér széle.|lemerült vaku
A hatodik húr|hangszerbolt|A bemutató gitár üregében nincs ott a levél.|piros pác|a javítópadon|Az örökségről szóló sorokat kereste.|pengető
Félárbóc|vitorlásklub|A rajtzászló helyett fehér vásznat húztak fel.|zöld kötélrost|a csörlőnél|A tartalék csapat indulását akarta elérni.|szakadt vitorla
Kövek között|kőtár|A szobor fejét gipszmásolatra cserélték.|fehér gipszpor|a talapzat mögött|Az eredetit magángyűjtőnek szánta.|repedt váza
Füstjel|pörkölő|A kóstoló mintáit összecserélték.|kávéolaj|a darálónál|A saját keverékét akarta döntőbe juttatni.|törött bögre
Pontatlan idő|órabolt|Minden óra egyszerre állt meg.|bronzpor|a biztosítéknál|A kirakat mechanikus zárját akarta oldani.|leesett mutató
Vörös salak|teniszklub|A kupadöntő eredménylapja eltűnt.|vörös por|a pályakapunál|Egy vitatott szerva pontját akarta átírni.|lyukas labda
A tizenkettedik szék|bábszínház|A király bábja eltűnt a finálé előtt.|aranyfonal|a díszletfalnál|A koronába rejtett üzenetet kereste.|gyerekjegy
Üres hordó|almáskert|Az első préselés levét leengedték.|almahéj|a csap alatt|A hibás receptet próbálta leplezni.|kosárfül
A zöld jelzés|modellvasút|A postavagon másik vágányon kötött ki.|grafitos zsír|a kézi váltónál|Egy apró kulcsot rejtett el a vagonban.|játékkatona
Szürke égbolt|meteorológiai állomás|A viharjelzés naplója eltűnt.|vörös viasz|a mérőházban|Egy elmaradt riasztás nyomát akarta törölni.|elsodort sapka
Egy csepp kék|festékgyár|Az új szín receptjét lefényképezték.|indigó|a keverőpultnál|El akarta adni a különleges árnyalatot.|kiszakadt zsák
Árnyék a falon|árnyékszínház|A vetítő hátából kivették a lencsét.|korom|a lámpabúrán|Meg akarta akadályozni a régi felvétel bemutatását.|tollas kalap
A néma rádió|hegyi menedékház|A reggeli üzenet helyett zene szólt.|fenyőgyanta|az antenna tövében|A lezárt ösvényen érkező társnak jelzett.|elázott térkép
Hármas fogat|lovarda|Kinyitották a bajnok bokszát.|szalmatörek|az alsó retesznél|Ki akarta cserélni a ló azonosítóját.|régi patkó
A hetedik pecsét|okmánytár|Egy rendelet fejlécére új dátum került.|karmazsin tinta|a bélyegzőnél|Meg akart hosszabbítani egy lejárt engedélyt.|számológép
Téves kézbesítés|kerékpáros futárbázis|Az összes címkét eggyel arrébb ragasztották.|narancs ragasztó|a csomagpolcon|Egyetlen küldeményt akart észrevétlenül eltéríteni.|defektes gumi
Üvegszív|üvegfúvó műhely|A kiállítás fődíja buborékos utánzat lett.|kobaltkék üvegpor|a hűtőpolcnál|Az eredetit ajándéknak szánta.|kifordított kesztyű
Szakadt háló|halpiac|A mérleg mindig fél kilóval többet mutat.|pikkely|a súlyok mögött|Az extra bevételt gyűjtötte.|rozsdás horog
Hamis útlevél|bélyegmúzeum|A gyűjtemény legritkább darabját átragasztották.|keményítő|a vitrin peremén|A papír hátoldalán lévő térképet másolta.|boríték
Kései indulás|buszgarázs|A különjárat útvonala megváltozott.|fehér kréta|a diszpécserpultnál|Egy titkos megállót iktatott be.|elveszett bérlet
Ködös reggel|teaház|Eltűnt az ünnepi szelence.|jázminlevél|a tálalókocsinál|A dupla fedélbe rejtett családi képet kereste.|csorba csésze
Láthatatlan ütem|táncstúdió|A bemutató zenéjéből egy perc hiányzik.|ezüst csillám|a keverőnél|A rivális szólóját akarta kivágni.|törött tükör
Kettétört kör|kerámiaiskola|A kész tálakat égetés előtt megjelölték.|nedves agyag|a korongnál|A végzősök munkáit sajátjaként akarta eladni.|száraz ecset
Szabad jelzés|világítótorony|A jelzőfény egy másik öböl felé fordult.|sárgaréz forgács|a forgatókarnál|A part menti csónaknak mutatott titkos útvonalat.|madártoll
Az utolsó lap|kártyaklub|A döntő paklijában két pikk ász van.|kármin festék|a kártyakeverőben|A saját jelölt lapját tette a pakliba.|zseton`.split('\n').map(s=>s.split('|'));
const names='Anna Balázs Cili Dávid Eszter Feri Gréta Huba Ilona János Kata Lajos Mari Nándor Olga Pál Réka Sára Tibor Zita'.split(' ');
export function portrait(n){
 const skin=['#edb08b','#8c543f','#ffcfad','#b57959'][n%4],hair=['#492333','#e7a443','#181932','#773640','#584641'][n%5];
 return `<svg width="66" height="70" viewBox="0 0 64 68" aria-hidden="true"><rect width="64" height="68" rx="14" fill="hsl(${n*47} 42% 23%)"/><path d="M5 68Q8 47 32 47T59 68" fill="hsl(${n*67} 70% 66%)"/><ellipse cx="32" cy="31" rx="18" ry="22" fill="${skin}"/><path d="${n%2?'M13 34Q4 3 35 6Q60 8 51 35L41 18L15 25Z':'M12 38Q3 1 32 4Q62 1 52 44L45 22L20 16Z'}" fill="${hair}"/><path d="M21 31h5m12 0h5M26 42q6 ${n%3*3} 12 0" fill="none" stroke="#311b32" stroke-width="3" stroke-linecap="round"/>${n%3?'':'<g fill="none" stroke="white"><circle cx="23" cy="31" r="7"/><circle cx="41" cy="31" r="7"/></g>'}</svg>`;
}
export function evidence(i){
 const [title,site,event,trace,where,motive,decoy]=cases[i],who=[0,1,2,3].map(k=>names[(i+k*3)%names.length]),culprit=(i*7+1)%4;
 const hour=10+i%9,t=12+i,slot=(i*3+2)%4;
 const spots=['bejárat','belső folyosó','munkaállomás','kijárat'];
 const order=[0,1,2,3].map(x=>(x+slot)%4);
 const marks=[trace,'kavics','papírpor','szürke szösz'];
 const statements=who.map((name,k)=>{
 const j=(4+k-culprit)%4;
 return [name,j===0&&i<3?['A karanténkulcsot már reggel leadtam. A szűrőt ma nem is láttam.','Csak a borítókkal dolgozom. A préshez nem nyúltam.','A jégen sem jártam, egész nap a lelátón ültem.'][i]:j===0?'A riasztás előtt már elmentem.':j===1?'Végig a bejáratnál álltam.':j===2?'A folyosón vártam.':'A kijáratnál telefonáltam.',
 j===0&&i<3?['A kulcsnaplóban még nincs ott az aláírásom. A nedves kabát? Kint esett.','A festék a címlapról került rám. Igaz, az csak fekete volt.','A gépkezelő is láthatott. Vagyis láthatott volna, ha a lelátó felé néz.'][i]:j===0?'A belépőmet talán kölcsönadtam.':j===1?'A portás végig látott.':j===2?'A biztonsági őr mellettem állt.':'A hívás alatt a kapukamera rögzített.',
 'Kabátminta · '+marks[j]];
 });
 const clues=[where+' · '+trace,'Korábbi leltár · '+decoy+' (tegnapi lelet)','A kapu '+hour+':'+(t-2)+' és '+hour+':'+(t+4)+' között zárva volt.','A riasztó '+hour+':'+t+'-kor jelzett.'];
 return {title,site,event,who,culprit,motive,statements,clues,order,spots,trace,events:['Érkezés','Kapuzárás','Riasztás','Kapunyitás'].map((v,k)=>v+' · '+hour+':'+(t+[-5,-2,0,4][k]))};
}
export function detective(h){
 const {s,button:b,show,finish}=h;
 if(s.caseId==null)return show('Ügytár','30 új ügy. Vizsgáld át a helyszínt, kérdezz rá az alibikre, és rendezd időrendbe az eseményeket.',cases.map(([v],i)=>b(v,'story'+i)).join(''));
 const d=evidence(s.caseId),i=s.caseId;
 const r=report(i);
 if(s.review&&!s.closed)return show(d.title,'Zárójelentés · Az indíték',`<blockquote>${r.text}</blockquote><p>Mit támaszt alá az új bizonyíték?</p>${r.answers.map((v,k)=>b(v,'reason'+k,s.reason===k)).join('')}${s.reason!=null?'<h2>Kit vádolsz?</h2>'+d.who.map((n,k)=>b(n,'blame'+k)).join(''):''}${b('Vissza a táblához','board')}`);
 const card=k=>'<article>'+portrait(i+k*3)+'<b>'+d.who[k]+'</b>'+b('Hol voltál?','ask'+k)+(s.asked[k]?'<p>'+d.statements[k][1]+'</p>'+b('Mi igazolja?','check'+k):'')+(s.asked[k]===2?'<p>'+d.statements[k][2]+'</p>'+b(d.statements[k][3],'coat'+k,s.coat===k):'')+'</article>';
 if(s.closed)return finish(s.closed===1?'Az ügy lezárva':s.closed===3?'A tettes megvan, az indíték téves':'Téves vád',d.who[d.culprit]+' kabátján és a helyszínen ugyanaz maradt: '+d.trace+'. '+d.motive,s.closed===1?150:s.closed===3?65:20);
 show(d.title,d.site+' · '+d.event,`
 <div class="floor7">${d.order.map(k=>b(d.spots[k]+(s.found[k]?' ✓':''),'find'+k)).join('')}</div>
 <h2>Bizonyítékok</h2><p>Jelöld meg a helyszíni anyagnyomot és a hozzá tartozó kabátmintát.</p>
 ${d.order.filter(k=>s.found[k]).map(k=>b(d.clues[k],'clue'+k,s.clue===k)).join('')}
 <div class="portraits7">${[0,1,2,3].map(card).join('')}</div>${b('Nyomok összekötése','link')}
 <p>${s.linked?'Összekötve · '+d.who[d.culprit]+' és '+d.trace:s.note||''}</p>
 <h2>Idővonal · ${s.seq.length}/4</h2><p>Érintsd meg a bejegyzéseket időrendben.</p>
 ${[2,0,3,1].map(x=>(x+i)%4).map(k=>b(d.events[k],'time'+k,s.seq.includes(k))).join('')}
 ${s.seq.length===4&&s.linked&&s.asked.every(v=>v===2)&&s.found.every(Boolean)?s.deep?b('Forenzikus jelentés megnyitása','review',true):'<h2>Ki tette?</h2>'+d.who.map((n,k)=>b(n,'blame'+k)).join(''):'<p>A vádemeléshez mind a négy helyet és alibit vizsgáld meg, kösd össze a nyomokat és fejezd be az idővonalat.</p>'}`);
}
export function investigate(s,key){
 const k=+key.match(/\d+$/)?.[0];
 if(key==='review')s.review=true;
 else if(key==='board')s.review=false;
 else if(key.startsWith('reason'))s.reason=k;
 else if(/^(story|file)/.test(key))Object.assign(s,{deep:key.startsWith('story'),caseId:k,asked:[0,0,0,0],found:[false,false,false,false],seq:[]});
 else if(key.startsWith('find'))s.found[k]=true;
 else if(key.startsWith('ask'))s.asked[k]=Math.max(1,s.asked[k]);
 else if(key.startsWith('check'))s.asked[k]=2;
 else if(key.startsWith('coat')){s.coat=k;s.linked=false}
 else if(key.startsWith('clue')){s.clue=k;s.linked=false}
 else if(key==='link'){s.linked=s.clue===0&&s.coat===evidence(s.caseId).culprit;s.note=s.linked?'':'Ez a két nyom nem egyezik.'}
 else if(key.startsWith('time')){if(k===s.seq.length)s.seq.push(k);else if(!s.seq.includes(k)){s.seq=[];s.note='Felborult az időrend, kezdd újra.'}}
 else if(key.startsWith('blame')&&s.linked&&s.seq.length===4&&s.asked.every(v=>v===2)&&s.found.every(Boolean))s.closed=k===evidence(s.caseId).culprit?(s.deep&&s.reason!==report(s.caseId).correct?3:1):2;
}

const records=`A vízszint nem csökkent. A karantén mérlegén viszont pontosan egy meszes héj súlya hiányzik.|A szűrőt akarta kimosni.|A medencét akarta leereszteni.
A selejtes íveken is ugyanaz a szöveg. Az eredetin viszont átüt egy kézzel írt név a szerző aláírása alatt.|A befejezést akarta átírni.|A nyomdai hibát akarta javítani.
A penge ép. A talpon a csiszolóporból egy rézbetű áll ki.|A pengét akarta tompítani.|A fűzőt akarta megjavítani.
A növényház hűtőládáján a szomszédos faiskola átvételi kódja áll. A szár friss, betegségnek nyoma sincs.|Fertőzés miatt metszett.|Szárított mintát gyűjtött.
A negatívon a felhők pontosan ismétlődnek. Az eredeti képre valaki átlátszó fóliát ragasztott.|A fényképezőgépet akarta eladni.|A portré modelljét védte.
A boríték sarkán közjegyzői bélyegző van. A hagyatéki tárgyalás holnap kezdődik.|Hangolási útmutatót keresett.|A gitár árát akarta megtudni.
A második legénység neve már a rajt előtt bekerült az indulók közé.|A versenyt akarta elhalasztani.|Új zászlót akart tervezni.
A párnázott doboz címzettje egy zárt villa tulajdonosa. A leltári számot lekaparták.|Nyilvános kiállítást szervezett.|A leltárt javította.
Az egyik mintán új sorszám van. A hozzá tartozó zsűrilap már a döntő rubrikájában fekszik.|A kóstolót akarta lefújni.|Egy allergént keresett.
A kirakat retesze minden délben kiugrik. Az órát pontosan délig tekerték.|A pontos időt állította be.|Az elemet cserélte.
A vonalbíró lapján az adogatás mellett még nedves a javítófesték.|Új labdát akart kérni.|A pályát akarta locsolni.
A korona bélése felhasítva, az ékkövek sértetlenek. A résben egy papírsarok maradt.|Ékkövet akart lopni.|A széket javította.
A keverési lapon hiányzik egy tizedesvessző. A minőségellenőr délben érkezik.|A hordót akarta eladni.|Kóstolót szervezett.
Az ülésrésben friss sárgarézpor és három apró fog lenyomata látszik.|A menetrendet akarta átírni.|Jegyet keresett.
A viharnaplóból csak a szirénapróba sora hiányzik. A hangrögzítőn végig csend van.|Felhőképet akart javítani.|Esővizet gyűjtött.
A vevő csak ezért a kékért fizetne, a többi tubust bontatlanul visszaküldte.|Ecsetet akart tisztítani.|Vörös festéket keresett.
A vetítési sorrendből csak az archív tekercset húzták ki. A gép működik.|A vetítőt javította.|Új filmet forgatott.
A lezárt út végén talált adó ugyanarra a frekvenciára van hangolva. A páros jelek után valaki visszakopogott.|Időjárás-jelentést hallgatott.|Elemet keresett.
Két névtábla hátán azonos a ragasztó, a patkók érintetlenek.|Patkót cserélt.|A takarmányt mérte ki.
A pecsét alatt átüt a tavalyi dátum. Csak az év utolsó számjegyét javították.|Új címet jegyzett be.|Az iratot akarta megsemmisíteni.
Egyetlen címkét nyomtattak kétszer, a másodikon másik irányítószámmal.|Minden csomagot visszahívott volna.|A mérleget állította be.
Az üres díszdobozban kézzel írt születésnapi kártya lapul. Az árjegyet levágták.|Árverést szervezett.|A selejtet gyűjtötte össze.
A sorszámozott nyugták összege kevesebb, mint a zsebben talált apró. A különbség minden vevőnél azonos.|A hálót foltozta.|A bevételt akarta visszaadni.
A pauszpapíron folyók futnak, a fénykép helye üresen maradt.|Portrét akart rajzolni.|A nevet akarta átírni.
A menetíró egy lakatlan rakparton hat perc állást mutat. A motor végig járt.|Üzemanyagot takarított meg.|A motort szerelte.
Két fedél közé szorult egy fotósarok. A hátán ez áll: Nagyi, 1964.|Pénzt keresett.|A zárat olajozta.
A vágási lista szerint csak a másik előadó tizenhat üteme marad ki.|A tapsot akarta rövidíteni.|A basszust hangolta.
A végzősök munkáiról készült katalógusban minden név helyén ugyanaz az aláírás és eladási ár áll.|Osztálynévsort írt.|A kiállítást akarta bezárni.
A felvillanások után a csónak rendre irányt váltott. A hivatalos hajóút végig sötét volt.|A lámpát tesztelte.|A partot fényképezte.
Egyetlen lap hátoldalán van apró tűszúrás. A bontatlan tartalékból éppen ez a lap hiányzik.|Új szabálykönyvet keresett.|Az egész paklit cserélte.`.split('\n').map(x=>x.split('|'));
export function report(i){
 const d=evidence(i),[text,...falsehoods]=records[i],answers=[d.motive,...falsehoods];
 const order=[0,1,2].map(n=>(n+i*i+Math.floor(i/2)+1)%3);
 return {text,answers:order.map(n=>answers[n]),correct:order.indexOf(0)};
}
