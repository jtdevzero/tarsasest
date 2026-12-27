const staff=[
 ['Anna','biológus','A folyosón futottam, amikor a korallok fölött kialudt a fény. A víz már akkor is állt.','A kamerán én vagyok a kék köpenyben. A kijárat felé futok, mert ott van a tartalék levegőztető.'],
 ['Dávid','gépész','A műszakom végén, tíz előtt öt perccel leadtam a kulcsot. Utána már csak a villamosra vártam.','Jó, visszajöttem. A hűtőládát a hetes mólóra kellett vinnem. Azt mondták, a kagyló nem éli túl itt az éjszakát.'],
 ['Gréta','állatorvos','A nyugati medencénél dolgoztam. A karantén feloldását reggelre terveztük.','A 42-es példány egészséges. A ládát én készítettem elő a holnapi vizsgálatra, és üresen hagytam a mérlegen.'],
 ['János','éjjeliőr','A főkapun senki sem ment ki. A monitoron mégis láttam valakit a szervizajtóban.','A szervizajtó csak belülről nyílik. A felvétel órája a tegnapi leállás óta hét percet siet.']
];
const exhibits=[
 ['Kamerafelvétel','22:12 · A szervizajtón valaki egy fehér ládával távozik. Két perccel később kék köpeny villan a folyosón.'],
 ['Helyi vezérlő','22:03 · Kézi leállítás a gépházban. Azonosító D–4. A nyomás a kapcsolás előtt végig normális.'],
 ['Karanténmérleg','22:04 · A 42-es jelzésű medence tömege 640 grammal csökken. Ugyanabban a percben a fehér láda pontosan ennyivel nehezebb.'],
 ['Aláírt kulcsnapló','21:55 · Dávid leadta a külső kapu kulcsát. A D–4-es személyi karkötő csak 22:09-kor került vissza a dokkolóba. A másik három karkötő 22:00 és 22:08 között a nyugati szárnyban jelzett.']
];
const questions=[
 ['Mikor hagyta el a láda az épületet a valóságban?','22:12','22:05','22:19'],
 ['Miért állt meg a keringetés?','Nyomáshiba','Áramszünet','Helyi kézi leállítás'],
 ['Mi került a ládába?','A 42-es kagyló','A levegőztető','Egy üres mintatartó']
];
const gear=['Tekercs','Biztosíték','Lencse'];
export function coastMove(s,k){
 if(k==='dive'||k==='tower')return Object.assign(s,{chapter:k,...(k==='dive'?{caseId:0}:{site:0}),found:[],heard:[],pressed:[],answers:[],inventory:[],signal:[],msg:''});
 const n=Number(k.at(-1)),a=k.slice(0,-1);
 s.msg='';
 if(a==='inspect')s.found[n]=true;
 if(a==='hear')s.heard[n]=true;
 if(a==='evidence')s.selected=n;
 if(a==='press'){
 s.last=n;
 if(s.selected===[0,3,2,0][n])s.pressed[n]=true;
 else s.msg='Erre nem tud válaszolni. Válassz másik iratot a bizonyítéktáblán.';
 }
 if(k==='trial'||k==='return')s.trial=k==='trial';
 if(a.startsWith('answer'))s.answers[Number(a.at(-1))]=n;
 if(a==='accuse')s.suspect=n;
 if(k==='seal'&&s.suspect!=null&&s.answers.filter(Number.isInteger).length===3)
 s.closed=s.suspect!==1?2:s.answers.join('')==='120'?1:3;
 if(a==='take')s.inventory[n]=true;
 if(a==='fit'){
 s.slot??=[];
 if(n===[1,0,2][s.slot.length]){s.slot.push(n);s.msg=['Az áramkör védett.','A forgómotor elindult.','A lencse a helyére kattant.'][s.slot.length-1]}
 else s.msg='Nem illeszkedik. Nézd meg az ajtó belső rajzát.';
 }
 if(a==='pulse'&&s.signal.length<5)s.signal.push(n);
 if(k==='undo')s.signal.pop();
 if(k==='flash'){
 if(s.signal.join('')==='1001')s.power=true;
 else {s.signal=[];s.msg='A hajó nem válaszolt. Két hosszú jel közé tegyél két rövidet.'}
 }
 if(a==='aim')s.heading=n;
 if(k==='send'&&s.power&&s.heading!=null)s.won=s.heading===2?1:2;
}
const scene=tower=>'<div class="art9 '+(tower?'tower9':'sea9')+'" aria-hidden="true"></div>';
export function feature9(b,crime){
 return '<div class="feature9">'+scene(!crime)+b((crime?'Mélységi csend':'A köd tornya')+' · Rendezői változat',crime?'dive':'tower',true)+'</div>';
}
export function coast({s,button:b,show,finish}){
 if(s.chapter==='tower')return tower({s,b,show,finish});
 if(s.closed)return finish(['','A hetes móló','Téves vád','Hiányos vádirat'][s.closed],
 ['','A 22:05-ös indulás után még elértek a mólóra. Dávid átadja a ládát. A kagyló sértetlen. A fedél alatt egy cetli lapul: „A torony fényét figyeld.”','Miközben az ártatlan kollégát kérdeztétek, Dávid a hetes mólóhoz ért. A D–4-es karkötő az ő alibijét cáfolta.','Dávidot feltartóztatják, de a láda továbbmegy. A kamera sietett. A kézi leállítás után a mérleg a 42-es kagyló áthelyezését rögzítette.'][s.closed],s.closed===1?200:s.closed===3?70:15);
 const ready=s.found.filter(Boolean).length===4&&s.pressed.filter(Boolean).length===4;
 const files=exhibits.map(([label,txt],i)=>s.found[i]?'<details><summary>'+label+'</summary><p>'+txt+'</p></details>':b(label,'inspect'+i)).join('');
 const panel=staff.map(([name,job,line,reply],i)=>`<article><div class="face9 f9${i}"></div><h3>${name} · ${job}</h3>${s.heard[i]?'<p>„'+line+'”</p>'+(s.pressed[i]?'<blockquote>'+reply+'</blockquote>':b(s.selected==null?'Előbb jelölj ki egy iratot':'Szembesítés · '+exhibits[s.selected][0],'press'+i)+(s.msg&&s.last===i?'<p role="status">'+s.msg+'</p>':'')):b('Kihallgatás','hear'+i)}</article>`).join('');
 const review=questions.map(([q,...a],i)=>'<h3>'+q+'</h3>'+a.map((v,j)=>b(v,'answer'+i+j,s.answers[i]===j)).join('')).join('');
 show('Mélységi csend',s.trial?'III · A végső jelentés':'22:15 · A parti őrség a jelentésedre vár. A szivattyú áll. A fehér láda eltűnt.',
 scene(false)+'<h2>I · Helyszíni iratok</h2>'+files+(s.trial?review+'<h3>Ki vitte el a ládát?</h3>'+staff.map(([x],i)=>b(x,'accuse'+i,s.suspect===i)).join('')+b('Vissza a vallomásokhoz','return')+(s.suspect!=null&&s.answers.filter(Number.isInteger).length===3?b('Jelentés lezárása','seal',true):''):
 '<h2>II · Bizonyítéktábla</h2><p>Nyisd le az iratokat, majd válassz egyet a szembesítéshez. Egy irat több tanúnak is mutatható.</p>'+exhibits.map(([x],i)=>s.found[i]?b(x,'evidence'+i,s.selected===i):'').join('')+'<div class="witness9">'+panel+'</div>'+(ready?b('Végső jelentés','trial',true):'<p>Szembesítések · '+s.pressed.filter(Boolean).length+' / 4</p>')));
}
function tower({s,b,show,finish}){
 if(s.won)return finish(s.won===1?'Hajnal a zátonyon':'A köd bezárult',s.won===1?'A hajó a déli csatornába fordul. A hetes móló fölött újra kigyúl a parti őrség fénye.':'A fény a zátonyra esett. A hajó visszafordult a nyílt tengerre. A térképen a keleti sziklától jobbra dél van.',s.won===1?200:25);
 const count=s.slot?.length||0;
 let body='';
 if(count<3){
 body='<h2>I · A gépház</h2><p>Az ajtóba vésett rajz szerint először védd a hálózatot, utána kelts mágneses teret, végül tereld egyetlen sugárba a fényt.</p>'+
 ['A csörlő mögé nézek','Kinyitom a porcelándobozt','Letörlöm a sót az ablakpárkányról'].map((v,i)=>s.inventory[i]?'':b(v,'take'+i)).join('')+
 '<h3>Beszerelve · '+count+' / 3</h3>'+gear.map((v,i)=>s.slot?.includes(i)?'<p>✓ '+v+'</p>':s.inventory[i]?b('Beszerelés · '+v,'fit'+i):'').join('');
 }else if(!s.power){
 body='<h2>II · Fényjel</h2><p>A kikötői jelkönyv szerint a hetes mólót két rövid villanás jelöli, két hosszú közé zárva. A kapitány csak a helyes jelre felel.</p><h3 aria-live="polite">'+(s.signal.map(n=>n?'━':'●').join('　')||'Üres jelmező')+'</h3>'+b('● Rövid','pulse0')+b('━ Hosszú','pulse1')+b('Törlés','undo')+b('Jeladás','flash',true);
 }else body='<h2>III · Az utolsó fordulat</h2><p>A rádió recseg. „A keleti szikla felé nézünk. A járható csatorna tőlünk jobbra, derékszögben van.” Irányítsd oda a fényt. Egy próbád van.</p>'+['Észak','Kelet','Dél','Nyugat'].map((x,i)=>b(x,'aim'+i,s.heading===i)).join('')+(s.heading!=null?b('Fény rögzítése','send',true):'');
 show('A köd tornya','23:40 · A hetes móló előtt egy hajó vár. A vihar elvitte a jelzőfényt.',scene(true)+body+'<p role="status">'+s.msg+'</p>');
}
