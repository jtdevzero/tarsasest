const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.CLUB_TEST_URL||'http://127.0.0.1:3101/club/';
(async()=>{
 const browser=await chromium.launch();
 const errors=[];
 const page=async width=>{
   const p=await browser.newPage({viewport:{width,height:width>900?900:740},serviceWorkers:'block',reducedMotion:'reduce'});
   p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(9000);
   return p;
 };
 const fits=async p=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url());
 try{
  const tv=await page(320);
  await tv.goto(base+'#home');
  await tv.locator('a[href="#planner"]').first().click();
  await tv.locator('[data-star]').first().click();
  await tv.reload();
  await tv.locator('[data-star][aria-pressed=true]').first().waitFor();
  await fits(tv);
  await tv.locator('[name=device]').selectOption('one');
  await tv.locator('[data-game]').first().waitFor();
  await tv.locator('[name=device]').selectOption('tv');
  await tv.locator('a[href^="#hub/"]').first().click();
  await tv.locator('#room-form [type=submit]').click();
  const code=(await tv.locator('.room-code').innerText()).trim();
  await fits(tv);
  await tv.setViewportSize({width:1920,height:1080});
  const guests=[];
  for(const name of ['Anna','Béla','Cili']){
    const p=await page(guests.length?390:320);guests.push(p);
    await p.goto(base+'?room='+code+'#play-online');
    await p.locator('[name=name]').fill(name);
    await p.locator('#room-form [type=submit]').click();
    await p.locator('.room-code').waitFor();
  }
  await tv.waitForFunction(()=>document.querySelectorAll('.room-roster li').length===3);
  const control=(p,op,id)=>p.locator('[data-op="'+op+'"][data-value="'+id+'"]');
  await control(tv,'teams',2).click();
  await tv.locator('.hub-box h3',{hasText:'Csapatverseny'}).waitFor();
  await control(guests[0],'vote','race').click();
  await tv.getByText('Villámkör · 1 szavazat',{exact:true}).waitFor();
  if(await control(tv,'switch','quiz').isEnabled())await control(tv,'switch','quiz').click();
  await tv.locator('[data-op=switch][data-value=quiz]:disabled').waitFor();
  await tv.locator('[data-action=start]').click();
  await guests[0].locator('.game-answer').first().waitFor();
  await fits(guests[0]);
  for(let i=0;i<10;i++){
   await tv.locator('[data-action=reveal]').click();
   await tv.locator('[data-action=next]').click();
  }
  await tv.locator('.room-result').waitFor();
  await control(tv,'switch','race').click();
  await guests[1].locator('.room-code').waitFor();
  await guests[1].reload();
  assert.equal((await guests[1].locator('.room-code').innerText()).trim(),code);
  await guests[1].locator('[data-op=vote][data-value=race]').waitFor();
  await fits(guests[1]);
  await tv.locator('[data-action=start]').click();
  await guests[2].locator('[data-action=party-pick]').first().waitFor();
  for(let i=0;i<10;i++){
    await tv.locator('[data-action=reveal]').click();
    await tv.locator('[data-action=next]').click();
  }
  await tv.locator('[data-op=end]').click();
  for(const p of [tv,...guests]){
   await p.locator('.hub-box .night').waitFor();
   await fits(p);
  }
  assert.deepEqual(errors,[]);
  console.log('Party Hub: TV + 3 telefon, szavazás, csapatok, 10+10 kör, újratöltés és díjátadó OK');
 }catch(e){console.error(errors);for(const c of browser.contexts())for(const p of c.pages())console.log(p.url().split('#').pop(),(await p.locator('body').innerText()).slice(0,320));throw e;}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
