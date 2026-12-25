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
  await p.goto(base+'#activity');await p.locator('#level').waitFor();
  assert.equal(await p.locator('#level').inputValue(),'easy');await fits();
  await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:60000});
  await p.context().setOffline(true);await p.reload();
  await p.locator('#duration').selectOption('0');await act('start');
  for(let i=0;i<10;i++){
   await act('show');assert(await p.locator('.stage4 h1').innerText());await fits();
   await act(i%2?'skip':'hit');await act('next');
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
  for(let i=0;i<10;i++){await turn('go');await turn('pick0');await turn('next');}
  await p.locator('.local-stage a[href="#league"]').click();
  await p.locator('[data-cup=close]').click();await p.locator('[data-cup=tv]').click();
  await p.setViewportSize({width:1920,height:1080});await p.locator('.tv4').waitFor();await fits();
  assert.equal(await p.locator('.scores4 li').count(),2);assert.deepEqual(errors,[]);
  console.log('Offline Activity, championship, persisted roster, hints and TV scoreboard OK');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
