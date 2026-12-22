
const workerURL=URL.createObjectURL(new Blob([$('pdfWorker').textContent],{type:'text/javascript'}));
pdfjsLib.GlobalWorkerOptions.workerSrc=workerURL;
let generation=0,timer,latest=null,shown=null,zoom=1,fit=false,activeInline=null,renderJob=Promise.resolve(),building=false;
function resize(){
 const frame=$('viewport');if(!frame.clientWidth)return;
 const space=frame.clientWidth-2*parseFloat(getComputedStyle(frame).paddingLeft);
 const base=Math.min(space,document.querySelector('.tools').clientWidth);
 const width=fit?Math.min(space,(frame.clientHeight-21)*595.276/841.89):base*zoom;
 $('paper').style.width=Math.max(100,width)+'px';$('paper').style.maxWidth='none';
 $('level').textContent=Math.round(width/base*100)+' %';$('fit').setAttribute('aria-pressed',String(fit));
 if(fit)frame.scrollTop=0;
}
function scaleTo(a){
 const current=Number.parseInt($('level').textContent)/100;
 fit=a==='fit'?!fit:false;
 zoom=a==='plus'||a==='minus'?Math.max(.4,Math.min(2.2,Math.round((current+(a==='plus'?.1:-.1))*10)/10)):1;
 resize();
}
function warning(info){
 const messages=[];
 if(!okStorage)messages.push('Kein lokaler Speicher. Sichere deinen Plan über das Menü neben „PDF“.');
 if(info?.missing.length)messages.push('Diese Zeichen fehlen in der Druckschrift und werden durch „?“ ersetzt: '+info.missing.join(' '));
 if(info?.small.length)messages.push('Sehr kleine Schrift. Bitte kürze bei Bedarf den Text in '+info.small.join(', ')+'.');
 showWarning(messages.join(' '));
}
function showWarning(note){$('notice').hidden=!note;$('notice').textContent=note}
function renderSpots(hits){
 const el=$('spots');el.replaceChildren();
 for(const h of hits){
  const b=document.createElement('button');b.dataset.kind=h.action;b.dataset.key=h.key;b.title=h.label;b.setAttribute('aria-label',h.label);
  if(h.action==='check')b.setAttribute('aria-pressed',String(val(h.key)));
  b.style.cssText=`left:${h.x/595.276*100}%;top:${h.y/841.89*100}%;width:${h.w/595.276*100}%;height:${h.h/841.89*100}%`;
  el.append(b);
 }
 markFocus();
}
function markFocus(){
 const key=document.activeElement?.dataset.field;
 for(const node of $('spots').querySelectorAll('button'))node.classList.toggle('selected',node.dataset.key===key);
}
function runSpot(b){
 const {key,kind}=b.dataset;
 try{if(val(key)===undefined&&kind!=='dates')return}catch{return}
 if(kind==='pick')return pick(key);
 if(kind==='gallery')return gallery();
 if(kind==='dates')return datesBox();
 if(kind==='mouse'){remember();plan.mouse=!plan.mouse;refreshed();return}
 if(kind==='columns'||kind==='footer')return goTab('feedback',key);
 if(kind==='check'){
  remember();set(key,!val(key));b.setAttribute('aria-pressed',String(val(key)));refreshed(false);return
 }
 const isTask=key.startsWith('sections.'),note=key.startsWith('notes.');
 const group=isTask?'tasks':note?'feedback':'design';
 if(mobile())return goTab(group,key);
 if(tab!==group||!findField(key))goTab(group);
 if(key==='name'&&!plan.name)showName();
 const field=findField(key);
 if(!field)return;
 const was=val(key);
 field.scrollIntoView({block:'nearest'});
 const el=document.createElement(field.tagName==='TEXTAREA'?'textarea':'input');
 el.value=was;el.className='inline';el.dataset.edit=key;el.maxLength=field.maxLength;
 el.setAttribute('aria-label',b.title+' direkt bearbeiten');
 el.style.cssText=b.style.cssText;
 const scale=$('paper').offsetWidth/595.276;
 const multiline=el.tagName==='TEXTAREA';
 const fs=Math.min(25,Math.max(14,(key==='heading'?24:13.6)*scale));
 el.style.fontSize=fs+'px';
 if(multiline&&b.offsetHeight<50)el.style.height='52px';
 activeInline=el;
 el.onblur=()=>{
   if(el!==activeInline)return;
   const content=el.value;
   activeInline=null;el.remove();
   if(was!==content){remember();set(key,content);refreshed()}
   else{field.value=was;grow(field);if(!latest||latest.token!==generation)refresh(0)}
 };
 el.oninput=()=>{field.value=el.value;grow(field)};
 el.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();el.value=was;el.blur()}
  if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();el.blur()}
  if(e.key==='Tab'&&isTask&&key.endsWith('.text')){
    const nodes=[...$('spots').querySelectorAll('button[data-key^="sections."][data-key$=".text"]')];
    const target=nodes[nodes.indexOf(b)+(e.shiftKey?-1:1)];
    if(target){e.preventDefault();el.blur();runSpot(target)}
  }
 };
 $('spots').append(el);el.focus({preventScroll:true});el.select();
}
async function pdfFor(p){
 const doc=await PDFLib.PDFDocument.create();
 doc.setTitle((p.heading||'Wochenplan')+' · '+date(p.start,p.end));doc.setCreator('Wochenplaner');
 const info=await drawPage(doc,p);
 return {bytes:await doc.save(),info};
}
async function draw(token,p){
 let pdf;
 try{
  if(token!==generation)return;
  const {bytes,info}=await pdfFor(p);
  if(token!==generation)return;
  latest={bytes,info,token};
  const task=pdfjsLib.getDocument({data:bytes.slice(),isEvalSupported:false,useSystemFonts:true});
  pdf=await task.promise;
  if(token!==generation)return;
  const page=await pdf.getPage(1),vp=page.getViewport({scale:3.1});
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label','A4-Vorschau · '+p.heading+' · '+date(p.start,p.end));
  await page.render({canvasContext:canvas.getContext('2d',{alpha:false}),viewport:vp,background:'#fff'}).promise;
  if(token!==generation)return;
  $('canvasArea').replaceChildren(canvas);
  if(!activeInline)renderSpots(info.hits);else latest.token=-1;
  warning(info);shown=token;
 }catch(e){
   if(token===generation){console.error(e);showWarning('Die Vorschau konnte nicht erstellt werden. '+e.message);$('spots').replaceChildren()}
 }finally{if(pdf)try{await pdf.destroy()}catch{}}
}
function refresh(delay=0){
 const token=++generation;clearTimeout(timer);
 if(delay)timer=setTimeout(()=>{renderJob=draw(token,clone(plan))},delay);
 else renderJob=draw(token,clone(plan));
}
function download(data,type,filename){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type}));
 a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function filename(name){return String(name).normalize('NFC').replace(/[^\p{L}\d _-]/gu,'').trim().replace(/\s+/g,'_').slice(0,70)||'Wochenplan'}
