const{chromium}=require('playwright');const axe=require('axe-core');const assert=require('node:assert/strict');const fs=require('node:fs');
const BASE=process.env.FRAMEWORK_BASE||'http://127.0.0.1:3000/';
(async()=>{const browser=await chromium.launch();try{const context=await browser.newContext({serviceWorkers:'block',reducedMotion:'reduce'});const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});await p.route('**/__axe.js',r=>r.fulfill({contentType:'application/javascript',body:axe.source}));let layouts=0,a11y=0;
for(const [width,height]of[[320,568],[375,667],[390,844],[430,932],[768,1024],[1024,768],[1440,900],[844,390]])for(const theme of ['light','dark'])for(const route of ['home','games','pair','pair-games','arena','players','settings']){
 await p.setViewportSize({width,height});await p.goto(BASE+'#'+route);await p.locator('#content h1').waitFor();await p.evaluate(t=>document.documentElement.dataset.theme=t,theme);await p.evaluate(()=>document.fonts.ready);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${route}/${width}`);
 assert.equal(await p.locator('.nav a:visible').count(),6);assert.ok(await p.locator('.card>img,.card>.nx-cover').evaluateAll(xs=>xs.every(n=>{const r=n.getBoundingClientRect();return Math.abs(r.width/r.height-1.6)<.02;})),`${route}/${width}: hibás képarány`);layouts++;
 if(width===390||width===1440){await p.addScriptTag({url:new URL('__axe.js',BASE).href});const result=await p.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}));assert.deepEqual(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[],`${route}/${theme}/${width}`);a11y++;}
}
await p.setViewportSize({width:390,height:844});await p.goto(BASE+'?keyboard=1#home');await p.locator('#content h1').waitFor();await p.keyboard.press('Tab');assert.equal(await p.locator('.skip').evaluate(n=>n===document.activeElement),true);await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.id),'content');assert.equal(new URL(p.url()).hash,'#home');await p.goto(BASE+'#games');await p.locator('.card').first().waitFor();assert.equal(await p.locator('.card').count(),30);await p.locator('#query').fill('verfarkas');assert.equal(await p.locator('.card').count(),1);await p.locator('#query').fill('semmiilyennincs');assert.equal(await p.locator('.card').count(),0);await p.locator('#reset-filters').click();assert.equal(await p.locator('.card').count(),30);
await p.locator('[data-filter=players]').selectOption('2');await p.getByText('További szűrők',{exact:true}).click();await p.locator('[data-filter=audience]').selectOption('adult');assert.ok(await p.locator('.card').count()>0);await p.goto(BASE+'#pair-games');assert.ok(await p.locator('.card').count()>0);assert.equal(await p.locator('.card').count(),14);
await p.goto(BASE+'#home');
await p.locator('[data-menu]').click();
assert.equal(await p.locator('#nx-title').evaluate(n=>n===document.activeElement),true);
await p.locator('.nx-party').click();
await p.locator('.nx-feature a[href="#solo/casebook"]').click();
await p.locator('[data-turn]').first().waitFor();
await p.goto(BASE+'#games');
assert.equal(await p.locator('[data-filter=audience]').inputValue(),'adult');
assert.equal(await p.locator("details.catalog-extra").evaluate(el=>el.open),true);
await p.locator('[data-filter=audience]').selectOption('');
await p.locator('[data-filter=players]').selectOption('');
await p.locator('[data-filter=mode]').selectOption('online');
assert.equal(await p.locator('#results .card').count(),19);
assert.equal(await p.locator("#results .card>.nx-cover").count(),19);
assert.equal(await p.locator('#results a[href^="#play-online/"]').count(),8);
await p.goto(BASE+'#pair-games');
assert.equal(await p.locator('[data-filter=mode]').inputValue(),'');
assert.equal(await p.locator('.card').count(),14);
await p.locator('#query').fill('semmiilyennincs');await p.locator('#reset-filters').click();assert.equal(await p.locator('.card').count(),14);
await p.goto(BASE+'#players');await p.locator('#names').fill('Miri, Oli');await p.locator('#save-names').click();await p.reload();assert.equal(await p.locator('#names').inputValue(),'Miri, Oli');await p.goto(BASE+'#home');assert.match(await p.locator('.home-crew').innerText(),/Miri.*Oli/);await p.locator('[data-quick=two]').click();await p.locator('#results .card').first().waitFor();assert.equal(await p.locator('[data-filter=players]').inputValue(),'2');await p.locator('#reset-filters').count().then(async n=>{if(n)await p.locator('#reset-filters').click();});await p.goto(BASE+'#players');await p.locator('#theme').click();const theme=await p.locator('html').getAttribute('data-theme');await p.reload();assert.equal(await p.locator('html').getAttribute('data-theme'),theme);
await p.goto(BASE+'#settings');await p.evaluate(()=>{localStorage.setItem('tarsas.v1',JSON.stringify({players:['Miri','Oli']}));localStorage.setItem('tarsas.run.v1',JSON.stringify({secret:'SECRET'}));});await p.locator('#scan').click();await p.locator('#commit-import').click();await p.waitForFunction(()=>document.querySelector('#preview')?.textContent.includes('visszaellenőrizve'));await p.locator('#commit-import').click();await p.waitForFunction(()=>document.querySelector('#preview')?.textContent.includes('már megőriztük'));assert.equal(await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('tarsasest.import.')).length),1);assert.equal(await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>k.startsWith('tarsasest.import.'))).includes('SECRET')),false);
// Hideg import közben útvonalváltás: a késői eredmény nem írja felül az új nézetet.
const cold=await browser.newContext({serviceWorkers:'block'}),cp=await cold.newPage();cp.on('pageerror',e=>errors.push(e.message));
await cp.route('**/shared/core/migration.mjs',async r=>{await new Promise(resolve=>setTimeout(resolve,500));await r.continue();});
await cp.goto(BASE+'#settings');await cp.locator('#scan').click();await cp.locator('.nav a[href="#games"]').click();await cp.locator('#query').waitFor();await cp.waitForTimeout(700);assert.equal(await cp.locator('#query').count(),1);
await cp.goto(BASE+'#settings');await cp.locator('#import-file').setInputFiles({name:'hibas.json',mimeType:'application/json',buffer:Buffer.from('{')});await cp.waitForFunction(()=>document.querySelector('#preview')?.textContent.includes('érvényes JSON'));assert.equal(await cp.locator('#commit-import').isDisabled(),true);
await cp.evaluate(()=>{localStorage.setItem('tarsas.v1',JSON.stringify({players:['Minta']}));const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.startsWith('tarsasest.import.'))throw new DOMException('quota','QuotaExceededError');return set.call(this,k,v);};});await cp.locator('#scan').click();await cp.locator('#commit-import').click();await cp.waitForFunction(()=>document.querySelector('#preview')?.textContent.includes('Nincs elég szabad tárhely'));assert.equal(await cp.evaluate(()=>JSON.parse(localStorage.getItem('tarsas.v1')).players[0]),'Minta');await cold.close();
await p.goto(BASE+'#home');await p.locator('a[href="#random"]').click();await p.waitForURL(u=>u.pathname.includes('/tarsas/'));await p.goBack();await p.locator('a[href="#random"]').click();await p.waitForURL(u=>u.pathname.includes('/tarsas/'));
await p.goto(BASE+'tarsas/harry-potter/');await p.locator('a.back').click();await p.waitForURL(new URL('tarsas/',BASE).href);
assert.deepEqual(errors,[]);fs.mkdirSync('test-artifacts/framework',{recursive:true});await p.goto(BASE+'#home');await p.screenshot({path:'test-artifacts/framework/home-390.png',fullPage:true});console.log(JSON.stringify({layouts,a11y,flows:'keresés, kombinált szűrő, üres találat, névsor, téma, idempotens import és titok-kizárás sikeres',errors},null,2));await context.close();}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
