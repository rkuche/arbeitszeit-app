'use strict';
// Domain functions. Loaded before app.js to preserve the original declaration availability.

function vacationCost608(d){if(!target(d))return 0;const q=state.settings.vacYears?.[+d.slice(0,4)]||{};const md=d.slice(5);return (md==='12-24'&&q.half24===true||md==='12-31'&&q.half31===true)?0.5:1}

function vacNum608(n){return Number(n).toLocaleString('de-DE',{maximumFractionDigits:1,useGrouping:false})}

function vacDays608(n){return vacNum608(n)+' '+(n===1?'Urlaubstag':'Urlaubstage')}

function vacation(y){let q=state.settings.vacYears?.[y]||{},used=q.used??0,planned=0,sick=0;for(let [d,e] of Object.entries(state.entries)){if(+d.slice(0,4)!==y||!target(d))continue;if(e.status==='vac'){if(d<=nowDay())used+=vacationCost608(d);else planned+=vacationCost608(d)}if(e.status==='sick'&&d<=nowDay())sick++}return {used,planned,sick,allow:q.allow??null,carry:q.carry??0,rest:q.allow==null?null:q.allow+(q.carry??0)-used-planned}}

function showAllowance(){let q=state.settings.vacYears[$('vacYear').value]||{};$('vacAllowance').value=q.allow??'';$('vacCarry').value=q.carry??0;$('vacUsed').value=q.used??0;$('vacHalf24').value=q.half24===true?'1':'0';$('vacHalf31').value=q.half31===true?'1':'0'}

function selectRange607(day){if(anchor607===null){anchor607=day;vacFrom607.value=vacTo607.value=day}else{vacFrom607.value=anchor607<day?anchor607:day;vacTo607.value=anchor607<day?day:anchor607;anchor607=null}syncPlan607()}

function syncPlan607(){const a=vacFrom607.value,b=vacTo607.value,valid=!!a&&!!b&&b>=a&&b<=add(a,730);let days=0,existing=0; if(valid)for(let d=a;d<=b;d=add(d,1))if(target(d)>0){days+=vacationCost608(d);if(state.entries[d])existing++}planHint607.textContent=anchor607?'Enddatum antippen oder einen einzelnen Tag eintragen.':'Ersten und letzten Urlaubstag antippen. Monatswechsel sind möglich.';planRange607.textContent=valid?vacDays608(days)+' · freie Tage und Feiertage werden nicht berechnet.'+(existing?' '+existing+' vorhandene '+(existing===1?'Eintrag':'Einträge')+' im Zeitraum.':''):'Bitte einen gültigen Zeitraum auswählen (maximal zwei Jahre).';$('planVac').disabled=!valid||!days;
 const m=$('month').value;planCal607.replaceChildren();if(!m)return;for(const day of ['Mo','Di','Mi','Do','Fr','Sa','So'])planCal607.append(make52('small','',day));for(let i=0;i<(dt(m+'-01').getDay()+6)%7;i++)planCal607.append(make52('span'));
 for(const d of monthDays(m)){const e=state.entries[d],h=holiday(d),free=!target(d),sel=valid&&d>=a&&d<=b;let c=make52('button',(e?.status||(h?'holiday':free?'free':''))+(d===nowDay()?' today':'')+(sel?' range607':'')+(free?' free607':'')+(sel&&(d===a||d===b)?' edge607':''),String(+d.slice(8)));c.type='button';c.dataset.day=d;let status=e?statusNames[e.status]:h?'Feiertag':free?'Frei':'';if(sel&&!free&&!e)status='Auswahl';if(vacationCost608(d)===0.5&&(!e||e.status==='vac'||sel))status=e?.status==='vac'?'½ Urlaub':'½ Tag';if(status)c.append(make52('small','',status));c.setAttribute('aria-pressed',String(sel));c.setAttribute('aria-label',dt(d).toLocaleDateString('de-DE',{dateStyle:'full'})+(status?', '+status:'')+(sel?', ausgewählt':''));c.title=h||status;c.onclick=()=>{selectRange607(d);planCal607.querySelector('[data-day="'+d+'"]')?.focus({preventScroll:true})};planCal607.append(c)}
}
