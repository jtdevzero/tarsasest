import {cleanNames,draw,decks,nextPlayer} from './game.mjs';

const root=document.querySelector('#app');
let state={screen:'gate',players:[],active:0,mode:'truth',used:{truth:[],dare:[],know:[]},card:''};
const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function savedPlayers(){try{const names=JSON.parse(localStorage.getItem('tarsasest.players.v1'));return cleanNames(Array.isArray(names)?names:[]);}catch{return [];}}
function render(){
 if(state.screen==='gate'){
  root.innerHTML=`<section class="hero"><span class="eyebrow">Pikáns körök</span><h1>Játék, ami közelebb hoz.</h1><p>Két könnyed, felnőtteknek szóló mód egy telefonon. Válasszatok bátran, és mindenki csak addig menjen, amíg jól érzi magát.</p><div class="notice"><strong>Csak 18 éven felülieknek.</strong><p>A játékot kizárólag nagykorú társaság indítsa el. Bármelyik kérdés vagy feladat indoklás nélkül passzolható. Nincs érintésre vagy alkoholfogyasztásra épülő feladat.</p></div><label class="check"><input id="age" type="checkbox"> Minden játékos elmúlt 18 éves.</label><label class="check"><input id="consent" type="checkbox"> Mindenki önként vesz részt, és tudja, hogy bármikor passzolhat.</label><button class="primary" id="continue" disabled>Tovább a játékhoz</button><a class="quiet" href="../../#adult">Vissza a 18+ játékokhoz</a></section>`;
  return;
 }
 if(state.screen==='setup'){
  root.innerHTML=`<section class="hero"><span class="eyebrow">Pikáns körök · előkészület</span><h1>Kik játszanak?</h1><p>Legalább két játékos nevét adjátok meg, vesszővel elválasztva. A Társasestben elmentett névsor automatikusan megjelenik.</p><label class="field">Játékosok<input id="names" maxlength="600" value="${escapeHTML(state.players.join(', '))}" placeholder="Például: Dóri, Máté, Zsófi" autocomplete="off"></label><p class="muted">A neveket a készüléken, a játékosnévsor beállításában menti a Társasest. A játékválaszokat nem tároljuk.</p><p id="setup-error" class="error" role="alert"></p><button class="primary" id="start-truth">Igazság vagy kihívás</button><button class="secondary" id="start-know">Mennyire ismeritek egymást?</button><a class="quiet" href="../../#adult">Kilépés</a></section>`;
  return;
 }
 renderGame();
}
function renderGame(){
 const name=state.players[state.active];
 const truthSelected=state.mode==='truth'||state.mode==='dare';
 const title=state.mode==='know'?'Mennyire ismeritek egymást?':'Igazság vagy kihívás';
 const cardType=state.mode==='truth'?'Igazság':state.mode==='dare'?'Kihívás':'Kérdés';
 root.innerHTML=`<section class="game-head"><span class="eyebrow">${escapeHTML(title)}</span><p class="turn">Most jön: <strong>${escapeHTML(name)}</strong></p><div class="progress" aria-label="Játékos köre"><span style="width:${100/(state.players.length)}%"></span></div></section><section class="prompt-card" aria-live="polite"><span class="badge">${escapeHTML(cardType)}</span>${state.mode==='know'?'<p class="instruction">A többiek tippeljenek hangosan, aztán a célpont árulja el a saját válaszát.</p>':''}<h1>${escapeHTML(state.card)}</h1><p class="muted">${state.mode==='know'?'A válaszokat nem kell beírni vagy megosztani a telefonnal.':'Ha nem komfortos, passzolj — magyarázat nem kell.'}</p></section><div class="actions">${truthSelected?`<button class="secondary" id="truth">Igazság</button><button class="secondary" id="dare">Kihívás</button>`:''}<button class="secondary" id="pass">Passzolok</button><button class="primary" id="next">Következő kör →</button></div><button class="quiet" id="restart">Játékmód-választás</button>`;
}
function pick(mode){
 state.mode=mode;
 const result=draw(decks[mode],state.used[mode]);
 state.used[mode]=result.used;
 state.card=result.card;
 state.screen='game';
 render();
}
root.addEventListener('change',event=>{
 if(event.target.id==='age'||event.target.id==='consent'){
  const ready=document.querySelector('#age')?.checked&&document.querySelector('#consent')?.checked;
  const button=document.querySelector('#continue');if(button)button.disabled=!ready;
 }
});
root.addEventListener('click',event=>{
 const button=event.target.closest('button');
 if(!button)return;
 if(button.id==='continue'){
  if(!document.querySelector('#age').checked||!document.querySelector('#consent').checked)return;
  state.players=savedPlayers();state.screen='setup';render();
 }else if(button.id==='start-truth'||button.id==='start-know'){
  const input=document.querySelector('#names'),players=cleanNames(input.value);
  if(players.length<2){document.querySelector('#setup-error').textContent='Legalább két különböző játékosnevet adjatok meg.';return;}
  if(players.length>24){document.querySelector('#setup-error').textContent='Legfeljebb 24 játékos játszhat.';return;}
  state.players=players;state.active=Math.floor(Math.random()*players.length);state.used={truth:[],dare:[],know:[]};
  try{localStorage.setItem('tarsasest.players.v1',JSON.stringify(players));}catch{}
  pick(button.id==='start-know'?'know':'truth');
 }else if(button.id==='truth'||button.id==='dare'){
  pick(button.id);
 }else if(button.id==='pass'||button.id==='next'){
  if(button.id==='pass')state.active=nextPlayer(state.players,state.active);
  else state.active=nextPlayer(state.players,state.active);
  pick(state.mode);
 }else if(button.id==='restart'){
  state.screen='setup';render();
 }
});
render();
