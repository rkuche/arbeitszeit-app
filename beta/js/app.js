
'use strict';
// Shared modal queue. A confirmation never resolves true until the user explicitly accepts.
const dialogQueue603=[];
let dialogActive603=false;



const $=id=>document.getElementById(id),key='az-beta:arbeitszeit.v1',pad=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,nowDay=()=>iso(new Date()),dt=s=>new Date(s+'T12:00:00'),add=(s,n)=>{let d=dt(s);d.setDate(d.getDate()+n);return iso(d)},time=d=>pad(d.getHours())+':'+pad(d.getMinutes()),mins=s=>{let [h,m]=s.split(':').map(Number);return h*60+m},fmt=n=>{n=Math.round(n);return(n<0?'−':'')+Math.floor(Math.abs(n)/60)+':'+pad(Math.abs(n)%60)+' h'},signed=n=>(n>0?'+':'')+fmt(n);let state={entries:{},settings:{account:"2026-01-01",opening:0,region:'BB',weekly:39,dark:false},timer:null};try{let raw=localStorage.getItem(key);if(raw)state=JSON.parse(raw)}catch(e){notice603('Gespeicherte Daten konnten nicht gelesen werden.')}const regions={BW:'Baden-Württemberg',BY:'Bayern',BE:'Berlin',BB:'Brandenburg',HB:'Bremen',HH:'Hamburg',HE:'Hessen',MV:'Mecklenburg-Vorpommern',NI:'Niedersachsen',NW:'Nordrhein-Westfalen',RP:'Rheinland-Pfalz',SL:'Saarland',SN:'Sachsen',ST:'Sachsen-Anhalt',SH:'Schleswig-Holstein',TH:'Thüringen'};Object.entries(regions).forEach(([v,t])=>{let o=new Option(t,v);$('region').add(o)});
const statusNames={work:'Arbeit',vac:'Urlaub',sick:'Krank',free:'Frei',holiday:'Feiertag',comp:'Überstundenabbau'};
;  $('status').onchange=toggleFields;$('date').onchange=()=>loadEntry($('date').value);$('entry').onsubmit=e=>{e.preventDefault();let s=$('date').value,st=$('status').value,b=$('begin').value,en=$('end').value,p=+$('break').value;if(st==='work'){let d=mins(en)-mins(b);if(d<0)d+=1440;if(p>d)return notice603('Pause darf nicht länger als die Anwesenheit sein.')}if(st==='holiday'&&!holiday(s))return notice603('Für dieses Datum ist kein gesetzlicher Feiertag hinterlegt.');state.entries[s]={status:st,begin:b,end:en,break:p,breakfast:st==='work'?Number($('breakfast').value):0,lunch:st==='work'?Number($('lunch').value):0,note:$('note').value};save();$('month').value=s.slice(0,7);render();$('notice').textContent='✓ Eintrag gespeichert.'};$('remove').onclick=async()=>{if(await confirm603('Eintrag löschen?','Der ausgewählte Arbeitstag wird gelöscht. Das Zeitkonto wird neu berechnet.','Löschen','delete')){delete state.entries[$('date').value];save();loadEntry($('date').value);render()}};
$('saveSettings').onclick=()=>{let a=$('account').value,w=+$('weekly').value,o=+$('opening').value;if(!a||a<'1900-01-01'||a>nowDay()||!Number.isFinite(w)||w<0||w>168||!Number.isFinite(o))return notice603('Bitte gültige Einstellungen eingeben.');Object.assign(state.settings,{account:a,weekly:w,opening:o,region:$('region').value});save();render()};$('theme').onclick=()=>{const modes=['auto','light','dark'];state.settings.theme51=modes[(modes.indexOf(state.settings.theme51||'auto')+1)%3];save();applyTheme51()};$('month').onchange=()=>{if($('month').value)render()};$('prev').onclick=()=>shift(-1);$('next').onclick=()=>shift(1);
const csv=v=>'"'+String(v??'').replace(/^[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"';const decimal=n=>(n/60).toFixed(2).replace('.',',');$('export').onclick=()=>{let m=$('month').value,lines=[['Datum','Status','Beginn','Ende','Pause Minuten','Ist Stunden','Soll Stunden','Saldo Stunden','Notiz','Frühstück Minuten','Mittag Minuten']];for(let s of monthDays(m)){let e=state.entries[s];lines.push([s,label(s),e?.status==='work'?e.begin:'',e?.status==='work'?e.end:'',e?.status==='work'?e.break:'',e?decimal(actual(s)):'',decimal(target(s)),included(s)?decimal(actual(s)-target(s)):'',e?.note||'',e?.status==='work'?(e.breakfast??''):'',e?.status==='work'?(e.lunch??''):''])}download('Arbeitszeit-'+m+'.csv','\ufeff'+lines.map(r=>r.map((v,i)=>i>=4&&i<=7?'"'+String(v)+'"':csv(v)).join(';')).join('\r\n'),'text/csv;charset=utf-8')};$('backup').onclick=()=>download('Arbeitszeit-Beta-Sicherung-'+nowDay()+'.json',JSON.stringify(state,null,2),'application/json');$('restore').onclick=()=>$('file').click();$('file').onchange=async()=>{try{let s=JSON.parse(await $('file').files[0].text());if(!s.entries||!s.settings||!regions[s.settings.region]||!/^\d{4}-\d{2}-\d{2}$/.test(s.settings.account)||s.settings.account<'1900-01-01'||s.settings.account>nowDay()||!Number.isFinite(s.settings.weekly)||s.settings.weekly<0||s.settings.weekly>168||!Number.isFinite(s.settings.opening))throw Error();for(let [d,e] of Object.entries(s.entries)){if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Object.hasOwn(statusNames,e.status)||!/^\d{2}:\d{2}$/.test(e.begin)||!/^\d{2}:\d{2}$/.test(e.end)||!Number.isFinite(e.break)||e.break<0)throw Error()}if(!await confirm603('Datensicherung importieren?','Alle aktuellen Daten werden durch diese Sicherung ersetzt.','Ersetzen','warning'))return;s.timer=null;state=s;save();settings();loadEntry(nowDay());render()}catch(e){notice603('Ungültige Sicherungsdatei.')}finally{$('file').value=''}};

for(const id of ['breakfast','lunch','extra'])$(id).addEventListener('input',updateBreak);for(const id of ['begin','end','break'])$(id).addEventListener('input',preview);document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>page(b.dataset.page));page('dashboard');state.timer=null;
$('month').value=nowDay().slice(0,7);
// Version 4.2 extensions
const oldRender=render,oldSettings=settings,oldSaveSettings=$('saveSettings').onclick;

defaults();
const weekdays=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
for(let i of [1,2,3,4,5,6,0]){let l=document.createElement('label');l.textContent=weekdays[i]+' (Std:Min)';let x=document.createElement('input');x.type='time';x.id='day'+i;x.oninput=()=>{$('weekly').value=hhmm(Array.from({length:7},(_,j)=>mins($('day'+j).value||'00:00')).reduce((a,b)=>a+b,0))};l.append(x);$('daySettings').append(l)}
const hhmm=n=>pad(Math.floor(n/60))+':'+pad(n%60);const currentYear=()=>+nowDay().slice(0,4);





settings=function(){defaults();oldSettings();$('opening').value=signed(Math.round(state.settings.opening*60)).replace(' h','').replace('−','-');const selected=targetEditorDate622();$('effective').value=selected;showTargetDays621(selected);for(let k of ['stdStart','stdEnd','stdB','stdL'])$(k).value=state.settings[k];$('vacYear').value=$('vacYear').value||currentYear();showAllowance()};$('vacYear').onchange=showAllowance;
$('saveSettings').onclick=()=>{if(sub5==='targets')return saveTargets622();let a=$('account').value,o=parseSaldo($('opening').value),used=+$('vacUsed').value,y=+$('vacYear').value,al=$('vacAllowance').value,carry=+$('vacCarry').value;if(!a||a<'1900-01-01'||a>nowDay()||!Number.isFinite(o)||!Number.isInteger(2*(used))||used<0||used>366||!Number.isInteger(y)||y<1900||y>2200||!Number.isInteger(2*(carry))||carry<0||carry>366||(al!==''&&(!Number.isInteger(2*(+al))||+al<0||+al>366))||!$('stdStart').value||!$('stdEnd').value)return notice603('Bitte Einstellungen prüfen.');const activeDays=[...targetDays621(nowDay())];Object.assign(state.settings,{days:activeDays,weekly:activeDays.reduce((a,b)=>a+b,0)/60,account:a,opening:o,region:$('region').value,stdStart:$('stdStart').value,stdEnd:$('stdEnd').value,stdB:+$('stdB').value,stdL:+$('stdL').value});state.settings.vacYears[y]={allow:al===''?null:+al,carry,used,half24:$('vacHalf24').value==='1',half31:$('vacHalf31').value==='1'};save();settings();render();preview();notice603('Einstellungen gespeichert.');};



render=function(){defaults();oldRender();let m=$('month').value,y=+m.slice(0,4),v=vacation(y),cv=vacation(currentYear()),cm=sums(monthDays(nowDay().slice(0,7)));$('dashTotal').textContent=$('total').textContent;$('dashMonth').textContent='Aktueller Monat: '+signed(cm.a-cm.t);$('dashActual').textContent=fmt(cm.a);$('dashTarget').textContent=fmt(cm.t);$('dashVacation').textContent=cv.rest===null?'Festlegen':vacNum608(cv.rest)+' Tage';$('dashSick').textContent=cv.sick+' Tage';$('vacSummary').textContent=y+': '+vacNum608(v.used)+' genommen (inkl. Vorerfassung) · '+vacNum608(v.planned)+' geplant · '+(v.rest===null?'Jahresurlaub in Einstellungen festlegen':vacNum608(v.rest+v.planned)+' Tage Resturlaub · '+vacNum608(v.rest)+' Tage noch verplanbar');let cal=$('calendar');cal.replaceChildren();for(let d of ['Mo','Di','Mi','Do','Fr','Sa','So']){let e=document.createElement('small');e.textContent=d;cal.append(e)}for(let i=0;i<(dt(m+'-01').getDay()+6)%7;i++)cal.append(document.createElement('span'));for(let d of monthDays(m)){let b=document.createElement('button'),e=state.entries[d];b.className=(e?.status||(holiday(d)?'holiday':!target(d)?'free':d>=state.settings.account&&d<=nowDay()?'missing':''))+(d===nowDay()?' today':'');b.textContent=+d.slice(8);let sm=document.createElement('small');sm.textContent=e?.status==='work'?fmt(actual(d)):e?.status==='vac'&&vacationCost608(d)===0.5?'½ Urlaub':e?statusNames[e.status]:holiday(d)?'Feiertag':'';b.append(sm);b.title=label(d)+(e?.status==='vac'&&vacationCost608(d)===0.5?' · ½ Urlaubstag':'' );b.onclick=()=>{openEntry625(d,'edit')};cal.append(b)}let mon=add(nowDay(),-((dt(nowDay()).getDay()+6)%7)),week=Array.from({length:7},(_,i)=>add(mon,i));let ws=sums(week);bars($('weekBars'),week.map((d,i)=>({label:['Mo','Di','Mi','Do','Fr','Sa','So'][i],...sums([d])})));$('weekSum').textContent='Ist '+fmt(ws.a)+' · Soll '+fmt(ws.t)+' · Saldo '+signed(ws.a-ws.t);let year=Array.from({length:12},(_,i)=>({label:['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'][i],...sums(monthDays(y+'-'+pad(i+1)))}));bars($('yearBars'),year);let ya=year.reduce((n,i)=>n+i.a,0),yt=year.reduce((n,i)=>n+i.t,0);$('yearSum').textContent='Jahr '+y+': Ist '+fmt(ya)+' · Soll '+fmt(yt)+' · Saldo '+signed(ya-yt);calc()};

$('useStandard').onclick=standard;$('quickToday').onclick=()=>{loadEntry(nowDay());page('edit')};$('quickStandard').onclick=()=>{loadEntry(nowDay());standard();page('edit')};$('useFinish').onclick=()=>{if(!$('begin').value)return;let n=mins($('begin').value)+target($('date').value)+ +$('break').value;$('end').value=hhmm(n%1440);preview()};
$('planVac').onclick=async()=>{let a=$('vacFrom').value,b=$('vacTo').value;if(!a||!b||b<a||b>add(a,730))return notice603('Bitte gültigen Zeitraum (maximal zwei Jahre) auswählen.');let days=[];for(let d=a;d<=b;d=add(d,1))if(target(d)>0)days.push(d);if(!days.length)return notice603('Keine Soll-Arbeitstage im Zeitraum.');if(days.some(d=>manual().some(x=>x.kind==='comp'&&x.date===d)))return notice603('Zeitraum enthält manuelle Freizeitausgleichsbuchungen. Bitte zuerst im Zeitkonto prüfen.');let conflicts=days.filter(d=>state.entries[d]);if(!await confirm603('Urlaub eintragen?',vacDays608(days.reduce((n,d)=>n+vacationCost608(d),0))+' eintragen ('+days.length+' freie Soll-Arbeitstage). '+(conflicts.length?conflicts.length+' vorhandene Einträge werden ersetzt.':''),'Eintragen',conflicts.length?'warning':'normal'))return;for(let d of days)state.entries[d]={status:'vac',begin:state.settings.stdStart,end:state.settings.stdEnd,break:0,breakfast:0,lunch:0,note:''};save();render()};

// Version 4.2 – ledger, integer minutes
const ledgerKinds={credit:'Korrektur +',debit:'Korrektur −',pay:'Auszahlung',comp:'Stundenweiser Abbau'};







const previousRender42=render;render=function(){previousRender42();renderLedger()};
$('ledgerDate').value=nowDay();$('ledgerYear').value=currentYear();$('ledgerYear').oninput=renderLedger;
$('ledgerForm').onsubmit=e=>{e.preventDefault();let date=$('ledgerDate').value,kind=$('ledgerType').value,minutes=Math.round(parseSaldo($('ledgerAmount').value)*60),note=$('ledgerNote').value.trim();if(!date||date<state.settings.account||date>nowDay()||!Number.isSafeInteger(minutes)||minutes<=0||!note)return notice603('Bitte Datum innerhalb des Zeitkontos, positive Dauer (Std:Min) und Begründung eingeben.');if(kind==='comp'&&state.entries[date])return notice603('Für diesen Tag besteht bereits ein Zeiteintrag. Verkürzte Arbeitszeit oder ganztägigen Abbau dort erfassen, um Doppelbuchungen zu vermeiden.');state.ledger=[...manual(),{id:Date.now()+'-'+Math.random().toString(36).slice(2),date,kind,minutes,note}];save();$('ledgerAmount').value='';$('ledgerNote').value='';render()};
const previousEntry42=$('entry').onsubmit;$('entry').onsubmit=e=>{if(manual().some(x=>x.kind==='comp'&&x.date===$('date').value)){e.preventDefault();return notice603('Für diesen Tag existiert bereits eine manuelle Abbaubuchung. Bitte zuerst im Zeitkonto löschen.')}previousEntry42(e)};
$('moreSettings').onclick=()=>page('settingsPage');$('moreExport').onclick=()=>page('exportPage');$('fullComp').onclick=()=>{loadEntry(nowDay());$('status').value='comp';toggleFields();page('edit')};$('ledgerExport').onclick=()=>{let rows=[['Datum','Buchungsart','Minuten','Begründung'],[state.settings.account,'Überstundenübernahme',ledgerOpening(),state.settings.transferNote||''],...bookings().map(x=>[x.date,ledgerName(x),x.amount,x.note||''])];download('Zeitkonto.csv','\ufeff'+rows.map(r=>r.map((v,i)=>i===2?String(v):csv(v)).join(';')).join('\r\n'),'text/csv;charset=utf-8')};

// Version 4.3 – single opening balance, editable directly in ledger
for(let i=0;i<60;i++){const opt=document.createElement('option');opt.value=String(i);opt.textContent=pad(i);$('transferMinutes').append(opt)}



for(const id of ['transferHours','transferMinutes','transferSign'])$(id).oninput=transferPreview;
$('transferForm').onsubmit=async e=>{e.preventDefault();const date=$('transferDate').value,n=transferValue(),note=$('transferNote').value.trim();if(!date||date<'1900-01-01'||date>nowDay()||!Number.isSafeInteger(n))return notice603('Bitte gültigen Stichtag und Stunden/Minuten eingeben.');if(!await confirm603('Überstunden übernehmen?','Anfangssaldo durch '+signed(n)+' zum Tagesbeginn '+date+' ersetzen? Alle früheren Buchungen bleiben gespeichert, zählen aber nicht zum Zeitkonto.','Übernehmen','warning'))return;const old={account:state.settings.account,opening:state.settings.opening,transferNote:state.settings.transferNote};Object.assign(state.settings,{account:date,opening:n/60,transferNote:note});if(!save()){Object.assign(state.settings,old);return}settings();render();$('transferStatus').textContent='Übernahme gespeichert: '+signed(n)+' zum '+date};
const settings43=settings;settings=function(){settings43();loadTransfer()};
$('openTransfer').onclick=()=>{page('timeAccount');loadTransfer();$('transferPanel').scrollIntoView({block:'start'})};
$('calcDate').value=nowDay();$('calcStart').value=state.settings.stdStart;$('calcB').value=state.settings.stdB;$('calcL').value=state.settings.stdL;for(let id of ['calcDate','calcStart','calcB','calcL','calcExtra'])$(id).oninput=calc;$('calcDate').addEventListener('change',()=>{if(state.punch53)syncPunchCalc6433(state.punch53)});$('vacFrom').value=$('vacTo').value=nowDay();settings();loadEntry(nowDay());render();
// Service Worker registration is handled by the update panel below.


// Version 5.0: navigation only; original storage and accounting functions retained.
const icons5={home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',plus:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 10h18"/>',wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M21 10h-6a3 3 0 0 0 0 6h6"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',arrow:'<path d="M12 3v13m-5-5 5 5 5-5M4 20h16"/>',note:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',chart:'<path d="M4 3v17h17M8 15l4-5 4 3 5-7"/>'};
const icon5=k=>`<svg aria-hidden="true" viewBox="0 0 24 24">${icons5[k]||icons5.list}</svg>`;
const groups5={dashboard:{label:'Start',icon:'home',items:[['dash','Dashboard','home'],['week','Wochenübersicht','chart'],['finish','Feierabendrechner','clock'],['year','Jahresstatistik','chart']]},edit:{label:'Erfassen',icon:'plus',items:[['entry','Arbeitszeit erfassen','plus'],['quick','Schnelleingabe','clock'],['entries','Einträge bearbeiten','list'],['notes','Notizen','note']]},overview:{label:'Kalender',icon:'calendar',items:[['calendar','Monatskalender','calendar'],['vacation','Urlaubskonto','wallet'],['plan','Urlaubsplanung','calendar'],['sickness','Krankheitstage','list'],['holidays','Feiertage','calendar']]},timeAccount:{label:'Zeitkonto',icon:'wallet',items:[['balance','Kontoübersicht','wallet'],['transfer','Überstundenübernahme','arrow'],['comp','Überstundenabbau','clock'],['pay','Auszahlungen','wallet'],['correct','Korrekturbuchungen','note'],['history','Buchungsverlauf','list'],['development','Monatsentwicklung','chart']]},morePage:{label:'Mehr',icon:'menu',items:[['more','Übersicht','menu'],['general','Allgemeine Einstellungen','settings'],['targets','Sollarbeitszeiten','clock'],['standard','Standardarbeitszeiten','clock'],['vacsettings','Urlaubseinstellungen','calendar'],['export','Excel-Export','arrow'],['backup','Datensicherung','arrow'],['about','App-Informationen','note']]}};
const views5={};
const children5=id=>Array.from($(id).children);const heading5=(el,title)=>{let h=document.createElement('h2');h.textContent=title;el.prepend(h)};
let a5=children5('dashboard');makeView5('dashboard','dash',a5.slice(0,4));makeView5('dashboard','week',[a5[4]]);makeView5('dashboard','finish',[a5[5]]);
let b5=children5('overview');let month5=b5[0];month5.classList.add('sharedMonth');makeView5('overview','calendar',b5.slice(1,6));makeView5('overview','plan',[b5[6]]);makeView5('overview','year',[b5[7]]);makeView5('overview','entries',[b5[8]]);for(const id of ['vacation','sickness','holidays','notes']){const v=makeView5('overview',id);v.append(azTemplates.fragment('pages/calendar/'+id+'.html'))}
let c5=children5('edit');makeView5('edit','entry',c5);let quick5=makeView5('edit','quick');heading5(quick5,'Schnelleingabe');quick5.innerHTML+=azTemplates.html("pages/capture/quick.html");$('quick5std').onclick=()=>$('quickStandard').click();$('quick5today').onclick=()=>$('quickToday').click();
let d5=children5('timeAccount');makeView5('timeAccount','balance',d5.slice(0,4));makeView5('timeAccount','transfer',[d5[4]]);makeView5('timeAccount','manual',[d5[5]]);makeView5('timeAccount','development',[d5[6]]);makeView5('timeAccount','history',[d5[7]]);
let e5=children5('settingsPage');makeView5('settingsPage','general',[e5[0],e5[1],e5[4]]);makeView5('settingsPage','targets',[e5[2]]);let std5=e5[3],vf5=std5.querySelector('.fields'),vacFields5=document.createElement('div');vacFields5.className='fields';Array.from(vf5.children).slice(4).forEach(n=>vacFields5.append(n));std5.querySelector('h2').textContent='Standardarbeitszeiten';makeView5('settingsPage','standard',[std5]);let vv5=makeView5('settingsPage','vacsettings',[vacFields5]);heading5(vv5,'Urlaubseinstellungen');e5[5].classList.add('sharedSave');$('settingsPage').append(e5[5]);
let f5=children5('exportPage'),ex5=f5[1];let exp5=makeView5('exportPage','export',[f5[0],$('export')]);exp5.querySelector('h2').textContent='Excel-Export';let exportMonth5=document.createElement('input');exportMonth5.type='month';exportMonth5.value=$('month').value;let exportLabel5=document.createElement('label');exportLabel5.textContent='Exportmonat';exportLabel5.append(exportMonth5);exp5.insertBefore(exportLabel5,$('export'));exportMonth5.onchange=()=>{$('month').value=exportMonth5.value;render()};let backup5=makeView5('exportPage','backup',[$('backup'),$('restore'),$('file'),f5[2]]);heading5(backup5,'Datensicherung');ex5.remove();
let g5=children5('morePage');makeView5('morePage','more',g5);let about5=makeView5('morePage','about');heading5(about5,'Arbeitszeit Beta 6.5.0 Beta 8 – Bedienung & Navigation');about5.innerHTML+=azTemplates.html("pages/settings/about.html");
let header5=document.querySelector('header'),headTitle5=header5.querySelector('h1'),headSmall5=header5.querySelector('small'),actions5=document.createElement('div');actions5.className='headActions';actions5.append($('theme'));let menu5=document.createElement('button');menu5.id='menuToggle';menu5.textContent='☰ Menü';menu5.setAttribute('aria-expanded','false');menu5.setAttribute('aria-controls','drawer5');actions5.append(menu5);header5.append(actions5);
let backdrop5=document.createElement('div');backdrop5.className='drawerBackdrop';let drawer5=document.createElement('aside');drawer5.id='drawer5';drawer5.className='drawer';drawer5.setAttribute('role','dialog');drawer5.setAttribute('aria-modal','true');drawer5.setAttribute('aria-labelledby','drawerTitle5');drawer5.inert=true;drawer5.innerHTML=azTemplates.html("components/drawer.html");document.body.append(backdrop5,drawer5);
let group5='dashboard',sub5='dash',open5=false;


shortcuts5('dash','dashboard',['week','finish','year']);shortcuts5('balance','timeAccount',['transfer','comp','pay','correct','history','development']);shortcuts5('more','morePage',['general','targets','standard','vacsettings','export','backup','about']);

menu5.onclick=()=>toggle5(true);backdrop5.onclick=$('drawerClose5').onclick=()=>toggle5(false);document.addEventListener('keydown',e=>{if(!open5||document.querySelector('dialog[open]'))return;if(e.key==='Escape')toggle5(false);if(e.key==='Tab'){let a=Array.from(drawer5.querySelectorAll('button')).filter(b=>!b.hidden&&!b.disabled);if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0].focus()}}});
page=function(id){let mapping={dashboard:['dashboard','dash'],edit:['edit','entry'],overview:['overview','calendar'],timeAccount:['timeAccount','balance'],morePage:['morePage','more'],settingsPage:['morePage','general'],exportPage:['morePage','export']};if(mapping[id])navigate5(...mapping[id])};for(let b of document.querySelectorAll('nav button')){b.querySelector('span').innerHTML=icon5(groups5[b.dataset.page].icon);b.onclick=()=>page(b.dataset.page)}$('openTransfer').onclick=()=>{loadTransfer();navigate5('timeAccount','transfer')};

const renderBefore5=render;render=function(){renderBefore5();refresh5()};navigate5('dashboard','dash');


matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme51);applyTheme51();

// 5.2 presentation only; existing state, calculation and persistence functions retained.
const reduce52=matchMedia('(prefers-reduced-motion: reduce)');


