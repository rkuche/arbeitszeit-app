'use strict';
// Domain functions. Loaded before app.js to preserve the original declaration availability.

function roundPunch53(d){return new Date(Math.ceil(d.getTime()/900000)*900000)}

function roundPunchOut623(d){return new Date(Math.floor(d.getTime()/900000)*900000)}

function syncPunchCalc6433(p){if($('calcDate').value===p.day){$('calcStart').value=time(punchBegin6433(p));calc();syncTime52()}}

function punchLocal6433(value){return typeof value==='string'&&/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)?new Date(value+':00'):new Date(NaN)}

function punchLocalValid6433(value){const d=punchLocal6433(value);return Number.isFinite(+d)&&iso(d)+'T'+time(d)===value}

function punchBegin6433(p){return punchLocalValid6433(p.begin6433)&&p.begin6433.slice(0,10)===p.day?punchLocal6433(p.begin6433):roundPunch53(new Date(p.in))}

function punchEnd6433(p){return punchLocalValid6433(p.end6433)?punchLocal6433(p.end6433):roundPunchOut623(new Date(p.out))}

function punchRange6433(p){const b=punchBegin6433(p),e=punchEnd6433(p),duration=ccOffset648(e.toISOString(),p.day)-ccOffset648(b.toISOString(),p.day);return iso(b)===p.day&&e>=b&&duration>=0&&duration<1440}

function punchEndValue623(p){return p.out&&punchRange6433(p)?time(punchEnd6433(p)):''}

function stampDisplay53(){const p=state.punch53; $('stampIn53').disabled=!!p;$('stampOut53').disabled=!p||!!p.out;$('stampCancel53').hidden=!p;const e=state.entries[$('date').value];$('stampInfo53').textContent=p?`${p.day}: Beginn ${time(new Date(p.in))} → ${time(punchBegin6433(p))} Uhr${p.out?' · Ende '+time(new Date(p.out))+' → '+time(punchEnd6433(p))+' Uhr · bitte Eintrag speichern':' · Eingestempelt'}`:e?.punch53?`Stempelzeiten: ${time(new Date(e.punch53.in))} – ${time(new Date(e.punch53.out))} Uhr (original)`:'Noch nicht eingestempelt.';}

function fillPunch53(){const p=state.punch53;if(!p)return;syncPunchCalc6433(p);loadEntry(p.day);$('status').value='work';$('begin').value=time(punchBegin6433(p));if(p.out)$('end').value=punchEndValue623(p);else $('end').value='';toggleFields();syncTime52();stampDisplay53()}

function updatePunch541(){const p=state.punch53,b=$('punchAction541'),info=$('punchStatus541');info.hidden=!p;info.replaceChildren();if(p){let title=make52('p','',p.out?'Ausgestempelt · Eintrag noch offen':'● Eingestempelt');title.style.color='var(--54-positive)';info.append(title);for(let [label,value] of [['Tatsächlicher Beginn',p.in],['Tatsächliches Ende',p.out]]){if(!value)continue;let d=new Date(value),end=label==='Tatsächliches Ende',r=end?punchEnd6433(p):punchBegin6433(p);info.append(make52('p','',label+': '+time(d)+' Uhr · '+((end?p.end6433:p.begin6433)?'korrigiert ':'gerundet ')+time(r)+' Uhr'+(iso(d)!==iso(r)?' ('+iso(r)+')':'')))}}b.replaceChildren();let symbol=make52('span');symbol.innerHTML=p&&!p.out?'<svg viewBox="0 0 24 24"><path d="M10 17l5-5-5-5m5 5H3m12-9h5v18h-5"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 17l5-5-5-5m5 5H2m12-9h6v18h-6"/></svg>';b.append(symbol,document.createTextNode(p?(p.out?'Stempelung abschließen':'Ausstempeln'):'Einstempeln'));}

