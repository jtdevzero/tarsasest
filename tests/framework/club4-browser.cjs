const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({viewport:{width:320,height:680},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',err=>errors.push(err.message));
  p.setDefaultTimeout(9000);
  const base='http://127.0.0.1:3000/';
  const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url());
  const act=k=>p.locator('[data-act="'+k+'"]').click();
  const turn=k=>p.locator('[data-turn="'+k+'"]').click();
  // Ne csak a dokumentum szélességét ellenőrizzük: a belső görgető
  // elrejtheti a túlnyúlást, a rögzített menü pedig kitakarhat egy gombot.
  for(const route of ['home','games','pair','arena','adult','players','settings','activity','ultimate']){
   await p.goto(base+'#'+route);
   await p.locator('#content h1').first().waitFor();
   await p.evaluate(()=>document.fonts.ready);
   for(const width of [320,375,390,430,520,521,700,701,768,844,900]){
    await p.setViewportSize({width,height:width===844?390:740});
    const defects=await p.evaluate(()=>{
     const shell=document.querySelector('#shell'),nav=document.querySelector('.nav');
     const errors=[],dock=nav.getBoundingClientRect();
     if(shell.scrollWidth>shell.clientWidth+1)errors.push('belső túlcsordulás');
     if(shell.getBoundingClientRect().bottom>dock.top||dock.bottom>innerHeight)errors.push('menü takarás');
     const items=[...nav.querySelectorAll('a')].map(a=>a.getBoundingClientRect());
     if(items.some(r=>r.height<44||r.top!==items[0].top||r.bottom>dock.bottom))errors.push('menü sortörés');
     const controls=[...document.querySelectorAll('.home59 a,.home59 button,.nx-act .variant53 label,.nx-act .adult59')].filter(e=>e.getClientRects().length);
     controls.forEach((a,i)=>{
      const r=a.getBoundingClientRect();
      if(r.left<0||r.right>innerWidth+1)errors.push('kilóg: '+a.innerText);
      for(const b of controls.slice(i+1)){
       const s=b.getBoundingClientRect();
       if(Math.min(r.right,s.right)-Math.max(r.left,s.left)>1&&Math.min(r.bottom,s.bottom)-Math.max(r.top,s.top)>1)errors.push(a.innerText+' / '+b.innerText);
      }
     });
     return errors;
    });
    assert.deepEqual(defects,[],route+' '+width+' '+defects.join(', '));
   }
  }
  await p.setViewportSize({width:320,height:680});
  await p.goto(base+'#home');
  const family=p.locator('.home59 a[href="#activity"]');
  await family.waitFor();
  assert.equal(await family.count(),1);
  assert.equal(await p.locator('.home59 a[href="#planner"]').count(),1);
  await p.locator('.home59 [data-quick=party]').scrollIntoViewIfNeeded();
  assert(await p.evaluate(()=>document.querySelector('#shell').getBoundingClientRect().bottom<=document.querySelector('.nav').getBoundingClientRect().top));
  await family.click();await p.locator('#level').waitFor();
  assert.equal(await p.locator('.variant53 input').count(),2);
  assert.equal(await p.locator('.adult59').getAttribute('href'),'tarsas/activity18/');
  await fits();
  await p.goto(base+'#games');
  await p.locator('#results .card').first().waitFor();
  for(const width of [320,375,390,430,520,768]){
   await p.setViewportSize({width,height:740});
   await fits();
   assert(await p.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect();
    return rect('.nav').bottom<=innerHeight && rect('.nav').top>=rect('#shell').bottom && rect('.nav').top>innerHeight-100 &&
     rect('#query').width>=rect('.filters').width-1 &&
     rect('#results').top-rect('#count + a').bottom>=15 &&
     (innerWidth>520||rect('#results .card').width>=rect('#results').width-1);
   }), 'Játéktár '+width);
   await p.locator('#results .card').last().scrollIntoViewIfNeeded();
   assert(await p.evaluate(()=>{
    const nav=document.querySelector('.nav').getBoundingClientRect();
    const card=[...document.querySelectorAll('#results .card')].at(-1).getBoundingClientRect();
    return nav.bottom<=innerHeight && nav.top>innerHeight-100 && card.bottom<=nav.top &&
     document.querySelector('#shell').scrollTop>0 && document.querySelectorAll('.nav a').length===6;
   }), 'Alsó menü '+width);
  }
  await p.setViewportSize({width:320,height:680});
  await p.goto(base+'#activity');await p.locator('#level').waitFor();
  assert.equal(await p.locator('#level').inputValue(),'easy');await fits();
  assert.match(await p.locator('#level').innerText(),/501.*504/s);
  for(const width of [390,800,1280,320]){
   await p.setViewportSize({width,height:740});await fits();
  }
  await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:60000});
  await p.context().setOffline(true);await p.reload();
  await p.locator('#duration').selectOption('0');await act('start');
  for(let i=0;i<10;i++){
   assert.equal(await p.locator('.stage4 h1').count(),0);await fits();
   await act('show');assert(await p.locator('.stage4 h1').innerText());await fits();
   await act(i%2?'skip':'hit');await act('next');
  }
  assert.match(await p.locator('.stage4 h1').innerText(),/Narancs/);
  await act('again');
  await p.locator('[name=variant53][value=race]').check();
  assert.equal(await p.inputValue('#distance'),'72');
  assert.equal(await p.locator('#distance option').count(),5);
  await p.selectOption('#distance','150');
  await p.selectOption('#duration','0');
  await act('start');
  assert.equal(await p.locator('.terrain>div').count(),151);
  await p.click('[data-lens="1.45"]');await p.click('[data-lens="home"]');
  await act('save');await p.reload();await act('resume');
  assert.equal(await p.locator('.terrain>div').count(),151);
  await act('roll');assert.equal(await p.locator('.terrain .aim53').count(),1);
  await p.reload();await act('forget');
  await p.locator('[name=variant53][value=race]').check();
  await p.check('#limited');
  await p.selectOption('#method','draw');await p.selectOption('#duration','0');
  await act('start');await fits();
  assert.equal(await p.locator('.track53>div').count(),25);
  assert.equal(await p.locator(".track53>div").evaluateAll(cells=>new Set(cells.map(c=>[c.offsetLeft,c.offsetTop].join(","))).size),25);
  for(let round=0;round<10;round++){
   await act('roll');await fits();
   assert.equal(await p.locator(".cube58 i").count(),6);
   assert.equal(await p.locator(".cube58 i:first-child u").count(),Number((await p.locator(".die53").innerText()).match(/· (\d)/)[1]));
   assert.equal(await p.locator(".cube58").evaluate(el=>getComputedStyle(el).animationName),"none");
   assert.equal(await p.locator('.aim53').count(),1);
   await act('show');
   if(!round){
    await act('sketch');await fits();
    assert.equal(await p.locator('#secret53').count(),0);
    const canvas=p.locator('.pad53 canvas');await canvas.scrollIntoViewIfNeeded();
    const box=await canvas.boundingBox();
    const ink=()=>canvas.evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(x=>x));
    for(const action of ['undo','clear']){
     await p.mouse.move(box.x+10,box.y+10);await p.mouse.down();
     await p.mouse.move(box.x+70,box.y+50,{steps:6});await p.mouse.up();
     assert(await ink());await p.locator('[data-'+action+'53]').click();assert(!await ink());
    }
   }
   await act(round===0?'hit':'skip');await act('next');
  }
  assert.match(await p.locator('.stage4 h1').innerText(),/Narancs/);
  await p.goto(base+'#league');await p.locator('#enroll4 input').fill('Anna, Dénes');
  await p.locator('#enroll4 button').click();
  await p.locator('summary').first().click();await p.locator('[name=p0]').fill('2');
  await p.locator('#points4 button').click();await p.reload();
  await p.locator('.scores4').waitFor();await fits();
  await p.goto(base+'#solo/rebus');await p.locator('#rebus-pack').selectOption('retro');
  await p.locator('#rebus-mode').selectOption('letters');
  assert.equal(await p.locator('[data-player-name="0"]').inputValue(),'Anna');
  await turn('start');await turn('go');await turn('hint');await turn('hint');
  assert.equal(await p.locator('.letter-grid button:disabled').count(),1);await fits();
  await p.goto(base+'#solo/atlas');await turn('start');
  for(let i=0;i<10;i++){await turn('go');await p.locator('[data-turn^=pick]').first().click();await turn('next');}
  await p.locator('.local-stage a[href="#league"]').click();
  await p.locator('[data-cup=close]').click();await p.locator('[data-cup=tv]').click();
  await p.setViewportSize({width:1920,height:1080});await p.locator('.tv4').waitFor();await fits();
  assert.equal(await p.locator('.scores4 li').count(),2);assert.deepEqual(errors,[]);
  await p.locator('[data-cup=tv]').click();
  await p.locator('[data-cup=group0]').click();
  assert.equal(await p.locator('#enroll4 input').inputValue(),'Anna, Dénes');
  await p.goto(base+'#party5');
  await p.locator('#theme5').selectOption('crime');
  await p.locator('[data-host=roll]').click();await fits();
  assert.equal(await p.locator('.queue5 li').count(),3);
  await p.reload();await p.locator('[data-host=done]').click();
  assert.equal(await p.locator('.queue5 li').count(),2);
  await p.goto(base+'#solo/casebook');await p.locator('#mission5').selectOption('0');
  await turn('start');await turn('go');await fits();
  assert.match(await p.locator('.case54').innerText(),/Bizonyítéktábla/);
  await p.locator('.answer-grid button').filter({hasText:'gyantapor'}).click();
  await turn('next');await turn('go');
  assert.match(await p.locator('.case54 li').innerText(),/gyantapor/);
  await p.goto(base+'#solo/vault');await p.locator('#mission5').selectOption('14');
  await turn('start');await turn('go');await fits();
  assert.match(await p.locator('.quest5').innerText(),/Lávabarlang/);
  await p.goto(base+'#games');
  await p.locator('#results .card').first().waitFor();
  for(const width of [320,375,390,430,520,768]){
   await p.setViewportSize({width,height:740});
   await fits();
   assert(await p.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect();
    return rect('.nav').bottom<=innerHeight && rect('.nav').top>=rect('#shell').bottom && rect('.nav').top>innerHeight-100 &&
     rect('#query').width>=rect('.filters').width-1 &&
     rect('#results').top-rect('#count + a').bottom>=15 &&
     (innerWidth>520||rect('#results .card').width>=rect('#results').width-1);
   }), 'Játéktár '+width);
   await p.locator('#results .card').last().scrollIntoViewIfNeeded();
   assert(await p.evaluate(()=>{
    const nav=document.querySelector('.nav').getBoundingClientRect();
    const card=[...document.querySelectorAll('#results .card')].at(-1).getBoundingClientRect();
    return nav.bottom<=innerHeight && nav.top>innerHeight-100 && card.bottom<=nav.top &&
     document.querySelector('#shell').scrollTop>0 && document.querySelectorAll('.nav a').length===6;
   }), 'Alsó menü '+width);
  }
  await p.setViewportSize({width:320,height:680});
  await p.goto(base+'#activity');await p.locator('#level').selectOption('own');
  await p.locator('#words5').fill(Array.from({length:10},(_,i)=>'<b>Lap</b>'+i).join('\n'));
  await act('start');await act('show');
  assert.equal(await p.locator('.stage4 h1 b').count(),0);
  assert.match(await p.locator('.stage4 h1').innerText(),/<b>Lap/);
  await p.context().setOffline(false);
  await p.goto(base+'tarsas/activity18/');
  await p.locator('#pack').waitFor();
  assert.equal(await p.locator('#prompt-count').innerText(),'3000');
  for(const width of [1280,800,390,320]){
   await p.setViewportSize({width,height:740});await fits();
  }
  await p.locator('#difficulty').selectOption('easy');
  await p.locator('#age-consent').check();await p.locator('#start-game').click();
  await p.locator('[data-action="reveal"]').waitFor();
  assert.equal(await p.locator('#prompt-word').count(),0);
  await p.locator('[data-action="reveal"]').click();
  assert(await p.locator('#prompt-word').innerText());await fits();assert.deepEqual(errors,[]);
  await require('./visual59.cjs')(browser);
  await require('./six-browser.cjs')(browser,base);
  await require('./seven-browser.cjs')(browser,base);
  console.log('Offline Activity, championship, persisted roster, hints and TV scoreboard OK');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
