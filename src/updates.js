
// Die App läuft ohne Netzwerk. Abfragen sind manuell oder ausdrücklich aktiviert.
const version='1.1.1';
const project='onuresko/Wochenplaner';
const homepage='https://github.com/'+project;
const releaseURL=homepage+'/releases/latest';
const endpoint='https://api.github.com/repos/'+project+'/releases/latest';
const updateKey=storageKey+'.updates';
let daily=false,lastChecked=0,available=null,runningCheck=false,checkMessage='';
function semver(tag){
 const m=/^v?(\d{1,7})\.(\d{1,7})\.(\d{1,7})$/.exec(String(tag||''));
 return m?m.slice(1).map(Number):null;
}
function isNewer(candidate){
 const a=semver(candidate),b=semver(version);
 if(!a)return false;
 for(let i=0;i<3;i++){if(a[i]!==b[i])return a[i]>b[i]}
 return false;
}
function releaseInfo(raw){
 const parts=semver(raw?.tag_name);
 if(!parts||raw.draft||raw.prerelease)throw Error('Keine reguläre Version gefunden.');
 const number=parts.join('.');
 const html=Array.isArray(raw.assets)&&raw.assets.some(a=>a.name==='Wochenplaner.html'&&a.state==='uploaded');
 return {number,html,note:typeof raw.body==='string'?raw.body.trim().slice(0,600):''};
}
function writePrefs(){
 try{
  localStorage.setItem(updateKey,JSON.stringify({daily,lastChecked,latest:available?.number||''}));
  return true;
 }catch{return false}
}
function updateBar(){
 const bar=$('updateBar');
 bar.hidden=!available;
 bar.innerHTML=available?btn('updates','Version '+available.number+' ist verfügbar. Neuigkeiten ansehen','download','text')+tool('hideUpdate','x','Hinweis für diese Sitzung ausblenden'):'';
}
function updatePanel(){
 if(!modal.open||modal.dataset.dlg!=='updates')return;
 const output=$('releaseState');
 const release=available;
 output.innerHTML=(release?`<div class="newRelease"><h3>Version ${esc(release.number)} ist verfügbar</h3>${release.note?`<p class="changes">${esc(release.note)}</p>`:''}
 <a href="${release.html?releaseURL+'/download/Wochenplaner.html':releaseURL}" rel="noreferrer noopener" target="_blank">${release.html?'Aktuelle HTML-Datei herunterladen':'Veröffentlichung auf GitHub ansehen'}</a></div>`:'')+`<p role="status">${esc(checkMessage)}</p>`;
 $('askGitHub').disabled=runningCheck;
}
async function checkUpdates(automatic=false){
 if(runningCheck||automatic&&(!daily||Date.now()-lastChecked<86400000))return;
 runningCheck=true;checkMessage='GitHub wird abgefragt …';updatePanel();
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),10000);
 try{
  const res=await fetch(endpoint,{headers:{Accept:'application/vnd.github+json'},credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:ctrl.signal});
  if(!res.ok){
   if(res.status===404)throw Error('Auf GitHub ist noch keine öffentliche Version abrufbar.');
   if(res.status===403||res.status===429)throw Error('GitHub erlaubt gerade keine weitere Abfrage. Bitte versuche es später erneut.');
   throw Error('GitHub ist gerade nicht erreichbar.');
  }
  const rel=releaseInfo(await res.json());
  available=isNewer(rel.number)?rel:null;
  checkMessage=available?'Dein aktueller Entwurf bleibt geöffnet.':'Deine Version ist aktuell.';
  updateBar();
 }catch(err){
  checkMessage=err.name==='Error'?err.message:'Update-Prüfung nicht möglich. Du kannst offline weiterarbeiten.';
 }finally{
  clearTimeout(timeout);runningCheck=false;
  lastChecked=Date.now();writePrefs();updatePanel();
 }
}
function updatesDialog(){
 dlg('updates','Version und Updates',`<div class="stack">
  <div class="between"><strong>Wochenplaner ${version}</strong><a href="${homepage}/releases" target="_blank" rel="noopener noreferrer">Alle Versionen</a></div>
  <div id="releaseState" class="stack"></div>
  ${btn('checkUpdate','Jetzt nach Updates suchen','cloud','btn main','id="askGitHub"')}
  ${check('dailyUpdates','Beim Öffnen höchstens einmal täglich prüfen',daily)}
  <p>Die Prüfung fragt GitHub nach der neuesten öffentlichen Version. Dein Plan und deine Vorlagen werden dabei nicht übertragen.</p>
  <div class="backup"><h3>Meine Daten mitnehmen</h3>
  <p>Vor dem Wechsel der Datei oder des Browsers kannst du deinen Entwurf und alle Vorlagen zusammen sichern. Die Sicherung enthält auch Namen und Bemerkungen. Behalte sie für dich.</p>
  ${btn('backup','Private Sicherung herunterladen','save','btn')}
  ${btn('open','Sicherung öffnen','folder','btn')}</div>
  <p>Auf GitHub kannst du bei <a href="${homepage}" rel="noreferrer noopener" target="_blank">Wochenplaner</a> unter „Watch“, „Custom“ und „Releases“ die Benachrichtigungen für neue Versionen einschalten.</p>
 </div>`);
 $('dailyUpdates').onchange=e=>{
  daily=e.target.checked;
  if(!writePrefs())msg('Die Auswahl bleibt nur für diese Sitzung erhalten.');
  if(daily)checkUpdates(true);
 };
 updatePanel();
}
function startUpdates(){
 try{
  const pref=JSON.parse(localStorage.getItem(updateKey));
  daily=pref?.daily===true;
  lastChecked=Number.isFinite(pref?.lastChecked)?Math.min(pref.lastChecked,Date.now()):0;
  if(isNewer(pref?.latest))available={number:semver(pref.latest).join('.'),html:false,note:''};
 }catch{}
 updateBar();
 if(daily)checkUpdates(true);
}
function backup(){
 download(JSON.stringify({format:'wochenplaner-sicherung-1',version,plan,saves}),'application/json','Wochenplaner_Privat_'+iso(new Date())+'.json');
}
function readBackup(raw){
 if(!raw?.plan||!Array.isArray(raw.saves)||raw.saves.length>1500)throw Error('Diese Sicherung kann nicht gelesen werden.');
 const next=normalize(raw.plan,true);
 const restored=raw.saves.map(s=>{
   if(!s||typeof s.name!=='string'||!s.name.trim())throw Error('Die Sicherung enthält eine fehlerhafte Vorlage.');
   return {name:s.name.slice(0,55),data:{...asTemplate(normalize(s.data)),motifPicks:{}},tasks:s.tasks===true};
 });
 return {next,restored};
}
function restoreBackup(raw){
 const {next,restored}=readBackup(raw);
 const combined=clone(saves);
 for(const entry of restored){
  if(combined.some(s=>s.name===entry.name&&JSON.stringify(s.data)===JSON.stringify(entry.data)))continue;
  const name=entry.name;
  let n=2;while(combined.some(s=>s.name===entry.name))entry.name=name.slice(0,48)+' ('+(n++)+')';
  combined.push(entry);
 }
 dlg('restore','Sicherung öffnen?',`<p>Der gesicherte Entwurf ersetzt das aktuelle Blatt. ${combined.length-saves.length} zusätzliche Vorlagen werden übernommen. Bereits gespeicherte Vorlagen bleiben erhalten.</p>`,'Übernehmen',()=>{
  try{
   if(lockedStorage)throw Error();
   localStorage.setItem(storageKey,JSON.stringify({plan:next,saves:combined}));
  }catch{msg('Zu wenig lokaler Speicher oder Speicherung gesperrt. Dein bisheriger Entwurf bleibt erhalten.');return}
  saves=combined;replacePlan(next,'Sicherung geöffnet.');
 });
}
function downloadApp(){
 const ids=['assets','wpPoppinsLicence','wpFontLicence','thirdPartyLicenses','pdfWorker','pdfWrite','pdfRead','appCode'];
 const scripts=ids.map(k=>document.getElementById(k).outerHTML).join('\n');
 const html=shell.replace('%%SCRIPTS%%',()=>scripts);
 download(html,'text/html;charset=utf-8','Wochenplaner.html');closeDlg();
 toast('Die App enthält keine persönlichen Einträge oder Vorlagen.')
}

