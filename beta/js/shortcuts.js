'use strict';
// Domain functions. Loaded before app.js to preserve the original declaration availability.

function key630(){try{const k=localStorage.getItem(shortcutKey630);return /^[a-f0-9]{48}$/.test(k||'')?k:null}catch{return null}}

function link630(action,query=false){const p=new URLSearchParams({'az-action':action});if(isWrite630(action)){const k=key630();if(!k)return '';p.set('az-key',k)}return shortcutBase630+(query?'?':'#')+p.toString()}

function shortcutCard630(title){const c=make52('div','settingsCard611 shortcutCard630');c.append(make52('h3','',title));shortcutView630.append(c);return c}

function addLink630(card,action,query=false){const row=make52('div','shortcutRow630'),label=make52('span','settingsLabel611');label.innerHTML=icon5(shortcutActions630[action][1]);label.append(document.createTextNode(action==='test'?(query?'Testlink · URL-Parameter':'Testlink · Fragment'):shortcutActions630[action][0]));const b=make52('button','','Kopieren');b.type='button';const field=make52('input');field.type='text';field.readOnly=true;field.setAttribute('aria-label',label.textContent+' – Link');field.spellcheck=false;field.autocomplete='off';field.onclick=()=>field.select();b.onclick=async()=>{if(!field.value)return;try{await navigator.clipboard.writeText(field.value);b.textContent='Kopiert'}catch{field.focus();field.select();try{if(document.execCommand('copy'))b.textContent='Kopiert';else b.textContent='Markiert'}catch{b.textContent='Markiert'}}setTimeout(()=>b.textContent='Kopieren',1500)};row.append(label,b,field);card.append(row);linkRows630.push({action,query,b,field})}

function refreshShortcut630(){const k=key630(),installed=installed630();enable630.disabled=!installed;enable630.textContent=k?'Stempellinks deaktivieren':'Stempellinks freigeben';enableText630.textContent=!installed?'Nur in der installierten App verfügbar.':k?'Freigegeben · nur auf diesem Gerät.':'Noch nicht freigegeben. Erst die Parameterübergabe testen.';for(const {action,query,b,field} of linkRows630){field.value=link630(action,query);field.placeholder='Zuerst in der App freigeben';b.disabled=!field.value;field.disabled=!field.value}}

function parseAction630(href){const u=new URL(href),q=u.searchParams,h=new URLSearchParams(u.hash.slice(1));const hasQ=q.has('az-action')||q.has('az-key'),hasH=h.has('az-action')||h.has('az-key');if(!hasQ&&!hasH)return null;const p=hasH?h:q;const a=p.get('az-action'),token=p.get('az-key');const bad=(hasQ&&hasH)||p.getAll('az-action').length!==1||p.getAll('az-key').length>1||!Object.hasOwn(shortcutActions630,a);q.delete('az-action');q.delete('az-key');if(hasH){h.delete('az-action');h.delete('az-key');u.hash=h.toString()};return {action:a,token,bad,source:hasH?'Fragment':'URL-Parameter',cleanUrl:u.href}}

function takeAction630(){const request=parseAction630(location.href);if(!request)return null;try{history.replaceState(history.state,'',request.cleanUrl)}catch{return null}return request}

function shortcutNotice630(msg){testState630.textContent=msg;notice603(msg)}

function shortcutSuccess630(msg){testState630.textContent=msg;showToast625(msg);toast625.querySelector('small').textContent='Stempelzeit gespeichert.'}

function storageMatches630(){try{const raw=localStorage.getItem(key);if(!raw)return !state.punch53&&!Object.keys(state.entries).length;const persisted=JSON.parse(raw);return JSON.stringify(persisted.punch53||null)===JSON.stringify(state.punch53||null)&&JSON.stringify(persisted.entries)===JSON.stringify(state.entries)&&JSON.stringify(persisted.ledger||[])===JSON.stringify(state.ledger||[])}catch{return false}}

async function dispatchAction630(request){const {action,token,bad,source}=request;
 if(bad){shortcutNotice630('Unbekannter oder mehrdeutiger Aktionslink. Keine Aktion ausgeführt.');return}
 if(!installed630()){shortcutNotice630('Aktionsparameter empfangen ('+source+'), aber normale Browseransicht. Keine Aktion ausgeführt.');return}
 if(action==='test'){testState630.textContent='Erfolgreich: '+source+' in der installierten App empfangen. Keine Arbeitszeitdaten geändert.';if(!sheet52.open&&!dialogActive603&&!entryBusy625&&!entryOpening625&&!navPending609)await navigate5('morePage','shortcuts630');notice603(testState630.textContent);return}
 if(sheet52.open||dialogActive603||entryBusy625||entryOpening625||navPending609){shortcutNotice630('Bitte zuerst den offenen Dialog oder die Bearbeitung abschließen und den Kurzbefehl erneut starten.');return}
 if(!isWrite630(action)){const def=shortcutActions630[action];await navigate5(def[2],def[3]);return}
 if(source!=='Fragment'||!key630()||token!==key630()){shortcutNotice630('Stempellink ist nicht freigegeben oder ungültig. Bitte unter Mehr → Kurzbefehle neu kopieren.');return}
 if(!storageMatches630()){shortcutNotice630('Der gespeicherte Datenstand wurde anderweitig verändert. Bitte App neu laden und erneut versuchen.');return}
 if(action==='stamp-in'&&(state.punch53||state.entries[iso(roundPunch53(new Date()))])){shortcutNotice630('Es besteht bereits eine Stempelung oder ein gespeicherter Arbeitstag. Nichts wurde überschrieben.');return}
 if(action==='stamp-out'&&!state.punch53){shortcutNotice630('Keine offene Stempelung vorhanden. Nichts geändert.');return}
 // Use normal navigation guard, then existing stamp handlers and existing rounding rules.
 if(!await navigate5('dashboard','dash'))return;
 if(!storageMatches630()||!installed630()||key630()!==token){shortcutNotice630('Datenstand oder Freigabe geändert. Bitte Kurzbefehl erneut starten.');return}
 if(action==='stamp-in'){
  if(state.punch53||state.entries[iso(roundPunch53(new Date()))]){shortcutNotice630('Bereits eingestempelt oder Arbeitstag vorhanden.');return}
  await $('stampIn53').onclick();if(state.punch53)shortcutSuccess630('Eingestempelt: '+time(roundPunch53(new Date(state.punch53.in)))+' Uhr (gerundet).');
 }else{
  if(!state.punch53)return;
  if(!state.punch53.out)$('stampOut53').onclick();
  if(state.punch53?.out)reviewPunch541();
 }
}

async function handleAction630(){if(document.hidden)return;const request=takeAction630();if(!request)return;if(actionBusy630){shortcutNotice630('Ein Kurzbefehl wird bereits verarbeitet. Bitte erneut versuchen.');return}actionBusy630=true;try{await dispatchAction630(request)}catch(e){console.error('Kurzbefehlsaktion fehlgeschlagen',e);shortcutNotice630('Kurzbefehl konnte nicht vollständig ausgeführt werden. Bitte Stempelstatus prüfen.')}finally{actionBusy630=false}}
