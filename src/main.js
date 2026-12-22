
function useTemplate(data){
 const p={...asTemplate(data),start:plan.start,end:plan.end,motifPicks:clone(plan.motifPicks)};
 if(data.start===p.start&&data.autoMotif&&data.motif!==recommendation(p.start,p.useBW).pick)choosePicture(p,data.motif);
 replacePlan(resolvePicture(p),'Vorlage übernommen.');
}
async function action(a,b){
 const {id,key,index}=b.dataset;
 switch(a){
  case 'undo':step(past,future);break;
  case 'redo':step(future,past);break;
  case 'plus':case 'minus':case 'resetzoom':case 'fit':scaleTo(a);break;
  case 'edit':document.body.classList.remove('showpage');document.querySelectorAll('.rowline textarea').forEach(grow);break;
  case 'preview':document.body.classList.add('showpage');resize();if(tab==='feedback'&&$('panel').scrollTop>140)$('viewport').scrollTop=$('viewport').scrollHeight;break;
  case 'prevWeek':case 'nextWeek':{
   const i=a==='prevWeek'?-7:7;
   if(!goodDate(shift(plan.start,i))||!goodDate(shift(plan.end,i)))return toast('Bitte wähle ein Datum zwischen 1900 und 2199.');
   remember();plan.start=shift(plan.start,i);plan.end=shift(plan.end,i);resolvePicture(plan);refreshed();break;
  }
  case 'dates':datesBox();break;
  case 'next':datesBox(true);break;
  case 'now':case 'upcoming':$('start').value=shift(monday(),a==='now'?0:7);$('end').value=shift($('start').value,4);datePreview();break;
  case 'gallery':gallery();break;
  case 'animals':animalGallery();break;
  case 'animal':{
   if(plan.design!=='modern'||!Object.hasOwn(animalLabels,id))break;
   closeDlg();
   if(plan.animal!==id){
    remember();plan.animal=id;refreshed();
    if(!mobile()||document.body.classList.contains('showpage'))$('viewport').scrollTop=0;
   }
   break;
  }
  case 'weekly':gallery(true);break;
  case 'resetpic':remember();delete plan.motifPicks[weekId(plan.start)];resolvePicture(plan);closeDlg();refreshed();break;
  case 'layout':if(plan.design!==id){remember();plan.design=id;refreshed()}break;
  case 'motif':remember();choosePicture(plan,id);closeDlg();refreshed();break;
  case 'addname':showName();break;
  case 'add':{
   if(rowCount(plan)>=18)return;
   const section=plan.sections[id];remember();section.rows.push(row());refreshed();
   findField(`sections.${id}.rows.${section.rows.length-1}.text`)?.focus();break;
  }
  case 'addsection':{
   if(plan.sections.length>=5||rowCount(plan)>=18)return;
   remember();plan.sections.push({title:'',badge:'star',rows:[row()]});refreshed();
   findField(`sections.${plan.sections.length-1}.title`)?.focus();break;
  }
  case 'row':editMenu(Number(id),Number(index));break;
  case 'section':editMenu(Number(id));break;
  case 'uprow':case 'downrow':case 'rename':case 'remove':case 'clearrow':case 'dup':editList(a);break;
  case 'columns':goTab('feedback');break;
  case 'pick':pick(key);break;
  case 'bulk':bulk();break;
  case 'symbol':remember();set(pickerKey,id);closeDlg();refreshed();break;
  case 'clear':dlg('clear','Aufgabentexte leeren?','<p>Fächer, Zeilen und Symbole bleiben erhalten. Alle Aufgaben und Häkchen werden entfernt.</p>','Leeren',()=>{
   remember();for(const r of allRows(plan)){r.text='';r.done=r.self=false}closeDlg();refreshed();
   findField('sections.0.rows.0.text')?.focus();
  });break;
  case 'empty':dlg('empty','Leeres Deckblatt erstellen?','<p>Der aktuelle Entwurf wird durch die Grundvorlage mit leeren Aufgabenfeldern ersetzt. Gespeicherte Vorlagen bleiben erhalten.</p>','Neu beginnen',()=>replacePlan(asTemplate(initial(),false),'Leeres Deckblatt erstellt.'));break;
  case 'templates':templates();break;
  case 'save':saveTemplate();break;
  case 'fileout':saveJson(saves[id].data,saves[id].name,'vorlage');break;
  case 'fileplan':closeDlg();saveJson(plan,fileBase(plan),'plan');toast('Die Plandatei enthält alle sichtbaren und ausgeblendeten Einträge.');break;
  case 'load':useTemplate(saves[id].data);break;
  case 'forget':dlg('delete','Vorlage löschen?',`<p>Die gespeicherte Vorlage „${esc(saves[id].name)}“ wird gelöscht. Dein aktuelles Blatt bleibt erhalten.</p>`,'Löschen',()=>{saves.splice(Number(id),1);persist();templates()});break;
  case 'open':$('open').value='';$('open').click();break;
  case 'print':case 'pdf':await exportPage(a==='print');break;
  case 'more':more();break;
  case 'set':classSet();break;
  case 'ok':await accept?.();break;
  case 'close':closeDlg();break;
  case 'shareapp':downloadApp();break;
  case 'updates':updatesDialog();break;
  case 'checkUpdate':await checkUpdates();break;
  case 'hideUpdate':$('updateBar').hidden=true;break;
  case 'backup':backup();break;
 }
}
$('open').addEventListener('change',async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  if(file.size>12e6)throw Error('Diese Datei ist zu groß. Bitte öffne eine Wochenplanvorlage ohne Arbeitsblätter.');
  const raw=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
  if(raw?.format==='wochenplaner-sicherung-1')return restoreBackup(raw);
  const result=loadFile(raw);
  if(result.type==='plan')replacePlan(result.data,'Plan geöffnet.');else useTemplate(result.data)
 }catch(err){
  dlg('error','Datei nicht geöffnet',`<p>${esc(err instanceof SyntaxError?'Bitte wähle eine gültige JSON-Datei des Wochenplaners.':err.message)}</p>`);
 }
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||b.disabled)return;
 if(b.dataset.tab)goTab(b.dataset.tab);
 else if(b.dataset.kind)runSpot(b);
 else if(b.dataset.act)action(b.dataset.act,b).catch(error=>{console.error(error);if(modal.open)msg(error.message);else toast(error.message)});
});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDlg()}});
$('panel').addEventListener('input',e=>{
 const el=e.target,k=el.dataset.field;if(!k)return;
 remember(k);set(k,el.value);grow(el);refreshed(false,90);
});
$('panel').addEventListener('change',e=>{
 const k=e.target.dataset.toggle;if(!k)return;
 remember();set(k,e.target.checked);
 if(k==='autoMotif'||k==='useBW')resolvePicture(plan);
 const oldpos=e.target.getBoundingClientRect().top;refreshed();
 if(k==='useBW')document.querySelector('.yearSettings').open=true;
 if(k.startsWith('notes.')||k.startsWith('signs.'))$('viewport').scrollTop=$('viewport').scrollHeight;
 else if(k.startsWith('col.'))$('viewport').scrollTop=0;
 const box=document.querySelector(`[data-toggle="${k}"]`);
 if(box){box.focus({preventScroll:true});$('panel').scrollTop+=box.getBoundingClientRect().top-oldpos}
});
$('panel').addEventListener('focusin',e=>{
 markFocus();
 if(mobile()||!e.target.dataset.field)return;
 const item=$('spots').querySelector('.selected');if(!item)return;
 const frame=$('viewport'),r=frame.getBoundingClientRect(),b=item.getBoundingClientRect();
 if(b.top<r.top||b.bottom>r.bottom)frame.scrollTop+=b.top-r.top-(r.height-b.height)*.48;
});
$('panel').addEventListener('focusout',()=>setTimeout(markFocus,0));
document.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(modal.open){
  if(e.key==='Enter'&&e.target.matches('input:not([type=checkbox])')&&accept){e.preventDefault();accept()}
  return;
 }
 if(!(e.ctrlKey||e.metaKey)||e.altKey)return;
 const k=e.key.toLowerCase();
 if(k==='p'||k==='s'){
  e.preventDefault();document.activeElement?.blur();
  if(k==='s')saveJson(plan,fileBase(plan),'plan');else exportPage(true)
 }
 if(!e.target.matches('input,textarea,select')&&['z','y'].includes(k)){
   e.preventDefault();if(e.shiftKey||k==='y')step(future,past);else step(past,future)
 }
});
window.addEventListener('resize',()=>{resize();document.querySelectorAll('.rowline textarea').forEach(grow)});
if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe($('viewport'));
panel();persist();resize();refresh();


startUpdates();
