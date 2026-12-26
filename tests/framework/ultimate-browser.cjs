const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.FRAMEWORK_BASE||'http://127.0.0.1:3000/';
(async()=>{
 const browser=await chromium.launch();
 try{
 const errors=[];
 const page=await browser.newPage({viewport:{width:320,height:640},reducedMotion:'reduce'});
 page.setDefaultTimeout(12000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'#settings');
 await page.locator('[data-style=palette]').selectOption('sea');
 await page.locator('[data-style=motion]').selectOption('still');
 await page.locator("[data-style=quality]").selectOption("eco");
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:60000});
 await page.context().setOffline(true);
 await page.goto(base+'#ultimate');
 await page.reload();
 await page.locator('.ticket').first().waitFor();
 assert.equal(await page.locator("html").getAttribute("data-quality"),"eco");
 assert.equal(await page.locator('.ticket').count(),10);
 assert.equal(await page.locator('html').getAttribute('data-palette'),'sea');
 const links=await page.locator('.ticket a[href^="#solo/"]').evaluateAll(list=>list.map(x=>x.hash));
 const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),page.url());
 const tap=cmd=>page.locator('[data-turn="'+cmd+'"]').click();
 for(const hash of links){
   await page.goto(base+hash);
   await page.locator('[data-turn=start]').waitFor();await fits();
   if(hash.endsWith('melody')){await page.locator('#participants').selectOption('2');await page.locator('[data-player-name="0"]').fill('Anna <b>');await page.locator('[data-player-name="1"]').fill('Bence');}
   await tap('start');if(hash.endsWith('melody'))await page.getByText('Anna <b>',{exact:true}).waitFor();
   let turns=0;
   while(!await page.locator('[data-turn=again]').count()&&turns++<18){
     if(await page.locator('[data-turn=go]').count())await tap('go');
     else await tap('retry');
     if(hash.endsWith('echo')){await tap('hide');await tap('hit');}
     else{
       if(hash.endsWith('melody'))await tap('listen');
       await page.locator('[data-turn^=pick]').first().waitFor();await fits();
       await page.locator('[data-turn^=pick]').first().click();if(hash.endsWith('melody'))assert.ok((await page.locator('.badge').allTextContents()).some(text=>text.includes('Anna <b>')));assert.equal(await page.locator('.badge b').count(),0);
     }
     if(await page.locator('[data-turn=next]').count())await tap('next');
   }
   await page.locator('.award').waitFor();
   await fits();console.log(hash,turns,'OK');
 }
 await page.goto(base+'#solo/rebus');
 await page.locator('#rebus-mode').selectOption('letters');
 await page.locator('#session-length').selectOption('10');
 await tap('start');
 await tap('go');
 await page.locator('.letter-grid').waitFor();
 assert.equal(await page.locator('.letter-grid button').count(),26);
 assert.match(await page.locator('.hangman-word').innerText(),/_/);
 let guesses=0;
 while(!await page.locator('[data-turn=next]').count()&&guesses++<26){
   await page.locator('.letter-grid button:not(:disabled)').first().click();
 }
 assert.ok(await page.locator('[data-turn=next]').count(),'letter guessing should resolve the first clue');
 assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
