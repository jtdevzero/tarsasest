import {prepareCases,dossier} from './dossier54.mjs';
import {hue} from './prism58.mjs';
import {partyNext,get,recent} from './party5.mjs';
import {rooms,files} from './adventure5.mjs';
import {melodies} from '../../tarsas/kozos-kviz/festival.mjs';
import {roster,recordScores} from './league.mjs';
import {festival,festivalDeck,narrative,rebusLabels,allRebus} from '../../tarsas/kozos-kviz/festival.mjs';
import {cover} from './covers.mjs';
import {esc,feedback as cue,releaseFeedback} from './ui.mjs';
import {recordLaunch} from './planner.mjs';

export const additions=Object.entries(festival).map(([id,[title,icon,description]],i)=>({
 id:'fest-'+id,festival:id,product:'club',title,icon,description,
 minutes:[10,5,10,10,10,10,10,15,5,15][i],minPlayers:['echo','derby'].includes(id)?2:1,maxPlayers:24,
 modes:['offline','online'],tags:[['zene','rejtvény','logika','utazás','logika','nyomozás','mutogatás','kreatív','memória','csapat'][i]],
 difficulty:['vault','casebook','derby'].includes(id)?'Közepes':'Könnyű',adult:false,
}));
let audio,playing=[];
function stopNotes(){for(const source of playing)source.stop();playing=[];}
export async function playNotes(notes){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!notes||!Audio)throw Error('Ez a böngésző nem támogatja a hanglejátszást.');
  audio??=new Audio();
  if(audio.state==='closed')audio=new Audio();
  // iOS uses an ambient audio session by default, which may be silent when
  // the device's silent switch is on. Request playback where the API exists.
  try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch{}
  // Keep the resume and oscillator start in the original tap activation.
  // Awaiting resume first can lose that activation in mobile WebViews.
  const resumed=audio.state==='running'?null:audio.resume();
  stopNotes();
  const pitch={C:0,D:2,E:4,F:5,G:7,A:9,B:11,c:12,d:14,e:16};
  [...notes].forEach((ch,i)=>{
    if(!Object.hasOwn(pitch,ch))return;
    const start=audio.currentTime+i*.24,osc=audio.createOscillator(),gain=audio.createGain();
    osc.type='triangle';osc.frequency.value=261.63*2**(pitch[ch]/12);
    gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.19,start+.018);
    gain.gain.exponentialRampToValueAtTime(.001,start+.33);
    osc.connect(gain);gain.connect(audio.destination);osc.start(start);osc.stop(start+.35);playing.push(osc);
  });
  if(resumed)await resumed;
}
export function collection(){
 return `<section class="section ultimate"><div class="marquee"><span class="eyebrow">ULTIMATE · 10 JÁTÉK</span>
 <h1>Ma tiétek a színpad.</h1><p>Adjatok körbe egy telefont, vagy játsszatok saját kijelzőn egy közös szobában.</p>
 <div class="row"><a class="primary" href="#party5">Játékmester</a><a class="secondary" href="#league">Esti bajnokság</a><a class="primary" href="#planner">Esttervező</a><a class="secondary" href="#settings">Megjelenés</a></div></div>
 <div class="festival-grid">${additions.map((g,i)=>`<article class="ticket" style="--tone:${hue(g.id)}">${cover(g.id)}
 <div><h2>${g.title}</h2><p>${g.description}</p><small>${g.minPlayers}–24 fő · kb. ${g.minutes} perc</small>
 <div class="row"><a class="primary" href="#solo/${g.festival}">Egy telefon</a><a class="secondary" href="#hub/phones/${g.festival}">Online</a><a class="secondary" href="#hub/stage/${g.festival}">TV</a></div></div></article>`).join('')}</div></section>`;
}
export const normal=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('hu').replace(/[^a-z]/g,'');
export const solved=(answer,guesses)=>[...normal(answer)].every(c=>guesses.has(c));
const seenKey='tarsasest.rebus.seen.v4';
function seen(){try{const v=JSON.parse(localStorage.getItem(seenKey));return Array.isArray(v)?v:[]}catch{return []}}
function remember(q){try{localStorage.setItem(seenKey,JSON.stringify([...seen().filter(v=>v!==q),q].slice(-allRebus.length)))}catch{}}
export function localGame(root,id,signal){
 const game=additions.find(g=>g.festival===id);
 if(!game){location.hash='ultimate';return;}
 let deck,round,points,story,stage,clock,party,playerNames=[],draftNames=roster(),attempts,seconds,deadline,feedback,hangman=false,guesses=new Set(),misses=0,sessionLength=10,category="mix",hints=0,mode="choice",limit=6;
 const cooperative=['vault','casebook'].includes(id),team=id==='derby',tale=id==='tale';
 let assists=[],removed=[],paid=false,adaptive=true,traces=[],mistakes=0;
 const prompt=()=>deck[round];
 const missionBank=id==='vault'?rooms:files;
 const recordHint=()=>{
  const item=prompt(),wrong=item.a.map((_,i)=>i).filter(i=>i!==item.correct&&!removed.includes(i));
  removed.push(wrong[Math.floor(Math.random()*wrong.length)]);
 };
 const map=item=>item?.scene?`<div class="quest5"><strong>${esc(item.scene)}</strong>
 <svg role="img" aria-label="Állomás ${item.step+1} a tízből" viewBox="0 0 360 56"><path d="M18 34 Q54 0 90 30 T162 30 T234 30 T306 30 L342 14" stroke="currentColor" fill="none" stroke-dasharray="4 4"/>
 ${[34,16,30,44,30,16,30,44,30,14].map((y,i)=>`<circle cx="${18+i*36}" cy="${y}" r="${i===item.step?12:6}" fill="${i===item.step?'#ffd166':i<item.step?'#64edc8':'#9689bf'}"/>`).join('')}</svg>
 ${item.dossier?(stage==='answer'?dossier(item,traces,esc):''):traces.length?`<details><summary>${id==='vault'?'Megoldott zárak':'Bizonyítékok'} · ${traces.length}</summary><ol>${traces.map(t=>'<li>'+esc(t)+'</li>').join('')}</ol></details>`:''}</div>`:'';

 const btn=(text,cmd,css='primary')=>`<button type="button" class="${css}" data-turn="${cmd}">${esc(text)}</button>`;
 const labels=()=>Array.from({length:team?2:party},(_,i)=>team?['Korall','Indigó'][i]:(playerNames[i]||((i+1)+'. játékos')));
 const scoreboard=()=>cooperative?`<p>Hátralévő hibalehetőség · ${attempts}</p>`:tale?'':`<div class="row">${labels().map((n,i)=>`<span class="badge">${esc(n)} · ${points[i]}</span>`).join('')}</div>`;
 const next=()=>{guesses.clear();misses=0;hints=0;round++;if(round===deck.length||attempts===0)return finish();removed=[];paid=false;
 if(prompt().step===0)traces=[];
 if(adaptive&&!cooperative&&!tale&&!hangman&&id!=='echo'&&assists[round%points.length]>=2)recordHint();
 stage='pass';show(`<h2>${tale||cooperative?'Következő állomás':esc(labels()[round%points.length])}</h2><p>${id==='echo'?'Csak az előadó nézze a titkos szót!':tale?'Döntsetek közösen, majd mondjatok egy mondatot.':cooperative?'Egyeztessetek, mielőtt válaszoltok.':'Most te jössz. Készen állsz?'}</p>${btn('Indulhat','go')}`);};
 function show(html){
   root.innerHTML=`<section class="section ultimate local-stage play5 game5-${id}"><div class="row"><a href="#ultimate">← Játékok</a><span class="eyebrow">${game.title} · ${round==null?'':Math.min(round+1,deck.length)+' / '+deck.length}</span></div>
    <div class="panel" tabindex="-1">${round!=null&&round<deck.length&&stage!=='end'?`<progress class="bar5" aria-label="Játékmenet" value="${round+1}" max="${deck.length}"></progress>${map(prompt())}`:''}${html}</div></section>`;
   root.querySelector('.panel').focus({preventScroll:true});root.closest('#shell')?.scrollTo(0,0);window.scrollTo(0,0);
 }
 const nameFields=count=>Array.from({length:count},(_,i)=>`<label class="field">${i+1}. játékos neve<input type="text" data-player-name="${i}" maxlength="20" autocomplete="off" placeholder="${i+1}. játékos" value="${esc(draftNames[i]||'')}"></label>`).join('');
 function setup(){
   round=null;stage='setup';
   const participantCount=party||Math.min(8,Math.max(draftNames.length,game.minPlayers));
   show(`${cover(game.id)}<h1>${game.title}</h1>${id==='casebook'?'<a class="primary" href="#cases">Új ügytár · 30 eset</a>':''}${id==='vault'?'<a class="primary" href="#space">40 térbeli szoba</a><a class="secondary" href="#escape">Tárgyvadászat · 15 szoba</a>':''}<p>${game.description}</p>
   <p>${cooperative?'Közös küldetés. Három hibáig próbálkozhattok.':tale?'Az utolsó döntés után olvassátok fel a saját meséteket.':team?'Alkossatok két csapatot. Felváltva jöttök, minden találat 1 pont.':id==='echo'?'Az előadó csak hangokkal segíthet. Sikeres megfejtésnél ő kap pontot.':'Játékonként egy pont jár minden helyes válaszért. A körökben felváltva válaszoltok.'}</p>
   ${cooperative?`${id==='casebook'?'<p>A 20 ügyben gyűjts nyomokat a táblán, majd hasonlítsd össze a négy vallomást!</p>':''}<label class="field">Küldetés<select id="mission5"><option value="auto">Következő új kaland</option>${missionBank.map(([symbol,name],i)=>`<option value="${i}">${symbol} ${name}</option>`).join('')}<option value="classic">Klasszikus · ${id==='vault'?'Világítótorony':'Színház'}</option></select></label><p>10 kérdés egy fejezet. Hosszabb játékban új helyszínre léptek.</p>`:''}
   ${id==='era'?'<label class="field">Korszakok<select id="era5"><option value="">Minden téma</option><option>történelem</option><option>film</option><option>Nobel</option></select></label>':''}
   ${!cooperative&&!tale&&id!=='echo'?'<label class="field">Segítség<select id="adapt5"><option value="yes">Alkalmazkodó · két hiba után egy rossz válasz kiesik</option><option value="no">Állandó nehézség</option></select></label><small>Választós módban két egymást követő hibától a következő találatig. Kért segítséggel a kör 0 pontot ér.</small>':''}
   <label class="field">Feladványok száma<select id="session-length">${[10,20,30].map(n=>`<option value="${n}" ${sessionLength===n?'selected':''}>${n} feladvány</option>`).join('')}</select></label>
   ${id==='rebus'?`<label class="field">Pakli<select id="rebus-pack">${Object.entries({mix:'Minden téma',film:'Összes film · 1000',...rebusLabels}).map(([k,t])=>'<option value="'+k+'" '+(category===k?'selected':'')+'>'+t+'</option>').join('')}</select></label>
   <label class="field">Nehézség<select id="rebus-mode"><option value="choice">Négy válaszlehetőség</option><option value="letters">Betűtippek · 6 hibalehetőség</option><option value="expert">Profi · 4 hiba, segítség nélkül</option></select></label>
   <p class="muted">A számokat megmutatjuk. Az ékezetes betűkhöz az alapbetűt válaszd. A szóláspakliban 30 különböző feladvány van. Amíg van új, a már látottakat félretesszük.</p>`:''}
   ${cooperative||team||tale?'':`<label class="field">Játékosok<select id="participants">${Array.from({length:Math.min(8,festivalDeck(id,()=>.5,30).length)-game.minPlayers+1},(_,i)=>{const count=game.minPlayers+i;return `<option ${count===participantCount?'selected':''}>${count}</option>`;}).join('')}</select></label><div class="player-name-fields">${nameFields(participantCount)}</div><p class="muted">A név megadása nem kötelező; név nélkül sorszámot mutatunk.</p>`}
   ${btn('Játék indítása','start')}`);
   if(id==='rebus')root.querySelector('#rebus-mode').value=mode;
 }
 root.addEventListener('input',e=>{
   const input=e.target.closest('[data-player-name]');
   if(input)draftNames[Number(input.dataset.playerName)]=input.value;
 },{signal});
 root.addEventListener('change',e=>{
   if(e.target.id!=='participants')return;
   draftNames=Array.from(root.querySelectorAll('[data-player-name]'),input=>input.value);
   root.querySelector('.player-name-fields').innerHTML=nameFields(Number(e.target.value));
 },{signal});
 function ask(){
   stage='answer';const item=prompt();
   const target=item.a[item.correct];
   if(id==='rebus' && !guesses.size && !hints)remember(item.q);
   const masked=hangman&&id==='rebus';
   const board=masked?`<p class="hangman-word" aria-label="Megfejtés betűhelyei">${[...target].map(char=>normal(char)?guesses.has(normal(char))?esc(char):'<span aria-hidden="true">_</span>':esc(char)).join(' ')}</p><p class="muted">Hibák: ${misses} / ${limit}</p><div class="answer-grid letter-grid" aria-label="Betűtippek">${[...'abcdefghijklmnopqrstuvwxyz'].map(letter=>`<button type="button" class="secondary" data-turn="letter-${letter}" ${guesses.has(letter)?'disabled aria-pressed="true"':''}>${letter}</button>`).join('')}</div>`:
     `<div class="answer-grid">${item.a.map((a,i)=>removed.includes(i)?'<span aria-label="Kizárt válasz">—</span>':btn(a,'pick'+i,'secondary')).join('')}</div>`;
   show(`${tale?'<p>'+esc(narrative(story))+'</p>':''}<h2>${esc(item.q)}</h2>
   ${item.notes?btn('▶ Dallam lejátszása','listen','secondary')+'<p role="status"></p>':''}
   ${masked&&mode!=='expert'?`<p aria-live="polite">${hints?rebusLabels[allRebus.find(r=>r[0]===item.q)?.[2]]||'Rejtvény':''}</p>${hints<3?btn(hints?'Betű · 0 pontos kör':'Segítség · témakör','hint','secondary'):''}`:''}
   ${item.notes?'<p>Hallgasd össze a mintát a válaszokkal.</p><div class="row">'+item.a.map((a,i)=>btn('♫ '+a,'sound'+i,'secondary')).join('')+'</div>':''}
   ${!masked&&!tale&&!cooperative&&removed.length<2?btn('Egy válasz kizárása · 0 pontos kör','narrow','secondary'):''}
   ${paid||masked&&hints>1?'<p>Gyakorlókör · nem jár pont.</p>':removed.length?'<p>Automatikus könnyítés · a pont jár.</p>':''}
   ${board}${scoreboard()}`);
 }
 function go(){
   const item=prompt();
   if(item.seenId)recent(id,[item.seenId]);
   if(item.events)recent(id,item.events);
   if(id==='echo'){
     stage='secret';show(`<p>Utánozd ezt a hangot</p><h2>${esc(item.a[item.correct])}</h2>${btn('Elrejtem · 30 mp indul','hide')}`);
   }else if(item.sequence){
     stage='memorize';show(`<h2>Jegyezd meg a sorrendet!</h2><p class="symbols">${item.sequence.join(' ')}</p><p>4 másodperced van.</p>`);
     clock=setTimeout(ask,4000);
   }else ask();
 }
 function reveal(ok){
   clearInterval(clock);stopNotes();const item=prompt();
   const seat=round%points.length;
   assists[seat]=ok?0:(assists[seat]||0)+1;
   if(!tale&&ok&&!paid&&!(hangman&&hints>1))points[seat]++;
   if(cooperative&&!ok)mistakes++;
   if(cooperative&&ok)traces.push(item.a[item.correct]);
   if(cooperative&&!ok)attempts--;
   stage='result';cue(tale?'tap':ok?'correct':'miss');
   const retry=cooperative&&!ok&&attempts>0;
   feedback=tale?narrative(story):retry?'Próbáljátok újra!':(ok?'Találat! ':'A megoldás · ')+item.a[item.correct];
   show(`<h2 aria-live="polite">${esc(feedback)}</h2>${item.dates?'<p>'+esc(item.dates)+'</p>':''}${ok&&item.ending?'<p>'+esc(item.ending)+'</p>':''}${scoreboard()}${btn(retry?'Új próbálkozás':round+1>=deck.length||!attempts?'Eredmény':'Következő',retry?'retry':'next')}`);
 }
 function finish(){
   stage='end';cue('end');
   const recorded=!tale&&!team&&!cooperative&&recordScores(game.title,labels(),points);const best=Math.max(...points);
   const title=tale?'A mi mesénk':cooperative?attempts?(id==='vault'?'Kijutottatok!':'Ügy lezárva!'):'Ezúttal nem sikerült.':labels().filter((_,i)=>points[i]===best).join(' · ');
   show(`<div class="marquee award"><span class="eyebrow">Döntő · ${game.title}</span><h2>${esc(title)}</h2>${tale?'<p>'+esc(narrative(story))+'</p>':''}</div>
    ${cooperative?'<p>'+(!attempts?'Az idő előtti lezárás után újra próbálkozhattok.':mistakes===0?'Hibátlan küldetés · arany minősítés':'Küldetés teljesítve · '+mistakes+' hibával')+'</p>':''}
    ${partyNext(id)}${scoreboard()}${recorded?'<p><a href="#league">Pontok hozzáadva · Kupa megnyitása →</a></p>':''}${btn('Új játék','again')} <a class="secondary" href="#ultimate">Másik játék</a>`);
 }
 root.addEventListener('click',async e=>{
   const cmd=e.target.closest('[data-turn]')?.dataset.turn;if(!cmd)return;
   if(cmd==='start'&&stage==='setup'){
     party=Number(root.querySelector('#participants')?.value||2);
     playerNames=Array.from({length:party},(_,i)=>root.querySelector(`[data-player-name="${i}"]`)?.value.trim().slice(0,20)||((i+1)+'. játékos'));
     sessionLength=Number(root.querySelector('#session-length')?.value||8);mode=root.querySelector('#rebus-mode')?.value||'choice';hangman=mode!=='choice';limit=mode==='expert'?4:6;
     category=root.querySelector('#rebus-pack')?.value||'mix';
     adaptive=root.querySelector('#adapt5')?.value==='yes';assists=[];mistakes=0;traces=[];
     const mission=root.querySelector('#mission5')?.value,era=root.querySelector('#era5')?.value;
     points=labels().map(()=>0);deck=festivalDeck(id,Math.random,sessionLength,{category,history:id==='rebus'?seen():get('seen.'+id),mission,era,adventure:true});round=-1;story=[];attempts=3;
     if(id==='casebook')prepareCases(deck,files);
     recordLaunch(game.id);return next();
   }
   if(cmd==='go'&&stage==='pass'||cmd==='retry'&&stage==='result')return go();
   if(cmd==='hide'&&stage==='secret'){
     stage='echo';seconds=30;deadline=Date.now()+30000;
     show(`<h2>Mi lehet ez?</h2><p class="symbols" id="echo-time">30</p>${btn('Kitalálták','hit')}${btn('Passz','pass','secondary')}`);
     clock=setInterval(()=>{seconds=Math.ceil((deadline-Date.now())/1000);if(seconds<=0)return reveal(false);root.querySelector('#echo-time').textContent=seconds;},200);return;
   }
   if(stage==='echo'&&['hit','pass'].includes(cmd))return reveal(cmd==='hit'&&Date.now()<deadline);
   if(stage==='answer'&&cmd==='narrow'&&!hangman&&removed.length<2){paid=true;recordHint();return ask()}
   if(stage==='answer'&&(cmd==='listen'||cmd.startsWith('sound'))){
     const item=prompt(),sample=cmd==='listen'?item.notes:melodies.find(row=>row[0]===item.a[+cmd.slice(5)])?.[1];
     try{await playNotes(sample);}catch(err){const msg=root.querySelector('[role=status]');if(msg)msg.textContent=err.message;}return;
   }
   if(stage==='answer'&&cmd==='hint'&&hangman&&mode!=='expert'&&hints<3){
     const item=prompt(),target=item.a[item.correct];
     if(hints++>0){
       const c=[...normal(target)].find(c=>!guesses.has(c));
       if(c)guesses.add(c);
       if(solved(target,guesses))return reveal(true);
     }
     return ask();
   }
   if(stage==='answer'&&cmd.startsWith('letter-')&&hangman){
     const letter=cmd.slice(7),item=prompt(),target=item.a[item.correct];
     if(guesses.has(letter)||misses>=limit)return;
     guesses.add(letter);if(!normal(target).includes(letter))misses++;
     if(solved(target,guesses))return reveal(true);
     if(misses>=limit)return reveal(false);
     return ask();
   }
   if(stage==='answer'&&cmd==='solve'&&hangman){
     const item=prompt();return reveal(solved(item.a[item.correct],guesses));
   }
   if(stage==='answer'&&cmd.startsWith('pick')){
     const i=Number(cmd.slice(4));if(tale)story.push(prompt().a[i]);return reveal(i===prompt().correct);
   }
   if(cmd==='next'&&stage==='result'){guesses=new Set();misses=0;return next();}
   if(cmd==='again'&&stage==='end')setup();
 },{signal});
 signal.addEventListener('abort',()=>{clearInterval(clock);stopNotes();releaseFeedback();},{once:true});
 setup();
}
export function initStudio(){
 const html=document.documentElement;
 const set=(name,value)=>{html.dataset[name]=value;try{localStorage.setItem('tarsasest.'+name,value);}catch{}};
 try{for(const name of ['palette','motion','quality'])html.dataset[name]=localStorage.getItem('tarsasest.'+name)||'';}catch{}
 document.addEventListener('change',e=>{if(e.target.dataset.style)set(e.target.dataset.style,e.target.value);});
 let install;
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;const b=document.querySelector('#install-app');if(b)b.hidden=false;});
 document.addEventListener('click',async e=>{
   if(e.target.id!=='install-app'||!install)return;
   const event=install;install=null;e.target.hidden=true;await event.prompt();
 });
 return ()=>`<section class="panel studio"><h2>Stúdió</h2><label>Színvilág<select data-style="palette">${[['','Nexus'],['sea','Lagúna'],['ember','Naplemente']].map(([v,t])=>`<option value="${v}" ${html.dataset.palette===v?'selected':''}>${t}</option>`).join('')}</select></label>
 <label>Grafika<select data-style="quality"><option value="">Teljes</option><option value="eco" ${html.dataset.quality==='eco'?'selected':''}>Energiatakarékos</option></select></label>
 <label>Mozgás<select data-style="motion"><option value="">Rendszer szerint</option><option value="still" ${html.dataset.motion==='still'?'selected':''}>Csökkentett</option></select></label>
 <button id="install-app" class="primary" ${install?'':'hidden'}>Alkalmazás telepítése</button>
 <p>iPhone-on a Safari megosztás menüjében válaszd a Főképernyőhöz adást. Az első online betöltés után a tíz Ultimate játékot egy telefonon offline is indíthatod.</p><a href="#ultimate">Offline játéktár →</a></section>`;
}
