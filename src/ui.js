
const $=id=>document.getElementById(id);
const art=JSON.parse($('assets').textContent);
const paths={
 folder:'M2.5 6q0-2 2-2H9l2.5 3H20q1.5 0 1.5 2v9q0 2-2 2h-15q-2 0-2-2z M3 10h18',
 calplus:'M4 5h16q1 0 1 1v6M12 21H4q-1 0-1-1V6q0-1 1-1 M7 3v4M17 3v4M3 10h18M18 14v8m-4-4h8',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2 M7 3v4 M17 3v4 M3 10h18 M7 14h.2M12 14h.2M17 14h.2M7 17h.2M12 17h.2',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 upload:'M12 15V3m-5 5 5-5 5 5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 print:'M6 8V3h12v5M6 17H4q-2 0-2-2v-4q0-3 3-3h14q3 0 3 3v4q0 2-2 2h-2M6 14h12v7H6z M17.5 11h.5',
 sliders:'M3 6h3m5 0h10M3 12h10m5 0h3M3 18h4m5 0h9M6 6a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M13 12a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M7 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
 list:'M3 5.5l1.5 1.6L7.5 4M3 12l1.5 1.6 3-3.1 M3 18.5l1.5 1.6 3-3.1 M11 6h10M11 12.5h10M11 19h10',
 message:'M6 4h12q3 0 3 3v8q0 3-3 3H9l-6 4V7q0-3 3-3z M7 9h10M7 13h6',
 bookmark:'M7 3h10q2 0 2 2v16l-7-4.5L5 21V5q0-2 2-2zM9 9h6m-3-3v6',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',down:'m6 9 6 6 6-6',prev:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',
 cloud:'M6 18a4.5 4.5 0 0 1-.7-8.94A7 7 0 0 1 19 9a4.8 4.8 0 0 1-.6 9.4H18 M8 14l3 3 5-6',
 check:'m4 12 5 5 11-11',undo:'M3 10h11a6 6 0 0 1 6 6v2 M8.5 4.5 3 10l5.5 5.5',redo:'M21 10H10a6 6 0 0 0-6 6v2 M15.5 4.5 21 10l-5.5 5.5',
 pencil:'m15 5 4 4M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z', expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
 x:'M6 6l12 12M6 18 18 6',trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',
 dots:'M5 12h.2M12 12h.2M19 12h.2',empty:'M5 12h14',none:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M6 18 18 6',
 star:'m12 2 3 6.7 7 .9-5.1 5 1.2 7-6.1-3.5-6.1 3.5 1.2-7-5.1-5 7-.9z',
 dice:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M7 7h.3M12 12h.3M17 17h.3M17 7h.3M7 17h.3',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 copy:'M9 8h11v13H9zM15 5V3H4v13h2',
 save:'M4 3h13l4 4v14H3V3h1M7 3v6h9V3M7 21v-8h10v8',
 file:'M5 3h10l5 5v13H5zM14 3v6h6M8 13h8M8 17h8',
 alert:'M12 3 2 21h20zM12 9v5m0 3v.1'
};
const ico=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path ${k==='dots'?'style="stroke-width:3.3"':''} d="${paths[k]||paths.empty}"/></svg>`;
for(const e of document.querySelectorAll('[data-icon]'))e.outerHTML=ico(e.dataset.icon);
const esc=t=>String(t??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const val=key=>key.split('.').reduce((o,k)=>o[k],plan);
function set(key,v){const bits=key.split('.'),k=bits.pop();(bits.length?val(bits.join('.')):plan)[k]=v}
const img=(k)=>k==='none'?ico('none'):art.drawings[k]?`<img alt="" src="data:image/jpeg;base64,${art.drawings[k][plan.design==='modern'&&plan.color?'color':'mono']}">`:ico(k);
const thumb=k=>`<img alt="" loading="lazy" src="data:image/png;base64,${art.school.thumb[k]}">`;
const tool=(act,icon,label,attr='')=>`<button class="icon" data-act="${act}" title="${esc(label)}" aria-label="${esc(label)}" ${attr}>${ico(icon)}</button>`;
const btn=(a,t,ic='',cls='btn',attr='')=>`<button class="${cls}" data-act="${a}" ${attr}>${ic?ico(ic):''}${esc(t)}</button>`;
const input=(k,name,n,ph='',area=false)=>`<label>${esc(name)}${area?`<textarea data-field="${k}" aria-label="${esc(name)}" maxlength="${n}" rows="2" placeholder="${esc(ph)}">${esc(val(k))}</textarea>`:`<input data-field="${k}" aria-label="${esc(name)}" type="text" maxlength="${n}" placeholder="${esc(ph)}" value="${esc(val(k))}" autocomplete="off">`}</label>`;
const toggle=(k,s)=>`<label class="tline">${esc(s)}<input type="checkbox" role="switch" data-toggle="${k}" ${val(k)?'checked':''}></label>`;
const check=(id,s,on=false)=>`<label class="check"><input type="checkbox" id="${id}" ${on?'checked':''}>${esc(s)}</label>`;
const header=(s,b='')=>`<div class="between"><h3>${s}</h3>${b}</div>`;
const opts=(obj,cur)=>Object.entries(obj).map(([v,t])=>`<option value="${esc(v)}" ${v===cur?'selected':''}>${esc(t)}</option>`).join('');
const group=(html,c='')=>`<section class="group ${c}">${html}</section>`;
const keysFor=k=>k.endsWith('badge')?badges:k.endsWith('how')?methods:materials;
const findField=k=>document.querySelector(`#panel [data-field="${k}"]`);
const mobile=()=>window.matchMedia('(max-width:820px)').matches;
const storageKey='wochenplaner.einzelblatt.v1';
let plan=initial(),saves=[],tab='design',past=[],future=[],lastKey='',lastEdit=0,toastTimer,okStorage=true,lockedStorage=false;
try{
 const saved=JSON.parse(localStorage.getItem(storageKey));
 if(saved?.plan)plan=normalize(saved.plan,true);
 if(Array.isArray(saved?.saves))saves=saved.saves.map(s=>({name:String(s.name).slice(0,55),data:{...asTemplate(normalize(s.data)),motifPicks:{}},tasks:!!s.tasks}));
}catch{lockedStorage=true;okStorage=false}
function status(){
 $('status').innerHTML=okStorage?ico('cloud')+'Lokal gespeichert':ico('alert')+'Nur für diese Sitzung';
 $('status').classList.toggle('bad',!okStorage);
 $('status').title=okStorage?'Entwurf und Vorlagen bleiben in diesem Browser.':'Kein lokaler Speicher. Bitte sichere deinen Plan als Datei.';
 $('undo').disabled=!past.length;$('redo').disabled=!future.length;
}
function persist(){
 if(lockedStorage){status();return}
 try{
  localStorage.setItem(storageKey,JSON.stringify({plan,saves}));okStorage=true;
 }catch{okStorage=false}
 status();
}
function toast(msg){
 clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=msg;
 toastTimer=setTimeout(()=>$('toast').hidden=true,3200);
}
function remember(key=''){
 if(!key||key!==lastKey||Date.now()-lastEdit>1300){past.push(clone(plan));if(past.length>80)past.shift()}
 lastKey=key;lastEdit=Date.now();future=[];
}
function refreshed(update=true,wait=0){
 if(update)panel();
 persist();refresh(wait);
}
function step(from,to){
 if(!from.length)return;
 to.push(clone(plan));plan=from.pop();lastKey='';refreshed();
}
function replacePlan(p,message){
 remember();plan=clone(p);closeDlg();tab='design';panel(true);$('viewport').scrollTop=0;refreshed(false);toast(message);
}
function animalImage(k){
 if(k==='none')return `<svg class="plane" aria-hidden="true" viewBox="0 0 120 80" fill="#d6f2ee" stroke="#172b42" stroke-width="2.2" stroke-linejoin="round"><path d="M8 27 109 16 78 63 53 47 41 59 40 42Z" fill="white"/><path d="M8 27 40 42 109 16ZM41 59 53 47 109 16Z"/><path d="M40 42 41 59 53 47 109 16Z" fill="#77d2c5"/></svg>`;
 return `<img alt="" src="data:image/jpeg;base64,${art.animals[k].thumb}">`;
}
function animalTile(k){
 return `<button class="tile" data-act="animal" data-id="${k}" aria-pressed="${plan.animal===k}">${animalImage(k)}${animalLabels[k]}</button>`;
}
function animalCard(p){
 return `<button class="weekPic animalCard" data-act="animals" aria-haspopup="dialog">
 ${animalImage(p.animal)}<span><small>Klassentier</small><strong>${animalLabels[p.animal]}</strong></span><b>Ändern</b></button>`;
}
function animalSettings(p){
 const top=['mouse','fox','hedgehog','owl','bear','lion'];
 if(!top.includes(p.animal))top[0]=p.animal;
 return group(header('Klassentier',btn('animals','Alle '+animalKeys.length+' Tiere','grid','text','aria-haspopup="dialog"'))+
  `<div class="choices animals">${top.map(animalTile).join('')}</div>`+toggle('color','In Farbe drucken'));
}
function mini(key){
 const modern=key==='modern',plain=key==='classic';
 const animal=plan.animal;
 const a=modern?['#91dbd1','#ffc3aa','#f9d880']:plain?['#a6b0b4','#a6b0b4','#a6b0b4']:['#c1cdcf','#c1cdcf','#c1cdcf'];
 return `<svg class="mini" viewBox="0 0 74 79" fill="none" aria-hidden="true"><rect x="10" y="1" width="54" height="76" rx="3.3" fill="white" stroke="#adbcbe"/><rect x="15" y="7" width="${plain?35:23}" height="3.5" rx="1" fill="#4a5b61"/><rect x="15" y="13" width="19" height="1.8" rx=".8" fill="#abbabb"/>
 ${plain?'':modern&&animal==='none'?'<path d="M41 8 60 5 54 16 49 12 47 14 47 11Z M47 11 60 5" fill="#95ded3" stroke="#172b42" stroke-width=".7"/>':`<image x="40" y="4" width="21" height="13" href="data:image/${modern?'jpeg;base64,'+art.animals[animal].thumb:'png;base64,'+art.school.thumb.checklist}"/>`}
 ${a.map((c,i)=>`<g transform="translate(15,${20+i*18})"><rect width="44" height="15" rx="1" stroke="#aab9bc" stroke-width=".65"/><rect width="44" height="4.3" rx=".55" fill="${c}"/><path d="M0 9.5H44M28 0v15M34 0v15M39 0v15" stroke="#a6b7b9" stroke-width=".65"/><path d="M3 7h16M3 12h19" stroke="#adbbbf" stroke-width="1"/></g>`).join('')}</svg>`;
}
function motifTile(k){return `<button class="tile" data-act="motif" data-id="${k}" aria-pressed="${plan.motif===k}">${thumb(k)}${motifLabels[k]}</button>`}
function designPanel(){
 const p=plan;
 return group(header('Kopfzeile')+`<div class="pair">${input('heading','Titel',42,'Wochenplan')}${input('group','Klasse',30,'z. B. 3a')}</div>
 <div class="legend"><div class="between"><span>Zeitraum</span><span class="weekno">KW ${week(p.start)}</span></div>
 <div class="range">${tool('prevWeek','prev','Eine Woche zurück')}${btn('dates',date(p.start,p.end),'calendar','',`title="Zeitraum bearbeiten"`)}${tool('nextWeek','next','Eine Woche vor')}</div></div>
 ${p.design==='school'?weekCard(p,true):p.design==='modern'?animalCard(p):''}
 ${p.name?input('name','Name des Kindes',42,'Leer lassen für eine Schreiblinie'):`<div id="namefield" hidden>${input('name','Name des Kindes',42,'Leer lassen für eine Schreiblinie')}</div><div class="between">${btn('addname','Name eintragen','plus','text')}</div>`}`)+
 group(header('Layout')+`<div class="choices">${Object.entries(layouts).map(([id,t])=>`<button class="tile layout" data-act="layout" data-id="${id}" aria-pressed="${p.design===id}">${mini(id)}${t}</button>`).join('')}</div>`)+
 (p.design==='school'?imageSettings(p):
 p.design==='modern'?animalSettings(p):'');
}
function pickButton(key,num){
 const options=keysFor(key),value=val(key);
 const label=(options===badges?'Fachsymbol':(options===methods?'Sozialform':'Material')+' für Aufgabe '+num)+' · '+options[value];
 return `<button class="symbol" data-act="pick" data-key="${key}" title="${esc(label)}" aria-label="${esc(label)}">${options===badges&&value==='book'?ico('book'):img(value)}</button>`;
}
function tasksPanel(){
 const nr=rowCount(plan),sections=plan.sections;
 let n=0,s=group(header('Aufgaben',btn('clear','Texte leeren','','text'))+
 `<p>Trage die Aufgaben ein. Klicke auf ein Symbol, um Material oder Sozialform zu ändern.</p>
 <div class="between"><span class="muted">${nr} von 18 Zeilen</span>${btn('bulk','Symbole für alle','sliders','text')}</div>`);
 sections.forEach((section,i)=>{
  const path='sections.'+i;
  s+=group(`<div class="sectionhead">${pickButton(path+'.badge')}<input type="text" data-field="${path}.title" aria-label="Fach ${i+1}" maxlength="34" placeholder="Fach" value="${esc(section.title)}">${tool('section','dots','Bereich bearbeiten',`data-id="${i}"`)}</div>`+
  section.rows.map((r,j)=>{
    const base=path+'.rows.'+j;
    n++;return `<div class="rowline"><span class="number">${n}</span><textarea rows="1" maxlength="100" placeholder="Aufgabe" data-field="${base}.text" aria-label="Aufgabe ${n}">${esc(r.text)}</textarea>${plan.col.mat.on?pickButton(base+'.mat',n):''}${plan.col.how.on?pickButton(base+'.how',n):''}${tool('row','dots','Aufgabe '+n+' bearbeiten',`data-id="${i}" data-index="${j}"`)}</div>`;
  }).join('')+(nr<18?btn('add','Aufgabe hinzufügen','plus','subbtn',`data-id="${i}"`):''),'block');
 });
 return s+group((sections.length<5&&nr<18?btn('addsection','Bereich hinzufügen','plus','btn'):'')+btn('columns','Spalten und Kontrolle','sliders','text'));
}
const noteNames={mine:'Mitteilung der Lehrkraft',parents:'Bemerkungen der Eltern'};
const signNames={parents:'Eltern',teacher:'Lehrkraft',child:'Kind'};
function settings(obj,labels){
 return Object.entries(labels).map(([k,label])=>{
  const field=obj+'.'+k;
  const enable=val(field+'.on');
  return `<div class="setting">${toggle(field+'.on',label)}${enable?`<input type="text" data-field="${field}.title" autocomplete="off" aria-label="Beschriftung für ${label}" maxlength="${obj==='col'?18:42}" value="${esc(val(field+'.title'))}" placeholder="Beschriftung auf dem Blatt">`+(obj==='notes'?`<textarea rows="2" data-field="${field}.text" aria-label="${label}" maxlength="160" placeholder="${k==='parents'?'Leer lassen, damit die Eltern schreiben können.':'Text eingeben oder Schreiblinien frei lassen.'}">${esc(val(field+'.text'))}</textarea>`:''):''}</div>`;
 }).join('');
}
function feedbackPanel(){
 return group(header('Spalten im Wochenplan')+`<p>Wähle die Spalten aus und passe ihre Überschriften an.</p>`+settings('col',colNames))+
 group(header('Bemerkungen')+settings('notes',noteNames))+
 group(header('Unterschriften unten')+settings('signs',signNames));
}
function grow(el){if(!el.matches('.rowline textarea'))return;el.style.height='auto';el.style.height=(el.scrollHeight+2)+'px'}
function panel(reset=false){
 const el=$('panel'),y=reset?0:el.scrollTop;
 for(const b of document.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(tab===b.dataset.tab));
 el.innerHTML=tab==='design'?designPanel():tab==='tasks'?tasksPanel():feedbackPanel();
 el.querySelectorAll('.rowline textarea').forEach(grow);el.scrollTop=y;
}
function goTab(t,field){
 tab=t;if(mobile())document.body.classList.remove('showpage');panel(true);
 if(!field&&t==='design')$('viewport').scrollTop=0;
 if(field==='name'&&!plan.name)showName();
 if(field){const e=findField(field);if(e){e.focus({preventScroll:true});e.scrollIntoView({block:'center'});e.select()}}
}
function showName(){
 if($('namefield')){$('namefield').hidden=false;document.querySelector('[data-act=addname]').parentElement.hidden=true}
 findField('name')?.focus();
}

