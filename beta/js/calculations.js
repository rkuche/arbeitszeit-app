'use strict';
// Domain functions. Loaded before app.js to preserve the original declaration availability.

function easter(y){let a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),q=h+l-7*m+114;return iso(new Date(y,Math.floor(q/31)-1,q%31+1))}

function holiday(s){let y=+s.slice(0,4),r=state.settings.region,e=easter(y),fixed={'01-01':'Neujahr','05-01':'Tag der Arbeit','10-03':'Deutsche Einheit','12-25':'1. Weihnachtstag','12-26':'2. Weihnachtstag'};if(['BW','BY','ST'].includes(r))fixed['01-06']='Heilige Drei Könige';if(['BE','MV'].includes(r))fixed['03-08']='Frauentag';if(r==='TH')fixed['09-20']='Weltkindertag';if(['BB','HB','HH','MV','NI','SN','ST','SH','TH'].includes(r))fixed['10-31']='Reformationstag';if(['BW','BY','NW','RP','SL'].includes(r))fixed['11-01']='Allerheiligen';if(r==='SL')fixed['08-15']='Mariä Himmelfahrt';if(fixed[s.slice(5)])return fixed[s.slice(5)];let mov=[[-2,'Karfreitag'],[1,'Ostermontag'],[39,'Christi Himmelfahrt'],[50,'Pfingstmontag']];if(r==='BB')mov.push([0,'Ostersonntag'],[49,'Pfingstsonntag']);if(['BW','BY','HE','NW','RP','SL'].includes(r))mov.push([60,'Fronleichnam']);for(let [n,t] of mov)if(s===add(e,n))return t;if(r==='SN'){let d=new Date(y,10,22);do{d.setDate(d.getDate()-1)}while(d.getDay()!==3);if(s===iso(d))return 'Buß- und Bettag'}return ''}

function targetProfile621(s){return (state.settings.profiles||[]).filter(p=>p.from<=s).sort((a,b)=>b.from.localeCompare(a.from))[0]}

function targetDays621(s){return targetProfile621(s)?.days||state.settings.days||[0,...Array(5).fill(Math.round(state.settings.weekly*60/5)),0]}

function target(s){return holiday(s)?0:targetDays621(s)[dt(s).getDay()]}

function actual(s){let e=state.entries[s];if(!e)return 0;if(['vac','sick'].includes(e.status))return target(s);if(e.status!=='work')return 0;let d=mins(e.end)-mins(e.begin);if(d<0)d+=1440;return Math.max(0,d-e.break)}

function included(s){return s>=state.settings.account&&s<=nowDay()&&!!state.entries[s]}

function monthDays(m){let a=[];for(let s=m+'-01';s.slice(0,7)===m;s=add(s,1))a.push(s);return a}

function label(s){return state.entries[s]?statusNames[state.entries[s].status]:holiday(s)||(!target(s)?'Arbeitsfrei':s>=state.settings.account&&s<=nowDay()&&target(s)>0?'Fehlt':'—')}

function parseSaldo(s){let m=/^([+-]?)(\d+):([0-5]\d)$/.exec(s.trim());return m?(m[1]==='-'?-1:1)*(Number(m[2])*60+Number(m[3]))/60:NaN}

function sums(days){let a=0,t=0;for(let d of days)if(included(d)){a+=actual(d);t+=target(d)}return {a,t}}

function calc(){let d=$('calcDate').value,b=$('calcStart').value;if(!d||!b)return;let t=target(d),n=mins(b)+t + +$('calcB').value + +$('calcL').value+Math.max(0,+$('calcExtra').value||0);$('calcResult').textContent=hhmm(n%1440)+(n>=1440?' (+Folgetag)':'');$('calcTarget').textContent='Sollzeit: '+fmt(t)}
