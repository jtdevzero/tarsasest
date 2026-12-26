const status=document.querySelector('#offline-status');
const readyText='Offline használható a Játékmester, az Activity egy telefonon, a kupa, a tíz Ultimate játék, a helyi kvíz és két páros alapjáték.';
async function register(){
 if(!('serviceWorker' in navigator)||!isSecureContext){status.textContent='Az offline letöltéshez biztonságos kapcsolat kell.';return;}
 try{
  const registration=await navigator.serviceWorker.register(new URL('./sw.js',import.meta.url),{scope:new URL('./',import.meta.url).pathname,updateViaCache:'none'});
  function show(){
   status.textContent=registration.waiting?'Új változat készen áll. A nyitott partik bezárása után töltődik be.':
    registration.active?.state==='activated'?readyText:'Az offline játékok letöltése folyamatban…';
  }
  function watch(){
   show();const w=registration.installing;
   if(w)w.addEventListener('statechange',()=>{
    if(w.state==='redundant'&&!registration.active)failure();else show();
   });
  }
  registration.addEventListener('updatefound',watch);watch();
  navigator.serviceWorker.addEventListener('controllerchange',show);
  navigator.serviceWorker.ready.then(show);
  window.addEventListener('online',()=>registration.update().catch(()=>{}));
 }catch{failure()}
}
function failure(){status.textContent='Az offline csomag most nem töltődött le. Hálózattal játszhattok tovább.'}
if(document.readyState==='complete')register();else window.addEventListener('load',register,{once:true});
