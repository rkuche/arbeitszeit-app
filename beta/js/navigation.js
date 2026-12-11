'use strict';
// Domain functions. Loaded before app.js to preserve the original declaration availability.

function page(id){for(const el of document.querySelectorAll('main>section'))el.hidden=el.id!==id;for(const el of document.querySelectorAll('nav button')){el.classList.toggle('active',el.dataset.page===id);el.setAttribute('aria-current',el.dataset.page===id?'page':'false')}window.scrollTo(0,0)}

function makeView5(section,id,nodes=[]){let el=document.createElement('div');el.className='subview';el.dataset.view=id;el.hidden=true;$(section).append(el);nodes.forEach(n=>el.append(n));views5[id]={el,section};return el}

function toggle5(open,focus=true){if(open)space6();open5=open;drawer5.classList.toggle('open',open);backdrop5.classList.toggle('open',open);document.body.classList.toggle('drawerOpen',open);drawer5.inert=!open;document.querySelector('main').inert=open;document.querySelector('nav').inert=open;menu5.setAttribute('aria-expanded',String(open));if(focus)(open?$('drawerClose5'):menu5).focus({preventScroll:true});if(open)drawer5.scrollTop=0}

function links5(container,items,group,drawer=false){container.replaceChildren();for(let [id,title,icon] of items){let b=document.createElement('button');b.type='button';b.className=drawer?'item'+(id===sub5?' active':''):'';b.innerHTML=icon5(icon)+'<span>'+title+'</span><span>›</span>';if(id===sub5&&drawer)b.setAttribute('aria-current','page');b.onclick=()=>{if(id==='widgets604'){if(open5)toggle5(false);editWidgets52()}else navigate5(group,id)};container.append(b)}}

function shortcuts5(view,group,ids){let el=document.createElement('div');el.className='navlinks';views5[view].el.append(el);links5(el,groups5[group].items.filter(x=>ids.includes(x[0])),group)}

function navigate5(group,id){let wasOpen=open5;group5=group;sub5=id;let key=['comp','pay','correct'].includes(id)?'manual':id,v=views5[key];if(!v)return;for(let el of document.querySelectorAll('main>section'))el.hidden=el.id!==v.section;for(let x of Object.values(views5))x.el.hidden=x!==v;month5.hidden=!['calendar','entries','year','vacation','sickness','holidays','notes','plan'].includes(id);if(key==='manual'){let type=$('ledgerType');for(let opt of type.options)opt.hidden=id==='correct'?!['credit','debit'].includes(opt.value):opt.value!==id;type.value=id==='correct'?'credit':id;$('fullComp').hidden=id!=='comp';type.closest('label').hidden=id!=='correct';v.el.querySelector('h3').textContent=groups5[group].items.find(x=>x[0]===id)[1]}
if(id==='export')exportMonth5.value=$('month').value;headTitle5.textContent=groups5[group].label;headSmall5.textContent=groups5[group].items.find(x=>x[0]===id)?.[1]||'Meine Arbeitszeit';if(!drawer5.hidden){$('drawerTitle5').textContent=groups5[group].label;links5($('drawerList5'),groups5[group].items,group,true)}for(let b of document.querySelectorAll('nav button')){let active=b.dataset.page===group;b.classList.toggle('active',active);b.setAttribute('aria-current',active?'page':'false')}if(wasOpen)toggle5(false);window.scrollTo(0,0);refresh5()}

function refresh5(){let m=$('month').value,y=+m.slice(0,4);if(!m)return;let v=vacation(y);let box=$('list5vacation');box.replaceChildren();function row(box,title,value,detail='',action=null){let el=document.createElement('div');el.className='simpleRow';let left=document.createElement('div'),strong=document.createElement('strong'),small=document.createElement('small');strong.textContent=title;small.textContent=detail;left.append(strong,small);el.append(left);let right=document.createElement(action?'button':'strong');right.textContent=value;if(action)right.onclick=action;el.append(right);box.append(el)}row(box,'Jahresanspruch',v.allow==null?'Offen':vacNum608(v.allow)+' Tage',String(y));row(box,'Vorjahresübertrag',vacNum608(v.carry)+' Tage');row(box,'Genommen',vacNum608(v.used)+' Tage');row(box,'Geplant',vacNum608(v.planned)+' Tage');row(box,'Resturlaub aktuell',v.allow==null?'–':vacNum608((v.allow+v.carry-v.used))+' Tage');row(box,'Noch verplanbar',v.rest==null?'–':vacNum608(v.rest)+' Tage');for(let kind of ['sickness','holidays','notes']){let el=$('list5'+kind);el.replaceChildren();let count=0;for(let d of monthDays(m)){let e=state.entries[d],h=holiday(d);if(kind==='sickness'&&e?.status==='sick'||kind==='holidays'&&h||kind==='notes'&&e?.note){count++;row(el,dt(d).toLocaleDateString('de-DE'),kind==='holidays'?h:'Bearbeiten',kind==='notes'?e.note:kind==='sickness'?'Krankheit':'',kind==='holidays'?null:()=>{openEntry625(d,'edit')})}}if(!count){let p=document.createElement('p');p.className='empty';p.textContent='Keine Einträge im ausgewählten Monat.';el.append(p)}}}

