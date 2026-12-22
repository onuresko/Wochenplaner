
const modal=$('modal');
let accept=null,pickerKey='',editing=null;
function closeDlg(){if(modal.open)modal.close();accept=null}
function msg(t){$('msg').textContent=t}
function dlg(id,title,content,ok,fn,back='Abbrechen'){
 modal.dataset.dlg=id;$('modalHeading').textContent=title;
 $('body').innerHTML=content+'<div id="msg" role="alert"></div>';$('body').scrollTop=0;
 $('actions').innerHTML=ok?btn('close',back)+btn('ok',ok,'','btn main'):'';
 accept=fn;
 if(!modal.open)modal.showModal();
}
function pick(key){
 const obj=keysFor(key);
 pickerKey=key;
 dlg('symbols',obj===badges?'Fachsymbol':obj===methods?'Sozialform':'Material',
 `<div class="choices bigpick">${Object.entries(obj).map(([v,t])=>`<button class="pick" data-act="symbol" data-id="${v}" aria-pressed="${v===val(key)}">${obj===badges&&v==='book'?ico('book'):img(v)}${esc(t)}</button>`).join('')}</div>`);
}
function animalGallery(){
 dlg('animals','Klassentier auswählen',
  `<div class="animals" id="gallery">${animalKeys.map(animalTile).join('')}</div>`);
 $('actions').innerHTML=`<button class="chip" data-act="animal" data-id="none" aria-pressed="${plan.animal==='none'}">${animalImage('none')}Papierflieger ohne Tier</button>`;
}
function gallery(weekly=false){
 const r=recommendation(plan.start,plan.useBW);
 dlg('gallery',weekly?'Motive für KW '+r.week+' · '+r.reason:'Alle 53 Motive',`<div class="gtools"><label>Thema<select id="theme">${opts({all:'Alle Themen',weekly:'Zur Woche · '+r.reason,...Object.fromEntries(motifGroups.map(g=>[g.id,g.title]))},weekly?'weekly':'all')}</select></label><label>Motiv suchen<input id="query" type="search" placeholder="z. B. Weltraum"></label></div><div id="gallery"></div>`);
 $('theme').onchange=filter;$('query').oninput=()=>{if($('theme').value==='weekly'&&$('query').value)$('theme').value='all';filter()};filter();
 if(weekly&&plan.autoMotif&&plan.motif!==r.pick)$('actions').innerHTML=btn('resetpic','Vorschlag „'+motifLabels[r.pick]+'“ übernehmen','undo','btn soft');
 function filter(){
  const q=$('query').value.toLowerCase().trim().replace('weltraum','weltall');
  const keys=$('theme').value==='weekly'?r.suggestions.filter(k=>(motifLabels[k]+' '+r.reason).toLowerCase().includes(q)):motifGroups.filter(g=>$('theme').value==='all'||g.id===$('theme').value).flatMap(g=>g.keys.filter(k=>(motifLabels[k]+' '+g.title).toLowerCase().includes(q)));
  $('gallery').innerHTML=keys.map(motifTile).join('')||'<p>Kein Motiv gefunden. Ändere das Thema oder die Suche.</p>';
  $('gallery').scrollTop=0;
 }
}
function datesBox(next=false){
 const a=next?shift(plan.start,7):plan.start,b=next?shift(plan.end,7):plan.end;
 dlg('dates',next?'Neue Woche':'Zeitraum ändern',
 `<div class="stack"><div class="pair equal"><label>Von<input type="date" min="1900-01-01" max="2199-12-31" id="start" value="${a}"></label><label>Bis<input type="date" min="1900-01-01" max="2199-12-31" id="end" value="${b}"></label></div>
 <div class="hstack">${btn('now','Diese Woche','','chip')}${btn('upcoming','Nächste Woche','','chip')}</div>
 ${plan.design==='school'?`<div id="datePicture" aria-live="polite">${weekCard(resolvePicture({...plan,start:goodDate(a)?a:plan.start}),false)}</div>`:''}
 ${next?`<p>Fächer, Zeilen und Symbole bleiben erhalten. Namensfeld, Kästchen und Bemerkungen sind wieder leer.</p>${check('keep','Aufgabentexte übernehmen',true)}`:''}</div>`,
 next?'Woche beginnen':'Übernehmen',()=>{
  const start=$('start').value,end=$('end').value;
  if(!goodDate(start)||!goodDate(end)||start>end){msg('Bitte prüfe beide Daten. Das Ende darf nicht vor dem Anfang liegen.');return}
  const p=next?asTemplate(plan,$('keep').checked):clone(plan);
  p.start=start;p.end=end;resolvePicture(p);
  if(next)replacePlan(p,'Neue Woche angelegt.');
  else{remember();plan=p;closeDlg();refreshed()}
 });
 let manual=false;
 $('end').oninput=()=>manual=true;
 $('start').oninput=datePreview;
 $('start').onchange=()=>{if(goodDate($('start').value)&&(!manual||$('end').value<$('start').value))$('end').value=shift($('start').value,Math.round((Date.parse(b)-Date.parse(a))/864e5));datePreview()};
}
function bulk(){
 dlg('bulk','Symbole ändern',`<div class="stack"><label>Bereich<select id="scope">${opts({all:'Alle Aufgaben',...Object.fromEntries(plan.sections.map((s,i)=>['s'+i,s.title||'Bereich '+(i+1)]))},'all')}</select></label>
 <label>Material<select id="mat">${opts({keep:'Unverändert',...materials},'keep')}</select></label>
 <label>Sozialform<select id="how">${opts({keep:'Unverändert',...methods},'keep')}</select></label></div>`,'Übernehmen',()=>{
  remember();
  const scope=$('scope').value,rows=scope==='all'?allRows(plan):plan.sections[Number(scope.slice(1))].rows;
  for(const field of ['mat','how'])if($(field).value!=='keep'){
    plan.col[field].on=true;
    rows.forEach(r=>r[field]=$(field).value);
  }
  closeDlg();refreshed();
 });
}
function editMenu(si,ri){
 const section=plan.sections[si],isRow=ri!=null;
 const list=isRow?section.rows:plan.sections,idx=isRow?ri:si;
 const num=allRows(plan).indexOf(section.rows[ri])+1;
 const canMove=list.length>1,canDelete=canMove||isRow&&plan.sections.length>1;
 editing={si,ri};
 dlg('edit',isRow?'Aufgabe '+num:section.title||'Bereich '+(si+1),
 `<div class="menulist">
 ${idx?btn('uprow','Nach oben verschieben','','quiet'):''}
 ${idx<list.length-1?btn('downrow','Nach unten verschieben','','quiet'):''}
 ${isRow&&rowCount(plan)<18?btn('dup','Aufgabe duplizieren','copy','quiet'):''}
 ${isRow?btn('clearrow','Zeile leeren','empty','quiet'):''}
 ${canDelete?btn('remove',isRow?(list.length===1?'Zeile und Bereich löschen':'Aufgabe löschen'):'Bereich mit Aufgaben löschen','trash','quiet danger'):''}
 ${!isRow?btn('rename','Überschrift ändern','pencil','quiet'):''}
 </div>`);
}
function editList(a){
 const {si,ri}=editing,isRow=ri!=null,list=isRow?plan.sections[si].rows:plan.sections,idx=isRow?ri:si;
 if(a==='rename'){closeDlg();goTab('tasks','sections.'+si+'.title');return}
 function change(){
  remember();
  if(a==='remove'){
   if(isRow&&list.length===1)plan.sections.splice(si,1);
   else list.splice(idx,1);
  }else if(a==='dup')list.splice(idx+1,0,clone(list[idx]));
  else if(a==='clearrow')Object.assign(list[idx],{text:'',done:false,self:false});
  else {const to=idx+(a==='uprow'?-1:1);[list[to],list[idx]]=[list[idx],list[to]]}
  closeDlg();refreshed();
 }
 if(a==='remove'&&(!isRow||list.length===1))dlg('remove','Bereich löschen?',`<p>Der Bereich „${esc(plan.sections[si].title)}“ und alle dazugehörigen Aufgaben werden entfernt.</p>`,'Löschen',change);
 else change();
}
function saveTemplate(){
 const base=plan.group.trim()?`Klasse ${plan.group.trim()}`:'Mein Wochenplan';
 const suggestion=saves.some(s=>s.name===base)?base+' '+(saves.length+1):base;
 dlg('save','Als Vorlage speichern',`<div class="stack"><label>Name der Vorlage<input type="text" id="templateName" value="${esc(suggestion)}" maxlength="55" autocomplete="off"></label>
 ${check('withTasks','Aufgabentexte merken',true)}
 <p>Klasse, Fächer, Symbole und Einstellungen bleiben erhalten. ${plan.design==='modern'?'Das gewählte Kopfbild bleibt auch in der nächsten Woche gleich. ':plan.design==='school'?'Bei aktiver Automatik richtet sich das Bild nach der Woche. ':''}Namen, Bemerkungen und Häkchen werden weggelassen.</p>
 <p>${okStorage?'Die Vorlage bleibt in diesem Browser. Unter „Meine Vorlagen“ kannst du sie auch als Datei weitergeben.':'Für diesen Browser ist kein Speicher verfügbar. Speichere die Vorlage als Datei.'}</p>
 </div>`,okStorage?'Speichern':'Datei speichern',()=>{
  const name=$('templateName').value.trim(),tasks=$('withTasks').checked;
  if(!name)return msg('Bitte gib einen Namen ein.');
  const data={...asTemplate(plan,tasks),motifPicks:{}},idx=saves.findIndex(s=>s.name.toLowerCase()===name.toLowerCase());
  const store=()=>{
   if(idx>=0)saves.splice(idx,1);
   saves.unshift({name,data,tasks});persist();closeDlg();
   if(okStorage)toast('Vorlage gespeichert.');
   else{saveJson(data,name,'vorlage');toast('Vorlage als Datei gesichert.')}
  };
  if(idx>=0)dlg('replace','Vorlage ersetzen?',`<p>Die gespeicherte Vorlage „${esc(saves[idx].name)}“ wird aktualisiert.</p>`,'Ersetzen',store);
  else store();
 });
 $('templateName').select();
}
function templates(){
 dlg('templates','Meine Vorlagen',`<div class="stack">
 <p>Beim Öffnen einer Vorlage bleibt der aktuell gewählte Zeitraum erhalten.</p>
 ${saves.map(({name,data,tasks},i)=>`<div class="saved">
 <button class="open" data-act="load" data-id="${i}"><strong>${esc(name)}</strong><span class="muted">${data.design==='modern'?animalLabels[data.animal]+' · ':''}${rowCount(data)} ${rowCount(data)===1?'Zeile':'Zeilen'} · ${tasks?'Mit Aufgaben':'Nur Aufbau'}</span></button>
 ${tool('fileout','download','Vorlage als Datei speichern',`data-id="${i}"`)}${tool('forget','trash','Vorlage löschen',`data-id="${i}"`)}
 </div>`).join('')||`<p>Noch keine Vorlage gespeichert. Du kannst den aktuellen Aufbau hier für weitere Wochen sichern.</p>`}
 ${btn('save','Aktuellen Aufbau speichern','bookmark','btn soft')}
 ${btn('open','Vorlage oder Plan öffnen','folder')}
 <p>Hier lassen sich auch Deckblattvorlagen der Werkstatt 2.4 im JSON-Format öffnen.</p>
 </div>`);
}
function more(){
 dlg('more','Ausgabe und Dateien',`<div class="menulist">
 ${btn('pdf','Deckblatt als PDF','download','quiet')}
 ${btn('set','Klassensatz als PDF','copy','quiet')}
 ${btn('print','Drucken','print','quiet')}
 ${btn('fileplan','Bearbeitbaren Plan sichern','save','quiet')}
 ${btn('open','Plan oder Vorlage öffnen','folder','quiet')}
 ${btn('save','Als Vorlage speichern','bookmark','quiet')}
 ${btn('templates','Meine Vorlagen','folder','quiet')}
 ${btn('empty','Leeres Deckblatt erstellen','file','quiet')}
 ${btn('updates','Version '+version+' und Updates','cloud','quiet')}
 ${btn('shareapp','App ohne eigene Daten weitergeben','download','quiet')}
 </div>`);
}
function classSet(){
 const th=motifGroups.find(g=>g.keys.includes(plan.motif));
 const weekly=recommendation(plan.start,plan.useBW);
 dlg('set','Klassensatz als PDF',`<div class="stack"><label>Anzahl der Deckblätter<input id="count" type="number" step="1" min="1" max="150" value="25"></label>
 ${plan.design==='school'?`<label>Motive<select id="classpics">${opts({one:'Nur „'+motifLabels[plan.motif]+'“',weekly:'Zur Woche · '+weekly.reason+' im Wechsel',theme:'Thema „'+th.title+'“ im Wechsel',all:'Alle 53 Motive im Wechsel'},'one')}</select></label>`:''}
 <p>Name und Häkchen bleiben auf allen Blättern frei.</p>
 ${plan.notes.mine.text||plan.notes.parents.text?check('noteset','Eingetragene Bemerkungen für alle übernehmen'):''}</div>`,'PDF speichern',async()=>{
   const n=Number($('count').value);if(!Number.isInteger(n)||n<1||n>150)return msg('Bitte wähle eine ganze Zahl zwischen 1 und 150.');
   const p=asTemplate(plan);if($('noteset')?.checked)p.notes=clone(plan.notes);
   const v=$('classpics')?.value||'one';
   const ids=v==='one'?[plan.motif]:v==='all'?motifs:v==='weekly'?weekly.suggestions:th.keys;
   closeDlg();await generateSet(p,n,ids);
 });
}

