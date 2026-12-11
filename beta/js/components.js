'use strict';
// Domain functions. Loaded before app.js to preserve the original declaration availability.

function confirm603(title,message,action,kind='normal'){
 return new Promise(resolve=>{dialogQueue603.push({title,message,action,kind,resolve,confirm:true});nextDialog603()});
}

function notice603(message){
 // Keep legacy validation/save handlers synchronous: only the visual notice is queued.
 const success=message==='Einstellungen gespeichert.';
 dialogQueue603.push({title:success?'Gespeichert':'Hinweis',message,action:'OK',kind:success?'success':'normal',resolve:()=>{},confirm:false});nextDialog603();
}

function nextDialog603(){
 if(dialogActive603||!dialogQueue603.length)return;
 dialogActive603=true;
 const item=dialogQueue603.shift(), previous=document.activeElement;
 const dialog=document.createElement('dialog');dialog.id='dialog603';dialog.dataset.kind=item.kind;
 dialog.setAttribute('aria-labelledby','dialogTitle603');dialog.setAttribute('aria-describedby','dialogMessage603');
 const icon=document.createElement('div');icon.className='dialogIcon603';icon.setAttribute('aria-hidden','true');
 const paths={delete:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5"/>',warning:'<circle cx="12" cy="12" r="9"/><path d="M12 8v5m0 3h.01"/>',normal:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',success:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'};
 icon.innerHTML='<svg viewBox="0 0 24 24">'+(paths[item.kind]||paths.normal)+'</svg>';
 const title=document.createElement('h2');title.id='dialogTitle603';title.textContent=item.title;
 const message=document.createElement('p');message.id='dialogMessage603';message.textContent=item.message;
 const yes=document.createElement('button');yes.type='button';yes.className='dialogYes603';yes.textContent=item.action;
 dialog.append(icon,title,message,yes);
 let accepted=false;
 const close=value=>{if(!dialog.open)return;accepted=value;dialog.close()};
 yes.onclick=()=>close(true);
 let initialFocus=yes;
 if(item.confirm){const no=document.createElement('button');no.type='button';no.className='dialogNo603';no.textContent='Abbrechen';no.onclick=()=>close(false);dialog.append(no);initialFocus=no;}
 dialog.addEventListener('cancel',event=>{event.preventDefault();close(false)});
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close(false)});
 dialog.addEventListener('close',()=>{dialog.remove();dialogActive603=false;if(previous?.isConnected&&previous.getClientRects().length)previous.focus({preventScroll:true});item.resolve(accepted);queueMicrotask(nextDialog603)},{once:true});
 document.body.append(dialog);dialog.showModal();initialFocus.focus({preventScroll:true});
}

function make52(tag,cls,txt){let x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x}

function openSheet52(title){sheet52.replaceChildren();sheet52.append(make52('div','sheetHandle'));let head=make52('div','sheetHead'),h=make52('h2','',title);h.id='sheetTitle52';let close=make52('button','','Schließen');close.type='button';close.onclick=()=>sheet52.close();head.append(h,close);sheet52.append(head);if(!sheet52.open)sheet52.showModal();feedback52();return sheet52}

function syncTime52(){for(let [input,b] of timeButtons52){b.textContent=(input.value||'Auswählen')+(input.value?' Uhr':'');b.disabled=input.disabled;b.hidden=false}}