function header6(){let active=group5==='dashboard'&&sub5==='dash';document.body.classList.toggle('dash6',active);if(active){headTitle5.textContent=title52.textContent;headSmall5.textContent=new Date().toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});}}

function putSpace627(name,value){const px=Math.ceil(value)+'px';if(scrollRoot627.style.getPropertyValue(name)!==px)scrollRoot627.style.setProperty(name,px)}

function reserveSpace627(){putSpace627('--626-scroll-space',Math.max(navSpace627,keyboardSpace627)+24)}

function space6(){
 const n=document.querySelector('nav');if(!n)return;
 const bottom=parseFloat(getComputedStyle(n).bottom);
 // offsetHeight is a layout size; getBoundingClientRect().top can move during elastic scrolling.
 navSpace627=n.offsetHeight?Math.ceil(n.offsetHeight+Math.max(0,Number.isFinite(bottom)?bottom:0)):0;
 putSpace627('--dash6-nav-space',navSpace627);putSpace627('--606-drawer-bottom',navSpace627+10);
 reserveSpace627();
}

function editable627(){
 const e=document.activeElement;if(!e||e.disabled||e.readOnly)return false;
 return e.isContentEditable||e.matches('textarea,input:not([type]),input[type=text],input[type=search],input[type=number],input[type=tel],input[type=url],input[type=email],input[type=password]');
}

function keyboard627(){
 const vv=window.visualViewport,h=scrollRoot627.clientHeight||window.innerHeight;
 const height=vv&&Math.abs(vv.scale-1)<0.02?Math.round(vv.height):0;
 // A keyboard-sized reduction with an editable field focused is distinct from browser chrome/bounce.
 const active=editable627()&&height>0&&h-height>=100;
 const key=active?h+':'+height:'';
 if(key===keyboardKey627)return;
 keyboardKey627=key;
 keyboardSpace627=active?Math.max(0,h-height):0;
 if(active){
  const top=Math.max(0,Math.min(h-height,Math.round(vv.offsetTop)||0));
  putSpace627('--626-viewport-top',top);putSpace627('--626-viewport-height',height);putSpace627('--626-viewport-bottom',h-top-height);
 }else{
  for(const name of ['--626-viewport-top','--626-viewport-height','--626-viewport-bottom'])scrollRoot627.style.removeProperty(name);
 }
 reserveSpace627();
}

function scheduleSpace627(){if(spaceFrame627)return;spaceFrame627=requestAnimationFrame(()=>{spaceFrame627=0;space6();keyboard627()})}

function applyGestures609(){const b=document.body.dataset;b.gestureClose609=String(gesture609.close);b.gestureOpen609=String(gesture609.open);b.gestureHorizontal609=String(gesture609.month);b.gestureEdge609=String(gesture609.back||gesture609.forward);b.gestureHold609=String(gesture609.hold);b.gestureAnimation609=String(gesture609.animation);handle609.hidden=!gesture609.close;help52.textContent='Tag antippen zum Bearbeiten'+(gesture609.hold?' · Lange drücken für Aktionen':'')+(gesture609.month?' · Wischen für Monatswechsel':'');}

function markClean609(...keys){for(const k of keys)baseline609[k]=snapshot609(k)}

function commitNav609(g,id,index=null){const key=draftKey609(id);if(!views5[key])return false;const was=sub5;const same=g===group5&&id===sub5;if(!same){navigateBase609(g,id);if(key==='manual'){const old=JSON.parse(baseline609.manual);old[3]=$('ledgerType').value;baseline609.manual=JSON.stringify(old);}if(index===null){navHistory609.splice(navIndex609+1);navHistory609.push({g,id});navIndex609=navHistory609.length-1;if(navHistory609.length>100){navHistory609.shift();navIndex609--}}else navIndex609=index;}else navigateBase609(g,id);return true}

async function guardNav609(g,id,index=null){if(navPending609)return false;const k=draftKey609(sub5);if((g!==group5||id!==sub5)&&dirty609(k)){navPending609=true;try{if(!await confirm603('Seite verlassen?','Es gibt ungespeicherte Eingaben. Beim Verlassen können sie verloren gehen. Gespeicherte Daten und Stempelzeiten bleiben erhalten.','Seite verlassen','warning'))return false}finally{navPending609=false}}return commitNav609(g,id,index)}

