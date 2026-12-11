'use strict';
// Domain functions. Loaded before app.js to preserve the original declaration availability.

function feedback52(){if(typeof navigator.vibrate==='function')try{navigator.vibrate(10)}catch{}}

function widgets52(){for(let id of prefs52.order){let w=items52.find(x=>x.id===id);grid52.append(w.el);w.el.hidden=prefs52.hidden.includes(id)}try{localStorage.setItem(prefsKey52,JSON.stringify(prefs52))}catch{}}

function greet52(){let h=new Date().getHours();title52.textContent=h<11?'Guten Morgen':h<18?'Guten Tag':'Guten Abend'}

function editWidgets52(){return navigate5('morePage','widgets604')}

function sync52(){syncTime52();greet52();for(let id of ['dashTotal','ledgerTotal','total','balance','previewBalance']){let el=$(id);if(!el)continue;let t=el.textContent.trim();el.classList.toggle('positive',t.startsWith('+'));el.classList.toggle('negative',/^[−-]/.test(t))}for(let [i,b] of [...$('calendar').querySelectorAll('button')].entries()){let d=monthDays($('month').value)[i];if(!d)continue;b.dataset.date52=d;let sm=b.querySelector('small');if(sm&&state.entries[d]?.status==='work')sm.textContent=fmt(actual(d)).replace(/ h$/,'');b.setAttribute('aria-label',b.title||d)}}

function drawWidgets6412(){widgetList6412.replaceChildren();prefs52.order.forEach((id,i)=>{const w=items52.find(x=>x.id===id),r=make52('div','widgetRow'),label=make52('label'),check=make52('input');check.type='checkbox';check.checked=!prefs52.hidden.includes(id);check.onchange=()=>{prefs52.hidden=check.checked?prefs52.hidden.filter(x=>x!==id):[...prefs52.hidden,id];widgets52()};label.append(check,document.createTextNode(w.label));r.append(label);for(const d of [-1,1]){const b=make52('button','',d<0?'↑':'↓');b.type='button';b.setAttribute('aria-label',w.label+(d<0?' nach oben':' nach unten'));b.disabled=i+d<0||i+d>=prefs52.order.length;b.onclick=()=>{[prefs52.order[i],prefs52.order[i+d]]=[prefs52.order[i+d],prefs52.order[i]];widgets52();drawWidgets6412()};r.append(b)}widgetList6412.append(r)});}

function widgetPrefs615(){const q={...widgetDefaults615,...state.widget615};if(!['quarter','minutes','seconds'].includes(q.activeCostTime))q.activeCostTime='minutes';return q}

function widgetHead615(el,title,icon,amount=''){const h=el640('div','dashHead615');h.innerHTML=icon5(icon);h.append(el640('span','',title));if(amount)h.append(el640('strong','',amount));el.append(h)}

function widgetDot615(color){const d=el640('span','dashDot615');d.style.background=color;return d}

function widgetEnabled615(id){return !prefs52.hidden.includes(id)}

function livePauseDefaults618(q=state.settings){return {breakfast:{enabled:(q.stdB??15)>0,start:'09:00',duration:15},lunch:{enabled:(q.stdL??30)>0,start:'12:00',duration:30}}}

function validLivePause618(p){return object620(p)&&['breakfast','lunch'].every(k=>object620(p[k])&&typeof p[k].enabled==='boolean'&&clock620(p[k].start)&&mins(p[k].start)%15===0&&[15,30,45,60].includes(p[k].duration))}

function livePausePrefs618(){const p=state.settings.livePause618;return validLivePause618(p)?p:livePauseDefaults618()}

function liveWindows618(start,end,prefs){
 const windows=[];for(const p of [prefs.breakfast,prefs.lunch]){if(!p.enabled)continue;for(let day=Math.floor(start/1440)-1;day<=Math.floor(end/1440);day++){const a=day*1440+mins(p.start),b=a+p.duration,lo=Math.max(start,a),hi=Math.min(end,b);if(hi>lo)windows.push([lo,hi])}}
 windows.sort((a,b)=>a[0]-b[0]);const merged=[];for(const w of windows){const last=merged.at(-1);if(last&&w[0]<=last[1])last[1]=Math.max(last[1],w[1]);else merged.push(w)}return merged;
}

function overlapPause618(a,b,windows){return windows.reduce((n,w)=>n+Math.max(0,Math.min(b,w[1])-Math.max(a,w[0])),0)}

