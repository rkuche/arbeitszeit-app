'use strict';
// Domain functions. Loaded before app.js to preserve the original declaration availability.

function applyTheme51(){const mode=state.settings.theme51||'auto';const dark=mode==='dark'||(mode==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);document.body.classList.toggle('dark',dark);state.settings.dark=dark;const b=$('theme');b.textContent=mode==='auto'?'◐ Auto':mode==='dark'?'☾ Dunkel':'☀ Hell';b.title='Erscheinungsbild wechseln: Automatisch, Hell, Dunkel';b.setAttribute('aria-label',b.title);document.querySelector('meta[name=theme-color]').content=dark?'#000000':'#f2f2f7'}

function compactTheme52(){let b=$('theme');if(b.classList.contains('theme604'))return;let text=b.textContent;if(text.length>3){b.title=text;b.textContent=document.body.classList.contains('dark')?'☾':'☀'}}

function clean54(raw){let out={...defaults54};for(let k of Object.keys(out)){let v=raw?.[k];if(options54[k]){if(options54[k].includes(v))out[k]=v}else if(limits54[k]){if(typeof v==='number'&&Number.isFinite(v))out[k]=Math.max(limits54[k][0],Math.min(limits54[k][1],v))}else if(typeof out[k]==='boolean'){if(typeof v==='boolean')out[k]=v}else if(typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))out[k]=v}if(!out.navLabels&&!out.navIcons)out.navIcons=true;return out}

function contrast54(hex){let a=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]>.179?'#000000':'#ffffff'}

function apply54(){let d=design54,b=document.body,dark=d.theme==='dark'||(d.theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);b.classList.toggle('dark',dark);let bg=dark?d.bgDark:d.bgLight,card=dark?d.cardDark:d.cardLight;let vars={bg,card,text:contrast54(card),muted:contrast54(card)==='#000000'?'#636366':'#c0c0c5',accent:d.accent,hero:d.accent,nav:card,'54-onaccent':contrast54(d.accent),'54-onbg':contrast54(bg),'54-radius':d.radius+'px','54-pad':({compact:12,normal:20,large:28})[d.density]+'px','54-gap':({compact:8,normal:14,large:22})[d.density]+'px','54-font':({small:14,normal:16,large:18})[d.font]+'px','54-navsize':d.navSize+'px','54-menuwidth':d.menuWidth+'px','605-mobile-menuwidth':d.menuWidth===360?'calc(100vw - 24px)':d.menuWidth+'px','54-menuradius':d.menuRadius+'px','54-background':d.gradient?`linear-gradient(145deg,${bg},${dark?d.gradientDark:d.gradientLight})`:bg};for(let k of ['work','vac','sick','holiday','comp','free','positive','negative'])vars['54-'+k]=d[k];for(let [k,v] of Object.entries(vars))b.style.setProperty('--'+k,v);for(let k of ['glass','menuGlass','animation','icons','navLabels','navIcons'])b.dataset['design'+k[0].toUpperCase()+k.slice(1)]=String(d[k]);b.dataset.designNav=d.nav;b.dataset.designSide=d.menuSide;b.style.colorScheme=dark?'dark':'light';$('theme').textContent='Theme: '+({auto:'Automatisch',light:'Hell',dark:'Dunkel'}[d.theme])+' · wechseln';$('theme').setAttribute('aria-label',$('theme').textContent);document.querySelector('meta[name=theme-color]').content=bg;for(let [k,els] of Object.entries(control54))for(let el of els){if(el===document.activeElement&&el.type==='text')continue;if(el.type==='checkbox')el.checked=d[k];else el.value=d[k]}if(status54)status54.textContent='Design aktiv · '+(dark?'Dunkel':'Hell');}

function persist54(){apply54();try{localStorage.setItem(designKey54,JSON.stringify({design:design54,profiles:profiles54}))}catch{if(status54)status54.textContent='Design konnte nicht dauerhaft gespeichert werden.'}}

function set54(k,v){design54=clean54({...design54,[k]:v});persist54()}

function group54(title){let x=make52('div','designGroup54');x.append(make52('h3','',title));designView54.append(x);return x}

function button54(parent,text,action){let b=make52('button','',text);b.type='button';b.onclick=action;parent.append(b);return b}

function field54(parent,k,title,type,choices){let l=make52('label','designField54',title),e=make52(type==='select'?'select':'input');if(type==='select'){for(let [value,label] of choices){let o=make52('option','',label);o.value=value;e.append(o)}}else{e.type=type;if(type==='range'){[e.min,e.max]=limits54[k];e.step=1}}(control54[k]??=[]).push(e);e.addEventListener('input',()=>set54(k,type==='checkbox'?e.checked:type==='range'?+e.value:e.value));l.append(e);parent.append(l);return l}

function color54(parent,k,title){let l=field54(parent,k,title,'color'),text=make52('input');text.type='text';text.maxLength=7;text.setAttribute('aria-label',title+' HEX');(control54[k]??=[]).push(text);text.onchange=()=>{if(/^#[0-9a-f]{6}$/i.test(text.value))set54(k,text.value);else text.value=design54[k]};l.append(text);}

function list54(){profileSelect54.replaceChildren();let o=make52('option','','Profil auswählen');o.value='';profileSelect54.append(o);profiles54.forEach((p,i)=>{let o=make52('option','',p.name);o.value=i;profileSelect54.append(o)})}
