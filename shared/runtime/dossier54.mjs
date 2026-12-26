// A négy válaszadó közül ketten egymást igazolják, egyet a felvétel.
const scripts=[
 ['a zongoránál lapoztunk a próbán','A zongoránál álltunk, még a kottát is elejtettem.','A hangszigetelt fülkében hangoltam.','A színpadon pakoltam a székeket.','a színpadot'],
 ['a peronon bicikliket raktunk fel','A peronon kerékpárokat emeltünk a vonatra.','A csomagmegőrzőnél kerestem az aprómat.','A pénztár előtt várakoztam.','a pénztár előtti sort'],
 ['a pultnál tortát szeleteltünk','Én fogtam a tortatálat a pultnál.','A hűtőkamrában tejszínt kerestem.','Az utcai teraszon szedtem a tányérokat.','az utcai teraszt'],
 ['a nagyteremben képeket mértünk','Én tartottam a mérőszalagot a nagyteremben.','A restaurátorműhelyben mostam ecsetet.','A jegypénztárnál álltam.','a jegypénztárt'],
 ['a fóliasátorban palántáztunk','A fólia alatt adogattam a cserepeket.','A szerszámosban kerestem a metszőollót.','Az udvaron slagot tekertem fel.','az udvart'],
 ['a stúdióban hátteret cseréltünk','Én tartottam a stúdióban a fehér vásznat.','A sötétkamrában vegyszert mértem.','A recepción számláztam.','a recepciót'],
 ['a mólón kötelet bontottunk','A mólón együtt oldottuk ki a csomót.','A hajófenékből vizet mertem.','A darunál álltam sárga mellényben.','a darut'],
 ['a függönyt igazítottuk a színpadon','A színpadi függönyt én fogtam alulról.','A kellékes ládában kártyát kerestem.','A nézőtéren műsort osztottam.','a nézőteret'],
 ['a kifutóban labdáztunk a kutyákkal','A kifutóban én dobtam el a labdát.','A mosókonyhában takarókat hajtogattam.','A kapunál fogadtam az önkénteseket.','a kaput'],
 ['a reggelizőben terítettünk','Én vittem az evőeszközöket a reggelizőbe.','A kazánházban ellenőriztem a nyomást.','A liftben mentem felfelé.','a lift belsejét'],
 ['az aknánál kereket cseréltünk','Én fogtam a kereket az akna mellett.','A gumiraktárban szelepet kerestem.','A mosóban öblítettem egy autót.','a mosót'],
 ['a stúdióban élő interjút adtunk','A stúdióban a másik mikrofonba beszéltem.','A hangarchívumban címkéket írtam.','A büfében vettem kávét.','a büfét'],
 ['a harangnál füldugót próbáltunk','A harang mellett én osztottam a füldugókat.','Az óraszerkezet mögött port töröltem.','A téren az órát néztem.','a teret'],
 ['a próbafülkénél ruhát tűztünk fel','A próbafülkénél én adogattam a gombostűket.','A textilraktárban bársonyt mértem.','A kifutón próbáltam a lépéseket.','a kifutót'],
 ['az olvasóban térképet hajtogattunk','Az olvasóteremben én fogtam a térkép sarkát.','A pincében dobozokat számoztam.','A lépcsőn iratokat cipeltem.','a lépcsőt'],
 ['a kirakatban nyakláncokat rendeztünk','A kirakatban én tartottam a láncokat.','A csiszolónál szerszámot cseréltem.','A kasszánál blokkot adtam.','a kasszát'],
 ['a tetőn antennát állítottunk','A tetőn én húztam meg az antennacsavart.','A szerverteremben kábelt cseréltem.','A vezérlőpultnál ültem.','a vezérlőpultot'],
 ['a pályán hálót feszítettünk','A pályán én fogtam a háló szélét.','A szertárban labdát pumpáltam.','A lelátón zászlót lengettem.','a lelátót'],
 ['a vászon előtt hangot ellenőriztünk','Én beszéltem a mikrofonba a vászon előtt.','A vetítőfülkében izzót kerestem.','A bejáratnál jegyet téptem.','a bejáratot'],
 ['a rakodón zsákokat számoltunk','A rakodón én írtam fel a zsákok számát.','A széfben bélyeget kerestem.','Az ügyféltérben sorszámot húztam.','az ügyfélteret']
];
export function testimony(i,names){
 const [a,b,c,d,place]=scripts[i];
 const [alone,first,second,recorded]=names;
 return {camera:place,lines:new Map([[alone,c],[first,second+' is ott volt, '+a+'.'],[second,first+' is látott. '+b],[recorded,d]])};
}
const tags=['Helyszíni nyom','Riasztás perce','Korrigált perc','Festék','Cipőjel','Alibi nélkül','Rejtekhely','Rekeszkód','Eltűnt tárgy','Tettes'];
export function dossier(item,traces,esc){
 const {drawing,site,interview}=item.dossier;
 const lines=interview?item.a.map(n=>'<details><summary>'+esc(n)+'</summary><p>'+esc(interview.lines.get(n))+'</p></details>').join(''):'';
 return `<section class="case54">
 <svg viewBox="0 0 360 112" aria-hidden="true">
 <rect width="360" height="112" rx="14" fill="#12142b"/>
 <path d="M0 16H360M0 48H360M0 80H360M36 0V112M78 0V112M120 0V112M162 0V112M204 0V112M246 0V112M288 0V112M330 0V112" stroke="#313252"/>
 <path d="M40 31L177 14L298 40L60 79" fill="none" stroke="#ef627a" stroke-width="2"/>
 <g transform="rotate(-9 64 54)"><rect x="28" y="12" width="72" height="88" fill="#f3e7d2"/><rect x="33" y="17" width="62" height="64" fill="#303352"/><path transform="translate(40 25)" d="${drawing}" stroke="#ffe59e" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" fill="none"/></g>
 <path d="M127 26H222V91H127Z" fill="#ffdb91"/><path d="M136 41H210M136 53H192M136 65H205M136 77H175" stroke="#624633" stroke-width="3"/>
 <circle cx="175" cy="27" r="6" fill="#d33556"/>
 <circle cx="277" cy="43" r="29" stroke="#80e5eb" stroke-width="6" fill="#24728788"/><path d="M297 65L327 95" stroke="#ffcd75" stroke-width="12" stroke-linecap="round"/>
 <path d="M260 42Q277 10 294 42M262 50Q276 21 291 51M267 57Q278 31 285 58M276 57L278 50" fill="none" stroke="#cef9ff" stroke-width="3"/></svg>
 <b>${esc(site)} · Bizonyítéktábla (${traces.length}/10)</b>
 ${traces.length?'<ol>'+traces.map((v,k)=>'<li><small>'+tags[k]+'</small><strong>'+esc(String(v))+'</strong></li>').join('')+'</ol>':'<p>A megfejtett nyomok itt gyűlnek.</p>'}
 ${interview?'<h3>Kihallgatás</h3><p>A kamera csak ezt a helyet mutatja: '+esc(interview.camera)+'. Egy embert igazol. Nyisd meg a négy vallomást!</p>'+lines:''}
 </section>`;
}