function reviewPunch541(){if(!state.punch53?.out)return;fillPunch53();openSheet52('Arbeitszeit kontrollieren');const form=make52('div','punchReview541');const fields=['breakfast','lunch','extra','note'];const labels=['Frühstückspause','Mittagspause','Weitere Pause (Min.)','Notiz'];let controls={};for(let i=0;i<fields.length;i++){let k=fields[i],l=make52('label','',labels[i]),src=$(k),c=src.cloneNode(true);c.removeAttribute('id');c.removeAttribute('name');c.classList.remove('source6430');c.removeAttribute('aria-hidden');c.removeAttribute('tabindex');c.disabled=false;c.hidden=false;c.value=src.value;controls[k]=c;l.append(c);form.append(l)}let summary=make52('div','punchSummary541');summary.setAttribute('role','status');function recalc(){let p=state.punch53;if(!p?.out)return;const range=punchReviewRange658(p);if(!range.end){summary.textContent='Keine gültige Arbeitszeit. Bitte Arbeitsbeginn oder Arbeitsende korrigieren.';return}let pause=['breakfast','lunch','extra'].reduce((n,k)=>n+Number(controls[k].value),0);let duration=range.duration;let net=Math.max(0,duration-pause);summary.textContent='Beginn: '+range.begin+' Uhr · Ende: '+range.end+' Uhr\nPause: '+pause+' Min.\nNetto: '+fmt(net)+' · Tagessaldo: '+signed(net-target(p.day));}for(let c of Object.values(controls))c.addEventListener('input',recalc);sheet52.append(form,summary);recalc();let done=make52('button','primary save','Eintrag speichern');done.type='button';done.disabled=!punchEndValue623(state.punch53);done.onclick=()=>{let p=state.punch53;if(!p?.out)return;if(!Object.values(controls).every(c=>c.reportValidity()))return;for(let k of fields)$(k).value=controls[k].value;updateBreak();submitEntry625();};let manual=make52('button','','Manuell bearbeiten');manual.type='button';manual.onclick=()=>{const day=state.punch53?.day;if(!day)return;const vals=Object.fromEntries(fields.map(k=>[k,controls[k].value])),range=punchReviewRange658(state.punch53);sheet52.close();markClean609('entry');openEntry625(day,'live',()=>{for(let k of fields)$(k).value=vals[k];$('begin').value=range.begin;$('end').value=range.end;updateBreak();syncTime52();if(ccReview648)ccEntry648.set(ccReview648.draft())})};sheet52.append(done,manual);}

function originalStamp6432(value,day){
 if(typeof value!=='string'||!Number.isFinite(Date.parse(value)))return null;
 const d=new Date(value);
 return {time:time(d)+':'+pad(d.getSeconds())+' Uhr',date:iso(d)!==day?d.toLocaleDateString('de-DE'):''};
}

function drawOriginalStamps6432(card,day,showRecorded=false){
 const entry=state.entries[day],p=entry?.punch53;
 const a=originalStamp6432(p?.in,day),b=originalStamp6432(p?.out,day);
 // Do not attribute a previous saved stamp to a new open stamping session in the form.
 const visible=!!entry&&(entry.status==='work'||!!a||!!b)&&(showRecorded||state.punch53?.day!==day);
 card.hidden=!visible;
 if(!visible){card.replaceChildren();return}
 const row=(label,icon,value,date='')=>{const r=el640('div','stampRow6432'),v=el640('span','stampValue6432');v.append(el640('strong','',value));if(date)v.append(el640('small','',date));r.append(iconLabel617(icon,label),v);card.append(r)};
 card.replaceChildren();
 if(showRecorded&&entry.status==='work'){
  card.append(el640('h3','','Gespeicherte Arbeitszeit'));
  row('Arbeitsbeginn','clock',entry.begin?entry.begin+' Uhr':'–');
  row('Arbeitsende','clock',entry.end?entry.end+' Uhr':'–');
 }
 card.append(el640('h3','','Originale Stempelzeiten'));
 if(a||b){
  row('Eingestempelt','clock',a?.time||'Nicht vorhanden',a?.date);
  row('Ausgestempelt','clock',b?.time||'Nicht vorhanden',b?.date);
  card.append(el640('p','','Originalzeiten in lokaler Gerätezeit. Nur zur Information, nicht bearbeitbar. Die gespeicherte Arbeitszeit bleibt Grundlage der Berechnung.'));
 }else card.append(el640('p','','Für diesen Eintrag sind keine originalen Stempelzeiten gespeichert.'));
}

