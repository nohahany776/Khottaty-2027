const CACHE='khottaty-2027-v112';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./rose-top.png','./rose-bottom.png'];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await Promise.all(FILES.map(async file=>{try{await cache.add(file)}catch(error){console.warn('Cache skipped:',file,error)}}));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  event.respondWith((async()=>{
    try{
      const response=await fetch(event.request);
      if(response&&response.ok&&new URL(event.request.url).origin===self.location.origin){
        const cache=await caches.open(CACHE);cache.put(event.request,response.clone()).catch(()=>{});
      }
      return response;
    }catch(error){const cached=await caches.match(event.request);return cached||caches.match('./index.html')}
  })());
});
