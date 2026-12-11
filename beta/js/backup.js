'use strict';
// Domain functions. Loaded before app.js to preserve the original declaration availability.

function download(name,data,type){let a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}

function snapshotBackup620(){return {state,appearance:{design:design54,profiles:profiles54},widgets:prefs52,gestures:gesture609};}

function makeBackup620(){return {format:backupFormat620,version:1,appVersion:'6.5.0-beta.4',createdAt:new Date().toISOString(),data:snapshotBackup620()};}

function checkState620(s){
 ensure620(object620(s)&&object620(s.entries)&&object620(s.settings),'Arbeitszeitdaten oder Einstellungen fehlen.');const q=s.settings;
 ensure620(Object.hasOwn(regions,q.region)&&date620(q.account)&&q.account>='1900-01-01'&&q.account<=nowDay()&&nonneg620(q.weekly)&&q.weekly<=168&&Number.isFinite(q.opening),'Ungültige Grundeinstellungen.');
 for(const [d,e] of Object.entries(s.entries)){
  ensure620(date620(d)&&object620(e)&&Object.hasOwn(statusNames,e.status)&&nonneg620(e.break),'Ungültiger Arbeitstag: '+d);
  ensure620(['begin','end'].every(k=>clock620(e[k])||(e.status!=='work'&&(e[k]===''||e[k]==null))),'Ungültige Uhrzeit: '+d);
  for(const k of ['breakfast','lunch'])ensure620(e[k]==null||nonneg620(e[k]),'Ungültige Pause: '+d);
  ensure620(e.note==null||typeof e.note==='string','Ungültige Notiz: '+d);
 }
 ensure620(q.days==null||days620(q.days),'Ungültige Sollarbeitszeiten.');
 ensure620(q.profiles==null||Array.isArray(q.profiles)&&q.profiles.every(p=>object620(p)&&date620(p.from)&&days620(p.days)),'Ungültige Arbeitszeitprofile.');
 for(const k of ['stdStart','stdEnd'])ensure620(q[k]==null||clock620(q[k]),'Ungültige Standardzeit.');
 for(const k of ['stdB','stdL'])ensure620(q[k]==null||nonneg620(q[k]),'Ungültige Standardpause.');
 ensure620(q.vacYears==null||object620(q.vacYears)&&Object.entries(q.vacYears).every(([y,v])=>/^\d{4}$/.test(y)&&object620(v)&&['allow','carry','used'].every(k=>v[k]==null||nonneg620(v[k]))&&['half24','half31'].every(k=>v[k]==null||typeof v[k]==='boolean')),'Ungültiges Urlaubskonto.');
 ensure620(s.ledger==null||Array.isArray(s.ledger)&&s.ledger.every(x=>object620(x)&&date620(x.date)&&Object.hasOwn(ledgerKinds,x.kind)&&Number.isSafeInteger(x.minutes)&&x.minutes>0&&typeof x.id==='string'&&(x.note==null||typeof x.note==='string')),'Ungültige Zeitkontobuchungen.');
 if(s.punch53!=null){const p=s.punch53;ensure620(object620(p)&&date620(p.day)&&typeof p.in==='string'&&Number.isFinite(Date.parse(p.in))&&(p.out==null||typeof p.out==='string'&&Number.isFinite(Date.parse(p.out))&&Date.parse(p.out)>=Date.parse(p.in)),'Ungültige Stempelung.');ensure620(p.begin6433===undefined||(punchLocalValid6433(p.begin6433)&&p.begin6433.slice(0,10)===p.day),'Ungültiger korrigierter Arbeitsbeginn.');ensure620(p.end6433===undefined||(!!p.out&&punchLocalValid6433(p.end6433)&&[p.day,add(p.day,1)].includes(p.end6433.slice(0,10))),'Ungültiges korrigiertes Arbeitsende.');}
}

