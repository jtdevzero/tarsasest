const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.FRAMEWORK_BASE||'http://127.0.0.1:3000/';
const paths=['#home','#pair','#pair-games','paros/','tarsas/','tarsas/party18/','tarsas/quickfive/','tarsas/arcade/','tarsas/atkozott/','tarsas/activity18/','tarsas/homlok/','tarsas/harry-potter/','tarsas/kozos-kviz/','tarsas/kozos-kviz/helyi.html','tarsas/kozos-kviz/kerdesek.html'];
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce',viewport:{width:360,height:800}});
  const failures=[];
  p.on('pageerror',e=>failures.push(e.message));
  for(const [index,path] of paths.entries()){
   await p.goto(new URL(path,base).href);
   await p.waitForSelector('main');
   await p.evaluate(()=>document.fonts.ready);
   const report=await p.evaluate(()=>{
    const root=document.documentElement;
    const native=!root.dataset.nexus;
    const theme=root.dataset.theme;
    const samples=[];
    for(const palette of ['','sea','ember'])for(const mode of ['dark','light']){
     root.dataset.palette=palette;root.dataset.theme=mode;
     const css=getComputedStyle(native?document.querySelector('#shell'):root);
     const value=name=>css.getPropertyValue(name).trim();
     const bg=value('--nx-bg');
     const actual=value(native?'--canvas':root.dataset.nexus==='club'?'--club-bg':'--bg');
     if(!bg||actual!==bg||document.documentElement.scrollWidth>innerWidth+1)samples.push({palette,mode,bg,actual,width:document.documentElement.scrollWidth});
    }
    root.dataset.palette='';root.dataset.theme=theme;
    return {theme,samples};
   });
   if(report.samples.length||report.theme!=='dark')failures.push({path,report});
   if(process.env.THEME_SHOTS){
    fs.mkdirSync(process.env.THEME_SHOTS,{recursive:true});
    await p.screenshot({path:process.env.THEME_SHOTS+'/'+index+'.png'});
   }
  }
  assert.deepEqual(failures,[]);
  console.log(paths.length+' oldal, 3 paletta, 2 téma OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
