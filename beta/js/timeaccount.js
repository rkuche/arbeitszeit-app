'use strict';
// Domain functions. Loaded before app.js to preserve the original declaration availability.

function bars(el,items){el.replaceChildren();let max=Math.max(1,...items.map(i=>Math.max(i.a,i.t)));for(let i of items){let r=document.createElement('div');r.className='barrow';let lab=document.createElement('span');lab.textContent=i.label;let track=document.createElement('div');track.className='track';let fill=document.createElement('div');fill.className='fill';fill.style.width=(100*i.a/max)+'%';track.append(fill);let value=document.createElement('span');value.textContent=fmt(i.a);r.append(lab,track,value);el.append(r)}}

function manual(){return Array.isArray(state.ledger)?state.ledger.filter(x=>x&&typeof x.date==='string'&&Object.hasOwn(ledgerKinds,x.kind)&&Number.isSafeInteger(x.minutes)&&x.minutes>0):[]}

function bookings(){let out=[];for(const [date,e] of Object.entries(state.entries)){if(!included(date))continue;let amount=actual(date)-target(date);if(amount)out.push({date,amount,kind:e.status==='comp'?'fullComp':amount>0?'workPlus':'workMinus',note:e.note||'',automatic:true});}for(const x of manual())if(x.date>=state.settings.account&&x.date<=nowDay())out.push({...x,amount:x.kind==='credit'?x.minutes:-x.minutes});return out.sort((a,b)=>a.date.localeCompare(b.date));}

function ledgerSum(rows){return rows.reduce((n,x)=>n+x.amount,0)}

function ledgerOpening(){return Math.round(state.settings.opening*60)}

function ledgerName(x){return ledgerKinds[x.kind]||({fullComp:'Ganztägiger Abbau',workPlus:'Arbeitszeit – Plus',workMinus:'Arbeitszeit – Minus'})[x.kind]}

function textRow(parent,label,value,detail,action){let r=document.createElement('div');r.className='ledgerRow';let left=document.createElement('div'),b=document.createElement('strong'),sm=document.createElement('small');b.textContent=label;sm.textContent=detail||'';left.append(b,sm);let right=document.createElement('strong');right.textContent=value;r.append(left,right);if(action){let btn=document.createElement('button');btn.textContent='Löschen';btn.onclick=action;r.append(btn)}parent.append(r)}

function renderLedger(){let rows=bookings(),opening=ledgerOpening(),total=opening+ledgerSum(rows),month=nowDay().slice(0,7);for(const id of ['total','dashTotal','ledgerTotal'])$(id).textContent=signed(total);$('dashMonth').textContent='Aktueller Monat: '+signed(ledgerSum(rows.filter(x=>x.date.startsWith(month))));$('ledgerStart').textContent='Kontobeginn: '+state.settings.account+' · Anfangssaldo: '+signed(opening);let todayTarget=target(nowDay())||Math.round(state.settings.weekly*60/5);$('ledgerDays').textContent=total>0&&todayTarget>0?'Entspricht '+(total/todayTarget).toLocaleString('de-DE',{maximumFractionDigits:2})+' Arbeitstagen à '+fmt(todayTarget):'Stand: '+nowDay();let stats=$('ledgerStats');stats.replaceChildren();for(const [name,n] of [['Übernommener Saldo',opening],['Erarbeitete Überstunden',ledgerSum(rows.filter(x=>x.kind==='workPlus'))],['Minusstunden',ledgerSum(rows.filter(x=>x.kind==='workMinus'))],['Freizeitausgleich',ledgerSum(rows.filter(x=>['comp','fullComp'].includes(x.kind)))],['Auszahlungen',ledgerSum(rows.filter(x=>x.kind==='pay'))],['Korrekturen',ledgerSum(rows.filter(x=>['credit','debit'].includes(x.kind)))]]){let el=document.createElement('div');el.className='stat';let a=document.createElement('small'),b=document.createElement('b');a.textContent=name;b.textContent=signed(n);el.append(a,b);stats.append(el)}let yr=$('ledgerYear').value||String(currentYear()),months=$('ledgerMonths');months.replaceChildren();for(let i=1;i<=12;i++){let m=yr+'-'+pad(i);if(m<state.settings.account.slice(0,7)||m>month)continue;let delta=ledgerSum(rows.filter(x=>x.date.startsWith(m))),balance=opening+ledgerSum(rows.filter(x=>x.date.slice(0,7)<=m));textRow(months,dt(m+'-01').toLocaleDateString('de-DE',{month:'long'}),signed(balance),'Monatsbuchungen: '+signed(delta))}renderHistory658(rows,opening); let selected=$('month').value,extra=ledgerSum(rows.filter(x=>!x.automatic&&x.date.startsWith(selected)));let summary=$('ledgerMonthNote');if(summary)summary.textContent='Manuelle Zeitkontobuchungen im gewählten Monat: '+signed(extra)+' (separat vom Arbeitszeitsaldo).';}

function transferValue(){const h=Number($('transferHours').value),m=Number($('transferMinutes').value);if(!Number.isSafeInteger(h)||h<0||!Number.isInteger(m)||m<0||m>59||!Number.isSafeInteger(h*60+m))return NaN;return Number($('transferSign').value)*(h*60+m)}

function transferPreview(){const n=transferValue();$('transferPreview').textContent=Number.isFinite(n)?signed(n):'Ungültige Dauer'}

function loadTransfer(){const n=ledgerOpening();$('transferDate').value=state.settings.account;$('transferDate').max=nowDay();$('transferDate').min='1900-01-01';$('transferSign').value=n<0?'-1':'1';$('transferHours').value=Math.floor(Math.abs(n)/60);$('transferMinutes').value=String(Math.abs(n)%60);$('transferNote').value=state.settings.transferNote??'Übernahme bisheriges Arbeitszeitkonto';transferPreview()}

function accountIcon610(k){const el=make52('span','accountIcon610');el.innerHTML=icon5(k);return el}

function accountLabel610(control,title,k){const label=control.closest('label');const text=make52('span','accountLabel610');text.innerHTML=icon5(k);text.append(document.createTextNode(title));label.replaceChildren(text,control);return label}

function accountNote610(id,title){const original=$(id),label=original.closest('label'),area=document.createElement('textarea');for(const attr of original.attributes)area.setAttribute(attr.name,attr.value);area.value=original.value;area.rows=2;area.placeholder=original.required?'Begründung eingeben …':'Optional eingeben …';original.replaceWith(area);accountLabel610(area,title,'note');label.classList.add('accountNote610');return area}

function syncAmount610(){const raw=hour610.value,h=Number(raw),m=Number(minute610.value);amount610.value=raw!==''&&Number.isSafeInteger(h)&&h>=0&&Number.isSafeInteger(h*60+m)?h+':'+pad(m):'';manualPreview610()}

function loadAmount610(){const n=Math.round(parseSaldo(amount610.value)*60);hour610.value=Number.isSafeInteger(n)&&n>=0?String(Math.floor(n/60)):'';minute610.value=Number.isSafeInteger(n)&&n>=0?String(n%60):'0';}

function tone610(el,n){el.classList.remove('amountPositive610','amountNegative610','amountZero610');if(Number.isFinite(n))el.classList.add(n>0?'amountPositive610':n<0?'amountNegative610':'amountZero610')}

function accountAmount610(el,n){el.textContent=Number.isFinite(n)?signed(n):'–';tone610(el,n)}

function total610(){return ledgerOpening()+ledgerSum(bookings())}

function manualData610(){const date=$('ledgerDate').value,kind=$('ledgerType').value,minutes=Math.round(parseSaldo(amount610.value)*60),note=$('ledgerNote').value.trim();const valid=!!date&&date>=state.settings.account&&date<=nowDay()&&Object.hasOwn(ledgerKinds,kind)&&Number.isSafeInteger(minutes)&&minutes>0;return {date,kind,minutes,note,valid,delta:valid?(kind==='credit'?minutes:-minutes):NaN}}

function manualPreview610(){const x=manualData610();accountAmount610(amountText610,x.delta);accountAmount610(nextText610,x.valid?total610()+x.delta:NaN)}

function transferTotal610(date,n){if(!date||date<'1900-01-01'||date>nowDay()||!Number.isSafeInteger(n))return NaN;let total=n;for(const d of Object.keys(state.entries))if(d>=date&&d<=nowDay())total+=actual(d)-target(d);for(const x of manual())if(x.date>=date&&x.date<=nowDay())total+=x.kind==='credit'?x.minutes:-x.minutes;return total}

function chartDate647(day){return Date.parse(day+'T00:00:00Z')/86400000}

function chartStart647(today){const months=periods647.find(x=>x[0]===period647)[1];if(!months)return state.settings.account;const d=dt(today),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()-months);const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(day,last));return iso(d)}

function svg647(tag,attrs={},text){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=text;return e}

