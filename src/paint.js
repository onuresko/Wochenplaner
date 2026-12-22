
 const hits=[],p=model,D=dimensions(p);
 function hit(x,y,w,h,key,label,action='field'){
   hits.push({x,y,w,h,key,label,action});
 }
 const school=p.design==='school',classic=p.design==='classic';
 const edge=mono?grayscale(.21):border;
 const sprites=cache.sprites??=new Map();
 async function picture(key,cx,cy,mw,mh){
  if(key==='none')return;
  if(!sprites.has(key)){
   const src=art.animals[key]??art.drawings[key];
   sprites.set(key,await pdf.embedJpg(mono?src.mono:src.color));
  }
  const img=sprites.get(key),s=Math.min(mw/img.width,mh/img.height);
  page.drawImage(img,{x:cx-img.width*s/2,y:H-cy-img.height*s/2,width:img.width*s,height:img.height*s});
 }
 if(school){
   const [w,h,data]=art.images[p.motif],f=Math.min(197/w,108/h);
   const img=pdf.context.stream(Uint8Array.from(atob(data),c=>c.charCodeAt(0)),{Type:'XObject',Subtype:'Image',ColorSpace:'DeviceGray',Width:w,Height:h,BitsPerComponent:8,Filter:'FlateDecode'});
   const id=PDFName.of('Motiv');
   page.node.setXObject(id,pdf.context.register(img));
   page.pushOperators(lib.pushGraphicsState(),lib.concatTransformationMatrix(w*f,0,0,h*f,467-w*f/2,H-68-h*f/2),lib.drawObject(id),lib.popGraphicsState());
   hit(363,9,205,116,'motif','Motiv auswählen','gallery');
 }else if(!classic){
   if(p.animal!=='none')await picture(p.animal,477,66,182,113);
   else {
    curve('M0 11 L101 0 L70 47 L45 31 L33 43 L32 26 Z',438,41,white,ink,1.7);
    curve('M0 11 L32 26 L101 0 Z M33 43 L45 31 L101 0 Z',438,41,cols[0][0],ink,1.35);
    curve('M32 26 L33 43 L45 31 L101 0 Z',438,41,cols[0][1],ink,1.45);
    curve('M0 17 Q18 -7 33 8 Q45 20 33 23 Q19 24 31 7 Q39 -2 57 9',376,68,null,muted,1.2,1,{borderDashArray:[3,4]});
    star(532,87,sun);
   }
   hit(382,8,187,116,'animal','Klassentier auswählen · '+animalLabels[p.animal],'animals');
 }
 const maxTitle=classic?522:303;
 const t=p.heading.trim()||'Wochenplan';
 const len=title(t,30,classic?51:57,classic?35:43,maxTitle,mono?grayscale(.015):ink);
 if(!classic){
    curve('M0 11 L5 0 M7 14 L17 7 M10 21 L21 21',len+34,19,null,mono?grayscale(.02):teal,2.9);
    if(!school&&len>88)curve('M0 4 Q25 -1 62 3',30+len-62,63,null,sun,2.4);
 }
 hit(26,12,maxTitle+25,classic?46:51,'heading','Titel');
 let y=classic?80:85;
 if(!classic){
   box(32,y-12,15,13,2.2,white,edge,1.3);
   line(33,y-8,46,y-8,edge,1.2);
   for(const a of [36,43])line(a,y-14,a,y-11,edge,1.4);
   for(const a of [36,39.6,43.2])dot(a,y-4,.88,edge);
 }
 text(date(p.start,p.end),classic?30:56,y,classic?14:15,ink,.021,classic?232:292);
 hit(27,y-17,classic?230:323,22,'dates','Zeitraum ändern','dates');
 y=classic?80:111;
 const moreClass=Math.min(classic?62:68,Math.max(0,width(norm(p.group),12)-(classic?54:69)));
 const xn=classic?271:31, xe=(classic?455:216)-moreClass, xc=(classic?465:229)-moreClass,xe2=classic?567:347;
 text('Name',xn,y,12.6,ink,.021);line(xn+40,y+2,xe,y+2,muted,.82);text(p.name,xn+44,y-2,13.3,body,0,xe-xn-47);
 text('Klasse',xc,y,12.6,ink,.021);line(xc+44,y+2,xe2,y+2,muted,.82);text(p.group,xc+47,y-2,13.1,body,0,xe2-xc-48);
 hit(xn-2,y-19,xe-xn+4,25,'name','Name');
 hit(xc-3,y-19,xe2-xc+6,25,'group','Klasse');
 const {bar,height:rh,left,cols:keys,bounds}=D;
 const x=26,w=W-x*2;
 let top=D.start,no=0;
 const smallFields=new Set();
 if(width(norm(p.group),9)>xe2-xc-48)smallFields.add('Klasse');
 if(width(norm(p.name),9)>xe-xn-47)smallFields.add('Name');
 function write(raw,x,mid,limit,normal,sm,gap,label,kind='task'){
   const parts=raw.trim().split(/\r?\n/);
   const arr=parts.length===1?rowsOf(raw,limit,normal,sm):[norm(parts[0]),norm(parts.slice(1).join(' '))];
   const sz=Math.min(arr.length>1?sm:normal,...arr.map(s=>limit*1000/Math.max(1,width(s,1000))));
   if(sz<9)smallFields.add(label);
   arr.forEach((s,i)=>text(s,x,mid+(kind==='note'?i*gap:(i-(arr.length-1)/2)*gap)+.34*sz,sz,body,0,limit));
 }
 for(const [si,section] of p.sections.entries()){
  const [pale,tint,accent]=cols[si%3],h=bar+section.rows.length*rh,r=classic?0:6;
  curve('M0 '+r+' Q0 0 '+r+' 0 H'+(w-r)+' Q'+w+' 0 '+w+' '+r+' V'+bar+' H0 Z',x,top,pale,null,0);
  box(x,top,w,h,r,null,edge,.88);
  const mid=top+bar/2;
  switch(section.badge){
   case 'book':book(44,mid,.82,tint);break;
   case 'star':star(44,mid,tint);break;
   case 'dice':dice(44,mid,tint);break;
   case 'pen':await picture('pen',44,mid,22,20);break;
  }
  const sx=section.badge==='none'?36:63;
  title(section.title,sx,mid+5.6,15.2,left-sx-8,ink);
  const sk='sections.'+si;
  hit(x,top,34,bar,sk+'.badge','Fachsymbol ändern','pick');
  hit(60,top,left-60,bar,sk+'.title','Überschrift '+(si+1));
  for(const key of keys){
    const c=bounds[key];
    line(c.x,top+.3,c.x,top+h-.3,mono?grayscale(.41):lineCol,.63);
    const label=p.col[key].title,wr=width(norm(label),10.5);
    if(wr>1.17*(c.w-6)&&label.trim().includes(' ')){
      rowsOf(label,c.w-6,11.8,9).forEach((a,i)=>text(a,c.cx,mid-2+i*10,9,ink,.027,c.w-6,'center'));
    }else text(label,c.cx,mid+3.8,10.6,ink,.027,c.w-5,'center');
    hit(c.x,top,c.w,bar,'col.'+key+'.title','Spalte '+colNames[key],'columns');
  }
  line(x,top+bar,x+w,top+bar,edge,.77);
  for(const [ri,item] of section.rows.entries()){
    const yy=top+bar+ri*rh,cy=yy+rh/2,base=sk+'.rows.'+ri;
    no++;
    if(ri)page.drawLine({start:{x:x+5,y:H-yy},end:{x:x+w-5,y:H-yy},thickness:.59,color:mono?grayscale(.48):lineCol,dashArray:classic?undefined:[3,2.3]});
    text(String(no),45,cy+4,11.7,accent,.028,22,'center');
    const fs=Math.min(13.55,rh*.52);
    write(item.text,64,cy,left-73,fs,Math.min(11.9,rh*.39),Math.min(14,rh*.46),'Aufgabe '+no);
    hit(x,yy,left-x,rh,base+'.text','Aufgabe '+no);
    for(const key of keys){
      const c=bounds[key],cx=c.cx;
      if(key==='mat'||key==='how'){
        await picture(item[key],cx,cy,key==='mat'?29:40,Math.min(key==='mat'?22:25,rh-4));
        hit(c.x,yy,c.w,rh,base+'.'+key,colNames[key]+' für Aufgabe '+no,'pick');
      }else if(key==='teacher'){
        line(cx-23,cy+Math.min(8,rh/4),cx+23,cy+Math.min(8,rh/4),muted,.75);
        hit(c.x,yy,c.w,rh,'col.teacher.title','Spalte für das Lehrerkürzel','columns');
      }else{
        const q=Math.min(16,rh*.64);
        box(cx-q/2,cy-q/2,q,q,classic?0:2,white,edge,1);
        if(item[key])curve('M0 5 L4 9 L12 0',cx-q*.38,cy-q*.3,null,ink,1.9,q/16);
        hit(c.x,yy,c.w,rh,base+'.'+key,'Aufgabe '+no+' · '+colNames[key],'check');
      }
    }
  }
  top+=h+D.gap;
 }
 const ny=D.noteY,nn=D.notes.length;
 for(const [i,k] of D.notes.entries()){
    const obj=p.notes[k],nw=(w-(nn-1)*18)/nn,nx=x+i*(nw+18);
    box(nx+1,ny+6,17,12,1.8,white,ink,1.15);
    curve('M 0 0 L 8.5 6 L17 0',nx+1,ny+7,null,ink,1);
    text(obj.title,nx+25,ny+17,13,ink,.028,nw-25);
    for(const n of [42,65])line(nx,ny+n,nx+nw,ny+n,mono?grayscale(.49):border,.7);
    if(obj.text.trim())write(obj.text,nx+2,ny+32,nw-4,12.6,12.1,23,obj.title||'Bemerkung','note');
    hit(nx,ny,nw,23,'notes.'+k+'.title','Überschrift der Bemerkung','footer');
    hit(nx,ny+23,nw,47,'notes.'+k+'.text',obj.title||'Bemerkung');
 }
 const ns=D.signs.length;
 for(const [i,k] of D.signs.entries()){
   const sw=(w-(ns-1)*18)/ns,sx=x+i*(sw+18);
   if(ns===1){
    const tw=text(p.signs[k].title,sx,815,11.8,ink,.017,300);
    line(sx+tw+8,817,sx+sw,817,edge,.85);
   }else{
    line(sx,809,sx+sw,809,edge,.76);
    text(p.signs[k].title,sx,822,10.25,ink,.009,sw);
   }
   hit(sx,795,sw,30,'signs.'+k+'.title','Unterschrift anpassen','footer');
 }
 return {hits,missing:Array.from(missing),small:[...smallFields]};

}
