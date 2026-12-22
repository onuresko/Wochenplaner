const MS_WEEK=604800000,toIsoUTC=d=>d.toISOString().slice(0,10);
function mondayOfIsoWeek(year,week){const jan4=new Date(Date.UTC(year,0,4));const offset=(jan4.getUTCDay()+6)%7;return new Date(jan4.getTime()+((week-1)*7-offset)*86400000);}
function weeksInIsoYear(year){return Math.round((mondayOfIsoWeek(year+1,1)-mondayOfIsoWeek(year,1))/MS_WEEK);}
const wpDayMs=86400000;
// Ferientermine des Landes, ohne bewegliche Ferientage.
// https://km.baden-wuerttemberg.de/de/service/ferien
const wpBreaks=[
 ['2025-07-31','2025-09-13','Sommerferien'],['2025-10-27','2025-10-31','Herbstferien'],['2025-12-22','2026-01-05','Weihnachtsferien'],
 ['2026-03-30','2026-04-10','Osterferien'],['2026-05-26','2026-06-05','Pfingstferien'],
 ['2026-07-30','2026-09-12','Sommerferien'],['2026-10-26','2026-10-30','Herbstferien'],['2026-12-23','2027-01-09','Weihnachtsferien'],
 ['2027-03-25','2027-03-25','Gründonnerstag'],['2027-03-30','2027-04-03','Osterferien'],['2027-05-18','2027-05-29','Pfingstferien'],
 ['2027-07-29','2027-09-11','Sommerferien'],['2027-11-02','2027-11-06','Herbstferien'],['2027-12-23','2028-01-08','Weihnachtsferien'],
 ['2028-04-13','2028-04-13','Gründonnerstag'],['2028-04-18','2028-04-22','Osterferien'],['2028-06-06','2028-06-17','Pfingstferien'],
 ['2028-07-27','2028-09-09','Sommerferien'],['2028-10-30','2028-11-03','Herbstferien'],['2028-12-23','2029-01-05','Weihnachtsferien'],
 ['2029-03-26','2029-04-07','Osterferien'],['2029-05-22','2029-06-01','Pfingstferien'],['2029-07-26','2029-09-08','Sommerferien'],
 ['2029-10-29','2029-11-02','Herbstferien'],['2029-12-22','2030-01-05','Weihnachtsferien'],['2030-04-15','2030-04-26','Osterferien'],['2030-06-11','2030-06-21','Pfingstferien'],
 ['2030-07-25','2030-09-07','Sommerferien']
];
function wpEaster(year){
 const f=Math.floor,a=year%19,b=f(year/100),c=year%100,d=f(b/4),e=b%4,g=f((b-f((b+8)/25)+1)/3);
 const h=(19*a+b-d-g+15)%30,l=(32+2*e+2*f(c/4)-h-c%4)%7,m=f((a+11*h+22*l)/451),u=h+l-7*m+114;
 return Date.UTC(year,f(u/31)-1,1+u%31);
}
function wpClosure(time,bw){
 if(!bw)return "";
 const day=new Date(time),iso=toIsoUTC(day),year=day.getUTCFullYear(),md=iso.slice(5);
 const span=wpBreaks.find(([a,b])=>iso>=a&&iso<=b);
 if(span)return span[2];
 const fixed={'01-01':'Neujahr','01-06':'Heilige Drei Könige','05-01':'Tag der Arbeit','10-03':'Tag der Deutschen Einheit','11-01':'Allerheiligen','12-25':'Weihnachten','12-26':'Weihnachten'};
 const flex={'-2':'Karfreitag',1:'Ostermontag',39:'Christi Himmelfahrt',50:'Pfingstmontag',60:'Fronleichnam'};
 if(md==='10-31'&&year>=2025&&year<=2029&&year!==2027)return 'Reformationstag';
 return fixed[md]||flex[(time-wpEaster(year))/wpDayMs]||'';
}
function wpWeekKey(p){return p.year+'-W'+String(p.week).padStart(2,'0');}
function wpSchoolWeek(p,bw=true){
 const time=mondayOfIsoWeek(p.year,p.week).getTime(),mon=toIsoUTC(new Date(time)),fri=toIsoUTC(new Date(time+4*wpDayMs));
 const labels=Array.from({length:5},(_,i)=>wpClosure(time+i*wpDayMs,bw));
 return {mon,fri,labels,days:[0,1,2,3,4].filter(i=>!labels[i])};
}
const wpArtYears=new Map();
function wpArtSchedule(y,bw=true){
 const cacheId=(bw?"bw-":"season-")+y;
 if(wpArtYears.has(cacheId))return wpArtYears.get(cacheId);
 const n=weeksInIsoYear(y),monday=+mondayOfIsoWeek(y,1),order=Array(n).fill(null);
 const slot=t=>Math.max(0,Math.min(n-1,Math.floor((t-monday)/MS_WEEK)));
 const date=(month,day)=>slot(Date.UTC(y,month-1,day));
 // Zuerst Anlässe mit einem bestimmten Datum. Freie Wochen bekommen die übrigen Motive.
 const assign=(index,key,dir=1)=>{
  index=Math.max(0,Math.min(n-1,index));
  for(let d=0;d<n;d++){
   for(const at of [index+dir*d,index-dir*d]){
    if(at>=0&&at<n&&!order[at]){order[at]=key;return;}
   }
  }
 };
 const holiday=(i)=>!wpSchoolWeek({year:y,week:i+1},bw).days.length;
 const previousSchool=i=>{while(i>0&&holiday(i))i--;return i;};
 const nextSchool=i=>{while(i<n-1&&holiday(i))i++;return i;};
 const first=nextSchool(date(1,7)),easter=wpEaster(y),carnival=slot(easter-48*wpDayMs),egg=previousSchool(slot(easter));
 const summer=bw&&wpBreaks.find(([a,b,label])=>label==='Sommerferien'&&a.startsWith(y+'-'));
 const back=summer?slot(Date.parse(summer[1]+'T00:00:00Z')+2*wpDayMs):date(9,12);
 const last=summer?slot(Date.parse(summer[0]+'T00:00:00Z')-wpDayMs):date(7,25);
 const xmas=previousSchool(date(12,22));
 assign(n-1,'nye');assign(first,'luck');
 assign(back,'schoolstart');assign(last,'travel');assign(last-1,'castle',-1);
 assign(xmas,'christmas',-1);assign(date(12,6),'boot');assign(xmas-1,'cookies',-1);
 assign(date(11,11),'lanterns');
 assign(carnival-1,'confetti',-1);assign(carnival,'masks');assign(carnival-2,'costumes',-1);assign(date(10,22),'magic',-1);
 assign(egg,'easter');assign(egg-1,'paintEgg',-1);assign(egg-2,'bunny',-1);assign(egg+1,'hunt');
 // Die Winterbilder, Naturbeobachtungen und Sommeraktivitäten liegen in ihrer Jahreszeit.
 assign(date(1,12),'snowman');assign(date(1,25),'sled');assign(date(2,18),'snowflake');
 assign(date(12,10),'cocoa');assign(date(3,12),'sprout',-1);assign(date(3,29),'tulips');
 assign(date(4,23),'nest');assign(date(5,12),'butterfly');
 assign(date(6,11),'bubbles');assign(date(6,28),'icecream');assign(date(7,12),'melon');assign(date(8,24),'sunflowers');
 assign(last+1,'snorkel');assign(last+2,'camping');
 assign(date(10,4),'chestnuts');assign(date(10,18),'leaves');assign(date(10,26),'kite');assign(date(11,3),'umbrella');
 assign(back+1,'pencil');assign(back+2,'checklist');assign(date(11,19),'reading');
 const teaching=(near,key)=>{
  for(let d=0;d<n;d++){
   for(const at of [near+d,near-d]){
    if(at>=0&&at<n&&!order[at]&&!holiday(at)){order[at]=key;return;}
   }
  }
  assign(near,key);
 };
 teaching(date(5,3),'hike');teaching(date(6,17),'cup');teaching(date(5,31),'football');teaching(date(7,5),'swim');
 teaching(date(1,21),'space');teaching(date(4,8),'basketball');teaching(date(5,24),'plane');
 teaching(date(11,24),'music');
 // Flexible Themen füllen die verbleibenden Plätze. In kurzen Jahren bleibt Geburtstag frei wählbar.
 const others=['lab','robot','loupe','chess','highfive','art','birthday'];
 for(let i=0;i<order.length;i++)if(!order[i])order[i]=others.shift();
 wpArtYears.set(cacheId,order);
 return order;
}
function isoWeekForDate(iso){
 const d=new Date(iso+'T12:00:00Z');if(Number.isNaN(d.getTime()))return null;
 const weekday=(d.getUTCDay()+6)%7;
 const monday=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-weekday));
 // The Thursday determines the ISO week-numbering year.
 const thursday=new Date(monday.getTime()+3*86400000),year=thursday.getUTCFullYear();
 return {year,week:1+Math.round((monday-mondayOfIsoWeek(year,1))/MS_WEEK)};
}
