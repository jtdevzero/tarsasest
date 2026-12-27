const assert=require('node:assert/strict');
module.exports=async(browser,base)=>{
 const p=await browser.newPage({viewport:{width:375,height:812},reducedMotion:'reduce'}),errors=[];
 p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));
 const hit=k=>p.locator('[data-seven="'+k+'"]').click();
 const visit=async r=>{await p.goto(base+'#'+r);await p.locator('.hub7 h1').waitFor()};
 const finish=async()=>{await p.locator('.award7').waitFor();assert.ok(await p.evaluate(()=>document.querySelector('#shell').scrollWidth<=innerWidth+1))};
 const layout=async()=>{
 for(const width of [320,375,412,768,1366]){
 await p.setViewportSize({width,height:812});
 const bad=await p.evaluate(()=>[...document.querySelectorAll('#shell,.stage7,.stage7 button')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.dataset.seven||el.className));
 assert.deepEqual(bad,[],width+'px · '+bad.join(', '));
 }
 await p.setViewportSize({width:375,height:812});
 };
 await visit('seven');
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:60000});
 await p.context().setOffline(true);
 await visit('space');await hit('gate0');await hit('forward');await hit('forward');await hit('lamp');
 await p.reload();await p.locator('[data-seven=search]').waitFor();
 for(const k of ['search','right','search','right','right','search','tool1','tool0','turn','turn','left'])await hit(k);
 await layout();
 for(const css of ['.world7','.gem7','.wall7:nth-child(2)'])assert.notEqual(await p.locator(css).evaluate(el=>getComputedStyle(el).transform),'none');
 for(const k of [...Array(4).fill('dial1'),'open','num9','unlock'])await hit(k);
 await finish();
 await visit('cases');await hit('story0');
 for(let i=0;i<4;i++)for(const prefix of ['find','ask','check','time'])await hit(prefix+i);
 await layout();
 for(const k of ['clue0','coat1','link','review','reason2','blame1'])await hit(k);await finish();
 const scripts=[
 ['m1','m7',...Array(10).fill('rest')],
 [...Array(4).fill(['view','hide']).flat(),...Array(4).fill(['view','v1']).flat()],
 ['b0','b1',...Array(10).fill('rest')],
 Array(6).fill('m0'),
 ['m0','m2','m4','m0','m1','m2'],
 [...Array(12)].flatMap((_,i)=>['view',i<4?'v0':'v1']),
 ['m1','m23','m2','m22','m3','m21','m4','m20','m9','m15','m14','m10','m13','m11','m12'],
 ['m2','m0','m1']
 ];
 for(const [id,script] of scripts.entries()){
  await visit('seven/'+id);await layout();
  for(const k of script){if(await p.locator('.award7').count())break;await hit(k)}
  await finish();
 }
 await visit('profile');assert.match(await p.locator('.journal8 summary').innerText(),/10 \/ 78/);await p.locator('.profile7').first().waitFor();
 assert.match(await p.locator('.profile7').first().innerText(),/10 játék/);
 await visit('cases');await hit('dive');await layout();
 for(let i=0;i<4;i++){await hit('inspect'+i);await hit('hear'+i)}
 await p.reload();await p.locator('[data-seven=press0]').waitFor();
 for(const [i,n] of [0,3,2,0].entries()){await hit('evidence'+n);await hit('press'+i)}
 for(const k of ['trial','answer01','answer12','answer20','accuse1','seal'])await hit(k);
 await finish();assert.match(await p.locator('.award7').innerText(),/200 XP/);
 await visit('space');await hit('tower');await layout();
 for(const k of ['take0','take1','take2','fit0','fit1','fit0','fit2','pulse1','pulse0','pulse0','pulse1','flash','aim2','send'])await hit(k);
 await finish();assert.match(await p.locator('.award7').innerText(),/200 XP/);
 await visit('seven/2');await hit('market');await hit('b0');await layout();
 const report=await p.locator('.stage7 blockquote').innerText();await p.reload();
 assert.equal(await p.locator('.stage7 blockquote').innerText(),report);
 for(let i=0;i<11;i++)await hit('rest');await finish();
 for(const [route,actions] of [
 ['cases',['pressroom','choice0','choice0','choice0']],
 ['cases',['icecase','choice1','choice1','choice0']],
 ['space',['railway','lever0','lever2','testline']],
 ['space',['stars','rotate0','rotate0','rotate0','rotate1','rotate1','rotate1','testline']]
 ]){
 if(p.url().endsWith('#'+route))await hit('reset');else await visit(route);
 await hit(actions[0]);await layout();
 for(const k of actions.slice(1))await hit(k);
 await finish();assert.match(await p.locator('.award7').innerText(),/120 XP/);
 }
 await p.goto(base+'#activity');await p.selectOption('#teams7','6');await p.selectOption('#level','kids');await p.check('#steal7');
 const act=k=>p.locator('[data-act="'+k+'"]').click();
 await act('start');await act('show');await act('skip');await act('take5');await act('next');
 assert.equal(await p.locator('.act-score span').count(),6);
 assert.match(await p.locator('.act-score span').last().innerText(),/1/);
 assert.deepEqual(errors,[]);await p.close();
};
