'use strict';
// Domain functions. Loaded before app.js to preserve the original declaration availability.

function updateBreak(){ $('break').value=Number($('breakfast').value)+Number($('lunch').value)+Number($('extra').value);preview()}

function loadEntry(s){let e=state.entries[s];$('date').value=s;$('status').value=e?.status||'work';$('begin').value=e?.begin||state.settings.stdStart||'07:00';$('end').value=e?.end||state.settings.stdEnd||'15:33';let pause=e?.break??((state.settings.stdB??15)+(state.settings.stdL??30));let bf=e?.breakfast??(!e?(state.settings.stdB??15):(pause===45||pause===15?15:0)),lu=e?.lunch??(!e?(state.settings.stdL??30):(pause===45||pause===30?30:0));$('breakfast').value=bf;$('lunch').value=lu;$('extra').value=Math.max(0,pause-bf-lu);$('extraLabel').hidden=Number($('extra').value)===0;updateBreak();$('note').value=e?.note||'';toggleFields()}

function toggleFields(){let off=$('status').value!=='work';for(let id of ['begin','end','breakfast','lunch','extra','break'])$(id).disabled=off; $('begin').required=$('end').required=!off;preview()}

function preview(){let s=$('date').value;if(!s)return;let st=$('status').value,b=$('begin').value,en=$('end').value,p=+$('break').value,n=0;if(st==='work'&&b&&en){n=mins(en)-mins(b);if(n<0)n+=1440;n=Math.max(0,n-p)}else if(['vac','sick'].includes(st))n=target(s);$('previewTime').textContent=fmt(n);$('previewBalance').textContent='Tagessaldo: '+signed(n-target(s))+' · Soll: '+fmt(target(s))}

function syncEntry6(){for(const [original,sw] of pauseSwitches6){sw.checked=Number(original.value)>0;sw.disabled=original.disabled;}sum6.textContent='Pause gesamt: '+$('break').value+' Min.';const p=state.punch53;entryStamp6.textContent=!p?'Einstempeln':p.out?'Eintrag kontrollieren':'Ausstempeln';}

function entryPreview6(){const d=$('date').value;if(!d)return;const incomplete=$('status').value==='work'&&(!$('begin').value||!$('end').value);if(incomplete){$('previewTime').textContent='–:– h';saldoValue6.textContent='–:– h';saldoValue6.style.color='var(--muted)';oldBalance6.textContent='Soll: '+fmt(target(d))+' · Arbeitszeit noch offen';}else{let st=$('status').value,b=$('begin').value,e=$('end').value,n=0;if(st==='work'){n=mins(e)-mins(b);if(n<0)n+=1440;n=Math.max(0,n-Number($('break').value));}else if(['vac','sick'].includes(st))n=target(d);let delta=n-target(d);saldoValue6.textContent=signed(delta);saldoValue6.style.color=delta>0?'var(--54-positive)':delta<0?'var(--54-negative)':'var(--muted)';oldBalance6.textContent='Soll: '+fmt(target(d));}syncEntry6();}

function liveDay625(){return state.punch53?.day||nowDay()}

function mode625(day,requested){return state.punch53?.day===day?'live':requested==='edit'||day!==nowDay()||!!state.entries[day]?'edit':'live'}