function punchCorrectionError6433(p,begin,end,at=new Date()){
 if(begin!==undefined&&(!punchLocalValid6433(begin)||begin.slice(0,10)!==p.day||punchLocal6433(begin)>at))return 'Bitte eine gültige Beginnzeit am Arbeitstag eingeben, nicht in der Zukunft.';
 if(end!==undefined&&(!p.out||!punchLocalValid6433(end)||![p.day,add(p.day,1)].includes(end.slice(0,10))||punchLocal6433(end)>at))return 'Bitte ein gültiges Arbeitsende eingeben, nicht in der Zukunft.';
 const test={...p,begin6433:begin,end6433:end};
 if(p.out&&end!==undefined&&!punchRange6433(test))return 'Arbeitsende muss nach Arbeitsbeginn liegen; maximal 24 Stunden (ausschließlich).';
 return '';
}

function applyPunchCorrection6433(p,begin,end){
 if(state.punch53!==p)return 'Die Stempelung ist nicht mehr aktiv.';
 const error=punchCorrectionError6433(p,begin,end);if(error)return error;
 const oldBegin=p.begin6433,oldEnd=p.end6433;
 const set=(k,v)=>{if(v===undefined)delete p[k];else p[k]=v};
 set('begin6433',begin);set('end6433',end);
 if(!save()){set('begin6433',oldBegin);set('end6433',oldEnd);return 'Änderung konnte nicht gespeichert werden.';}
 if($('date').value===p.day){
  const baseline=JSON.parse(baseline609.entry||'[]'),ids=draftGroups609.entry,ccIndex=ids.indexOf(ccEntry648.hidden.id),ccWasClean=baseline[ccIndex]===ccEntry648.hidden.value;
  $('begin').value=time(punchBegin6433(p));$('end').value=p.out?punchEndValue623(p):'';preview();syncTime52();ccEntry648.update();
  // Only the persisted correction is clean; unrelated unsaved form edits remain protected.
  for(const id of ['begin','end'])baseline[ids.indexOf(id)]=$(id).value;
  if(ccWasClean&&ccIndex>=0)baseline[ccIndex]=ccEntry648.hidden.value;
  baseline609.entry=JSON.stringify(baseline);
 }
 syncPunchCalc6433(p);stampDisplay53();updatePunch541();refreshLive618();return '';
}

