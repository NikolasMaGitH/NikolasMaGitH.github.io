'use strict';
const CACHE='focusweek-pwa-2.2.1';
const PREFIX='focusweek-pwa-';
const ASSETS=['./','./index.html','./styles.css','./app.js','./manifest.webmanifest','./icons/apple-touch-icon.png','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    if(req.mode==='navigate'){
      // Keep one coherent cached app shell for offline use. The worker version updates it.
      return (await cache.match('./index.html'))||fetch(req);
    }
    const hit=await cache.match(req,{ignoreSearch:true});
    return hit||fetch(req);
  })());
});
