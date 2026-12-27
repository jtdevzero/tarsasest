import qr from '../ui/qrcode.mjs';
import {board,layout} from '../runtime/board53.mjs';
import {camera} from '../runtime/expedition.mjs';

export function joinCode(root,code){
 const url=new URL(location.pathname,location.origin);
 url.searchParams.set('room',code);
 const symbol=qr(0,'M');symbol.addData(url.href);symbol.make();
 const box=document.createElement('aside');box.className='scan';
 box.innerHTML=symbol.createSvgTag(5,20)+'<p>Olvasd be a telefonoddal a csatlakozáshoz!</p>';
 root.prepend(box);
}
export function display(root,s){
 const holder=root.querySelector('.liveMap');
 if(!holder)return;
 holder.parentElement.classList.add('nx-act');holder.classList.add(s.world);
 holder.innerHTML='<header class="mapTitle">'+({castle:'Varázsbirodalom',island:'Kincses szigetek',space:'Galaktikus kaland'})[s.world]+'</header>'+board(s.scores,s.target,'mix',false,s.world,s.finish,false,true)+'<nav class="atlasTools"><button data-lens="0.74">Távol</button><button data-lens="1">Alap</button><button data-lens="1.45">Közel</button><button data-lens="home">Követés</button></nav>';
 layout(holder);
 camera(holder,s.world,s.finish,s.phase==='finished'?Math.max(...s.scores):s.target??s.scores[s.team],1,()=>{});
}
function paint(canvas,points){
 const ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,1000,600);
 ctx.lineWidth=7;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#1f1941';ctx.beginPath();
 for(const [x,y,start] of points){if(start)ctx.moveTo(x,y);ctx.lineTo(x,y)}
 ctx.stroke();
}
export function drawing(root,s,api){
 const canvas=root.querySelector('#sketchLive');
 if(!canvas)return;
 let points=s.ink||[],version=s.inkVersion,active=null,dirty=false,sending=false;
 paint(canvas,points);
 if(s.presenter!==s.you||s.phase!=='playing')return;
 async function flush(){
  if(!canvas.isConnected||!dirty||sending||document.hidden)return;
  dirty=false;sending=true;
  try{
   const result=await api('/'+s.code+'/ink',{revision:s.revision,version,points});
   version=result.inkVersion;
  }catch(e){
   if(e.status===409){
    try{const fresh=await api('/'+s.code);if(fresh.revision===s.revision)version=fresh.inkVersion}catch{}
   }
   dirty=true;
  }finally{sending=false}
 }
 const timer=setInterval(()=>{if(!canvas.isConnected)clearInterval(timer);else flush()},300);
 function add(e,start){
  if(points.length>=1200){root.querySelector('#inkStatus').textContent='A lap megtelt. Töröld a rajzot a folytatáshoz.';return}
  const r=canvas.getBoundingClientRect();
  const x=Math.min(1000,Math.max(0,Math.round(1000*(e.clientX-r.left)/r.width)));
  const y=Math.min(600,Math.max(0,Math.round(600*(e.clientY-r.top)/r.height)));
  const prev=points.at(-1);
  if(!start&&prev&&Math.hypot(prev[0]-x,prev[1]-y)<4)return;
  points.push([x,y,start]);dirty=true;paint(canvas,points);
 }
 canvas.onpointerdown=e=>{if(active!==null)return;active=e.pointerId;canvas.setPointerCapture(active);add(e,1)};
 canvas.onpointermove=e=>{if(active===e.pointerId)add(e,0)};
 canvas.onlostpointercapture=()=>{active=null;flush()};
 root.querySelector('#clearLive').onclick=()=>{points=[];dirty=true;paint(canvas,points);flush();root.querySelector('#inkStatus').textContent=''};
}
export function syncDrawing(root,next){
 const canvas=root.querySelector('#sketchLive');
 if(canvas&&next.presenter!==next.you)paint(canvas,next.ink||[]);
}
