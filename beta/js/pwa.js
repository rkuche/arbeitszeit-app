'use strict';
// Domain functions. Loaded before app.js to preserve the original declaration availability.

function initPwaBeta4(){
(function(){
 const panel=make52('div','updatePanel601'), info=make52('p','','Build 6.5.0 Beta 4 · Modulare Seiten und Komponenten'), btn=make52('button','','Nach Updates suchen und neu laden');btn.type='button';panel.append(info,btn);about5.append(panel);
 if(!('serviceWorker' in navigator)||!(location.protocol==='https:'||location.hostname==='localhost')){btn.disabled=true;info.textContent+=' · Update nur in der Online-App verfügbar';return;}
 const sw=navigator.serviceWorker;let reg, hadController=!!sw.controller, busy=false;
 sw.addEventListener('controllerchange',()=>{if(hadController)info.textContent='Update verfügbar. Speichere offene Eingaben und lade die App neu.';hadController=true;});
 const registration=sw.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(r=>{reg=r;return r;}).catch(e=>{info.textContent='Update-Dienst nicht erreichbar: '+e.message;return null;});
 async function check(){const r=reg||await registration;if(r)try{await r.update();}catch(e){console.warn('Update check:',e);}}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine)check();});window.addEventListener('online',check);check();
 btn.onclick=async()=>{if(busy)return;if(!navigator.onLine){info.textContent='Keine Internetverbindung. Bitte später erneut versuchen.';return;}if(!await confirm603('App neu laden?','Gespeicherte Daten und Stempelzeiten bleiben erhalten. Noch nicht gespeicherte manuelle Eingaben vorher sichern.','Neu laden','normal'))return;busy=true;btn.disabled=true;info.textContent='Suche nach Updates …';try{const r=reg||await registration;if(r)await r.update();}catch(e){console.warn(e);}const u=new URL(location.href);u.searchParams.set('az-update',Date.now().toString());location.replace(u.href);};
})();
}
