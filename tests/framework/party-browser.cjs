const{chromium}=require('playwright');// Társasjáték-szobák végigjátszása: TV + 3 telefon. Futó `npm run preview:club` kell hozzá. Böngészős emuláció, nem fizikai eszközpróba.
const BASE=process.env.CLUB_BASE||'http://127.0.0.1:3101/club/';async function play(game){const b=await chromium.launch();const base=BASE;const errs=[];
const mk=async v=>{const c=await b.newContext({viewport:v});const p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});return p;};
const tv=await mk({width:1920,height:1080});await tv.goto(base+'#play-online');await tv.locator('[data-action=setup-stage]:not(:disabled)').click();await tv.locator('[name=kind]').selectOption('party:'+game);await tv.locator('#room-form [type=submit]').click();await tv.locator('.room-code').waitFor();const code=(await tv.locator('.room-code').innerText()).trim();
const ps=[];for(const[i,n]of['Anna','Béla','Cili'].entries()){const p=await mk(i?{width:390,height:844}:{width:320,height:568});await p.goto(base+'?room='+code+'#play-online');await p.locator('[name=name]').fill(n);await p.locator('#room-form [type=submit]').click();await p.locator('.room-code').waitFor();ps.push(p);}
await tv.waitForFunction(()=>document.querySelectorAll('.room-roster li').length===3);await tv.locator('[data-action=start]:not(:disabled)').click();
const fits=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
const head=async n=>{for(const p of [tv,...ps])await p.waitForFunction(n=>document.querySelector('.game-head')?.textContent.includes(n+' / '),n,{timeout:20000});};
const rounds={likely:8,bluff:5,bid:6,draw:8,race:10}[game];
for(let r=1;r<=rounds;r++){await head(r);
 if(game==='likely'){for(const p of ps){await p.locator('[data-action=party-pick]:not(:disabled)').first().waitFor();}
  await ps[0].locator('[data-action=party-pick]').nth(1).click();await ps[1].locator('[data-action=party-pick]').nth(1).click();await ps[2].locator('[data-action=party-pick]').nth(0).click();
  await tv.locator('.party-bars').waitFor();await ps[0].locator('.party-bars').waitFor();}
 if(game==='race'){
  // Hold all three requests until the taps have landed. A correct answer
  // immediately removes the other phones' buttons on the next poll.
  const pattern='**/rooms/*/answer';
  let release;
  const gate=new Promise(resolve=>{release=resolve;});
  const sent=ps.map(()=>Promise.withResolvers());
  const handlers=sent.map(done=>async route=>{
   done.resolve();
   await gate;
   await route.continue();
  });
  await Promise.all(ps.map((p,i)=>p.route(pattern,handlers[i])));
  let timeout;
  try{
   await Promise.all(ps.map((p,i)=>p.locator('[data-action=party-pick]:not(:disabled)').nth(i).click()));
   await Promise.race([
    Promise.all(sent.map(done=>done.promise)),
    new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('Villámkör: három válaszkérés szükséges')),5000);})
   ]);
  }finally{
   clearTimeout(timeout);
   release();
  }
  await tv.locator('.party-options li').first().waitFor({timeout:25000});
  await Promise.all(ps.map((p,i)=>p.unroute(pattern,handlers[i])));
 }
 if(game==='bluff'){for(const[i,p]of ps.entries()){await p.locator('#party-form [name=value]').fill('Kamu válasz '+(i<2?i:1));await p.locator('#party-form [type=submit]').click();}
  for(const p of ps)await p.locator('[data-action=party-pick]').first().waitFor();
  for(const p of ps)await p.locator('[data-action=party-pick]:not(:disabled)').first().click();await tv.locator('.party-options li').first().waitFor();await ps[1].locator('.party-options li').first().waitFor();}
 if(game==='bid'){for(const[i,p]of ps.entries()){await p.locator('#party-form [name=value]').fill(String(100*(i+1)));await p.locator('[name=wager]').nth(i).check();await p.locator('#party-form [type=submit]').click();}
  await tv.locator('.party-bars').waitFor();await ps[0].locator('.party-bars').waitFor();}
 if(game==='draw'){let d=null;for(const p of ps){await p.locator('#party-canvas').waitFor();if(await p.locator('[data-action=party-clear]').count())d=p;}
  const word=(await d.locator('.party-sub').innerText()).replace('Rajzold le: ','').trim();const box=await d.locator('#party-canvas').boundingBox();await d.mouse.move(box.x+box.width*.2,box.y+box.height*.2);await d.mouse.down();for(let i=1;i<=20;i++)await d.mouse.move(box.x+box.width*(.2+.03*i),box.y+box.height*(.2+.5*Math.abs(Math.sin(i/3))));await d.mouse.up();
  const others=ps.filter(p=>p!==d);for(const p of [tv,...others])await p.waitForFunction(()=>{const c=document.querySelector('#party-canvas'),x=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=0;i<x.length;i+=4)if(x[i]<100)return true;return false;},null,{timeout:10000});
  if(r===1){const leak=await others[0].evaluate(w=>document.body.innerText.toLowerCase().includes(w),word);if(leak)throw Error('a szó kiszivárgott a tippelőhöz');
   await others[0].locator('#party-form [name=value]').fill('nem ez');await others[0].locator('#party-form [type=submit]').click();await others[0].locator('.error').waitFor();}
  for(const p of others){await p.locator('#party-form [name=value]').fill(word);await p.locator('#party-form [type=submit]').click();}
  await tv.waitForFunction(w=>document.querySelector('.party-sub')?.textContent.includes(w),word);}
 for(const p of [tv,...ps])if(!await fits(p))throw Error('vízszintes túlcsordulás '+r);
 // A koppintós képernyők telefonon nem görgethetők.
 if(game==='likely'||game==='race')for(const p of ps)if(!await p.evaluate(()=>!document.querySelector('.room-party')||document.documentElement.scrollHeight<=innerHeight+1))throw Error('görgethető telefonképernyő '+r);}
for(const p of [tv,...ps])await p.locator('.room-result .game-ranking').waitFor({timeout:20000});console.log(game,'OK',(await tv.locator('.game-ranking').innerText()).replace(/\n/g,' '));
// Villámkörben a találat után érkező koppintás szabályosan 409-et kap.
const real=game==='race'?errs.filter(e=>!e.includes('409')):errs;if(real.length)throw Error('konzolhiba: '+real.slice(0,3).join(' | '));await b.close();}
(async()=>{for(const game of ['likely','bluff','bid','draw','race'])await play(game);console.log('party-browser: ok');})().catch(e=>{console.error(e);process.exit(1)});