function punchEditor6433(p,review=false){
 const box=el640('div','punchEdit6433 settings617');
 const originals=section617(box,'Originale Stempelzeiten');
 const original=(label,raw)=>{const d=new Date(raw),row=el640('div','punchRow6434'),value=el640('span','punchValue6434',time(d)+':'+pad(d.getSeconds())+' Uhr');if(iso(d)!==p.day)value.append(el640('small','',iso(d)));row.append(iconLabel617('clock',label),value);originals.append(row)};
 original('Eingestempelt',p.in);if(p.out)original('Ausgestempelt',p.out);
 const times=section617(box,'Arbeitszeit');
 // Reuse the app's inline hour/minute picker; temporary bindings are removed when detached.
 for(let i=timeButtons52.length-1;i>=0;i--)if(timeButtons52[i][0].dataset.punchTime6434!==undefined&&!timeButtons52[i][0].isConnected)timeButtons52.splice(i,1);
 const field=(title,type)=>{const label=el640('label','punchRow6434'),f=document.createElement('input');f.type=type;f.setAttribute('aria-label',title);label.append(iconLabel617(type==='time'?'clock':'calendar',title),f);times.append(label);if(type==='time'){f.step='60';f.hidden=true;f.dataset.punchTime6434='';const button=el640('button','timeButton52');button.type='button';button.setAttribute('aria-label',title+' auswählen');button.setAttribute('aria-expanded','false');button.onclick=event=>{event.preventDefault();timePicker52(f)};f.after(button);timeButtons52.push([f,button])}return f};
 const b=field('Arbeitsbeginn','time');b.value=time(punchBegin6433(p));
 let e=null,day=null;if(p.out){day=field('Datum Arbeitsende','date');day.min=p.day;day.max=add(p.day,1);day.value=iso(punchEnd6433(p));e=field('Arbeitsende','time');e.value=time(punchEnd6433(p));}syncTime52();
 const hint=el640('p','settingsHint611','Nur die angerechnete Arbeitszeit ändert sich. Die originalen Stempelzeiten bleiben erhalten.');box.append(hint);
 const status=el640('p','settingsHint611');status.setAttribute('role','status');box.append(status);
 const apply=el640('button','primary','Änderung speichern'),reset=el640('button','punchReset6434','Auf gerundete Stempelzeit zurücksetzen');apply.type=reset.type='button';box.append(apply,reset);
 const done=review?sheet52.querySelector('button.save'):null;
 const changed=()=>{if(done)done.disabled=true;status.textContent='Bitte Änderungen übernehmen oder zurücksetzen.'};
 for(const f of [b,day,e].filter(Boolean))f.addEventListener('input',changed);
 function refreshReview(){
  const line=sheet52.querySelector('.reviewRange6421 strong');if(line)line.textContent=time(punchBegin6433(p))+' – '+(punchEndValue623(p)||'–:–');
  const c=sheet52.querySelector('.punchReview541 input,.punchReview541 select');c?.dispatchEvent(new Event('input',{bubbles:true}));
  if(done)done.disabled=!punchEndValue623(p);
 }
 function commit(begin,end){const error=applyPunchCorrection6433(p,begin,end);if(error){status.textContent=error;return}b.value=time(punchBegin6433(p));if(e){day.value=iso(punchEnd6433(p));e.value=time(punchEnd6433(p))}status.textContent='';syncTime52();if(review){refreshReview();const fold=box.closest('details');if(fold)fold.open=false;}else sheet52.close();feedback52();}
 apply.onclick=()=>{
  if(!clock620(b.value)||e&&(!clock620(e.value)||!day.value)){status.textContent='Bitte alle Uhrzeiten vollständig eingeben.';return}
  // Unchanged automatic boundaries stay automatic, including an upcoming rounded start.
  const autoB=roundPunch53(new Date(p.in)),autoE=p.out?roundPunchOut623(new Date(p.out)):null;
  const begin=b.value===time(autoB)?undefined:p.day+'T'+b.value;
  const end=e?(day.value===iso(autoE)&&e.value===time(autoE)?undefined:day.value+'T'+e.value):undefined;
  if(p.out&&!punchRange6433({...p,begin6433:begin,end6433:end})){status.textContent='Bitte eine gültige Arbeitszeit unter 24 Stunden eingeben.';return}commit(begin,end);
 };
 reset.onclick=()=>commit(undefined,undefined);return box;
}

function openPunchEdit6433(){const p=state.punch53;if(!p)return;if(p.out)return reviewPunch541();openSheet52('Stempelung bearbeiten');sheet52.append(punchEditor6433(p));}

function punchPencil6434(){const b=el640('button','punchEditIcon6434');b.type='button';b.innerHTML=icon5('pencil6434');b.setAttribute('aria-label','Stempelung bearbeiten');b.title='Stempelung bearbeiten';b.onclick=openPunchEdit6433;return b}

function punchStatusHead6434(title,text){const head=el640('span','punchStatusHead6434'),words=el640('span','',text);head.append(words,punchPencil6434());title.replaceChildren(head);}