function widgetLive615(p,at=new Date()){
 const rawStart=new Date(p.in),rawEnd=p.out?new Date(p.out):at,start=punchBegin6433(p),end=p.out?punchEnd6433(p):roundPunchOut623(rawEnd);
 const a=ccOffset648(start.toISOString(),p.day),b=ccOffset648(end.toISOString(),p.day);
 if(rawEnd<rawStart||end-start>=86400000||a<0||a>=1440||b-a>=1440||p.out&&end<start||b<a&&end>=start)return {rows:[],net:null,pause:null,activeMinutes:null,activeId:null,note:'Gerundete Arbeitszeit manuell prüfen.'};
 const stop=Math.max(a,b),windows=liveWindows618(a,stop,livePausePrefs618()),pause=overlapPause618(a,stop,windows),net=stop-a-pause;
 const switches=p.cc648?.switches||[{id:'',at:p.in}],gross=new Map();let id=switches[0]?.id||'',last=a;
 const emit=pos=>{if(pos>last){const n=pos-last-overlapPause618(last,pos,windows);gross.set(id,(gross.get(id)||0)+n)}last=pos};
 for(const x of switches.slice(1)){if(Date.parse(x.at)>+rawEnd)break;const pos=Math.max(last,Math.min(stop,ccRound616(ccOffset648(x.at,p.day))));emit(pos);id=x.id||''}
 // Current assignment only: same credited boundaries and pause windows as the day totals.
 const activeMinutes=stop-last-overlapPause618(last,stop,windows);
 const activeId=id;emit(stop);
 const rows=ccAllocate616([...gross].map(([id,minutes])=>({id,minutes})),net);
 return {rows,net,pause,activeMinutes,activeId,note:'Vorläufig · '+pause+' min Pause berücksichtigt.'};
}

function widgetToday615(at=new Date(),projection=null){const day=nowDay(),p=state.punch53;if(p?.day===day){const r=projection||widgetLive615(p,at);return {rows:r.rows,net:r.net,note:p.out?'Noch nicht gespeichert. '+r.note:r.note}}const rows=ccRowsForDay6413(day);return {rows,net:ccTotal6413(rows),note:''}}

function drawToday615(at=new Date(),projection=null){const el=widgetEls615.ccToday615;el.hidden=!widgetEnabled615('ccToday615')||!cc648().enabled;if(el.hidden)return;const {rows,note,net}=widgetToday615(at,projection),sums=ccSums6413(rows),total=ccTotal6413(rows);el.replaceChildren();widgetHead615(el,'Kostenstellen heute','cc648',net===null?'—':fmt(total));if(total>0&&widgetPrefs615().style==='chart'){const bar=el640('div','dashBar615');bar.setAttribute('aria-hidden','true');for(const r of sums){const x=el640('span');x.style.flex=String(r.minutes);x.style.background=ccNames6413(r.id).color;bar.append(x)}el.append(bar)}
 for(const r of sums){const c=ccNames6413(r.id),line=el640('div','dashRow615'),words=el640('span','dashWords615');words.append(document.createTextNode((c.number?c.number+' · ':'')+c.name));if(state.punch53?.day===nowDay()&&!state.punch53.out&&state.punch53.cc648?.switches.at(-1)?.id===r.id)words.append(el640('small','','Aktiv'));line.append(widgetDot615(c.color),words,el640('strong','',fmt(r.minutes)));el.append(line)}if(!sums.length)el.append(el640('small','','Noch keine zuordenbare Nettoarbeitszeit.'));if(note)el.append(el640('small','',note));}

function activeSeconds6420(p,at,last){
 if(!p||p.out||!last||Date.parse(last.at)>+at)return null;
 const start=ccOffset648(punchBegin6433(p).toISOString(),p.day),end=ccOffset648(at.toISOString(),p.day);
 if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||start>=1440||end-start>=1440)return null;
 const begin=last===p.cc648?.switches?.[0]?start:Math.max(start,ccRound616(ccOffset648(last.at,p.day)));
 if(end<=begin)return 0;
 const pause=overlapPause618(begin,end,liveWindows618(begin,end,livePausePrefs618()));
 return Math.max(0,Math.floor((end-begin-pause)*60+1e-6));
}

