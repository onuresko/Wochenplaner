
const materials={sheet:'Arbeitsblatt',book:'Buch',notes:'Heft',pen:'Stift',none:'Ohne Symbol'};
const methods={solo:'Allein · Kind 1',solo2:'Allein · Kind 2',pair:'Partnerarbeit',team:'Gruppenarbeit',none:'Ohne Symbol'};
const badges={book:'Buch',dice:'Würfel',star:'Stern',pen:'Stift',none:'Ohne Symbol'};
const colNames={mat:'Material',how:'Sozialform',done:'Aufgabe erledigt',self:'Selbstkontrolle durch das Kind',teacher:'Kürzel der Lehrkraft'};
const layouts={school:'Schulkinder',modern:'Modern',classic:'Klassisch'};
const animalLabels=Object.freeze({
 monkey:'Affe',bear:'Bär',bee:'Biene',dolphin:'Delfin',squirrel:'Eichhörnchen',
 elephant:'Elefant',owl:'Eule',frog:'Frosch',fox:'Fuchs',giraffe:'Giraffe',
 rabbit:'Hase',dog:'Hund',hedgehog:'Igel',cat:'Katze',koala:'Koala',
 lion:'Löwe',ladybug:'Marienkäfer',mouse:'Maus',panda:'Panda',penguin:'Pinguin',
 turtle:'Schildkröte',tiger:'Tiger',raccoon:'Waschbär',wolf:'Wolf',zebra:'Zebra',
 none:'Ohne Tier'
});
const animalKeys=Object.keys(animalLabels).filter(k=>k!=='none');
const clone=x=>JSON.parse(JSON.stringify(x));
const iso=d=>d.toISOString().slice(0,10);
function shift(str,n){let d=new Date(str+'T12:00Z');d.setUTCDate(d.getUTCDate()+n);return iso(d)}
function monday(){
 const t=new Date(),u=new Date(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate()));
 return shift(iso(u),-(u.getUTCDay()+6)%7);
}
function week(a){
 const d=new Date(a+'T12:00Z');
 d.setUTCDate(d.getUTCDate()+3-(d.getUTCDay()+6)%7);
 return Math.ceil(((d-Date.UTC(d.getUTCFullYear(),0,1))/86400000)/7);
}
const goodDate=t=>typeof t==="string"&&/^(19|20|21)\d\d-\d\d-\d\d$/.test(t)&&!isNaN(Date.parse(t))&&shift(t,0)===t;
function row(text='',mat='sheet',how='solo'){return {text,mat,how,done:false,self:false}}
const allRows=p=>p.sections.flatMap(s=>s.rows);
const rowCount=p=>allRows(p).length;
function initial(){
 const start=monday();
 return {heading:'Wochenplan',group:'',name:'',start,end:shift(start,4),design:'school',autoMotif:true,useBW:true,motifPicks:{},motif:recommendation(start,true).pick,color:true,animal:'mouse',
  sections:[
   {title:'Deutsch',badge:'book',rows:[row('Lesetext der Woche','book'),row('Lernwörter üben','notes','solo2'),row('Rechtschreibwerkstatt'),row('Lesetandem','book','pair'),row('Schönschreiben','pen','solo2'),row('Sätze ordnen','sheet','pair')]},
   {title:'Mathe',badge:'dice',rows:[row('Kopfrechnen','sheet','solo2'),row('Sachaufgaben','book','pair'),row('Grundrechenarten'),row('Schriftlich addieren','notes','solo2'),row('Rechenkonferenz','notes','team')]},
   {title:'Zusatz',badge:'star',rows:[row('Knobelaufgabe','sheet','pair'),row('Wochenplan korrigieren','pen'),row('30 Minuten stilles Lesen','book','solo2')]}],
  col:{mat:{on:true,title:'Material'},how:{on:true,title:'Wie?'},done:{on:true,title:'Fertig'},self:{on:true,title:'Kontrolle'},teacher:{on:false,title:'Lehrkraft'}},
  notes:{mine:{on:true,title:'Mitteilungen',text:''},parents:{on:false,title:'Bemerkungen der Eltern',text:''}},
  signs:{parents:{on:true,title:'Unterschrift der Eltern'},teacher:{on:false,title:'Unterschrift der Lehrkraft'},child:{on:false,title:'Unterschrift des Kindes'}}
 }
}
function normalize(input,local=false){
 const p=initial();
 const txt=(a,f='',n=100)=>typeof a==='string'?Array.from(a).slice(0,n).join(''):f;
 const pick=(k,options,fallback)=>typeof k==='string'&&Object.hasOwn(options,k)?k:fallback;
 const validate=(v,msg='Das ist keine gültige Wochenplanvorlage.')=>{if(!v)throw new Error(msg)};
 validate(input&&typeof input==='object'&&Array.isArray(input.sections)&&input.sections.length>=1&&input.sections.length<=5);
 for(const k of ['heading','name','group'])p[k]=txt(input[k],p[k],k==='group'?30:42);
 if(goodDate(input.start)&&goodDate(input.end)&&input.end>=input.start){p.start=input.start;p.end=input.end}
 p.design=pick(input.design,layouts,'school');p.motif=pick(input.motif,motifLabels,'checklist');
 picturePrefs(p,input,local);
 p.color=input.color!==false;
 // Version 1.0 und die Werkstatt 2.4 kannten nur den Schalter für die Maus.
 p.animal=pick(input.animal,animalLabels,input.mouse===false?'none':'mouse');
 p.sections=input.sections.map(s=>{
  validate(s&&Array.isArray(s.rows)&&s.rows.length>=1&&s.rows.length<=18);
  return {title:txt(s.title,'',34),badge:pick(s.badge,badges,'none'),rows:s.rows.map(r=>{
   validate(r&&typeof r.text==='string');
   return {...row(txt(r.text),pick(r.mat,materials,'sheet'),pick(r.how,methods,'solo')),done:r.done===true,self:r.self===true};
  })};
 });
 validate(rowCount(p)<=18,'Ein Deckblatt bietet Platz für höchstens 18 Aufgaben.');
 for(const group of ['col','notes','signs'])for(const [k,obj] of Object.entries(p[group])){
  const data=input[group]?.[k];if(!data)continue;
  obj.on=data.on!==false;obj.title=txt(data.title,obj.title,group==='col'?18:42);
  if(group==='notes')obj.text=txt(data.text,'',160);
 }
 return p;
}
function asTemplate(src,withTasks=true){
 const p=clone(src);
 p.name='';p.notes.mine.text=p.notes.parents.text='';
 for(const r of allRows(p)){r.done=r.self=false;if(!withTasks)r.text=''}
 return p;
}
function loadFile(raw){
 if(raw?.format==='wochenplaner-1'&&['plan','vorlage'].includes(raw.type)){
  const data=normalize(raw.data);
  return {type:raw.type,data:raw.type==='plan'?data:asTemplate(data)};
 }
 if(raw?.format==='arbeitsblatt-werkstatt'&&raw.plan?.deckblatt&&Array.isArray(raw.plan.titles)){
  const p=initial(),q=raw.plan,c=q.deckblatt;
  for(const k of ['heading','group','motif','design'])if(c[k]!=null)p[k]=c[k];
  p.animal=c.mouse===false?'none':'mouse';
  p.color=c.print==='color';p.autoMotif=q.weekly?.art!==false;
  p.sections.forEach((s,i)=>s.title=c.sections?.[i]??s.title);
  allRows(p).forEach((r,i)=>Object.assign(r,row(i===13?c.last||'':q.titles[i]||'',c.material?.[i],c.method?.[i])));
  p.signs.parents.on=Boolean(c.signature);p.signs.parents.title=c.signature||p.signs.parents.title;
  p.col.done.title=c.done??'Fertig';p.col.self.title=c.checked??'Kontrolle';
  return {type:'vorlage',data:asTemplate(normalize(p))};
 }
 throw new Error('Bitte wähle eine Wochenplan- oder Vorlagendatei im JSON-Format.');
}
function dimensions(p){
 const cols=Object.keys(p.col).filter(k=>p.col[k].on);
 const notes=Object.keys(p.notes).filter(k=>p.notes[k].on);
 const signs=Object.keys(p.signs).filter(k=>p.signs[k].on);
 const start=p.design==='classic'?110:132;
 const count=rowCount(p),n=p.sections.length;
 const bottom=signs.length?788:816;
 const noteY=bottom-(notes.length?72:0);
 const limit=noteY-(notes.length?8:signs.length?10:0);
 const bar=count+n>20?25:29, gap=10;
 const height=Math.min(62,(limit-start-(n-1)*gap-bar*n)/count);
 let left=569.276;
 const bounds={};
 for(const k of [...cols].reverse()){
  const w={mat:60,how:51,done:50,self:61,teacher:65}[k];
  left-=w;bounds[k]={x:left,w,cx:left+w/2};
 }
 return {cols,notes,signs,bottom,noteY,bar,height,gap,bounds,left,start};
}