function drawAccount647(rows){
 const today=nowDay(),account=state.settings.account,start=[chartStart647(today),account].sort().pop();
 for(const b of controls647.children)b.setAttribute('aria-pressed',String(b.dataset.period===period647));
 chart647.replaceChildren();series647=[];
 if(start>today){point647.textContent='Noch kein Kontoverlauf – Kontobeginn: '+account;return}
 const day0=chartDate647(start),span=Math.max(1,chartDate647(today)-day0),daily=new Map();let total=ledgerOpening();
 for(const r of rows){if(r.date<start)total+=r.amount;else if(r.date<=today)daily.set(r.date,(daily.get(r.date)||0)+r.amount)}
 // Keep every real booking date, including the first and last day. No forecast.
 const dates=[...new Set([start,...daily.keys(),today])].sort();
 for(const date of dates){total+=daily.get(date)||0;series647.push({date,value:total,x:12+296*(chartDate647(date)-day0)/span})}
 if(dates.length===1)series647[0].x=308;
 let lo=Math.min(...series647.map(p=>p.value)),hi=Math.max(...series647.map(p=>p.value));if(lo===hi){lo-=60;hi+=60}const y=v=>112-(v-lo)/(hi-lo)*90;
 for(const p of series647)p.y=y(p.value);
 const defs=svg647('defs'),gradient=svg647('linearGradient',{id:'accountGradient647',x1:'0',y1:'0',x2:'0',y2:'1'});gradient.append(svg647('stop',{'stop-color':'var(--accent)','stop-opacity':'.23'}),svg647('stop',{offset:'1','stop-color':'var(--accent)','stop-opacity':'0'}));defs.append(gradient);chart647.append(defs);
 for(let i=0;i<3;i++){const yy=22+i*45;chart647.append(svg647('path',{d:`M12 ${yy} H308`,stroke:'var(--line)','stroke-dasharray':'3 4'}),svg647('text',{x:308,y:yy-5,'text-anchor':'end',fill:'var(--muted)','font-size':9},fmt(hi-i*(hi-lo)/2)))}
 let path=series647.length===1?`M12 ${series647[0].y} H308`:`M${series647[0].x} ${series647[0].y}`;for(const p of series647.slice(1))path+=` H${p.x} V${p.y}`;
 chart647.append(svg647('path',{d:path+' L308 125 H12 Z',fill:'url(#accountGradient647)'}),svg647('path',{d:path,fill:'none',stroke:'var(--accent)','stroke-width':2.6,'stroke-linejoin':'round','stroke-linecap':'round'}));
 const ticks=span===1?[start,...(start!==today?[today]:[])]:Array.from({length:4},(_,i)=>add(start,Math.round((span*i)/3)));const unique=[...new Set(ticks)];for(const d of unique){const x=unique.length===1?308:12+296*(chartDate647(d)-day0)/span;chart647.append(svg647('text',{x,y:148,'text-anchor':d===start&&d!==today?'start':d===today?'end':'middle','font-size':10,fill:'var(--muted)'},dt(d).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',...(span>366?{year:'2-digit'}:{})})))}
 const p=series647.find(p=>p.date===selected647)||series647.at(-1);chart647.append(svg647('circle',{cx:p.x,cy:p.y,r:4.5,fill:'var(--accent)',stroke:'var(--card)','stroke-width':1.5}));point647.textContent=dt(p.date).toLocaleDateString('de-DE')+' · '+signed(p.value);chart647.setAttribute('aria-label','Zeitkontoverlauf. '+point647.textContent+'. Pfeiltasten oder Antippen zum Auswählen.');
}

function decorateAccount610(){const rows=bookings(),total=ledgerOpening()+ledgerSum(rows);accountAmount610($('ledgerTotal'),total);accountAmount610(month610,ledgerSum(rows.filter(x=>x.date.startsWith(nowDay().slice(0,7)))));const days=targetDays621(nowDay()).filter(n=>Number.isFinite(n)&&n>0),avg=days.length?days.reduce((a,b)=>a+b,0)/days.length:0;$('ledgerDays').textContent=avg>0?(total>0?'Ca. '+(total/avg).toLocaleString('de-DE',{maximumFractionDigits:1})+' Arbeitstage':'0 Arbeitstage'):'Keine Sollzeit hinterlegt';drawAccount647(rows);
 const statIcons=['transfer610','clock','timer610','calendar','pay610','correct610'];for(const [i,el] of [...$('ledgerStats').children].entries()){el.prepend(accountIcon610(statIcons[i]));const b=el.querySelector('b');tone610(b,b.textContent.startsWith('+')?1:/^[−-]/.test(b.textContent)?-1:0)}
 for(const b of document.querySelectorAll('#timeAccount .ledgerRow>strong'))tone610(b,b.textContent.startsWith('+')?1:/^[−-]/.test(b.textContent)?-1:0);
 manualPreview610();transferPreview();if(group5==='timeAccount')apply54()}

function cc648(){return state.cc648||ccDefaults648}

function ccDefaultOn6411(q=cc648()){return q.standardEnabled??!!q.standard}

function ccDefaultId6411(q=cc648()){return q.enabled&&ccDefaultOn6411(q)&&q.centers.some(c=>!c.archived&&c.id===q.standard)?q.standard:''}

function ccActive648(){return cc648().centers.filter(c=>!c.archived)}

function ccName648(id){const c=cc648().centers.find(x=>x.id===id);return c?c.number+' · '+c.name:'Nicht zugeordnet'}

function ccConfig648(){const {pause,breakfast,lunch}=cc648();return {pause,breakfast,lunch}}

function ccWrite648(next){const old=state.cc648;state.cc648=next;if(!save()){if(old===undefined)delete state.cc648;else state.cc648=old;return false}drawCCDash648();return true}

function ccStart648(p){if(!cc648().enabled)return; p.cc648={config:ccConfig648(),switches:[{id:ccDefaultId6411(),at:p.in}]}}

function ccDuration648(b,e){if(!clock620(b)||!clock620(e))return null;return (mins(e)-mins(b)+1440)%1440}

function ccNet648(v){const duration=ccDuration648(v.begin,v.end);return duration===null?null:Math.max(0,duration-v.pause)}

function ccForm648(){return {day:$('date').value,begin:$('begin').value,end:$('end').value,pause:+$('break').value,bf:+$('breakfast').value,lu:+$('lunch').value}}

function ccOffset648(at,day){const d=new Date(at);return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.parse(day+'T00:00:00Z'))/86400000)*1440+d.getHours()*60+d.getMinutes()+d.getSeconds()/60+d.getMilliseconds()/60000}

function ccRound616(n){return Math.round(n/15)*15}

function ccAllocate616(rows,net){
 const units=Math.floor(net/15),residual=net-units*15;
 const total=rows.reduce((n,r)=>n+r.minutes,0);
 if(!rows.length)return [{id:'',minutes:net}];
 const weights=rows.map((r,i)=>({i,ideal:total?units*r.minutes/total:(i===0?units:0)}));
 let left=units;for(const w of weights){rows[w.i].minutes=Math.floor(w.ideal)*15;left-=Math.floor(w.ideal)}
 const ranked=weights.slice().sort((a,b)=>(b.ideal-Math.floor(b.ideal))-(a.ideal-Math.floor(a.ideal))||a.i-b.i);
 for(let j=0;j<left;j++)rows[ranked[j].i].minutes+=15;
 if(residual){const best=weights.slice().sort((a,b)=>(b.ideal*15-rows[b.i].minutes)-(a.ideal*15-rows[a.i].minutes)||a.i-b.i)[0];rows[best.i].minutes+=residual}
 return rows;
}

function ccCompute648(draft,v){const dur=ccDuration648(v.begin,v.end),net=ccNet648(v);if(dur===null||net===null)return {rows:[],note:'Arbeitszeiten noch nicht vollständig.'};
 if(draft.mode==='manual'){const rows=draft.rows.map(x=>({...x})),sum=rows.reduce((n,x)=>n+x.minutes,0);rows.unshift({id:draft.base,minutes:net-sum});return {rows,note:'Restzeit wird automatisch der Hauptkostenstelle zugeordnet.'}}
 const switches=draft.switches||[], start=mins(v.begin),end=start+dur, intervals=[];let id=switches[0]?.id||draft.base||'',last=start;
 for(const x of switches.slice(1)){const pos=Math.max(start,Math.min(end,ccRound616(ccOffset648(x.at,v.day))));if(pos>last)intervals.push({id,start:last,end:pos});id=x.id;last=Math.max(last,pos)}if(end>last)intervals.push({id,start:last,end});
 const config=draft.config||ccConfig648(),gross=new Map();let remainingPause=v.pause,note='Pausen anteilig verteilt (Schätzung).';
 const windows=[];if(config.pause==='standard'){for(const [t,len] of [[config.breakfast,v.bf],[config.lunch,v.lu]])if(len>0){let a=mins(t);if(a<start&&end>1440)a+=1440;windows.push([a,a+len])}windows.sort((a,b)=>a[0]-b[0]);}
 const usable=config.pause==='standard'&&windows.every((w,i)=>w[0]>=start&&w[1]<=end&&(!i||w[0]>=windows[i-1][1]))&&windows.reduce((n,w)=>n+w[1]-w[0],0)<=v.pause;
 if(usable){remainingPause-=windows.reduce((n,w)=>n+w[1]-w[0],0);note=remainingPause?'Standardpausen nach Uhrzeit, übrige Pause anteilig (Schätzung).':'Pausen nach hinterlegten Uhrzeiten.'}
 for(const i of intervals){const deducted=usable?windows.reduce((n,w)=>n+Math.max(0,Math.min(i.end,w[1])-Math.max(i.start,w[0])),0):0;gross.set(i.id,(gross.get(i.id)||0)+i.end-i.start-deducted)}
 if(!gross.size)gross.set(draft.base||'',0);const total=[...gross.values()].reduce((a,b)=>a+b,0);let rows=[...gross].map(([id,n])=>({id,minutes:total?net*n/total:0}));
 rows=ccAllocate616(rows,net);
 if(rows.length===1)note='Gesamte Nettoarbeitszeit auf einer Kostenstelle.';else if(config.pause==='manual')note='Manuelle Pausenzuordnung erforderlich. Vorschlag: anteilig.';else if(config.pause==='standard'&&!usable)note='Standardpausen liegen außerhalb der Arbeitszeit oder überlappen. Vorschlag: anteilig.';
 return {rows,note:note+' · Wechsel und Anrechnung auf Viertelstunden gerundet.'+(net%15?' Exakte Restzeit bleibt erhalten.':''),needsManual:rows.length>1&&config.pause==='manual'};
}

function ccOverMode6421(){return cc648().overtimeMode6421==='manual'?'manual':'auto'}

function ccMerged6421(rows){const m=new Map();for(const r of rows)m.set(r.id,(m.get(r.id)||0)+r.minutes);return [...m].map(([id,minutes])=>({id,minutes}))}

function ccSame6421(a,b){return a.length===b.length&&a.every(x=>b.some(y=>y.id===x.id&&Math.abs(y.minutes-x.minutes)<1e-7))}

function ccOverAuto6421(draft,v,rows,need){
 if(!need)return rows.map(r=>({id:r.id,minutes:0}));
 const positive=rows.filter(r=>r.minutes>0);if(positive.length===1)return rows.map(r=>({id:r.id,minutes:r.id===positive[0].id?need:0}));
 if(draft.mode!=='auto'||!draft.switches?.length)return null;
 const start=mins(v.begin),end=start+ccDuration648(v.begin,v.end),intervals=[];let last=start,id=draft.switches[0].id;
 for(const x of draft.switches.slice(1)){const pos=Math.max(last,Math.min(end,ccRound616(ccOffset648(x.at,v.day))));if(pos>last)intervals.push({id,start:last,end:pos});last=pos;id=x.id}
 if(end>last)intervals.push({id,start:last,end});
 const config=draft.config||ccConfig648(),windows=[];
 if(config.pause==='standard'){for(const [t,len] of [[config.breakfast,v.bf],[config.lunch,v.lu]])if(len>0){let a=mins(t);if(a<start&&end>1440)a+=1440;windows.push([a,a+len])}windows.sort((a,b)=>a[0]-b[0]);}
 const usable=config.pause==='standard'&&windows.every((w,i)=>w[0]>=start&&w[1]<=end&&(!i||w[0]>=windows[i-1][1]))&&windows.reduce((n,w)=>n+w[1]-w[0],0)<=v.pause;
 for(const i of intervals)i.minutes=i.end-i.start-(usable?windows.reduce((n,w)=>n+Math.max(0,Math.min(i.end,w[1])-Math.max(i.start,w[0])),0):0);
 // Reconcile each centre to its already calculated rounded net minutes before splitting the tail.
 for(const r of rows){const slots=intervals.filter(i=>i.id===r.id);if(!slots.length&&r.minutes>0)return null;if(slots.length)ccAllocate616(slots,r.minutes)}
 const result=rows.map(r=>({id:r.id,minutes:0}));let remaining=need;
 for(const i of intervals.slice().reverse()){const n=Math.min(remaining,i.minutes);const r=result.find(x=>x.id===i.id);if(r)r.minutes+=n;remaining-=n;if(remaining<=1e-7)break}
 return remaining<=1e-7?result:null;
}

function ccOverProjection6421(draft,v,raw){
 const rows=ccMerged6421(raw.rows),net=ccNet648(v),goal=target(v.day),need=Math.max(0,(net??0)-goal);
 if(net===null||raw.rows.some(r=>!Number.isFinite(r.minutes)||r.minutes<0))return {rows,need,goal,parts:null,invalid:true};
 const old=draft.overtime6421;
 if(old&&!need)return {rows,need,goal,parts:rows.map(r=>({id:r.id,minutes:0})),source:old.mode||'manual',explicit:true};
 if(old){const parts=rows.map(r=>({id:r.id,minutes:Math.min(r.minutes,Math.max(0,old.rows.find(x=>x.id===r.id)?.minutes||0))}));
  // Keep the explicit draft, but do not silently transfer excess overtime after a time correction.
  const sum=parts.reduce((n,r)=>n+r.minutes,0);if(sum<=need+1e-7)return {rows,need,goal,parts,source:old.mode||'manual',explicit:true};
  return {rows,need,goal,parts,source:'manual',explicit:true};
 }
 const previous=draft.old6421;
 if(previous&&previous.goal===goal&&previous.begin===v.begin&&previous.end===v.end&&previous.pause===v.pause&&ccSame6421(rows,previous.rows))return {rows,need,goal,parts:null,historic:true};
 const simple=!need||rows.filter(r=>r.minutes>0).length===1;
 const parts=(simple||ccOverMode6421()==='auto')?ccOverAuto6421(draft,v,rows,need):null;
 return {rows,need,goal,parts,source:parts?'auto':null};
}

function ccOverComplete6421(o){return !!o.parts&&Math.abs(o.parts.reduce((n,r)=>n+r.minutes,0)-o.need)<1e-7}

function ccBar6421(parent,parts){const bar=el640('div','allocationBar6421');for(const x of parts)if(x.minutes>0){const seg=el640('span');seg.style.flexGrow=String(x.minutes);seg.style.background=x.color;bar.append(seg)}parent.append(bar);return bar}

function ccBalance6421(parent,net,goal){parent.replaceChildren();const top=el640('div','balanceTop6421'),delta=net-goal;for(const [label,value,cls] of [['Nettoarbeitszeit',fmt(net),''],[delta<0?'Minusstunden':delta>0?'Überstunden':'Tagessaldo',signed(delta),delta>0?'positive6421':delta<0?'negative6421':'']]){const x=el640('div');x.append(el640('small','',label),el640('strong',cls,value));top.append(x)}parent.append(top);ccBar6421(parent,[{minutes:Math.min(net,goal),color:'var(--accent)'},{minutes:Math.max(0,delta),color:'var(--54-positive)'},{minutes:Math.max(0,-delta),color:'var(--line)'}]);const foot=el640('div','balanceFoot6421');foot.append(el640('small','','Soll: '+fmt(goal)),el640('small','',goal?Math.round(net/goal*100)+' % erreicht':'Kein Tagessoll'));parent.append(foot)}

function ccDraft648(day){const p=state.punch53,e=state.entries[day];if(p?.day===day){if(p.cc648)return {mode:'auto',base:p.cc648.switches[0].id,rows:[],...clone640(p.cc648)};return {mode:'manual',base:'',rows:[],config:ccConfig648(),switches:[]}};
 if(e?.cc648){const rows=clone640(e.cc648.rows);return {mode:'manual',base:rows.shift()?.id||'',rows,config:e.cc648.config,switches:e.cc648.switches||[],...(e.cc648.overtime6421?{overtime6421:clone640(e.cc648.overtime6421)}:{old6421:{goal:target(day),begin:e.begin,end:e.end,pause:e.break,rows:clone640(e.cc648.rows)}})}}
 return {mode:'manual',base:!e&&day===nowDay()?ccDefaultId6411():'',rows:[],config:ccConfig648(),switches:[]}}

function ccOptions648(select,id,archived=false){select.replaceChildren(new Option('Nicht zugeordnet',''));for(const c of cc648().centers)if(!c.archived||c.id===id||archived)select.add(new Option(ccName648(c.id)+(c.archived?' (archiviert)':''),c.id));select.value=id||''}

function ccEditor648(parent,prefix,values){const wrap=el640('details','ccEditor648 card640'),head=el640('summary','monthSummary642','Kostenstellenzuordnung'),body=el640('div','ccBody648'),hidden=el640('input');hidden.type='hidden';hidden.id=prefix+'Draft648';wrap.append(head,body,hidden);parent.append(wrap);let draft={mode:'manual',base:'',rows:[],switches:[],config:ccConfig648()};const controls=el640('div'),result=el640('div');const suggestions=el640('div','ccSuggestions648');let overEdit=false;const edit=el640('details','ccEditFold6421'),editHead=el640('summary','','Kostenstellen bearbeiten / hinzufügen');edit.append(editHead,controls,suggestions);body.append(result,edit);wrap.classList.add('ccCompact6421');
 function set(d){draft=clone640(d);wrap.open=true;edit.open=false;overEdit=ccOverMode6421()==='manual';draw()}
 function snapshot(){hidden.value=JSON.stringify(draft)}
 function validSwitches(){const day=values().day;return draft.switches.every((x,i)=>Number.isFinite(Date.parse(x.at))&&(!i||Date.parse(x.at)>=Date.parse(draft.switches[i-1].at)&&(!date620(day)||iso(new Date(x.at))>=day&&iso(new Date(x.at))<=add(day,1))))}
 function update(){const v=values(),r=validSwitches()?ccCompute648(draft,v):{rows:[],note:'Bitte Wechselzeiten chronologisch korrigieren.'};result.replaceChildren();const sums=ccMerged6421(r.rows),net=ccNet648(v),invalid=r.rows.some(x=>!Number.isFinite(x.minutes)||x.minutes<0)||net===null||!r.rows.length;
 head.replaceChildren();head.insertAdjacentHTML('beforeend',icon5('cc648'));head.append(el640('span','','Kostenstellen'),el640('strong','',net===null?'–:–':fmt(net)));
 if(invalid){hint640(result,r.rows.length?'Zu viele Stunden zugeordnet. Bitte Aufteilung korrigieren.':r.note);snapshot();return r}
 const over=ccOverProjection6421(draft,v,r),complete=ccOverComplete6421(over),assigned=sums.filter(x=>x.id).reduce((n,x)=>n+x.minutes,0);
 ccBar6421(result,sums.map(x=>({minutes:x.minutes,color:ccNames6413(x.id).color})));
 hint640(result,fmt(assigned)+' von '+fmt(net)+' zugeordnet'+(assigned===net?' · vollständig':' · '+fmt(net-assigned)+' nicht zugeordnet'));
 function setOver(id,delta){const parts=over.parts?clone640(over.parts):sums.map(x=>({id:x.id,minutes:0}));const row=parts.find(x=>x.id===id);row.minutes+=delta;draft.overtime6421={target:over.goal,rows:parts,mode:'manual'};update()}
 const allocated=over.parts?.reduce((n,x)=>n+x.minutes,0)||0;
 for(const x of sums){const c=ccNames6413(x.id),row=el640('div','ccCompactRow6421'),title=el640('div','ccCompactTop6421'),dot=el640('span','ccDot648');dot.style.background=c.color;title.append(dot,el640('span','',ccName648(x.id)),el640('strong','',fmt(x.minutes)));row.append(title);
  const part=over.parts?.find(y=>y.id===x.id)?.minutes||0;
  if(complete||over.need>0){const detail=el640('div','ccCompactDetail6421');detail.append(el640('small','',complete?'Regulär '+fmt(x.minutes-part):'Regulär offen'),el640('small',part?'positive6421':'', 'Üstd. '+(over.parts?fmt(part):'–')));row.append(detail)}
  if(over.need>0&&(overEdit||!complete)){const adjust=el640('div','ccCompactActions6421');adjust.append(el640('small','','Überstunden'));const minus=button640(adjust,'−15',()=>setOver(x.id,-15)),plus=button640(adjust,'+15',()=>setOver(x.id,15));minus.disabled=part<15;plus.disabled=over.need-allocated<15||x.minutes-part<15;row.append(adjust);
   // Exact historical residuals / non-quarter-hour target profiles remain assignable.
   const rem=Math.min(over.need-allocated,x.minutes-part);if(rem>0&&rem<15)button640(adjust,'+'+rem+' Min.',()=>setOver(x.id,rem));if(part>0&&part<15)button640(adjust,'−'+part+' Min.',()=>setOver(x.id,-part));
  }result.append(row)}
 if(over.need>0){hint640(result,complete?'Überstunden vollständig zugeordnet · '+(over.source==='auto'?'automatischer Vorschlag':'manuell / gespeichert'):allocated>over.need?'Überstunden überverteilt: '+fmt(allocated-over.need):'Überstunden noch offen: '+fmt(over.need-allocated));
  if(!complete&&allocated>0)hint640(result,'Bitte die Überstunden vollständig verteilen oder die Aufschlüsselung zurücksetzen.');
  if(complete)button640(result,overEdit?'Überstundenbearbeitung schließen':'Überstunden bearbeiten',()=>{overEdit=!overEdit;update()});
  if((overEdit||!complete)&&(over.parts||over.historic)){button640(result,'Überstunden-Aufteilung zurücksetzen',()=>{draft.overtime6421={target:over.goal,rows:[],mode:'manual'};update()})}
  if((overEdit||!complete)&&draft.mode==='auto'&&draft.switches.length){button640(result,'Automatischen Überstundenvorschlag übernehmen',()=>{const parts=ccOverAuto6421(draft,v,sums,over.need);if(parts){draft.overtime6421={target:over.goal,rows:parts,mode:'auto'};update()}})}
 }else if(!complete)hint640(result,'Historische Regel-/Überstunden-Aufteilung nicht erfasst.');
 if(r.needsManual)hint640(result,r.note);snapshot();return r}

 function draw(){controls.replaceChildren();if(draft.mode==='auto'){hint640(controls,'Automatischer Verlauf');for(const [i,s] of draft.switches.entries()){if(i===0){line640(controls,ccName648(s.id),time(new Date(s.at))+' Uhr · Beginn');continue}const box=el640('div','ccSplit648');controls.append(box);const choice=field640(box,'Kostenstelle',prefix+'SwitchId'+i+'648','text',[]);ccOptions648(choice,s.id);choice.onchange=()=>{s.id=choice.value;update()};const f=field640(box,'Wechselzeit',prefix+'SwitchTime'+i+'648','datetime-local');const d=new Date(s.at);f.value=iso(d)+'T'+time(d);f.onchange=()=>{s.at=f.value&&Number.isFinite(+new Date(f.value))?new Date(f.value).toISOString():'';update()};button640(box,'Wechsel entfernen',()=>{draft.switches.splice(i,1);draw();wrap.open=true})}button640(controls,'Aufteilung bearbeiten',()=>{if(!validSwitches())return msg640('Bitte Wechselzeiten chronologisch korrigieren.');const r=ccCompute648(draft,values());if(!r.rows.length)return;draft.mode='manual';const baseIndex=Math.max(0,r.rows.findIndex(x=>x.minutes%15!==0));draft.base=r.rows[baseIndex].id;draft.rows=r.rows.filter((_,i)=>i!==baseIndex);draw();wrap.open=true});}
 else {const base=field640(controls,'Hauptkostenstelle (Restzeit)',prefix+'Base648','text',[]);ccOptions648(base,draft.base);base.onchange=()=>{draft.base=base.value;update()};for(const [i,row] of draft.rows.entries()){const box=el640('div','ccSplit648');controls.append(box);const s=field640(box,'Kostenstelle',prefix+'Center'+i+'648','text',[]);ccOptions648(s,row.id);s.onchange=()=>{row.id=s.value;update()};const n=field640(box,'Arbeitszeit (Min.)',prefix+'Min'+i+'648','number');n.min=0;n.max=1440;n.step=row.minutes%15?'any':'15';n.value=row.minutes;if(row.minutes%15)n.title='Historische oder exakte Restzeit bleibt erhalten, bis dieser Wert bearbeitet wird.';const adjust=el640('div','ccAdjust648');box.append(adjust);const updateN=()=>{row.minutes=n.value===''?null:ccRound616(Number(n.value));value.textContent=fmt(row.minutes||0);update()};n.oninput=updateN;n.onchange=()=>{if(row.minutes!==null)n.value=row.minutes};button640(adjust,'−15 Min.',()=>{n.value=Math.max(0,ccRound616(+n.value||0)-15);updateN();n.onchange()});const value=el640('strong','',fmt(row.minutes||0));adjust.append(value);button640(adjust,'+15 Min.',()=>{const rem=ccNet648(values())-draft.rows.reduce((a,x)=>a+(Number(x.minutes)||0),0);if(rem<15)return;n.value=Math.min(1440,ccRound616(+n.value||0)+15);updateN();n.onchange()});button640(box,'Zuordnung entfernen',()=>{draft.rows.splice(i,1);draw()})}button640(controls,'Weitere Kostenstelle',()=>{if(draft.rows.length>=100)return;draft.rows.push({id:ccActive648().find(c=>c.id!==draft.base&&!draft.rows.some(r=>r.id===c.id))?.id||'',minutes:0});draw()});if(draft.switches.length)button640(controls,'Automatischen Verlauf wiederherstellen',()=>{draft.mode='auto';draft.rows=[];draw()});}
 suggestions.replaceChildren();if(draft.mode==='manual'&&tripPrefs6422().suggestCC)button640(suggestions,'Kostenstelle aus Baustellenfahrt vorschlagen',()=>{const scope=prefix==='reviewCC'?sheet52:$('entry');const ids=[...new Set([...scope.querySelectorAll('.tripEdit643 input[id$=To]')].map(f=>{const sel=f.closest('.tripEdit643').querySelector('select[id$=Site]');const exact=sites643().filter(s=>s.name===f.value.trim());return sites643().find(s=>s.id===sel?.value&&s.name===f.value.trim())?.cc648||(exact.length===1?exact[0].cc648:'')}).filter(id=>id&&ccActive648().some(c=>c.id===id)))];if(!ids.length)return msg640('Keine erfasste Baustellenfahrt mit aktiver Kostenstelle gefunden.');suggestions.replaceChildren();hint640(suggestions,'Vorschläge · Arbeitsdauer bitte selbst angeben.');for(const id of ids)button640(suggestions,ccName648(id),()=>{if(draft.rows.length>=100)return;draft.rows.push({id,minutes:0});draw();wrap.open=true})});update()}
 function read(){if(!validSwitches())throw Error('Bitte Wechselzeiten chronologisch korrigieren.');const v=values(),r=ccCompute648(draft,v);if(draft.mode==='manual'&&draft.rows.some(x=>!Number.isFinite(x.minutes)||x.minutes<0)||r.rows.some(x=>!Number.isFinite(x.minutes)||x.minutes<0)||r.needsManual||ccNet648(v)===null)throw Error(r.needsManual?'Bitte die manuelle Kostenstellenaufteilung prüfen und übernehmen.':'Bitte Kostenstellenzeiten und Arbeitszeit prüfen.');const merged=new Map();for(const x of r.rows)merged.set(x.id,(merged.get(x.id)||0)+x.minutes);const over=ccOverProjection6421(draft,v,r),complete=ccOverComplete6421(over),sum=over.parts?.reduce((n,x)=>n+x.minutes,0)||0;if(!complete&&sum>0)throw Error('Bitte Überstunden vollständig zuordnen oder die Aufschlüsselung zurücksetzen.');return {rows:[...merged].map(([id,minutes])=>({id,minutes})),config:draft.config,switches:draft.switches,mode:draft.mode,...(complete?{overtime6421:{target:over.goal,rows:over.parts,mode:over.source||'manual'}}:{})}}
 return {wrap,hidden,set,update,read,draft:()=>clone640(draft)} }

function ccShowEntry648(){const e=state.entries[$('date').value],p=state.punch53;ccEntry648.wrap.hidden=$('status').value!=='work'||!(cc648().enabled||e?.cc648||p?.day===$('date').value&&p.cc648)}

function ccSaveEntry648(next){if(next.status!=='work'||ccEntry648.wrap.hidden)return;next.cc648=ccEntry648.read()}

function ccSwitch648(id){const p=state.punch53;if(!p||p.out||!cc648().enabled||!ccActive648().some(c=>c.id===id))return;const old=p.cc648?clone640(p.cc648):null,now=new Date().toISOString();if(old?.switches.at(-1)?.id===id)return;if(old&&Date.parse(now)<Date.parse(old.switches.at(-1).at))return msg640('Gerätezeit liegt vor dem letzten Wechsel.');if(!p.cc648)p.cc648={config:ccConfig648(),switches:[{id:'',at:p.in}]};if(p.cc648.switches.length>=1000)return msg640('Maximale Anzahl an Wechseln erreicht.');p.cc648.switches.push({id,at:now});if(!save()){if(old)p.cc648=old;else delete p.cc648;return}undoCC648={p,old,at:now};clearTimeout(undoTimer648);undoTimer648=setTimeout(()=>{undoCC648=null;drawCCDash648()},8000);drawCCDash648();feedback52();}

function ccUndo648(){const u=undoCC648,p=state.punch53;if(!u||p!==u.p||p.out||p.cc648?.switches.at(-1)?.at!==u.at)return;const next=p.cc648;if(u.old)p.cc648=u.old;else delete p.cc648;if(!save()){p.cc648=next;return}undoCC648=null;drawCCDash648()}

function drawCCDash648(){const p=state.punch53,q=cc648();ccDash648.hidden=!q.enabled||q.display==='hidden'||!p||!!p.out;ccDash648.replaceChildren();if(ccDash648.hidden)return;const last=p.cc648?.switches.at(-1),id=last?.id||'';const b=button640(ccDash648,'',()=>{openCCPicker649(id)});b.classList.add('ccCurrent648');const c=cc648().centers.find(x=>x.id===id),dot=el640('span','ccDot648'),words=el640('span','ccWords648');dot.style.background=c?.color||'var(--muted)';words.append(el640('small','','Aktive Kostenstelle'+(last?' · seit '+time(new Date(last.at))+' Uhr':'')),el640('strong','',ccName648(id)));b.append(dot,words,el640('span','ccArrow648','⇄'));if(q.display==='favorites'){const grid=el640('div','ccFav648');ccDash648.append(grid);for(const c of ccActive648().filter(c=>c.fav)){const b=button640(grid,ccName648(c.id),()=>ccSwitch648(c.id));b.style.borderInlineStart='4px solid '+c.color;b.setAttribute('aria-pressed',String(c.id===id))}}if(undoCC648?.p===p&&p.cc648?.switches.at(-1)?.at===undoCC648.at)button640(ccDash648,'Letzten Wechsel rückgängig',ccUndo648)}

function ccPauseFields648(){ccBreakfast648.closest('label').hidden=ccLunch648.closest('label').hidden=ccPause648.value!=='standard'}

function ccEditLoad648(id=''){const c=cc648().centers.find(x=>x.id===id);ccEditId648=id;ccNum648.value=c?.number||'';ccLabel648.value=c?.name||'';ccColor648.value=c?.color||'#007aff';ccFav648.value=c?.fav?'1':'0';ccArchive648.value=c?.archived?'1':'0';ccSort648.value=c?.order??cc648().centers.length;ccEdit648.hidden=false;markClean609('cc648')}

function ccRefresh648(){const q=cc648();ccEnabled648.value=q.enabled?'1':'0';ccToggle648.setAttribute('aria-checked',String(q.enabled));ccOptions648(ccStandard648,q.standard);ccStandardOn6411.value=ccDefaultOn6411(q)?'1':'0';ccExpanded6411=false;ccDrawStandard6411();ccDisplay648.value=q.display;ccPause648.value=q.pause;ccBreakfast648.value=q.breakfast;ccLunch648.value=q.lunch;ccPauseFields648();syncTime52();drawCCList649();ccEditLoad648();ccEdit648.hidden=true;markClean609('cc648')}

function ccButton6413(parent,text,fn,cls=''){const b=el640('button',cls,text);b.type='button';b.onclick=fn;parent.append(b);return b}

function ccPrefWrite6413(k,v){const old=state.ccReport6413;state.ccReport6413={...ccReportPrefs6413(),[k]:v};if(!save()){if(old===undefined)delete state.ccReport6413;else state.ccReport6413=old;ccRefreshReportSettings6413();return false}if(k==='period'){ccPeriod6413=v;ccExportPeriod6413=v;ccAnchor6413=nowDay()}if(k==='format')ccExportFormat6413.value=v;ccRefreshReportSettings6413();ccReport648();return true}

function ccRefreshReportSettings6413(){const p=ccReportPrefs6413();for(const [k,f] of Object.entries(ccReportFields6413)){if(f.tagName==='SELECT')f.value=p[k];else f.setAttribute('aria-checked',String(p[k]))}}

function ccWeekStart6413(day){return add(day,-((dt(day).getDay()+6)%7))}

function ccWeekNumber6413(day){const thursday=add(ccWeekStart6413(day),3),y=thursday.slice(0,4),first=ccWeekStart6413(y+'-01-04');return {year:y,week:1+Math.round((Date.parse(ccWeekStart6413(day)+'T00:00:00Z')-Date.parse(first+'T00:00:00Z'))/604800000)}}

function ccRange6413(period,anchor=ccAnchor6413){const year=anchor.slice(0,4),month=anchor.slice(0,7);if(period==='Woche'){const from=ccWeekStart6413(anchor),to=add(from,6),w=ccWeekNumber6413(anchor);return {from,to,label:'Kalenderwoche '+w.week,tag:w.year+'-KW'+pad(w.week)}}if(period==='Monat'){const ds=monthDays(month);return {from:ds[0],to:ds.at(-1),label:dt(ds[0]).toLocaleDateString('de-DE',{month:'long',year:'numeric'}),tag:month}}if(period==='Jahr')return {from:year+'-01-01',to:year+'-12-31',label:year,tag:year};const dates=Object.keys(state.entries).filter(d=>date620(d)&&d<=nowDay()).sort();return {from:dates[0]||nowDay(),to:dates.at(-1)||nowDay(),label:'Gesamter Erfassungszeitraum',tag:'Gesamt'}}

function ccDate6413(d,full=false){return dt(d).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',...(full?{year:'numeric'}:{})})}

function ccRangeText6413(r){return ccDate6413(r.from,true)+' – '+ccDate6413(r.to,true)}

function ccStep6413(n){const r=ccRange6413(ccPeriod6413);let next=ccAnchor6413;if(ccPeriod6413==='Woche')next=add(ccAnchor6413,n*7);else if(ccPeriod6413==='Monat'){const d=dt(r.from);d.setMonth(d.getMonth()+n);next=iso(d)}else if(ccPeriod6413==='Jahr')next=String(+r.from.slice(0,4)+n)+'-01-01';if(!date620(next)||next<'1900-01-01'||ccRange6413(ccPeriod6413,next).from>nowDay())return;ccAnchor6413=next;ccReport648()}

function ccRowsForDay6413(day){const e=state.entries[day];if(!e||e.status!=='work'||day>nowDay())return [];const rows=e.cc648?.rows||[{id:'',minutes:actual(day)}];return rows.map(x=>{const o=e.cc648?.overtime6421,part=o?.rows.find(r=>r.id===x.id);return {date:day,id:x.id,minutes:x.minutes,regular:part?x.minutes-part.minutes:0,overtime:part?part.minutes:0,unknown:part?0:x.minutes}})}

function ccReportRows648(range=ccRange6413(ccPeriod6413)){return Object.keys(state.entries).filter(d=>d>=range.from&&d<=range.to&&d<=nowDay()).sort().flatMap(ccRowsForDay6413)}

function ccSums6413(rows,showZero=false){const detail=new Map();for(const r of rows){const d=detail.get(r.id)||{regular:0,overtime:0,unknown:0};d.regular+=r.regular||0;d.overtime+=r.overtime||0;d.unknown+=r.unknown||0;detail.set(r.id,d)}const sums=new Map();for(const r of rows)sums.set(r.id,(sums.get(r.id)||0)+r.minutes);if(showZero)for(const c of cc648().centers)if(!c.archived&&!sums.has(c.id))sums.set(c.id,0);return [...sums].filter(([id,n])=>n>0||showZero&&id).map(([id,minutes])=>({id,minutes,...(detail.get(id)||{regular:0,overtime:0,unknown:0})})).sort((a,b)=>{if(!a.id||!b.id)return a.id? -1:b.id?1:0;const ca=cc648().centers.find(c=>c.id===a.id),cb=cc648().centers.find(c=>c.id===b.id),p=ccReportPrefs6413();const cmp=(ca?.number||a.id).localeCompare(cb?.number||b.id,'de',{numeric:true});return (p.sort==='name'?(ca?.name||'').localeCompare(cb?.name||'','de'):p.sort==='order'?(ca?.order||0)-(cb?.order||0):p.sort==='hours'?b.minutes-a.minutes:cmp)||cmp})}

function ccTotal6413(rows){return rows.reduce((s,r)=>s+r.minutes,0)}

function ccFormat6413(n,format=ccReportPrefs6413().format){return format==='decimal'?(n/60).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' h':fmt(n)}

function ccNames6413(id){const c=cc648().centers.find(x=>x.id===id);return c?{number:c.number,name:c.name,archived:c.archived,color:c.color}:{number:'',name:id?'Unbekannte Kostenstelle':'Nicht zugeordnet',archived:false,color:'#8e8e93'}}

function ccDisplayRow6413(parent,r,p){const c=ccNames6413(r.id),row=el640('div','ccLine6413'),name=el640('div','ccName6413'),amount=el640('strong','ccAmount6413',ccFormat6413(r.minutes,p.format));row.style.setProperty('--cc-color',c.color);if(p.colors)row.append(el640('span','ccDot6413'));const showNum=p.number&&c.number,showName=p.name||!c.number;if(p.design==='color'&&showNum&&showName){name.append(el640('span','',c.name),el640('small','',c.number))}else{if(showNum)name.append(el640('small','',c.number));if(showName)name.append(el640('span','',c.name))}if(c.archived)name.append(el640('small','ccArchived6413','Archiviert'));const values=el640('div','ccReportSplit6421');values.append(amount);if(r.minutes>0){if((r.regular||0)+(r.overtime||0)>0||!r.unknown)values.append(el640('small','','Regulär '+ccFormat6413(r.regular||0,p.format)+' · Üstd. '+ccFormat6413(r.overtime||0,p.format)));if(r.unknown)values.append(el640('small','','Nicht aufgeschlüsselt: '+ccFormat6413(r.unknown,p.format)))}row.append(name,values);parent.append(row)}

function ccDrawWeek6413(r,p){let count=0;for(let day=r.from;day<=r.to;day=add(day,1)){if(day>nowDay())continue;const e=state.entries[day],isWork=e?.status==='work';if(!isWork&&!p.free)continue;const rows=ccRowsForDay6413(day),wrap=el640('div','ccDay6413'),head=ccButton6413(wrap,'',()=>openEntry625(day,'edit'),'ccDayHead6413');head.append(el640('span','',dt(day).toLocaleDateString('de-DE',{weekday:'long',day:'2-digit',month:'2-digit'})),el640('strong','',isWork?ccFormat6413(ccTotal6413(rows),p.format):label(day)));head.setAttribute('aria-label','Arbeitstag '+ccDate6413(day,true)+' bearbeiten');const card=card640(wrap,'');card.classList.add('ccList6413');const sums=ccSums6413(rows,p.zero&&isWork);if(sums.length)for(const v of sums)ccDisplayRow6413(card,v,p);else card.append(el640('p','ccEmpty6413',isWork?'Keine Nettoarbeitszeit':label(day)));ccReportBody648.append(wrap);count++}if(!count)hint640(ccReportBody648,'Keine erfassten Arbeitstage in dieser Kalenderwoche.')}

function ccReport648(){const p=ccReportPrefs6413(),r=ccRange6413(ccPeriod6413),rows=ccReportRows648(r);ccReportBody648.replaceChildren();ccReportBody648.dataset.design=p.design;ccPeriodButtons6413.forEach((b,i)=>b.setAttribute('aria-pressed',String(ccPeriods6413[i]===ccPeriod6413)));ccRangeBar6413.hidden=ccPeriod6413==='Gesamt';ccNow6413.hidden=ccPeriod6413==='Gesamt'||(nowDay()>=r.from&&nowDay()<=r.to);ccRangeName6413.textContent=r.label;ccRangeDates6413.textContent=ccPeriod6413==='Woche'?ccRangeText6413(r):'';ccRangeDates6413.hidden=ccPeriod6413!=='Woche';ccPrev6413.disabled=r.from<='1900-01-01';ccNext6413.disabled=r.to>=nowDay();if(ccPeriod6413==='Woche')ccDrawWeek6413(r,p);else{const total=card640(ccReportBody648,'');total.classList.add('ccTotal6413');total.append(el640('small','',ccPeriod6413==='Monat'?'Monatsarbeitszeit':ccPeriod6413==='Jahr'?'Jahresarbeitszeit':'Gesamte Arbeitszeit'),el640('strong','',ccFormat6413(ccTotal6413(rows),p.format)));if(ccPeriod6413==='Gesamt')total.append(el640('small','',ccRangeText6413(r)));const list=card640(ccReportBody648,'Stunden je Kostenstelle');list.classList.add('ccList6413');const sums=ccSums6413(rows,p.zero);for(const v of sums)ccDisplayRow6413(list,v,p);if(!rows.length)hint640(list,'Keine erfasste Arbeitszeit im Zeitraum.');else if(!sums.length)hint640(list,'Keine Nettoarbeitszeit im Zeitraum.')};ccExportSelect6413.value=ccExportPeriod6413;ccExportInfoUpdate6413()}

function ccExportInfoUpdate6413(){const r=ccRange6413(ccExportPeriod6413);ccExportInfo6413.textContent=r.label+' · '+ccRangeText6413(r)+(ccExportPeriod6413==='Woche'?' · Tagesverteilung ohne Wochensumme':ccExportPeriod6413==='Monat'?' · Tagesverteilung und Monatssummen':ccExportPeriod6413==='Jahr'?' · Monatsverteilung und Jahressummen':' · Gesamtsummen')}

function ccExportRows6413(period,range){const rows=ccReportRows648(range),out=[];const emit=(type,date,values,empty='')=>{if(!values.length)out.push({type,date,id:'',minutes:0,empty:empty||'Keine Nettoarbeitszeit'});else for(const v of values)out.push({type,date,...v})};if(period==='Woche'||period==='Monat'){for(let d=range.from;d<=range.to;d=add(d,1)){const e=state.entries[d],vals=ccSums6413(ccRowsForDay6413(d));emit('Tag',d,vals,d>nowDay()?'Noch nicht erfasst':e?.status==='work'?'Keine Nettoarbeitszeit':label(d))}}else if(period==='Jahr'){const y=range.from.slice(0,4);for(let i=1;i<=12;i++){const m=y+'-'+pad(i);emit('Monat',m,ccSums6413(rows.filter(r=>r.date.startsWith(m+'-'))),'Keine Nettoarbeitszeit')}}if(period!=='Woche')emit('Summe',range.tag,ccSums6413(rows),'Keine Nettoarbeitszeit');return out}

function ccExport6413(print){const period=ccExportPeriod6413,r=ccRange6413(period),format=ccExportFormat6413.value,rows=ccExportRows6413(period,r),amount=n=>format==='decimal'?(n/60).toFixed(2).replace('.',','):fmt(n).replace(/ h$/,'');const header=['Ebene','Zeitraum','Kostenstellennummer','Bezeichnung','Minuten','Stunden ('+(format==='decimal'?'Dezimal':'Std:Min')+')','Regelarbeitszeit','Überstunden','Nicht aufgeschlüsselte Stunden'];const data=rows.map(v=>{const c=ccNames6413(v.id);return [v.type,v.date,v.empty?'':c.number,v.empty||c.name+(c.archived?' (archiviert)':''),v.minutes,amount(v.minutes),v.empty||v.unknown===v.minutes&&v.minutes>0?'':amount(v.regular||0),v.empty||v.unknown===v.minutes&&v.minutes>0?'':amount(v.overtime||0),v.empty?'':amount(v.unknown||0)]});if(!print)return csv640('Kostenstellen-'+r.tag+'.csv',[header,...data]);const body=el640('div','ccPrint6413');body.append(el640('p','',ccRangeText6413(r)));const table=el640('table'),thead=el640('thead'),tr=el640('tr');for(const h of header)tr.append(el640('th','',h));thead.append(tr);const tbody=el640('tbody');for(const item of data){const tr=el640('tr');for(const v of item)tr.append(el640('td','',String(v)));if(item[0]==='Summe')tr.className='ccPrintSum6413';tbody.append(tr)}table.append(thead,tbody);body.append(table);if(format==='decimal')body.append(el640('p','','Dezimalstunden sind auf zwei Stellen gerundet; Minuten sind maßgeblich.'));printReport640('Kostenstellennachweis · '+r.label,body)}

function ccCalendar648(){for(const b of document.querySelectorAll('#calendar button[data-date52]')){b.querySelector('.ccCalendar648')?.remove();const rows=state.entries[b.dataset.date52]?.cc648?.rows?.filter(r=>r.id&&r.minutes>0)||[];if(!rows.length)continue;const strip=el640('span','ccCalendar648');strip.setAttribute('aria-hidden','true');for(const r of rows.slice(0,5)){const c=cc648().centers.find(x=>x.id===r.id);if(!c)continue;const dot=el640('i');dot.style.background=c.color;strip.append(dot)}b.append(strip);b.setAttribute('aria-label',(b.getAttribute('aria-label')||b.title||b.dataset.date52)+' · '+rows.map(r=>ccName648(r.id)+' '+fmt(r.minutes)).join(', '))}}

function ccRow649(parent,c,action,selected=false,detail=''){
 const b=el640('button','ccRow649');b.type='button';b.onclick=action;
 const dot=el640('span','ccDot648');dot.style.background=c.color;
 const num=el640('span','ccNumber649',c.number),name=el640('span','ccName649',c.name);
 b.append(dot,num,name);if(detail)b.append(el640('small','ccDetail649',detail));
 if(selected){b.classList.add('selected649');b.setAttribute('aria-current','true');b.append(el640('span','ccCheck649','✓'))}else if(parent.closest('[data-view="cc648"]'))b.append(el640('span','ccCheck649','›'));
 parent.append(b);return b;
}

function openCCPicker649(id){ccPickerOpen6412=!ccPickerOpen6412;drawCCPicker6412(id);}

function drawCCPicker6412(id){
 const current=ccDash648.querySelector('.ccCurrent648');if(!current)return;
 current.setAttribute('aria-expanded',String(ccPickerOpen6412));current.setAttribute('aria-controls','ccInline6412');current.querySelector('.ccArrow648').textContent=ccPickerOpen6412?'⌃':'⌄';
 ccDash648.querySelector('#ccInline6412')?.remove();if(!ccPickerOpen6412)return;
 const list=el640('div','ccPicker649 ccInline6412');list.id='ccInline6412';current.after(list);
 const a=ccActive648();for(const [title,items] of [['Favoriten',a.filter(c=>c.fav)],['Weitere Kostenstellen',a.filter(c=>!c.fav)]]){if(!items.length)continue;list.append(el640('h3','ccCaption649',title));for(const c of items)ccRow649(list,c,()=>{ccPickerOpen6412=false;ccSwitch648(c.id);drawCCDash648();ccDash648.querySelector('.ccCurrent648')?.focus({preventScroll:true})},c.id===id);}
 if(!a.length)hint640(list,'Bitte zuerst unter Mehr → Kostenstellen anlegen.');
}

function ccDrawStandard6411(){
 const enabled=ccEnabled648.value==='1',on=ccStandardOn6411.value==='1',c=ccActive648().find(x=>x.id===ccStandard648.value);
 ccStandardRow6411.hidden=!enabled;ccStandardToggle6411.setAttribute('aria-checked',String(on));ccStandardPanel6411.hidden=!enabled||!on;ccStandardPanel6411.replaceChildren();if(!enabled||!on)return;
 const b=el640('button','ccRow649 ccStandardChoice6411');b.type='button';b.setAttribute('aria-expanded',String(ccExpanded6411));b.setAttribute('aria-controls','ccStandardChoices6411');b.setAttribute('aria-label','Standardkostenstelle auswählen');
 const dot=el640('span','ccDot648');dot.style.background=c?.color||'var(--muted)';const name=el640('span','ccName649');name.append(el640('span','',c?.name||'Kostenstelle auswählen'));if(c)name.append(el640('small','ccStandardNum6411',c.number));b.append(dot,name,el640('span','ccCheck649',ccExpanded6411?'⌃':'⌄'));ccStandardPanel6411.append(b);b.onclick=()=>{ccExpanded6411=!ccExpanded6411;ccDrawStandard6411();ccStandardPanel6411.querySelector('button').focus({preventScroll:true})};
 const list=el640('div','ccStandardChoices6411');list.id='ccStandardChoices6411';list.hidden=!ccExpanded6411;ccStandardPanel6411.append(list);
 if(ccExpanded6411){for(const x of ccActive648()){const row=ccRow649(list,x,()=>{ccStandard648.value=x.id;ccExpanded6411=false;ccDrawStandard6411();ccStandardPanel6411.querySelector('button').focus({preventScroll:true})},x.id===ccStandard648.value);if(x.id!==ccStandard648.value)row.querySelector('.ccCheck649')?.remove()}if(!ccActive648().length)hint640(list,'Bitte zuerst eine Kostenstelle anlegen.')}
}

function returnCC6412(){const prev=navHistory609[navIndex609-1];return prev?.g==='morePage'&&prev.id==='cc648'?historyStep609(-1):navigate5('morePage','cc648')}

async function openCCEdit649(id=''){
 if(dirty609('cc648'))return msg640('Bitte Änderungen zuerst speichern oder abbrechen.');
 if(!await navigate5('morePage','ccEdit6412'))return;
 ccEditLoad648(id);navHistory609[navIndex609].ccId6412=id;ccEdit648.querySelector('h3').textContent=id?'Kostenstelle bearbeiten':'Neue Kostenstelle';headTitle5.textContent=id?'Kostenstelle bearbeiten':'Neue Kostenstelle';syncCCSwitches649();markClean609('ccEdit6412');
}

function syncCCSwitches649(){for(const [f,b] of ccSwitchUI649)b.setAttribute('aria-checked',String(f.value==='1'))}

function drawCCList649(){
 const q=cc648();ccList648.replaceChildren(el640('h3','ccCaption649','Meine Kostenstellen'));
 for(const c of q.centers.filter(c=>!c.archived))ccRow649(ccList648,c,()=>openCCEdit649(c.id),false,[c.id===ccDefaultId6411(q)?'Standard':'',c.fav?'★':''].filter(Boolean).join(' · '));
 const add=el640('button','ccAdd649');add.type='button';add.innerHTML=icon5('plus');add.append(document.createTextNode('Kostenstelle hinzufügen'));add.onclick=()=>openCCEdit649();ccList648.append(add);
 const archived=q.centers.filter(c=>c.archived);if(archived.length){ccList648.append(el640('h3','ccCaption649','Archivierte Kostenstellen'));for(const c of archived)ccRow649(ccList648,c,()=>openCCEdit649(c.id))}
}

function links6414(parent,items){const c=card640(parent,'');c.classList.add('reportLinks6414');const list=el640('div','navlinks');c.append(list);for(const [title,icon,id] of items)menuLink6412(list,title,icon,()=>navigate5('dashboard',id));}

function balance6414(parent,s,year=false){const c=card640(parent,'');c.classList.add('reportHero6414');c.append(el640('small','',year?'JAHRESSALDO · TAGESSALDEN':'ARBEITSZEITBILANZ · TAGESSALDEN'));const n=s.sums.a-s.sums.t;c.append(el640('strong','reportBig6414 '+(n<0?'negative':n>0?'positive':''),signed(n)));const pair=el640('div','reportPair6414');for(const [l,v] of [['Soll · gebuchte Tage',s.sums.t],['Ist inkl. Gutschriften',s.sums.a]]){const box=el640('div');box.append(el640('small','',l),el640('strong','',fmt(v)));pair.append(box)}c.append(pair);return c}

function bars6414(c,s){const max=Math.max(1,s.sums.a,s.sums.t);for(const [l,n,color] of [['Sollarbeitszeit',s.sums.t,'var(--muted)'],['Ist inkl. Gutschriften',s.sums.a,'var(--accent)']]){const r=el640('div','reportBar6414'),head=el640('div','reportSpread6414');head.append(el640('span','',l),el640('strong','',fmt(n)));const track=el640('div','reportTrack6414'),fill=el640('div');fill.style.width=n/max*100+'%';fill.style.background=color;track.append(fill);r.append(head,track);c.append(r)}}

function svg6414(tag,attrs={},text=''){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;return e}

function chart6414(parent,values,labels,{signedAxis=false,targets=null,selected=-1,choose}={}){const svg=svg6414('svg',{viewBox:'0 0 360 172',role:'group','aria-label':signedAxis?'Monatliche Tagessalden':'Durchschnittliche Nettoarbeitszeit nach Wochentag'});svg.classList.add('reportChart6414');const all=[...values,...(targets||[])].filter(n=>n!==null);let lo=Math.min(0,...all),hi=Math.max(0,...all);if(lo===hi)hi=60;const step=Math.max(15,Math.ceil((hi-lo)/60)*15);lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step;const x0=38,x1=355,y0=15,y1=143,Y=n=>y1-(n-lo)/(hi-lo)*(y1-y0);for(let n=lo;n<=hi;n+=step){svg.append(svg6414('line',{x1:x0,x2:x1,y1:Y(n),y2:Y(n),stroke:n===0?'var(--muted)':'var(--line)','stroke-dasharray':n===0?'none':'3 4'}),svg6414('text',{x:x0-4,y:Y(n)+3,'text-anchor':'end',fill:'var(--muted)','font-size':9},(n>0&&signedAxis?'+':'')+(n/60).toLocaleString('de-DE',{maximumFractionDigits:2})+' h'));}const slot=(x1-x0)/values.length;values.forEach((v,i)=>{const x=x0+slot*(i+.5),bw=Math.min(30,slot*.62),g=svg6414('g',{role:'button',tabindex:'0','aria-label':labels[i]+': '+(v===null?'Keine Daten':signedAxis?signed(v):fmt(v)),'aria-pressed':String(selected===i)});g.append(svg6414('rect',{x:x-slot/2,y:0,width:slot,height:172,fill:selected===i?'var(--line)':'transparent',rx:4,opacity:selected===i?.6:1}));if(v!==null)g.append(svg6414('rect',{x:x-bw/2,y:Math.min(Y(v),Y(0))-(v===0?1:0),width:bw,height:Math.max(2,Math.abs(Y(v)-Y(0))),rx:3,fill:signedAxis?(v<0?'var(--54-negative)':'var(--54-positive)'):'var(--accent)'}));if(targets&&targets[i]!==null)g.append(svg6414('line',{x1:x-slot*.40,x2:x+slot*.40,y1:Y(targets[i]),y2:Y(targets[i]),stroke:'var(--text)','stroke-width':2,'stroke-dasharray':'4 2'}));g.append(svg6414('text',{x,y:163,'text-anchor':'middle',fill:'var(--muted)','font-size':values.length>7?9:11},labels[i]));g.onclick=()=>choose(i);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(i)}};svg.append(g)});parent.append(svg);}