function syncMode625(){const active=sub5==='entry'&&group5==='edit'&&!!entryContext625;const edit=active&&entryContext625.mode==='edit';document.body.classList.toggle('entryEditing625',edit);entryBack625.hidden=!edit;entryCancel625.hidden=!active;stampBox53.hidden=edit;const day=$('date').value;const saved=!!state.entries[day];$('remove').hidden=!saved;entrySave625.textContent=edit&&saved?'Änderungen speichern':'Eintrag speichern';entrySave625.disabled=entryBusy625;entryCancel625.textContent=edit?'Bearbeitung abbrechen':'Abbrechen';if(active){headTitle5.textContent=edit?(saved?'Eintrag bearbeiten':'Eintrag erfassen'):'Erfassen';headSmall5.textContent=(day===nowDay()?'Heute · ':'')+dt(day).toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long',year:'numeric'});}}

function remember625(){if(entryContext625&&sub5==='entry')navHistory609[navIndex609].entry625={...entryContext625,origin:{...entryContext625.origin}}}

async function discardDraft625(){if(!dirty609('entry'))return true;return confirm603('Bearbeitung abbrechen?','Ungespeicherte Änderungen werden verworfen. Gespeicherte Einträge und Stempelzeiten bleiben erhalten.','Verwerfen','warning')}

async function openEntry625(day,requested='edit',preset=null){if(entryOpening625||entryBusy625||navPending609||!date620(day))return false;entryOpening625=true;try{
 if(sub5==='entry'&&!await discardDraft625())return false;
 const origin=sub5==='entry'&&entryContext625?entryContext625.origin:sub5==='dayActions6412'?{g:'overview',id:'calendar',month:$('month').value,index:navHistory609[navIndex609-1]?.id==='calendar'?navIndex609-1:null}:origin625();
 // Confirm other page drafts before loading the shared entry form.
 if(sub5!=='entry'&&!await guardNav609('edit','entry'))return false;
 entryContext625={day,mode:mode625(day,requested),origin};loadEntry(day);if(preset)preset();remember625();syncMode625();window.scrollTo(0,0);return true;
 }finally{entryOpening625=false}}

function showToast625(text){clearTimeout(toastTimer625);toast625.replaceChildren();toast625.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>';const words=make52('div');words.append(make52('strong','',text),make52('small','','Zeitkonto aktualisiert.'));toast625.append(words);toast625.hidden=false;toastTimer625=setTimeout(()=>toast625.hidden=true,2000)}

function exitEntry625(message=null,forceDashboard=false,returnOrigin=false){const c=entryContext625,origin=c?.origin||defaultOrigin625();markClean609('entry');if(sheet52.open)sheet52.close();const go=forceDashboard||!c||(!returnOrigin&&c.mode==='live')?defaultOrigin625():origin;const dest=go.id==='entry'?defaultOrigin625():go;if(dest.g==='overview'&&dest.month)$('month').value=dest.month;const i=dest.index,match=Number.isInteger(i)&&navHistory609[i]?.g===dest.g&&navHistory609[i]?.id===dest.id;commitNav609(dest.g,dest.id,match?i:null);render();if(message)showToast625(message)}

async function cancel625(){if(entryBusy625||entryOpening625)return;entryOpening625=true;try{if(!await discardDraft625())return;exitEntry625(null,false,true)}finally{entryOpening625=false}}

function submitEntry625(e){e?.preventDefault();if(entryBusy625)return false;const d=$('date').value,p=state.punch53,st=$('status').value,b=$('begin').value,en=$('end').value,pause=Number($('break').value);const previous=state.entries[d];
 if(!date620(d)||!Object.hasOwn(statusNames,st))return notice603('Bitte gültiges Datum und Status auswählen.'),false;
 if(manual().some(x=>x.kind==='comp'&&x.date===d))return notice603('Für diesen Tag existiert bereits eine manuelle Abbaubuchung. Bitte zuerst im Zeitkonto löschen.'),false;
 if(p?.day===d&&!p.out)return notice603('Bitte zuerst ausstempeln oder die offene Stempelung verwerfen.'),false;
 if(p?.day===d&&(st!=='work'||!en))return notice603('Bitte die Stempelung abschließen oder verwerfen.'),false;
 if(st==='work'){if(!$('extra').checkValidity()||!Number.isInteger(Number($('extra').value))||Number($('extra').value)<0)return notice603('Bitte gültige zusätzliche Pausenminuten eingeben.'),false;if(!clock620(b)||!clock620(en)||!Number.isFinite(pause)||pause<0)return notice603('Bitte gültige Arbeitszeiten und Pausen eingeben.'),false;let duration=mins(en)-mins(b);if(duration<0)duration+=1440;if(pause>duration)return notice603('Pause darf nicht länger als die Anwesenheit sein.'),false;}
 if(st==='holiday'&&!holiday(d))return notice603('Für dieses Datum ist kein gesetzlicher Feiertag hinterlegt.'),false;
 const next={status:st,begin:b,end:en,break:pause,breakfast:st==='work'?Number($('breakfast').value):0,lunch:st==='work'?Number($('lunch').value):0,note:$('note').value};
 if(p?.day===d&&p.out)next.punch53={in:p.in,out:p.out};else if(previous?.punch53)next.punch53=previous.punch53;
 try{ccSaveEntry648(next)}catch(e){return notice603(e.message),false;}entryBusy625=true;entrySave625.disabled=true;
 state.entries[d]=next;if(p?.day===d&&p.out)delete state.punch53;
 if(!save()){if(previous)state.entries[d]=previous;else delete state.entries[d];if(p)state.punch53=p;entryBusy625=false;syncMode625();return false;}
 markClean609('entry');$('notice').textContent='';stampDisplay53();exitEntry625('Eintrag gespeichert',p?.day===d);entryBusy625=false;syncMode625();return true;
}

function syncEntry6421(){const d=$('date').value,b=$('begin').value,e=$('end').value,st=$('status').value,work=st==='work',gross=ccDuration648(b,e);timeFold6421.hidden=!work;timeRange6421.textContent=(b||'–:–')+' – '+(e||'–:–');timeGross6421.textContent=gross===null?'Arbeitszeit noch offen':fmt(gross)+' brutto';if(!d)return;const net=work?(gross===null?null:Math.max(0,gross-Number($('break').value))):['vac','sick'].includes(st)?target(d):0;balanceNew6421.replaceChildren();if(net===null)hint640(balanceNew6421,'Arbeitszeit noch offen · Soll: '+fmt(target(d)));else{ccBalance6421(balanceNew6421,net,target(d));if(!work)balanceNew6421.querySelector('.balanceTop6421 small').textContent='Zeitgutschrift'}}