const dashboard52=views5.dash.el, title52=dashboard52.querySelector('h2'), config52=make52('div','widgetConfig'), customize52=make52('button','','Anpassen');customize52.type='button';title52.replaceWith(config52);config52.append(title52,customize52);
const grid52=make52('div');grid52.id='widgetGrid';config52.after(grid52);
const items52=[['dashTotal','Zeitguthaben','wallet'],['dashActual','Iststunden','clock'],['dashTarget','Sollstunden','clock'],['dashVacation','Verplanbarer Urlaub','calendar'],['dashSick','Krankheit','calendar']].map(([id,label,ic])=>{let el=$(id).parentElement;el.classList.add('widget');el.dataset.widget=id;let symbol=make52('span','widgetIcon');symbol.innerHTML=icon5(ic);el.prepend(symbol);return {id,label,el}});let oldStats52=dashboard52.querySelector('.stats');if(oldStats52)oldStats52.remove();
const punchWidget541=make52('div','widget punchWidget541');punchWidget541.dataset.widget='punch541';punchWidget541.innerHTML=azTemplates.html("pages/dashboard/punch-widget.html");items52.push({id:'punch541',label:'Stempelfunktion',el:punchWidget541});
const newWidgetIds615=['ccToday615','ccActive615','hints615','activeWork616'];
for(const [id,label] of [['ccToday615','Kostenstellen heute'],['ccActive615','Aktive Kostenstelle mit Laufzeit'],['hints615','Intelligentes Hinweis-Widget'],['activeWork616','Aktive Arbeitszeit']]){const el=make52('div','widget dashWidget615');el.dataset.widget=id;el.hidden=true;items52.push({id,label,el})}
const prefsKey52='az-beta:arbeitszeit-widget-layout-52';let prefs52={order:items52.map(x=>x.id),hidden:[...newWidgetIds615]};try{let p=JSON.parse(localStorage.getItem(prefsKey52)||'null');if(p&&Array.isArray(p.order)&&Array.isArray(p.hidden)){prefs52.order=[...new Set([...p.order.filter(id=>items52.some(x=>x.id===id)),...prefs52.order])];prefs52.hidden=[...new Set([...p.hidden.filter(id=>items52.some(x=>x.id===id)),...newWidgetIds615.filter(id=>!p.order.includes(id))])]}}catch{}

widgets52();
greet52();setInterval(greet52,60000);
const sheet52=make52('dialog','sheet52');sheet52.setAttribute('aria-labelledby','sheetTitle52');document.body.append(sheet52);

sheet52.addEventListener('click',e=>{if(e.target===sheet52){let r=sheet52.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet52.close()}});
customize52.onclick=editWidgets52;
const timeButtons52=[];

for(let input of document.querySelectorAll('input[type=time]')){let b=make52('button','timeButton52');b.type='button';b.setAttribute('aria-label',input.closest('label').firstChild.textContent.trim()||'Uhrzeit auswählen');b.onclick=e=>{e.preventDefault();timePicker52(input)};input.after(b);input.hidden=true;timeButtons52.push([input,b])} // native input stays in the form as source of truth