function historyStep609(delta){const i=navIndex609+delta,item=navHistory609[i];if(item)return guardNav609(item.g,item.id,i);return false}

function openGroup609(g){if(!groups5[g])return;toggle5(true);$('drawerTitle5').textContent=groups5[g].label;links5($('drawerList5'),groups5[g].items,g,true)}

async function closeSheet609(){if(sheetPending609||!sheet52.open)return;if(sheetInitial609!==sheetValues609()){sheetPending609=true;try{if(!await confirm603('Dialog schließen?','Nicht übernommene Eingaben in diesem Dialog gehen verloren.','Schließen','warning'))return}finally{sheetPending609=false}}sheet52.close()}

function resetTouch609(){clearTimeout(holdTimer609);holdTimer609=0;touch609=null}

function topModal609(){return $('dialog603')?.open?$('dialog603'):sheet52.open?sheet52:null}

function start609(e){resetTouch609();if(e.touches.length!==1)return;const t=e.changedTouches[0],el=e.target,modal=topModal609(),nav=el.closest('nav button'),cal=el.closest('#calendar,#vacCalendar607'),day=el.closest('#calendar button[data-date52]'),input=el.closest('input,select,textarea,.wheel52,[contenteditable=true]');let mode='',data=null;
 if(modal){if(gesture609.close&&!input&&(modal.id==='dialog603'&&modal.scrollHeight<=modal.clientHeight+2||el.closest('.sheetHandle,.sheetHead')))mode='modal';}
 else if(open5){if(gesture609.close&&(el.closest('.gestureHandle609,.drawerHead')||(drawer5.contains(el)&&(drawer5.classList.contains('float6410')?$('drawerList5').scrollHeight<=$('drawerList5').clientHeight+2:drawer5.scrollHeight<=drawer5.clientHeight+2))))mode='drawer';}
 else if(nav&&gesture609.open){mode='nav';data=nav.dataset.page;}
 else if(!input){const left=t.clientX<=44,right=t.clientX>=innerWidth-44;if((left&&gesture609.back)||(right&&gesture609.forward)){mode='edge';data=left?-1:1;}else if(cal&&(gesture609.month||day&&gesture609.hold)){mode='calendar';}}
 if(!mode)return;touch609={id:t.identifier,x:t.clientX,y:t.clientY,mode,data,modal,el,day:day?.dataset.date52,held:false};
 if(mode==='calendar'&&day&&gesture609.hold)holdTimer609=setTimeout(()=>{if(!touch609||touch609.mode!=='calendar')return;touch609.held=true;blockClick609=Date.now()+800;dayActions609(touch609.day)},550);
}

function touchDelta609(e){const a=touch609,t=[...e.changedTouches].find(t=>t.identifier===a?.id);return a&&t?{a,dx:t.clientX-a.x,dy:t.clientY-a.y}:null}

function action609(a,dx,dy,min){const horizontal=Math.abs(dx)>Math.abs(dy)*1.5,vertical=Math.abs(dy)>Math.abs(dx)*1.5;if(a.mode==='edge'&&horizontal&&Math.abs(dx)>=min&&dx*a.data<0)return 'history';if(a.mode==='calendar'&&gesture609.month&&horizontal&&Math.abs(dx)>=min)return 'month';if(a.mode==='nav'&&vertical&&dy<=-min)return 'open';if(['drawer','modal'].includes(a.mode)&&vertical&&dy>=min)return 'close';return ''}

function menuLink6412(container,title,icon,action){const b=el640('button');b.type='button';b.innerHTML=icon5(icon);b.append(el640('span','',title),el640('span','','›'));b.onclick=action;container.append(b);return b}

function listPage6412(id,title){const v=makeView5('morePage',id);v.classList.add('navPage6412');v.dataset.navTitle=title;const list=el640('div','navlinks');v.append(list);return list;}

function syncNav6412(){const v=views5[draftKey609(sub5)]?.el;const title=v?.dataset.navTitle;if(title){headTitle5.textContent=title;headSmall5.textContent='';}const isRoot=sub5===roots6412[group5];pageBack6412.hidden=isRoot||!entryBack625.hidden;menu5.hidden=!!(v?.classList.contains('navPage6412'))||sub5==='more';menu5.setAttribute('aria-label','Menü '+groups5[group5].label+' öffnen');menu5.removeAttribute('aria-expanded');menu5.removeAttribute('aria-controls');}

function page617(id,title){const v=makeView5('morePage',id);v.dataset.navTitle=title;menuParents6412[id]=['morePage','widgets604'];return v}
