const CACHE='az-beta-cache-6-5-0-beta3';
const BUILD='6.5.0-beta.3';
const INDEX=new URL('./index.html',self.registration.scope).href;
const CSS_ASSETS=['./css/themes.css?v=650b2','./css/style.css?v=650b2','./css/components.css?v=650b2','./css/animations.css?v=650b2'];
const JS_ASSETS=['./js/storage.js?v=650b3', './js/calculations.js?v=650b3', './js/components.js?v=650b3', './js/navigation.js?v=650b3', './js/dashboard.js?v=650b3', './js/timeclock.js?v=650b3', './js/capture.js?v=650b3', './js/calendar.js?v=650b3', './js/timeaccount.js?v=650b3', './js/vacation.js?v=650b3', './js/travel.js?v=650b3', './js/settings.js?v=650b3', './js/themes.js?v=650b3', './js/backup.js?v=650b3', './js/shortcuts.js?v=650b3', './js/haptics.js?v=650b3', './js/pwa.js?v=650b3', './js/app.js?v=650b3'];
const STATIC_URLS=new Set([...CSS_ASSETS,...JS_ASSETS].map(url=>new URL(url,self.registration.scope).href));
const ASSETS=['./manifest.webmanifest','./icon-192.png?v=650b1','./icon-512.png?v=650b1',...CSS_ASSETS,...JS_ASSETS];
async function isBuild(response){return response.ok&&(await response.clone().text()).includes('name="app-build" content="'+BUILD+'"');}
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const index=await fetch(INDEX,{cache:'reload'});
  if(!await isBuild(index))throw new Error('App build not available yet');
  await cache.put(INDEX,index);
  await cache.addAll(ASSETS.map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(k=>k.startsWith('az-beta-cache-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    if(request.mode==='navigate'){
      try{const response=await fetch(request,{cache:'no-store'});if(!response.ok)throw new Error('HTTP '+response.status);if(await isBuild(response)){await cache.put(INDEX,response.clone()).catch(()=>{});return response;}return await cache.match(INDEX)||response;}
      catch(error){return await cache.match(INDEX)||Response.error();}
    }
    if(STATIC_URLS.has(request.url)){const saved=await cache.match(request);if(saved)return saved;}
    try{return await fetch(request);}catch(error){return await cache.match(request)||Response.error();}
  })());
});