function attendance6414(s){const c={work:0,vac:0,sick:0,holiday:0,comp:0,free:0,missing:0};for(const d of s.ds){if(d>nowDay()||d<state.settings.account)continue;const e=state.entries[d];if(e?.status==='work')c.work++;else if(e?.status==='vac'&&target(d)>0)c.vac++;else if(e?.status==='sick'&&target(d)>0)c.sick++;else if(e?.status==='comp'&&target(d)>0)c.comp++;else if(holiday(d)&&(targetDays621(d)[dt(d).getDay()]||0)>0)c.holiday++;else if(!target(d)||e?.status==='free'||e?.status==='holiday')c.free++;else c.missing++;}return c}

function attendanceCard6414(parent,s,detail=false){const c=card640(parent,'Anwesenheit & Abwesenheit'),items=Object.entries(attendance6414(s)).filter(([k,n])=>n&&(detail||k!=='free'));const total=items.reduce((a,[,n])=>a+n,0);if(!total){hint640(c,'Keine berücksichtigten Tage in diesem Zeitraum.');return}const wrap=el640('div','reportRing6414'),svg=svg6414('svg',{viewBox:'0 0 120 120',role:'group','aria-label':'Verteilung der Tage'}),legend=el640('div','reportLegend6414'),value=svg6414('text',{x:60,y:57,'text-anchor':'middle',fill:'var(--text)','font-size':23,'font-weight':700},String(total)),caption=svg6414('text',{x:60,y:72,'text-anchor':'middle',fill:'var(--muted)','font-size':10},'Tage');let offset=0;const len=2*Math.PI*46;svg.append(svg6414('circle',{cx:60,cy:60,r:46,fill:'none',stroke:'var(--line)','stroke-width':13}));for(const [k,n] of items){const color=k==='missing'?'var(--muted)':'var(--54-'+k+')';const circ=svg6414('circle',{cx:60,cy:60,r:46,fill:'none',stroke:color,'stroke-width':13,'stroke-dasharray':`${n/total*len} ${len}`,'stroke-dashoffset':-offset/total*len,transform:'rotate(-90 60 60)'});offset+=n;svg.append(circ);const b=el640('button','reportLegendRow6414');b.type='button';const dot=el640('i');dot.style.background=color;b.append(dot,el640('span','',attendanceLabels6414[k]),el640('strong','',String(n)));const select=()=>{value.textContent=String(n);caption.textContent=attendanceLabels6414[k].length>17?'Tage':attendanceLabels6414[k];legend.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))};b.onclick=select;circ.addEventListener('click',select);legend.append(b)}svg.append(value,caption);wrap.append(svg,legend);c.append(wrap);hint640(c,detail?'Kalendertage bis heute ab Kontobeginn.':'Tage bis heute ab Kontobeginn, ohne regulär arbeitsfreie Tage. Urlaub hier als Kalendertag, Verbrauch separat.');}