function parseBackup620(text){
 const raw=JSON.parse(text,(k,v)=>{ensure620(!['__proto__','constructor','prototype'].includes(k),'Unzulässiger Datenschlüssel.');return v});
 ensure620(object620(raw),'Keine gültige Sicherungsdatei.');
 const full=raw.format===backupFormat620;
 ensure620(full?raw.version===1&&object620(raw.data):!Object.hasOwn(raw,'format')&&object620(raw.entries)&&object620(raw.settings),'Unbekanntes Sicherungsformat.');
 const data=full?raw.data:{state:raw};checkState620(data.state);
 if(full){
  ensure620(object620(data.appearance)&&object620(data.appearance.design)&&Array.isArray(data.appearance.profiles)&&data.appearance.profiles.length<=100&&data.appearance.profiles.every(p=>object620(p)&&typeof p.name==='string'&&object620(p.design)),'Ungültige Designprofile.');
  ensure620(object620(data.widgets)&&['order','hidden'].every(k=>Array.isArray(data.widgets[k])&&data.widgets[k].every(x=>typeof x==='string')),'Ungültige Widget-Anordnung.');
  ensure620(object620(data.gestures)&&Object.keys(gestureDefaults609).every(k=>typeof data.gestures[k]==='boolean'),'Ungültige Gesteneinstellungen.');
 }
 return {full,data,createdAt:full&&typeof raw.createdAt==='string'&&Number.isFinite(Date.parse(raw.createdAt))?raw.createdAt:null};
}

function restoreBackup620(parsed){
 const d=parsed.data;const updates=[[key,JSON.stringify(d.state)]];
 if(parsed.full)updates.push([designKey54,JSON.stringify({design:clean54(d.appearance.design),profiles:d.appearance.profiles.map(p=>({name:p.name.slice(0,60),design:clean54(p.design)}))})],[prefsKey52,JSON.stringify(d.widgets)],[gestureKey609,JSON.stringify(d.gestures)],['az-beta:arbeitszeit-dashboard-6','1']);
 // Read all old values before modifying anything; best-effort rollback on write failure.
 const previous=updates.map(([k])=>[k,localStorage.getItem(k)]);let completed=0;
 try{for(const [k,v] of updates){localStorage.setItem(k,v);completed++;}}
 catch(e){let rollbackOk=true;for(const [k,v] of previous.slice(0,completed).reverse())try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch{rollbackOk=false}throw Error(rollbackOk?'Speichern fehlgeschlagen. Bisherige Daten wurden beibehalten.':'Speicherfehler. Rücksicherung konnte nicht vollständig rückgängig gemacht werden. Bitte Sicherungsdateien behalten.');}
 try{localStorage.removeItem(backupMeta620)}catch{}
 location.reload();
}

function updateBackup620(){let meta=null;try{meta=JSON.parse(localStorage.getItem(backupMeta620)||'null')}catch{}backupStatusText620.textContent=meta&&Number.isFinite(Date.parse(meta.at))?'Letzter '+(meta.kind==='share'?'Teilen-Vorgang':'gestarteter Export')+': '+new Date(meta.at).toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'}):'Noch kein Export in dieser Version protokolliert.';backupCount620.textContent=Object.keys(state.entries).length+' Tageseinträge · '+manual().length+' Zeitkontobuchungen · inklusive Einstellungen und Design';}

function backupFile620(){const b=makeBackup620();return new File([JSON.stringify(b,null,2)],'Arbeitszeit-Beta-Sicherung-'+nowDay()+'_'+pad(new Date().getHours())+pad(new Date().getMinutes())+pad(new Date().getSeconds())+'.json',{type:'application/json'});}

function logBackup620(kind){try{localStorage.setItem(backupMeta620,JSON.stringify({at:new Date().toISOString(),kind}))}catch{}updateBackup620()}

function downloadBackup620(file){const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);logBackup620('download');}

function labelBackup620(b,icon,text){b.replaceChildren();b.innerHTML=icon5(icon);b.append(document.createTextNode(text));}

function canShareBackup620(){try{return typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[new File(['{}'],'backup.json',{type:'application/json'})]})}catch{return false}}
