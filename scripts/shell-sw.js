/* Build által kitöltött, kizárólag saját statikus játékalap-cache. */
const ASSETS=__ASSETS__;
const VERSION=__VERSION__;
const SCOPE=new URL(self.registration.scope);
const PREFIX='tarsasest.shell.'+encodeURIComponent(SCOPE.pathname)+'.';
const CACHE=PREFIX+VERSION;
const allowed=new Set(ASSETS.map(path=>new URL(path,SCOPE).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try{await cache.addAll(ASSETS.map(path=>new Request(new URL(path,SCOPE),{cache:'reload'})));}
  catch(error){await caches.delete(CACHE);throw error;}
  // Az aktív partit nem szakítjuk félbe automatikus skipWaitinggel.
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==SCOPE.origin)return;
  if(request.mode==='navigate'){
    if(url.pathname!==SCOPE.pathname&&url.pathname!==new URL('index.html',SCOPE).pathname)return;
    event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(new URL('index.html',SCOPE)))||fetch(request)));
    return;
  }
  if(!allowed.has(url.href))return;
  event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(request))||fetch(request)));
});