function yearRange6414(y){return statsData640(y+'-01-01',y+'-12-31')}

function yearMonths6414(y){return months6414.map((name,i)=>{const ds=monthDays(y+'-'+pad(i+1)),s=sums(ds);return {name,s,has:ds.some(included)}})}

function stepper6414(parent,prev,next){const r=el640('div','reportStepper6414'),a=el640('button','','‹'),b=el640('button','','›'),middle=el640('div');for(const [x,l,fn] of [[a,'Vorheriger Zeitraum',prev],[b,'Nächster Zeitraum',next]]){x.type='button';x.setAttribute('aria-label',l);x.onclick=fn}r.append(a,middle,b);parent.append(r);return {a,b,middle}}

function yearStep6414(n){if(year6414+n<1900||year6414+n>2200)return;year6414+=n;selMonth6414=-1;drawYear6414()}

function drawYear6414(){const s=yearRange6414(year6414),months=yearMonths6414(year6414);ys6414.middle.textContent=String(year6414);ys6414.a.disabled=year6414<=1900;ys6414.b.disabled=year6414>=2200;yearBody6414.replaceChildren();const c=balance6414(yearBody6414,s,true);chart6414(c,months.map(m=>m.has?m.s.a-m.s.t:null),short6414,{signedAxis:true,selected:selMonth6414,choose:i=>{selMonth6414=i;drawYear6414()}});const m=months[selMonth6414];hint640(c,m?m.name+': '+(m.has?signed(m.s.a-m.s.t)+' · Soll '+fmt(m.s.t)+' · Ist '+fmt(m.s.a):'Keine gebuchten Tage'):'Monatliche Arbeitszeitsalden · Balken antippen');attendanceCard6414(yearBody6414,s);links6414(yearBody6414,[['Monatsentwicklung','calendar','yearMonths6414'],['Abwesenheitsdetails','calendar','yearAbsence6414'],['Vorjahresvergleich','chart','yearCompare6414'],['Export & Drucken','arrow','yearExport6414']]);}

