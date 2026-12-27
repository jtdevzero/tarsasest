const assert=require('node:assert/strict');
module.exports=async(browser,base)=>{
 const p=await browser.newPage({viewport:{width:375,height:812},reducedMotion:'reduce'});
 p.setDefaultTimeout(5000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const hit=async(k='ok')=>p.locator('[data-six="'+k+'"]').click();
 const submit=()=>p.locator('.six form button').click();
 await p.goto(base+'#table');
 await p.locator('.tiles6 a').first().waitFor();
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:60000});
 await p.context().setOffline(true);
 for(let i=0;i<8;i++){
  console.log('Asztali játék',i);
  await p.goto(base+'#table/'+i);
  const art=p.locator('.six .deck-club');await art.waitFor();
  assert.ok(await art.evaluate(async el=>{
   const url=getComputedStyle(el).backgroundImage.match(/url\(["']?([^"')]+)/)?.[1];
   if(!url)return false;
   const img=new Image();img.src=url;await img.decode();return img.naturalWidth>=800;
  }));
  for(const width of [320,375,412,768,1366]){
   await p.setViewportSize({width,height:812});
   assert.ok(await p.evaluate(()=>document.querySelector('#shell').scrollWidth<=innerWidth+1),'width '+width+' table '+i);
  }
  await p.setViewportSize({width:375,height:812});
  if(i===2){
   await p.locator('[name=names]').fill('Kata & Ági, Bence');
   await p.selectOption('[name=players]','2');await p.selectOption('[name=rounds]','10');
  }
  await submit();
  for(let turn=0;turn<65&&!await p.locator('.win6').count();turn++){
   const form=p.locator('.six form');
   if(await form.count()){
    const inputs=await form.locator('input').all();
    for(const [j,input] of inputs.entries())await input.fill(i===1?'1':'szöveg '+j);
    await submit();
   }else if(await p.locator('canvas:not([data-picture])').count()){
    const c=p.locator('canvas');await c.scrollIntoViewIfNeeded();
    const b=await c.boundingBox();await p.mouse.move(b.x+12,b.y+12);await p.mouse.down();await p.mouse.move(b.x+85,b.y+64,{steps:5});await p.mouse.up();await hit();
   }else if(await p.locator('[data-six="0"]').count())await hit('0');
   else await hit();
  }
  assert.equal(await p.locator('.win6').count(),1);
  if(i===2)assert.match(await p.locator('.six .panel').innerText(),/Kata & Ági · 10 pont.*Bence · 10 pont/);
  if(i===4)assert.equal(await p.locator('[data-picture]').count(),1);
 }
 await p.goto(base+'#escape');
 const {puzzle}=await import('../../shared/runtime/escape6.mjs');
 for(let i=0;i<15;i++){
  await p.locator('[data-room="'+i+'"]').click();
  for(const k of [0,1,2,3,'bag0','bag1','join','use'])await p.locator('[data-key="'+k+'"]').click();
  await p.locator('.six form input').fill(String(puzzle(i).code));await submit();
  assert.match(await p.locator('.six h2').innerText(),/Mesteri/);
  await p.locator('[data-key=rooms]').click();
 }
 assert.deepEqual(errors,[]);await p.close();
};
