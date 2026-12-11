const CACHE='az-beta-cache-6-5-0-beta7';
const BUILD='6.5.0-beta.7';
const INDEX=new URL('./index.html',self.registration.scope).href;
const CSS_ASSETS=['./css/themes.css?v=650b2','./css/style.css?v=650b2','./css/components.css?v=650b5','./css/animations.css?v=650b2'];
const JS_ASSETS=['./js/storage.js?v=650b7', './js/calculations.js?v=650b7', './js/components.js?v=650b7', './js/navigation.js?v=650b7', './js/dashboard.js?v=650b7', './js/timeclock.js?v=650b7', './js/capture.js?v=650b7', './js/calendar.js?v=650b7', './js/timeaccount.js?v=650b7', './js/vacation.js?v=650b7', './js/pdf.js?v=650b7', './js/travel.js?v=650b7', './js/settings.js?v=650b7', './js/themes.js?v=650b7', './js/backup.js?v=650b7', './js/shortcuts.js?v=650b7', './js/haptics.js?v=650b7', './js/pwa.js?v=650b7', './js/app.js?v=650b7'];
const HTML_ASSETS=[
  "./pages/dashboard/overview.html?v=650b7",
  "./pages/dashboard/week.html?v=650b7",
  "./pages/dashboard/finish.html?v=650b7",
  "./pages/dashboard.html?v=650b7",
  "./pages/calendar/month.html?v=650b7",
  "./pages/calendar/plan.html?v=650b7",
  "./pages/calendar/year.html?v=650b7",
  "./pages/calendar/entries.html?v=650b7",
  "./pages/calendar.html?v=650b7",
  "./pages/capture/entry.html?v=650b7",
  "./pages/capture.html?v=650b7",
  "./pages/settings/general.html?v=650b7",
  "./pages/settings/targets.html?v=650b7",
  "./pages/settings/standard-fields.html?v=650b7",
  "./pages/settings/vacation-fields.html?v=650b7",
  "./pages/settings/standard.html?v=650b7",
  "./pages/settings/shared-save.html?v=650b7",
  "./pages/settings.html?v=650b7",
  "./pages/settings/export.html?v=650b7",
  "./pages/settings/export-action.html?v=650b7",
  "./pages/settings/backup.html?v=650b7",
  "./pages/settings/backup-hint.html?v=650b7",
  "./pages/export.html?v=650b7",
  "./pages/timeaccount/balance.html?v=650b7",
  "./pages/timeaccount/transfer.html?v=650b7",
  "./pages/timeaccount/manual.html?v=650b7",
  "./pages/timeaccount/development.html?v=650b7",
  "./pages/timeaccount/history.html?v=650b7",
  "./pages/timeaccount.html?v=650b7",
  "./pages/more.html?v=650b7",
  "./components/header.html?v=650b7",
  "./components/navigation.html?v=650b7",
  "./components/app-shell.html?v=650b7",
  "./pages/capture/quick.html?v=650b7",
  "./pages/settings/about.html?v=650b7",
  "./components/drawer.html?v=650b7",
  "./pages/dashboard/punch-widget.html?v=650b7",
  "./pages/capture/stamp.html?v=650b7",
  "./pages/settings/appearance-preview.html?v=650b7",
  "./pages/calendar/vacation.html?v=650b7",
  "./pages/calendar/sickness.html?v=650b7",
  "./pages/calendar/holidays.html?v=650b7",
  "./pages/calendar/notes.html?v=650b7",
  "./pages/settings/gestures.html?v=650b7",
  "./pages/settings/haptics.html?v=650b7",
  "./components/view.html?v=650b7",
  "./components/card.html?v=650b7",
  "./components/settings-card.html?v=650b7",
  "./components/field-input.html?v=650b7",
  "./components/field-select.html?v=650b7",
  "./components/action.html?v=650b7",
  "./components/value-row.html?v=650b7",
  "./components/icon-label.html?v=650b7",
  "./components/list-link.html?v=650b7",
  "./components/switch.html?v=650b7",
  "./components/choice.html?v=650b7",
  "./pages/dialogs/sheet.html?v=650b7",
  "./pages/dialogs/confirmation.html?v=650b7",
  "./pages/dialogs/cancel-action.html?v=650b7"
];
const BOOT_ASSETS=['./js/layout-loader.js?v=650b7'];
const STATIC_URLS=new Set([...CSS_ASSETS,...JS_ASSETS,...HTML_ASSETS,...BOOT_ASSETS].map(url=>new URL(url,self.registration.scope).href));
const ASSETS=['./manifest.webmanifest','./icon-192.png?v=650b1','./icon-512.png?v=650b1',...CSS_ASSETS,...JS_ASSETS,...HTML_ASSETS,...BOOT_ASSETS];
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