function validStats6414(){const a=statsFrom640.value,b=statsTo640.value;return date620(a)&&date620(b)&&a<=b&&b<=add(a,3660)}

function setPeriod6414(){const n=dt(anchor6414),y=n.getFullYear(),m=n.getMonth(),p=period640.value;if(p==='week'){statsFrom640.value=add(anchor6414,-((n.getDay()+6)%7));statsTo640.value=add(statsFrom640.value,6)}else if(p!=='custom'){const first=p==='year'?0:p==='quarter'?Math.floor(m/3)*3:m,span=p==='year'?12:p==='quarter'?3:1;statsFrom640.value=iso(new Date(y,first,1));statsTo640.value=iso(new Date(y,first+span,0))}refreshStats640()}

function stepStats6414(n){if(!validStats6414()||period640.value==='custom')return;const p=period640.value,first=statsFrom640.value;let next;if(p==='week')next=add(first,n*7);else{const d=dt(first);d.setMonth(d.getMonth()+n*(p==='year'?12:p==='quarter'?3:1));next=iso(d)}if(next<'1900-01-01'||next>'2200-12-31')return;anchor6414=next;selWeekday6414=-1;setPeriod6414()}

function statsTitle6414(){const a=statsFrom640.value,p=period640.value;if(!validStats6414())return 'Zeitraum auswählen';if(p==='week'){const w=ccWeekNumber6413(a);return 'KW '+w.week+' · '+w.year}if(p==='year')return a.slice(0,4);if(p==='quarter')return Math.ceil(+a.slice(5,7)/3)+'. Quartal '+a.slice(0,4);if(p==='month')return dt(a).toLocaleDateString('de-DE',{month:'long',year:'numeric'});return 'Individueller Zeitraum'}

