 const motifLabels=Object.freeze({"pencil":"Bleistift","checklist":"Checkliste","reading":"Lesen","highfive":"High Five","loupe":"Lupe","plane":"Papierflieger","space":"Weltall","art":"Kunst","music":"Musik","football":"Fußball","basketball":"Basketball","swim":"Schwimmen","cup":"Sportfest","lab":"Experimente","robot":"Roboter","chess":"Schach","hike":"Wandertag","tulips":"Tulpen","sprout":"Pflänzchen","butterfly":"Schmetterling","nest":"Vogelnest","icecream":"Eis essen","melon":"Wassermelone","bubbles":"Seifenblasen","sunflowers":"Sonnenblumen","leaves":"Herbstlaub","kite":"Drachensteigen","chestnuts":"Kastanien","umbrella":"Regenschirm","snowman":"Schneemann","sled":"Schlittenfahrt","snowflake":"Schneeflocke","cocoa":"Heißer Kakao","confetti":"Konfetti","masks":"Maskenball","magic":"Zaubershow","costumes":"Verkleiden","paintEgg":"Eier bemalen","hunt":"Eiersuche","bunny":"Osterhase","easter":"Osterkorb","castle":"Sandburg","travel":"Auf Reisen","camping":"Zelten","snorkel":"Schnorcheln","schoolstart":"Schulanfang","birthday":"Geburtstag","lanterns":"Laternenfest","christmas":"Weihnachten","cookies":"Plätzchen","boot":"Nikolaus","nye":"Silvester","luck":"Glücksbringer"});
 const motifs=Object.freeze(Object.keys(motifLabels));
 const motifGroups=Object.freeze([{"id":"school","title":"Schule","keys":["pencil","checklist","reading","highfive","loupe","plane","space","art","music"]},{"id":"sport","title":"Sport","keys":["football","basketball","swim","cup"]},{"id":"discover","title":"Entdecken","keys":["lab","robot","chess","hike"]},{"id":"spring","title":"Frühling","keys":["tulips","sprout","butterfly","nest"]},{"id":"summer","title":"Sommer","keys":["icecream","melon","bubbles","sunflowers"]},{"id":"autumn","title":"Herbst","keys":["leaves","kite","chestnuts","umbrella"]},{"id":"winter","title":"Winter","keys":["snowman","sled","snowflake","cocoa"]},{"id":"carnival","title":"Fasching","keys":["confetti","masks","magic","costumes"]},{"id":"ost","title":"Ostern","keys":["paintEgg","hunt","bunny","easter"]},{"id":"vacation","title":"Sommerferien","keys":["castle","travel","camping","snorkel"]},{"id":"events","title":"Feste","keys":["schoolstart","birthday","lanterns","christmas"]},{"id":"festival","title":"Jahreswechsel","keys":["cookies","boot","nye","luck"]}]);
 function date(a,b){
  if(!a||!b)return '';
  const [y,m,d]=a.split('-').map(Number),[z,n,e]=b.split('-').map(Number);
  const months=['','Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
  const last=e+'. '+months[n]+' '+z;
  return a===b?last:d+'.'+(m===n&&y===z?'':' '+months[m]+(y===z?'':' '+y))+' bis '+last;
 }

let fontFile,boldFile;
async function drawPage(pdf,model,cache={}) {
  const lib=PDFLib,{PDFName,PDFObjectCopier,PDFDocument,PDFHexString,rgb,grayscale}=lib;
  const W=595.276,H=841.89,page=pdf.addPage([W,H]);
  const mono=model.design!=='modern'||!model.color;
  const fontData=art.font;
  if(!fontFile)fontFile=PDFDocument.load(fontData.bytes,{updateMetadata:false});
  const source=await fontFile;
  const table=source.getPage(0).node.Resources().lookup(PDFName.of('Font'));
  const copier=cache.regular??=PDFObjectCopier.for(source.context,pdf.context),used=new Map();
  function use(idx){
   if(!used.has(idx)){
    const id=PDFName.of('Andika'+idx);
    const entry=table.get(PDFName.of('F2+'+idx));
    page.node.setFontDictionary(id,copier.copy(entry));used.set(idx,id);
   }
   return used.get(idx);
  }
  const glyph=ch=>fontData.glyphs[ch]||fontData.glyphs['?'];
  const missing=new Set();
  const norm=t=>Array.from(String(t??'').normalize('NFC').replace(/[\s\u00a0]+/gu,' ').trim(),ch=>{
    if(fontData.glyphs[ch])return ch;
    const substitute=({'–':'–','—':'–','‑':'-','−':'-','‐':'-','→':'->','✓':'OK','…':'...','\u200b':'','\ufeff':''})[ch];
    if(substitute!==undefined && [...substitute].every(c=>fontData.glyphs[c]))return substitute;
    missing.add(ch);return '?';
  }).join('');
  const width=(t,sz)=>Array.from(t).reduce((sum,c)=>sum+glyph(c)[2],0)*sz/1000;
  const color=(hex,g)=>mono?grayscale(g):rgb(...hex.match(/../g).map(v=>parseInt(v,16)/255));
  const ink=color('172b42',.09),body=color('1c2a3d',.08),muted=color('4b6376',.29),lineCol=color('b9c9d1',.71),
  border=color('7892a1',.41),teal=color('148b8a',.26),sun=color('ffcf5d',.76),white=color('ffffff',1);
  const cols=[['d6f2ee','77d2c5','116361'],['ffe5d9','ffab88','8a4224'],['fff1c0','ffd662','755111']].map(([a,b,c])=>[color(a,.93),color(b,.8),color(c,.16)]);
  const curve=(d,x,y,fill,fstroke,strokeWidth=1,scale=1,extra={})=>{
   const style={x,y:H-y,scale,borderWidth:strokeWidth,borderLineCap:lib.LineCapStyle.Round,...extra};
   if(fill)style.color=fill;
   if(fstroke)style.borderColor=fstroke;
   page.pushOperators(lib.pushGraphicsState(),lib.setLineJoin(1));
   page.drawSvgPath(d,style);page.pushOperators(lib.popGraphicsState());
  };
  function line(a,b,c,d,stroke=border,w=.8){
   page.drawLine({start:{x:a,y:H-b},end:{x:c,y:H-d},thickness:w,color:stroke,lineCap:lib.LineCapStyle.Round});
  }
  function box(x,y,w,h,r,fill,stroke,sw=1){
   curve('M '+r+' 0 H '+(w-r)+' Q '+w+' 0 '+w+' '+r+' V '+(h-r)+' Q '+w+' '+h+' '+(w-r)+' '+h+' H '+r+' Q 0 '+h+' 0 '+(h-r)+' V '+r+' Q 0 0 '+r+' 0 Z',x,y,fill,stroke,sw);
  }
  function dot(x,y,r,fill,stroke,sw=1){
   const f={x,y:H-y,size:r,borderWidth:stroke?sw:0};if(fill)f.color=fill;if(stroke)f.borderColor=stroke;page.drawCircle(f);
  }
  function text(raw,x,y,sz,clr=ink,weight=0,max=550,align='left'){
   const t=norm(raw); if(!t)return 0;
   const size=Math.min(sz,max*1000/Math.max(1,width(t,1000)));
   const tw=width(t,size);if(align==='center')x-=tw/2;if(align==='right')x-=tw;
   const ops=[lib.pushGraphicsState(),lib.setFillingColor(clr),lib.setStrokingColor(clr),lib.setLineJoin(1),lib.setLineWidth(weight*size),
      lib.beginText(),lib.setTextRenderingMode(weight?2:0),lib.setTextMatrix(1,0,0,1,x,H-y)];
   let current=null,run='';
   const add=()=>{if(run)ops.push(lib.setFontAndSize(use(current),size),lib.showText(PDFHexString.of(run)));};
   for(const ch of t){
    const [idx,code]=glyph(ch);if(idx!==current){add();current=idx;run='';}
    run+=code.toString(16).padStart(2,'0');
   }
   add();ops.push(lib.endText(),lib.popGraphicsState());page.pushOperators(...ops);
   return tw;
  }
  function rowsOf(raw,w,normal,small){
   const t=norm(raw);
   if(width(t,normal)<=w)return [t];
   if(width(t,normal-1.6)<=w)return [t];
   const chars=Array.from(t),options=[];
   for(let i=1;i<chars.length;i++){
    const a=chars.slice(0,i).join('').trim(),b=chars.slice(i).join('').trim();
    if(!a||!b)continue;
    const wa=width(a,small),wb=width(b,small),bound=Math.max(wa,wb);
    let cost=bound;
    if(chars[i-1]!==' '&&chars[i]!==' '&&chars[i-1]!=='-')cost+=w*.82;
    if(/^\+ |^und /.test(b)&&bound<=w)cost-=w*.14;
    if(wa<wb*.47)cost+=w*.08;
    if(bound>w)cost+=1.8*(bound-w);
    options.push({a,b,cost});
   }
   const best=options.sort((a,b)=>a.cost-b.cost)[0];return best?[best.a,best.b]:[t];
  }
  function lines(raw,x,y,max,sz,sm,gap,clr){
   const arr=rowsOf(raw,max,sz,sm);
   const fit=Math.min(arr.length===1?sz:sm,...arr.map(s=>max*1000/Math.max(1,width(s,1000))));
   arr.forEach((s,i)=>text(s,x,y+.34*fit+(i-(arr.length-1)/2)*gap,fit,clr,0,max));
  }
  function book(cx,cy,s,fill,stroke=ink,sw=1.35){
   const x=cx-12*s,y=cy-12*s;
   curve('M 1 5 Q 6 3.2 12 6 Q 17 3 23 5 L 23 20 Q 17 18 12 21 Q 6 18 1 20 Z',x,y,fill,stroke,sw,s);
   curve('M 3 2.8 Q 7 2 12 5.2 Q 17 2 21 2.8 V 17.5 Q 16 17 12 20 Q 8 17 3 17.5 Z',x,y,white,stroke,sw,s);
   curve('M12 5.4 V19 M5.8 7 L9.5 8.1 M5.8 10.1 L9.5 11.2 M14.8 8 L18.4 6.9 M14.8 11.2 L18.4 10.1',x,y,null,stroke,sw*.82,s);
  }
  function dice(cx,cy,tint){
   const x=cx-12,y=cy-12;
   curve('M1 7 L3 2 Q4 .5 6 1 L15 4 Q17 4.7 16 7 L13 16 Q12.5 18 10 17 L1 14 Q-1 13 0 10 Z',x,y,tint,ink,1.3);
   dot(x+5,y+5,1.15,ink);dot(x+4,y+11,1.15,ink);dot(x+11.5,y+6.6,1.1,ink);
   curve('M8 11 Q7.7 9 10 8.5 L19 7 Q21.3 6.5 21.8 9 L23.5 18.8 Q24 21 21.6 21.5 L12 23 Q10.1 23.4 9.5 21 Z',x,y,white,ink,1.35);
   for(const [a,b] of [[11.7,12.1],[18.6,11.1],[15.8,15.2],[12.9,19.1],[19.9,18]])dot(x+a,y+b,1.18,ink);
  }
  function star(cx,cy,tint){
   curve('M11 1.4 Q12 -.8 13.2 1.3 L16.2 7.3 L22.4 8 Q25.4 8.6 23.1 10.9 L18.4 15.3 L19.8 21.4 Q20.2 24.3 17.6 22.8 L12 19.8 L6.2 23 Q3.8 24 4.3 21.4 L5.3 15.4 L.9 11 Q-1 8.7 1.3 8.3 L8 7.3 Z',cx-12,cy-12,tint,ink,1.3);
   dot(cx-3,cy-.5,.82,ink);dot(cx+3,cy-.5,.82,ink);
   curve('M0 0 Q1.6 2 3.3 0',cx-1.6,cy+2,null,ink,1.05);
  }
   if(!boldFile)boldFile=PDFDocument.load(art.school.font.bytes,{updateMetadata:false});
   const boldSource=await boldFile;
   const boldTable=boldSource.getPage(0).node.Resources().lookup(PDFName.of('Font'));
   const boldCopier=cache.bold??=PDFObjectCopier.for(boldSource.context,pdf.context);
   const boldUsed=new Map(),map=art.school.font.glyphs;
   function title(raw,x,y,sz,max,clr){
    const t=norm(raw);
    if(!t)return 0;
    if(!Array.from(t).every(ch=>map[ch]))return text(t,x,y,sz,clr,.046,max);
    const per=Array.from(t).reduce((sum,ch)=>sum+map[ch][2],0)/1000;
    const size=Math.min(sz,max/Math.max(.001,per));
    const ops=[lib.pushGraphicsState(),lib.setFillingColor(clr),lib.beginText(),lib.setTextRenderingMode(0),
       lib.setTextMatrix(1,0,0,1,x,H-y)];
    let last=-1,run='';
    function emit(){
     if(!run)return;
     if(!boldUsed.has(last)){
      const key=PDFName.of('Poppins'+last);
      page.node.setFontDictionary(key,boldCopier.copy(boldTable.get(PDFName.of('F2+'+last))));
      boldUsed.set(last,key);
     }
     ops.push(lib.setFontAndSize(boldUsed.get(last),size),lib.showText(PDFHexString.of(run)));
    }
    for(const ch of t){
     const [idx,code]=map[ch];
     if(idx!==last){emit();last=idx;run='';}
     run+=code.toString(16).padStart(2,'0');
    }
    emit();ops.push(lib.endText(),lib.popGraphicsState());page.pushOperators(...ops);
    return per*size;
   }
