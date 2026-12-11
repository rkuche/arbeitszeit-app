'use strict';
// Domain functions. Loaded before app.js to preserve the original declaration availability.

function settings(){for(let k of ['account','opening','region','weekly'])$(k).value=state.settings[k]}

function defaults(){let q=state.settings;if(!Array.isArray(q.days)||q.days.length!==7)q.days=[0,...Array(5).fill(Math.round(q.weekly*60/5)),0];q.stdStart??='07:00';q.stdEnd??='15:33';q.stdB??=15;q.stdL??=30;q.vacYears??={};q.profiles??=[{from:'1900-01-01',days:[...q.days]}];}

function targetEditorDate622(){const q=state.settings;const saved=q.targetEffective622;if(typeof saved==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(saved)&&q.profiles.some(p=>p.from===saved))return saved;const active=targetProfile621(nowDay());return active&&active.from!=='1900-01-01'?active.from:nowDay()}

function showTargetDays621(date){const days=targetDays621(date);for(let i=0;i<7;i++)$('day'+i).value=hhmm(days[i]);$('weekly').value=hhmm(days.reduce((a,b)=>a+b,0));}

function standard(){let q=state.settings;$('status').value='work';$('begin').value=q.stdStart;$('end').value=q.stdEnd;$('breakfast').value=q.stdB;$('lunch').value=q.stdL;$('extra').value=0;$('extraLabel').hidden=true;updateBreak();toggleFields()}

function settingsLabel611(label,k='settings'){
 const textNodes=[...label.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE);const title=textNodes.map(n=>n.textContent).join('').trim();if(!title)return;
 const span=make52('span','settingsLabel611');span.innerHTML=icon5(k);span.append(document.createTextNode(title));textNodes.forEach(n=>n.remove());label.prepend(span);label.classList.add('settingsRow611');
}

function saveTargets622(){
 const effective=$('effective').value,values=Array.from({length:7},(_,i)=>$('day'+i).value);
 if(!date620(effective)||effective<'1900-01-01'||!values.every(clock620))return notice603('Bitte ein gültiges Datum und alle sieben Sollzeiten eingeben.');
 const days=values.map(mins),old=state.settings;
 const profiles=old.profiles.filter(p=>p.from!==effective).concat({from:effective,days:[...days]}).sort((a,b)=>a.from.localeCompare(b.from));
 state.settings={...old,profiles,targetEffective622:effective};
 const activeDays=[...targetDays621(nowDay())];state.settings.days=activeDays;state.settings.weekly=activeDays.reduce((a,b)=>a+b,0)/60;
 if(!save()){state.settings=old;return;}
 settings();syncTime52();render();preview();updateTargetHint622();
 notice603('Sollzeiten gespeichert. Gültig ab '+dt(effective).toLocaleDateString('de-DE')+'.');
}

function updateTargetHint622(){const d=$('effective').value;if(!date620(d)){targetPeriod622.textContent='Bitte ein gültiges Datum wählen.';return;}
 const next=state.settings.profiles.filter(p=>p.from>d).sort((a,b)=>a.from.localeCompare(b.from))[0];
 const saved=state.settings.profiles.find(p=>p.from===d);
 targetPeriod622.textContent=(saved?'Vorhandenes Profil ab ':'Neuer Gültigkeitsbeginn: ')+dt(d).toLocaleDateString('de-DE')+(next?' · bis '+dt(add(next.from,-1)).toLocaleDateString('de-DE')+'. Ab '+dt(next.from).toLocaleDateString('de-DE')+' gilt das nächste Profil.':' · ohne Enddatum.');
}

function drawOverSettings6421(){overtimePage6421.replaceChildren();const card=section617(overtimePage6421,'Zuordnungsmethode');const current=ccOverMode6421();for(const [v,title,icon] of [['auto','Automatisch','clock'],['manual','Manuell','correct610']]){const b=el640('button','listRow617');b.type='button';b.setAttribute('aria-pressed',String(v===current));b.append(iconLabel617(icon,title),el640('span','check617',v===current?'✓':''));b.onclick=()=>{if(ccWrite648({...cc648(),overtimeMode6421:v})){drawOverSettings6421();if(!dirty609('entry')){ccEntry648.update();markClean609('entry')}}};card.append(b)}overtimePage6421.append(el640('p','settingsHint611',current==='auto'?'Überstunden werden nach Erreichen des Tagessolls anhand des gerundeten Kostenstellenverlaufs zugeordnet. Ohne Verlauf bei mehreren Kostenstellen bleibt die Aufteilung offen. Korrekturen bleiben möglich.':'Überstunden werden beim Erfassen individuell den Kostenstellen zugeordnet. Gespeicherte Einträge bleiben unverändert.'))}