function rhythm6414(c,s){const w=s.work;const avg=k=>{if(!w.length)return '–';const n=Math.round(w.reduce((a,d)=>a+mins(state.entries[d][k]),0)/w.length);return pad(Math.floor(n/60))+':'+pad(n%60)+' Uhr'};line640(c,'Ø Arbeitsbeginn',avg('begin'));line640(c,'Ø Arbeitsende',avg('end'));line640(c,'Ø Nettoarbeitszeit',w.length?fmt(s.workMinutes/w.length):'–');line640(c,'Ø Pausendauer',w.length?fmt(s.pauses/w.length):'–');}

function drawStats6414(){const custom=period640.value==='custom';for(const [v,b] of periodButtons6414)b.setAttribute('aria-pressed',String(v===period640.value));for(const f of [statsFrom640,statsTo640])f.closest('label').hidden=!custom;ss6414.a.hidden=ss6414.b.hidden=custom;ss6414.middle.replaceChildren(el640('strong','',statsTitle6414()));if(validStats6414()&&!custom)ss6414.middle.append(el640('small','',ccDate6413(statsFrom640.value,true)+' – '+ccDate6413(statsTo640.value,true)));statsOverview6414.replaceChildren();if(!validStats6414()){hint640(statsOverview6414,'Bitte gültigen Zeitraum bis maximal zehn Jahre wählen.');return}const s=statsData640(statsFrom640.value,statsTo640.value),c=balance6414(statsOverview6414,s);c.querySelector('.reportPair6414').remove();bars6414(c,s);const net=s.incl.filter(d=>state.entries[d]?.status==='work').reduce((n,d)=>n+actual(d),0);line640(c,'Netto gearbeitet (gebuchte Tage)',fmt(net));line640(c,'Zeitgutschriften',fmt(s.sums.a-net));hint640(c,'Fehlende und zukünftige Tage zählen nicht zum Saldo.');const chart=card640(statsOverview6414,'Ø Nettoarbeitszeit nach Wochentag'),groups=days6414.map((name,i)=>{const ds=s.work.filter(d=>(dt(d).getDay()+6)%7===i);return {name,ds,a:ds.length?ds.reduce((n,d)=>n+actual(d),0)/ds.length:null,t:ds.length?ds.reduce((n,d)=>n+target(d),0)/ds.length:null}});chart6414(chart,groups.map(g=>g.a),['Mo','Di','Mi','Do','Fr','Sa','So'],{targets:groups.map(g=>g.t),selected:selWeekday6414,choose:i=>{selWeekday6414=i;drawStats6414()}});const leg=el640('div','reportChartLegend6414');for(const [l,col] of [['Ist','var(--accent)'],['Soll','var(--text)']]){const d=el640('span'),i=el640('i');i.style.background=col;if(l==='Soll')i.classList.add('reportSoll6414');d.append(i,document.createTextNode(l));leg.append(d)}chart.append(leg);const g=groups[selWeekday6414];hint640(chart,g?g.name+' · '+g.ds.length+' Arbeitstage'+(g.a===null?'':' · Ø Ist '+fmt(g.a)+' / Soll '+fmt(g.t)):'Balken antippen · Soll je tatsächlich erfasstem Arbeitstag');rhythm6414(card640(statsOverview6414,'Arbeitsrhythmus'),s);links6414(statsOverview6414,[['Anwesenheit & Abwesenheit','calendar','statsAbsence6414'],['Arbeitszeitdetails','clock','statsWork6414'],['Zeitkontobewegungen','wallet','statsLedger6414'],['Kostenstellenauswertung','cc648','ccReport648'],['Export & Drucken','arrow','statsExport6414']]);}