// Completed stamps are edited in one draft. Original timestamps and the stored
// active punch are not modified until the existing entry-save transaction succeeds.
function punchReviewRange658(p){
 const b=sheet52.querySelector('#reviewBegin658'),e=sheet52.querySelector('#reviewEnd658'),day=sheet52.querySelector('#reviewEndDay658');
 if(!b||!e||!day)return {begin:time(punchBegin6433(p)),end:punchEndValue623(p),duration:punchEndValue623(p)?ccDuration648(time(punchBegin6433(p)),punchEndValue623(p)):null};
 const begin=b.value,end=e.value,autoB=roundPunch53(new Date(p.in)),autoE=roundPunchOut623(new Date(p.out));
 const bad=message=>({begin,end:'',duration:null,error:message});
 if(!clock620(begin)||!clock620(end)||![p.day,add(p.day,1)].includes(day.value))return bad('Bitte gültige Arbeitszeiten eingeben.');
 const begin6433=begin===time(autoB)&&iso(autoB)===p.day?undefined:p.day+'T'+begin;
 const end6433=end===time(autoE)&&day.value===iso(autoE)?undefined:day.value+'T'+end;
 const error=punchCorrectionError6433(p,begin6433,end6433);
 if(error)return bad(error);
 const candidate={...p,begin6433,end6433};
 if(!punchRange6433(candidate))return bad('Arbeitszeit muss innerhalb eines Arbeitstages unter 24 Stunden liegen.');
 return {begin,end,duration:ccDuration648(begin,end)};
}