function fileBase(p){return filename([p.heading||'Wochenplan',p.group,p.start].filter(Boolean).join('_'))}
function saveJson(data,name,type){data={...data,motifPicks:{}};download(JSON.stringify({format:'wochenplaner-1',type,data},null,2),'application/json',filename(name)+'.wochenplan.json')}
function verified(info){return !info.missing.length||window.confirm('Diese Zeichen werden in der PDF durch „?“ ersetzt: '+info.missing.join(' ')+'. Trotzdem fortfahren?')}
async function exportPage(print=false){
 closeDlg();
 const token=generation,p=clone(plan);
 try{
  if(print){
    if(shown!==token){refresh();await renderJob}
    if(shown!==generation||!latest)throw Error('Bitte warte, bis die aktuelle Vorschau fertig ist.');
    if(verified(latest.info))window.print();
  }else{
    const out=latest?.token===token?latest:await pdfFor(p);
    if(verified(out.info))download(out.bytes,'application/pdf',fileBase(p)+'.pdf');
  }
 }catch(e){toast(e.message)}
}
async function generateSet(p,n,ids){
 if(building)return;
 building=true;
 try{
  toast('Klassensatz wird erstellt …');
  const unique=Math.min(ids.length,n),origin=Math.max(0,ids.indexOf(p.motif)),cache={};
  let doc=await PDFLib.PDFDocument.create();
  for(let i=0;i<unique;i++){
    const info=await drawPage(doc,{...p,motif:ids[(origin+i)%ids.length]},cache);
    if(!i&&!verified(info))return;
  }
  if(unique<n){
    const target=await PDFLib.PDFDocument.create();
    const pages=await target.copyPages(doc,Array.from({length:n},(_,i)=>i%unique));
    pages.forEach(page=>target.addPage(page));doc=target;
  }
  doc.setTitle('Klassensatz · '+date(p.start,p.end));doc.setCreator('Wochenplaner');
  download(await doc.save(),'application/pdf',fileBase(p)+'_Klassensatz_'+n+'.pdf');
  toast('Klassensatz mit '+n+(n===1?' Deckblatt':' Deckblättern')+' erstellt.');
 }catch(e){toast('PDF-Fehler. '+e.message)}
 finally{building=false}
}

