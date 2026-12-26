// build_street_fit.js — fits the drawn streets between the real buildings.
// Why (2026-12-26, アニキ: 「道路から建物がはみ出てないかチェック」): the map data (OSM) has a street's centre line
// but no width, so every class was drawn at one width. The narrow streets between the big ones
// came out wider than the gap between the real buildings (PLATEAU survey), and the walls stood on the asphalt.
// The buildings are measured, the width was a guess: so the street gives way, never the building.
//   1. street corners move a little (at most 2.5 m, shared by every street that meets there) so the line runs mid-gap
//   2. each stretch is drawn as wide as the class says, or as wide as the gap allows
// Stretches that run under a real building (viaducts, passages) are left alone.
// Output: dist/underground/street_fit.json, read by underground.js (fitStreets) and tools/street.js.
//   node tools/build_street_fit.js
const fs=require('fs'),path=require('path'),GD=require('./ground_data');
const ROOT=path.join(__dirname,'..'),{street:W}=require('./street');
const city=JSON.parse(fs.readFileSync(path.join(ROOT,'dist/sky/city2.json')));
const O=2200,R=0.25,N=O*2/R,M=new Uint8Array(N*N),ix=v=>Math.round((v+O)/R);
// 1 = building, 2 = something small (kiosk, subway entrance hut, up to 60 m2): it stands on the sidewalk, never on the asphalt
const SMALL=60,put=(i,j,v)=>{const k=j*N+i;if(M[k]!==1)M[k]=v;};
GD.readPlateau().roofs.forEach(r=>{if(r.h<=3)return;let ar=0;r.tris.forEach(t=>{ar+=Math.abs((t[2]-t[0])*(t[5]-t[1])-(t[4]-t[0])*(t[3]-t[1]))/2;});const v=ar<SMALL?2:1;
 r.tris.forEach(t=>{for(let i=Math.max(0,ix(Math.min(t[0],t[2],t[4])));i<=Math.min(N-1,ix(Math.max(t[0],t[2],t[4])));i++)for(let j=Math.max(0,ix(Math.min(t[1],t[3],t[5])));j<=Math.min(N-1,ix(Math.max(t[1],t[3],t[5])));j++)
 if(M[j*N+i]!==1&&GD.inTri(t,i*R-O,j*R-O))put(i,j,v);});});
[...city.buildings,...GD.fill()].forEach(b=>{const p=b.p;if(!p||p.length<3)return;const X=p.map(q=>q[0]),Z=p.map(q=>q[1]),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z);if(x0<-O+1||x1>O-1||z0<-O+1||z1>O-1)return;const v=Math.abs(GD.area(p))<SMALL?2:1;
 for(let i=ix(x0);i<=ix(x1);i++)for(let j=ix(z0);j<=ix(z1);j++)if(M[j*N+i]!==1&&GD.inPoly(p,i*R-O,j*R-O))put(i,j,v);});
// 3 = park (OSM): the asphalt stops at its edge
(city.green||[]).forEach(p=>{const X=p.map(q=>q[0]),Z=p.map(q=>q[1]),x0=Math.max(-O+1,Math.min(...X)),x1=Math.min(O-1,Math.max(...X)),z0=Math.max(-O+1,Math.min(...Z)),z1=Math.min(O-1,Math.max(...Z));
 for(let i=ix(x0);i<=ix(x1);i++)for(let j=ix(z0);j<=ix(z1);j++)if(!M[j*N+i]&&GD.inPoly(p,i*R-O,j*R-O))M[j*N+i]=3;});
const at=(x,z)=>x>-O&&x<O&&z>-O&&z<O?M[ix(z)*N+ix(x)]:0;
const MAX=16,inArea=(x,z)=>x>-1900&&x<1300&&z>-1700&&z<2100;
// clearance on both sides of the line, every metre: l, r to a building; la, ra to anything. Where the line itself
// runs under a building (viaduct, passage) there is nothing to measure.
function scan(a,b){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,o={l:[],r:[],la:[],ra:[],lp:[],rp:[],under:0,nx,nz}; // lp, rp: to a park
 for(let d=Math.min(1,L/2);d<L;d+=1){const x=a[0]+(b[0]-a[0])*d/L,z=a[1]+(b[1]-a[1])*d/L;if(!inArea(x,z))continue;const own=at(x,z);if(own===1){o.under++;continue;}
  for(const [s,B,A,G] of [[1,o.l,o.la,o.lp],[-1,o.r,o.ra,o.rp]]){let q=R,any=0,pk=0;for(;q<MAX;q+=R){const v=at(x+nx*q*s,z+nz*q*s);if(v===2&&!any)any=q;if(v===3&&own!==3&&!pk)pk=q;if(v===1)break;}B.push(q-R/2);A.push(any?any-R/2:q);G.push(pk?pk-R/2:q);}}
 return o;}
