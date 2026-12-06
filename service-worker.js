const CACHE='game-ohota-v8-20261206';
const REQUIRED=['./index.html','./','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./favicon-32.png','./favicon-16.png','./favicon.ico','./assets/icon-192.png','./assets/icon-512.png','./assets/apple-touch-icon.png','./assets/favicon-32.png','./assets/favicon-16.png'];
self.addEventListener('install', event => event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 // Always cache the real document first. Optional assets cannot block installation.
 const documentResponse=await fetch(new Request('./index.html',{cache:'reload'}));
 if(!documentResponse.ok) throw new Error('No document for offline cache');
 await cache.put('./index.html',documentResponse);
 for(const url of REQUIRED.filter(p=>p!=='./index.html')){
  try{await cache.add(url)}catch(err){console.warn('Optional cache failed',url)}
 }
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('game-ohota-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const u=new URL(event.request.url);
 if(u.origin!==self.location.origin)return;
 if(event.request.mode==='navigate'){
  event.respondWith((async()=>{
   // Network-first navigation prevents stale versions when online.
   try{
    const response=await fetch(event.request,{cache:'no-store'});
    if(response&&response.ok){
     const cache=await caches.open(CACHE);
     await cache.put('./index.html',response.clone());
     return response;
    }
   }catch(e){}
   return (await caches.match('./index.html')) || (await caches.match('./')) || Response.error();
  })());
 }else{
  event.respondWith((async()=>{
   const cached=await caches.match(event.request);
   return cached||fetch(event.request);
  })());
 }
});
