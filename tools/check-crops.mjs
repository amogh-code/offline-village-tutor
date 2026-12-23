import {PLACES,rainOf,normal,monsoon} from '/home/user/offline-village-tutor/src/rain.js'; import {grow} from '/home/user/offline-village-tutor/src/crop.js'; import fs from 'fs';
const P=n=>PLACES.indexOf(n); console.log(PLACES.length, rainOf(P('Marathwada'),1972), monsoon(normal(P('Marathwada')))|0);
const rows=fs.readFileSync('/tmp/data/crop/crop_yield.csv','utf8').trim().split('\n').slice(1).map(l=>l.split(',').map(s=>s.trim()));
const S={'Maharashtra':['Madhya Maharashtra','Marathwada','Vidarbha'],'Karnataka':['North Interior Karnataka','South Interior Karnataka'],'Gujarat':['Gujarat Region','Saurashtra and Kutch'],'Andhra Pradesh':['Rayalseema','Coastal Andhra Pradesh'],'Telangana':['Telangana'],'Tamil Nadu':['Tamil Nadu'],'Bihar':['Bihar'],'Jharkhand':['Jharkhand'],'Odisha':['Odisha'],'Chhattisgarh':['Chhattisgarh'],'Madhya Pradesh':['West Madhya Pradesh','East Madhya Pradesh'],'Uttar Pradesh':['East Uttar Pradesh','West Uttar Pradesh'],'Haryana':['Haryana and Delhi'],'Punjab':['Punjab']};
for(const s in S) for(const n of S[s]) if(P(n)<0) console.log('missing',n);
const C={Bajra:'millet',Groundnut:'peanut',Rice:'rice',Jowar:'millet'};
function corr(a,b){const n=a.length,ma=a.reduce((x,y)=>x+y)/n,mb=b.reduce((x,y)=>x+y)/n;let sab=0,sa=0,sb=0;for(let i=0;i<n;i++){sab+=(a[i]-ma)*(b[i]-mb);sa+=(a[i]-ma)**2;sb+=(b[i]-mb)**2}return sab/Math.sqrt(sa*sb)}
function detr(y,v){const n=y.length,my=y.reduce((a,b)=>a+b)/n,mv=v.reduce((a,b)=>a+b)/n;let sxy=0,sxx=0;for(let i=0;i<n;i++){sxy+=(y[i]-my)*(v[i]-mv);sxx+=(y[i]-my)**2}const b=sxy/sxx;return v.map((q,i)=>(q-mv-b*(y[i]-my))/(mv+b*(y[i]-my)))}
let all=[];
for(const crop in C) for(const st in S){const pts=rows.filter(r=>r[0]===crop&&r[3]===st&&r[2]==='Kharif'&&+r[1]<=2017).map(r=>({y:+r[1],v:+r[5]/+r[4]}));if(pts.length<14)continue;pts.sort((a,b)=>a.y-b.y);
 const m=pts.map(p=>{const g=S[st].map(n=>rainOf(P(n),p.y)).filter(Boolean).map(r=>grow(C[crop],r));return g.reduce((a,b)=>a+b,0)/g.length});
 const rain=pts.map(p=>{const g=S[st].map(n=>rainOf(P(n),p.y)).filter(Boolean).map(monsoon);return g.reduce((a,b)=>a+b,0)/g.length});
 const d=detr(pts.map(p=>p.y),pts.map(p=>p.v));const c=corr(d,m);all.push([crop,st,pts.length,c,corr(d,rain)]);}
all.sort((a,b)=>b[3]-a[3]);for(const a of all)console.log(a[0].padEnd(10),a[1].padEnd(16),a[2],'model',a[3].toFixed(2),'raw rain',a[4].toFixed(2));
const med=q=>q.sort((a,b)=>a-b)[q.length>>1];console.log('median model',med(all.map(a=>a[3])).toFixed(2),'median raw',med(all.map(a=>a[4])).toFixed(2));
for(const [n,y] of [['Marathwada',1972],['Marathwada',2015],['Marathwada',2016],['West Rajasthan',2002],['West Rajasthan',1918],['Kerala',1924],['Bihar',1966],['Saurashtra and Kutch',1987],['North Interior Karnataka',2003],['Vidarbha',2009]]){const r=rainOf(P(n),y);console.log(n,y,'monsoon',monsoon(r),'of',Math.round(monsoon(normal(P(n)))),['rice','millet','peanut'].map(c=>c+' '+grow(c,r).toFixed(2)).join(' '),'| normal',['rice','millet','peanut'].map(c=>grow(c,normal(P(n))).toFixed(2)).join(' '))}