const pct=(v,p)=>{const s=v.slice().sort((a,b)=>a-b);return s[Math.min(s.length-1,Math.floor(s.length*p))];};
const key=p=>Math.round(p[0]*10)+','+Math.round(p[1]*10);
// 1. where should each corner go
const node={};const E=[];
city.roads.forEach((r,ri)=>{for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i];if(key(a)===key(b))continue;const s=scan(a,b);const h=W.half(r);
 for(const q of [a,b])node[key(q)]=node[key(q)]||{d:[0,0],e:[]};
 if(!s.l.length)continue;const cl=pct(s.l,.05),cr=pct(s.r,.05);let lo=h.walk-cr,hi=cl-h.walk; // shift along +normal (l side) must lie in [lo,hi]
 if(lo>hi)lo=hi=(lo+hi)/2;lo=Math.max(-2.5,Math.min(2.5,lo));hi=Math.max(-2.5,Math.min(2.5,hi));
 if(r.c==='trunk')lo=hi=0; // the avenues stay: tram, median and trees are laid out along them
 const e={n:[s.nx,s.nz],lo,hi,w:Math.min(1,s.l.length/20)};E.push(e);node[key(a)].e.push(e);node[key(b)].e.push(e);}});
for(let k=0;k<60;k++)for(const q in node){const nd=node[q];for(const e of nd.e){const c=nd.d[0]*e.n[0]+nd.d[1]*e.n[1],t=Math.max(e.lo,Math.min(e.hi,c)),g=(t-c)*0.5*e.w;nd.d[0]+=e.n[0]*g;nd.d[1]+=e.n[1]*g;}
 const m=Math.hypot(...nd.d);if(m>2.5){nd.d[0]*=2.5/m;nd.d[1]*=2.5/m;}}
const moved={};for(const q in node){const d=node[q].d;if(Math.hypot(...d)>=0.15)moved[q]=[+d[0].toFixed(1),+d[1].toFixed(1)];}
const P=city.roads.map(r=>r.p.map(p=>{const d=moved[key(p)];return d?[p[0]+d[0],p[1]+d[1]]:p;}));
// 2. half widths, each side by itself (an avenue drawn as two one-way streets gives way on its outer side only):
// per stretch, then the smaller of the two neighbours at each corner
// Ekimae-dori (two one-way lines 5.5 m either side of the median): kerb 10.9 m from the middle, the whole way.
// The subway entrance huts and the pavement of the 36 m street start there.
const EKI=[[-116,-835],[-101,-750],[-92,-700],[-73,-600],[-45,-450],[-17,-300],[2,-200],[21,-100],[40,0],[59,100],[76,200],[95,300],[106,360]];
const onEki=(a,b)=>{const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;if(Math.abs(b[1]-a[1])<Math.abs(b[0]-a[0]))return false;for(let i=1;i<EKI.length;i++){const p=EKI[i-1],q=EKI[i];if(z<p[1]||z>q[1])continue;return Math.abs(x-p[0]-(q[0]-p[0])*(z-p[1])/(q[1]-p[1]))<9;}return false;};
const w={};let narrow=0,seg=0,under=0,tight=0;
city.roads.forEach((r,ri)=>{const h=W.half(r),A=[[],[]],S=[[],[]];for(let i=1;i<P[ri].length;i++){seg++;const c=key(P[ri][i-1])===key(P[ri][i])?{l:[]}:scan(P[ri][i-1],P[ri][i]);let nr=0,tg=0;
  if(c.under)under++;for(const k of [0,1]){let a=h.asphalt,s=h.walk;if(c.l.length){const m=pct(k?c.r:c.l,.05),q=pct(k?c.ra:c.la,.3)-0.4;
    if(m<s){nr=1;s=Math.max(1.5,m);if(m<1.5)tg=1;}a=Math.min(a,Math.max(1.3,s<h.walk?(s<6?s*0.85:s-2):a),Math.max(h.asphalt*0.65,q),Math.max(3,pct(k?c.rp:c.lp,.1)-0.2));}
   if((r.c==='trunk'||r.c==='primary')&&onEki(P[ri][i-1],P[ri][i]))a=k?5.4:h.asphalt;
   A[k].push(a);S[k].push(s);}narrow+=nr;tight+=tg;}
 const v=(L,i)=>Math.round(Math.min(i>0?L[i-1]:1e9,i<L.length?L[i]:1e9)*10),all=[A[0],A[1],S[0],S[1]].map(L=>r.p.map((p,i)=>v(L,i)));
 if(all[0].concat(all[1]).some(q=>q<Math.round(h.asphalt*10))||all[2].concat(all[3]).some(q=>q<Math.round(h.walk*10)))w[ri]=all;});
const out={note:'made by tools/build_street_fit.js: corner shifts (key = x*10,z*10) and half widths in decimetres per corner [asphalt left, asphalt right, with sidewalk left, right]',roads:city.roads.length,move:moved,w};
fs.writeFileSync(path.join(ROOT,'dist/underground/street_fit.json'),JSON.stringify(out));
console.log(`streets ${city.roads.length}, stretches ${seg}: narrowed ${narrow}, under a building ${under}, gap under 3 m ${tight}; corners ${Object.keys(node).length}, moved ${Object.keys(moved).length}`);
