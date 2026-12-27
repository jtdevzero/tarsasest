export const finish=24;
export const roll=(random=Math.random)=>1+Math.floor(random()*6);
export const move=(pos,die,hit)=>Math.min(finish,pos+(hit?die:0));
export const done=(turn,length,scores)=>turn>=length||(turn%scores.length===0&&scores.includes(finish));
export const modeAt=n=>['draw','mime','talk'][n%3];
const symbols={draw:'✎',mime:'✋',talk:'…'};
export const face=n=>'⚀⚁⚂⚃⚄⚅'[n-1];
export function board(scores,target,mode,bonus=false){
 const path=Array.from({length:25},(_,i)=>Math.floor(i/5)%2?i+4-2*(i%5):i);
 return `<div class="track53" aria-label="Versenypálya">${path.map(n=>{
  const task=mode==='mix'?modeAt(n):mode;
  return `<div data-kind="${task}" class="${n===target?'aim53':''}"><small>${bonus&&n&&n%5===0?'★':''}${n||'Rajt'}</small><b>${n===finish?'⚑':n?symbols[task]:''}</b><span>${scores.map((v,i)=>v===n?'<i class="pawn7">'+['🟠','🔵','🟢','🟣','🔴','🟡'][i]+'</i>':'').join('')}</span></div>`;
 }).join('')}</div>`;
}

// Csak az aktuális kör élő rajzát tároljuk. Az útvonalak vászonkoordinátákban maradnak.
export function sketch(root){
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');
 let strokes=[],active=null;
 ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=7;ctx.strokeStyle='#19132d';
 function point(e){
  const r=canvas.getBoundingClientRect();
  return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height];
 }
 function line(a,b){
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
 }
 canvas.onpointerdown=e=>{
  if(active!==null||e.button!==0)return;
  active=e.pointerId;canvas.setPointerCapture(active);
  const a=point(e);const stroke=[a];stroke.color=ctx.strokeStyle=root.querySelector('#ink7').value;stroke.width=ctx.lineWidth=+root.querySelector('#pen7').value;strokes.push(stroke);line(a,[a[0]+.1,a[1]]);
 };
 canvas.onpointermove=e=>{
  if(e.pointerId!==active)return;
  const stroke=strokes.at(-1),b=point(e);line(stroke.at(-1),b);stroke.push(b);
 };
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{
  if(active===e.pointerId)active=null;
 };
 root.querySelector('[data-undo53]').onclick=()=>{
  active=null;strokes.pop();ctx.clearRect(0,0,canvas.width,canvas.height);
  for(const s of strokes){ctx.strokeStyle=s.color;ctx.lineWidth=s.width;
   line(s[0],[s[0][0]+.1,s[0][1]]);
   for(let i=1;i<s.length;i++)line(s[i-1],s[i]);
  }
 };
 root.querySelector('[data-clear53]').onclick=()=>{active=null;strokes=[];ctx.clearRect(0,0,canvas.width,canvas.height)};
}

// A látható szemek száma mindig a kisorsolt érték, a dobás csak megjelenítés.
export function cube(value){
 const dots=['','5','19','159','1379','13579','134679'];
 const side=n=>'<i>'+[...dots[n]].map(p=>'<u style="grid-area:'+Math.ceil(p/3)+'/'+((p-1)%3+1)+'"></u>').join('')+'</i>';
 const next=Math.min(value,7-value)%3+1,other=next%3+1;
 return '<span class="cube58" aria-hidden="true">'+[value,7-value,next,7-next,other,7-other].map(side).join('')+'</span>';
}
