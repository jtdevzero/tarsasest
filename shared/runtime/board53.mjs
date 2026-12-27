import {special} from './expedition.mjs';
export const finish=24;
export const roll=(random=Math.random)=>1+Math.floor(random()*6);
export const move=(pos,die,hit)=>Math.min(finish,pos+(hit?die:0));
export const done=(turn,length,scores)=>turn>=length||(turn%scores.length===0&&scores.includes(finish));
export const modeAt=n=>['draw','mime','talk'][n%3];

export const face=n=>'⚀⚁⚂⚃⚄⚅'[n-1];
const route=[[15,94],[33,92],[51,89],[68,85],[81,79],[82,71],[69,66],[53,65],[37,67],[21,64],[13,56],[24,50],[40,49],[56,51],[72,52],[85,47],[81,40],[67,37],[52,37],[37,38],[24,34],[32,28],[46,26],[60,24],[74,21]];
// Catmull–Rom bridge. Project the sides and stone courses from a raised deck.
function bridge(world){
 const palette={
  castle:['#56354b','#bb8976','#ffe2ab','#eed1b7'],
  space:['#0c182d','#4576a3','#96fbff','#c0d0e3'],
  island:['#643119','#aa6633','#ffe38a','#f7c37a']
 }[world];
 const points=[];
 for(let i=0;i<24;i++)for(let j=0;j<6;j++){
  const t=j/6;
  points.push([0,1].map(axis=>{
   const [a,b,c,d]=[-1,0,1,2].map(k=>route[Math.max(0,Math.min(24,i+k))][axis]);
   return (2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)/2;
  }));
 }
 points.push(route[24]);
 const sections=points.map(([x,y],i)=>{
  const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
  const angle=Math.atan2((b[1]-a[1])*1.9,b[0]-a[0]);
  const w=6.9+y*.038;
  return (s,z=0)=>[(x-s*w*Math.sin(angle)).toFixed(2),(y+s*w*Math.cos(angle)/1.9+z*w*.27).toFixed(2)].join(',');
 });
 let html='',sides='';
 for(let i=sections.length-1;i>0;i--){
  const p=sections[i],q=sections[i-1];
  const face=(a,b,c,d,color)=>`<polygon points="${[a,b,c,d].join(' ')}" fill="${color}" stroke="${color}" stroke-width=".15"/>`;
  if(i%18===0&&i!==144)sides+=face(p(-.34),p(.34),p(.34,4),p(-.34,4),palette[0]);
  for(const s of [-1,1])sides+=face(p(s),q(s),q(s,1),p(s,1),palette[0]);
  html+=face(p(-1),q(-1),q(1),p(1),palette[2]);
  html+=face(p(-.94),q(-.94),q(.94),p(.94),palette[1]);
  html+=face(p(-.87),q(-.87),q(.87),p(.87),palette[3]);
  if(i%3===0)html+=`<line x1="${p(-.87).split(',')[0]}" y1="${p(-.87).split(',')[1]}" x2="${p(.87).split(',')[0]}" y2="${p(.87).split(',')[1]}" stroke="${palette[0]}" opacity=".35" stroke-width=".2"/>`;
 }
 return sides+html;
}
const decks=new Map();
const icons={
 mime:'M12 7a3 3 0 1 0 0-6 3 3 0 1 0 0 6M2 5l5 6 5-2 5 2 5-6M12 9v6l-6 7m6-7 6 7',
 talk:'M9 17H5Q2 17 2 13V7Q2 3 6 3H18Q22 3 22 7V13Q22 17 18 17H15L9 22ZM7 9h10M7 13h5',
 draw:'M3 21l2-7L17 2l5 5L10 19ZM14 5l5 5M5 14l5 5',
 cup:'M6 3h12v5Q18 15 12 16Q6 15 6 8ZM6 5H2Q2 12 7 12M18 5h4Q22 12 17 12M12 16v5M7 22h10'
};
export const emblem=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
const colors=['#ff8722','#238cff','#22cb72','#be74ff','#ff3658','#ffdc28'];
export const pawn=i=>`<i class="pilot" data-team-id="${i}" aria-hidden="true">${i+1}</i>`;
export function board(scores,target,mode,bonus=false,world='castle',end=24,events=false,scroll=false){
 if(!scroll&&!decks.has(world))decks.set(world,bridge(world));
 return `<div class="track53 orbit expedition" aria-label="Versenypálya">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${scroll?'':decks.get(world)}</svg>
 ${Array.from({length:end+1},(_,n)=>{
 const k=mode==='mix'?modeAt(n):mode;
 const crew=scores.map((v,i)=>v===n?pawn(i):'').join('');
 return `<div data-kind="${k}" class="${n===target?'aim53':''}" aria-label="${n===0?'Rajt':n+'. '+(n===end?'Cél':{talk:'Körülírás',mime:'Mutogatás',draw:'Rajzolás'}[k])}">
 <strong>${n?emblem(n===end?'cup':k):'Rajt'}</strong>${n?`<sup>${bonus&&n%5===0?'★':''}${n}</sup>`:''}${events&&special(n,end)?`<em title="${special(n,end)}">${({'Bónusz':'+2','Párbaj':'VS','Csapda':'−2','Rövidítés':'+3','Ellenőrzőpont':'⚑'})[special(n,end)]}</em>`:''}<section>${crew}</section></div>`;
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
  if(!route[i])return;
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
