export const titles=['Birodalmak','Alvilág','Tőzsdecápák','Katasztrófa','Időhurok','A Tanács','Kincsvadászok','Bűnszövetkezet'];
export const rules=[
 'Két uralkodó, 12 lépés. Terjeszkedj szomszédos mezőre, vagy köss egykörös fegyverszünetet. Mezőnként 1 pont, középen +2. Foglaláskor +1 arany. Négy arany ér egy pontot. Két adószedéshez közben foglalnod kell. A középső erőd egy ostromot véd ki.',
 'Négy játékos közül egy besúgó. Titokban nézzétek meg a szerepeteket, vitassátok meg a vallomásokat, majd szavazzatok.',
 'Két befektető, hat kereskedési nap. A nap végén változnak az árak. A készpénz és a részvények együtt számítanak.',
 'Közösen védjétek meg a várost hat hullámon át. Minden körben csak egy körzetbe jut erősítés. Egyik sem eshet nullára.',
 'Állítsd helyre a hat idősíkot két szakaszban. Egy gomb önmagát és a jobb szomszédját fordítja át. Szakaszonként hat lépésed van. Az utolsó gomb az elsővel alkot párt.',
 'Négy tanácstag három előterjesztésről szavaz titokban. Csak többséggel fogadtok el javaslatot. Tartsátok fenn a kincstárat és a lakosság bizalmát!',
 'Két expedíció felváltva mozog. Először szerezd meg a kulcsot, majd térj vissza vele középre. A mocsárban egy lépés kimarad.',
 'Kooperatív filmes küldetés. Három jelenetre osszátok be a négy szakértőt. Egy csillagért egyszer visszahívhattok egy szakértőt. A csapatnak legalább hat csillag kell.'
];
const policies=[[[1,-2],[-2,2]],[[2,-3],[-3,3]],[[1,-1],[-2,1]]];
const news=[
 ['A város napfarmot épít.',4,-3],
 ['Éjszakai árufuvarozás indul.',-2,5],
 ['Mindkét vállalat új megrendelést kap.',2,2],
 ['Vihar rongálta meg a napelemeket.',-4,1],
 ['Bezár az éjszakai kikötő.',1,-4],
 ['Újranyílik a kereskedelmi út.',3,2]
];
function bulletin(s,b,t){
 if(!s.market)return s.round===0?b('Haladó piac · hírek és kereslet','market'):'';
 const day=Math.floor(s.round/2),[headline,x,y]=news[s.market[day]];
 return '<blockquote>'+headline+'<br>Nap '+(x>0?'+':'')+x+' · Hold '+(y>0?'+':'')+y+'</blockquote><p>Minden vétel +1, minden eladás −1 az esti árváltozásban. A második játékos látja az első megbízását. Naponta cseréltek kezdést.</p><p>Mai kereslet · '+s.demand.join(' / ')+'</p>'+
 '<details><summary>Piaci napló</summary>'+s.ledger.map((v,i)=>'<p>'+i+'. nap · '+v.join(' / ')+'</p>').join('')+'</details>';
}
function current(s){return s.round%2 ^ (s.market?Math.floor(s.round/2)%2:0)}
const areas=['Kikötő','Kórház','Vízmű'];
const votes=['Nyissuk meg a város kapuit!','Épüljön új híd!','Rendezzünk ünnepet!'];
const jobs=['A maszkabál','A tükörfolyosó','A tetőkerti finálé'];
const experts=['Illuzionista','Akrobata','Színész','Díszlettervező'];
const skill=[[2,0,3,1],[3,1,1,2],[1,3,0,2]];
export function strategyStart(id){
 return {id,moves:0,phase:1,gold:[2,2],fort:[],contract:[false,false],rescue:1,bridge:[1,1],reroll:1,round:0,log:'',land:[1,0,0,0,0,0,0,0,2],peace:false,pact:[1,1],hideout:['pályaudvar','üvegház','uszoda','hangár','múzeum','opera'][Math.floor(Math.random()*6)],spy:Math.floor(Math.random()*4),votes:[0,0,0,0],wallet:[50,50],stock:[[0,0],[0,0]],prices:[9,13],city:[6,6,6],threat:[0,1,2,0,2,1].sort(()=>Math.random()-.5),lights:[0,0,0,0,0,0],budget:5,trust:4,pos:[0,24],key:[false,false],skip:[false,false],used:[],stars:0};
}
const near=(a,b,n)=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))===1;
const end=(s,msg,points=90)=>{s.result=msg;s.xp=points};
const winner=([a,b])=>a===b?'Döntetlen':(a>b?'Borostyán':'Türkiz')+' nyert';
const team=i=>['Borostyán','Türkiz'][i];
export function play(s,key){
 if(s.result)return;
 const t=current(s),a=+key.slice(1),kind=key[0];s.log='';
 switch(s.id){
 case 0:{
 if(key==='bank'){if(s.tax?.[t]){s.log='Két adószedés között szerezz új területet.';return} s.tax??=[false,false];s.tax[t]=true;s.gold[t]+=2;s.peace=false;s.log='Az adó két aranyat hozott.'}
 else if(key==='fort'&&s.gold[t]>=2&&s.land[4]===t+1&&!s.fort[4]){s.gold[t]-=2;s.fort[4]=true;s.peace=false;s.log='A főváros kivédi az első támadást.'}
 else if(key==='pact'&&s.pact[t]){s.pact[t]=0;s.peace=true;s.log='A következő lépésben tilos támadni.'}
 else if(kind==='m'&&s.land[a]!==t+1&&(!s.peace||!s.land[a])&&s.land.some((v,j)=>v===t+1&&near(j,a,3))){s.moves++;if(s.fort[a]){s.fort[a]=false;s.log='Az ostrom áttörte a falat.'}else{s.land[a]=t+1;s.gold[t]++;if(s.tax)s.tax[t]=false}s.peace=false}
 else if(key==='rest'){s.peace=false}
 else {s.log='Csak saját mező mellé léphetsz, békében csak üres mezőre.';return}
 if(++s.round===12||![1,2].every(v=>s.land.includes(v))){const pts=[1,2].map(x=>s.land.filter(v=>v===x).length+(s.land[4]===x?2:0)+Math.floor(s.gold[x-1]/4));end(s,winner(pts)+' · '+pts.join(' / ')+' pont',Math.min(90,s.moves*15))};break}
 case 1:
 if(key==='view'){s.visible=true;return}
 if(s.round<4){s.visible=false;s.round++;return}
 if(kind!=='v')return;
 s.votes[a]++;s.visible=false;
 if(++s.round===8){const high=Math.max(...s.votes);end(s,(s.votes[s.spy]===high&&s.votes.filter(v=>v===high).length===1?'A nyomozók nyertek.':'A besúgó megmenekült.')+' A besúgó a(z) '+(s.spy+1)+'. játékos volt. Szavazatok: '+s.votes.join(' / '))}
 break;
 case 2:{
 if(key==='market'&&!s.market&&!s.round){
 s.market=[0,1,2,3,4,5];
 for(let i=5;i>0;i--){const j=Math.floor(Math.random()*(i+1));[s.market[i],s.market[j]]=[s.market[j],s.market[i]]}
 s.demand=[0,0];s.ledger=[s.prices.slice()];return;
 }
 if(key==='bond'&&!s.contract[t]&&s.wallet[t]>=18){s.wallet[t]-=18;s.contract[t]=true}
 else if(kind==='b'&&s.wallet[t]>=s.prices[a]){if(s.market)s.demand[a]++;s.stock[t][a]++;s.wallet[t]-=s.prices[a]}
 else if(kind==='s'&&s.stock[t][a]){if(s.market)s.demand[a]--;s.stock[t][a]--;s.wallet[t]+=s.prices[a]}
 else if(key!=='rest'){s.log='Nincs fedezet vagy eladható részvény.';return}
 if(key!=='rest')s.moves++;
 if(++s.round%2===0&&s.market){
 const event=news[s.market[s.round/2-1]];
 s.prices=s.prices.map((v,k)=>Math.max(2,v+event[k+1]+s.demand[k]));
 s.ledger.push(s.prices.slice());s.demand=[0,0];s.log='Záróárak · '+s.prices.join(' / ');
 }else if(s.round%2===0){s.prices=s.prices.map((v,k)=>Math.max(2,v+(k?[-3,5,1,-2,4,1]:[4,-1,3,2,-4,3])[s.round/2-1]));s.log='Új árfolyamok.'}
 if(s.round===12){const value=s.wallet.map((v,j)=>v+(s.contract[j]?23:0)+s.stock[j].reduce((z,x,k)=>z+x*s.prices[k],0));end(s,winner(value)+' · '+value.join(' / '),Math.min(90,s.moves*15))}
 break}
 case 3:{
 if(key==='ration'&&s.round===0&&!s.hard){s.city=[5,5,5];s.hard=true;s.rescue=0;return}
 if(key==='aid'){if(!s.rescue)return;s.rescue=0;s.city=s.city.map(x=>x+1);s.log='A tartalék megérkezett.';return}
 const hit=s.threat[s.round];s.city[a]+=2;s.city[hit]-=3;s.city[(hit+1)%3]--;s.round++;
 if(Math.min(...s.city)<=0)end(s,'Egy körzet összeomlott.',15);else if(s.round===6)end(s,'Minden körzet épségben maradt!',s.hard?135:90);break}
 case 4:
 if(key==='mirror'&&!s.mirror){s.mirror=true;s.lights.reverse();s.round++}else {for(const k of [a,(a+1)%s.lights.length])s.lights[k]=1-s.lights[k];
 s.round++}if(s.lights.every(Boolean)){
 if(s.phase===2)end(s,'Az idővonal helyreállt.');else Object.assign(s,{lights:[0,1,1,0,1,1],phase:2,round:0,mirror:false,log:'Második hurok · a két sötét pontot kösd össze.'});
 }else if(s.round===6)end(s,'Újraindult az időhurok.',0);break;
 case 5:
 if(key==='view'){s.visible=true;return}
 s.visible=false;s.votes[s.round%4]=a;
 if(++s.round%4===0){
 const yes=s.votes.reduce((x,y)=>x+y,0);s.log=yes+' igen szavazat.';const [gold,trust]=policies[s.round/4-1][+(yes>=3)];s.budget+=gold;s.trust+=trust;
 if(Math.min(s.budget,s.trust)<=0)end(s,'Felbomlott a tanács.',15);else if(s.round===12)end(s,'A város fennmaradt! '+s.budget+' arany, '+s.trust+' bizalom.');
 }break;
 case 6:
 if(key==='bridge'&&s.bridge[t]){s.bridge[t]=0;s.crossing=t;s.log='A következő lépésed két mező is lehet.';return}
 const dist=Math.abs(s.pos[t]%5-a%5)+Math.abs(Math.floor(s.pos[t]/5)-Math.floor(a/5));
 if(!near(s.pos[t],a,5)&&!(dist===2&&s.crossing===t)){s.log='Egy mezőt léphetsz vízszintesen vagy függőlegesen.';return}
 s.crossing=null;s.pos[t]=a;if([4,20].includes(a))s.key[t]=true;
 if(a===12&&s.key[t])end(s,team(t)+' megszerezte a kincset!');
 if([6,8,16,18].includes(a))s.skip[t]=true;
 s.round++;if(s.skip[1-t]){s.skip[1-t]=false;s.round++;s.log='Az ellenfél a mocsárban ragadt.'}
 if(!s.result&&s.round>=60)end(s,'Besötétedett. Döntetlen.');break;
 case 7:
 if(key==='director'&&!s.round&&!s.cut){s.cut=true;s.reroll=0;return}
 if(key==='double'&&s.reroll&&s.used.length){s.reroll=0;s.used.pop();s.stars--;return}
 if(s.used.includes(a))return;
 s.used.push(a);s.stars+=skill[s.round][a];if(++s.round===3)end(s,(s.stars>=(s.cut?9:6)?'Sikeres premier!':'A rendező új felvételt kér.')+' '+s.stars+' csillag',s.cut?(s.stars===9?150:0):s.stars*12);break;
 }
}
export function strategy({s,show,finish,button:b}){
 const t=current(s),turn=team(t)+' következik',list=(a,k)=>a.map((v,i)=>b(v,k+i)).join('');
 if(s.result)return finish(titles[s.id],s.result,s.xp);
 let html='';
 switch(s.id){
 case 0:html=turn+' · '+(12-s.round)+' lépés · 🟠 / 🔵<div class="grid7">'+list(s.land.map((v,i)=>[''+(i+1),'🟠','🔵'][v]+(s.fort[i]?' 🛡':i===4?' ★':'')),'m')+'</div>'+(s.pact[t]?b('Fegyverszünet','pact'):'')+'<p>Arany · '+s.gold.join(' / ')+'</p>'+(s.tax?.[t]?'':b('Adószedés +2','bank'))+(s.gold[t]>=2&&s.land[4]===t+1&&!s.fort[4]?b('Erőd −2','fort'):'')+b('Passz','rest');break;
 case 1:html='Játékos '+(1+s.round%4)+(s.visible?s.round<4?'<h2>'+(s.round===s.spy?'Te vagy a besúgó. Tereld másra a gyanút!':'Nyomozó vagy. A közös fedőhelyetek: '+s.hideout+'. Adj róla egy apró részletet, a nevet ne mondd ki!')+'</h2>'+b('Elrejtés','hide'):list([1,2,3,4].map(n=>n+'. játékosra szavazok'),'v'):b(s.round<4?'Titkos szerep':'Vita után szavazok','view'));break;
 case 2:html=turn+' · '+(1+Math.floor(s.round/2))+'. nap'+bulletin(s,b,t)+s.wallet.map((v,k)=>'<p>'+team(k)+' · '+v+' érme · Nap / Hold: '+s.stock[k].join(' / ')+'</p>').join('')+s.prices.map((v,k)=>'<div>'+['Nap','Hold'][k]+' · '+v+' érme '+b('Vétel','b'+k)+b('Eladás','s'+k)+'</div>').join('')+(!s.contract[t]?b('Kötvény · 18 most, 23 a végén','bond'):'Kötvény · 23')+b('Kivárok','rest');break;
 case 3:html=(s.round===0&&!s.hard&&s.rescue?b('Ostrom · 5 életerő, nincs tartalék','ration'):'')+'Veszély: '+areas[s.threat[s.round]]+' −3, '+areas[(s.threat[s.round]+1)%3]+' −1. Hová küldtök +2 erősítést?'+(s.rescue?b('Tartalék · mindenkinek +1','aid'):'')+(s.round<5?'<p>Következő célpont · '+areas[s.threat[s.round+1]]+'</p>':'')+list(areas.map((x,k)=>x+' · '+s.city[k]),'m');break;
 case 4:html=s.phase+'. szakasz · Hátralévő lépések: '+(6-s.round)+(!s.mirror?b('Sorrend megfordítása','mirror'):'')+list(s.lights.map((x,k)=>(k+1)+'. '+(x?'☀ Világos':'☾ Sötét')),'m');break;
 case 5:html=votes[Math.floor(s.round/4)]+'<p>Arany: '+s.budget+' · Bizalom: '+s.trust+'</p><p>Elutasítva / elfogadva (arany, bizalom) · '+policies[Math.floor(s.round/4)].map(x=>x.join(', ')).join(' / ')+'</p>Játékos '+(s.round%4+1)+(s.visible?list(['Nem','Igen'],'v'):b('Szavazás','view'));break;
 case 6:html=turn+' · '+(s.key[t]?'Irány a kincs!':'Keress kulcsot!')+(s.bridge[t]?b('Egyszeri átkelés · akár 2 mező','bridge'):'')+'<div class="grid7 five7">'+list(Array.from({length:25},(_,k)=>(s.pos[0]===k?'🟠':'')+(s.pos[1]===k?'🔵':'')||([4,20].includes(k)?'🔑':k===12?'💎':[6,8,16,18].includes(k)?'🐸':String(k+1))),'m')+'</div>';break;
 case 7:html=(s.cut?'Hibátlan premier · 9 csillag kell. ':!s.round?b('Hibátlan premier · 9 ★, nincs visszahívás','director'):'')+jobs[s.round]+' · '+s.stars+' csillag<p>Tervezd meg előre! A három szám a jelenetenként járó csillag.</p>'+(s.reroll&&s.used.length?b('Utolsó szakértő újra elérhető · −1 ★','double'):'')+experts.map((v,k)=>s.used.includes(k)?'':b(v+' · '+skill.map(row=>row[k]).join(' / '),'m'+k)).join('');break;
 }
 show(titles[s.id],rules[s.id],html+'<p role="status">'+s.log+'</p>');
}