export function prepareCases(deck,files,random=Math.random){
 for(const item of deck){
  const i=files.findIndex(f=>f[1]===item.scene);
  if(i<0)continue;
  const [icon,,site]=files[i];
  item.dossier={drawing:drawings[i],site};
  if(item.step!==5)continue;
  const rest=item.a.filter((_,k)=>k!==item.correct);
  const recorded=rest.splice(Math.floor(random()*rest.length),1)[0];
  item.dossier.interview=testimony(i,[item.a[item.correct],...rest,recorded]);
  item.q=icon+' '+item.scene+' · 6/10 — Két ember igazolja egymást, egyet a kamera. Kinek nincs igazolt alibije?';
 }
 return deck;
}

// A lefoglalt tárgyak vázlatai a files sorrendjében, 48×48-as rajzmezőn.
const drawings=[
 'M29 14Q16 6 15 19Q20 24 12 25C-1 35 14 49 24 38Q24 31 30 33Q43 30 34 19ZM18 30L39 6M22 33L42 9M36 5L43 12M12 30L21 39',
 'M6 9H42V19A5 5 0 0 0 42 29V39H6V29A5 5 0 0 0 6 19ZM28 10V14M28 20V24M28 30V38M12 17H22M12 25H19',
 'M8 5H40V43H8ZM14 5V43M5 14H11M5 24H11M5 34H11M23 27V21C16 20 20 12 24 15Q28 9 32 15C39 14 38 22 33 21V27ZM23 31H33',
 'M3 7H45V41H3ZM7 11H41V37H7ZM7 32L17 20L25 29L32 23L41 34M32 17a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
 'M8 6H40V42H8ZM8 12H40M8 36H40M24 33V24Q12 26 14 16Q24 16 24 24Q24 14 35 15Q34 25 24 24',
 'M5 7H43V41H5ZM12 7V41M36 7V41M12 24H36M5 14H12M5 33H12M36 14H43M36 33H43M18 17L24 12L30 17',
 'M42 25a18 18 0 1 1-36 0a18 18 0 1 1 36 0M24 7V3M21 3H27M15 35L20 21L33 14L27 28ZM20 21L27 28',
 'M12 31L8 9Q24 4 40 9L36 31M12 25Q24 30 36 25M12 31Q24 35 36 31C49 31 48 41 24 41S-1 31 12 31',
 'M5 11H43V39H5ZM12 21a4 4 0 1 0 8 0a4 4 0 1 0-8 0M10 32Q16 22 22 32M27 21H37M27 27H34M20 7H28',
 'M24 12Q14 5 3 9V37Q15 33 24 40Q33 33 45 37V9Q34 5 24 12V40M9 17L18 19M9 24L18 26M30 19L39 17M30 26L39 24',
 'M27 20A12 12 0 1 0 20 27L36 43L43 36L40 33L36 34L37 29ZM10 13a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
 'M3 9H45V39H3ZM14 17H34A5 5 0 0 1 34 27H14A5 5 0 0 1 14 17ZM14 19V25M34 19V25M11 39L15 32H33L37 39',
 'M24 4V20M14 4H34M35 31A11 11 0 1 1 13 31A11 11 0 1 1 35 31M6 14Q1 28 8 38M42 14Q47 28 40 38',
 'M17 7Q24 17 31 7L42 14L37 23L32 20L40 42H8L16 20L11 23L6 14ZM16 23H32M24 13V22M18 30L15 38M30 30L33 38',
 'M6 6H39Q45 6 42 13H35V37H7V12Q4 10 6 6ZM35 13V7M7 37Q3 42 10 42H30M13 14H28M13 20H28M23 29a4 4 0 1 0 8 0a4 4 0 1 0-8 0M25 33L24 41L28 38L32 41L30 33',
 'M4 17L13 7H35L44 17L24 42ZM4 17H44M13 7L17 17L24 42L31 17L35 7M17 17L24 7L31 17',
 'M10 5H30L39 14V43H10ZM15 5V18H30V5M20 6V18M25 6V18M15 26H34V37H15Z',
 'M12 6H36Q36 28 24 30Q12 28 12 6ZM12 10H5Q5 23 16 23M36 10H43Q43 23 32 23M24 30V37M16 37H32L36 42H12Z',
 'M40 23A18 18 0 1 1 4 23A18 18 0 1 1 40 23M22 41H45M18 14a4 4 0 1 0 8 0a4 4 0 1 0-8 0M18 32a4 4 0 1 0 8 0a4 4 0 1 0-8 0M9 23a4 4 0 1 0 8 0a4 4 0 1 0-8 0M27 23a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
 'M4 13L24 4L44 13V35L24 44L4 35ZM4 13L24 22L44 13M24 22V44M14 9L34 18V28L39 26V16L19 7'
];