const beforeRender52=render;render=function(){beforeRender52();sync52()};const beforeNav52=navigate5;navigate5=function(g,id){beforeNav52(g,id);sync52();let v=views5[['comp','pay','correct'].includes(id)?'manual':id]?.el;if(v&&!reduce52.matches){v.classList.remove('enter52');void v.offsetWidth;v.classList.add('enter52')}feedback52()};
const beforeLoad52=loadEntry;loadEntry=function(d){beforeLoad52(d);syncTime52()};const beforeStandard52=standard;standard=function(){beforeStandard52();syncTime52()};document.addEventListener('input',()=>queueMicrotask(syncTime52));document.addEventListener('change',()=>queueMicrotask(syncTime52));document.addEventListener('click',()=>queueMicrotask(syncTime52));
// Value-change animation never alters the underlying values.
let valueObserver52=new MutationObserver(records=>{let els=new Set();for(let r of records){let el=r.target.nodeType===1?r.target:r.target.parentElement;if(el?.matches('#widgetGrid b,#ledgerTotal,#previewTime'))els.add(el)}if(!reduce52.matches)for(let el of els)el.animate([{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'})});valueObserver52.observe(document.querySelector('main'),{subtree:true,childList:true,characterData:true});
// Swipe on existing calendar entries opens a reversible action sheet; no deletion without confirmation.
let help52=make52('p','swipeHelp','Tag antippen zum Bearbeiten');$('calendar').after(help52);
menu5.innerHTML=icon5('menu');menu5.setAttribute('aria-label','Untermenü öffnen');$('theme').setAttribute('aria-label','Erscheinungsbild wechseln');
compactTheme52();$('theme').addEventListener('click',()=>queueMicrotask(compactTheme52));
sync52();


// Month navigation: keep the original input as the single source of truth.
const monthInput522=$('month'),monthNav522=monthInput522.parentElement;
monthNav522.classList.add('monthNav522');monthInput522.hidden=true;
const monthTitle522=make52('button','monthTitle522');monthTitle522.type='button';monthTitle522.setAttribute('aria-expanded','false');monthTitle522.setAttribute('aria-haspopup','dialog');monthInput522.after(monthTitle522);
$('prev').setAttribute('aria-label','Vorheriger Monat');$('next').setAttribute('aria-label','Nächster Monat');

monthTitle522.onclick=()=>{
 const panel=openSheet52('Monat auswählen');monthTitle522.setAttribute('aria-expanded','true');
 const current=monthInput522.value||nowDay().slice(0,7);let year=Number(current.slice(0,4));
 const picker=el640('div','monthPicker658'),nav=el640('div','monthYear658'),prev=el640('button','','‹'),next=el640('button','','›'),title=el640('strong'),months=el640('div','monthGrid658');
 prev.type=next.type='button';prev.setAttribute('aria-label','Vorheriges Jahr');next.setAttribute('aria-label','Nächstes Jahr');title.setAttribute('aria-live','polite');nav.append(prev,title,next);picker.append(nav,months);panel.append(picker);
 const choose=value=>{monthInput522.value=value;monthInput522.dispatchEvent(new Event('change',{bubbles:true}));sheet52.close();feedback52()};
 const draw=()=>{title.textContent=String(year);prev.disabled=year<=1000;next.disabled=year>=9999;months.replaceChildren();for(let i=1;i<=12;i++){const value=year+'-'+pad(i),b=el640('button','',new Intl.DateTimeFormat('de-DE',{month:'short'}).format(new Date(2020,i-1,1)));b.type='button';b.setAttribute('aria-label',new Intl.DateTimeFormat('de-DE',{month:'long'}).format(new Date(2020,i-1,1))+' '+year);b.setAttribute('aria-pressed',String(value===current));b.onclick=()=>choose(value);months.append(b)}};
 prev.onclick=()=>{if(year>1000){year--;draw()}};next.onclick=()=>{if(year<9999){year++;draw()}};button640(picker,'Zum aktuellen Monat',()=>choose(nowDay().slice(0,7)));draw();panel.scrollTop=0;
};
sheet52.addEventListener('close',()=>monthTitle522.setAttribute('aria-expanded','false'));

const renderBefore522=render;render=function(){renderBefore522();syncMonth522()};syncMonth522();
// 5.3: optional punches, independent of manual entry.









const stampBox53=make52('div','stamp53');stampBox53.innerHTML=azTemplates.html("pages/capture/stamp.html"); $('entry').before(stampBox53);


$('stampIn53').onclick=async()=>{if(state.punch53)return;const d=new Date(),r=roundPunch53(d),day=iso(r);if(state.entries[day]&&!await confirm603('Stempelung beginnen?','Für diesen Tag gibt es bereits einen Eintrag. Der alte Eintrag bleibt bis zum Speichern erhalten.','Einstempeln','normal'))return;state.punch53={day,in:d.toISOString()};ccStart648(state.punch53);if(!save()){delete state.punch53;return}fillPunch53();feedback52()};
$('stampOut53').onclick=()=>{const p=state.punch53;if(!p||p.out)return;const d=new Date(),r=roundPunchOut623(d),b=punchBegin6433(p);if(d<new Date(p.in)||d-b>=86400000||r-roundPunch53(new Date(p.in))>=86400000)return notice603('Stempelzeit außerhalb eines Arbeitstages. Bitte manuell erfassen.');p.out=d.toISOString();if(!save()){delete p.out;return}fillPunch53();$('notice').textContent=!punchEndValue623(p)?'Keine gültige Arbeitszeit. Bitte Arbeitsbeginn oder Arbeitsende korrigieren.':'Ausstempeln erfasst. Bitte Pausen prüfen und Eintrag speichern.';feedback52()};
$('stampCancel53').onclick=async()=>{if(!state.punch53||!await confirm603('Stempelung verwerfen?','Die aktuellen Stempelzeiten gehen dabei verloren.','Verwerfen','warning'))return;delete state.punch53;save();loadEntry($('date').value);stampDisplay53()};
const oldLoad53=loadEntry;loadEntry=function(d){oldLoad53(d);const p=state.punch53;if(p?.day===d){$('status').value='work';$('begin').value=time(punchBegin6433(p));$('end').value=p.out?punchEndValue623(p):'';toggleFields();syncTime52()}stampDisplay53()};
const oldSubmit53=$('entry').onsubmit;$('entry').onsubmit=function(e){const p=state.punch53,d=$('date').value,previous=state.entries[d];if(p?.day===d&&!p.out){e.preventDefault();return notice603('Bitte zuerst ausstempeln oder die offene Stempelung verwerfen.')}if(p?.day===d&&p.out&&!$('end').value){e.preventDefault();return notice603('Bitte Arbeitsende manuell erfassen.')}if(p?.day===d&&$('status').value!=='work'){e.preventDefault();return notice603('Bitte die Stempelung verwerfen, bevor ein anderer Status gespeichert wird.')}oldSubmit53.call(this,e);if(state.entries[d]!==previous&&state.entries[d]){if(p?.day===d&&p.out){state.entries[d].punch53={in:p.in,out:p.out};delete state.punch53;save()}else if(previous?.punch53){state.entries[d].punch53=previous.punch53;save()}}stampDisplay53()};
const oldRender53=render;render=function(){oldRender53();stampDisplay53()};stampDisplay53();if(state.punch53)fillPunch53();

// 5.4: presentation settings only, independent from time records.
const designKey54='az-beta:arbeitszeit-design-54';
const defaults54={theme:state.settings.theme51||'auto',accent:'#007aff',bgLight:'#f2f2f7',bgDark:'#000000',cardLight:'#ffffff',cardDark:'#1c1c1e',gradient:false,gradientLight:'#dce5f5',gradientDark:'#202a40',radius:20,density:'normal',font:'normal',nav:'floating',navSize:54,navLabels:true,navIcons:true,glass:false,menuGlass:false,menuWidth:360,menuRadius:26,menuSide:'right',animation:true,icons:true,haptic:true,work:'#207a48',vac:'#007aff',sick:'#d93632',holiday:'#c08018',comp:'#8055bf',free:'#8e8e93',positive:'#207a48',negative:'#d93632'};
const options54={theme:['auto','light','dark'],density:['compact','normal','large'],font:['small','normal','large'],nav:['classic','floating','rounded'],menuSide:['right','left']};
const limits54={radius:[0,32],navSize:[44,76],menuWidth:[240,520],menuRadius:[0,32]};

let design54=clean54({}),profiles54=[];try{let p=JSON.parse(localStorage.getItem(designKey54)||'null');if(p){design54=clean54(p.design);profiles54=Array.isArray(p.profiles)?p.profiles.slice(0,100).filter(x=>typeof x?.name==='string').map(x=>({name:x.name.slice(0,60),design:clean54(x.design)})):[]}}catch{}
const presets54=[['Apple iOS',{}],['Dark Premium',{theme:'dark',accent:'#64a8ff',bgDark:'#101318',cardDark:'#20252d'}],['Liquid Glass',{theme:'light',accent:'#5856d6',bgLight:'#dce5f5',cardLight:'#f1f5fc',gradient:true,gradientLight:'#f2e8fa',glass:true,menuGlass:true,radius:24}],['Modern Petrol',{theme:'light',accent:'#176b64',bgLight:'#edf3f2'}],['Nordic',{theme:'light',accent:'#687c65',bgLight:'#f1eee8',cardLight:'#fcfaf6',radius:12}],['Graphite',{theme:'dark',accent:'#999da8',bgDark:'#18191b',cardDark:'#2c2c2e'}]];
const designView54=makeView5('morePage','appearance');icons5.palette604='<path d="M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 1-3.7 1.8 1.8 0 0 1 1-3.3h2a3 3 0 0 0 3-3c0-4.4-4-8-9-8Z"/><path d="M7 10h.1M10 6.8h.1M15 6.8h.1M18 10h.1"/>';icons5.widgets604='<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>';groups5.morePage.items.splice(1,0,['appearance','Design / Erscheinungsbild','palette604'],['widgets604','Dashboard anpassen','widgets604']);links5(views5.more.el.querySelector('.navlinks'),groups5.morePage.items.filter(x=>x[0]!=='more'),'morePage');
const control54={};let status54,profileSelect54;








designView54.append(make52('h2','','Erscheinungsbild'));status54=make52('p','');status54.setAttribute('role','status');designView54.append(status54);$('theme').classList.add('theme604');designView54.append($('theme'));
let preview54=make52('div','designPreview54');preview54.innerHTML=azTemplates.html("pages/settings/appearance-preview.html");designView54.append(preview54);
let p54=group54('Designprofile'),pg54=make52('div','designGrid54');p54.append(pg54);for(let [name,config] of presets54){let b=button54(pg54,name,()=>{design54=clean54({...defaults54,theme:'auto',...config});persist54()});b.style.borderTop='4px solid '+(config.accent||defaults54.accent)}
let a54=group54('Farben und Hintergrund');field54(a54,'theme','Erscheinungsbild','select',[['auto','Automatisch'],['light','Hell'],['dark','Dunkel']]);for(let [k,t] of [['accent','Akzentfarbe'],['bgLight','Hintergrund hell'],['bgDark','Hintergrund dunkel'],['cardLight','Karten hell'],['cardDark','Karten dunkel'],['gradientLight','Verlaufsfarbe hell'],['gradientDark','Verlaufsfarbe dunkel']])color54(a54,k,t);field54(a54,'gradient','Farbverlauf verwenden','checkbox');
let l54=group54('Layout und Schrift');field54(l54,'radius','Kartenrundung','range');field54(l54,'density','Abstände','select',[['compact','Kompakt'],['normal','Ausgewogen'],['large','Großzügig']]);field54(l54,'font','Schriftgröße','select',[['small','Klein'],['normal','Normal'],['large','Groß']]);field54(l54,'icons','Widget-Symbole anzeigen','checkbox');button54(l54,'Dashboard-Widgets anpassen',editWidgets52);
let n54=group54('Navigation');field54(n54,'nav','Navigationsleiste','select',[['classic','Klassisch'],['floating','Schwebend'],['rounded','Abgerundet']]);field54(n54,'navSize','Größe der Navigation','range');field54(n54,'navLabels','Beschriftungen anzeigen','checkbox');field54(n54,'navIcons','Symbole anzeigen','checkbox');field54(n54,'glass','Glaseffekt Navigation','checkbox');field54(n54,'menuSide','Menüposition','select',[['right','Rechts'],['left','Links']]);field54(n54,'menuWidth','Menübreite','range');field54(n54,'menuRadius','Menürundung','range');field54(n54,'menuGlass','Glaseffekt Menü','checkbox');for(const k of ['menuSide','menuWidth','menuRadius','menuGlass'])for(const input of control54[k])input.closest('label').hidden=true;
let s54=group54('Statusfarben');for(let [k,t] of [['work','Arbeit'],['vac','Urlaub'],['sick','Krankheit'],['holiday','Feiertag'],['comp','Zeitausgleich'],['free','Frei'],['positive','Plusstunden'],['negative','Minusstunden']])color54(s54,k,t);
let e54=group54('Effekte');field54(e54,'animation','Animationen','checkbox');field54(e54,'haptic','Haptisches Feedback (wenn unterstützt)','checkbox');
let own54=group54('Eigene Profile'),name54=make52('input');name54.placeholder='Profilname';name54.maxLength=60;own54.append(name54);profileSelect54=make52('select');profileSelect54.setAttribute('aria-label','Gespeicherte Profile');own54.append(profileSelect54);button54(own54,'Aktuelles Design speichern',async()=>{let n=name54.value.trim();if(!n)return notice603('Bitte einen Profilnamen eingeben.');let i=profiles54.findIndex(p=>p.name===n);if(i>=0){if(!await confirm603('Profil ersetzen?','Das vorhandene Designprofil wird überschrieben.','Ersetzen','warning'))return;profiles54[i].design={...design54}}else{if(profiles54.length>=100)return notice603('Maximal 100 Profile.');profiles54.push({name:n,design:{...design54}})}persist54();list54()});button54(own54,'Profil laden',()=>{if(profileSelect54.value==='')return;design54=clean54(profiles54[+profileSelect54.value].design);persist54()});button54(own54,'Profil löschen',async()=>{if(profileSelect54.value!==''&&await confirm603('Designprofil löschen?','Das ausgewählte gespeicherte Designprofil wird gelöscht.','Löschen','delete')){profiles54.splice(+profileSelect54.value,1);persist54();list54()}});
let io54=group54('Design sichern');button54(io54,'Design exportieren (JSON)',()=>{let a=make52('a');let url=URL.createObjectURL(new Blob([JSON.stringify({format:'arbeitszeit-design-54',design:design54,profiles:profiles54},null,2)],{type:'application/json'}));a.href=url;a.download='arbeitszeit-beta-design.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)});let file54=make52('input');file54.type='file';file54.accept='.json,application/json';file54.hidden=true;io54.append(file54);button54(io54,'Design importieren',()=>file54.click());file54.onchange=async()=>{try{let f=file54.files[0];if(!f)return;if(f.size>1000000)throw Error();let p=JSON.parse(await f.text());if(p.format!=='arbeitszeit-design-54'||!p.design)throw Error();if(!await confirm603('Design importieren?','Das aktuelle Design und die gespeicherten Designprofile werden ersetzt.','Ersetzen','warning'))return;design54=clean54(p.design);profiles54=Array.isArray(p.profiles)?p.profiles.slice(0,100).filter(x=>typeof x?.name==='string').map(x=>({name:x.name.slice(0,60),design:clean54(x.design)})):[];persist54();list54()}catch{notice603('Ungültige Designdatei.')}finally{file54.value=''}};button54(io54,'iOS-Standard wiederherstellen',async()=>{if(await confirm603('Design zurücksetzen?','Nur das aktive Design wird durch das iOS-Standarddesign ersetzt. Gespeicherte Profile bleiben erhalten.','Zurücksetzen','warning')){design54=clean54({...defaults54,theme:'auto'});persist54()}});
const oldFeedback54=feedback52;feedback52=function(){if(design54.haptic)oldFeedback54()};$('theme').onclick=()=>set54('theme',['auto','light','dark'][(['auto','light','dark'].indexOf(design54.theme)+1)%3]);matchMedia('(prefers-color-scheme: dark)').addEventListener('change',apply54);list54();apply54();


// 5.4.1 – dashboard uses the existing punch state and entry submission.

const displayBefore541=stampDisplay53;stampDisplay53=function(){displayBefore541();updatePunch541()};

$('punchAction541').onclick=()=>{const p=state.punch53;if(!p){$('stampIn53').click();updatePunch541();return}if(!p.out)$('stampOut53').click();if(state.punch53?.out)reviewPunch541();updatePunch541()};
updatePunch541();


// 6.0 – dashboard presentation, existing accounting untouched.
icons5.target6='<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>';
icons5.vac6='<path d="M12 21v-9M5 21h14M12 12C3 8 3 5 8 5c2 0 4 3 4 7Zm0 0c1-8 7-10 9-4-4-1-7 0-9 4Zm0 0c-2-8 2-12 5-9"/>';
icons5.sick6='<path d="M12 21S3 15 3 8a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 7-9 13-9 13Z"/><path d="M4 12h4l2-4 3 7 2-3h5"/>';
// 6.0.4: Widget editing is available from More and the existing design editor.
const links6={dashTotal:['timeAccount','balance','Zeitguthaben','wallet'],dashActual:['overview','calendar','Iststunden','clock'],dashTarget:['overview','calendar','Soll bis heute','target6'],dashVacation:['overview','vacation','Verplanbarer Urlaub','vac6'],dashSick:['overview','sickness','Krankheit im Jahr','sick6']};
for(const w of items52){const link=links6[w.id];if(!link)continue;w.el.querySelector('small').textContent=link[2];w.el.querySelector('.widgetIcon').innerHTML=icon5(link[3]);w.el.setAttribute('role','button');w.el.tabIndex=0;w.el.setAttribute('aria-label',link[2]+' öffnen');const go=()=>{if(link[0]==='overview'){ $('month').value=nowDay().slice(0,7);render(); }if(w.id==='dashVacation'&&$('dashVacation').textContent==='Festlegen')navigate5('morePage','vacsettings');else navigate5(link[0],link[1]);};w.el.onclick=go;w.el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}};}
// One-time layout migration: put quick stamp first; preserve other ordering and hidden choices.
try{if(!localStorage.getItem('az-beta:arbeitszeit-dashboard-6')){prefs52.order=['punch541',...prefs52.order.filter(x=>x!=='punch541')];widgets52();localStorage.setItem('az-beta:arbeitszeit-dashboard-6','1')}}catch{};
items52.sort((a,b)=>a.id==='punch541'?-1:b.id==='punch541'?1:0);

const navBefore6=navigate5;navigate5=function(g,id){navBefore6(g,id);header6();};const greetBefore6=greet52;greet52=function(){greetBefore6();header6();};setInterval(header6,60000);
const punchBefore6=updatePunch541;updatePunch541=function(){punchBefore6();if(!state.punch53){const info=$('punchStatus541');info.hidden=false;info.textContent='○ Noch nicht eingestempelt';}};
// 6.4.27: the document reserve depends on the fixed nav's size, never its
// viewport-relative position. iOS rubber-banding must not change scrollHeight.
const scrollRoot627=document.documentElement;
let navSpace627=0,keyboardSpace627=0,keyboardKey627='',spaceFrame627=0;






// Observe only the navigation, never main (whose padding is our output).
if(typeof ResizeObserver!=='undefined')new ResizeObserver(scheduleSpace627).observe(document.querySelector('nav'));
window.addEventListener('resize',scheduleSpace627);window.addEventListener('orientationchange',scheduleSpace627);window.addEventListener('pageshow',scheduleSpace627);
// No scroll listener: regular scrolling and elastic overscroll remain entirely native.
if(window.visualViewport)window.visualViewport.addEventListener('resize',()=>{if(editable627()||keyboardKey627)scheduleSpace627()});
document.addEventListener('visibilitychange',scheduleSpace627);document.addEventListener('focusin',scheduleSpace627);document.addEventListener('focusout',scheduleSpace627);
new MutationObserver(scheduleSpace627).observe(document.body,{attributes:true,attributeFilter:['data-design-nav','data-design-nav-labels','data-design-nav-icons']});
document.fonts?.ready.then(scheduleSpace627);space6();keyboard627();header6();updatePunch541();


// 6.0 – entry page presentation only; keep existing controls and handlers.
const entry6=$('entry'), entryView6=views5.entry.el, fieldList6=entry6.querySelector('.fields');
fieldList6.classList.add('entryList6');
const quickEntry6=$('useStandard').parentElement;quickEntry6.classList.add('entryQuick6');$('useStandard').textContent='Standardzeiten';$('useFinish').textContent='Soll-Feierabend';entryView6.insertBefore(stampBox53,quickEntry6);
const pauseSwitches6=[];
for(const [id,minutes,title] of [['breakfast',15,'Frühstück · 15 Min.'],['lunch',30,'Mittagspause · 30 Min.']]){const original=$(id),label=original.closest('label');label.firstChild.textContent=title;original.classList.add('pauseOriginal6');const sw=make52('input','pauseSwitch6');sw.type='checkbox';sw.setAttribute('role','switch');sw.setAttribute('aria-label',title);label.append(sw);sw.onchange=()=>{original.value=sw.checked?String(minutes):'0';original.dispatchEvent(new Event('input',{bubbles:true}));};pauseSwitches6.push([original,sw]);}
const breakLabel6=$('break').closest('label');breakLabel6.hidden=true;const sum6=make52('div','pauseSum6');sum6.setAttribute('role','status');breakLabel6.after(sum6);
const noteLabel6=$('note').closest('label'),noteWrap6=make52('details','note6');const noteTitle6=make52('summary','','Notiz hinzufügen / bearbeiten');noteWrap6.append(noteTitle6);noteLabel6.before(noteWrap6);noteWrap6.append(noteLabel6);
const previewBox6=$('previewTime').parentElement, oldBalance6=$('previewBalance'), netLabel6=previewBox6.querySelector('small');netLabel6.textContent='Netto / Gutschrift';const netBox6=make52('div'),saldoBox6=make52('div'),saldoValue6=make52('strong');saldoBox6.append(make52('small','','Tagessaldo'),saldoValue6);netBox6.append(netLabel6,$('previewTime'));previewBox6.prepend(netBox6,saldoBox6);
const entryStamp6=make52('button','primary');entryStamp6.type='button';stampBox53.querySelector('.quick').append(entryStamp6);$('stampIn53').hidden=true;$('stampOut53').hidden=true;
entryStamp6.onclick=()=>{const p=state.punch53;if(!p)$('stampIn53').click();else if(!p.out)$('stampOut53').click();else reviewPunch541();};

const beforePreview6=preview;
preview=function(){beforePreview6();entryPreview6()};for(const id of ['begin','end','break'])$(id).addEventListener('input',entryPreview6);
const entryLoad6=loadEntry;loadEntry=function(d){entryLoad6(d);noteWrap6.open=!!$('note').value;syncEntry6();entryPreview6()};
const entryStampDisplay6=stampDisplay53;stampDisplay53=function(){entryStampDisplay6();const p=state.punch53;if(p){$('stampInfo53').textContent=(p.out?'Ausgestempelt · Eintrag offen':'● Eingestempelt')+'\nBeginn: '+time(new Date(p.in))+' → '+time(punchBegin6433(p))+' Uhr'+(p.begin6433?' (korrigiert)':'')+(p.out?' · Ende: '+time(punchEnd6433(p))+' Uhr'+(p.end6433?' (korrigiert)':''):'');}syncEntry6();};
const entryNav6=navigate5;navigate5=function(g,id){entryNav6(g,id);document.body.classList.toggle('entry6',g==='edit'&&id==='entry');if(g==='edit'&&id==='entry'){syncEntry6();preview();}};
// Existing deletion and discard handlers already ask for confirmation.
stampDisplay53();preview();document.body.classList.toggle('entry6',group5==='edit'&&sub5==='entry');


// 6.0.2 – regroup existing entry fields without recreating controls or changing handlers.
const timeGroup602=make52('div','entryGroup602'),pauseGroup602=make52('div','entryGroup602');
const pauseHeading602=make52('div','pauseHeading602');pauseHeading602.append(make52('span','','PAUSEN'),sum6);
fieldList6.prepend(timeGroup602,pauseHeading602,pauseGroup602);
icons5.work602='<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18"/>';
icons5.coffee602='<path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5ZM17 9h2a3 3 0 0 1 0 6h-2M3 22h17M7 5V2M12 5V2"/>';
icons5.food602='<path d="M5 3v7a3 3 0 0 0 6 0V3M8 3v19M19 3c-4 3-4 8-4 11h4M19 3v19"/>';
for(const [id,icon,group,title] of [['date','calendar',timeGroup602,'Datum'],['status','work602',timeGroup602,'Status'],['begin','clock',timeGroup602,'Beginn'],['end','clock',timeGroup602,'Ende'],['breakfast','coffee602',pauseGroup602,'Frühstück · 15 Min.'],['lunch','food602',pauseGroup602,'Mittagspause · 30 Min.'],['extra','clock',pauseGroup602,'Weitere Pause (Min.)']]){
 const field=$(id),label=field.closest('label');
 for(const node of Array.from(label.childNodes))if(node.nodeType===3)node.remove();
 const titleEl=make52('span','entryLabel602');titleEl.innerHTML=icon5(icon);titleEl.append(document.createTextNode(title));label.prepend(titleEl);group.append(label);
}
noteTitle6.textContent='Notiz hinzufügen / bearbeiten';noteTitle6.insertAdjacentHTML('afterbegin',icon5('note'));

// Update handling: only caches are changed; no application storage is removed.
initPwaBeta4();


// 6.0.7 – reorganize calendar views and connect a range picker to the existing vacation form.
const calendarView607=views5.calendar.el,planView607=views5.plan.el,originalCalendar607=$('calendar'),legend607=calendarView607.querySelector('.legend'),stats607=calendarView607.querySelector('.stats');
const calendarCard607=make52('div','calCard607'),monthStats607=make52('div','monthStats607');
calendarView607.prepend(calendarCard607);calendarCard607.append(originalCalendar607,legend607);
monthStats607.append(make52('h2','','Monatsübersicht'),stats607,$('fulltarget'),$('ledgerMonthNote'));calendarView607.append(monthStats607);

legendItems607(legend607);
const planForm607=$('planVac').closest('.sub'),planCard607=make52('div','calCard607'),planCal607=make52('div','calendar'),planLegend607=make52('div','legend'),planHint607=make52('p','planHint607'),planHead607=make52('div','planHeader607'),planReset607=make52('button','planReset607','Auswahl löschen'),planRange607=make52('p','planRange607');
planCal607.id='vacCalendar607';planReset607.type='button';planHead607.append(make52('h2','','Zeitraum auswählen'),planReset607);planCard607.append(planHead607,planHint607,planCal607,planLegend607);planView607.prepend(planCard607);planForm607.classList.add('planFields607');planForm607.querySelector('h2').textContent='Urlaubszeitraum';$('planVac').parentElement.before(planRange607);planRange607.setAttribute('aria-live','polite');legendItems607(planLegend607,true);
const vacFrom607=$('vacFrom'),vacTo607=$('vacTo');let anchor607=null;


planReset607.onclick=()=>{anchor607=null;vacFrom607.value=vacTo607.value='';syncPlan607()};for(const field of [vacFrom607,vacTo607])field.addEventListener('input',()=>{anchor607=null;syncPlan607()});
const render607=render;render=function(){render607();syncPlan607()};const navigate607=navigate5;navigate5=function(g,id){navigate607(g,id);if(id==='plan')syncPlan607()};syncPlan607();

// 6.0.9: navigation and touch gestures only; no accounting or record migrations.
const gestureDefaults609={close:true,open:true,month:true,hold:true,outside:true,animation:true,back:true,forward:true};
const gestureKey609='az-beta:arbeitszeit-gestures-609';
let gesture609={...gestureDefaults609};try{const g=JSON.parse(localStorage.getItem(gestureKey609)||'null');for(const k of Object.keys(gesture609))if(typeof g?.[k]==='boolean')gesture609[k]=g[k]}catch{}
const drawerClose609=$('drawerClose5');drawerClose609.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const handle609=make52('div','gestureHandle609');handle609.setAttribute('aria-hidden','true');drawer5.prepend(handle609);
const gestureView609=makeView5('morePage','gestures609');gestureView609.append(azTemplates.fragment('pages/settings/gestures.html'));
const gestureSettings609=gestureView609.querySelector('.gestureSettings609');
const gestureLabels609={back:['Zurück wischen','Vom linken Rand nach rechts'],forward:['Vorwärts wischen','Vom rechten Rand nach links'],close:['Nach unten wischen','Dialoge schließen'],open:['Nach oben wischen','Menüseite der Navigation öffnen'],month:['Kalender wischen','Links: nächster Monat · rechts: vorheriger Monat'],hold:['Lange drücken','Tagesaktionen im Monatskalender'],outside:['Außerhalb antippen','Geöffnete Dialoge schließen'],animation:['Animationen bei Gesten','Bewegung beim Öffnen und Wechseln']};

for(const [k,[title,desc]] of Object.entries(gestureLabels609)){const label=make52('label'),text=make52('span','',title),check=make52('input');text.append(make52('small','',desc));check.type='checkbox';check.setAttribute('role','switch');check.setAttribute('aria-label',title);check.checked=gesture609[k];check.onchange=()=>{gesture609[k]=check.checked;try{localStorage.setItem(gestureKey609,JSON.stringify(gesture609))}catch{notice603('Gesteneinstellungen konnten nicht dauerhaft gespeichert werden.')}applyGestures609()};label.append(text,check);gestureSettings609.append(label)}
icons5.gestures609='<path d="M8 13V6a2 2 0 0 1 4 0v5-2a2 2 0 0 1 4 0v3a2 2 0 0 1 4 0v3c0 4-2 7-6 7h-2c-3 0-4-2-6-5l-2-3a2 2 0 0 1 3-2l1 1"/>';
groups5.morePage.items.splice(3,0,['gestures609','Gestensteuerung','gestures609']);links5(views5.more.el.querySelector('.navlinks'),groups5.morePage.items.filter(x=>x[0]!=='more'),'morePage');applyGestures609();
// Track editable fields separately from already persisted punches and records.
const draftGroups609={entry:['date','status','begin','end','breakfast','lunch','extra','note'],plan:['vacFrom','vacTo'],transfer:['transferDate','transferSign','transferHours','transferMinutes','transferNote'],manual:['ledgerDate','ledgerAmount','ledgerNote','ledgerType'],general:['account','opening','region','weekly'],targets:['effective',...Array.from({length:7},(_,i)=>'day'+i)],standard:['stdStart','stdEnd','stdB','stdL'],vacsettings:['vacAllowance','vacCarry','vacUsed','vacHalf24','vacHalf31']};
const snapshot609=k=>JSON.stringify((draftGroups609[k]||[]).map(id=>$(id)?.value));
const baseline609={};markClean609(...Object.keys(draftGroups609));
const draftKey609=id=>['comp','pay','correct'].includes(id)?'manual':id;
const dirty609=k=>Object.hasOwn(draftGroups609,k)&&baseline609[k]!==snapshot609(k);
const load609=loadEntry;loadEntry=function(...args){const r=load609(...args);markClean609('entry');return r};
const fill609=fillPunch53;fillPunch53=function(...args){const r=fill609(...args);markClean609('entry');return r};
const settings609=settings;settings=function(...args){const r=settings609(...args);markClean609('general','targets','standard','vacsettings','transfer');return r};
const allowance609=showAllowance;showAllowance=function(...args){const r=allowance609(...args);markClean609('vacsettings');return r};$('vacYear').onchange=showAllowance;
const transfer609=loadTransfer;loadTransfer=function(...args){const r=transfer609(...args);markClean609('transfer');return r};
const submit609=$('entry').onsubmit;$('entry').onsubmit=function(e){const day=$('date').value,prev=state.entries[day];const r=submit609.call(this,e);if(state.entries[day]&&state.entries[day]!==prev)markClean609('entry');return r};
const ledger609=$('ledgerForm').onsubmit;$('ledgerForm').onsubmit=function(e){const prev=state.ledger;const r=ledger609.call(this,e);if(state.ledger!==prev)markClean609('manual');return r};
const plan609=$('planVac').onclick;$('planVac').onclick=async function(e){const first=state.entries[$('vacFrom').value],before=JSON.stringify(state.entries);await plan609.call(this,e);if(before!==JSON.stringify(state.entries)||first!==state.entries[$('vacFrom').value])markClean609('plan')};
// App-local history: one entry per actual page transition; new navigation truncates forward history.
let navHistory609=[{g:group5,id:sub5}],navIndex609=0,navPending609=false;
const navigateBase609=navigate5;


navigate5=function(g,id){return guardNav609(g,id)};

// Keep drawer state separate from selected page when opening a different group's menu by swipe.
const toggleBase609=toggle5;toggle5=function(open,focus=true){if(open){$('drawerTitle5').textContent=groups5[group5].label;links5($('drawerList5'),groups5[group5].items,group5,true)}return toggleBase609(open,focus)};

// Snapshot temporary sheet controls after synchronous construction; never confirm a safety action by gesture.
const sheetBase609=openSheet52;let sheetInitial609='';const sheetValues609=()=>JSON.stringify([...sheet52.querySelectorAll('input,select,textarea,.wheel52')].map(el=>el.matches('.wheel52')?el.querySelector('.selected')?.textContent:el.type==='checkbox'?el.checked:el.value));
openSheet52=function(...args){const r=sheetBase609(...args);queueMicrotask(()=>{sheetInitial609=sheetValues609()});return r};
let sheetPending609=false;

backdrop5.onclick=()=>{if(gesture609.outside)toggle5(false)};
document.addEventListener('click',e=>{if(e.target===sheet52||e.target?.id==='dialog603'){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){e.stopImmediatePropagation();e.preventDefault();if(gesture609.outside){if(e.target===sheet52)closeSheet609();else e.target.close()}}}},true);
// Single-day actions remain available, including the original confirmed deletion path.

let touch609=null,holdTimer609=0,blockClick609=0;





document.addEventListener('touchstart',start609,{capture:true,passive:true});
document.addEventListener('touchmove',e=>{if(e.touches.length!==1){resetTouch609();return}const d=touchDelta609(e);if(!d)return;const {a,dx,dy}=d;if(Math.hypot(dx,dy)>12)clearTimeout(holdTimer609);if(a.held||action609(a,dx,dy,16)){if(e.cancelable)e.preventDefault()}},{capture:true,passive:false});
document.addEventListener('touchend',e=>{const d=touchDelta609(e);resetTouch609();if(!d)return;const {a,dx,dy}=d,act=action609(a,dx,dy,60);if(a.held){if(e.cancelable)e.preventDefault();blockClick609=Date.now()+450;return}if(!act)return;if(e.cancelable)e.preventDefault();blockClick609=Date.now()+350;if(act==='history')historyStep609(a.data);else if(act==='month')shift(dx<0?1:-1);else if(act==='open')openGroup609(a.data);else if(a.mode==='drawer')toggle5(false);else if(a.modal?.open){if(a.modal===sheet52)closeSheet609();else a.modal.close()}},{capture:true,passive:false});
document.addEventListener('touchcancel',resetTouch609,{capture:true,passive:true});
document.addEventListener('click',e=>{if(Date.now()<blockClick609&&e.detail!==0&&e.sourceCapabilities?.firesTouchEvents!==false){blockClick609=0;e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('contextmenu',e=>{if(gesture609.hold&&e.target.closest('#calendar button[data-date52]'))e.preventDefault()});

// 6.1.0: account UI, retain ledger kinds, minutes, cutoff and storage schema.
const accountView610=views5.balance.el, manualView610=views5.manual.el, transferView610=views5.transfer.el;
accountView610.querySelectorAll('.navlinks').forEach(el=>el.remove());
icons5.transfer610='<path d="M3 7h17l-4-4m4 4-4 4M21 17H4l4-4m-4 4 4 4"/>';
icons5.pay610='<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>';
icons5.correct610='<path d="M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-6 0v6"/>';
icons5.timer610='<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>';
for(const item of groups5.timeAccount.items){if(item[0]==='transfer')item[2]='transfer610';if(item[0]==='pay')item[2]='pay610';if(item[0]==='correct')item[2]='correct610';}



const form610=$('ledgerForm'),transferForm610=$('transferForm');form610.classList.add('accountForm610');transferForm610.classList.add('accountForm610');
for(const [id,title,k] of [['transferDate','Stichtag','calendar'],['transferSign','Buchungsart','transfer610'],['transferHours','Stunden','clock'],['transferMinutes','Minuten','timer610'],['ledgerDate','Datum','calendar'],['ledgerType','Buchungsart','transfer610']])accountLabel610($(id),title,k);
accountNote610('transferNote','Bemerkung');accountNote610('ledgerNote','Begründung');
const amount610=$('ledgerAmount'),oldLabel610=amount610.closest('label'),hour610=document.createElement('input'),minute610=document.createElement('select');
hour610.id='ledgerHours610';hour610.type='number';hour610.min='0';hour610.step='1';hour610.inputMode='numeric';hour610.placeholder='0';hour610.required=true;
minute610.id='ledgerMinutes610';for(let i=0;i<60;i++)minute610.add(new Option(pad(i),String(i)));
const hourLabel610=document.createElement('label'),minuteLabel610=document.createElement('label');hourLabel610.append(hour610);minuteLabel610.append(minute610);oldLabel610.before(hourLabel610,minuteLabel610);accountLabel610(hour610,'Stunden','clock');accountLabel610(minute610,'Minuten','timer610');oldLabel610.hidden=true;amount610.required=false;amount610.type='hidden';


loadAmount610();for(const el of [hour610,minute610])el.addEventListener('input',syncAmount610);
// Extend the existing draft tracker, without changing other groups.
draftGroups609.manual.push(hour610.id,minute610.id);markClean609('manual');
const hint610=form610.querySelector('p.muted');hint610.classList.add('accountHint610');const manualSubmit610=form610.querySelector('button[type=submit]');manualSubmit610.classList.add('primary');const preview610=make52('div','preview');preview610.setAttribute('aria-live','polite');const amountText610=make52('strong','','–');const nextText610=make52('strong','accountNext610','–');preview610.append(make52('small','','Buchungsbetrag'),amountText610,make52('small','accountNextLabel610','Neuer Gesamtsaldo'),nextText610);manualSubmit610.before(preview610);form610.append(hint610);const status610=make52('p');status610.id='ledgerStatus610';status610.setAttribute('role','status');manualSubmit610.after(status610);
const transferHint610=$('transferPanel').querySelector('p.muted');transferHint610.classList.add('accountHint610');transferHint610.textContent='Frühere Buchungen bleiben gespeichert, werden aber nicht erneut angerechnet. Einträge ab dem Stichtag zählen zusätzlich.';transferForm610.append(transferHint610);transferForm610.querySelector('button[type=submit]').textContent='Saldo übernehmen';
const transferNext610=make52('strong','accountNext610','–');$('transferPreview').parentElement.append(make52('small','accountNextLabel610','Neuer Gesamtsaldo'),transferNext610);





// Same date range and signs as bookings(), applied to a proposed opening date without mutating state.

const baseTransferPreview610=transferPreview;transferPreview=function(){baseTransferPreview610();const n=transferValue();tone610($('transferPreview'),n);accountAmount610(transferNext610,transferTotal610($('transferDate').value,n))};
for(const id of ['transferDate','transferHours','transferMinutes','transferSign'])$(id).oninput=transferPreview;
for(const id of ['ledgerDate','ledgerType'])$(id).addEventListener('input',manualPreview610);
const full610=$('fullComp');full610.innerHTML=icon5('calendar')+'<span>Ganztägigen Abbau erfassen</span><span aria-hidden="true">›</span>';
// Manual bookings require confirmation and a nonempty reason as before. Lock until dialog resolves.
let bookingPending610=false;
form610.onsubmit=async e=>{e.preventDefault();if(bookingPending610)return;syncAmount610();const x=manualData610();if(!x.valid||!x.note)return notice603('Bitte Datum innerhalb des Zeitkontos, positive Dauer und Begründung eingeben.');if(x.kind==='comp'&&state.entries[x.date])return notice603('Für diesen Tag besteht bereits ein Zeiteintrag. Verkürzte Arbeitszeit oder ganztägigen Abbau dort erfassen, um Doppelbuchungen zu vermeiden.');bookingPending610=true;manualSubmit610.disabled=true;try{
 const duplicate=manual().some(y=>y.date===x.date&&y.kind===x.kind&&y.minutes===x.minutes&&y.note===x.note);const label=ledgerKinds[x.kind];const msg=(duplicate?'Eine identische Buchung existiert bereits. Wirklich erneut buchen?\n\n':'')+label+' · '+dt(x.date).toLocaleDateString('de-DE')+'\nBetrag: '+signed(x.delta)+'\nNeuer Gesamtsaldo: '+signed(total610()+x.delta)+'\n'+x.note;
 if(!await confirm603('Buchung speichern?',msg,'Speichern',duplicate?'warning':'normal'))return;
 if(x.date<state.settings.account||x.date>nowDay()||(x.kind==='comp'&&state.entries[x.date]))return notice603('Die Buchungsgrundlage hat sich geändert. Bitte erneut prüfen.');
 const old=state.ledger;state.ledger=[...manual(),{id:Date.now()+'-'+Math.random().toString(36).slice(2),date:x.date,kind:x.kind,minutes:x.minutes,note:x.note}];if(!save()){state.ledger=old;return}amount610.value='';$('ledgerNote').value='';loadAmount610();markClean609('manual');render();status610.textContent='Gespeichert: '+signed(x.delta);
 }finally{bookingPending610=false;manualSubmit610.disabled=false}};
const submitTransfer610=transferForm610.onsubmit;let transferPending610=false;transferForm610.onsubmit=async function(e){e.preventDefault();if(transferPending610)return;transferPending610=true;const b=this.querySelector('button[type=submit]');b.disabled=true;try{await submitTransfer610.call(this,e)}finally{transferPending610=false;b.disabled=false;transferPreview()}};
// Keep overview and full history independent, using the same ledger rows and signs.
const hero610=accountView610.querySelector('.hero');hero610.classList.add('accountCard610','compactAccount647');hero610.prepend(accountIcon610('wallet'));$('ledgerStart').classList.add('accountHint610');
// 6.4.7: overview contains just the balance, its day equivalent and current monthly movement.
const monthRow647=make52('div','accountMonth647'),monthLabel647=make52('span','accountMonthLabel647','Veränderung im aktuellen Monat'),month610=make52('strong','accountMonthValue647','–');monthRow647.append(monthLabel647,month610);hero610.append(monthRow647);
const periods647=[['1M',1],['3M',3],['6M',6],['1J',12],['Alle',0]];
let period647='3M',selected647=null,series647=[];
const controls647=make52('div','accountPeriods647');controls647.setAttribute('role','group');controls647.setAttribute('aria-label','Zeitraum des Zeitkontos');
for(const [name] of periods647){const b=make52('button','accountPeriod647',name);b.type='button';b.dataset.period=name;b.onclick=()=>{period647=name;selected647=null;drawAccount647(bookings())};controls647.append(b)}
const chart647=document.createElementNS('http://www.w3.org/2000/svg','svg');chart647.setAttribute('viewBox','0 0 320 158');chart647.setAttribute('role','img');chart647.setAttribute('tabindex','0');chart647.setAttribute('aria-label','Zeitkontoverlauf. Mit Pfeiltasten oder Antippen Tagesstand auswählen.');chart647.classList.add('accountChart647');
const point647=make52('small','accountPoint647');point647.setAttribute('aria-live','polite');
hero610.append(controls647,chart647,point647);
const free647=make52('div','accountCard610 accountFree647'),freeRow647=make52('div','accountFreeRow647'),freeText647=make52('div','accountFreeText647'),freeLabel647=make52('small','','Möglicher Freizeitausgleich');freeText647.append(freeLabel647,$('ledgerDays'));freeRow647.append(accountIcon610('calendar'),freeText647);free647.append(freeRow647,make52('small','accountFreeHint647','Berechnet anhand deiner durchschnittlichen Sollarbeitszeit.'));hero610.after(free647);




chart647.addEventListener('click',e=>{if(!series647.length)return;const rect=chart647.getBoundingClientRect(),x=(e.clientX-rect.left)*320/rect.width;const p=series647.reduce((a,b)=>Math.abs(a.x-x)<=Math.abs(b.x-x)?a:b);selected647=p.date;drawAccount647(bookings())});
chart647.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||!series647.length)return;e.preventDefault();const i=series647.findIndex(p=>p.date===selected647),index=i<0?series647.length-1:i;selected647=series647[e.key==='Home'?0:e.key==='End'?series647.length-1:Math.max(0,Math.min(series647.length-1,index+(e.key==='ArrowLeft'?-1:1)))].date;drawAccount647(bookings())});

// Keep the full cumulative breakdown available on the existing development page (not filtered by year).
const detail647=make52('div','accountDetails647'),detailTitle647=make52('h3','accountSection610','Seit Kontobeginn');detail647.append(detailTitle647,$('ledgerStats'),$('ledgerStart'));views5.development.el.append(detail647);
for(const k of ['history','development'])views5[k].el.querySelector('.sub').classList.add('accountHistory610');

const renderLedger610=renderLedger;renderLedger=function(){renderLedger610();decorateAccount610()};$('ledgerYear').oninput=renderLedger;
const commitBase610=commitNav609;commitNav609=function(g,id,index=null){const from=draftKey609(sub5),changed=g!==group5||id!==sub5;if(changed&&from==='manual'&&dirty609('manual')){amount610.value='';$('ledgerNote').value='';$('ledgerDate').value=nowDay();loadAmount610();markClean609('manual')}if(changed&&from==='transfer'&&dirty609('transfer'))loadTransfer();const result=commitBase610(g,id,index);document.body.classList.toggle('account610',group5==='timeAccount');if(group5==='timeAccount')apply54();if(result&&draftKey609(sub5)==='manual'){hint610.textContent=sub5==='comp'?'Bereits berücksichtigten Freizeitausgleich nicht doppelt buchen.':sub5==='pay'?'Ausgezahlte Stunden werden vom Zeitguthaben abgezogen.':'Korrekturbuchungen erhöhen oder verringern den Saldo entsprechend der Buchungsart.';status610.textContent='';$('ledgerDate').min=state.settings.account;$('ledgerDate').max=nowDay();manualPreview610()}if(result&&sub5==='transfer')transferPreview();return result};
// Preserve the dedicated link for full-day compensation; use existing entry screen.
$('openTransfer').onclick=()=>navigate5('timeAccount','transfer');
decorateAccount610();

// 6.1.1 – presentation only: retain all existing controls, handlers, storage and settings semantics.

const settingIcons611={account:'calendar',opening:'wallet',region:'settings',weekly:'clock',effective:'calendar',stdStart:'clock',stdEnd:'clock',stdB:'clock',stdL:'clock',vacYear:'calendar',vacAllowance:'calendar',vacCarry:'transfer610',vacUsed:'calendar',vacHalf24:'calendar',vacHalf31:'calendar'};
for(const label of document.querySelectorAll('#settingsPage label')){const control=label.querySelector('input,select');if(control)settingsLabel611(label,settingIcons611[control.id]||'clock')}
for(const el of document.querySelectorAll('#settingsPage .fields,#settingsPage .days'))el.classList.add('settingsCard611');
// The date used for new target profiles sits in its own row, not inside the explanatory paragraph.
const effective611=$('effective').closest('label'),effectiveHint611=effective611.parentElement;effective611.remove();const effectiveCard611=make52('div','settingsCard611');effectiveCard611.append(effective611);effectiveHint611.after(effectiveCard611);
// Keep the shared save button; give all existing hints the same typography.
for(const el of document.querySelectorAll('#settingsPage .subview p'))el.classList.add('settingsHint611');
const vacHint611=views5.vacsettings.el.querySelector('.vacRule608');if(vacHint611)views5.vacsettings.el.append(vacHint611);
const more611=views5.more.el;more611.querySelector('.quick').hidden=true; // duplicate shortcuts; all destinations remain in the settings list
for(const l of designView54.querySelectorAll('.designField54')){settingsLabel611(l,l.querySelector('input[type=color]')?'palette604':'settings');if(l.querySelector('input[type=color]'))l.classList.add('settingsColor611');const c=l.querySelector('input[type=checkbox]');if(c)c.setAttribute('role','switch')}
status54.classList.add('settingsHint611');
// About: keep version heading visible in its own information card.
const aboutCard611=make52('div','settingsCard611');for(const node of [...about5.children])if(!node.classList.contains('updatePanel601'))aboutCard611.append(node);about5.prepend(aboutCard611);aboutCard611.style.paddingBlock='14px';
for(const p of aboutCard611.querySelectorAll('p'))p.classList.add('settingsHint611');
const exportView611=views5.export.el;const exportCard611=make52('div','settingsCard611');settingsLabel611(exportLabel5,'calendar');exportCard611.append(exportLabel5);exportView611.insertBefore(exportCard611,$('export'));
const backupView611=views5.backup.el,backupCard611=make52('div','settingsCard611');backupView611.prepend(backupCard611);for(const [id,ic] of [['backup','arrow'],['restore','transfer610']]){const b=$(id);const text=b.textContent;b.replaceChildren();b.innerHTML=icon5(ic);b.append(document.createTextNode(text));b.classList.add('settingsAction611');backupCard611.append(b)}for(const p of backupView611.querySelectorAll('p'))p.classList.add('settingsHint611');
const settingsCommit611=commitNav609;commitNav609=function(...args){const result=settingsCommit611(...args);document.body.classList.toggle('settings611',['settingsPage','morePage','exportPage'].includes(views5[draftKey609(sub5)]?.section));return result};

// 6.2.0 – portable, complete local backups. Never writes personal data to a server.
const backupFormat620='meine-arbeitszeit-backup', backupMeta620='az-beta:arbeitszeit-backup-status-620';
const backupKeys620=[key,designKey54,prefsKey52,gestureKey609,'az-beta:arbeitszeit-dashboard-6'];
const object620=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const date620=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(+dt(v))&&iso(dt(v))===v;
const clock620=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const nonneg620=v=>Number.isFinite(v)&&v>=0;
const days620=v=>Array.isArray(v)&&v.length===7&&v.every(n=>Number.isInteger(n)&&n>=0&&n<1440);
const ensure620=(ok,message)=>{if(!ok)throw new Error(message)};





const backupStatusCard620=make52('div','settingsCard611 backupStatus620'), backupStatusTitle620=make52('strong','','Lokale Datensicherung'), backupStatusText620=make52('p',''),backupCount620=make52('small','');
backupStatusCard620.append(backupStatusTitle620,backupStatusText620,backupCount620);backupView611.prepend(backupStatusCard620);
const backupInfo620=backupView611.querySelector('p.settingsHint611');if(backupInfo620)backupInfo620.textContent='Speichere die JSON-Datei in einem Ordner außerhalb des Browsers, z. B. unter „Auf meinem iPhone“ oder „Downloads“. Die Datei enthält persönliche Daten und ist nicht verschlüsselt. Keine Cloud-Anbindung.';





labelBackup620($('backup'),'arrow','Vollständiges Backup herunterladen');labelBackup620($('restore'),'transfer610','Backup wiederherstellen');
$('backup').onclick=()=>{try{downloadBackup620(backupFile620())}catch(e){notice603('Export konnte nicht gestartet werden.')}};
const shareBackup620=make52('button','settingsAction611');shareBackup620.type='button';labelBackup620(shareBackup620,'arrow','In Dateien speichern / teilen');backupCard611.insertBefore(shareBackup620,$('backup'));

shareBackup620.hidden=!canShareBackup620();
shareBackup620.onclick=async()=>{try{const file=backupFile620();if(!canShareBackup620())return downloadBackup620(file);await navigator.share({files:[file],title:'Arbeitszeit-Beta-Sicherung'});logBackup620('share')}catch(e){if(e.name!=='AbortError')notice603('Teilen nicht möglich. Bitte die Download-Funktion verwenden.')}};
let restoring620=false;
$('file').onchange=async()=>{if(restoring620)return;const f=$('file').files[0];if(!f)return;restoring620=true;try{
 ensure620(f.size<=20*1024*1024,'Die Sicherungsdatei ist zu groß (maximal 20 MB).');const parsed=parseBackup620(await f.text());
 const n=Object.keys(parsed.data.state.entries).length,detail=parsed.createdAt?'Sicherung vom '+new Date(parsed.createdAt).toLocaleString('de-DE')+'. ':'';
 if(!await confirm603('Backup in Beta wiederherstellen?',detail+n+' Tageseinträge in der Testversion. '+(parsed.full?'Arbeitszeitdaten und sämtliche persönlichen Einstellungen':'Arbeitszeitdaten und Grundeinstellungen (Design und Gesten bleiben erhalten)')+' werden ersetzt. Ungespeicherte Eingaben gehen verloren. Bitte vorher ein Backup des aktuellen Stands speichern.','Wiederherstellen','warning'))return;
 restoreBackup620(parsed);
 }catch(e){notice603('Wiederherstellung nicht durchgeführt: '+(e instanceof SyntaxError?'Ungültige JSON-Datei.':e.message))}finally{restoring620=false;$('file').value=''}};
const backupNav620=commitNav609;commitNav609=function(...args){const r=backupNav620(...args);if(sub5==='backup')updateBackup620();return r};updateBackup620();


// 6.2.2: the effective date sets the start of the displayed weekly schedule.
// Date changes must never silently load different hours or mark the draft as saved.

const targetHint621=make52('p','settingsHint611','Die angezeigten Wochenstunden werden ab dem gewählten Datum gespeichert. Ein späteres Sollzeitprofil bleibt bestehen.');
const targetPeriod622=make52('p','settingsHint611');targetPeriod622.setAttribute('aria-live','polite');
const loadTarget622=make52('button','', 'Vorhandene Sollzeiten für dieses Datum laden');loadTarget622.type='button';loadTarget622.style.width='100%';
effectiveCard611.after(targetHint621,targetPeriod622,loadTarget622);

$('effective').addEventListener('input',updateTargetHint622);$('effective').addEventListener('change',updateTargetHint622);
loadTarget622.onclick=async()=>{const d=$('effective').value;if(!date620(d))return;if(dirty609('targets')&&!await confirm603('Sollzeiten laden?','Die angezeigten Wochenstunden werden durch das am gewählten Datum gültige Profil ersetzt. Gespeicherte Profile bleiben unverändert.','Laden','normal'))return;showTargetDays621(d);syncTime52();updateTargetHint622();};
const settings622=settings;settings=function(...args){const r=settings622(...args);syncTime52();updateTargetHint622();return r};
updateTargetHint622();
// 6.2.5 – separate current-day capture from calendar editing. Keep the stored schema.
const entrySave625=entry6.querySelector('.save');
const entryCancel625=make52('button','entryCancel625','Bearbeitung abbrechen');entryCancel625.type='button';$('remove').before(entryCancel625);
const entryBack625=make52('button','entryBack625','‹');entryBack625.type='button';entryBack625.setAttribute('aria-label','Zurück');entryBack625.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';headTitle5.before(entryBack625);entryBack625.hidden=true;
const toast625=make52('div','entryToast625');toast625.setAttribute('role','status');toast625.setAttribute('aria-live','polite');toast625.hidden=true;document.body.append(toast625);
let entryContext625=null,entryBusy625=false,entryOpening625=false,toastTimer625;
const origin625=()=>({g:group5,id:sub5,month:$('month').value,index:navIndex609});
const defaultOrigin625=()=>({g:'dashboard',id:'dash',month:$('month').value,index:null});



const header625=header6;header6=function(){header625();syncMode625()};



// Restore dates as well as page identity when navigating backward or forward.
const commit625=commitNav609;commitNav609=function(g,id,index=null){const from=sub5,prior=origin625();const r=commit625(g,id,index);if(!r)return r;
 if(id==='entry'&&!entryOpening625){const item=index!==null?navHistory609[index]?.entry625:null;const day=item?.day||liveDay625();entryContext625=item?{...item,mode:mode625(day,item.mode)}:{day,mode:mode625(day,'live'),origin:from==='entry'?defaultOrigin625():prior};loadEntry(day);remember625()}
 if(id!=='entry')entryContext625=null;syncMode625();return r;};
const navigate625=navigate5;navigate5=function(g,id){if(g==='edit'&&id==='entry')return openEntry625(liveDay625(),'live');return navigate625(g,id)};
// Date changes must not discard a different day's draft before asking.
$('date').onchange=async()=>{const d=$('date').value,previous=entryContext625?.day;if(!previous){if(date620(d))loadEntry(d);return} $('date').value=previous;if(d===previous||!date620(d))return;await openEntry625(d,d===nowDay()?'live':'edit')};


entryCancel625.onclick=entryBack625.onclick=cancel625;
// Save the day and punch metadata together, only navigate after a successful write.

// Domain validation handles active sections; hidden controls must not suppress submit.
$('entry').noValidate=true;
$('entry').onsubmit=e=>{e.preventDefault();if(sub5!=='entry')return;if(tripOpen6423)return msg640('Bitte die offene Fahrt zuerst übernehmen oder abbrechen.');try{return submitEntry625(e)}catch(err){console.error(err);return msg640('Eintrag konnte nicht gespeichert werden. Bitte Angaben prüfen.')}};
$('remove').onclick=async()=>{if(entryBusy625)return;const d=$('date').value,previous=state.entries[d];if(!previous)return;entryBusy625=true;entrySave625.disabled=true;try{if(!await confirm603('Eintrag löschen?','Der ausgewählte Arbeitstag wird gelöscht. Das Zeitkonto wird neu berechnet. Eine laufende Stempelung bleibt erhalten.','Löschen','delete'))return;delete state.entries[d];if(!save()){state.entries[d]=previous;return}exitEntry625('Eintrag gelöscht',false,true)}finally{entryBusy625=false;syncMode625()}};
$('stampCancel53').onclick=async()=>{if(entryBusy625||!state.punch53)return;entryBusy625=true;try{if(!await confirm603('Stempelung verwerfen?','Die aktuellen Stempelzeiten gehen dabei verloren.','Verwerfen','warning'))return;const p=state.punch53;delete state.punch53;if(!save()){state.punch53=p;return}loadEntry(nowDay());if(entryContext625){entryContext625.day=nowDay();entryContext625.mode=mode625(nowDay(),'live');remember625()}stampDisplay53();syncMode625()}finally{entryBusy625=false;syncMode625()}};
const fill625=fillPunch53;fillPunch53=function(...args){const r=fill625(...args);if(sub5==='entry'&&state.punch53&&entryContext625){entryContext625.day=state.punch53.day;entryContext625.mode='live';remember625();syncMode625()}return r};
const stamp625=stampDisplay53;stampDisplay53=function(){stamp625();syncMode625()};
$('quickToday').onclick=()=>openEntry625(liveDay625(),'live');$('quickStandard').onclick=()=>openEntry625(nowDay(),'live',standard);$('fullComp').onclick=()=>openEntry625(nowDay(),'edit',()=>{$('status').value='comp';toggleFields()});
entryStamp6.onclick=()=>{const p=state.punch53;if(!p)$('stampIn53').click();else if(!p.out){$('stampOut53').click();if(state.punch53?.out)reviewPunch541()}else reviewPunch541()};
syncMode625();


// 6.3.0 – explicitly opt in to device-local shortcut writes. Never send the key to a server.
const shortcutKey630='az-beta:arbeitszeit-shortcut-key-630';
const shortcutBase630='webapp://'+location.host+new URL('./',location.href).pathname;
const shortcutActions630=Object.freeze({test:['Parameter testen','settings'], 'stamp-in':['Einstempeln','clock'], 'stamp-out':['Ausstempeln','clock'], entry:['Arbeitszeit erfassen','plus','edit','entry'], finish:['Feierabendrechner','clock','dashboard','finish'], balance:['Zeitkonto','wallet','timeAccount','balance'], calendar:['Monatskalender','calendar','overview','calendar'], vacation:['Urlaubsplanung','calendar','overview','plan'], backup:['Datensicherung','arrow','morePage','backup'], dashboard:['Startseite','home','dashboard','dash']});
const installed630=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const isWrite630=a=>a==='stamp-in'||a==='stamp-out';


const shortcutView630=makeView5('morePage','shortcuts630');
icons5.shortcuts630='<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>';
groups5.morePage.items.splice(groups5.morePage.items.findIndex(x=>x[0]==='backup'),0,['shortcuts630','Kurzbefehle','shortcuts630']);
links5(views5.more.el.querySelector('.navlinks'),groups5.morePage.items.filter(x=>x[0]!=='more'),'morePage');

const testCard630=shortcutCard630('Verbindung testen');
const testState630=make52('p','','Noch kein Aktionslink empfangen.');testState630.setAttribute('role','status');testState630.setAttribute('aria-live','polite');testCard630.append(testState630,make52('p','','In Apple Kurzbefehle die Aktion „URL“ und danach „URLs öffnen“ hinzufügen. Zuerst beide Testlinks ausprobieren.'));
const control630=shortcutCard630('Stempeln per Kurzbefehl');
const enableText630=make52('p');const enable630=make52('button','primary');enable630.type='button';control630.append(enableText630,enable630);
control630.append(make52('p','','Stempellinks enthalten einen persönlichen Geräteschlüssel. Nicht teilen. Bei Deaktivierung werden die alten Links ungültig. Der Schlüssel wird nicht ins Backup übernommen.'));
const actionCard630=shortcutCard630('Aktionslinks');
const linkRows630=[];

addLink630(testCard630,'test');addLink630(testCard630,'test',true);
for(const a of Object.keys(shortcutActions630))if(a!=='test')addLink630(actionCard630,a);
shortcutView630.append(make52('p','settingsHint611','Alle Links öffnen die installierte App, sofern iOS sie samt Parametern weitergibt. Im normalen Browser werden keine Kurzbefehlsaktionen ausgeführt. Ausstempeln öffnet die gewohnte Arbeitszeitkontrolle; endgültig gespeichert wird erst nach deiner Bestätigung.'));

enable630.onclick=async()=>{if(!installed630())return;try{if(key630()){localStorage.removeItem(shortcutKey630)}else{if(!await confirm603('Stempellinks freigeben?','Ein Aufruf des persönlichen Links kann ohne weitere Rückfrage ein- oder ausstempeln. Teile diese Links nicht mit anderen Personen.','Freigeben','normal'))return;const bytes=new Uint8Array(24);crypto.getRandomValues(bytes);localStorage.setItem(shortcutKey630,Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join(''))}refreshShortcut630()}catch{notice603('Freigabe konnte nicht gespeichert werden.')}};
const shortcutCommit630=commitNav609;commitNav609=function(...args){const r=shortcutCommit630(...args);if(sub5==='shortcuts630')refreshShortcut630();return r};refreshShortcut630();
let actionBusy630=false;
// Remove the action before dispatch, so reload, service-worker update and Back cannot replay it.







window.addEventListener('hashchange',handleAction630);window.addEventListener('popstate',handleAction630);window.addEventListener('pageshow',handleAction630);document.addEventListener('visibilitychange',handleAction630);setTimeout(handleAction630,0);

// 6.4.2 – local work routes, expenses and reports. No network or new storage key.
const receiptLimit640=256*1024,receiptTotal640=768*1024;

const transport640={car:'Eigener / überlass. Pkw',company:'Betriebswagen (ohne Ansatz)',moto:'Motorrad',bike:'Fahrrad',bus:'ÖPNV',walk:'Zu Fuß',other:'Sonstiges'};
const categories640=['Arbeitsmittel','Arbeitskleidung','Fortbildung','Gewerkschaft','Homeoffice','Verpflegung','Dienstreise','ÖPNV / Arbeitsweg','Sonstiges'];
const money640=n=>new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(n/100);
const num640=n=>Number(n).toLocaleString('de-DE',{maximumFractionDigits:2});
const tax640=()=>state.tax640||{places:[],expenses:[]};
const uid640=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const clone640=x=>JSON.parse(JSON.stringify(x));




const baseCheck640=checkState620;checkState620=function(s){baseCheck640(s);for(const e of Object.values(s.entries))ensure620(e.commute640==null||validRoute640(e.commute640),'Ungültiger Arbeitsweg.');if(s.tax640!=null){const t=s.tax640;ensure620(object620(t)&&Array.isArray(t.places)&&Array.isArray(t.expenses),'Ungültige Werbungskosten.');ensure620(t.places.every(p=>object620(p)&&typeof p.id==='string'&&date620(p.from)&&typeof p.standard==='boolean'&&typeof p.auto==='boolean'&&validRoute640(snapshotRoute640(p))),'Ungültige Arbeitsorte.');ensure620(t.expenses.every(e=>object620(e)&&typeof e.id==='string'&&date620(e.date)&&categories640.includes(e.category)&&typeof e.note==='string'&&Number.isSafeInteger(e.cents)&&e.cents>=0&&Number.isSafeInteger(e.reimb)&&e.reimb>=0&&e.reimb<=e.cents&&Number.isFinite(e.km)&&e.km>=0&&typeof e.receipt==='string'),'Ungültige Ausgaben.')}};










const routesView640=makeView5('morePage','routes640'),expenseView640=makeView5('morePage','expenses640'),taxView640=makeView5('morePage','tax640'),statsView640=makeView5('dashboard','stats640');
groups5.dashboard.items.push(['stats640','Auswertungen','chart']);groups5.morePage.items.splice(1,0,['tax640','Werbungskosten & Fahrten','wallet'],['routes640','Arbeitsorte & Standardweg','arrow'],['expenses640','Ausgaben & Dienstreisen','note']);
links5(views5.more.el.querySelector('.navlinks'),groups5.morePage.items.filter(x=>x[0]!=='more'),'morePage');
// Highlight the number, not the status background. Keeps range selection and status visible.

for(const legend of [legend607,planLegend607]){let l=el640('span','calLegend607');l.append(el640('span','todayLegend640'),document.createTextNode('Heute'));legend.append(l)}
const plan640=syncPlan607;syncPlan607=function(){plan640();today640()};
// Profiles are dated snapshots. Previous days are never silently recalculated.
const rc640=card640(routesView640,'Arbeitsort hinterlegen');
const pId640=field640(rc640,'Profil','pId640','text',[['','Neues Profil']]);
const pName640=field640(rc640,'Bezeichnung','pName640');pName640.maxLength=120;
const pFrom640=field640(rc640,'Gültig ab','pFrom640','date');
const pKm640=field640(rc640,'Einfache Entfernung (km)','pKm640','number');pKm640.min=0;pKm640.max=2000;pKm640.step='0.1';
const pTransport640=field640(rc640,'Verkehrsmittel','pTransport640','text',selectOpts640(transport640));
const pFirst640=field640(rc640,'Erste Tätigkeitsstätte','pFirst640','text',[['1','Ja'],['0','Nein']]);
const pStandard640=field640(rc640,'Standard ab diesem Datum','pStandard640','text',[['1','Ja'],['0','Nein']]);
const pAuto640=field640(rc640,'Automatisch übernehmen','pAuto640','text',[['1','Ja'],['0','Nein']]);
const profileList640=card640(routesView640,'Gespeicherte Arbeitsorte');


pId640.onchange=()=>loadProfile640(pId640.value);
button640(rc640,'Arbeitsort speichern',async()=>{if(!pName640.value.trim()||!date620(pFrom640.value)||pKm640.value===''||!pKm640.checkValidity())return msg640('Bitte Arbeitsort, Datum und Entfernung angeben.');const p={id:pId640.value||uid640(),name:pName640.value.trim(),from:pFrom640.value,km:+pKm640.value,transport:pTransport640.value,first:pFirst640.value==='1',standard:pStandard640.value==='1',auto:pAuto640.value==='1'};const t=clone640(tax640());if(p.standard&&t.places.some(x=>x.id!==p.id&&x.standard&&x.from===p.from))return msg640('Für dieses Datum existiert bereits ein Standardprofil. Bitte dieses bearbeiten.');t.places=t.places.filter(x=>x.id!==p.id).concat(p);if(writeTax640(t)){refreshProfiles640();loadProfile640(p.id);success640('Arbeitsort gespeichert')}},true);
button640(rc640,'Ausgewähltes Profil löschen',async()=>{if(!pId640.value)return;if(!await confirm603('Arbeitsort löschen?','Bereits gespeicherte Fahrten bleiben unverändert.','Löschen','delete'))return;const t=clone640(tax640());t.places=t.places.filter(x=>x.id!==pId640.value);if(writeTax640(t)){refreshProfiles640();loadProfile640();success640('Arbeitsort gelöscht')}});
hint640(rc640,'Bei einem neuen Wohnort oder Arbeitsweg ein neues Profil mit Gültigkeitsdatum anlegen. Nur ein Standard je Datum. Ein neuer Standard mit deaktivierter Automatik beendet die automatische Übernahme ab diesem Datum.');
const retro640=card640(routesView640,'Vergangene Arbeitstage ergänzen');const retroFrom640=field640(retro640,'Von','retroFrom640','date'),retroTo640=field640(retro640,'Bis','retroTo640','date');retroFrom640.value=nowDay().slice(0,4)+'-01-01';retroTo640.value=nowDay();
const retroProfile641=field640(retro640,'Ersatzprofil für ältere Tage','retroProfile641','text',[['','Kein Ersatzprofil']]);
hint640(retro640,'Gültige Standardwege werden nach Datum übernommen. Für Tage ohne gültigen Standardweg kannst du ausdrücklich ein gespeichertes Ersatzprofil wählen. Die automatische Übernahme für neue Tage bleibt unverändert.');
const retroInfo641=el640('p','hint640');retroInfo641.setAttribute('role','status');retro640.append(retroInfo641);
let retroChoice641=null,retroBusy641=false;


retroProfile641.onchange=()=>{retroChoice641=retroProfile641.value;refreshRetro641()};retroFrom640.onchange=retroTo640.onchange=refreshRetro641;
const retroButton641=button640(retro640,'Fehlende Fahrten ergänzen',async()=>{if(retroBusy641)return;const plan=planRetro641();if(!plan)return msg640('Bitte gültigen Zeitraum bis heute wählen.');if(!plan.rows.length)return msg640(plan.missing.length?'Für '+plan.missing.length+' Arbeitstage fehlt ein gültiger Standardweg. Bitte Ersatzprofil auswählen oder Arbeitsort mit passendem Gültigkeitsdatum speichern.':'Keine fehlenden Fahrten im gewählten Zeitraum. Nur gespeicherte Arbeitstage ohne Fahrtangabe werden ergänzt.');retroBusy641=true;retroButton641.disabled=true;try{const info=plan.rows.length+' Arbeitstage vom '+plan.a+' bis '+plan.b+' erhalten einen Arbeitsweg.'+(plan.fallbackCount?' Davon '+plan.fallbackCount+' mit Ersatzprofil „'+plan.fallback.name+'“ ('+num640(plan.fallback.km)+' km einfach), auch vor dessen Gültigkeitsdatum.':'')+(plan.missing.length?' '+plan.missing.length+' Tage ohne Profil bleiben offen.':'')+' Bitte nur bestätigen, wenn du tatsächlich vor Ort warst. Homeoffice, keine Fahrt und vorhandene Fahrten bleiben unverändert.';if(!await confirm603('Arbeitswege ergänzen?',info,'Ergänzen','normal'))return;const prev=[];for(const {d,e,route} of plan.rows){if(state.entries[d]!==e||e.status!=='work'||(e.commute640&&e.commute640.mode!=='unset'))continue;prev.push([d,e]);state.entries[d]={...e,commute640:route}}if(!prev.length)return msg640('Keine unveränderten Arbeitstage zum Ergänzen vorhanden.');if(!save()){for(const [d,e] of prev)state.entries[d]=e;return}updateReports640();success640(prev.length+' Arbeitswege ergänzt')}finally{retroBusy641=false;retroButton641.disabled=false;refreshRetro641()}},true);
// One snapshot per work entry; explicit no-trip and home-office survive subsequent edits.
// 6.4.5: display-only switch state, existing route/trip values remain the source of truth.


// 6.4.25 – a nested choice page uses the same draft, never persists independently.
Object.assign(icons5,{pin6425:'<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',bus6425:'<rect x="4" y="3" width="16" height="16" rx="3"/><path d="M4 13h16M8 19v2m8-2v2M8 16h.1m8 0h.1M7 6h10v4H7z"/>',bike6425:'<circle cx="5" cy="17" r="4"/><circle cx="19" cy="17" r="4"/><path d="m5 17 5-9 5 9H5m14 0-5-12h3M8 8h4"/>',walk6425:'<circle cx="13" cy="4" r="2"/><path d="m7 21 5-8 4 3v5M5 11l5-3 3 4 5 1M10 8l-1 6"/>',none6425:'<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>'});





const entryRoute640=routeFields640($('entry'),'entryRoute640');entryRoute640.c.remove();entrySave625.before(entryRoute640.c);


draftGroups609.entry.push('entryRoute640Mode','entryRoute640Place','entryRoute640Km','entryRoute640Transport','entryRoute640First','entryRoute640Legs');
const load640=loadEntry;loadEntry=function(d){const r=load640(d);syncEntryRoute640(d);return r};
$('status').addEventListener('change',()=>{entryRoute640.c.hidden=$('status').value!=='work'});
const toggle640=toggleFields;toggleFields=function(){const r=toggle640();entryRoute640.c.hidden=$('status').value!=='work';return r};
// Hook the single atomic save in submitEntry625, not a second write after navigation.
let routePending640=null;
const save640=save;save=function(){if(routePending640){const {d,route}=routePending640;if(state.entries[d]?.status==='work')state.entries[d].commute640=route;routePending640=null}return save640()};
const submit640=submitEntry625;submitEntry625=function(e){let route;try{route=$('status').value==='work'?entryRoute640.get():null}catch(err){msg640(err.message);return false}routePending640={d:$('date').value,route};try{return submit640(e)}finally{routePending640=null}};
// Stamp review has a route summary and editable selection; existing save handler consumes it.
const review640=reviewPunch541;reviewPunch541=function(){const r=review640();if(!sheet52.open||!state.punch53?.out)return r;const done=sheet52.querySelector('button.save');if(!done)return r;const ui=routeFields640(sheet52,'reviewRoute640');ui.c.remove();done.before(ui.c);const d=state.punch53.day;ui.set(routeForDay640(d),d);const original=done.onclick;done.onclick=()=>{try{entryRoute640.set(ui.get(),d)}catch(e){return msg640(e.message)}original()};const manualButton=Array.from(sheet52.querySelectorAll('button')).find(b=>b.textContent==='Manuell bearbeiten');if(manualButton){const old=manualButton.onclick;manualButton.onclick=()=>{let route;try{route=ui.get()}catch(e){return msg640(e.message)}old();setTimeout(()=>{if(sub5==='entry'&&$('date').value===d)entryRoute640.set(route,d)},0)}}return r};
// Manual expense ledger (amount is documented, not certified deductible).
const ec640=card640(expenseView640,'Ausgabe / Dienstreise');const eId640=field640(ec640,'Buchung','eId640','text',[['','Neue Ausgabe']]);const eDate640=field640(ec640,'Datum','eDate640','date');const eCat640=field640(ec640,'Kategorie','eCat640','text',categories640.map(x=>[x,x]));const eNote640=field640(ec640,'Beschreibung','eNote640');const eAmount640=field640(ec640,'Betrag (€)','eAmount640','number');const eReimb640=field640(ec640,'Erstattung (€)','eReimb640','number');const eKm640=field640(ec640,'Dienstreise: gefahrene km','eKm640','number');const eReceipt640=field640(ec640,'Beleg / Dateiname','eReceipt640');for(const f of [eAmount640,eReimb640,eKm640]){f.min=0;f.step='0.01';f.max='1000000'}
const eFile640=field640(ec640,'Belegdatei (optional)','eFile640','file');eFile640.accept='application/pdf,image/jpeg,image/png,image/webp';const eDrop640=field640(ec640,'Gespeicherten Beleg entfernen','eDrop640','text',[['0','Nein'],['1','Ja']]);const expenseList640=card640(expenseView640,'Erfasste Ausgaben');




eId640.onchange=()=>loadExpense640(eId640.value);
button640(ec640,'Ausgabe speichern',async()=>{if(!date620(eDate640.value)||eDate640.value>nowDay()||!eNote640.value.trim()||eAmount640.value===''||![eAmount640,eReimb640,eKm640].every(f=>f.checkValidity())||+eReimb640.value>+eAmount640.value)return msg640('Bitte Datum, Beschreibung und gültige Beträge eingeben.');const e={id:eId640.value||uid640(),date:eDate640.value,category:eCat640.value,note:eNote640.value.trim(),cents:Math.round(+eAmount640.value*100),reimb:Math.round(+eReimb640.value*100),km:+eKm640.value,receipt:eReceipt640.value.trim()};try{const attachment=eFile640.files[0]?await readReceipt640(eFile640.files[0]):eDrop640.value==='1'?null:tax640().expenses.find(x=>x.id===e.id)?.attachment;if(attachment){e.attachment=attachment;if(!e.receipt)e.receipt=attachment.name}}catch(err){return msg640(err.message||'Beleg konnte nicht gelesen werden.')}if(!await confirm603('Ausgabe speichern?',e.note+' · '+money640(e.cents-e.reimb)+' nach Erstattung.','Speichern','normal'))return;const t=clone640(tax640());t.expenses=t.expenses.filter(x=>x.id!==e.id).concat(e);if(t.expenses.reduce((n,x)=>n+(x.attachment?.size||0),0)>receiptTotal640)return msg640('Belegspeicher voll (768 KiB). Bitte Belege separat ablegen.');if(writeTax640(t)){refreshExpenses640();loadExpense640(e.id);success640('Ausgabe gespeichert')}},true);
button640(ec640,'Ausgewählte Ausgabe löschen',async()=>{if(!eId640.value)return;if(!await confirm603('Ausgabe löschen?','Die Buchung wird aus der Auswertung entfernt.','Löschen','delete'))return;const t=clone640(tax640());t.expenses=t.expenses.filter(x=>x.id!==eId640.value);if(writeTax640(t)){refreshExpenses640();loadExpense640();success640('Ausgabe gelöscht')}});
hint640(ec640,'Belege optional lokal anhängen (PDF/JPG/PNG/WebP, 256 KiB pro Datei, insgesamt 768 KiB). Größere Belege separat ablegen und Dateiname erfassen. Belege sind im JSON-Backup enthalten. Dienstreisekilometer dokumentieren, Betrag selbst eintragen. Keine automatische steuerliche Anerkennung oder Homeoffice-Pauschale.');
// Year-based commuting calculation: integer full kilometres, half for one-way only, cap non-car portion.


const tc640=card640(taxView640,'Steuerjahr');const taxYear640=field640(tc640,'Jahr','taxYear640','number');taxYear640.min=1900;taxYear640.max=2100;taxYear640.step=1;taxYear640.value=nowDay().slice(0,4);const taxBody640=card640(taxView640,'Jahresübersicht');const companyBody642=card640(taxView640,'Betriebswagen · separat');



taxYear640.oninput=refreshTax640;

button640(tc640,'Steuerjahr als CSV exportieren',()=>{if(!validYear640())return;const t=taxReport640(taxYear640.value);csv640('Werbungskosten-'+taxYear640.value+'.csv',[['Datum','Kategorie','Beschreibung','Entfernung km','Strecken','Verkehrsmittel','Erste Tätigkeitsstätte','Betrag EUR','Erstattung EUR','Beleg'],...t.journeys.map(r=>[r.d,'Arbeitsweg',r.place,r.km,r.legs,transport640[r.transport],r.first?'Ja':'Nein',r.cents===null?'':num640(r.cents/100),'','']),...serviceReport643(taxYear640.value).car.map(r=>[r.d,'Dienstfahrt',r.from+' → '+r.to+(r.purpose?' · '+r.purpose:''),tripKm643(r),'gefahrene km','Eigener Pkw','Nein',num640(gross643(r)/100),num640(r.refund/100),'']),...t.expenses.map(e=>[e.date,e.category,e.note,e.km,'','','',num640(e.cents/100),num640(e.reimb/100),e.receipt]),['','Jahressumme','Dienstfahrten nach Erstattung','','','','',num640(serviceReport643(taxYear640.value).net/100),'',''],['','Jahressumme','Entfernungspauschale nach Höchstbetrag','','','','',(+taxYear640.value>=2021&&+taxYear640.value<=2026)?num640(t.allowance/100):'','',''],['','Jahressumme','Weitere dokumentierte Ausgaben netto','','','','',num640(t.net/100),'','']])});
// Reports reuse existing included(), target(), actual(), bookings() and holiday rules.
const sc640=card640(statsView640,'Auswertungszeitraum');const period640=field640(sc640,'Zeitraum','period640','text',[['week','Woche'],['month','Monat'],['quarter','Quartal'],['year','Jahr'],['custom','Frei']]);period640.value='month';const statsFrom640=field640(sc640,'Von','statsFrom640','date'),statsTo640=field640(sc640,'Bis','statsTo640','date');const statsBody640=card640(statsView640,'Arbeitszeitauswertung');




period640.onchange=periodDates640;for(const f of [statsFrom640,statsTo640])f.onchange=()=>{period640.value='custom';refreshStats640()};
button640(sc640,'Arbeitszeitbericht als CSV',()=>{const a=statsFrom640.value,b=statsTo640.value;if(!date620(a)||!date620(b)||a>b||b>add(a,3660))return;const s=statsData640(a,b);csv640('Arbeitszeit-'+a+'-'+b+'.csv',[['Datum','Status','Beginn','Ende','Pause Minuten','Ist h','Soll h','Saldo h','Arbeitsort','Entfernung km'],...s.ds.map(d=>{const e=state.entries[d];return [d,label(d),e?.status==='work'?e.begin:'',e?.status==='work'?e.end:'',e?.break??'',included(d)?decimal(actual(d)):'',decimal(target(d)),included(d)?decimal(actual(d)-target(d)):'',e?.commute640?.place||'',e?.commute640?.km??'']})])});
// Common offline PDF output; keep optional OS/browser printing separate.
const print640=el640('div','print640');document.body.append(print640);
const statsPdf650=button640(sc640,'Als PDF exportieren',()=>{const a=statsFrom640.value,b=statsTo640.value;if(!date620(a)||!date620(b)||a>b||b>add(a,3660))return msg640('Bitte gültigen Zeitraum wählen.');const content=el640('div');const overview=statsOverview6414.cloneNode(true);overview.querySelectorAll('.reportLinks6414').forEach(x=>x.remove());content.append(overview,statsBody640.cloneNode(true));const list=card640(content,'Arbeitszeitnachweis');for(const d of statsData640(a,b).ds){const e=state.entries[d];line640(list,d+' · '+label(d)+(e?.status==='work'?' · '+e.begin+'–'+e.end+' · Pause '+e.break+' min':''),included(d)?fmt(actual(d))+' / '+fmt(target(d))+' · '+signed(actual(d)-target(d)):'Soll '+fmt(target(d)))}printReport640('Arbeitszeitauswertung '+a+' bis '+b,content)});
addPdfReportActions650(sc640,statsPdf650);
button640(tc640,'Steuerjahresbericht drucken / PDF',()=>{if(validYear640()){const content=taxBody640.cloneNode(true);for(const d of content.querySelectorAll('details'))d.open=true;printReport640('Werbungskosten '+taxYear640.value,content)}});

draftGroups609.routes640=['pName640','pFrom640','pKm640','pTransport640','pFirst640','pStandard640','pAuto640'];draftGroups609.expenses640=['eDate640','eCat640','eNote640','eAmount640','eReimb640','eKm640','eReceipt640','eFile640','eDrop640'];
refreshProfiles640();loadProfile640();refreshExpenses640();loadExpense640();periodDates640();syncEntryRoute640($('date').value);updateReports640();
const render640=render;render=function(){render640();updateReports640()};const commit640=commitNav609;commitNav609=function(...args){const r=commit640(...args);if(r&&['stats640','tax640','routes640'].includes(sub5))updateReports640();return r};

// 6.4.3 – separately documented worksite journeys, stored in the same atomic day record.
const sites643=()=>tax640().sites643||[];
const kmValid643=n=>Number.isFinite(n)&&n>=0&&n<=2000;
const textValid643=(v,max=120)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const validSite643=s=>object620(s)&&textValid643(s.id,100)&&textValid643(s.name)&&typeof s.address==='string'&&s.address.length<=300&&kmValid643(s.workKm)&&kmValid643(s.homeKm)&&['car','company'].includes(s.vehicle);
const validTrip643=t=>object620(t)&&textValid643(t.from)&&textValid643(t.to)&&t.from!==t.to&&['car','company'].includes(t.vehicle)&&kmValid643(t.out)&&kmValid643(t.back)&&t.out+t.back>0&&Number.isSafeInteger(t.refund)&&t.refund>=0&&t.refund<=100000000&&typeof t.purpose==='string'&&t.purpose.length<=300&&typeof t.eligible==='boolean';
const tripKm643=t=>t.out+t.back;
const gross643=t=>t.vehicle==='car'&&t.eligible?Math.round(tripKm643(t)*30):0;
const net643=t=>Math.max(0,gross643(t)-t.refund);
const check643=checkState620;checkState620=function(s){check643(s);ensure620(s.tax640?.sites643==null||Array.isArray(s.tax640.sites643)&&s.tax640.sites643.length<=1000&&s.tax640.sites643.every(validSite643)&&new Set(s.tax640.sites643.map(x=>x.id)).size===s.tax640.sites643.length,'Ungültige Baustellenprofile.');for(const e of Object.values(s.entries))ensure620(e.trips643==null||Array.isArray(e.trips643)&&e.trips643.length<=50&&e.trips643.every(validTrip643),'Ungültige Dienstfahrten.')};
const sitesView643=makeView5('morePage','sites643');groups5.morePage.items.splice(3,0,['sites643','Baustellenverwaltung','arrow']);links5(views5.more.el.querySelector('.navlinks'),groups5.morePage.items.filter(x=>x[0]!=='more'),'morePage');
const siteCard643=card640(sitesView643,'Baustelle hinterlegen'),siteId643=field640(siteCard643,'Profil','siteId643','text',[['','Neue Baustelle']]),siteName643=field640(siteCard643,'Bezeichnung','siteName643'),siteAddr643=field640(siteCard643,'Adresse (optional)','siteAddr643'),siteWork643=field640(siteCard643,'Ab Betrieb (km einfach)','siteWork643','number'),siteHome643=field640(siteCard643,'Ab Wohnung (km einfach)','siteHome643','number'),siteVehicle643=field640(siteCard643,'Bevorzugtes Fahrzeug','siteVehicle643','text',[['company','Betriebswagen'],['car','Eigener Pkw']]);
siteName643.maxLength=120;siteAddr643.maxLength=300;for(const f of [siteWork643,siteHome643]){f.min=0;f.max=2000;f.step='0.1'}
const siteList643=card640(sitesView643,'Gespeicherte Baustellen');


siteId643.onchange=()=>loadSite643(siteId643.value);draftGroups609.sites643=['siteName643','siteAddr643','siteWork643','siteHome643','siteVehicle643'];
button640(siteCard643,'Baustelle speichern',()=>{const s={id:siteId643.value||uid640(),name:siteName643.value.trim(),address:siteAddr643.value.trim(),workKm:+siteWork643.value,homeKm:+siteHome643.value,vehicle:siteVehicle643.value,cc648:ccSite648.value};if(!siteWork643.value||!siteHome643.value||!validSite643(s))return msg640('Bitte Bezeichnung und beide Entfernungen eingeben.');const t=clone640(tax640());t.sites643=sites643().filter(x=>x.id!==s.id).concat(s);if(writeTax640(t)){refreshSites643();loadSite643(s.id);success640('Baustelle gespeichert');finishSiteEdit6423()}},true);
button640(siteCard643,'Profil löschen',async()=>{if(!siteId643.value)return;const id=siteId643.value;if(!await confirm603('Baustelle löschen?','Bereits erfasste Fahrten bleiben erhalten.','Löschen','delete'))return;const t=clone640(tax640());t.sites643=sites643().filter(x=>x.id!==id);if(writeTax640(t)){refreshSites643();loadSite643();success640('Baustelle gelöscht');finishSiteEdit6423()}});
hint640(siteCard643,'Entfernungen sind Vorschläge. Tatsächliche Hin- und Rückwege können am Arbeitstag einzeln geändert werden.');
// Editor uses a hidden draft snapshot for the existing navigation guard.
let tripSerial643=0;




let tripOpen6423=null;

const entryTrips643=tripEditor643($('entry'),'entryTrips643',()=>{entryRoute640.mode.value='none';entryRoute640.mode.onchange()});entryTrips643.c.remove();entrySave625.before(entryTrips643.c);draftGroups609.entry.push('entryTrips643Draft');
const sync643=syncEntryRoute640;syncEntryRoute640=function(d){sync643(d);entryTrips643.set(state.entries[d]?.trips643||[]);entryTrips643.c.hidden=$('status').value!=='work';markClean609('entry')};const toggle643=toggleFields;toggleFields=function(){const r=toggle643();entryTrips643.c.hidden=$('status').value!=='work';return r};$('status').addEventListener('change',()=>entryTrips643.c.hidden=$('status').value!=='work');
let pending643=null;const save643=save;save=function(){if(pending643&&state.entries[pending643.d]?.status==='work'){state.entries[pending643.d].trips643=pending643.trips;pending643=null}return save643()};const submit643=submitEntry625;submitEntry625=function(e){let trips;try{trips=$('status').value==='work'?entryTrips643.get():[]}catch(err){msg640(err.message);return false}pending643={d:$('date').value,trips};try{return submit643(e)}finally{pending643=null}};
const review643=reviewPunch541;reviewPunch541=function(){const r=review643();if(!sheet52.open||!state.punch53?.out)return r;const done=sheet52.querySelector('button.save');if(!done)return r;const day=state.punch53.day;const ui=tripEditor643(sheet52,'reviewTrips643',()=>{const m=$('reviewRoute640Mode');m.value='none';m.onchange()});ui.c.remove();done.before(ui.c);ui.set(state.entries[day]?.trips643||[]);const orig=done.onclick;done.onclick=()=>{try{entryTrips643.set(ui.get())}catch(e){return msg640(e.message)}orig()};const manual=Array.from(sheet52.querySelectorAll('button')).find(b=>b.textContent==='Manuell bearbeiten');if(manual){const old=manual.onclick;manual.onclick=()=>{let ts;try{ts=ui.get()}catch(e){return msg640(e.message)}old();setTimeout(()=>{if(sub5==='entry'&&$('date').value===day)entryTrips643.set(ts)},0)}}return r};
// Separate reports; amounts are estimates and not automatically combined with manual expenses.

const serviceBody643=card640(taxView640,'Dienstfahrten · eigener Pkw'),serviceCompany643=card640(taxView640,'Dienstfahrten · Betriebswagen');

const refresh643=refreshTax640;refreshTax640=function(){const opened=new Set([...serviceBody643.querySelectorAll('details[open]'),...serviceCompany643.querySelectorAll('details[open]')].map(e=>e.dataset.month643));refresh643();serviceBody643.hidden=serviceCompany643.hidden=!validYear640();if(!validYear640())return;const y=taxYear640.value,s=serviceReport643(y),t=taxReport640(y);serviceBody643.replaceChildren(el640('h3','','Dienstfahrten · eigener Pkw'));line640(serviceBody643,'Gefahrene Kilometer',num640(s.privateKm)+' km');line640(serviceBody643,'Pauschaler Ansatz (Schätzung)',money640(s.gross));line640(serviceBody643,'Steuerfreie Erstattungen',money640(s.refund));line640(serviceBody643,'Ansatz nach Erstattung',money640(s.net));hint640(serviceBody643,'0,30 €/km bei beruflicher Auswärtstätigkeit mit eigenem Pkw. Manuell gebuchte Reisekosten nicht doppelt ansetzen.');monthly643(serviceBody643,s.car,y,'car',opened);serviceCompany643.replaceChildren(el640('h3','','Dienstfahrten · Betriebswagen'));line640(serviceCompany643,'Gefahrene Kilometer',num640(s.companyKm)+' km');line640(serviceCompany643,'Werbungskostenansatz','0,00 €');monthly643(serviceCompany643,s.company,y,'company',opened);line640(serviceCompany643,'Gesamte dokumentierte Fahrleistung',num640(t.km+t.companyJourneys.reduce((n,r)=>n+r.km*r.legs,0)+s.privateKm+s.companyKm)+' km');if(+y>=2021&&+y<=2026)line640(serviceBody643,'Arbeitsweg + Dienstfahrten (Schätzung)',money640(t.allowance+s.net))};taxYear640.oninput=refreshTax640;

button640(tc640,'Dienstfahrten eigener Pkw als CSV',()=>serviceCsv643(false));button640(tc640,'Dienstfahrten Betriebswagen als CSV',()=>serviceCsv643(true));
const printBtn643=[...tc640.querySelectorAll('button')].find(b=>b.textContent==='Steuerjahresbericht drucken / PDF');
const taxPdfFormat657=field640(tc640,'PDF-Umfang','taxPdfFormat657','text',[['summary','Kurzübersicht'],['detail','Detailübersicht']]);
// Keep the scope picker immediately above the PDF actions (CSV actions are unchanged).
tc640.append(printBtn643);
taxPdfFormat657.value='summary';
printBtn643.onclick=()=>{if(!validYear640())return;const y=taxYear640.value;if(taxPdfFormat657.value!=='detail')return printReport640('Werbungskosten '+y+' – Kurzübersicht',taxSummaryPdf657(y));const content=taxBody640.cloneNode(true);content.append(serviceBody643.cloneNode(true),companyBody642.cloneNode(true),serviceCompany643.cloneNode(true));for(const d of content.querySelectorAll('details'))d.open=true;for(const b of content.querySelectorAll('button'))b.remove();return printReport640('Werbungskosten '+y+' – Detailübersicht',content)};
printBtn643.textContent='Als PDF exportieren';addPdfReportActions650(tc640,printBtn643);
const commit643=commitNav609;commitNav609=function(...args){const r=commit643(...args);if(r&&sub5==='sites643')refreshSites643();return r};refreshSites643();loadSite643();syncEntryRoute640($('date').value);refreshTax640();

// 6.4.4 – private travel documentation, no employer submission workflow.


const travelExpenseExcluded644=e=>!!travelAt644(e.date)&&['Dienstreise','Verpflegung'].includes(e.category);
const travelDate644=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(s)&&date620(s.slice(0,10))&&+s.slice(11,13)<24&&+s.slice(14)<60;
const centsValid644=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000000;





const validMeal644=m=>object620(m)&&date620(m.date)&&centsValid644(m.base)&&centsValid644(m.full)&&['breakfast','lunch','dinner'].every(k=>typeof m[k]==='boolean');


const check644=checkState620;checkState620=function(s){check644(s);const ts=s.tax640?.travels644;if(ts==null)return;ensure620(Array.isArray(ts)&&ts.length<=2000&&ts.every(validTravel644)&&new Set(ts.map(t=>t.id)).size===ts.length,'Ungültige Dienstreisen.');const sorted=[...ts].sort((a,b)=>a.start.localeCompare(b.start));ensure620(sorted.every((t,i)=>!i||!overlap644(sorted[i-1],t)),'Überlappende Dienstreisen.')};
// Reports never mutate the original entries. Linked service journeys and travel expenses are represented once.



const report644=taxReport640;taxReport640=function(y){const t=report644(y);t.expenses=t.expenses.filter(e=>!travelExpenseExcluded644(e)).concat(taxTravel644(y));t.net=t.expenses.reduce((n,e)=>n+e.cents-e.reimb,0);return t};
const travelView644=makeView5('morePage','travels644');groups5.morePage.items.splice(4,0,['travels644','Dienstreisen','note']);links5(views5.more.el.querySelector('.navlinks'),groups5.morePage.items.filter(x=>x[0]!=='more'),'morePage');
const yearCard644=card640(travelView644,'Dienstreisen'),year644=field640(yearCard644,'Jahr','travelYear644','number');year644.min=1900;year644.max=2100;year644.value=nowDay().slice(0,4);const summary644=card640(travelView644,'Jahresübersicht'),list644=card640(travelView644,'Reisen je Monat');
const form644=card640(travelView644,'Dienstreise erfassen');form644.id='travelForm644';const id644=field640(form644,'Reise','travelId644','text',[['','Neue Dienstreise']]);
const f644={destination:field640(form644,'Reiseziel','travelDest644'),purpose:field640(form644,'Anlass','travelPurpose644'),start:field640(form644,'Reisebeginn','travelStart644','datetime-local'),end:field640(form644,'Reiseende','travelEnd644','datetime-local'),country:field640(form644,'Reisegebiet','travelCountry644','text',[['DE','Inland'],['foreign','Ausland']]),overnight:field640(form644,'Auswärtige Übernachtung','travelNight644','text',[['1','Ja'],['0','Nein']]),keepCommute:field640(form644,'Normaler Arbeitsweg an Reisetagen','travelCommute644','text',[['0','Nicht anrechnen'],['1','Tatsächlich gefahren']]),mealMode:field640(form644,'Verpflegung','travelMealMode644','text',[['auto','Inland 2026 (auto)'],['manual','Manuelle Tagessätze']])};
f644.destination.maxLength=120;f644.purpose.maxLength=300;hint640(form644,'Reisezeiten sind Abwesenheitszeiten von Wohnung und erster Tätigkeitsstätte. Keine Änderung der Arbeitszeit. Eine Reise pro Kalendertag; zusammengehörige Fahrten gemeinsam dokumentieren.');
const mealCard644=card640(travelView644,'Verpflegung je Reisetag'),mealList644=el640('div');mealCard644.append(mealList644);hint640(mealCard644,'Inland 2026: über 8 Stunden 14 €, volle Tage 28 €, An-/Abreisetag mit Übernachtung 14 €. Gestellte Mahlzeiten: 20/40/40 % des vollen Tagessatzes. Dreimonatsfrist und Sonderfälle manuell berücksichtigen.');
const costs644=card640(travelView644,'Reisekosten');for(const [k,l] of [['carKm','Eigener Pkw · gefahrene km'],['companyKm','Betriebswagen · gefahrene km'],['rate','Pkw-Satz (€/km)'],['fare','Weitere Fahrtkosten (€)'],['hotel','Übernachtung (€)'],['other','Nebenkosten (€)']]){const f=field640(costs644,l,'travel'+k+'644','number');f.min=0;f.max=k==='rate'?10:k.endsWith('Km')?100000:1000000;f.step=k.endsWith('Km')?'0.1':'0.01';f644[k]=f}
button640(costs644,'Erfasste Dienstfahrten übernehmen',async()=>{const t=readTravel644();if(!dates644(t.start,t.end).length)return msg640('Zuerst Reisezeitraum angeben.');if(!await confirm603('Kilometer übernehmen?','Die vorhandenen Dienstfahrten im Reisezeitraum ersetzen die beiden Kilometerfelder. Andere Reisekosten bleiben unverändert.','Übernehmen','normal'))return;let rows=linkedTrips644(t);f644.carKm.value=rows.filter(x=>x.vehicle==='car').reduce((n,x)=>n+tripKm643(x),0);f644.companyKm.value=rows.filter(x=>x.vehicle==='company').reduce((n,x)=>n+tripKm643(x),0);update644()});
const linkedHint644=el640('p','hint640'),linkedDetails644=el640('details','tripEdit643');costs644.append(linkedHint644,linkedDetails644);hint640(costs644,'Nur selbst getragene Kosten erfassen. Betriebswagenkilometer ohne Kostenansatz. Vorhandene Dienstfahrten und Ausgaben der Kategorien Dienstreise/Verpflegung an Reisetagen erscheinen nicht zusätzlich in der Steuerübersicht. Andere Ausgabenkategorien bitte auf Doppelansatz prüfen.');
const paidCard644=card640(travelView644,'Erstattung & Steuer');f644.paid=field640(paidCard644,'Bereits ausgezahlt (€)','travelPaid644','number');f644.paid.min=0;f644.paid.max=1000000;f644.paid.step='.01';f644.paidDate=field640(paidCard644,'Letzte Auszahlung am','travelPaidDate644','date');f644.tax=field640(paidCard644,'Steuerlich berücksichtigen','travelTax644','text',[['0','Nein'],['1','Ja, geprüft']]);f644.note=field640(paidCard644,'Notiz / Belegverweis','travelNote644');f644.note.maxLength=1000;hint640(paidCard644,'Standard: kein Steueransatz, auch bei offener Auszahlung. Nur ausdrücklich geprüfte, nicht erstattete abzugsfähige Kosten freigeben. Pkw-Steueransatz höchstens 0,30 €/km; höhere tatsächliche Kosten und jahresübergreifende Reisen separat prüfen.');
const result644=card640(travelView644,'Zusammenfassung'),actions644=card640(travelView644,'');
const draft644=el640('input');draft644.type='hidden';draft644.id='travelMealDraft644';form644.append(draft644);let mealRows644=[],busy644=false;






for(const [k,f] of Object.entries(f644)){if(['start','end','country','overnight','mealMode'].includes(k))f.onchange=()=>{if(k==='country'&&f.value==='foreign'){f644.mealMode.value='manual';rebuildMeals644(readMeals644().map(m=>({...m,base:0,full:0})))}else if(k==='mealMode'&&f.value==='manual'&&f644.country.value==='DE'){const t=readTravel644();rebuildMeals644(readMeals644().map(m=>({...m,base:mealBase644(t,m.date),full:2800})))}else rebuildMeals644()};else f.oninput=update644}
id644.onchange=async()=>{const wanted=id644.value;if(dirtyTravel644()&&!await confirm603('Bearbeitung verwerfen?','Nicht gespeicherte Reiseänderungen gehen verloren.','Verwerfen','delete')){id644.value=loaded644;return}loadTravel644(wanted);loaded644=wanted};let loaded644='';
draftGroups609.travels644=[...Object.values(f644).map(f=>f.id),draft644.id];

year644.oninput=refreshTravel644;
button640(yearCard644,'Neue Dienstreise',async()=>{if(dirtyTravel644()&&!await confirm603('Bearbeitung verwerfen?','Nicht gespeicherte Reiseänderungen gehen verloren.','Verwerfen','delete'))return;loadTravel644();loaded644='';form644.scrollIntoView({block:'start'})},true);
button640(actions644,'Dienstreise speichern',async()=>{if(busy644)return;const t=readTravel644();t.id=id644.value||uid640();if(!validTravel644(t)||!Object.values(f644).every(f=>f.checkValidity())||!mealRows644.every(r=>r.base.checkValidity()&&r.full.checkValidity()))return msg640('Bitte Reisezeiten, Ziel, Anlass, Beträge und ggf. Auszahlungsdatum prüfen. Automatische Verpflegung nur Inland 2026. Steueransatz über Jahresgrenze nicht möglich.');if(travels644().some(x=>x.id!==t.id&&overlap644(x,t)))return msg640('Für diesen Zeitraum ist bereits eine Dienstreise vorhanden. Bitte die bestehende Reise ergänzen.');busy644=true;try{if(!await confirm603('Dienstreise speichern?','Dienstfahrten und Ausgaben (Dienstreise/Verpflegung) im Zeitraum werden nicht separat steuerlich angesetzt. Normaler Arbeitsweg: '+(t.keepCommute?'bleibt berücksichtigt, falls erfasst.':'wird in der Steuerübersicht ausgeschlossen.')+' Arbeitszeiten bleiben unverändert.','Speichern','normal'))return;const next=clone640(tax640());next.travels644=travels644().filter(x=>x.id!==t.id).concat(t);if(writeTax640(next)){refreshTravel644();loadTravel644(t.id);loaded644=t.id;markTravelCalendar644();success640('Dienstreise gespeichert');closeTravel646();travelView644.scrollIntoView({block:'start'});window.scrollTo(0,0)}}finally{busy644=false}},true);
button640(actions644,'Dienstreise löschen',async()=>{const id=id644.value;if(!id||busy644)return;busy644=true;try{if(!await confirm603('Dienstreise löschen?','Arbeitszeitdaten und ursprüngliche Fahrten bleiben erhalten. Sie erscheinen danach wieder in der bisherigen Steuerübersicht.','Löschen','delete'))return;const next=clone640(tax640());next.travels644=travels644().filter(t=>t.id!==id);if(writeTax640(next)){refreshTravel644();loadTravel644();loaded644='';markTravelCalendar644();success640('Dienstreise gelöscht');closeTravel646()}}finally{busy644=false}});

const oldToday644=today640;today640=function(){oldToday644();markTravelCalendar644()};const lg644=el640('span','calLegend607');lg644.append(el640('span','travelLegend644','◆'),document.createTextNode('Dienstreise'));legend607.append(lg644);
const dayTravel644=card640($('entry'),'Dienstreise');dayTravel644.remove();entrySave625.before(dayTravel644);
const sync644=syncEntryRoute640;syncEntryRoute640=function(d){sync644(d);syncDayTravel644(d)};
const commit644=commitNav609;commitNav609=function(...args){const r=commit644(...args);if(r&&sub5==='travels644')refreshTravel644();return r};
refreshTravel644();loadTravel644();syncDayTravel644($('date').value);updateReports640();


// Display section only on work days or when existing trip data is affected by a status change.
const flightCaption645=el640('div','fahrtCaption645','FAHRTEN'),flightGroup645=el640('div','fahrtGroup645');pauseGroup602.after(flightGroup645);flightGroup645.append(flightCaption645,entryRoute640.c,entryTrips643.c);

const sync645=syncEntryRoute640;syncEntryRoute640=function(d){sync645(d);visibility645()};const toggle645=toggleFields;toggleFields=function(){const r=toggle645();visibility645();return r};$('status').addEventListener('change',visibility645);visibility645();
// If the status is deliberately changed away from work, confirm deletion of saved travel data before the original atomic save.
let statusConfirm645=false;const submit645=submitEntry625;submitEntry625=function(e){e?.preventDefault();if(statusConfirm645)return false;const d=$('date').value,st=$('status').value,old=state.entries[d];if(st!=='work'&&(old?.commute640&&old.commute640.mode!=='unset'||old?.trips643?.length||old?.cc648)){statusConfirm645=true;confirm603('Arbeitsbezogene Daten entfernen?','Mit dem neuen Tagesstatus entfallen die gespeicherten Arbeitswege, Dienstfahrten und Kostenstellenzuordnungen dieses Arbeitstags.','Status ändern','warning').then(ok=>{if(ok&&$('date').value===d&&$('status').value===st&&state.entries[d]===old)submit645()}).finally(()=>statusConfirm645=false);return false}return submit645(e)};
const review645=reviewPunch541;reviewPunch541=function(){const r=review645();const route=$('reviewRoute640Mode')?.closest('.routeToggle645');if(sheet52.open&&route){const caption=el640('div','fahrtCaption645','FAHRTEN');route.before(caption)}return r};


// 6.4.6: keep all original input nodes, validation, calculations and backup schema.
const travelEditor646=el640('div','travelEditor646');travelEditor646.id='travelEditor646';form644.before(travelEditor646);travelEditor646.append(form644);const travelExtra646=card640(travelEditor646,'Weitere Angaben');

const travelOptions646=card640(travelEditor646,'');for(const k of ['country','overnight','keepCommute'])travelOptions646.append(f644[k].closest('label'));
mealCard644.prepend(f644.mealMode.closest('label'));
const travelNote646=card640(travelEditor646,'');travelNote646.append(f644.note.closest('label'));
const travelFolds646={options:fold646('Reiseoptionen','M4 5h16M4 12h16M4 19h16M8 3v4M16 10v4M10 17v4',travelOptions646),costs:fold646('Fahrten & Reisekosten','M3 16V10l3-6h12l3 6v6M3 11h18M5 16v3M19 16v3M7 14h1M16 14h1M3 16h18',costs644),meals:fold646('Verpflegung & Mahlzeiten','M5 3v7M8 3v7M2 3v7q3 4 6 0M5 13v8M17 3q-4 4-4 9h4v9M17 3v9',mealCard644),paid:fold646('Erstattung & Steuer','M3 6h18v12H3zM7 12h.1M17 12h.1M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6',paidCard644),note:fold646('Notiz / Belegverweis','M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7',travelNote646)};
travelEditor646.append(result644,actions644);const cancelTravel646=button640(actions644,'Bearbeitung abbrechen',async()=>{if(busy644)return;if(dirtyTravel644()&&!await confirm603('Bearbeitung verwerfen?','Nicht gespeicherte Reiseänderungen gehen verloren.','Verwerfen','delete'))return;loadTravel644();loaded644='';closeTravel646();window.scrollTo(0,0)});cancelTravel646.classList.add('travelCancel646');
// The original explanatory note remains available without occupying the basic form.
const travelHint646=form644.querySelector('.hint640');if(travelHint646)travelOptions646.append(travelHint646);
const travelTitle646=form644.querySelector('h3');const deleteTravel646=[...actions644.querySelectorAll('button')].find(b=>b.textContent==='Dienstreise löschen');
const travelOverview646=[yearCard644,summary644,list644];id644.closest('label').hidden=true;

const oldUpdate646=update644;update644=function(){oldUpdate646();refreshFolds646()};for(const [k,f] of Object.entries(f644))if(!['start','end','country','overnight','mealMode'].includes(k))f.oninput=update644;const oldLoad646=loadTravel644;loadTravel644=function(id=''){oldLoad646(id);for(const c of travelOverview646)c.hidden=true;travelEditor646.hidden=false;travelTitle646.textContent=id?'Dienstreise bearbeiten':'Neue Dienstreise';deleteTravel646.hidden=!id;for(const x of Object.values(travelFolds646))x.d.open=false;travelFolds646.meals.d.open=f644.mealMode.value==='manual';refreshFolds646()};
// Keep the editor initially closed; the existing new/edit actions open it.
closeTravel646();refreshFolds646();
// Show manual meal inputs automatically when a changed date/region requires them.
for(const k of ['start','end','country','overnight','mealMode']){const f=f644[k],old=f.onchange;f.onchange=function(e){old.call(this,e);if(f644.mealMode.value==='manual')travelFolds646.meals.d.open=true}}

// 6.4.8 – optional cost-centre assignment, independent of work and tax calculations.
const ccDefaults648={enabled:false,standard:'',standardEnabled:false,display:'compact',pause:'relative',breakfast:'09:00',lunch:'12:00',centers:[]};

// 6.4.11: preserve an existing configured default on migration; remember selection when switched off.











// 6.4.16: round only the allocation boundaries; keep the actual timestamps.
// Allocate complete quarter-hours using largest remainders; preserve any exact residual.



// 6.4.21 – overtime is a subset of net work, never an additional ledger movement.











const ccEntry648=ccEditor648($('entry'),'entryCC',ccForm648);ccEntry648.wrap.remove();flightGroup645.after(ccEntry648.wrap);draftGroups609.entry.push(ccEntry648.hidden.id);

const ccLoad648=loadEntry;loadEntry=function(d){const r=ccLoad648(d);ccEntry648.set(ccDraft648(d));ccShowEntry648();markClean609('entry');return r};
const ccPreview648=preview;preview=function(...args){const r=ccPreview648(...args);ccShowEntry648();ccEntry648.update();return r};
const ccFill648=fillPunch53;fillPunch53=function(...args){const r=ccFill648(...args);ccEntry648.update();markClean609('entry');return r};

let ccReview648=null;const ccReviewBase648=reviewPunch541;reviewPunch541=function(){ccReview648=null;const r=ccReviewBase648();const done=sheet52.querySelector('button.save'),p=state.punch53;if(!sheet52.open||!p?.out||!done||!(cc648().enabled||p.cc648||state.entries[p.day]?.cc648))return r;const cs=[...sheet52.querySelector('.punchReview541').querySelectorAll('input,select,textarea')];const values=()=>({...ccForm648(),...punchReviewRange658(p),bf:+cs[0].value,lu:+cs[1].value,pause:+cs[0].value + +cs[1].value + +cs[2].value});const ui=ccEditor648(sheet52,'reviewCC',values);ccReview648=ui;done.before(ui.wrap);ui.set(ccEntry648.draft());for(const c of cs)c.addEventListener('input',()=>ui.update());const old=done.onclick;done.onclick=()=>{try{ui.read()}catch(e){return msg640(e.message)}ccEntry648.set(ui.draft());old()};return r};
// Dashboard: compact selector or direct favourite buttons, shown only while clocked in.
const ccDash648=el640('div','ccDash648');$('punchAction541').before(ccDash648);let undoCC648=null,undoTimer648=null;



const ccPunch648=updatePunch541;updatePunch541=function(){ccPunch648();drawCCDash648()};
// Master data and settings.
const ccView648=makeView5('morePage','cc648');icons5.cc648='<path d="m12 3 9 5-9 5-9-5 9-5M3 12l9 5 9-5M3 16l9 5 9-5"/>';groups5.morePage.items.splice(1,0,['cc648','Kostenstellen','cc648']);links5(views5.more.el.querySelector('.navlinks'),groups5.morePage.items.filter(x=>x[0]!=='more'),'morePage');
const ccSettings648=card640(ccView648,'Allgemein'),ccEnabled648=field640(ccSettings648,'Erfassung aktiv','ccEnabled648','text',[['0','Aus'],['1','Ein']]),ccStandard648=field640(ccSettings648,'Standardkostenstelle','ccStandard648','text',[]),ccDisplay648=field640(ccSettings648,'Anzeige auf Startseite','ccDisplay648','text',[['compact','Kompakt'],['favorites','Favoriten'],['hidden','Ausgeblendet']]),ccPause648=field640(ccSettings648,'Pausenzuordnung','ccPause648','text',[['relative','Anteilig (Schätzung)'],['standard','Nach Uhrzeit'],['manual','Manuell prüfen']]),ccBreakfast648=field640(ccSettings648,'Frühstück ab','ccBreakfast648','time'),ccLunch648=field640(ccSettings648,'Mittag ab','ccLunch648','time');
ccPause648.onchange=ccPauseFields648;const ccToggle648=el640('button','travelMealSwitch646');ccToggle648.type='button';ccToggle648.setAttribute('role','switch');ccToggle648.setAttribute('aria-label','Kostenstellenerfassung');ccEnabled648.classList.add('travelMealOriginal646');ccEnabled648.tabIndex=-1;ccEnabled648.setAttribute('aria-hidden','true');ccEnabled648.closest('label').append(ccToggle648);ccToggle648.onclick=e=>{e.preventDefault();ccEnabled648.value=ccEnabled648.value==='1'?'0':'1';ccToggle648.setAttribute('aria-checked',String(ccEnabled648.value==='1'))};
button640(ccSettings648,'Einstellungen speichern',()=>{if(!ccEdit648.hidden)return msg640('Bitte zuerst die Kostenstelle speichern oder abbrechen.');if(!clock620(ccBreakfast648.value)||!clock620(ccLunch648.value))return msg640('Bitte gültige Pausenuhrzeiten eingeben.');if(ccStandardOn6411.value==='1'&&!ccActive648().some(c=>c.id===ccStandard648.value))return msg640('Bitte eine Standardkostenstelle auswählen oder den Schalter deaktivieren.');if(ccWrite648({...cc648(),enabled:ccEnabled648.value==='1',standard:ccStandard648.value,standardEnabled:ccStandardOn6411.value==='1',display:ccDisplay648.value,pause:ccPause648.value,breakfast:ccBreakfast648.value,lunch:ccLunch648.value})){markClean609('cc648');if(!state.punch53&&!state.entries[$('date').value]&&$('date').value===nowDay()&&!dirty609('entry')){ccEntry648.set(ccDraft648($('date').value));ccShowEntry648();markClean609('entry')}success640('Kostenstelleneinstellungen gespeichert')}},true);hint640(ccSettings648,'Änderungen gelten für neue Stempelungen. Pausendauern und Arbeitszeitregeln bleiben unverändert.');
const ccList648=card640(ccView648,'Meine Kostenstellen'),ccEdit648=card640(ccView648,'Kostenstelle bearbeiten'),ccNum648=field640(ccEdit648,'Nummer','ccNum648'),ccLabel648=field640(ccEdit648,'Bezeichnung','ccLabel648'),ccColor648=field640(ccEdit648,'Kennfarbe','ccColor648','color'),ccFav648=field640(ccEdit648,'Favorit','ccFav648','text',[['0','Nein'],['1','Ja']]),ccArchive648=field640(ccEdit648,'Archiviert','ccArchive648','text',[['0','Nein'],['1','Ja']]),ccSort648=field640(ccEdit648,'Reihenfolge','ccSort648','number');ccSort648.min=0;ccSort648.max=9999;ccSort648.step=1;ccNum648.maxLength=80;ccLabel648.maxLength=120;let ccEditId648='';



button640(ccEdit648,'Kostenstelle speichern',()=>{const c={id:ccEditId648||uid640(),number:ccNum648.value.trim(),name:ccLabel648.value.trim(),color:ccColor648.value,fav:ccFav648.value==='1',archived:ccArchive648.value==='1',order:+ccSort648.value};if(!c.number||!c.name||c.number.length>80||c.name.length>120||!ccSort648.value||!ccSort648.checkValidity()||!Number.isSafeInteger(c.order)||(!ccEditId648&&cc648().centers.length>=2000)||cc648().centers.some(x=>x.id!==c.id&&x.number.toLowerCase()===c.number.toLowerCase()))return msg640('Bitte eindeutige Nummer, Bezeichnung und Reihenfolge prüfen.');const q=cc648();if(c.archived&&state.punch53?.cc648?.switches.at(-1)?.id===c.id&&!state.punch53.out)return msg640('Bitte zuerst die aktive Kostenstelle wechseln.');if(ccWrite648({...q,standard:c.archived&&q.standard===c.id?'':q.standard,standardEnabled:c.archived&&q.standard===c.id?false:ccDefaultOn6411(q),centers:q.centers.filter(x=>x.id!==c.id).concat(c).sort((a,b)=>a.order-b.order||a.number.localeCompare(b.number))})){ccRefresh648();success640('Kostenstelle gespeichert')}},true);button640(ccEdit648,'Abbrechen',()=>ccRefresh648());hint640(ccEdit648,'Archivieren statt Löschen: historische Buchungen bleiben erhalten.');
draftGroups609.cc648=[ccEnabled648,ccStandard648,ccDisplay648,ccPause648,ccBreakfast648,ccLunch648,ccNum648,ccLabel648,ccColor648,ccFav648,ccArchive648,ccSort648].map(f=>f.id);
// Optional site link. A journey suggests a centre, but never invents working time.
const ccSite648=field640(siteCard643,'Kostenstelle (optional)','ccSite648','text',[]);draftGroups609.sites643.push(ccSite648.id);const ccSiteLoad648=loadSite643;loadSite643=function(id=''){ccSiteLoad648(id);const linked=sites643().find(s=>s.id===id)?.cc648||'';ccOptions648(ccSite648,linked);ccSite648.closest('label').hidden=!cc648().enabled&&!linked;markClean609('sites643','siteEdit6423')};
// 6.4.13 – read-only cost-centre reports, with independent display preferences.
const ccReportDefaults6413=Object.freeze({design:'ios',period:'Woche',format:'time',sort:'number',free:false,zero:false,colors:true,number:true,name:true});
const ccPeriods6413=['Woche','Monat','Jahr','Gesamt'];
const ccReportPrefs6413=()=>({...ccReportDefaults6413,...state.ccReport6413});
const ccReportView648=makeView5('dashboard','ccReport648');ccReportView648.dataset.navTitle='Kostenstellen';groups5.dashboard.items.push(['ccReport648','Kostenstellenauswertung','chart']);
const ccReportCard648=card640(ccReportView648,''),ccPeriodsBar6413=el640('div','ccSegments6413'),ccRangeBar6413=el640('div','ccRange6413'),ccRangeTitle6413=el640('div','ccRangeTitle6413'),ccRangeName6413=el640('strong'),ccRangeDates6413=el640('small');
ccReportCard648.append(ccPeriodsBar6413,ccRangeBar6413);ccRangeTitle6413.append(ccRangeName6413,ccRangeDates6413);

let ccPeriod6413=ccReportPrefs6413().period,ccAnchor6413=nowDay(),ccExportPeriod6413=ccPeriod6413;
const ccPrev6413=ccButton6413(ccRangeBar6413,'‹',()=>ccStep6413(-1));ccPrev6413.setAttribute('aria-label','Vorheriger Zeitraum');ccRangeBar6413.append(ccRangeTitle6413);const ccNext6413=ccButton6413(ccRangeBar6413,'›',()=>ccStep6413(1));ccNext6413.setAttribute('aria-label','Nächster Zeitraum');
const ccPeriodButtons6413=ccPeriods6413.map(period=>ccButton6413(ccPeriodsBar6413,period,()=>{ccPeriod6413=period;ccExportPeriod6413=period;ccReport648()}));
const ccNow6413=ccButton6413(ccReportCard648,'Aktueller Zeitraum',()=>{ccAnchor6413=nowDay();ccReport648()},'ccNow6413');
const ccReportBody648=el640('div','ccReportBody6413');ccReportView648.append(ccReportBody648);
const ccExportCard6413=card640(ccReportView648,'Nachweis exportieren');const ccExportSelect6413=field640(ccExportCard6413,'Zeitraum','ccExportPeriod6413','text',ccPeriods6413.map(x=>[x,x]));const ccExportFormat6413=field640(ccExportCard6413,'Stundenformat','ccExportFormat6413','text',[['time','Std:Min'],['decimal','Dezimalstunden']]);const ccExportInfo6413=el640('p','hint640');ccExportCard6413.append(ccExportInfo6413);
const ccCSV6413=button640(ccExportCard6413,'CSV exportieren',()=>ccExport6413(false)),ccPDF6413=button640(ccExportCard6413,'Als PDF exportieren',()=>ccExport6413(true));addPdfReportActions650(ccExportCard6413,ccPDF6413);
const ccSettingsLink6413=card640(ccReportView648,'');button640(ccSettingsLink6413,'Darstellung & Einstellungen',()=>navigate5('morePage','ccReportSettings6413'));
const ccReportSettings6413=makeView5('morePage','ccReportSettings6413');ccReportSettings6413.dataset.navTitle='Kostenstellenauswertung';groups5.morePage.items.push(['ccReportSettings6413','Kostenstellenauswertung – Darstellung','settings']);
const ccStyleCard6413=card640(ccReportSettings6413,'Darstellung'),ccOptionsCard6413=card640(ccReportSettings6413,'Anzeigeoptionen');
const ccReportFields6413={};

for(const [k,title,opts] of [['design','Design',[['ios','A · iOS'],['compact','B · Kompakt'],['color','C · Farbakzent']]],['period','Standardansicht',ccPeriods6413.map(x=>[x,x])],['format','Stundenformat',[['time','Std:Min'],['decimal','Dezimalstunden']]],['sort','Sortierung',[['number','Kostenstellennummer'],['name','Bezeichnung'],['order','Eigene Reihenfolge'],['hours','Stunden absteigend']]]]){const f=field640(ccStyleCard6413,title,'ccPref6413_'+k,'text',opts);ccReportFields6413[k]=f;f.onchange=()=>ccPrefWrite6413(k,f.value)}
for(const [k,title] of [['free','Arbeitsfreie Tage anzeigen'],['zero','Kostenstellen ohne Stunden anzeigen'],['colors','Kennfarben anzeigen'],['number','Kostenstellennummer anzeigen'],['name','Kostenstellenbezeichnung anzeigen']]){const row=el640('div','row640'),b=el640('button','travelMealSwitch646');b.type='button';b.setAttribute('role','switch');b.setAttribute('aria-label',title);row.append(el640('span','',title),b);ccOptionsCard6413.append(row);ccReportFields6413[k]=b;b.onclick=()=>{const p=ccReportPrefs6413();if((k==='number'||k==='name')&&p[k]&&!p[k==='number'?'name':'number'])return msg640('Mindestens Nummer oder Bezeichnung muss sichtbar bleiben.');ccPrefWrite6413(k,!p[k])}}
hint640(ccOptionsCard6413,'Einstellungen werden direkt gespeichert und mit der vollständigen Datensicherung gesichert. Nicht zugeordnete Stunden bleiben erkennbar.');

















ccExportSelect6413.onchange=()=>{ccExportPeriod6413=ccExportSelect6413.value;ccExportInfoUpdate6413()};


ccExportFormat6413.value=ccReportPrefs6413().format;
button640(sc640,'Kostenstellenauswertung',()=>navigate5('dashboard','ccReport648'));
const ccReportCheck6413=checkState620;checkState620=function(s){ccReportCheck6413(s);const p=s.ccReport6413;if(p==null)return;ensure620(object620(p)&&['ios','compact','color'].includes(p.design)&&ccPeriods6413.includes(p.period)&&['time','decimal'].includes(p.format)&&['number','name','order','hours'].includes(p.sort)&&['free','zero','colors','number','name'].every(k=>typeof p[k]==='boolean')&&(p.number||p.name),'Ungültige Einstellungen der Kostenstellenauswertung.')};

const ccToday648=today640;today640=function(){ccToday648();ccCalendar648()};
const ccCommit648=commitNav609;commitNav609=function(...args){const before=sub5;if(args[1]==='ccReport648'&&args[2]==null&&!['ccReport648','entry','ccReportSettings6413'].includes(before)){ccPeriod6413=ccReportPrefs6413().period;ccExportPeriod6413=ccPeriod6413;ccAnchor6413=nowDay()}const r=ccCommit648(...args);if(r&&sub5==='cc648'&&before!==sub5)ccRefresh648();if(r&&sub5==='ccReport648')ccReport648();if(r&&sub5==='sites643'&&before!==sub5)loadSite643(siteId643.value);return r};
// Backup uses the existing full state; validate all new optional structures on import.
const ccCheck648=checkState620;checkState620=function(s){ccCheck648(s);const q=s.cc648;const text=(v,max)=>typeof v==='string'&&v.length>0&&v.length<=max;const config=c=>object620(c)&&['relative','standard','manual'].includes(c.pause)&&clock620(c.breakfast)&&clock620(c.lunch);if(q!=null)ensure620(object620(q)&&typeof q.enabled==='boolean'&&['compact','favorites','hidden'].includes(q.display)&&config(q)&&Array.isArray(q.centers)&&q.centers.length<=2000&&q.centers.every(c=>object620(c)&&text(c.id,100)&&text(c.number,80)&&text(c.name,120)&&/^#[0-9a-f]{6}$/i.test(c.color)&&typeof c.fav==='boolean'&&typeof c.archived==='boolean'&&Number.isSafeInteger(c.order)&&c.order>=0&&c.order<=9999)&&new Set(q.centers.map(c=>c.id)).size===q.centers.length&&new Set(q.centers.map(c=>c.number.toLowerCase())).size===q.centers.length,'Ungültige Kostenstelleneinstellungen.');const validId=id=>id===''||typeof id==='string'&&!!q?.centers.some(c=>c.id===id);if(q)ensure620(validId(q.standard)&&!q.centers.some(c=>c.id===q.standard&&c.archived)&&(q.standardEnabled===undefined||typeof q.standardEnabled==='boolean')&&(!ccDefaultOn6411(q)||!!q.standard),'Ungültige Standardkostenstelle.');const switches=a=>Array.isArray(a)&&a.length<=1000&&a.every((x,i)=>object620(x)&&validId(x.id)&&typeof x.at==='string'&&Number.isFinite(Date.parse(x.at))&&(!i||Date.parse(x.at)>=Date.parse(a[i-1].at)));if(s.punch53?.cc648)ensure620(config(s.punch53.cc648.config)&&switches(s.punch53.cc648.switches)&&s.punch53.cc648.switches.length>0,'Ungültige laufende Kostenstellenzuordnung.');for(const [d,e] of Object.entries(s.entries))if(e.cc648){const a=e.cc648;ensure620(e.status==='work'&&object620(a)&&config(a.config)&&switches(a.switches)&&['manual','auto'].includes(a.mode)&&Array.isArray(a.rows)&&a.rows.length<=1001&&a.rows.every(x=>object620(x)&&validId(x.id)&&nonneg620(x.minutes))&&new Set(a.rows.map(x=>x.id)).size===a.rows.length&&Math.abs(a.rows.reduce((n,x)=>n+x.minutes,0)-Math.max(0,ccDuration648(e.begin,e.end)-e.break))<0.00001,'Ungültige Kostenstellenstunden: '+d)}for(const site of s.tax640?.sites643||[])ensure620(site.cc648==null||validId(site.cc648),'Ungültige Baustellen-Kostenstelle.')};
// 6.4.9 — consistent settings rows, shared floating cards and grouped More navigation.

let ccPickerOpen6412=false;


// Reuse existing controls, storage IDs and validation; only change their presentation.
for(const [f,k] of [[ccEnabled648,'cc648'],[ccStandard648,'cc648'],[ccDisplay648,'home'],[ccPause648,'coffee602'],[ccBreakfast648,'clock'],[ccLunch648,'clock'],[ccNum648,'cc648'],[ccLabel648,'note'],[ccColor648,'palette604'],[ccFav648,'cc648'],[ccArchive648,'list'],[ccSort648,'list']]){
 const label=f.closest('label'),title=label.firstElementChild;title.className='settingsLabel611';title.insertAdjacentHTML('afterbegin',icon5(k));label.className='settingsRow611 ccSetting649';if(f===ccStandard648)title.lastChild.textContent='Standard';if(f===ccEnabled648)title.lastChild.textContent='Kostenstellenerfassung';if(f===ccDisplay648)title.lastChild.textContent='Startseitenanzeige';
}
for(const f of [ccBreakfast648,ccLunch648]){const b=make52('button','timeButton52');b.type='button';b.setAttribute('aria-label',f.closest('label').firstElementChild.textContent.trim());b.onclick=e=>{e.preventDefault();timePicker52(f)};f.after(b);f.hidden=true;timeButtons52.push([f,b])}
for(const card of [ccSettings648,ccList648,ccEdit648]){card.classList.remove('card640');card.classList.add('settingsCard611','ccCard649')}
ccList648.classList.add('ccMaster649');
// Inline default-cost-centre selector. No drawer, dialog, or native select popup.
const ccStandardRow6411=ccStandard648.closest('label');ccStandard648.classList.add('travelMealOriginal646');ccStandard648.tabIndex=-1;ccStandard648.setAttribute('aria-hidden','true');ccStandardRow6411.firstElementChild.lastChild.textContent='Standardkostenstelle';
const ccStandardOn6411=el640('input');ccStandardOn6411.type='hidden';ccStandardOn6411.id='ccStandardOn6411';ccStandardRow6411.append(ccStandardOn6411);draftGroups609.cc648.push(ccStandardOn6411.id);
const ccStandardToggle6411=el640('button','travelMealSwitch646');ccStandardToggle6411.type='button';ccStandardToggle6411.setAttribute('role','switch');ccStandardToggle6411.setAttribute('aria-label','Standardkostenstelle');ccStandardRow6411.append(ccStandardToggle6411);
const ccStandardPanel6411=el640('div','ccStandardPanel6411');ccStandardRow6411.after(ccStandardPanel6411);
let ccExpanded6411=false;

ccStandardToggle6411.onclick=e=>{e.preventDefault();ccStandardOn6411.value=ccStandardOn6411.value==='1'?'0':'1';ccExpanded6411=ccStandardOn6411.value==='1'&&!ccStandard648.value;ccDrawStandard6411()};
const ccEnabledClick6411=ccToggle648.onclick;ccToggle648.onclick=e=>{ccEnabledClick6411(e);ccExpanded6411=false;ccDrawStandard6411()};

const ccSaveSettings649=ccSettings648.querySelector('button.primary');ccSaveSettings649.classList.add('ccSave649');
const ccSaveSettingsBase649=ccSaveSettings649.onclick;ccSaveSettings649.onclick=()=>{ccSaveSettingsBase649();if(!dirty609('cc648'))drawCCList649()};
const ccEditSave649=ccEdit648.querySelector('button.primary'),ccEditCancel649=[...ccEdit648.querySelectorAll('button')].find(b=>b.textContent==='Abbrechen');
const ccEditSaveBase649=ccEditSave649.onclick;
ccEditSave649.onclick=()=>{ccEditSaveBase649();if(ccEdit648.hidden&&sub5==='ccEdit6412'){markClean609('ccEdit6412');returnCC6412()}};

ccEditCancel649.onclick=returnCC6412;

// Hidden original selects keep the existing save/draft semantics; visible switches use the existing design.
const ccSwitchUI649=[];
for(const [field,title] of [[ccFav648,'Favorit'],[ccArchive648,'Archiviert']]){
 const b=el640('button','travelMealSwitch646');b.type='button';b.setAttribute('role','switch');b.setAttribute('aria-label',title);field.classList.add('travelMealOriginal646');field.tabIndex=-1;field.setAttribute('aria-hidden','true');field.closest('label').append(b);b.onclick=e=>{e.preventDefault();field.value=field.value==='1'?'0':'1';syncCCSwitches649()};ccSwitchUI649.push([field,b]);
}


// Keep the original groups and IDs: existing links, history, shortcuts and settings remain valid.
icons5.car649='<path d="m5 11 2-5h10l2 5M3 11h18v7H3zM5 18v2M19 18v2M6 14h2M16 14h2"/>';
const moreCategories649=[
 ['Arbeitszeit','clock',[['morePage','general'],['morePage','targets'],['morePage','standard'],['morePage','vacsettings']]],
 ['Fahrten & Reisen','car649',[['morePage','routes640'],['morePage','sites643'],['morePage','travels644'],['morePage','expenses640'],['morePage','tax640']]],
 ['Kostenstellen','cc648',[['morePage','cc648']]],
 ['Auswertungen','chart',[['dashboard','stats640'],['dashboard','week'],['dashboard','year'],['dashboard','ccReport648']]],
 ['Einstellungen','settings',[['morePage','appearance'],['morePage','widgets604'],['morePage','gestures609'],['morePage','shortcuts630']]],
 ['Datensicherung','arrow',[['morePage','backup'],['morePage','export']]],
 ['Über die App','note',[['morePage','about']]]
];
// Include any additional existing destination rather than silently dropping it.
const listed649=new Set(moreCategories649.flatMap(c=>c[2].filter(x=>x[0]==='morePage').map(x=>x[1])));for(const [id] of groups5.morePage.items)if(id!=='more'&&!listed649.has(id))moreCategories649[4][2].push(['morePage',id]);
// 6.4.12 – real navigation pages, never overlay menus.
const roots6412={dashboard:'dash',edit:'entry',overview:'calendar',timeAccount:'balance',morePage:'more'};
const menuViews6412={},categoryViews6412={},menuParents6412={};


for(const [g,group] of Object.entries(groups5)){
 if(g==='morePage'){menuViews6412[g]='more';continue;}
 const id='menu6412_'+g,list=listPage6412(id,group.label);menuViews6412[g]=id;menuParents6412[id]=[g,roots6412[g]];
 for(const [key,title,icon] of group.items)menuLink6412(list,title,icon,()=>navigate5(g,key));
}
const root6412=views5.more.el;root6412.classList.add('navPage6412');root6412.dataset.navTitle='Mehr';const rootLinks6412=root6412.querySelector('.navlinks');rootLinks6412.replaceChildren();
for(const [i,c] of moreCategories649.entries()){
 const id='category6412_'+i,list=listPage6412(id,c[0]);categoryViews6412[id]=c;menuParents6412[id]=['morePage','more'];menuLink6412(rootLinks6412,c[0],c[1],()=>navigate5('morePage',id));
 for(const [g,key] of c[2]){const item=groups5[g].items.find(x=>x[0]===key);if(!item)continue;menuLink6412(list,key==='cc648'?'Kostenstellen verwalten':key==='ccReport648'?'Kostenstellenauswertung':item[1],item[2],()=>navigate5(g,key));}
}
// All group destinations keep their original group and IDs (history, calendar, export, shortcut).
const editView6412=makeView5('morePage','ccEdit6412',[ccEdit648]);editView6412.dataset.navTitle='Kostenstelle bearbeiten';menuParents6412.ccEdit6412=['morePage','cc648'];
const editFields6412=[ccNum648,ccLabel648,ccColor648,ccFav648,ccArchive648,ccSort648].map(f=>f.id);draftGroups609.ccEdit6412=editFields6412;draftGroups609.cc648=draftGroups609.cc648.filter(id=>!editFields6412.includes(id));markClean609('cc648','ccEdit6412');
const widgetView6412=makeView5('morePage','widgets604');widgetView6412.dataset.navTitle='Dashboard anpassen';
const widgetList6412=card640(widgetView6412,'Widgets');

button640(widgetView6412,'Standardlayout wiederherstellen',()=>{prefs52={order:items52.map(x=>x.id),hidden:[...newWidgetIds615]};widgets52();drawWidgets6412()});
editWidgets52=()=>navigate5('morePage','widgets604');customize52.onclick=editWidgets52;
// Calendar long-press action menu is a real page as well.
const dayView6412=makeView5('morePage','dayActions6412');dayView6412.dataset.navTitle='Tagesaktionen';const dayList6412=el640('div','navlinks');dayView6412.append(dayList6412);let day6412='';

dayActions609=async d=>{if(!d)return;day6412=d;drawDay6412();await navigate5('overview','dayActions6412')};
// Back uses existing guarded local history, preserving actual origin (including cross-group links).
const pageBack6412=el640('button','pageBack6412','');pageBack6412.type='button';pageBack6412.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';pageBack6412.setAttribute('aria-label','Zurück zur vorherigen Seite');header5.insertBefore(pageBack6412,header5.firstElementChild);pageBack6412.hidden=true;
pageBack6412.onclick=()=>{if(navIndex609>0)return historyStep609(-1);const parent=menuParents6412[sub5]||[group5,roots6412[group5]];return navigate5(...parent)};

const commitBefore6412=commitNav609;commitNav609=function(g,id,index=null){const from=sub5,wasEdit=from==='ccEdit6412';const result=commitBefore6412(g,id,index);if(!result)return result;if(wasEdit&&id!==from){ccRefresh648();markClean609('ccEdit6412');}if(id==='ccEdit6412'&&from!==id){ccEditLoad648(navHistory609[navIndex609]?.ccId6412||'');syncCCSwitches649();markClean609('ccEdit6412');}if(id==='widgets604')drawWidgets6412();if(id==='ccReportSettings6413')ccRefreshReportSettings6413();if(id==='dayActions6412')drawDay6412();if(from!==id){ccPickerOpen6412=false;drawCCDash648();document.querySelectorAll('.inlineTime6412').forEach(x=>x.remove());for(const [,b] of timeButtons52)b.setAttribute('aria-expanded','false');monthTitle522.setAttribute('aria-expanded','false');}syncNav6412();return result};
const headerBefore6412=header6;header6=function(){headerBefore6412();syncNav6412()};
// No drawer can be opened by a button, keyboard or swipe. Keep legacy DOM inert for compatibility.
openGroup609=function(g){if(!menuViews6412[g])return false;return navigate5(g,menuViews6412[g])};
toggle5=function(open){if(open)return openGroup609(group5);open5=false;};
drawer5.hidden=true;drawer5.inert=true;backdrop5.hidden=true;document.body.classList.remove('drawerOpen');document.querySelector('main').inert=false;document.querySelector('nav').inert=false;menu5.onclick=()=>openGroup609(group5);
for(const b of document.querySelectorAll('nav button'))b.onclick=()=>{const g=b.dataset.page;if(g==='morePage')return navigate5(g,'more');if(g===group5&&sub5===roots6412[g])return openGroup609(g);return page(g)};
// Keep inline choices open during live clock refresh; close only on navigation/selection.
const drawCCBefore6412=drawCCDash648;drawCCDash648=function(){drawCCBefore6412();if(ccDash648.hidden){ccPickerOpen6412=false;return;}drawCCPicker6412(state.punch53?.cc648?.switches.at(-1)?.id||'');};
const ccAppearanceLink6413=card640(views5.appearance.el,'Kostenstellen');button640(ccAppearanceLink6413,'Kostenstellenauswertung – Darstellung',()=>navigate5('morePage','ccReportSettings6413'));
ccRefreshReportSettings6413();syncNav6412();
ccRefresh648();loadSite643(siteId643.value);ccEntry648.set(ccDraft648($('date').value));ccShowEntry648();markClean609('entry');drawCCDash648();ccReport648();

// 6.4.14 – visual reports; existing calculations and exports remain the source of truth.
const yearView6414=views5.year.el, legacyYear6414=el640('div');legacyYear6414.hidden=true;while(yearView6414.firstChild)legacyYear6414.append(yearView6414.firstChild);yearView6414.append(legacyYear6414);
yearView6414.dataset.navTitle='Jahresstatistik';statsView640.dataset.navTitle='Auswertungen';
const yearControls6414=card640(yearView6414,''),yearBody6414=el640('div','report6414');yearView6414.append(yearBody6414);
const statsOverview6414=el640('div','report6414');statsView640.insertBefore(statsOverview6414,statsBody640);
const detail6414={};for(const [id,title] of Object.entries({yearMonths:'Monatsentwicklung',yearAbsence:'Abwesenheitsdetails',yearCompare:'Vorjahresvergleich',yearExport:'Export & Drucken',statsAbsence:'Anwesenheit & Abwesenheit',statsWork:'Arbeitszeitdetails',statsLedger:'Zeitkontobewegungen',statsExport:'Export & Drucken'})){const v=makeView5('dashboard',id+'6414');v.dataset.navTitle=title;detail6414[id]=v;}
detail6414.statsWork.append(statsBody640);const exportCard6414=card640(detail6414.statsExport,'Arbeitszeitbericht');for(const b of [...sc640.querySelectorAll('button')])exportCard6414.append(b);
let year6414=currentYear(),anchor6414=nowDay(),selMonth6414=-1,selWeekday6414=-1;
const months6414=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],short6414=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'],days6414=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];





// Mutually exclusive day categories; no future dates or days before the account begins.
const attendanceLabels6414={work:'Arbeit',vac:'Urlaub',sick:'Krankheit',holiday:'Feiertage',comp:'Freizeitausgleich',free:'Arbeitsfrei',missing:'Fehlende Einträge'};






const ys6414=stepper6414(yearControls6414,()=>yearStep6414(-1),()=>yearStep6414(1));


const choices6414=el640('div','reportPeriods6414'),periodButtons6414=[];for(const opt of period640.options){const b=el640('button','',opt.textContent);b.type='button';b.onclick=()=>{period640.value=opt.value;selWeekday6414=-1;anchor6414=nowDay();setPeriod6414()};choices6414.append(b);periodButtons6414.push([opt.value,b])}sc640.prepend(choices6414);sc640.querySelector('h3').hidden=true;period640.closest('label').hidden=true;
const ss6414=stepper6414(sc640,()=>stepStats6414(-1),()=>stepStats6414(1));sc640.insertBefore(ss6414.a.parentElement,statsFrom640.closest('label'));





const prevRefreshStats6414=refreshStats640;refreshStats640=function(){prevRefreshStats6414();if(sub5==='stats640')drawStats6414();else if(['statsAbsence6414','statsLedger6414'].includes(sub5))drawDetail6414(sub5)};period640.onchange=()=>{anchor6414=nowDay();setPeriod6414()};for(const f of [statsFrom640,statsTo640])f.onchange=()=>{period640.value='custom';selWeekday6414=-1;refreshStats640()};


const prevCommit6414=commitNav609;commitNav609=function(...args){const result=prevCommit6414(...args);if(!result)return result;if(sub5==='year'){month5.hidden=true;drawYear6414()}else if(sub5==='stats640')drawStats6414();else if(sub5.endsWith('6414'))drawDetail6414(sub5);return result};
const prevRender6414=render;render=function(){prevRender6414();if(sub5==='year')drawYear6414();else if(sub5.endsWith('6414'))drawDetail6414(sub5)};

// 6.4.15 – optional dashboard widgets, read-only projections of existing records.
const widgetDefaults615={hintStyle:'minimal',style:'list',missing:true,unassigned:true,travel:true,backup:true,vacation:false,holiday:false,backupDays:7,lookback:30,activeMode:'single',activeCostTime:'minutes',activeBar:true,activeRemaining:true,activeAuto:true};

const widgetCheck615=checkState620;checkState620=function(s){widgetCheck615(s);const p=s.widget615;if(p==null)return;ensure620(object620(p)&&(p.hintStyle===undefined||['list','compact','minimal'].includes(p.hintStyle))&&['list','chart'].includes(p.style)&&['missing','unassigned','travel','backup','vacation','holiday'].every(k=>typeof p[k]==='boolean')&&[3,7,14,30].includes(p.backupDays)&&[7,14,30,90].includes(p.lookback)&&(p.activeMode===undefined||['single','combined','minimal'].includes(p.activeMode))&&(p.activeCostTime===undefined||['quarter','minutes','seconds'].includes(p.activeCostTime))&&['activeBar','activeRemaining','activeAuto'].every(k=>p[k]===undefined||typeof p[k]==='boolean'),'Ungültige Dashboard-Widget-Einstellungen.')};
icons5.bell615='<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>';
const widgetEls615=Object.fromEntries(newWidgetIds615.map(id=>[id,items52.find(w=>w.id===id).el]));



// 6.4.18: planned pause windows for the live projection only. Never modify a punch or saved entry.



// Clip recurring local-clock windows to the credited interval, merge overlap (including midnight).





// 6.4.20: fine-grained display only, anchored to credited start and rounded switch boundaries.

// Credited totals are unchanged; optional finer clock applies only to a running assignment.







// 6.4.17 – ordinary settings pages using the existing iOS list components.
const hintsView615=makeView5('dashboard','hintsDetail615');hintsView615.dataset.navTitle='Hinweise';hintsView615.classList.add('navPage6412','settings617');
const hintDays617=makeView5('dashboard','hintDays617');hintDays617.dataset.navTitle='Arbeitstage';hintDays617.classList.add('navPage6412','settings617');let hintKind615='missing';













const iconWidgets617={dashTotal:'wallet',dashActual:'clock',dashTarget:'clock',dashVacation:'vac6',dashSick:'calendar',punch541:'clock',ccToday615:'cc648',ccActive615:'cc648',hints615:'bell615',activeWork616:'clock'};
const widgetSettings615=makeView5('morePage','widgetSettings615');widgetSettings615.dataset.navTitle='Aktive Arbeitszeit';

const selectPage617=page617('widgetSelect617','Widget-Auswahl'),orderPage617=page617('widgetOrder617','Widget-Reihenfolge'),costPage617=page617('widgetCost617','Kostenstellen heute'),hintPage617=page617('widgetHints617','Hinweis-Widget'),previewPage617=page617('widgetPreview617','Dashboard-Vorschau');
for(const v of [widgetView6412,widgetSettings615,selectPage617,orderPage617,costPage617,hintPage617,previewPage617])v.classList.add('navPage6412','settings617');menuParents6412.widgetSettings615=['morePage','widgets604'];menuParents6412.hintsDetail615=['dashboard','dash'];menuParents6412.hintDays617=['dashboard','hintsDetail615'];










drawWidgets6412=drawDashboardMenu617;
// Keep hints available even if the dashboard widget is disabled or currently empty.
menuLink6412(views5.menu6412_dashboard.el.querySelector('.navlinks'),'Hinweise','bell615',()=>navigate5('dashboard','hintsDetail615'));
// 6.4.18 – Pausenzeiten: ordinary iOS settings page, backed up with state.settings.
const livePauseView618=makeView5('morePage','livePause618');livePauseView618.dataset.navTitle='Pausenzeiten';livePauseView618.classList.add('navPage6412','settings617');menuParents6412.livePause618=['morePage','category6412_0'];
menuLink6412(views5.category6412_0.el.querySelector('.navlinks'),'Pausenzeiten','clock',()=>navigate5('morePage','livePause618'));
const livePauseCheck618=checkState620;checkState620=function(s){livePauseCheck618(s);ensure620(s.settings.livePause618===undefined||validLivePause618(s.settings.livePause618),'Ungültige Live-Pausenzeiten.')};




let liveQuarter618=null;


const baseWidgets615=widgets52;widgets52=function(){baseWidgets615();refreshWidgets615()};
const baseCCDash615=drawCCDash648;drawCCDash648=function(){baseCCDash615();refreshLive618()};
const baseRender615=render;render=function(){baseRender615();refreshWidgets615();if(sub5==='hintsDetail615')drawHintDetails615();if(sub5==='hintDays617')drawHintDays617()};
const baseCommit615=commitNav609;commitNav609=function(...args){const r=baseCommit615(...args);if(r){syncWidgetSettings615();if(sub5==='livePause618')drawLivePause618();if(sub5==='hintsDetail615')drawHintDetails615();if(sub5==='hintDays617')drawHintDays617();if(sub5==='dash')refreshWidgets615()}return r};
const baseBackupLog615=logBackup620;logBackup620=function(kind){baseBackupLog615(kind);drawHints615()};

setInterval(()=>{if(!document.hidden&&sub5==='dash'){const at=new Date();if(liveQuarter618!==Math.floor(+at/900000))refreshLive618(at);else tickCostDisplay6420(at)}},1000);
setInterval(()=>{if(!document.hidden&&sub5==='dash'){refreshLive618();drawHints615()}},15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&sub5==='dash')refreshWidgets615()});
syncWidgetSettings615();refreshWidgets615();

// 6.4.21 – compact entry layout, shared balance visual and central overtime setting.
const timeFold6421=el640('details','entryGroup602 timeFold6421'),timeHead6421=el640('summary','timeHead6421');timeHead6421.innerHTML=icon5('clock');const timeWords6421=el640('span','timeWords6421'),timeRange6421=el640('strong'),timeGross6421=el640('small');timeWords6421.append(el640('span','','Arbeitszeit'),timeGross6421);timeHead6421.append(timeWords6421,timeRange6421);timeFold6421.append(timeHead6421);timeGroup602.after(timeFold6421);for(const id of ['begin','end'])timeFold6421.append($(id).closest('label'));timeFold6421.append(quickEntry6);
const balanceNew6421=el640('div','balanceCard6421');previewBox6.after(balanceNew6421);previewBox6.classList.add('oldBalance6421');pauseGroup602.after(balanceNew6421);balanceNew6421.after(ccEntry648.wrap);ccEntry648.wrap.after(flightGroup645);
// Keep the existing stamping controls and all route/notes safety paths; only compact the presentation.

const basePreview6421=preview;preview=function(...args){const r=basePreview6421(...args);syncEntry6421();return r};
const baseLoad6421=loadEntry;loadEntry=function(...args){const r=baseLoad6421(...args);timeFold6421.open=false;syncEntry6421();return r};
for(const id of ['begin','end','break','status'])$(id).addEventListener('input',syncEntry6421);
const baseReview6421=reviewPunch541;reviewPunch541=function(){const r=baseReview6421();const p=state.punch53,old=sheet52.querySelector('.punchSummary541'),form=sheet52.querySelector('.punchReview541');if(!p?.out||!old||!form)return r;const timeCard=el640('div','balanceCard6421 reviewTime6421');old.before(timeCard);const timeLine=el640('div','reviewRange6421');timeLine.append(el640('small','','Arbeitszeit'),el640('strong','',time(punchBegin6433(p))+' – '+(punchEndValue623(p)||'–:–')));form.before(timeLine);old.classList.add('oldBalance6421');const cs=[...form.querySelectorAll('input,select,textarea')];for(const [i,title] of [[0,'Frühstück'],[1,'Mittag']]){const c=cs[i],label=c.closest('label'),sw=el640('button','travelMealSwitch646');sw.type='button';sw.setAttribute('role','switch');sw.setAttribute('aria-label',title);sw.setAttribute('aria-checked',String(Number(c.value)>0));c.classList.add('reviewPauseHidden6421');label.append(sw);sw.onclick=()=>{c.value=Number(c.value)>0?'0':i===0?'15':'30';sw.setAttribute('aria-checked',String(Number(c.value)>0));c.dispatchEvent(new Event('input',{bubbles:true}))}}const note=cs[3]?.closest('label');if(note){const fold=el640('details','reviewNote6421');fold.append(el640('summary','','Notiz hinzufügen / bearbeiten'));note.before(fold);fold.append(note);fold.open=!!cs[3].value}const update=()=>{const range=punchReviewRange658(p),duration=ccDuration648(range.begin,range.end),pause=cs.slice(0,3).reduce((n,c)=>n+Number(c.value),0);if(duration===null){timeCard.replaceChildren();hint640(timeCard,'Keine gültige Endzeit. Bitte Arbeitszeit korrigieren.')}else ccBalance6421(timeCard,Math.max(0,duration-pause),target(p.day))};for(const c of cs)c.addEventListener('input',update);update();if(ccReview648)timeCard.after(ccReview648.wrap);
 // Reuse the live balance and all original save/manual handlers; only rearrange the review presentation.
 timeLine.after(timeCard);const caption=el640('div','reviewSection6431','PAUSEN');form.before(caption);
 for(const [i,title,icon] of [[0,'Frühstückspause','coffee602'],[1,'Mittagspause','coffee602'],[2,'Weitere Pause (Min.)','clock']]){const field=cs[i],row=field?.closest('label');if(!row)continue;for(const n of [...row.childNodes])if(n.nodeType===3)n.remove();const words=iconLabel617(icon,title);row.prepend(words);if(i<2){const refresh=()=>{const sub=words.querySelector('small')||el640('small');sub.textContent=Number(field.value)+' Minuten';if(!sub.parentNode)words.querySelector('.words617').append(sub)};field.addEventListener('input',refresh);refresh()}}
 const fold=form.querySelector('.reviewNote6421');if(fold){const head=fold.querySelector('summary');head.replaceChildren(iconLabel617('note','Notiz hinzufügen / bearbeiten'))}
 const manual=[...sheet52.querySelectorAll('button')].find(b=>b.textContent==='Manuell bearbeiten');if(manual)manual.classList.add('reviewManual6431');return r};
const overtimePage6421=makeView5('morePage','ccOvertime6421');overtimePage6421.dataset.navTitle='Überstundenzuordnung';overtimePage6421.classList.add('navPage6412','settings617');menuParents6412.ccOvertime6421=['morePage','category6412_4'];

menuLink6412(views5.category6412_4.el.querySelector('.navlinks'),'Überstundenzuordnung','cc648',()=>navigate5('morePage','ccOvertime6421'));
const overLinkCC6421=el640('div','navlinks');ccView648.append(overLinkCC6421);menuLink6412(overLinkCC6421,'Überstundenzuordnung','cc648',()=>navigate5('morePage','ccOvertime6421'));
const baseNav6421=commitNav609;commitNav609=function(...args){const r=baseNav6421(...args);if(r&&sub5==='ccOvertime6421')drawOverSettings6421();return r};
const baseCheck6421=checkState620;checkState620=function(s){baseCheck6421(s);if(s.cc648?.overtimeMode6421!==undefined)ensure620(['auto','manual'].includes(s.cc648.overtimeMode6421),'Ungültige Überstundeneinstellung.');for(const [d,e] of Object.entries(s.entries)){const o=e.cc648?.overtime6421;if(o===undefined)continue;const rows=e.cc648.rows,net=rows.reduce((n,r)=>n+r.minutes,0);ensure620(object620(o)&&nonneg620(o.target)&&['auto','manual'].includes(o.mode)&&Array.isArray(o.rows)&&o.rows.length===rows.length&&new Set(o.rows.map(r=>r.id)).size===rows.length&&o.rows.every(r=>object620(r)&&nonneg620(r.minutes)&&rows.some(x=>x.id===r.id&&r.minutes<=x.minutes+1e-7))&&Math.abs(o.rows.reduce((n,r)=>n+r.minutes,0)-Math.max(0,net-o.target))<1e-7,'Ungültige Überstundenaufteilung: '+d)}};
syncEntry6421();ccEntry648.update();markClean609('entry');

// 6.4.22 – theme-native trip preferences, stored with the existing tax backup data.
const tripSettings6422=makeView5('morePage','tripSettings6422');tripSettings6422.dataset.navTitle='Baustellenfahrten';tripSettings6422.classList.add('navPage6412','settings617');menuParents6412.tripSettings6422=['morePage','category6412_4'];
menuLink6412(views5.category6412_4.el.querySelector('.navlinks'),'Baustellenfahrten','car649',()=>navigate5('morePage','tripSettings6422'));


const baseNav6422=commitNav609;commitNav609=function(...args){const r=baseNav6422(...args);if(r&&sub5==='tripSettings6422')drawTripSettings6422();return r};
const baseCheck6422=checkState620;checkState620=function(s){baseCheck6422(s);const p=s.tax640?.tripPrefs6422;if(p!==undefined)ensure620(object620(p)&&['list','quick','minimal'].includes(p.layout)&&['car','company'].includes(p.vehicle)&&['work','home'].includes(p.origin)&&['work','home','none'].includes(p.back)&&['distances','siteVehicle','recent','suggestCC'].every(k=>typeof p[k]==='boolean'),'Ungültige Baustellenfahrten-Einstellungen.')};

// 6.4.23 – profile list and edit page, using the existing navigation and form.
const siteEdit6423=makeView5('morePage','siteEdit6423');siteEdit6423.dataset.navTitle='Baustelle bearbeiten';siteEdit6423.classList.add('navPage6412','settings617');sitesView643.dataset.navTitle='Baustellen';sitesView643.classList.add('navPage6412','settings617');menuParents6412.siteEdit6423=['morePage','sites643'];siteEdit6423.append(siteCard643);siteId643.closest('label').hidden=true;const siteSave6423=siteCard643.querySelector('button.primary'),siteDelete6423=[...siteCard643.querySelectorAll('button')].find(b=>b.textContent==='Profil löschen');siteSave6423.before(ccSite648.closest('label'));button640(siteCard643,'Abbrechen',()=>historyStep609(-1));siteList643.classList.add('siteProfileList6423','settingsCard611','group617');draftGroups609.siteEdit6423=draftGroups609.sites643;delete draftGroups609.sites643;


refreshSites643=function(){const old=siteId643.value;siteId643.replaceChildren(new Option('Neue Baustelle',''),...sites643().map(s=>new Option(s.name,s.id)));siteId643.value=sites643().some(s=>s.id===old)?old:'';siteList643.replaceChildren(el640('h3','sectionTitle617','Gespeicherte Baustellen'));link617(siteList643,'Neue Baustelle','plus',()=>openSiteEdit6423());for(const s of orderedSites6422())link617(siteList643,s.name,'car649',()=>openSiteEdit6423(s.id),num640(s.workKm)+' km ab Betrieb', (s.vehicle==='company'?'Betriebswagen':'Eigener Pkw')+' · '+num640(s.homeKm)+' km ab Wohnung');if(!sites643().length)siteList643.append(el640('p','settingsHint611','Noch keine Baustellen hinterlegt.'));};
const baseSiteLoad6423=loadSite643;loadSite643=function(id=''){baseSiteLoad6423(id);siteDelete6423.hidden=!id;markClean609('siteEdit6423')};
const navBefore6423=commitNav609;commitNav609=function(g,id,index=null){if(tripOpen6423)return false;const before=sub5,r=navBefore6423(g,id,index);if(r&&id==='siteEdit6423'&&before!==id){loadSite643(navHistory609[navIndex609]?.site6423||'');siteEdit6423.dataset.navTitle=siteId643.value?'Baustelle bearbeiten':'Neue Baustelle';syncNav6412()}return r;};
const guardBefore6423=guardNav609;guardNav609=async function(...args){if(tripOpen6423){await tripOpen6423.cancel();return false}return guardBefore6423(...args)};
const sheetBefore6423=openSheet52;openSheet52=function(...args){if(tripOpen6423?.host===sheet52)tripOpen6423.close();return sheetBefore6423(...args)};sheet52.addEventListener('close',()=>{if(tripOpen6423?.host===sheet52&&!sheet52.open)tripOpen6423.close()});sheet52.addEventListener('cancel',e=>{if(tripOpen6423?.host===sheet52){e.preventDefault();e.stopImmediatePropagation();tripOpen6423.cancel()}},true);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tripOpen6423?.host!==sheet52&&tripOpen6423){e.preventDefault();tripOpen6423.cancel()}},true);
refreshSites643();markClean609('siteEdit6423');


// 6.4.28 – browser haptics, isolated from navigation, scrolling and data.
// Coalesce input and result signals from the same user action.
const haptic6428=createHapticsBeta3();
// Keep the full existing save chain and its return value (including travel data).
const saveBefore6428=save;save=function(...args){const result=saveBefore6428.apply(this,args);if(result===true)haptic6428.signal('success');else if(result===false)haptic6428.signal('error');return result};
// Existing validation dialogs remain unchanged; informational notices are silent.
const noticeBefore6428=notice603;notice603=function(message){
 const text=String(message);
 if(/^(?:Bitte|Ungültig|Keine gültig)|fehlgeschlagen|nicht (?:gespeichert|zulässig|durchgeführt|möglich|gefunden|gelesen|länger|erlaubt)|darf nicht|konnte nicht|muss |besteht bereits|existiert bereits|außerhalb/i.test(text))haptic6428.signal('error');
 return noticeBefore6428.call(this,message);
};

// 6.4.29 – device-local haptics preference in the existing settings navigation.
icons5.haptic6429='<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M5 8v8M2 10v4M19 8v8M22 10v4M11 18h2"/>';
const hapticView6429=makeView5('morePage','hapticSettings6429');
hapticView6429.dataset.navTitle='Haptisches Feedback';hapticView6429.classList.add('navPage6412','settings617');
menuParents6412.hapticSettings6429=['morePage','category6412_4'];
menuLink6412(views5.category6412_4.el.querySelector('.navlinks'),'Haptisches Feedback','haptic6429',()=>navigate5('morePage','hapticSettings6429'));
const hapticCard6429=section617(hapticView6429,'Bedienung');
const hapticText6429=azTemplates.fragment('pages/settings/haptics.html'),hapticHint6429=hapticText6429.querySelector('[role=status]');
const hapticSwitch6429=switch617(hapticCard6429,'Haptisches Feedback','haptic6429',haptic6428.enabled,value=>{
 const saved=haptic6428.setEnabled(value);syncHaptic6429();if(!saved)hapticHint6429.textContent+=' Die Einstellung konnte nicht dauerhaft gespeichert werden.';
});
hapticSwitch6429.id='hapticEnabled6429';hapticSwitch6429.setAttribute('aria-label','Haptisches Feedback');hapticSwitch6429.closest('label').dataset.hapticIgnore='';
const hapticTest6429=link617(hapticCard6429,'Vibration testen','haptic6429',()=>{
 hapticHint6429.textContent=haptic6428.test()?'Test ausgelöst. Ob die Vibration spürbar ist, hängt vom Gerät und seinen Einstellungen ab.':'Die Vibration konnte nicht ausgelöst werden. Prüfe die Geräte- und Browsereinstellungen.';
});
hapticTest6429.id='hapticTest6429';hapticTest6429.dataset.hapticIgnore='';
hapticView6429.append(hapticText6429);

const navBefore6429=commitNav609;commitNav609=function(...args){const result=navBefore6429(...args);if(result&&sub5==='hapticSettings6429')syncHaptic6429();return result};
syncHaptic6429();

// 6.4.30 – app-wide choice UI. Original form controls retain their values, IDs and handlers.
const controls6430=(()=>{
 const mapped=new Map();let frame=0,active=null;
 const dialog=el640('dialog','pickerDialog6430');dialog.setAttribute('aria-labelledby','choiceTitle6430');document.body.append(dialog);
 if(typeof dialog.showModal!=='function')return {sync:()=>{}};
 const iconFor=title=>/datum|jahr|monat|gültig|heiligabend|silvester|urlaub|stichtag/i.test(title)?'calendar':/pause|zeit|stunde|minuten|beginn|ende/i.test(title)?'clock':/fahrzeug|verkehr|fahrt|entfernung|arbeitsort/i.test(title)?'car649':/kostenstelle/i.test(title)?'cc648':/betrag|erstattung|buchung|ausgabe/i.test(title)?'wallet':/farbe|design|erscheinungsbild/i.test(title)?'palette604':/beleg|notiz|beschreibung/i.test(title)?'note':'settings';
 function titleOf(s){const l=s.closest('label');if(l){const copy=l.cloneNode(true);copy.querySelectorAll('input,select,textarea,button,svg').forEach(n=>n.remove());const title=copy.textContent.trim();if(title)return title}return s.getAttribute('aria-label')|| (s.closest('.designGroup54')?'Designprofil':'Auswahl');}
 function allowed(s){return !s.multiple&&s.size<=1&&!s.hidden&&!s.closest('.pickerSource6425,.tripPage6423')&&!s.matches('.travelMealOriginal646,.reviewPauseHidden6421,.pauseOriginal6,.source6430')&&!s.closest('label')?.querySelector('input[type=checkbox],button:not(.choice6430)')&&getComputedStyle(s).display!=='none'&&!!s.closest('main,.sheet52')}
 function isSwitch(s){const opts=[...s.options];return opts.length===2&&opts.every(o=>['0','1'].includes(o.value))&&opts.every(o=>/^(ja|nein|ein|aus)$/i.test(o.textContent.trim()))&& !/beleg entfernen/i.test(titleOf(s));}
 function choose(s,index){if(!s.isConnected||s.disabled)return;const opt=s.options[index];if(!opt||opt.disabled||opt.hidden||opt.parentElement?.disabled)return;if(s.selectedIndex===index)return;s.selectedIndex=index;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));sync();schedule()}
 function close(){if(dialog.open)dialog.close()}
 dialog.addEventListener('close',()=>{const old=active;active=null;dialog.replaceChildren();if(old?.isConnected&&!old.disabled)old.focus({preventScroll:true});schedule()});
 function open(s,b){if(dialog.open||s.disabled||!s.isConnected)return;active=b;const title=titleOf(s),icon=iconFor(title),inner=el640('div','pickerInner6430 settings617'),head=el640('div','tripHead6423'),back=el640('button','','‹');back.type='button';back.setAttribute('aria-label','Zurück');back.onclick=close;const h=el640('h2','',title);h.id='choiceTitle6430';head.append(back,h);inner.append(head);const list=section617(inner,'Auswählen');let group=null;for(const [i,opt] of [...s.options].entries()){if(opt.hidden||opt.parentElement?.hidden)continue;const g=opt.parentElement.tagName==='OPTGROUP'?opt.parentElement:null;if(g&&g!==group)list.append(el640('h3','sectionTitle617',g.label));group=g;const row=choiceRow650(icon,opt.textContent,i===s.selectedIndex);row.disabled=opt.disabled||!!g?.disabled;row.onclick=()=>{close();choose(s,i)};list.append(row)}if(!list.querySelector('button'))list.append(el640('p','settingsHint611','Keine Auswahl verfügbar.'));dialog.replaceChildren(inner);try{dialog.showModal();dialog.scrollTop=0;back.focus({preventScroll:true})}catch{dialog.replaceChildren();active=null;try{s.showPicker?.()}catch{}}}
 function update(s,b){const disabled=s.matches(':disabled');if(b.disabled!==disabled)b.disabled=disabled;if(b.hidden!==s.hidden)b.hidden=s.hidden;const title=titleOf(s),value=s.selectedOptions[0]?.textContent||'Auswählen',sw=isSwitch(s);const stamp=JSON.stringify([title,value,sw,s.value]);if(b.stamp6430===stamp)return;b.stamp6430=stamp;b.setAttribute('aria-label',title+(sw?'':': '+value));if(sw){b.setAttribute('role','switch');b.setAttribute('aria-checked',String(s.value==='1'));b.removeAttribute('aria-haspopup');b.replaceChildren(el640('span','fahrtTrack645'))}else{b.removeAttribute('role');b.removeAttribute('aria-checked');b.setAttribute('aria-haspopup','dialog');b.replaceChildren(el640('span','choiceValue6430',value),el640('span','chevron617','›'))}}
 function sync(){for(const [s,b] of mapped){if(!s.isConnected||s.nextElementSibling!==b){b.remove();s.classList.remove('source6430');s.removeAttribute('aria-hidden');if(s.oldTab6430===null)s.removeAttribute('tabindex');else s.setAttribute('tabindex',s.oldTab6430);mapped.delete(s)}}for(const s of document.querySelectorAll('main select,.sheet52 select')){if(!mapped.has(s)){if(!allowed(s))continue;const b=el640('button','choice6430');b.type='button';s.oldTab6430=s.getAttribute('tabindex');s.classList.add('source6430');s.tabIndex=-1;s.setAttribute('aria-hidden','true');s.after(b);mapped.set(s,b);b.onclick=e=>{e.preventDefault();if(isSwitch(s))choose(s,[...s.options].findIndex(o=>o.value===(s.value==='1'?'0':'1')));else open(s,b)};s.addEventListener('invalid',e=>{if(mapped.get(s)===b){e.preventDefault();open(s,b)}})}update(s,mapped.get(s))}
 for(const row of document.querySelectorAll('main .row640,.sheet52 .row640')){const f=row.querySelector(':scope > input,:scope > select'),label=row.firstElementChild;if(!f||label?.tagName!=='SPAN'||label.querySelector('svg')||label.classList.contains('fieldLabel6430'))continue;const title=label.textContent;label.classList.add('fieldLabel6430');label.insertAdjacentHTML('afterbegin',icon5(iconFor(title)))}
 for(const f of document.querySelectorAll('main label input[type=text],main label input[type=number],.sheet52 label input[type=text],.sheet52 label input[type=number]')){if(!f.placeholder&&!f.readOnly&&!f.disabled)f.placeholder='Eingeben';if(f.type==='number'&&!f.inputMode)f.inputMode=f.step==='1'?'numeric':'decimal'}
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync()})}
 document.addEventListener('click',schedule,true);document.addEventListener('input',schedule,true);document.addEventListener('change',schedule,true);
 new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'&&r.target.matches('select,option,optgroup')||r.type==='childList'&&(r.target.matches?.('select,optgroup')||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches('select,input,label')||n.querySelector('select,input,label'))))))schedule()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled','hidden','selected','label']});
 sync();return {sync,schedule};
})();
// Keep choice labels current after programmatic loads and navigation.
const renderBefore6430=render;render=function(...args){const result=renderBefore6430.apply(this,args);controls6430.schedule?.();return result};
// Two older management screens now use a list and a dedicated in-place editor.

