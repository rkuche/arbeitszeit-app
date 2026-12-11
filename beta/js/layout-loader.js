'use strict';
// All fragments are fetched before app.js binds any handlers. No server-side rendering or framework.
(() => {
 const VERSION='650b7';
 const files=[
  "pages/dashboard/overview.html",
  "pages/dashboard/week.html",
  "pages/dashboard/finish.html",
  "pages/dashboard.html",
  "pages/calendar/month.html",
  "pages/calendar/plan.html",
  "pages/calendar/year.html",
  "pages/calendar/entries.html",
  "pages/calendar.html",
  "pages/capture/entry.html",
  "pages/capture.html",
  "pages/settings/general.html",
  "pages/settings/targets.html",
  "pages/settings/standard-fields.html",
  "pages/settings/vacation-fields.html",
  "pages/settings/standard.html",
  "pages/settings/shared-save.html",
  "pages/settings.html",
  "pages/settings/export.html",
  "pages/settings/export-action.html",
  "pages/settings/backup.html",
  "pages/settings/backup-hint.html",
  "pages/export.html",
  "pages/timeaccount/balance.html",
  "pages/timeaccount/transfer.html",
  "pages/timeaccount/manual.html",
  "pages/timeaccount/development.html",
  "pages/timeaccount/history.html",
  "pages/timeaccount.html",
  "pages/more.html",
  "components/header.html",
  "components/navigation.html",
  "components/app-shell.html",
  "pages/capture/quick.html",
  "pages/settings/about.html",
  "components/drawer.html",
  "pages/dashboard/punch-widget.html",
  "pages/capture/stamp.html",
  "pages/settings/appearance-preview.html",
  "pages/calendar/vacation.html",
  "pages/calendar/sickness.html",
  "pages/calendar/holidays.html",
  "pages/calendar/notes.html",
  "pages/settings/gestures.html",
  "pages/settings/haptics.html",
  "components/view.html",
  "components/card.html",
  "components/settings-card.html",
  "components/field-input.html",
  "components/field-select.html",
  "components/action.html",
  "components/value-row.html",
  "components/icon-label.html",
  "components/list-link.html",
  "components/switch.html",
  "components/choice.html",
  "pages/dialogs/sheet.html",
  "pages/dialogs/confirmation.html",
  "pages/dialogs/cancel-action.html"
];
 const scripts=[
  "js/storage.js",
  "js/calculations.js",
  "js/components.js",
  "js/navigation.js",
  "js/dashboard.js",
  "js/timeclock.js",
  "js/capture.js",
  "js/calendar.js",
  "js/timeaccount.js",
  "js/vacation.js",
  "js/pdf.js",
  "js/travel.js",
  "js/settings.js",
  "js/themes.js",
  "js/backup.js",
  "js/shortcuts.js",
  "js/haptics.js",
  "js/pwa.js",
  "js/app.js"
];
 const raw=new Map(), expanded=new Map(), parsed=new Map();
 const url=path=>'./'+path+'?v='+VERSION;
 const status=document.getElementById('azBootStatus');
 function expand(path,stack=[]){
  if(expanded.has(path))return expanded.get(path);
  if(stack.includes(path)||!raw.has(path))throw new Error('Ungültige Vorlage: '+path);
  const value=raw.get(path).replace(/<!-- az:include ([a-zA-Z0-9_./-]+) -->/g,(_,name)=>expand(name,[...stack,path]));
  expanded.set(path,value);return value;
 }
 function template(path){
  if(!parsed.has(path)){const t=document.createElement('template');t.innerHTML=expand(path);parsed.set(path,t);}
  return parsed.get(path);
 }
 function fragment(path){return template(path).content.cloneNode(true);}
 function element(path){const content=fragment(path);if(content.childElementCount!==1)throw new Error('Vorlage braucht genau ein Wurzelelement: '+path);return content.firstElementChild;}
 window.azTemplates=Object.freeze({html:expand,fragment,element});
 async function loadScript(path){
  await new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.async=false;script.src=url(path);
   script.onload=resolve;script.onerror=()=>reject(new Error('Skript nicht verfügbar: '+path));document.body.append(script);
  });
 }
 async function start(){
  try{
   await Promise.all(files.map(async path=>{const response=await fetch(url(path));if(!response.ok)throw new Error('Vorlage nicht verfügbar: '+path);raw.set(path,await response.text());}));
   const shell=fragment('components/app-shell.html');
   if(!shell.querySelector('main > #dashboard')||!shell.querySelector('nav'))throw new Error('App-Grundgerüst unvollständig');
   status.before(shell);
   let bootError=null;
   const onerror=event=>{if(event.error)bootError=event.error;};
   window.addEventListener('error',onerror);
   try{for(const path of scripts){await loadScript(path);if(bootError)throw bootError;}}
   finally{window.removeEventListener('error',onerror);}
   status.remove();document.documentElement.dataset.azBoot='ready';
  }catch(error){
   console.error('Beta konnte nicht gestartet werden:',error);
   // Do not retry initialization in a half-constructed DOM. Let the user reload online.
   document.documentElement.dataset.azBoot='failed';
   for(const node of document.querySelectorAll('main,body>nav'))node.hidden=true;
   status.textContent='Arbeitszeit Beta konnte nicht vollständig geladen werden. Bitte online öffnen und neu laden. Gespeicherte Daten werden dabei nicht gelöscht.';
   status.setAttribute('role','alert');
   const retry=document.createElement('button');retry.type='button';retry.textContent='Neu laden';retry.onclick=()=>location.reload();status.append(document.createElement('br'),retry);
  }
 }
 start();
})();
