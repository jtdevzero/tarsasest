export const finish=24;
export const roll=(random=Math.random)=>1+Math.floor(random()*6);
export const move=(pos,die,hit)=>Math.min(finish,pos+(hit?die:0));
export const done=(turn,length,scores)=>turn>=length||(turn%scores.length===0&&scores.includes(finish));
export const modeAt=n=>['draw','mime','talk'][n%3];

export const face=n=>'⚀⚁⚂⚃⚄⚅'[n-1];
const route=[[14,89],[32,86],[51,88],[70,91],[87,84],[83,70],[65,69],[46,72],[27,70],[11,61],[19,49],[38,53],[56,56],[75,54],[89,44],[75,35],[56,39],[37,36],[18,33],[11,20],[27,12],[44,18],[61,22],[78,18],[90,8]];
const icons={
 mime:'M12 7a3 3 0 1 0 0-6 3 3 0 1 0 0 6M2 5l5 6 5-2 5 2 5-6M12 9v6l-6 7m6-7 6 7',
 talk:'M9 17H5Q2 17 2 13V7Q2 3 6 3H18Q22 3 22 7V13Q22 17 18 17H15L9 22ZM7 9h10M7 13h5',
 draw:'M3 21l2-7L17 2l5 5L10 19ZM14 5l5 5M5 14l5 5',
 cup:'M6 3h12v5Q18 15 12 16Q6 15 6 8ZM6 5H2Q2 12 7 12M18 5h4Q22 12 17 12M12 16v5M7 22h10'
};
export const emblem=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
const colors=['#ff8722','#238cff','#22cb72','#be74ff','#ff3658','#ffdc28'];
export const pawn=i=>`<i class="pilot" data-team-id="${i}" aria-hidden="true">${i+1}</i>`;
export function board(scores,target,mode,bonus=false){
 const path=route.map(p=>p.join(',')).join(' ');
 const stars=Array.from({length:95},(_,i)=>`<circle cx="${i*37%101}" cy="${i*i*17%103}" r="${.12+i%4*.06}" fill="#d2edff"/>`).join('');
 return `<div class="track53 orbit" aria-label="Versenypálya">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
 ${stars}<defs><radialGradient id="moon53" cx=".28" cy=".2" r=".75"><stop stop-color="#ffe3a8"/><stop offset=".48" stop-color="#f08372"/><stop offset="1" stop-color="#561a75"/></radialGradient></defs>
 <g transform="translate(57 5) rotate(-17)"><circle r="8" fill="url(#moon53)"/><path d="M-8 -2C-35 3 35 3 8 -2" stroke="#ffd99b" stroke-width="1.3" fill="none"/></g>
 ${[2.9,1.6,.6].map((w,i)=>`<polyline points="${path}" fill="none" stroke="${['#23235d','#7470bc','#fff2c7'][i]}" stroke-width="${w}" stroke-dasharray="${i===2?'1 1':'none'}" stroke-linejoin="round"/>`).join('')}</svg>
 ${route.map((_,n)=>{
 const k=mode==='mix'?modeAt(n):mode;
 const crew=scores.map((v,i)=>v===n?pawn(i):'').join('');
 return `<div data-kind="${k}" class="${n===target?'aim53':''}" aria-label="${n===0?'Rajt':n+'. '+(n===24?'Cél':{talk:'Körülírás',mime:'Mutogatás',draw:'Rajzolás'}[k])}">
 <strong>${n?emblem(n===24?'cup':k):'Rajt'}</strong>${n?`<sup>${bonus&&n%5===0?'★':''}${n}</sup>`:''}<section>${crew}</section></div>`;
 }).join('')}</div>`;
}
export function travel(root,id,from,to){
 if(from>=to||matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('html:is([data-motion=still],[data-quality=eco])'))return;
 const map=root.querySelector('.orbit'),token=map.querySelector('[data-team-id="'+id+'"]');
 const end=token.getBoundingClientRect(),frames=[],camera=[];
 for(let n=from;n<=to;n++){
  const [x,y]=route[n],box=map.children[n+1].getBoundingClientRect();
  const dx=box.left+box.width/2-end.left-end.width/2,dy=box.top-end.top-end.height/2;
  camera.push({transform:n===to?'none':`translate(${(50-x)*.12}%,${(50-y)*.12}%) scale(1.12)`});
  if(n===to){frames.push({transform:'none'});break}
  const [u,v]=route[n+1];
  frames.push({transform:`translate(${dx}px,${dy}px)`},{transform:`translate(${dx+(u-x)*map.clientWidth/200}px,${dy+(v-y)*map.clientHeight/200-20}px) scale(1.18)`});
 }
 token.parentElement.parentElement.style.zIndex=8;
 const time=260*(to-from);
 token.animate(frames,time);map.animate(camera,time);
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
 const side=n=>'<i>'+[...dots[n]].map(p=>'<u data-pip="'+p+'"></u>').join('')+'</i>';
 const next=Math.min(value,7-value)%3+1,other=next%3+1;
 return '<span class="cube58" aria-hidden="true">'+[value,7-value,next,7-next,other,7-other].map(side).join('')+'</span>';
}

// A CSP miatt a dinamikus értékeket CSSOM-on keresztül állítjuk be.
export function layout(root){
 root.querySelectorAll('.orbit>div').forEach((el,i)=>{
  el.style.left=route[i][0]+'%';el.style.top=route[i][1]+'%';
 });
 root.querySelectorAll('.pilot').forEach(el=>el.style.setProperty('--suit',colors[el.dataset.teamId]));
 root.querySelectorAll('[data-pip]').forEach(el=>{
  const p=+el.dataset.pip;
  el.style.gridArea=Math.ceil(p/3)+'/'+((p-1)%3+1);
 });
 root.querySelectorAll('.podium53 i').forEach((el,i)=>{
  el.style.left=i*3+'%';el.style.setProperty('--n',i);
 });
}

// A sorsolás után a kocka pattogását gravitáció és csillapított ütközés adja.
export function bounce(root){
 const die=root.querySelector('.die53 aside');
 if(!die||matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('html:is([data-motion=still],[data-quality=eco])'))return;
 const frames=[];
 let height=23,velocity=22;
 for(let t=0;t<=60;t++){
  velocity-=980/80;
  height+=velocity/80;
  if(height<0){height=0;velocity*=-.53}
  frames.push({transform:`translate3d(${-39*(1-t/60)**2}px,${-height}px,0)`});
 }
 frames.push({transform:'none'});
 die.animate(frames,760);
}
