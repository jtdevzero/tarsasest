export const lengths=[24,48,72,100,150];
export const title=['Villám','Normál','Klasszikus','Maraton','Expedíció'];
const regions={
 castle:['Rózsakert','Holdhíd','Sárkányfészek','Csillagtorony','Kristályudvar'],
 island:['Korallzátony','Kalózöböl','Pálmaliget','Vízesés','Aranypart'],
 space:['Kilövőállás','Holdbázis','Aszteroidaöv','Csillagköd','Féregjárat']
};
export function region(world,n){return regions[world][Math.floor(n/16)%5]}
export function special(n,end){
 if(n<=0||n>=end)return '';
 if(n%16===0)return 'Ellenőrzőpont';
 return ({4:'Bónusz',8:'Párbaj',11:'Csapda',14:'Rövidítés'})[n%16]||'';
}
export function landing(start,die,end,events,bonus){
 const target=Math.min(start+die,end),kind=events?special(target,end):'';
 const extra=kind==='Rövidítés'?3:kind==='Bónusz'?2:0;
 const checkpoint=Math.floor(start/16)*16;
 return {target,kind,success:Math.min(end,target+extra+Number(bonus&&target%5===0)),failure:kind==='Csapda'?Math.max(checkpoint,start-2):start};
}
// An even number of stations per bend keeps the track inside the camera frustum.
export function path(world,end){
 const step=world==='island'?5:world==='space'?4:6;
 return Array.from({length:end+1},(_,n)=>{
  const row=Math.floor(n/step),j=n%step;
  const x=50+(row%2?1:-1)*36*(1-2*j/(step-1));
  const z=row*34+14*j/(step-1)+(world==='space'?0:Math.sin(j*Math.PI/(step-1))*4);
  return [x, z];
 });
}
export function camera(root,world,end,focus,zoom,change){
 const map=root.querySelector('.expedition');
 if(!map)return;
 const cells=[...map.querySelectorAll(':scope>div')],points=path(world,end);
 const high=points.at(-1)[1]+42;
 const scene=document.createElement('article');
 scene.className='terrain';
 const rail=map.firstElementChild;
 rail.setAttribute('viewBox','0 0 100 '+high);
 const line=points.map(([x,z],i)=>{
  if(!i)return 'M'+x+' '+(high-25-z);
  const [a,b]=points[i-1],[u,v]=points[Math.max(0,i-2)],[r,s]=points[Math.min(end,i+1)];
  return `C${a+(x-u)/6} ${high-25-b-(z-v)/6} ${x-(r-a)/6} ${high-25-z+(s-b)/6} ${x} ${high-25-z}`;
 }).join(' ');
 rail.innerHTML=['#221829','#775047','#ffe59f',world==='space'?'#7898bb':world==='castle'?'#e7c2ac':'#d99b58'].map((color,i)=>
  `<path d="${line}" transform="translate(0 ${[3,2,0,0][i]})" fill="none" stroke="${color}" stroke-width="${[16,16,16,14][i]}" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
 scene.append(rail,...cells);map.append(scene);
 map.setAttribute('aria-label','Versenypálya · '+end+' mező');
 const layer=document.createElement('aside');
 layer.className='zones';
 for(let i=0;i<=end;i+=16){
  const area=document.createElement('i');
  area.style.top=(high-25-(points[Math.min(i+16,end)][1])-(i+16>end?25:10))/high*100+'%';
  area.style.bottom=(points[i][1]+(i?7:0))/high*100+'%';
  area.style.filter='hue-rotate('+[0,30,-32,65,-60][i/16%5]+'deg)';
  area.style.backgroundPosition=['center','left','right'][i/16%3]+' top';
  layer.append(area);
 }
 scene.prepend(layer);

 cells.forEach((cell,i)=>{
  cell.style.left=points[i][0]+'%';cell.style.top=(high-25-points[i][1])/high*100+'%';
 });
 const label=root.querySelector('.mapTitle');
 const name=label.textContent;
 function center(n){
  map.scrollTop=cells[n].offsetTop-map.clientHeight*.57;
  map.scrollLeft=cells[n].offsetLeft-map.clientWidth/2;
 }
 function resize(n){
  scene.style.width=zoom*100+'%';scene.style.aspectRatio='100 / '+high;
  center(n);
 }
 let near=focus;
 function update(){
  const y=map.scrollTop+map.clientHeight*.57;
  near=cells.reduce((best,c,i)=>Math.abs(c.offsetTop-y)<Math.abs(cells[best].offsetTop-y)?i:best,0);
  label.textContent=name+' · '+region(world,near);
 }
 map.addEventListener('scroll',update,{passive:true});
 resize(focus);update();
 scene.addEventListener('pointermove',ev=>{
  if(!scene.classList.contains('tilted')||ev.pointerType==='touch')return;
  const r=map.getBoundingClientRect();
  const yaw=Math.max(-17,Math.min(17,34*((ev.clientX-r.left)/r.width-.5)));
  scene.style.transform='perspective(1600px) rotateY('+yaw+'deg)';
 });
 root.querySelector('.atlasTools').onclick=e=>{
  const action=e.target.closest('button')?.dataset.lens;
  if(!action)return;
  if(action==='home')center(focus);
  else if(action==='tilt'){
   const tilted=scene.classList.toggle('tilted');
   e.target.setAttribute('aria-pressed',String(tilted));
   scene.style.transform=tilted?'perspective(1600px) rotateY(-16deg)':'';
  }
  else {zoom=Number(action);change(zoom);resize(near)}
 };
 return {map,scene,cells,center};
}
export function jump(view,id,start,end){
 if(!view||start===end||matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('html:is([data-motion=still],[data-quality=eco])'))return;
 const {cells,center}=view,token=cells[end].querySelector('[data-team-id="'+id+'"]');
 if(!token)return;
 const frames=[],step=Math.sign(end-start);
 for(let n=start;n!==end;n+=step){
  const x=cells[n].offsetLeft-cells[end].offsetLeft,y=cells[n].offsetTop-cells[end].offsetTop;
  frames.push({transform:`translate(${x}px,${y}px)`},{transform:`translate(${x+(cells[n+step].offsetLeft-cells[n].offsetLeft)/2}px,${y+(cells[n+step].offsetTop-cells[n].offsetTop)/2-18}px) scale(1.16)`});
 }
 frames.push({transform:'none'});
 cells[end].style.zIndex=9;
 const a=token.animate(frames,Math.abs(end-start)*220);
 center(start);
 const tick=()=>{if(!token.isConnected)return;
  if(a.playState==='finished'){center(end);return}
  const t=a.effect.getComputedTiming().progress||0;
  const y=cells[start].offsetTop*(1-t)+cells[end].offsetTop*t;
  view.map.scrollTop=y-view.map.clientHeight*.57;
  requestAnimationFrame(tick);
 };
 requestAnimationFrame(tick);
}
