const CACHE='khottaty-2027-v132';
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
  const requestUrl=new URL(event.request.url);
  const sameOrigin=requestUrl.origin===self.location.origin;
  const isNavigation=event.request.mode==='navigate';
  event.respondWith((async()=>{
    try{
      const response=await fetch(event.request);
      if(response&&response.ok&&sameOrigin){
        const cache=await caches.open(CACHE);
        cache.put(event.request,response.clone()).catch(()=>{});
      }
      return response;
    }catch(error){
      const cached=await caches.match(event.request);
      if(cached)return cached;
      if(sameOrigin&&isNavigation){
        const appShell=await caches.match('./index.html');
        if(appShell)return appShell;
      }
      return new Response('',{status:503,statusText:'Offline'});
    }
  })());
});