const places6430=management6430(routesView640,rc640,profileList640,retro640,pId640,'routes640',id=>loadProfile640(id),{title:'Arbeitsorte & Standardweg',add:'Neuen Arbeitsort anlegen',edit:'Arbeitsort bearbeiten',icon:'pin6425'});
const expenses6430=management6430(expenseView640,ec640,expenseList640,null,eId640,'expenses640',id=>loadExpense640(id),{title:'Ausgaben & Dienstreisen',add:'Neue Ausgabe erfassen',edit:'Ausgabe bearbeiten',icon:'wallet'});
const profilesBefore6430=refreshProfiles640;refreshProfiles640=function(){profilesBefore6430();profileList640.replaceChildren(el640('h3','sectionTitle617','Gespeicherte Arbeitsorte'));const places=[...tax640().places].sort((a,b)=>b.from.localeCompare(a.from));if(!places.length)profileList640.append(el640('p','empty6430','Noch keine Arbeitsorte hinterlegt.'));for(const p of places)link617(profileList640,p.name,'pin6425',()=>places6430.start(p.id),num640(p.km)+' km',(p.standard?'Standard · ':'')+'ab '+p.from);controls6430.schedule?.()};
const expensesBefore6430=refreshExpenses640;refreshExpenses640=function(){expensesBefore6430();expenseList640.replaceChildren(el640('h3','sectionTitle617','Erfasste Ausgaben'));const items=[...tax640().expenses].sort((a,b)=>b.date.localeCompare(a.date));if(!items.length)expenseList640.append(el640('p','empty6430','Noch keine Ausgaben erfasst.'));for(const e of items){link617(expenseList640,e.note,'wallet',()=>expenses6430.start(e.id),money640(e.cents-e.reimb),e.date+' · '+e.category);if(e.attachment)link617(expenseList640,'Beleg öffnen / exportieren','note',()=>exportReceipt640(e.attachment))}controls6430.schedule?.()};
refreshProfiles640();refreshExpenses640();
const loadPlaceBefore6430=loadProfile640;loadProfile640=function(...args){const result=loadPlaceBefore6430(...args);places6430.syncEditor();controls6430.schedule?.();return result};
const loadExpenseBefore6430=loadExpense640;loadExpense640=function(...args){const result=loadExpenseBefore6430(...args);expenses6430.syncEditor();controls6430.schedule?.();return result};
// The dedicated attachment button delegates to the original native file input.
const fileRow6430=eFile640.closest('label'),filePick6430=el640('button','choice6430');filePick6430.type='button';filePick6430.setAttribute('aria-label','Belegdatei auswählen');eFile640.classList.add('attachmentSource6430');eFile640.tabIndex=-1;eFile640.setAttribute('aria-hidden','true');eFile640.after(filePick6430);

