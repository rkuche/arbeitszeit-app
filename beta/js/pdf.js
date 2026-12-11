'use strict';
// Beta 6: local, dependency-free PDF 1.4 reports. Report data comes from the existing
// report builders; this module never reads or writes the app's stored records.
let pdfReportMode650='download';
function withPdfReportMode650(mode,callback){
 const before=pdfReportMode650;pdfReportMode650=mode;
 try{return callback()}finally{pdfReportMode650=before}
}
function addPdfReportActions650(parent,button){
 // Keep the existing handler (including range validation) for every output mode.
 if(typeof navigator.share==='function'&&typeof navigator.canShare==='function'){
  button640(parent,'PDF teilen',()=>withPdfReportMode650('share',()=>button.onclick()));
 }
 button640(parent,'Bericht drucken',()=>withPdfReportMode650('print',()=>button.onclick()));
}
// Beta 7: compact tax report from the same existing report calculations.
// This is an export view only; no stored data or calculation rules are changed.
function taxSummaryPdf657(year){
 const t=taxReport640(year),s=serviceReport643(year),body=el640('div');
 const section=title=>body.append(el640('h3','',title));
 const row=(label,value)=>line640(body,label,String(value));
 const knownYear=+year>=2021&&+year<=2026;
 section('Arbeitswege');
 row('Arbeitstage mit Arbeitsweg (ohne Betriebswagen)',t.count);
 row('Gefahrene Kilometer',num640(t.km)+' km');
 if(t.home)row('Homeoffice-Tage (Dokumentation)',t.home);
 row('Entfernungspauschale (Schätzung)',!knownYear?'Nicht berechnet':t.unknown?'Teilbetrag '+money640(t.allowance):money640(t.allowance));
 section('Dienstfahrten · eigener Pkw');
 row('Gefahrene Kilometer',num640(s.privateKm)+' km');
 if(s.refund){row('Pauschaler Ansatz (Schätzung)',money640(s.gross));row('Erstattungen',money640(s.refund))}
 row('Ansatz nach Erstattung',money640(s.net));
 section('Weitere Ausgaben nach Erstattung');
 const totals=new Map();for(const e of t.expenses)totals.set(e.category,(totals.get(e.category)||0)+e.cents-e.reimb);
 for(const [category,amount] of totals)row(category,money640(amount));
 row('Weitere Ausgaben gesamt',money640(t.net));
 if(t.companyJourneys.length||s.company.length){
  section('Betriebswagen · nur Dokumentation');
  if(t.companyJourneys.length)row('Arbeitswege',t.companyJourneys.length+(t.companyJourneys.length===1?' Tag · ':' Tage · ')+num640(t.companyJourneys.reduce((n,r)=>n+r.km*r.legs,0))+' km');
  if(s.company.length)row('Dienstfahrten',num640(s.companyKm)+' km');
 }
 section('Zusammenfassung');
 if(knownYear&&!t.unknown)row('Rechnerische Gesamtsumme (vor Prüfung)',money640(t.allowance+s.net+t.net));
 else row('Rechnerische Gesamtsumme','Nicht vollständig berechenbar');
 const missing=[];if(t.unset)missing.push(t.unset+' Arbeitstage ohne Fahrtangabe');if(t.nonfirst)missing.push(t.nonfirst+' andere Tätigkeitsstätten');if(t.unknown)missing.push(t.unknown+' Fahrten mit ungeklärtem Ansatz');
 if(missing.length)hint640(body,'Separat prüfen: '+missing.join(' · ')+'.');
 hint640(body,'Nur dokumentierte Beträge. Pauschale: 2021–2026; Nicht-Pkw-Anteil maximal 4.500 € pro Jahr. Doppelansätze, Zuschüsse und Sonderfälle vor steuerlicher Verwendung prüfen. Kein Steuerbescheid. Einzelbuchungen in der Detailübersicht.');
 return body;
}
function makeReportPdf650(title,body,created){
 const landscape=!!body.querySelector('table'),W=landscape?841.89:595.28,H=landscape?595.28:841.89;
 const margin=42,width=W-2*margin,bottom=H-47;
 const pages=[];let ops,y;
 const ctx=document.createElement('canvas').getContext('2d');
 const cp='€\u0000‚ƒ„…†‡ˆ‰Š‹Œ\u0000Ž\u0000\u0000‘’“”•–—˜™š›œ\u0000žŸ';
 const normal=s=>String(s??'').normalize('NFC').replace(/\s+/gu,' ').trim();
 // Standard PDF WinAnsi font supports German text and euro. Preserve otherwise
 // unrepresentable symbols as explicit Unicode code point notation, not silent loss.
 const safe=s=>Array.from(normal(s).replace(/→/g,' → ').replace(/→/g,'->').replace(/←/g,'<-').replace(/−/g,'-').replace(/≥/g,'>=').replace(/≤/g,'<='),c=>{
  const n=c.codePointAt(0);return n>=32&&n<=126||n>=160&&n<=255||cp.includes(c)&&c!=='\0'?c:'[U+'+n.toString(16).toUpperCase()+']';
 }).join('');
 const literal=s=>'('+Array.from(s,c=>{const n=c.codePointAt(0),i=cp.indexOf(c),b=i>=0?128+i:n;return b>126?'\\'+b.toString(8).padStart(3,'0'):'\\()'.includes(c)?'\\'+c:c}).join('')+')';
 const measure=(s,size,bold)=>{ctx.font=`${bold?'bold ':''}${size}px Arial, sans-serif`;return ctx.measureText(s).width*1.04};
 function wrap(input,max,size,bold=false){
  const value=safe(input);if(!value)return [''];const lines=[];let line='';
  for(const word of value.split(' ')){
   if(line&&measure(line+' '+word,size,bold)>max){lines.push(line);line=''}
   if(measure(word,size,bold)<=max){line+=(line?' ':'')+word;continue}
   for(const c of word){if(line&&measure(line+c,size,bold)>max){lines.push(line);line=''}line+=c}
  }
  if(line)lines.push(line);return lines.length?lines:[''];
 }
 const num=n=>Number(n.toFixed(2));
 function text(s,x,top,size=10,bold=false,color='0.13 0.17 0.23'){
  if(!s)return;ops.push(`BT /${bold?'F2':'F1'} ${size} Tf ${color} rg 1 0 0 1 ${num(x)} ${num(H-top-size)} Tm ${literal(s)} Tj ET`);
 }
 function rule(x1,x2,top){ops.push(`0.83 0.86 0.9 RG 0.5 w ${num(x1)} ${num(H-top)} m ${num(x2)} ${num(H-top)} l S`)}
 function rect(x,top,w,h,color){ops.push(`${color} rg ${num(x)} ${num(H-top-h)} ${num(w)} ${num(h)} re f`)}
 function page(){ops=[];pages.push(ops);y=37;text('ARBEITSZEIT BETA  |  BERICHT',margin,y,9,true,'0.20 0.33 0.49');y+=17;rule(margin,W-margin,y);y+=14;}
 function room(h){if(y+h>bottom)page()}
 function para(value,{size=10,bold=false,color='0.13 0.17 0.23',gap=5}={}){
  const lines=wrap(value,width,size,bold),leading=size+4;for(const l of lines){room(leading);text(l,margin,y,size,bold,color);y+=leading}y+=gap;
 }
 function heading(value){const lines=wrap(value,width,13,true);room(Math.min(lines.length,4)*17+32);y+=7;para(value,{size:13,bold:true,color:'0.12 0.29 0.48',gap:6})}
 function pair(label,value){
  if(!normal(label)&&!normal(value))return;
  const rightWidth=width*.32,leftWidth=width-rightWidth-14;
  const a=wrap(label,leftWidth,10),b=wrap(value,rightWidth,10,true),n=Math.max(a.length,b.length),leading=14;
  if(n*leading+8<bottom-85)room(n*leading+8);
  for(let i=0;i<n;i++){room(leading+3);text(a[i],margin,y,10);const v=b[i];if(v)text(v,W-margin-measure(v,10,true),y,10,true);y+=leading}
  y+=3;rule(margin,W-margin,y);y+=5;
 }
 function table(node){
  const rows=Array.from(node.rows),headers=rows.find(r=>Array.from(r.cells).every(c=>c.tagName==='TH'));
  if(!rows.length)return;
  const count=rows[0].cells.length,weights=count===9?[.09,.12,.12,.19,.07,.095,.105,.10,.11]:Array(count).fill(1/count),total=weights.reduce((a,b)=>a+b,0),ws=weights.map(v=>v/total*width);
  const sz=count>=8?8:9,leading=sz+3,pad=4;
  const cells=r=>Array.from({length:count},(_,i)=>{let value=r.cells[i]?.textContent;if(r===headers&&value==='Kostenstellennummer')value='Kostenstellen-Nr.';return wrap(value,ws[i]-2*pad,sz,r===headers||r.classList.contains('ccPrintSum6413'))});
  const hdr=headers?cells(headers):null;
  function drawHeader(){if(!hdr)return;const n=Math.max(...hdr.map(a=>a.length));const h=n*leading+2*pad;room(h+leading+2*pad);rect(margin,y,width,h,'0.89 0.92 0.96');let x=margin;hdr.forEach((lines,i)=>{lines.forEach((l,j)=>text(l,x+pad,y+pad+j*leading,sz,true));x+=ws[i]});y+=h;rule(margin,W-margin,y)}
  drawHeader();
  for(const r of rows){if(r===headers)continue;const data=cells(r),n=Math.max(...data.map(a=>a.length)),bold=r.classList.contains('ccPrintSum6413');let offset=0;
   if(y+n*leading+2*pad>bottom&&n*leading+2*pad<bottom-125){page();drawHeader()}
   while(offset<n){let fit=Math.floor((bottom-y-2*pad)/leading);if(fit<1){page();drawHeader();fit=Math.floor((bottom-y-2*pad)/leading)}const take=Math.min(fit,n-offset),h=take*leading+2*pad;if(bold)rect(margin,y,width,h,'0.94 0.95 0.97');let x=margin;data.forEach((lines,i)=>{for(let j=0;j<take;j++)text(lines[offset+j],x+pad,y+pad+j*leading,sz,bold);x+=ws[i]});y+=h;rule(margin,W-margin,y);offset+=take;if(offset<n){page();drawHeader()}}
  }y+=8;
 }
 function joined(el){return Array.from(el.childNodes).map(n=>n.textContent).filter(v=>normal(v)).join(' · ')}
 function walk(el){
  if(el.nodeType===3){if(normal(el.textContent))para(el.textContent);return}
  if(el.nodeType!==1||el.hidden||el.matches('.reportLinks6414,.monthChevron642,.reportTrack6414,.barTrack640,script,style,input,select,textarea'))return;
  const tag=el.tagName.toLowerCase();
  if(tag==='svg'){
   // Charts use accessible data labels; the remaining numerical series are in the report rows.
   const labels=Array.from(el.querySelectorAll('g[aria-label]')).map(g=>g.getAttribute('aria-label'));
   if(labels.length){para(el.getAttribute('aria-label')||'Diagrammwerte',{bold:true});para(labels.join('  |  '),{size:9})}return;
  }
  if(tag==='table'){table(el);return}
  if(/^h[1-6]$/.test(tag)){heading(el.textContent);return}
  if(tag==='summary'){heading(Array.from(el.children).filter(x=>!x.matches('.monthChevron642')).map(x=>x.textContent).join(' · ')||el.textContent);return}
  if(el.matches('.row640,.reportSpread6414,.reportLegendRow6414')){const children=Array.from(el.children).filter(x=>x.tagName!=='I'&&normal(x.textContent));if(children.length>=2){pair(children.slice(0,-1).map(x=>normal(x.textContent)).join(' · '),children.at(-1).textContent);return}}
  if(el.matches('.trip642')){const desc=el.querySelector('.tripDesc642'),amount=el.querySelector('.tripAmount642');if(desc&&amount){pair(joined(desc),amount.textContent);return}}
  if(el.matches('.bar640')){pair(el.firstElementChild.textContent,el.lastElementChild.textContent);return}
  if(el.matches('.reportPair6414')){for(const child of el.children)pair(child.firstElementChild?.textContent,child.lastElementChild?.textContent);return}
  if(el.matches('.reportBig6414')){para(el.textContent,{size:20,bold:true});return}
  if(tag==='button'||tag==='a')return;
  if(['p','small','strong','span','li'].includes(tag)&&!el.querySelector('svg,button,table')){const value=el.textContent.replace('Monat antippen, um die einzelnen Fahrten anzuzeigen. ','').replace(' · Balken antippen','').replace('Balken antippen · ','');para(value,{size:el.matches('.hint640,small')?9:10,bold:tag==='strong'});return}
  for(const child of el.childNodes)walk(child);
 }
 page();para(title,{size:20,bold:true,gap:5});para('Erstellt am '+created,{size:9,color:'0.35 0.40 0.46',gap:12});walk(body);
 const count=pages.length;pages.forEach((p,i)=>{ops=p;rule(margin,W-margin,H-35);text('Arbeitszeit Beta · '+created,margin,H-27,8,false,'0.35 0.40 0.46');const f=`Seite ${i+1} von ${count}`;text(f,W-margin-measure(f,8,false),H-27,8,false,'0.35 0.40 0.46')});
 // All stream syntax is ASCII (including the octal-escaped WinAnsi strings), so
 // string offsets exactly match byte offsets in the resulting PDF cross-reference.
 const objects=['','<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
 const kids=[];for(const p of pages){const id=objects.length,stream=p.join('\n')+'\n';kids.push(id+' 0 R');objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${id+1} 0 R >>`,`<< /Length ${stream.length} >>\nstream\n${stream}endstream`)}
 objects[2]=`<< /Type /Pages /Count ${kids.length} /Kids [${kids.join(' ')}] >>`;
 const chunks=['%PDF-1.4\n'],offsets=[0];let length=chunks[0].length;
 for(let i=1;i<objects.length;i++){offsets.push(length);const chunk=`${i} 0 obj\n${objects[i]}\nendobj\n`;chunks.push(chunk);length+=chunk.length}
 const start=length;chunks.push(`xref\n0 ${objects.length}\n0000000000 65535 f \n${offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`);
 return new Blob(chunks,{type:'application/pdf'});
}
function outputReportPdf650(title,body){
 try{
  const blob=makeReportPdf650(title,body,nowDay()),name='Arbeitszeit-Beta-'+title.normalize('NFC').replace(/[^\p{L}\p{N}._-]+/gu,'-').replace(/-+$/,'').slice(0,140)+'.pdf';
  if(pdfReportMode650==='share'){
   const file=new File([blob],name,{type:'application/pdf'});
   if(!navigator.canShare?.({files:[file]})){msg640('PDF-Teilen wird auf diesem Gerät nicht unterstützt. Bitte „Als PDF exportieren“ verwenden.');return}
   navigator.share({files:[file],title}).catch(e=>{if(e.name!=='AbortError')msg640('PDF konnte nicht geteilt werden. Bitte „Als PDF exportieren“ verwenden.')});return;
  }
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),120000);
 }catch(e){console.error('PDF-Export:',e);msg640('PDF konnte nicht erstellt werden. Bitte erneut versuchen oder den CSV-Export verwenden.')}
}