function mountPunchReview658(p,line){
 const form=sheet52.querySelector('.punchReview541'),done=sheet52.querySelector('button.save');
 if(!form||!done)return;
 const [bf,lu,extra]=form.querySelectorAll('input,select,textarea');
 const range=el640('div','settings617 punchDay658'),date=el640('p','settingsHint611',dt(p.day).toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long',year:'numeric'}));range.append(date);
 const fields=section617(range,'Arbeitszeit');
 for(let i=timeButtons52.length-1;i>=0;i--)if(timeButtons52[i][0].dataset.punchTime6434!==undefined&&!timeButtons52[i][0].isConnected)timeButtons52.splice(i,1);
 function field(title,id,type,value){const row=el640('label','punchRow6434'),f=document.createElement('input');f.id=id;f.type=type;f.value=value;f.required=true;f.setAttribute('aria-label',title);row.append(iconLabel617(type==='date'?'calendar':'clock',title),f);fields.append(row);if(type==='time'){f.hidden=true;f.dataset.punchTime6434='';const b=el640('button','timeButton52');b.type='button';b.setAttribute('aria-label',title+' auswählen');b.setAttribute('aria-expanded','false');b.onclick=e=>{e.preventDefault();timePicker52(f)};row.append(b);timeButtons52.push([f,b])}return f}
 const begin=field('Arbeitsbeginn','reviewBegin658','time',time(punchBegin6433(p)));
 const end=field('Arbeitsende','reviewEnd658','time',time(punchEnd6433(p)));
 const day=field('Datum Arbeitsende','reviewEndDay658','date',iso(punchEnd6433(p)));day.min=p.day;day.max=add(p.day,1);
 const original=el640('details','punchOriginal658'),summary=el640('summary','','Originale Stempelzeiten');original.append(summary);
 for(const [label,raw] of [['Eingestempelt',p.in],['Ausgestempelt',p.out]]){const stamp=originalStamp6432(raw,p.day);if(stamp)original.append(el640('p','settingsHint611',label+': '+stamp.time+(stamp.date?' · '+stamp.date:'')))}
 range.append(original);line.replaceWith(range);syncTime52();
 button640(original,'Gerundete Stempelzeiten übernehmen',()=>{const a=roundPunch53(new Date(p.in)),b=roundPunchOut623(new Date(p.out));begin.value=time(a);end.value=time(b);day.value=iso(b);syncTime52();refresh()});
 // Duration-based breakfast/lunch/other pauses remain compatible with existing backups.
 const pauses=el640('div','settings617 punchPauses658'),pauseCard=section617(pauses,'Weitere Pausen nach Uhrzeit'),list=el640('div','pauseList658');pauseCard.append(list);
 button640(pauseCard,'+ Pause hinzufügen',()=>addPause());
 const hint=el640('p','settingsHint611','Zeitintervalle werden als zusätzliche Pausenminuten übernommen. Bestehende Pausen werden nicht automatisch ersetzt.');pauses.append(hint);form.after(pauses);
 const totals=el640('div','settingsCard611 punchTotals658'),gross=el640('strong'),pauseTotal=el640('strong');
 for(const [label,value] of [['Anwesenheit',gross],['Pause gesamt',pauseTotal]]){const row=el640('div','punchRow6434');row.append(el640('span','',label),value);totals.append(row)}pauses.after(totals);
 const status=el640('p','settingsHint611');status.setAttribute('role','status');totals.after(status);
 const rows=[];let baseExtra=Number(extra.value)||0;
 function addPause(){if(!rows.length)baseExtra=Number(extra.value)||0;const row=el640('div','pauseInterval658'),from=document.createElement('input'),to=document.createElement('input');for(const [input,label] of [[from,'Von'],[to,'Bis']]){input.type='time';input.required=true;input.setAttribute('aria-label',label+' – zusätzliche Pause');const l=el640('label','',label);l.append(input);row.append(l);input.addEventListener('input',refresh)}const remove=el640('button','','Entfernen');remove.type='button';remove.onclick=()=>{rows.splice(rows.findIndex(x=>x.row===row),1);row.remove();refresh()};row.append(remove);rows.push({row,from,to});list.append(row);refresh()}

 let updating=false;
 function refresh(){if(updating)return;updating=true;try{const r=punchReviewRange658(p),v=punchPauseMinutes658(r,rows.map(({from,to})=>[from.value,to.value]));if(rows.length){extra.readOnly=true;extra.value=String(baseExtra+(v.minutes??0))}else if(extra.readOnly){extra.readOnly=false;extra.value=String(baseExtra)}else baseExtra=Number(extra.value)||0;
 const pause=Number(bf.value)+Number(lu.value)+Number(extra.value);const error=v.error||(!extra.checkValidity()||!Number.isInteger(pause)||pause<0||pause>r.duration?'Pause darf nicht länger als die Anwesenheit sein.':'');
 gross.textContent=r.duration===null?'–':fmt(r.duration);pauseTotal.textContent=fmt(pause);status.textContent=error||'';done.disabled=!!error;
 // Notify existing balance, note and cost-centre renderers with the combined pause value.
 extra.dispatchEvent(new Event('input',{bubbles:true}));
 }finally{updating=false}}
 for(const f of [begin,end,day,bf,lu,extra])f.addEventListener('input',refresh);
 const save=done.onclick;done.onclick=()=>{refresh();if(done.disabled||state.punch53!==p)return;const r=punchReviewRange658(p),oldB=$('begin').value,oldE=$('end').value;$('begin').value=r.begin;$('end').value=r.end;try{return save()}finally{if(state.punch53===p){$('begin').value=oldB;$('end').value=oldE;syncTime52();preview()}}};
 const manual=[...sheet52.querySelectorAll('button')].find(b=>b.textContent==='Manuell bearbeiten');if(manual){const old=manual.onclick;manual.onclick=()=>{refresh();if(!done.disabled)return old()}};
 refresh();
}

function punchPauseMinutes658(range,intervals){
 if(range.duration===null)return {error:range.error||'Bitte gültige Arbeitszeit eingeben.'};
 const start=mins(range.begin),limit=start+range.duration,spans=[];
 for(const [from,to] of intervals){
  if(!clock620(from)||!clock620(to))return {error:'Bitte Beginn und Ende jeder zusätzlichen Pause angeben.'};
  if(from===to)return {error:'Eine Pause muss eine positive Dauer haben.'};
  let a=mins(from),b=mins(to);if(a<start)a+=1440;if(b<a)b+=1440;
  if(a<start||b>limit)return {error:'Pausen müssen innerhalb der Arbeitszeit liegen.'};
  spans.push([a,b]);
 }
 spans.sort((a,b)=>a[0]-b[0]);
 if(spans.some((x,i)=>i>0&&x[0]<spans[i-1][1]))return {error:'Zusätzliche Pausen dürfen sich nicht überschneiden.'};
 return {minutes:spans.reduce((n,[a,b])=>n+b-a,0)};
}