filePick6430.onclick=e=>{e.preventDefault();eFile640.click()};eFile640.addEventListener('change',syncAttachment6430);const loadAttachmentBefore6430=loadExpense640;loadExpense640=function(...args){const result=loadAttachmentBefore6430(...args);syncAttachment6430();return result};syncAttachment6430();
// Existing subpages retain their navigation; show their own names instead of the parent tab.
const titleRoots6430=new Set(Object.values(roots6412));for(const g of Object.values(groups5))for(const [id,title] of g.items){const v=views5[id]?.el;if(v&&!titleRoots6430.has(id)&&!v.dataset.navTitle)v.dataset.navTitle=title}
const navBefore6430=commitNav609;commitNav609=function(...args){const previous=sub5;const result=navBefore6430.apply(this,args);if(result){if(previous!==sub5){if(previous==='routes640'&&places6430.opened)places6430.reset();if(previous==='expenses640'&&expenses6430.opened)expenses6430.reset()}controls6430.sync();if(['comp','pay','correct'].includes(sub5)){headTitle5.textContent=groups5.timeAccount.items.find(x=>x[0]===sub5)?.[1]||headTitle5.textContent;headSmall5.textContent=''}}return result};
// Leave existing app header, scroll reserve, calendar/time pickers and haptics intact.
controls6430.sync();