function timePicker52(input){
 const label=input.closest('label'),button=timeButtons52.find(([f])=>f===input)?.[1];if(!label||!button)return;
 const existing=label.nextElementSibling;if(existing?.classList.contains('inlineTime6412')){existing.remove();button.setAttribute('aria-expanded','false');return;}
 document.querySelectorAll('.inlineTime6412').forEach(x=>x.remove());for(const [,b] of timeButtons52)b.setAttribute('aria-expanded','false');monthTitle522.setAttribute('aria-expanded','false');
 const quarter=(input.id==='begin'||input.id==='end')&&!(state.punch53?.day===$('date').value),choices=[Array.from({length:24},(_,i)=>i),quarter?[0,15,30,45]:Array.from({length:60},(_,i)=>i)];let initial=(input.value||'07:00').split(':').map(Number);
 if(quarter){let n=initial[0]*60+initial[1];n=(input.id==='begin'?Math.ceil(n/15):Math.floor(n/15))*15%1440;initial=[Math.floor(n/60),n%60];}
 const panel=make52('div','inlineTime6412'),fields=make52('div','fields'),selects=[];
 for(const [i,values] of choices.entries()){const l=make52('label','',i?'Minuten':'Stunden'),sel=make52('select');for(const v of values){const o=make52('option','',pad(v));o.value=String(v);sel.append(o)}sel.value=String(initial[i]);l.append(sel);fields.append(l);selects.push(sel)}
 if(quarter&&input.value&&Number(input.value.slice(3))%15)panel.append(make52('p','','Bisher '+input.value+' Uhr. Die Uhrzeit ändert sich erst mit Übernehmen.'));
 panel.append(fields);const actions=make52('div','row'),cancel=make52('button','','Abbrechen'),done=make52('button','primary','Übernehmen');cancel.type=done.type='button';const close=()=>{panel.remove();button.setAttribute('aria-expanded','false')};cancel.onclick=close;done.onclick=()=>{input.value=selects.map(x=>pad(+x.value)).join(':');input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));syncTime52();close();feedback52()};actions.append(cancel,done);panel.append(actions);label.after(panel);button.setAttribute('aria-expanded','true');
}

function el640(tag,cls='',txt=''){return make52(tag,cls,txt)}

function card640(parent,title){let c=el640('div','card640');if(title)c.append(el640('h3','',title));parent.append(c);return c}

function field640(parent,label,id,type='text',opts=null){const row=el640('label','row640'),l=el640('span','',label),f=el640(opts?'select':'input');f.id=id;if(opts)for(const [v,t] of opts)f.add(new Option(t,v));else f.type=type;row.append(l,f);parent.append(row);return f}

function button640(parent,text,fn,primary=false){const b=el640('button',primary?'primary action640':'action640',text);b.type='button';b.onclick=fn;parent.append(b);return b}

function line640(parent,label,value){let r=el640('div','row640'),v=el640('strong','',value);r.append(el640('span','',label),v);parent.append(r);return v}

function hint640(parent,t){parent.append(el640('p','hint640',t))}

function msg640(t){notice603(t)}

function success640(t){showToast625(t);toast625.querySelector('small').textContent='Lokal gespeichert.'}

function selectOpts640(obj){return Object.entries(obj)}

function closePicker6425(p){const sub=p.querySelector(':scope > .pickPage6425');if(!sub)return false;const {source,scroll,host}=sub.return6425;sub.remove();p.classList.remove('pickOpen6425');source.focus({preventScroll:true});if(host===sheet52)host.scrollTop=scroll;else window.scrollTo(0,scroll);return true;}

function syncPickers6425(p){for(const row of p.querySelectorAll('.pickRow6425,.pickSwitch6425'))row.sync6425?.();}

function picker6425(p,select,title,icon,optionIcons={}){const label=select.closest('label');label.classList.add('pickerSource6425');const row=el640('button','listRow617 pickRow6425');row.type='button';row.setAttribute('aria-label',title);row.setAttribute('aria-haspopup','true');label.after(row);
 row.sync6425=()=>{row.hidden=label.hidden;const text=select.selectedOptions[0]?.textContent||'Nicht ausgewählt';if(row.lastText6425===text)return;row.lastText6425=text;row.replaceChildren(iconLabel617(icon,title,text),el640('span','chevron617','›'));};
 row.onclick=()=>{if(p.classList.contains('pickOpen6425'))return;const host=p.parentElement,sub=el640('div','pickPage6425 settings617');sub.return6425={source:row,host,scroll:host===sheet52?host.scrollTop:window.scrollY};const head=el640('div','tripHead6423'),back=el640('button','','‹');back.type='button';back.setAttribute('aria-label','Zurück zur Fahrt');back.onclick=()=>closePicker6425(p);head.append(back,el640('h2','',title));sub.append(head);const list=section617(sub,'Auswählen');for(const opt of select.options){const b=el640('button','listRow617');b.type='button';b.disabled=opt.disabled;b.setAttribute('aria-label',opt.textContent);b.setAttribute('aria-pressed',String(opt.value===select.value));b.append(iconLabel617(optionIcons[opt.value]||icon,opt.textContent),el640('span','check617',opt.value===select.value?'✓':''));b.onclick=()=>{const value=opt.value;closePicker6425(p);if(select.value!==value){select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}));}syncPickers6425(p);};list.append(b);}p.append(sub);p.classList.add('pickOpen6425');if(host===sheet52)host.scrollTop=0;else window.scrollTo(0,0);back.focus({preventScroll:true});};row.sync6425();return row;
}