function yearExport6414(print){const months=yearMonths6414(year6414),s=yearRange6414(year6414);if(!print){csv640('Jahresstatistik-'+year6414+'.csv',[['Monat','Soll h (gebucht)','Ist h inkl. Gutschriften','Saldo h'],...months.map((m,i)=>[year6414+'-'+pad(i+1),decimal(m.s.t),decimal(m.s.a),decimal(m.s.a-m.s.t)]),['Gesamt',decimal(s.sums.t),decimal(s.sums.a),decimal(s.sums.a-s.sums.t)]]);return}const content=el640('div');content.append(yearBody6414.cloneNode(true));const c=card640(content,'Monatsentwicklung');for(const m of months)line640(c,m.name,fmt(m.s.t)+' / '+fmt(m.s.a)+' · '+signed(m.s.a-m.s.t));content.querySelectorAll('.reportLinks6414').forEach(x=>x.remove());printReport640('Jahresstatistik '+year6414,content)}

function drawDetail6414(id){const k=id.replace(/6414$/,''),v=detail6414[k];if(!v||k==='statsWork')return;if(k==='statsExport'){let t=v.querySelector('.reportExportDate6414');if(!t){t=el640('p','reportExportDate6414');v.prepend(t)}t.textContent=statsTitle6414()+' · '+statsFrom640.value+' bis '+statsTo640.value;return}v.replaceChildren();const yr=k.startsWith('year');if(!yr&&!validStats6414()){hint640(v,'Bitte zuerst einen gültigen Zeitraum wählen.');return}const s=yr?yearRange6414(year6414):statsData640(statsFrom640.value,statsTo640.value);v.append(el640('p','hint640',yr?String(year6414):statsTitle6414()));if(k==='yearMonths'){for(const m of yearMonths6414(year6414)){const c=card640(v,m.name);line640(c,'Soll · gebuchte Tage',m.has?fmt(m.s.t):'–');line640(c,'Ist inkl. Gutschriften',m.has?fmt(m.s.a):'–');const n=m.s.a-m.s.t;line640(c,'Saldo',m.has?signed(n):'–').classList.add(n<0?'negative':'positive');}}
else if(k==='yearAbsence'||k==='statsAbsence'){attendanceCard6414(v,s,true);const c=card640(v,'Urlaub & Krankheit');line640(c,'Urlaubstage (gewichteter Verbrauch)',vacNum608(s.ds.filter(d=>state.entries[d]?.status==='vac'&&d<=nowDay()).reduce((n,d)=>n+vacationCost608(d),0)));line640(c,'Geplante Urlaubstage',vacNum608(s.ds.filter(d=>state.entries[d]?.status==='vac'&&d>nowDay()).reduce((n,d)=>n+vacationCost608(d),0)));line640(c,'Krankheitstage (Soll > 0)',String(s.ds.filter(d=>state.entries[d]?.status==='sick'&&target(d)>0&&d<=nowDay()).length));if(yr){const a=vacation(year6414);line640(c,'Urlaub genommen inkl. Vorerfassung',vacNum608(a.used));line640(c,'Noch verplanbarer Urlaub',a.rest===null?'–':vacNum608(a.rest))}}
else if(k==='yearCompare'){const prev=yearRange6414(year6414-1),c=card640(v,'Gebuchte Tage im Jahresvergleich');hint640(c,'Vergleicht tatsächlich gebuchte Tage. Laufende und abgeschlossene Jahre können unterschiedlich lange Zeiträume umfassen.');for(const [l,a,b] of [['Soll',s.sums.t,prev.sums.t],['Ist inkl. Gutschriften',s.sums.a,prev.sums.a],['Tagessalden',s.sums.a-s.sums.t,prev.sums.a-prev.sums.t]]){const box=card640(v,l);line640(box,String(year6414),fmt(a));line640(box,String(year6414-1),fmt(b));line640(box,'Differenz',signed(a-b))}}
else if(k==='yearExport'){const c=card640(v,'Jahresbericht');button640(c,'Jahresstatistik als CSV',()=>yearExport6414(false));const pdf=button640(c,'Als PDF exportieren',()=>yearExport6414(true));addPdfReportActions650(c,pdf)}
else if(k==='statsLedger'){const c=card640(v,'Zeitkontobuchungen');line640(c,'Zeitkontobewegung',signed(ledgerSum(s.rows)));line640(c,'Überstunden aufgebaut',signed(ledgerSum(s.rows.filter(x=>x.kind==='workPlus'))));line640(c,'Auszahlungen / Abbau',signed(ledgerSum(s.rows.filter(x=>['pay','comp','fullComp'].includes(x.kind)))));const list=card640(v,'Einzelbuchungen');for(const r of s.rows)line640(list,r.date+' · '+(ledgerKinds[r.kind]||({workPlus:'Überstunden',workMinus:'Minusstunden',fullComp:'Freizeitausgleich'}[r.kind])||r.kind),signed(r.amount));if(!s.rows.length)hint640(list,'Keine Buchungen im Zeitraum.');button640(c,'Zeitkonto öffnen',()=>navigate5('timeAccount','balance'))}}