// 6.4.32 – expose existing punch53 metadata without modifying the entry or draft.


const entryStamps6432=el640('section','stampOriginal6432');entryStamps6432.id='entryStamps6432';entryStamps6432.setAttribute('aria-label','Originale Stempelzeiten');timeFold6421.after(entryStamps6432);
const dayStamps6432=el640('section','stampOriginal6432');dayStamps6432.id='dayStamps6432';dayStamps6432.setAttribute('aria-label','Gespeicherte Arbeitszeit und originale Stempelzeiten');dayList6412.before(dayStamps6432);
const beforeOriginalDay6432=drawDay6412;drawDay6412=function(...args){const result=beforeOriginalDay6432.apply(this,args);drawOriginalStamps6432(dayStamps6432,day6412,true);return result};
const beforeOriginalDisplay6432=stampDisplay53;stampDisplay53=function(...args){const result=beforeOriginalDisplay6432.apply(this,args);drawOriginalStamps6432(entryStamps6432,$('date').value);return result};
drawOriginalStamps6432(entryStamps6432,$('date').value);drawOriginalStamps6432(dayStamps6432,day6412,true);


// 6.4.33 – keep actual punch timestamps and cost-centre switches intact. Only credited boundaries are editable.




icons5.pencil6434='<path d="m4 16-1 5 5-1L20 8l-4-4L4 16zM14 6l4 4"/>';