function activeData616(at=new Date(),projection=null){
 const p=state.punch53,day=p?.day||nowDay(),entry=state.entries[day],running=!!p&&!p.out;
 const source=p||entry?.punch53, last=(p?p.cc648:entry?.cc648)?.switches?.at(-1);
 const work=p?(projection||widgetLive615(p,at)):{net:entry?.status==='work'?actual(day):null};
 // A saved entry may have been manually redistributed. Only the saved daily total per centre is authoritative then.
 const activeMinutes=p?(last&&work.activeId===last.id?work.activeMinutes:null):last&&entry?.cc648?.rows?entry.cc648.rows.filter(r=>r.id===last.id).reduce((n,r)=>n+r.minutes,0):null;
 const activeSeconds=running&&Number.isFinite(activeMinutes)?activeSeconds6420(p,at,last):null;
 return {day,running,projected:!!p,net:work.net,pause:work.pause,last,activeMinutes,activeSeconds,stop:running?null:source?.out||null,hasDay:!!p||entry?.status==='work'};
}

function activeClock616(data,mode=widgetPrefs615().activeCostTime){
 if(!Number.isFinite(data.activeMinutes))return '—';
 if(!data.running||mode==='quarter'||!Number.isFinite(data.activeSeconds))return fmt(data.activeMinutes);
 const n=data.activeSeconds;
 if(mode==='seconds')return pad(Math.floor(n/3600))+':'+pad(Math.floor(n/60)%60)+':'+pad(n%60);
 return fmt(Math.floor(n/60));
}

function activeCostContent616(parent,d){const c=ccNames6413(d.last.id),name=el640('div','activeName616');name.append(widgetDot615(c.color),el640('span','',(c.number?c.number+' · ':'')+c.name));const value=el640('strong','activeClock616',activeClock616(d)),label=d.running?(widgetPrefs615().activeCostTime==='quarter'?'Aktueller Einsatz · vorläufig netto':'Aktueller Einsatz · Livezeit netto'):d.projected?'Letzter Einsatz · vorläufig netto':'Heute zugeordnet · netto';value.title=label;value.setAttribute('aria-label',label+': '+value.textContent);parent.append(name,value,el640('small','',label))}