function pickerSwitch6425(p,select,title,icon){const label=select.closest('label');label.classList.add('pickerSource6425');const apply=v=>{const next=v?'1':'0';if(select.value!==next){select.value=next;select.dispatchEvent(new Event('change',{bubbles:true}));}syncPickers6425(p)};const control=switch617(label.parentElement,title,icon,select.value==='1',apply),row=control.closest('label');control.oninput=()=>apply(control.checked);row.classList.add('pickSwitch6425');label.after(row);row.sync6425=()=>{row.hidden=label.hidden;control.checked=select.value==='1'};row.sync6425();}

function section617(parent,title){const card=el640('div','settingsCard611 group617');if(title)card.append(el640('h3','sectionTitle617',title));parent.append(card);return card}

function iconLabel617(icon,title,sub=''){const label=el640('span','settingsLabel611 label617');label.innerHTML=icon5(icon);const words=el640('span','words617');words.append(el640('span','',title));if(sub)words.append(el640('small','',sub));label.append(words);return label}

function link617(card,title,icon,action,detail='',sub=''){const b=el640('button','listRow617');b.type='button';b.append(iconLabel617(icon,title,sub));if(detail)b.append(el640('small','value617',detail));b.append(el640('span','chevron617','›'));b.onclick=action;card.append(b);return b}

function switch617(card,title,icon,checked,change){const row=el640('label','settingsRow611 switchRow617 designField54');const input=el640('input');input.type='checkbox';input.setAttribute('role','switch');input.checked=checked;input.onchange=()=>change(input.checked);row.append(iconLabel617(icon,title),input);card.append(row);return input}

function choices617(card,values,current,change){const list=el640('div','choices617');card.append(list);for(const [v,title] of values){const b=el640('button','listRow617');b.type='button';b.setAttribute('aria-pressed',String(v===current));b.append(el640('span','choiceLabel617',title),el640('span','check617',v===current?'✓':''));b.onclick=()=>change(v);list.append(b)}return list}

function management6430(view,editor,list,extra,source,key,load,config){
 view.classList.add('settings617');view.dataset.navTitle=config.title;view.classList.add('navPage6412');
 const overview=el640('div','overview6430 settings617');view.prepend(overview);const add=section617(overview,'Verwaltung');link617(add,config.add,config.icon,()=>start(''));
 overview.append(list);list.classList.add('group617');if(extra)overview.append(extra);
 editor.classList.add('editor6430');source.closest('label').hidden=true;const back=el640('button','editorBack6430','‹  Zurück zur Übersicht');back.type='button';editor.prepend(back);
 const heading=editor.querySelector('h3');let opened=false,busy=false;const deleteButtons=[...editor.querySelectorAll('button.action640')].filter(b=>/löschen/i.test(b.textContent));
 function syncEditor(){if(!opened)return;heading.textContent=source.value?config.edit:config.add;for(const b of deleteButtons)b.hidden=!source.value}
 async function discard(){return !dirty609(key)||await confirm603('Bearbeitung verwerfen?','Nicht gespeicherte Änderungen gehen verloren.','Verwerfen','warning')}
 async function start(id){if(busy)return;busy=true;try{if(!await discard())return;load(id);opened=true;syncEditor();overview.hidden=true;editor.hidden=false;controls6430.sync();window.scrollTo(0,0);back.focus({preventScroll:true})}finally{busy=false}}
 async function leave(){if(busy)return;busy=true;try{if(!await discard())return;reset();window.scrollTo(0,0);add.querySelector('button').focus({preventScroll:true})}finally{busy=false}}
 function reset(){opened=false;load('');editor.hidden=true;overview.hidden=false;controls6430.sync()}
 back.onclick=leave;for(const b of editor.querySelectorAll('button.action640'))if(/löschen/i.test(b.textContent))b.classList.add('delete6430');
 editor.hidden=true;return {start,leave,reset,syncEditor,get opened(){return opened}};
}

function syncAttachment6430(){const name=eFile640.files[0]?.name||'Datei auswählen';if(filePick6430.lastName6430!==name){filePick6430.lastName6430=name;filePick6430.replaceChildren(el640('span','choiceValue6430',name),el640('span','chevron617','›'))}}
