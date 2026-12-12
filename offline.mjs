// A csomag csak a sikeres, teljes telepítés után jelenik meg offline-készként.
const status=document.querySelector('#offline-status');
async function register(){
  if(!('serviceWorker' in navigator)||!isSecureContext){status.textContent='Az offline letöltéshez biztonságos kapcsolat kell.';return;}
  try{
    const registration=await navigator.serviceWorker.register(new URL('./sw.js',import.meta.url),{scope:new URL('./',import.meta.url).pathname,updateViaCache:'none'});
    const pending=()=>{status.textContent='Új változat készen áll. A nyitott partik bezárása után töltődik be.';};
    if(registration.waiting)pending();
    registration.addEventListener('updatefound',()=>{const worker=registration.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&registration.active)pending();});});
    await navigator.serviceWorker.ready;
    if(!registration.waiting)status.textContent='A tíz Ultimate játék, a helyi kvíz és a két páros alapjáték offline is készen áll.';
  }catch{status.textContent='Az offline csomag most nem töltődött le. Hálózattal játszhattok tovább.';}
}
if(document.readyState==='complete')register();else window.addEventListener('load',register,{once:true});
