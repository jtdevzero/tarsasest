// Rövid, eredeti generatív kíséret. Csak játékos által indított helyi játékban.
let context,beat=0,loop;
export function volume(){
 try{return Math.min(1,Math.max(0,Number(localStorage.getItem('tarsas.volume6')??55)/100))}catch{return .55}
}
export function audioControls(){
 let checked=false;try{checked=localStorage.getItem('tarsas.music6')==='yes'}catch{}
 return `<label class="field">Játékhangok és zene hangereje<input id="gain6" type="range" min="0" max="100" value="${Math.round(volume()*100)}"></label><label><input id="music6" type="checkbox" ${checked?'checked':''}> Háttérzene az asztali játékokban és a Tárgyvadászatban</label>`;
}
export function bindSound(){
 document.addEventListener('change',e=>{
  if(!['gain6','music6'].includes(e.target.id))return;
  try{if(e.target.id==='gain6')localStorage.setItem('tarsas.volume6',e.target.value);
  else localStorage.setItem('tarsas.music6',e.target.checked?'yes':'no')}catch{}
 });
}
export function soundtrack(root,signal,game){
 function stop(){clearInterval(loop);context?.close().catch(()=>{});context=null}
 function start(){
 try{
 if(context||document.hidden||localStorage.getItem('tarsas.music6')!=='yes'||!volume())return;
 const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
 context=new Audio();context.resume().catch(stop);
 const play=()=>{
 const ctx=context,k=beat++%32;
 const base=[45,41,48,43][Math.floor(k/8)]+game%4;
 const chord=game%2?[0,3,7,14]:[0,5,9,16];
 const tones=k%8===0?[base-12,base+7]:k%4===3?[]:[base+chord[[0,2,1,3,2,1,3,0][k%8]]];
 for(const midi of tones){
 const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime;
 o.type='sine';o.frequency.value=440*2**((midi-69)/12);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.045*volume(),t+.08);
 v.gain.exponentialRampToValueAtTime(.0001,t+1.4);
 o.connect(v);v.connect(ctx.destination);o.start();o.stop(t+1.5);
 }
 };play();loop=setInterval(play,game%2?460:560);
 }catch{stop()}
 }
 root.addEventListener('click',e=>{if(e.target.closest('button'))start()},{signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},{signal});
 signal.addEventListener('abort',stop,{once:true});
}