const beforeEditStamp6433=stampDisplay53;stampDisplay53=function(...args){const result=beforeEditStamp6433.apply(this,args);if(state.punch53){const info=$('stampInfo53'),[title,...lines]=info.textContent.split('\n');punchStatusHead6434(info,title);if(lines.length)info.append(el640('span','punchStatusDetails6434',lines.join('\n')));}return result};
const beforeEditDash6433=updatePunch541;updatePunch541=function(...args){const result=beforeEditDash6433.apply(this,args);const title=$('punchStatus541').firstElementChild;if(state.punch53&&title)punchStatusHead6434(title,title.textContent);return result};
const beforeEditReview6433=reviewPunch541;reviewPunch541=function(...args){const result=beforeEditReview6433.apply(this,args);const p=state.punch53,line=sheet52.querySelector('.reviewRange6421');if(p?.out&&line)mountPunchReview658(p,line);return result};
// The existing time picker also persists changes to the beginning of a running day.
$('begin').addEventListener('change',()=>{const p=state.punch53;if(!p||p.out||p.day!==$('date').value)return;const value=$('begin').value,begin=value===time(roundPunch53(new Date(p.in)))?undefined:p.day+'T'+value;const error=applyPunchCorrection6433(p,begin,undefined);if(error){$('begin').value=time(punchBegin6433(p));preview();syncTime52();notice603(error)}});
stampDisplay53();updatePunch541();if(state.punch53)syncPunchCalc6433(state.punch53);

