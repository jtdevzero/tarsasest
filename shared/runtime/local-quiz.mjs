import {createSession,readSession,writeSession,archiveSession,importSession,begin,answer,advance,questionFor,ranking} from '../core/quiz-session.mjs';
import {filterBank,categoryLabel} from '../../tarsas/kozos-kviz/bank.mjs?v=73';
import {questionKey} from '../../tarsas/kozos-kviz/question-copy.mjs?v=73';
import {podium,esc,button,header,exitDialog,feedback,prepareFeedback,releaseFeedback,toggleTheme} from './ui.mjs';

const categoriesFor=kind=>[...new Set(filterBank({kind,adult:true}).map(q=>categoryLabel(q.category)))].sort((a,b)=>a.localeCompare(b,'hu'));
export function mount(root,{signal,onExit=()=>{location.hash='arena';},importRecord=null}={}){
  let session=null,timer=null,generation=0,disposed=false,saved=true,storageError='',imageLoading=false,imageError=false,dialogClose=null;
  const storage=localStorage;
  const storedNames=()=>{try{const n=JSON.parse(storage.getItem('tarsasest.players.v1'));return Array.isArray(n)&&n.every(x=>typeof x==='string')?n.join(', '):'Te';}catch{return 'Te';}};
  let configuration={names:storedNames(),kind:'quiz',category:'',difficulty:'',timeLimit:30,adult:false};
  function persist(){
    if(!session)return;
    try{const result=writeSession(storage,session);saved=!!result.saved||!!result.memoryOnly;storageError='';}
    catch{saved=false;storageError='Ezt a lépést most nem tudjuk megjegyezni. A játék nyitva még folytatható; bezáráskor a legutóbbi sikeres mentés marad meg.';}
  }
  function message(){return storageError?`<p class="game-warning" role="status">${esc(storageError)} ${button('Mentés újra','retry-save','small-button')}</p>`:'';}
  function setup(){
    let active=null;try{active=readSession(storage);}catch(error){storageError=error.message;}
    if(active&&active.game.phase!=='finished')return `<div class="game-flow">${header('Kvízaréna')}<section class="game-center"><span class="eyebrow">Vár egy félbemaradt parti</span><h1>Folytassátok ott,<br>ahol abbahagytátok.</h1><p>${active.game.turn+1} / ${active.game.order.length}. válasz · ${active.game.players.map(esc).join(', ')}</p>${button('Korábbi parti folytatása','resume')}${button('Korábbi parti lezárása','close-prior','secondary')}<p class="muted">Új parti a befejezés vagy a kifejezett lezárás után indulhat.</p></section></div>`;
    return `<div class="game-flow">${header('Kvízaréna · egy készüléken')}<section class="game-setup"><span class="eyebrow">Kérdés, kész, rajt</span><h1>Ma ki vágja rá?</h1><form id="quiz-form" class="panel stack"><label class="field">Játékosok, vesszővel<input name="names" value="${esc(configuration.names)}" maxlength="350" required></label><div class="two"><label class="field">Játékmód<select name="kind">${[['quiz','Tudáskvíz'],['picture','Képes: ki kicsoda?'],['poll','18+ · névtelen szavazás']].map(([value,label])=>`<option value="${value}"${configuration.kind===value?' selected':''}>${label}</option>`).join('')}</select></label><label class="field">Válaszidő<select name="timeLimit"><option value="15"${configuration.timeLimit===15?' selected':''}>15 másodperc</option><option value="30"${configuration.timeLimit===30?' selected':''}>30 másodperc</option></select></label><label class="field">Téma<select name="category"><option value="">Vegyes</option>${categoriesFor(configuration.kind).map(c=>`<option${configuration.category===c?' selected':''}>${esc(c)}</option>`).join('')}</select></label><label class="field">Nehézség<select name="difficulty"><option value="">Vegyes</option>${[1,2,3].map((n)=>`<option value="${n}"${String(configuration.difficulty)===String(n)?' selected':''}>${['Könnyű','Közepes','Nehéz'][n-1]}</option>`).join('')}</select></label></div><label><input type="checkbox" name="adult"${configuration.adult?' checked':''}>Minden résztvevő elmúlt 18 éves, és vállalja a felnőtt tartalmat.</label><p class="muted" id="quiz-count">A tudáskvízben a gyors helyes válasz legfeljebb 1000 pont. Szavazásnál nincs időkorlát és pontozás.</p><p id="quiz-setup-error" role="status" class="error">${esc(storageError)}</p><button class="primary" type="submit">Indulhat a parti →</button></form><p class="muted">A telefonon sorban válaszoltok. A szavazás egyéni választásai csak a nyitott lap memóriájában maradnak.</p></section></div>`;
  }
  function ready(){const game=session.game;return `<div class="game-flow">${header('Kvízaréna · '+(Math.floor(game.turn/game.players.length)+1)+' / '+(game.rounds||8)+'. kör')}<section class="game-center"><span class="eyebrow">Most te következel</span><div class="game-seal" aria-hidden="true">?</div><h1>${esc(game.players[game.turn%game.players.length])},<br>nálad a telefon?</h1><p>Az előző válasz rejtve marad. Akkor indítsd, ha készen állsz.</p>${imageLoading?'<p role="status">A kérdés képe töltődik…</p>':''}${imageLoading||imageError?`<img class="loading-portrait" id="ready-image" src="${esc(imageURL())}" alt="A következő képes kérdés portréja">`:''}${imageError?'<p class="game-warning" role="status">A kép nem töltődött be. Az óra még nem indult el.</p>':''}${button(imageLoading?'Kép töltése…':imageError?'Kép újratöltése':'Készen állok','begin','primary',imageLoading?'disabled aria-busy="true"':'')}${message()}<p class="muted">${game.kind==='poll'?'Nincs időkorlát. Passzolni szabad.':(game.version===3?game.durationMs/1000:25)+' másodperc · '+(game.version===3?'legfeljebb 1000 pont':'korábbi szabály: 100 pont')}</p></section></div>`;}
  const imageURL=()=>new URL('../../tarsas/kozos-kviz/'+questionFor(session.game).image,import.meta.url).href;
  function question(){
    const game=session.game,q=questionFor(game),reveal=game.phase==='reveal',poll=game.kind==='poll';
    const points=game.version===3?game.lastPoints:game.choice===q.correct?100:0;
    let status='A válaszod a beküldés után végleges.';
    if(reveal)status=game.choice===q.correct&&!poll?`Talált! +${points} pont.`:game.choice===null?'Passz vagy lejárt idő.':'Ez most mellément.';
    let pollResult='';
    if(poll&&reveal){const start=Math.floor(game.turn/game.players.length)*game.players.length,votes=game.votes.slice(start,start+game.players.length);pollResult=`<ul class="poll-counts">${q.a.map((text,i)=>`<li>${esc(text)}<strong>${votes.filter(v=>v===i).length} szavazat</strong></li>`).join('')}<li>Passz<strong>${votes.filter(v=>v===null).length}</strong></li></ul>`;status='A közös szavazatokat mutatjuk. Egyéni válasz nem jelenik meg.';}
    return `<div class="game-quiz${pollResult?' poll-reveal':''}">${header(`${game.players[game.turn%game.players.length]} · ${Math.floor(game.turn/game.players.length)+1} / ${game.rounds||8}. kör`)}<section class="game-question"><div class="row"><span class="eyebrow">${esc(categoryLabel(q.category||'Képfelismerés'))}</span>${!reveal&&!poll?'<span class="game-timer" id="game-timer" aria-hidden="true"></span>':''}<span class="sr-only">${!poll&&!reveal?'A válaszidő '+(game.version===3?game.durationMs/1000:25)+' másodperc.':''}</span></div>${q.image?`<img class="game-portrait" src="${esc(imageURL())}" alt="A kérdésben felismerendő személy portréja">`:''}<h1 id="quiz-question">${esc(q.q)}</h1></section>${pollResult||`<div class="game-answers" aria-labelledby="quiz-question">${q.a.map((text,i)=>`<button class="game-answer${reveal&&q.correct===i?' correct':''}${reveal&&game.choice===i?' chosen':''}" data-action="answer" data-value="${i}"${reveal?' disabled':''}><span class="letter">${'ABCD'[i]}</span><span>${esc(text)}</span>${reveal&&q.correct===i?'<small>✓ Helyes válasz</small>':''}</button>`).join('')}</div>`}<footer class="game-question-footer"><p id="quiz-feedback" role="status">${esc(status)}${reveal&&q.image&&/^https:\/\//.test(q.source||'')?` <a href="${esc(q.source)}" target="_blank" rel="noopener noreferrer">Képforrás ↗</a>`:''}</p>${reveal?button(game.turn===game.order.length-1?'Végeredmény →':poll?'Következő kérdés →':'Következő játékos →','next'):button('Passz','pass','secondary')}${message()}</footer></div>`;
  }
  function result(){const game=session.game,leaders=ranking(game).filter(p=>p.rank===1);return `<div class="game-flow">${header('Kvízaréna · végeredmény')}<section class="game-center game-result"><span class="eyebrow">${game.kind==='poll'?'Köszönjük a játékot':'Szép volt, társaság!'}</span><div class="game-seal" aria-hidden="true">✦</div><h1>${game.kind==='poll'?'Ennyi fért a mai estébe.':leaders.length>1?'Holtverseny a dobogó tetején.':esc(leaders[0].name)+' vitte a prímet.'}</h1>${game.kind==='poll'?'<p>Nincs győztes vagy pontverseny. A választások csak ebben a nyitott lapban élnek.</p>':`${podium(ranking(game).map(p=>({name:p.name,score:p.score,rank:p.rank,figure:`<span class="room-avatar avatar-${Math.max(0,game.players.indexOf(p.name))%24}"></span>`})))}<ol class="game-ranking">${ranking(game).map(p=>`<li><span>${p.rank}.</span><span>${esc(p.name)}</span><strong>${p.score} pont</strong></li>`).join('')}</ol>`}${button('Jöhet egy új parti','new')}${button('Vissza a klubba','exit','secondary')}${message()}</section></div>`;}
  function render(focus=true){
    clearInterval(timer);timer=null;generation++;if(disposed)return;
    root.innerHTML=!session?setup():session.game.phase==='ready'?ready():session.game.phase==='finished'?result():question();
    if(!session){const form=root.querySelector('#quiz-form');if(form)changed({target:form});}
    if(focus){const target=session?.game.phase==='reveal'?root.querySelector('#quiz-feedback'):root.querySelector('h1');target?.setAttribute('tabindex','-1');target?.focus({preventScroll:true});}
    if(session?.game.phase==='question'){
      const current=session;
      const tick=()=>{if(disposed||session!==current||current.game.phase!=='question')return;const game=current.game;if(game.kind==='poll')return;const remaining=Math.max(0,game.deadline-Date.now());const el=root.querySelector('#game-timer');if(el){el.textContent=String(Math.ceil(remaining/1000));el.classList.toggle('urgent',remaining>0&&remaining<=5000);}if(!remaining){if(answer(game,null)){persist();feedback('end');render();}}};
      tick();if(session?.game.phase==='question')timer=setInterval(tick,200);
    }
  }
  function startQuestion(){
    if(!session||session.game.phase!=='ready'||imageLoading)return;
    prepareFeedback();
    const q=questionFor(session.game);imageError=false;
    if(!q.image){begin(session.game);persist();feedback();render();return;}
    imageLoading=true;render(false);const current=generation,img=root.querySelector('#ready-image');
    const loaded=()=>{if(disposed||generation!==current||session?.game.phase!=='ready')return;imageLoading=false;begin(session.game);persist();feedback();render();};
    img.onload=loaded;img.onerror=()=>{if(disposed||generation!==current)return;imageLoading=false;imageError=true;render(false);};
    if(img.complete&&img.naturalWidth)loaded();
  }
  function leave(){
    if(!session){onExit();return;}
    const poll=session.game.kind==='poll';if(!poll)persist();
    dialogClose?.();dialogClose=exitDialog(root,{title:poll?'Befejezitek a szavazást?':saved?'Most kiszálltok?':'A mentés most nem sikerült',description:poll?'A szavazatok a lap elhagyásakor törlődnek.':saved?'Ezt a partit ezen az eszközön folytathatjátok.':'A nem mentett lépések kilépéskor elvesznek. Az eredeti mentések megmaradnak.',confirm:poll?'Szavazás befejezése':saved?'Mentés és kilépés':'Kilépés mentés nélkül',onConfirm:onExit});
  }
  function closePrior(){let prior;try{prior=readSession(storage);}catch(error){storageError=error.message;render();return;}if(!prior)return;dialogClose=exitDialog(root,{title:'Lezárjátok a korábbi partit?',description:'A lezárt parti archívumba kerül. Félbehagyott körre nem hirdetünk győztest.',confirm:'Parti lezárása',onConfirm:()=>{try{archiveSession(storage,prior);storageError='';loadImport();render();}catch(error){storageError=error.message;render();}}});}
  function click(event){const target=event.target.closest('[data-action]');if(!target||target.disabled)return;const action=target.dataset.action;
    if(action==='theme'){toggleTheme();return;}
    if(action==='exit')return leave();if(action==='close-prior')return closePrior();
    if(action==='resume'){try{session=readSession(storage);render();}catch(error){storageError=error.message;render();}return;}
    if(action==='begin')return startQuestion();
    if(action==='retry-save'){persist();render();return;}
    if(action==='answer'||action==='pass'){
      if(!session||session.game.phase!=='question')return;
      const game=session.game;if(!answer(game,action==='pass'?null:Number(target.dataset.value)))return;
      if(game.kind==='poll'&&game.turn%game.players.length<game.players.length-1)advance(game);
      persist();feedback(game.kind!=='poll'&&game.phase==='reveal'&&game.choice===questionFor(game).correct?'correct':'tap');render();return;
    }
    if(action==='next'){if(session&&advance(session.game)){persist();render();}return;}
    if(action==='new'&&session?.game.phase==='finished'){try{archiveSession(storage,session);session=null;storageError='';render();}catch(error){storageError=error.message;render();}}
  }
  function submit(event){if(event.target.id!=='quiz-form')return;event.preventDefault();const form=event.target;
    configuration={names:form.elements.names.value,kind:form.elements.kind.value,category:form.elements.category.value,difficulty:form.elements.difficulty.value,timeLimit:Number(form.elements.timeLimit.value),adult:form.elements.adult.checked};
    try{if(configuration.kind==='poll'&&!configuration.adult)throw Error('A szavazáshoz minden résztvevő 18+ beleegyezése szükséges.');const prior=readSession(storage);if(prior&&prior.game.phase!=='finished')throw Error('Előbb fejezzétek be vagy zárjátok le a korábbi partit.');
      const next=createSession(configuration.names.split(','),configuration);if(prior)archiveSession(storage,prior);session=next;persist();render();
    }catch(error){root.querySelector('#quiz-setup-error').textContent=error.message;}
  }
  function changed(event){if(!event.target.closest('#quiz-form'))return;const form=root.querySelector('#quiz-form'),kind=form.elements.kind.value;
    if(event.target.name==='kind'){form.elements.category.innerHTML='<option value="">Vegyes</option>'+categoriesFor(kind).map(c=>'<option>'+esc(c)+'</option>').join('');form.elements.category.value='';form.elements.difficulty.value='';}
    form.elements.timeLimit.disabled=kind==='poll';form.elements.category.disabled=kind==='picture';form.elements.difficulty.disabled=kind==='picture'||kind==='poll';
    const records=filterBank({kind,category:form.elements.category.value,difficulty:form.elements.difficulty.value,adult:form.elements.adult.checked});
    const count=new Set(records.map(q=>kind==='poll'?q.scenario||q.id:questionKey(q))).size;
    root.querySelector('#quiz-count').textContent=`${count} külön ${kind==='poll'?'szavazóhelyzet':'kérdés'} felel meg a választásnak. ${kind==='poll'?'Nincs időkorlát és pontozás.':'A forduló nem ismétli ugyanazt a kérdést.'}`;
  }
  function dispose(){if(disposed)return;disposed=true;generation++;clearInterval(timer);dialogClose?.();releaseFeedback();root.removeEventListener('click',click);root.removeEventListener('submit',submit);root.removeEventListener('change',changed);session=null;}
  root.addEventListener('click',click);root.addEventListener('submit',submit);root.addEventListener('change',changed);signal?.addEventListener('abort',dispose,{once:true});
  function loadImport(){
    if(!importRecord)return;
    try{const prior=readSession(storage);if(prior&&prior.game.phase!=='finished'){storageError='A kiválasztott átvett kvíz előtt zárjátok le a korábbi partit.';return;}
      const imported=importSession(storage,importRecord.key,importRecord.index);if(prior)archiveSession(storage,prior);session=imported;importRecord=null;persist();
    }catch(error){storageError=error.message;}
  }
  loadImport();
  render(false);return dispose;
}