// Date-grouped, expandable history; monthly totals and CSV remain unchanged.
function renderHistory658(rows,opening){
 const list=$('ledgerRows'),open=new Set([...list.querySelectorAll('details[open]')].map(x=>x.dataset.key));list.replaceChildren();
 const items=[...rows].reverse();items.push({date:state.settings.account,amount:opening,kind:'opening658',note:state.settings.transferNote||'Anfangssaldo',automatic:true});
 let group=null,day='';const counts=new Map();
 for(const x of items){if(x.date!==day){day=x.date;group=el640('section','ledgerDay658');group.append(el640('h4','',dt(day).toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit',year:'numeric'})));list.append(group)}
  const base=x.id||x.date+'-'+x.kind,n=counts.get(base)||0;counts.set(base,n+1);const key=base+'-'+n;
  const item=el640('details','ledgerItem658'),head=el640('summary'),label=el640('span','',x.kind==='opening658'?'Überstundenübernahme':ledgerName(x)),amount=el640('strong','',signed(x.amount));item.dataset.key=key;item.open=open.has(key);tone610(amount,x.amount);head.append(label,amount,el640('span','ledgerChevron658','›'));item.append(head);
  const body=el640('div','ledgerDetail658');body.append(el640('p','',x.automatic?(x.kind==='opening658'?'Anfangssaldo':'Automatische Buchung'):'Manuelle Buchung'));if(x.note)body.append(el640('p','',x.note));
  if(x.kind==='opening658')button640(body,'Übernahme bearbeiten',()=>navigate5('timeAccount','transfer'));
  else if(x.automatic)button640(body,'Arbeitstag öffnen',()=>openEntry625(x.date,'edit'));
  else{const b=button640(body,'Buchung löschen',async()=>{if(!await confirm603('Buchung löschen?','Diese Buchung wird aus dem Zeitkonto entfernt.','Löschen','delete'))return;const old=state.ledger;state.ledger=manual().filter(y=>y.id!==x.id);if(!save()){state.ledger=old;return}render()});b.classList.add('danger')}
  item.append(body);group.append(item);
 }
}
