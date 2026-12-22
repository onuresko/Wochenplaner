
// Die Kalenderwoche des ersten gewählten Tages entscheidet. Der Zeitraum selbst bleibt unberührt.
function recommendation(start,bw=true){
 const p=isoWeekForDate(start),id=wpWeekKey(p);
 const {mon,fri,labels}=wpSchoolWeek(p,bw);
 const sunday=shift(mon,6),thursday=shift(mon,3);
 const month=Number(thursday.slice(5,7)),mmdd=mon.slice(5);
 const season=month<3||month===12?'winter':month<6?'spring':month<9?'summer':'autumn';
 const group=key=>motifGroups.find(g=>g.id===key);
 const schoolbreak=labels.find(t=>t.endsWith('ferien'));
 const w=p.week,annual=wpArtSchedule(p.year,bw);
 let pick=annual[w-1],reason=group(season).title,related=group(season).keys;
 const matches=(m,d)=>{const dd=p.year+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');return mon<=dd&&dd<=sunday};
 const choose=(title,lead,list)=>{reason=title;pick=lead;related=list};
 const summerBreak=bw&&wpBreaks.find(([a,b,label])=>label==='Sommerferien'&&a.startsWith(p.year+'-'));
 const xmas=['christmas','cookies','boot','cocoa','snowflake','snowman'];
 const summer=['travel','castle','snorkel','camping','melon','sunflowers','icecream','bubbles','swim'];
 const endOfYear=mmdd>='12-25'&&mmdd<='12-31';
 const jan=thursday.slice(5,7)==='01';
 const nearChristmas=mmdd>='12-18'&&mmdd<='12-24';
 const easterSunday=iso(new Date(wpEaster(p.year)));
 const eggWeek=mon<=easterSunday&&easterSunday<=sunday;
 const inGroup=(name)=>group(name).keys.includes(pick);
 if(endOfYear||matches(12,31)&&!nearChristmas){
  choose('Jahreswechsel','nye',['luck','confetti','snowflake','snowman','cocoa']);
 }else if(nearChristmas||matches(12,24)){
  choose('Weihnachten','christmas',xmas);
 }else if(jan&&(schoolbreak==='Weihnachtsferien'||pick==='luck'||w===1)){
  choose(schoolbreak?'Weihnachtsferien':'Neues Jahr',schoolbreak&&annual[w]==='luck'?'snowflake':'luck',['luck','snowman','sled','snowflake','cocoa','highfive']);
 }else if(month===12||mmdd>='11-25'&&mmdd<'12-01'){
  const stNick=matches(12,6);
  if(pick==='christmas')pick='snowflake';
  choose(stNick?'Nikolaus':'Adventszeit',stNick?'boot':xmas.includes(pick)?pick:'cookies',xmas);
 }else if(month===11&&matches(11,11)){
  choose('Laternenfest','lanterns',['leaves','chestnuts','kite','umbrella','cocoa']);
 }else if(inGroup('carnival')&&month<=3){
  choose('Fasching',pick,['confetti','masks','costumes','magic','highfive','music']);
 }else if(eggWeek||schoolbreak==='Osterferien'||inGroup('ost')){
  choose(schoolbreak||'Ostern',inGroup('ost')?pick:eggWeek?'easter':'tulips',[...group('ost').keys,'tulips','nest','sprout','butterfly']);
 }else if(schoolbreak==='Pfingstferien'){
  const early=labels.includes('Pfingstmontag');
  choose(schoolbreak,early?'hike':month===6?'camping':'butterfly',['hike','butterfly','bubbles','camping','sunflowers','icecream','travel']);
 }else if(schoolbreak==='Sommerferien'){
  const i=Math.ceil((Date.parse(mon)-Date.parse(summerBreak[0]))/MS_WEEK);
  const j=Math.floor((Date.parse(summerBreak[1])-Date.parse(mon))/MS_WEEK);
  choose('Sommerferien',['travel','snorkel','camping','melon','sunflowers','icecream','bubbles'][i]||'castle',j===0?['schoolstart',...summer]:summer);
 }else if(summerBreak&&mon>summerBreak[1]&&mon<=shift(summerBreak[1],7)){
  choose('Schulanfang','schoolstart',['checklist','pencil','highfive','reading','plane']);
 }else if(summerBreak&&fri<summerBreak[0]&&shift(fri,7)>=summerBreak[0]){
  choose('Vor den Sommerferien','castle',summer);
 }else if(schoolbreak==='Herbstferien'){
  choose(schoolbreak,inGroup('autumn')?pick:'kite',[...group('autumn').keys,'magic','hike']);
 }else if(pick==='schoolstart'){
  choose('Schulanfang',pick,['pencil','checklist','reading','highfive','art']);
 }else if(pick==='nye'||pick==='luck'){
  choose('Jahreswechsel',pick,['nye','luck','cocoa','snowflake','confetti','sled']);
 }else if(inGroup('vacation')){
  choose('Sommer',pick,summer);
 }
 const suggestions=[...new Set([pick,...related,...group(season).keys,...group('school').keys])].slice(0,6);
 return {id,week:w,pick,reason,suggestions};
}
const weekId=start=>wpWeekKey(isoWeekForDate(start));
function resolvePicture(p){
 const r=recommendation(p.start,p.useBW);
 if(p.autoMotif)p.motif=p.motifPicks[r.id]||r.pick;
 return p;
}
function choosePicture(p,key){
 const r=recommendation(p.start,p.useBW);
 if(p.autoMotif){
   if(key===r.pick)delete p.motifPicks[r.id];
   else p.motifPicks[r.id]=key;
 }
 p.motif=key;
}
function picturePrefs(target,input,local){
 target.autoMotif=input.autoMotif!==false;
 target.useBW=input.useBW!==false;
 target.motifPicks={};
 if(local&&input.motifPicks&&typeof input.motifPicks==='object'){
  for(const [k,v] of Object.entries(input.motifPicks)){
   if(/^\d{4}-W(?:0[1-9]|[1-4]\d|5[0-3])$/.test(k)&&typeof v==='string'&&motifs.includes(v))target.motifPicks[k]=v;
  }
 }
 if(!target.autoMotif)return;
 // Bisherige Entwürfe mit eigenem Bild erhalten. Die alte Standard-Checkliste darf wechseln.
 if(motifs.includes(input.motif)&&(input.autoMotif!==undefined||input.motif!=='checklist')){
   choosePicture(target,input.motif);
 }else resolvePicture(target);
}
function weekCard(p,editable){
 const r=recommendation(p.start,p.useBW),key=p.motif;
 const desc=!p.autoMotif?'Festes Motiv':key!==r.pick?'Selbst gewählt':r.reason;
 const title=key===r.pick&&p.autoMotif&&desc===motifLabels[key]?'Vorschlag':desc;
 const text=`${thumb(key)}<span><small>${esc(title)} · KW ${r.week}</small><strong>${esc(motifLabels[key])}</strong></span>`;
 return editable?`<button class="weekPic" data-act="weekly" aria-label="Motive für KW ${r.week} auswählen">${text}<b>Ändern</b></button>`:`<div class="weekPic">${text}</div>`;
}
function imageSettings(p){
 const r=recommendation(p.start,p.useBW);
 const shown=p.motif!==r.pick?[p.motif,...r.suggestions.filter(v=>v!==p.motif)].slice(0,6):r.suggestions;
 const override=p.autoMotif&&p.motif!==r.pick;
 return group(header('Motiv',btn('gallery','Alle 53 Motive','grid','text'))+
 `<div class="autoBox">${toggle('autoMotif','Motiv automatisch zur Woche wählen')}
 ${override?btn('resetpic','Vorschlag „'+motifLabels[r.pick]+'“ übernehmen','undo','text'):''}
 <p>${p.autoMotif?'Deine Bildauswahl wird für diese Woche gespeichert.':'Das Bild bleibt beim Wochenwechsel gleich.'}</p></div>
 <div class="between"><strong class="seasonName">${esc(r.reason)}</strong><span class="muted">KW ${r.week}</span></div>
 <div id="motifs" class="choices">${shown.map(motifTile).join('')}</div>
 <details class="yearSettings"><summary>Ferienkalender</summary>
 ${toggle('useBW','Ferien in Baden-Württemberg')}
 <p>Die landesweiten Ferientermine sind bis Sommer 2030 hinterlegt. Ohne Ferienkalender zählen Jahreszeiten und Feste. Die Daten auf dem Blatt bleiben so, wie du sie einträgst.</p></details>`);
}
function datePreview(){
 const box=$('datePicture'),start=$('start')?.value;
 if(!box||!goodDate(start)){if(box)box.innerHTML='';return}
 box.innerHTML=weekCard(resolvePicture({...plan,start}),false);
}