// Apply shared presentation after legacy initializers have bound the original controls.
applySharedDesign650();

// Beta 8: keep all destinations, but expose them directly in grouped navigation.
const moreLinks658=moreCategories649.map((_,i)=>[...views5['category6412_'+i].el.querySelector('.navlinks').children]);
rootLinks6412.remove();root6412.classList.add('moreGrouped658');
function moreGroup658(title,links){const heading=el640('h3','sectionTitle617',title),list=el640('div','navlinks');root6412.append(heading,list);for(const link of links)list.append(link);return list}
const workLinks658=moreGroup658('Arbeitszeit',moreLinks658[0]);menuLink6412(workLinks658,'Buchungsverlauf','list',()=>navigate5('timeAccount','history'));
const travelSettings658=moreLinks658[4].find(b=>b.querySelector('span')?.textContent==='Baustellenfahrten');
moreGroup658('Werbungskosten',[...moreLinks658[1],...(travelSettings658?[travelSettings658]:[])]);
moreGroup658('Kostenstellen',moreLinks658[2]);
moreGroup658('Auswertungen & Daten',[...moreLinks658[3],...moreLinks658[5]]);
moreGroup658('Einstellungen',moreLinks658[4].filter(b=>b!==travelSettings658));
const aboutLinks658=moreGroup658('App',moreLinks658[6]);
const aboutLabel658=aboutLinks658.querySelector('button span');if(aboutLabel658)aboutLabel658.textContent='Über die App';
about5.dataset.navTitle='Über die App';
for(const [id,parent] of Object.entries(menuParents6412))if(parent[1].startsWith('category6412_'))menuParents6412[id]=['morePage','more'];
