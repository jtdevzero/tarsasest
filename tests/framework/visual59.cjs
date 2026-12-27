const fs=require('node:fs'),assert=require('node:assert/strict');
const routes=['#seven','#space','#cases','#profile',...Array.from({length:8},(_,i)=>'#seven/'+i),'#table','#escape',...Array.from({length:8},(_,i)=>'#table/'+i),'#home','#games','#activity','#league','#party5','#ultimate','#arena','#adult','#settings',...('rebus melody atlas era casebook vault echo tale derby recall'.split(' ').map(x=>'#solo/'+x)),...require('../../shared/data/games.json').map(x=>x.href)];
module.exports=async browser=>{
 const root='test-artifacts/design';fs.mkdirSync(root,{recursive:true});
 const issues=[],preview=await browser.newPage({viewport:{width:720,height:Math.ceil(routes.length/6)*230}});
 const sheets=[];
 for(const [width,height] of [[375,812],[412,915],[768,1024],[1366,768],[1920,1080]]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'});
  const images=[];
  for(const [index,path] of routes.entries()){
   await p.goto('http://127.0.0.1:3000/'+path);
   if(path.startsWith('#'))await p.locator('#content h1').first().waitFor({timeout:6000});
   await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
   const problem=await p.evaluate(()=>{
    const d=document.documentElement,s=document.querySelector('#shell');
    if(d.scrollWidth>innerWidth+1||s&&s.scrollWidth>s.clientWidth+1)return 'overflow';
    if(!document.body.innerText.trim())return 'empty';
    const nav=document.querySelector('#shell>.nav');
    if(nav&&getComputedStyle(nav).position==='fixed'&&nav.getBoundingClientRect().top<s.getBoundingClientRect().bottom-1)return 'dock';
   });
   if(problem)issues.push([width,path,problem]);
   const img=await p.screenshot({path:root+'/'+width+'-'+index+'.jpg',type:'jpeg',quality:68,animations:'disabled'});
   if(width===375)images.push('<img src="data:image/jpeg;base64,'+img.toString('base64')+'">');
  }
  await p.close();
  if(images.length){
   await preview.setContent('<style>body{margin:0;background:#333}img{width:120px;height:228px;object-fit:contain;vertical-align:top}</style>'+images.join(''));
   const sheet=await preview.screenshot({type:'jpeg',quality:68});
   fs.writeFileSync(root+'/summary.jpg',sheet);
   for(const chunk of sheet.toString('base64').match(/.{1,6000}/g))console.log('VIS59 '+chunk);
  }
 }
 await preview.close();fs.writeFileSync(root+'/routes.json',JSON.stringify({routes,issues}));
 console.log('AUDIT59',JSON.stringify(issues));assert.deepEqual(issues,[]);
};