function activeWorkContent616(parent,d,q,compact=false){const goal=target(d.day),net=d.net,ok=net!==null&&goal>0&&net>=goal;const value=el640('strong','activeNet616',net===null?'—':fmt(net));if(ok)value.style.color='var(--54-positive)';if(!compact)parent.append(value,el640('small','',(d.running||d.projected?'Vorläufig netto':'Netto')+' · Soll '+fmt(goal)));else parent.append(el640('small','',d.running||d.projected?'Vorläufig netto':'Netto'));
 if(q.activeBar&&goal>0&&net!==null){const bar=el640('div','activeBar616'),fill=el640('span');bar.setAttribute('role','progressbar');bar.setAttribute('aria-label','Tagesziel');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');bar.setAttribute('aria-valuenow',String(Math.min(100,Math.round(net/goal*100))));fill.style.width=Math.max(0,Math.min(100,net/goal*100))+'%';if(ok)fill.style.background='var(--54-positive)';bar.append(fill);parent.append(bar)}
 if(q.activeRemaining&&net!==null&&goal>0)parent.append(el640('small','',net>=goal?(net===goal?'Tagesziel erreicht':signed(net-goal)+' über Soll'):'Noch '+fmt(goal-net)));
 if(net===null)parent.append(el640('small','','Arbeitszeit noch nicht anrechenbar.'));
}

function renderWork616(w,d,q,combined){
 const minimal=combined&&q.activeMode==='minimal';w.classList.toggle('activeWide616',combined);w.replaceChildren();
 widgetHead615(w,d.running?'Aktive Arbeitszeit':'Arbeitszeit heute','clock',minimal?(d.net===null?'—':fmt(d.net).replace(' h',''))+' / '+fmt(target(d.day)):d.running&&combined?'Live':'');
 if(combined&&q.activeMode==='combined'){const grid=el640('div','activePair616'),left=el640('div'),right=el640('div');activeWorkContent616(left,d,q);activeCostContent616(right,d);grid.append(left,right);w.append(grid)}else{activeWorkContent616(w,d,q,minimal);if(minimal){const line=el640('div','activeMinimal616');const info=el640('div');activeCostContent616(info,d);line.append(info);w.append(line)}}
}

function drawActive615(at=new Date(),projection=null){
 const w=widgetEls615.activeWork616,c=widgetEls615.ccActive615,d=activeData616(at,projection),q=widgetPrefs615(),visible=d.hasDay&&(d.running||!q.activeAuto);
 const showWork=visible&&widgetEnabled615('activeWork616'),showCost=visible&&widgetEnabled615('ccActive615')&&cc648().enabled&&!!d.last?.id&&(d.running||!!d.stop),combined=showWork&&showCost&&q.activeMode!=='single';
 w.hidden=!showWork;c.hidden=!showCost||combined;w.replaceChildren();c.replaceChildren();
 if(showWork)renderWork616(w,d,q,combined);
 if(showCost&&!combined){widgetHead615(c,d.running?'Aktive Kostenstelle':'Letzte Kostenstelle','cc648');activeCostContent616(c,d)}
}

function hintData615(){const q=widgetPrefs615(),today=nowDay(),from=add(today,-q.lookback),missing=[],unassigned=[];for(let d=from;d<today;d=add(d,1)){if(d<state.settings.account||state.punch53?.day===d)continue;const e=state.entries[d];if(q.missing&&!e&&target(d)>0)missing.push(d);if(q.unassigned&&cc648().enabled&&e?.status==='work'){const n=ccRowsForDay6413(d).filter(r=>!r.id).reduce((a,r)=>a+r.minutes,0);if(n>0)unassigned.push({day:d,minutes:n})}}
 // Today's completed entry can have unassigned minutes, but never flag an open punch.
 if(q.unassigned&&cc648().enabled&&state.punch53?.day!==today&&state.entries[today]?.status==='work'){const n=ccRowsForDay6413(today).filter(r=>!r.id).reduce((a,r)=>a+r.minutes,0);if(n>0)unassigned.push({day:today,minutes:n})}
 const trips=q.travel?travels644().filter(t=>t.end<=today+'T'+time(new Date())&&total644(t)>t.paid).sort((a,b)=>a.start.localeCompare(b.start)):[];
 let last=null;try{last=JSON.parse(localStorage.getItem(backupMeta620)||'null')}catch{}const age=last&&Number.isFinite(Date.parse(last.at))?Math.max(0,Math.floor((Date.now()-Date.parse(last.at))/86400000)):null;
 const upcomingVac=[],upcomingHoliday=[];for(let i=1;i<=7;i++){const d=add(today,i);if(q.vacation&&state.entries[d]?.status==='vac'&&target(d)>0)upcomingVac.push(d);if(q.holiday&&holiday(d))upcomingHoliday.push(d)}return {missing,unassigned,trips,age,backup:q.backup&&(age===null||age>=q.backupDays),upcomingVac,upcomingHoliday};}

function hintRows617(h){return [
 h.missing.length&&{group:'Arbeitszeit',title:'Fehlende Arbeitszeiteinträge',short:'Fehlende Einträge',value:h.missing.length+' '+(h.missing.length===1?'Tag':'Tage'),sub:h.missing.length===1?ccDate6413(h.missing[0],true):'Ab '+ccDate6413(h.missing[0],true),icon:'calendar',go:()=>openHintDays615('missing')},
 h.unassigned.length&&{group:'Arbeitszeit',title:'Fehlende Kostenstellenzuordnung',short:'Fehlende Zuordnung',value:fmt(h.unassigned.reduce((n,x)=>n+x.minutes,0)),sub:h.unassigned.length+' '+(h.unassigned.length===1?'Arbeitstag':'Arbeitstage'),icon:'cc648',go:()=>openHintDays615('unassigned')},
 h.trips.length&&{group:'Fahrten & Reisen',title:'Offene Erstattungen',short:'Erstattungen',value:money640(h.trips.reduce((n,t)=>n+Math.max(0,total644(t)-t.paid),0)),sub:h.trips.length+' Dienstreise(n)',icon:'wallet',go:()=>openHintTravel615(h.trips[0])},
 h.backup&&{group:'Datensicherung',title:'Datensicherung empfohlen',short:'Datensicherung',value:h.age===null?'Kein Export':h.age+' Tage',sub:h.age===null?'Noch kein Export protokolliert':'Letzter Export/Teilen vor '+h.age+' Tagen',icon:'arrow',go:()=>navigate5('morePage','backup')},
 h.upcomingVac.length&&{group:'Anstehende Termine',title:'Anstehender Urlaub',short:'Urlaub',value:ccDate6413(h.upcomingVac[0]),sub:ccDate6413(h.upcomingVac[0],true),icon:'vac6',go:()=>openEntry625(h.upcomingVac[0],'edit')},
 h.upcomingHoliday.length&&{group:'Anstehende Termine',title:'Anstehender Feiertag',short:'Feiertag',value:ccDate6413(h.upcomingHoliday[0]),sub:holiday(h.upcomingHoliday[0]),icon:'calendar',go:()=>openEntry625(h.upcomingHoliday[0],'edit')}
 ].filter(Boolean)}

function hintCount617(n){return n+' '+(n===1?'Hinweis':'Hinweise')}

function drawHintDetails615(){const rows=hintRows617(hintData615());hintsView615.replaceChildren();if(rows.length){const top=section617(hintsView615,'Deine Hinweise');top.append(el640('strong','hintTotal617',hintCount617(rows.length)),el640('small','hintSub617','Automatisch aus deinen App-Daten ermittelt'));for(const group of [...new Set(rows.map(r=>r.group))]){const card=section617(hintsView615,group);for(const r of rows.filter(r=>r.group===group))link617(card,r.title,r.icon,r.go,r.value,r.sub)}}else{const card=section617(hintsView615,'Deine Hinweise');card.append(el640('strong','hintTotal617','Alles auf dem aktuellen Stand'),el640('small','hintSub617','Momentan liegen keine relevanten Hinweise vor.'))}link617(section617(hintsView615,'Verwaltung'),'Hinweis-Einstellungen','settings',()=>navigate5('morePage','widgetHints617'))}

function drawHintDays617(){const h=hintData615(),missing=hintKind615==='missing',list=missing?h.missing.map(day=>({day})):h.unassigned;hintDays617.replaceChildren();const card=section617(hintDays617,missing?'Fehlende Arbeitszeiteinträge':'Nicht zugeordnete Stunden');for(const x of list)link617(card,ccDate6413(x.day,true),missing?'calendar':'cc648',()=>openEntry625(x.day,'edit'),missing?'':fmt(x.minutes));if(!list.length)card.append(el640('p','settingsHint611','Keine offenen Hinweise.'))}

async function openHintDays615(kind){hintKind615=kind;drawHintDays617();return navigate5('dashboard','hintDays617')}

async function openHintTravel615(t){if(await navigate5('morePage','travels644')){year644.value=t.start.slice(0,4);refreshTravel644()}}

function hintWidget617(el,rows,style){el.replaceChildren();const head=el640('button','hintHeader617');head.type='button';head.append(iconLabel617('bell615','Hinweise'),el640('small','value617',hintCount617(rows.length)),el640('span','chevron617','›'));head.onclick=()=>navigate5('dashboard','hintsDetail615');el.append(head);if(style==='minimal'||!rows.length)return;const body=el640('div',style==='compact'?'hintTiles617':'hintList617');for(const r of rows){const b=el640('button',style==='compact'?'hintTile617':'hintLine617');b.type='button';b.append(iconLabel617(r.icon,r.short),el640('strong','',r.value));b.onclick=r.go;body.append(b)}el.append(body)}

function drawHints615(){const el=widgetEls615.hints615;const rows=hintRows617(hintData615());el.hidden=!widgetEnabled615('hints615')||!rows.length;if(!el.hidden)hintWidget617(el,rows,widgetPrefs615().hintStyle)}

function toggleWidget617(id,show){prefs52.hidden=show?prefs52.hidden.filter(x=>x!==id):[...new Set([...prefs52.hidden,id])];widgets52();syncWidgetSettings615()}

function writeWidget615(k,v){const old=state.widget615;state.widget615={...widgetPrefs615(),[k]:v};if(!save()){if(old===undefined)delete state.widget615;else state.widget615=old;}refreshWidgets615();syncWidgetSettings615()}

function drawDashboardMenu617(){widgetView6412.replaceChildren();const q=widgetPrefs615();let card=section617(widgetView6412,'Startseite');link617(card,'Widget-Auswahl','list',()=>navigate5('morePage','widgetSelect617'),items52.filter(w=>widgetEnabled615(w.id)).length+' aktiv');link617(card,'Reihenfolge','list',()=>navigate5('morePage','widgetOrder617'));card=section617(widgetView6412,'Widget-Einstellungen');link617(card,'Aktive Arbeitszeit','clock',()=>navigate5('morePage','widgetSettings615'),{single:'Einzeln',combined:'Kombiniert',minimal:'Minimal'}[q.activeMode]);link617(card,'Kostenstellen heute','cc648',()=>navigate5('morePage','widgetCost617'),q.style==='chart'?'Balken':'Liste');link617(card,'Hinweis-Widget','bell615',()=>navigate5('morePage','widgetHints617'),{list:'Liste',compact:'Kompakt',minimal:'Minimal'}[q.hintStyle]);card=section617(widgetView6412,'Verwaltung');link617(card,'Dashboard-Vorschau','home',()=>navigate5('morePage','widgetPreview617'));link617(card,'Standardlayout wiederherstellen','settings',async()=>{if(await confirm603('Standardlayout wiederherstellen?','Widget-Auswahl und Reihenfolge werden zurückgesetzt. Andere Einstellungen bleiben erhalten.','Wiederherstellen')){prefs52={order:items52.map(x=>x.id),hidden:[...newWidgetIds615]};widgets52();drawWidgets6412()}})}

function drawSelect617(){selectPage617.replaceChildren();const card=section617(selectPage617,'Widgets anzeigen');for(const id of prefs52.order){const w=items52.find(x=>x.id===id);switch617(card,w.label,iconWidgets617[id],widgetEnabled615(id),v=>toggleWidget617(id,v))}}

function drawOrder617(){orderPage617.replaceChildren();const card=section617(orderPage617,'Reihenfolge festlegen');prefs52.order.forEach((id,i)=>{const w=items52.find(x=>x.id===id),r=el640('div','orderRow617');r.append(iconLabel617(iconWidgets617[id],w.label,widgetEnabled615(id)?'':'Ausgeblendet'));for(const d of [-1,1]){const b=el640('button','move617',d<0?'↑':'↓');b.type='button';b.setAttribute('aria-label',w.label+(d<0?' nach oben':' nach unten'));b.disabled=i+d<0||i+d>=prefs52.order.length;b.onclick=()=>{[prefs52.order[i],prefs52.order[i+d]]=[prefs52.order[i+d],prefs52.order[i]];widgets52();drawOrder617()};r.append(b)}card.append(r)})}

function drawActiveSettings617(){widgetSettings615.replaceChildren();const q=widgetPrefs615();let card=section617(widgetSettings615,'Widgets');switch617(card,'Aktive Arbeitszeit anzeigen','clock',widgetEnabled615('activeWork616'),v=>toggleWidget617('activeWork616',v));switch617(card,'Aktive Kostenstelle anzeigen','cc648',widgetEnabled615('ccActive615'),v=>toggleWidget617('ccActive615',v));if(widgetEnabled615('activeWork616')&&widgetEnabled615('ccActive615'))choices617(section617(widgetSettings615,'Darstellung'),[['single','Einzelne Widgets'],['combined','Kombiniert'],['minimal','Kombiniert – minimal']],q.activeMode,v=>writeWidget615('activeMode',v));choices617(section617(widgetSettings615,'Zeitanzeige der Kostenstelle'),[['quarter','Viertelstundengenau'],['minutes','Minutengenau'],['seconds','Sekundengenau']],q.activeCostTime,v=>writeWidget615('activeCostTime',v));widgetSettings615.append(el640('p','settingsHint611','Nur die Live-Anzeige der aktiven Kostenstelle ändert sich. Die Anrechnung bleibt im Viertelstundentakt.'));card=section617(widgetSettings615,'Anzeigeoptionen');for(const [k,t,icon] of [['activeBar','Fortschrittsbalken','chart'],['activeRemaining','Verbleibende Sollzeit','clock'],['activeAuto','Nach Feierabend ausblenden','settings']])switch617(card,t,icon,q[k],v=>writeWidget615(k,v));const preview=section617(widgetSettings615,'Vorschau');const grid=el640('div','activePreview616 preview617');preview.append(grid);let d=activeData616();if(!d.running){const c=ccActive648()[0];d={day:nowDay(),running:true,net:Math.max(0,Math.floor(target(nowDay())/15)*15-60),activeMinutes:Math.min(105,Math.max(0,Math.floor(target(nowDay())/15)*15-60)),activeSeconds:Math.min(105,Math.max(0,Math.floor(target(nowDay())/15)*15-60))*60,last:c?{id:c.id,at:new Date(Date.now()-6480000).toISOString()}:null,stop:null,hasDay:true};preview.append(el640('small','hintSub617','Beispielwerte · keine Buchung'))}const work=widgetEnabled615('activeWork616'),cost=widgetEnabled615('ccActive615')&&cc648().enabled&&!!d.last?.id,combined=work&&cost&&q.activeMode!=='single';if(work){const w=el640('div','widget');renderWork616(w,d,q,combined);grid.append(w)}if(cost&&!combined){const w=el640('div','widget');widgetHead615(w,'Aktive Kostenstelle','cc648');activeCostContent616(w,d);grid.append(w)}if(!work&&!cost)grid.append(el640('small','','Keine aktiven Widgets ausgewählt oder keine Kostenstelle verfügbar.'))}

function drawCostSettings617(){costPage617.replaceChildren();const q=widgetPrefs615();switch617(section617(costPage617,'Widget'),'Kostenstellen heute anzeigen','cc648',widgetEnabled615('ccToday615'),v=>toggleWidget617('ccToday615',v));choices617(section617(costPage617,'Darstellung'),[['list','Nur Liste'],['chart','Mit Balkendiagramm']],q.style,v=>writeWidget615('style',v));const card=section617(costPage617,'Vorschau');const w=el640('div','previewCard617');widgetHead615(w,'Kostenstellen heute','cc648','8:00 h');if(q.style==='chart'){const bar=el640('div','dashBar615');for(const [n,c] of [[5,'var(--accent)'],[3,'var(--54-positive,#248a3d)']]){const s=el640('span');s.style.flex=n;s.style.background=c;bar.append(s)}w.append(bar)}for(const [name,n,c] of [['0010 · Hauptarbeitsort','5:00 h','var(--accent)'],['0020 · Werkstatt','3:00 h','var(--54-positive,#248a3d)']]){const r=el640('div','dashRow615');r.append(widgetDot615(c),el640('span','dashWords615',name),el640('strong','',n));w.append(r)}card.append(w,el640('small','hintSub617','Beispielwerte · keine Buchung'))}

function drawHintSettings617(){hintPage617.replaceChildren();const q=widgetPrefs615();switch617(section617(hintPage617,'Widget'),'Hinweis-Widget anzeigen','bell615',widgetEnabled615('hints615'),v=>toggleWidget617('hints615',v));choices617(section617(hintPage617,'Darstellung'),[['list','Liste'],['compact','Kompakt'],['minimal','Minimal']],q.hintStyle,v=>writeWidget615('hintStyle',v));let card=section617(hintPage617,'Hinweise anzeigen');for(const [k,t,icon] of [['missing','Fehlende Arbeitszeiteinträge','calendar'],['unassigned','Fehlende Kostenstellenzuordnungen','cc648'],['travel','Offene Dienstreiseerstattungen','wallet'],['backup','Datensicherung empfohlen','arrow'],['vacation','Anstehender Urlaub','vac6'],['holiday','Anstehende Feiertage','calendar']])switch617(card,t,icon,q[k],v=>writeWidget615(k,v));card=section617(hintPage617,'Prüfzeiträume');for(const [k,t,icon,values] of [['backupDays','Backup empfehlen nach','arrow',[3,7,14,30]],['lookback','Fehlende Einträge prüfen','calendar',[7,14,30,90]]]){const r=el640('label','settingsRow611 selectRow617');r.append(iconLabel617(icon,t));const f=el640('select');for(const n of values)f.add(new Option(n+' Tage',n));f.value=q[k];f.onchange=()=>writeWidget615(k,+f.value);r.append(f);card.append(r)}hintPage617.append(el640('p','settingsHint611','Fehlende Einträge: abgeschlossene Soll-Arbeitstage seit Kontobeginn. Urlaub und Feiertage: nächste 7 Tage. Backup-Hinweise beruhen auf protokollierten Export-/Teilen-Vorgängen, nicht auf einer geprüften externen Datei. Keine Push-Benachrichtigungen.'));card=section617(hintPage617,'Vorschau');const rows=hintRows617(hintData615());const w=el640('div','previewCard617');if(rows.length){hintWidget617(w,rows,q.hintStyle);w.inert=true;card.append(w)}else card.append(el640('p','settingsHint611','Keine aktuellen Hinweise. Das Widget bleibt auf der Startseite ausgeblendet.'))}

function drawDashboardPreview617(){refreshWidgets615();previewPage617.replaceChildren(el640('p','settingsHint611','Aktuelle Startseite · nur Vorschau, keine Buchungen möglich.'));const grid=el640('div','dashboardPreview617');for(const id of prefs52.order){const w=items52.find(x=>x.id===id);if(w.el.hidden)continue;const copy=w.el.cloneNode(true);copy.removeAttribute('id');for(const n of copy.querySelectorAll('[id]'))n.removeAttribute('id');copy.inert=true;grid.append(copy)}previewPage617.append(grid);if(!grid.children.length)previewPage617.append(el640('p','settingsHint611','Keine sichtbaren Widgets.'))}

function syncWidgetSettings615(){const f={widgets604:drawWidgets6412,widgetSelect617:drawSelect617,widgetOrder617:drawOrder617,widgetSettings615:drawActiveSettings617,widgetCost617:drawCostSettings617,widgetHints617:drawHintSettings617,widgetPreview617:drawDashboardPreview617}[sub5];if(f)f()}

function writeLivePause618(key,field,value){const old=state.settings.livePause618,next=clone640(livePausePrefs618());next[key][field]=value;if(!validLivePause618(next))return;state.settings.livePause618=next;if(!save()){if(old===undefined)delete state.settings.livePause618;else state.settings.livePause618=old}drawLivePause618();refreshLive618()}

function pauseClock618(n){return pad(Math.floor(n%1440/60))+':'+pad(n%60)}

function pauseSelect618(card,title,icon,options,current,change){const row=el640('label','settingsRow611 selectRow617');row.append(iconLabel617(icon,title));const f=el640('select');for(const [v,t] of options)f.add(new Option(t,v));f.value=String(current);f.onchange=()=>change(f.value);row.append(f);card.append(row);return f}

function drawLivePause618(){const prefs=livePausePrefs618();livePauseView618.replaceChildren();for(const [key,title,icon] of [['breakfast','Frühstückspause','coffee602'],['lunch','Mittagspause','coffee602']]){const p=prefs[key],card=section617(livePauseView618,title);switch617(card,'Berücksichtigen',icon,p.enabled,v=>writeLivePause618(key,'enabled',v));if(!p.enabled)continue;pauseSelect618(card,'Beginn','clock',Array.from({length:96},(_,i)=>[pauseClock618(i*15),pauseClock618(i*15)+' Uhr']),p.start,v=>writeLivePause618(key,'start',v));pauseSelect618(card,'Dauer','clock',[15,30,45,60].map(n=>[n,n+' min']),p.duration,v=>writeLivePause618(key,'duration',+v));const row=el640('div','selectRow617');const end=mins(p.start)+p.duration;row.append(iconLabel617('clock','Pausenzeitraum'),el640('small','value617',p.start+' – '+pauseClock618(end)+(end>=1440?' (+1 Tag)':'')));card.append(row)}const total=overlapPause618(0,1440,liveWindows618(0,1440,prefs));const card=section617(livePauseView618,'Vorgesehene Gesamtpause');const row=el640('div','selectRow617');row.append(iconLabel617('coffee602','Pro Tag'),el640('strong','',total+' min'));card.append(row);livePauseView618.append(el640('p','settingsHint611','Nur für die vorläufige Anzeige: Abgezogen werden verstrichene Pausen innerhalb der gerundeten Arbeitszeit. Überlappungen zählen nur einmal. Die endgültige Pause und Kostenstellenzuordnung prüfst du wie bisher beim Ausstempeln. Standardzeiten und gespeicherte Buchungen bleiben unverändert.'))}

function refreshLive618(at=new Date()){const p=state.punch53,projection=p?widgetLive615(p,at):null;drawToday615(at,projection);drawActive615(at,projection);liveQuarter618=Math.floor(+at/900000)}

function refreshWidgets615(){refreshLive618();drawHints615()}

function tickCostDisplay6420(at){
 const q=widgetPrefs615(),p=state.punch53;if(!p||p.out||q.activeCostTime==='quarter')return;
 const last=p.cc648?.switches?.at(-1);if(!last?.id)return;
 const nodes=document.querySelectorAll('#widgetGrid .activeClock616');if(!nodes.length)return;
 const seconds=activeSeconds6420(p,at,last);if(seconds===null)return;
 const value=activeClock616({running:true,activeMinutes:0,activeSeconds:seconds},q.activeCostTime);
 for(const n of nodes){if(n.textContent!==value&&n.textContent!=='—'){n.textContent=value;n.setAttribute('aria-label',n.title+': '+value)}}
}
