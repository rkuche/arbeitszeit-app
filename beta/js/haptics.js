'use strict';
// Domain functions. Loaded before app.js to preserve the original declaration availability.

function syncHaptic6429(){hapticSwitch6429.checked=haptic6428.enabled;hapticTest6429.disabled=!haptic6428.enabled||!haptic6428.supported();hapticHint6429.textContent=!haptic6428.supported()?'Dieser Browser unterstützt keine Vibration API (z. B. Safari auf dem iPhone). Visuelle Rückmeldungen bleiben erhalten.':!haptic6428.enabled?'Haptisches Feedback ist ausgeschaltet.':'Mit „Vibration testen“ kannst du die Rückmeldung ausprobieren.'}

function createHapticsBeta3(){
return (()=>{
 const patterns={tap:8,success:[16,35,16],error:[35,40,35]};
 const priorities={tap:1,success:2,error:3};
 const key='az-beta:arbeitszeit-haptic-enabled';
 let enabled=true;
 try{enabled=localStorage.getItem(key)!=='false'}catch{/* Default for unavailable storage. */}
 let activeUntil=-1,pending=null,timer=null;
 function supported(){return typeof navigator.vibrate==='function'}
 function available(){return enabled&&supported()&&!document.hidden}
 function cancel(){activeUntil=-1;pending=null;if(timer!==null){clearTimeout(timer);timer=null}}
 function setEnabled(value){enabled=!!value;cancel();if(!enabled&&supported()){try{navigator.vibrate(0)}catch{}}try{localStorage.setItem(key,String(enabled));return true}catch{return false}}
 function test(){if(!available())return false;cancel();try{return navigator.vibrate(patterns.success)===true}catch{return false}}
 function flush(){timer=null;const kind=pending;pending=null;if(!kind||!available()||performance.now()>activeUntil)return;try{navigator.vibrate(patterns[kind])}catch{/* Optional feedback must never interrupt the app. */}}
 function signal(kind){if(!available()||performance.now()>activeUntil)return;if(!pending||priorities[kind]>=priorities[pending])pending=kind;if(timer===null)timer=setTimeout(flush,0)}
 function activate(){activeUntil=performance.now()+1500}
 function control(event,selector){if(!event.isTrusted||!(event.target instanceof Element))return null;const el=event.target.closest(selector);return el&&!el.closest('[disabled],[aria-disabled="true"],[hidden],[inert],[data-haptic-ignore]')?el:null}
 document.addEventListener('click',event=>{
  const el=control(event,'button, a[href], summary, [role="button"], [role="tab"], [role="switch"], [role="radio"], input[type="button"], input[type="submit"]');
  if(!el||event.button!==0||el.matches('input[type="checkbox"],input[type="radio"]'))return;
  activate();
  // Save buttons report the actual write result instead of a premature success.
  if(el.matches('button[type="submit"],input[type="submit"],button.save,#saveSettings')||el.tagName==='BUTTON'&&el.type==='submit'&&el.form)return;
  signal('tap');
 },true);
 document.addEventListener('change',event=>{
  const el=control(event,'select,input[type="checkbox"],input[type="radio"],input[type="date"],input[type="time"],input[type="month"],input[type="datetime-local"]');
  if(!el)return;activate();signal('tap');
 },true);
 document.addEventListener('submit',event=>{if(event.isTrusted)activate()},true);
 document.addEventListener('invalid',event=>{if(event.isTrusted&&performance.now()<=activeUntil)signal('error')},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
 return {signal,supported,setEnabled,test,get enabled(){return enabled}};
})();
}
