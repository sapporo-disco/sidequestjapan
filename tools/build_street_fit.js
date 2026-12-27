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
(async()=>{const {run,intended}=require('./road_over');
const O=2200,R=0.25,N=O*2/R,M=new Uint8Array(N*N),ix=v=>Math.round((v+O)/R);
const OUT=[3532,3763]; // the station's platforms (drawn by hand as a viaduct; the outline stood as a 12 m block across the street under them) 3532: the shops under the tracks west of Nishi 5, a 12 m block where the railway runs (the page draws the viaduct)
// The survey was cut to a box, triangle by triangle: the houses on its edge lost half their roof and walls. The page leaves
// them out (cut = [x0,z0,x1,z1] in metres, whole house), the OSM house stands there instead.
const OSMC=[...city.buildings,...GD.fill()].filter(b=>b.p&&b.p.length>2).map(b=>[0,1].map(k=>b.p.reduce((s,q)=>s+q[k],0)/b.p.length));
const OSMP=[...city.buildings,...GD.fill()].filter((b,i)=>b.p&&b.p.length>2&&i!==3763).map(b=>{const X=b.p.map(q=>q[0]),Z=b.p.map(q=>q[1]);return{p:b.p,b:[Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z)],cx:X.reduce((a,v)=>a+v,0)/X.length};}).filter(o=>o.cx>-1750&&o.cx<950); // the page draws OSM houses only that far east
// Left out only where OSM houses really cover the place (until 2026-12-27 it was enough to be cut in half: some twenty houses that still stand
// were left as empty lots). The others stay, and the page closes their open side (closeEdge in underground.js).
const replaced=T=>{let n=0,h=0;T.forEach(t=>{const x=(t[0]+t[2]+t[4])/3,z=(t[1]+t[3]+t[5])/3,A=Math.abs((t[2]-t[0])*(t[5]-t[1])-(t[4]-t[0])*(t[3]-t[1]))/2;n+=A;if(OSMP.some(o=>x>o.b[0]&&x<o.b[2]&&z>o.b[1]&&z<o.b[3]&&GD.inPoly(o.p,x,z)))h+=A;});return h/n>0.5;};
const PL=GD.readPlateau(),BOX=[-1149,-1199,1149,1099],cut=[],inCut=new Set();{const seen=new Set();PL.roofs.forEach((_,k)=>{if(seen.has(k))return;const g=[k],st=[k];seen.add(k);while(st.length)PL.links[st.pop()].forEach(j=>{if(!seen.has(j)){seen.add(j);g.push(j);st.push(j);}});
 const b=[1e9,1e9,-1e9,-1e9];g.forEach(q=>PL.roofs[q].tris.forEach(t=>{for(let v=0;v<6;v+=2){b[0]=Math.min(b[0],t[v]);b[1]=Math.min(b[1],t[v+1]);b[2]=Math.max(b[2],t[v]);b[3]=Math.max(b[3],t[v+1]);}}));
 const T=g.flatMap(q=>PL.roofs[q].tris),rc=GD.minRect(T.flatMap(t=>[[t[0],t[1]],[t[2],t[3]],[t[4],t[5]]])),whole=T.reduce((s,t)=>s+Math.abs((t[2]-t[0])*(t[5]-t[1])-(t[4]-t[0])*(t[3]-t[1]))/2,0)>(OSMC.some(q=>q[0]>b[0]&&q[0]<b[2]&&q[1]>b[1]&&q[1]<b[3])?0.78:0.6)*rc.w*rc.d; // still a (nearly) full rectangle; stricter where an OSM house can take its place
 if(!whole&&replaced(T)&&(b[0]<BOX[0]||b[1]<BOX[1]||b[2]>BOX[2]||b[3]>BOX[3])){g.forEach(q=>inCut.add(q));cut.push([Math.floor(b[0]),Math.floor(b[1]),Math.ceil(b[2]),Math.ceil(b[3])]);}});}
// Pulled down since the survey, each one looked up (a box holds the middle of the house, and nothing else):
// - Kita 5 Higashi 6-7, the yard north of the JR line: bare ground in Google Street View of 2025-08, seen from all four streets, on the
//   Google satellite photo (looked at 2026-12-26) and on OpenStreetMap (edited 2026-06). Naebo-eki Renraku-dori (1175, open since 2023-03-16)
//   runs through where they stood. Still standing there: Hokkaido Gas building 6 (947,-1148) and the low shed beside it (972,-1118).
//   New there: a two-storey site building, added to fill_buildings.json (now:1).
// - Odori Higashi 1, beside the bus terminal: a car park with chargers on the Google satellite photo (c 2026, looked at 2026-12-27).
// - Kita 5 Nishi 5: the Century Royal Hotel, being pulled down under sheets in Street View of 2025-08; the page draws the lot.
// - Kita 4 Nishi 3: the whole block (1.7 ha) is one building site since 2025-03 (sapporo.jp n4w3); the page draws the site.
// - Odori Nishi 4 south: the whole block is fenced and dug up in Street View of 2025-08; the page draws the site.
//   NB the Google satellite photo still shows these three standing: it is older than Street View, whatever its copyright year.
// - Kita 1 Nishi 12: Sapporo Geibunkan (pulled down by the city, sapporo.jp kita1nishi12), an excavated lot on the satellite photo.
// - Kita 6 Higashi 2: the wholesale centre; the new buildings are going up on the satellite photo, OSM has the hotel tower.
const GONE=[[1016,-1204,1131,-1090],[888,-1172,929,-1095],[972.6,-1150,1014,-1090],[966,-1182,984,-1147],[932,-1110,952,-1092],
 [-1165,-262,-1060,-141],[398,-1219,506,-1165],[505,-327,540,-306],[-338,-890,-255,-836],[-105,-870,12,-748],[-105,-114,14,-49],
 [-12.5,74,42,114],[0,113,42,130],[-17,81,-12,93.9], // PIVOT and its neighbours (Minami 2 Nishi 4): the Sapporo Daibiru site, fenced and dug up in Street View 2025-08
 [450,720,479,749]]; // APA Susukino Eki-minami: closed 2024-03, torn down (hoarding in Street View 2025-08)
{const seen=new Set();PL.roofs.forEach((_,k)=>{if(seen.has(k))return;const b=[1e9,1e9,-1e9,-1e9];PL.roofs[k].tris.forEach(t=>{for(let v=0;v<6;v+=2){b[0]=Math.min(b[0],t[v]);b[1]=Math.min(b[1],t[v+1]);b[2]=Math.max(b[2],t[v]);b[3]=Math.max(b[3],t[v+1]);}});
 const x=(b[0]+b[2])/2,z=(b[1]+b[3])/2;if(GONE.some(g=>x>g[0]&&x<g[2]&&z>g[1]&&z<g[3]))inCut.add(k);});cut.push(...GONE);}
const ROOFS=PL.roofs.filter((_,k)=>!inCut.has(k));console.log('survey houses cut in half at the edge of the data',cut.length);
// OSM outlines (west part 2-2.5 m east of the survey) of houses that PLATEAU has too: drawn as well, they stood half beside the
// survey's house and reached into the lane. Left out by the page (index in city2.buildings + fill_buildings, as differences).
const DRAWN=(await run({keep:true,fit:undefined})).items,S1=new Uint8Array(N*N); // only a survey house that is really drawn, and stands up, replaces the OSM one
DRAWN.filter(i=>i.kind==='city'&&!i.osm&&i.y1>3).forEach(r=>r.tris.forEach(t=>{for(let i=Math.max(0,ix(Math.min(t[0],t[2],t[4])));i<=Math.min(N-1,ix(Math.max(t[0],t[2],t[4])));i++)for(let j=Math.max(0,ix(Math.min(t[1],t[3],t[5])));j<=Math.min(N-1,ix(Math.max(t[1],t[3],t[5])));j++)if(!S1[j*N+i]&&GD.inTri(t,i*R-O,j*R-O))S1[j*N+i]=1;}));
const dup=[],isDup=new Set();let last=0,nd=0;[...city.buildings,...GD.fill()].forEach((b,bi)=>{const p=b.p;if(!p||p.length<3)return;const X=p.map(q=>q[0]),Z=p.map(q=>q[1]);let n=0,k=0;
 for(let i=ix(Math.max(-O+1,Math.min(...X)));i<=ix(Math.min(O-1,Math.max(...X)));i+=2)for(let j=ix(Math.max(-O+1,Math.min(...Z)));j<=ix(Math.min(O-1,Math.max(...Z)));j+=2)if(GD.inPoly(p,i*R-O,j*R-O)){n++;k+=S1[j*N+i];}
 if(n&&k/n>=0.4||OUT.includes(bi)){dup.push(bi-last);last=bi;nd++;isDup.add(bi);}});console.log('houses in both sources',nd);
// 1 = building, 2 = something small (kiosk, subway entrance hut, up to 60 m2): it stands on the sidewalk, never on the asphalt
const SMALL=60,put=(i,j,v)=>{const k=j*N+i;if(M[k]!==1)M[k]=v;};
// the Tanukikoji arcade roof runs on over the crossing streets (checked on satellite photos of the crossings, 2026-12-26): no obstacle for them
const arcade=(x,z)=>x>-460&&x<470&&Math.abs(z-205.7+0.186*x)<9,isArcade=r=>r.h>10.5&&r.h<15&&r.tris.every(t=>arcade(t[0],t[1])&&arcade(t[2],t[3])&&arcade(t[4],t[5]))&&r.tris.reduce((s,t)=>s+Math.abs((t[2]-t[0])*(t[5]-t[1])-(t[4]-t[0])*(t[3]-t[1]))/2,0)>60;
ROOFS.forEach(r=>{if(r.h<=3||isArcade(r))return;let ar=0;r.tris.forEach(t=>{ar+=Math.abs((t[2]-t[0])*(t[5]-t[1])-(t[4]-t[0])*(t[3]-t[1]))/2;});const v=ar<SMALL?2:1;
 r.tris.forEach(t=>{for(let i=Math.max(0,ix(Math.min(t[0],t[2],t[4])));i<=Math.min(N-1,ix(Math.max(t[0],t[2],t[4])));i++)for(let j=Math.max(0,ix(Math.min(t[1],t[3],t[5])));j<=Math.min(N-1,ix(Math.max(t[1],t[3],t[5])));j++)
 if(M[j*N+i]!==1&&GD.inTri(t,i*R-O,j*R-O))put(i,j,v);});});
[...city.buildings,...GD.fill()].forEach((b,bi)=>{const p=b.p;if(!p||p.length<3||isDup.has(bi))return;const X=p.map(q=>q[0]),Z=p.map(q=>q[1]),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z);if(x0<-O+1||x1>O-1||z0<-O+1||z1>O-1)return;const v=Math.abs(GD.area(p))<SMALL?2:1;
 for(let i=ix(x0);i<=ix(x1);i++)for(let j=ix(z0);j<=ix(z1);j++)if(M[j*N+i]!==1&&GD.inPoly(p,i*R-O,j*R-O))put(i,j,v);});
// the bodies made by hand (landmarks, hotels) stand as they are drawn
const HAND=DRAWN.filter(i=>i.kind==='hand'&&i.y1>1.2&&!/^winterTree|soseiRiver/.test(i.chain)&&!intended(i));
const cells=(t,f)=>{const x0=Math.min(t[0],t[2],t[4]),x1=Math.max(t[0],t[2],t[4]),z0=Math.min(t[1],t[3],t[5]),z1=Math.max(t[1],t[3],t[5]);if(x0<-O+1||x1>O-1||z0<-O+1||z1>O-1)return;for(let i=ix(x0);i<=ix(x1);i++)for(let j=ix(z0);j<=ix(z1);j++)if(GD.inTri(t,i*R-O,j*R-O))f(i,j);};
HAND.filter(i=>i.y0<2&&i.y1>4&&i.area>=40&&/Box|Extrude|Buffer/.test(i.geo)).forEach(i=>i.tris.forEach(t=>cells(t,(x,z)=>put(x,z,1))));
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
const small=r=>/residential|unclassified/.test(r.c),left=[];const w={};let narrow=0,seg=0,under=0,tight=0;
city.roads.forEach((r,ri)=>{const h=W.half(r),A=[[],[]],S=[[],[]];for(let i=1;i<P[ri].length;i++){seg++;const c=key(P[ri][i-1])===key(P[ri][i])?{l:[]}:scan(P[ri][i-1],P[ri][i]);let nr=0,tg=0;
  if(c.under)under++;for(const k of [0,1]){let a=h.asphalt,s=h.walk;if(c.l.length){const m=pct(k?c.r:c.l,.05),q=pct(k?c.ra:c.la,.3)-0.4;
    if(m<s){nr=1;s=Math.max(1.5,m);if(m<1.5)tg=1;}a=Math.min(a,Math.max(1.3,s<h.walk?(s<6?s*0.85:s-2):a),Math.max(h.asphalt*0.65,q),Math.max(3,pct(k?c.rp:c.lp,.1)-0.2));
    // nothing nearer than the kerb anywhere along the stretch: the whole kerb steps back to it
    const near=Math.min(...(k?c.ra:c.la))-0.35;if(near<a){if(near>=(small(r)?1.4:3))a=near;else left.push([r.c,ri,i,k,near.toFixed(1)]);}}
   if((r.c==='trunk'||r.c==='primary')&&onEki(P[ri][i-1],P[ri][i]))a=k?(Math.max(P[ri][i-1][1],P[ri][i][1])<-100?4.2:5.4):h.asphalt;
   A[k].push(a);S[k].push(s);}narrow+=nr;tight+=tg;}
 const v=(L,i)=>Math.round(Math.min(i>0?L[i-1]:1e9,i<L.length?L[i]:1e9)*10),all=[A[0],A[1],S[0],S[1]].map(L=>r.p.map((p,i)=>v(L,i)));
 if(all[0].concat(all[1]).some(q=>q<Math.round(h.asphalt*10))||all[2].concat(all[3]).some(q=>q<Math.round(h.walk*10)))w[ri]=all;});
// 3. the city as it is really drawn (a few buildings are left out or added there): where something still stands on the
// asphalt, that stretch moves aside and narrows until the street runs through the gap
const D=new Uint8Array(N*N),dat=(x,z)=>x>-O&&x<O&&z>-O&&z<O?D[ix(z)*N+ix(x)]:0;
const PUT={1299:[[-1074.2,1107.5],[-1054.2,1107.3],[-1049.3,1105.5]], // a 20 m stub between houses at z 1105 and 1110: in the middle of the gap
 1302:[[-147.4,-939.1],[-147.4,-939.1]]}; // the walk through the station building itself: starts at its south wall

// the Sosei tunnel (city page: South 5 to North 3, 4 lanes below, 4 above): OSM draws its two tubes too; up here only the surface lanes 1189 and 72 exist
const hide=[167,169];
const add={};// extra points in long lanes, so that a lane can bend round a house: {street:[[after corner i,x,z],...]}
const readCity=()=>JSON.parse(fs.readFileSync(path.join(ROOT,'dist/sky/city2.json')));
function gap(a,b,reach){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<0.5)return null;const nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;let hi=MAX,lo=-MAX;
 for(let d=0;d<=L;d+=0.5){const x=a[0]+(b[0]-a[0])*d/L,z=a[1]+(b[1]-a[1])*d/L,at=q=>dat(x+nx*q,z+nz*q);let c=0;
  if(at(0)){c=null;for(let q=R;q<=reach;q+=R){if(!at(q)){c=q;break;}if(!at(-q)){c=-q;break;}}if(c===null)return{over:1,x,z};}
  let l=c,r=c;while(l<MAX&&!at(l))l+=R;while(r>-MAX&&!at(r))r-=R;hi=Math.min(hi,l-R/2);lo=Math.max(lo,r+R/2);}
 return{hi,lo,nx,nz};}
function splitLane(ri){const p=city.roads[ri].p,A=[],old=w[ri],nw=old&&[[],[],[],[]];
 for(let i=0;i<p.length;i++){if(nw)nw.forEach((l,q)=>l.push(old[q][i]));if(i===p.length-1)break;const a=p[i],b=p[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=L>32?Math.round(L/14):1;
  const da=moved[key(a)]||[0,0],db=moved[key(b)]||[0,0];
  for(let k=1;k<n;k++){const t=k/n,q=[+(a[0]+(b[0]-a[0])*t).toFixed(1),+(a[1]+(b[1]-a[1])*t).toFixed(1)];A.push([i+1,...q]);moved[key(q)]=[+(da[0]+(db[0]-da[0])*t).toFixed(2),+(da[1]+(db[1]-da[1])*t).toFixed(2)];
   if(nw)nw.forEach((l,z)=>l.push(Math.round(old[z][i]+(old[z][i+1]-old[z][i])*t)));}}
 add[ri]=A;if(nw)w[ri]=nw;}
function save(){const out={note:'made by tools/build_street_fit.js: corner shifts (key = x*10,z*10) and half widths in decimetres per corner [asphalt left, asphalt right, with sidewalk left, right]',roads:city.roads.length,move:moved,w,add,dup,hide,cut};
fs.writeFileSync(path.join(ROOT,'dist/underground/street_fit.json'),JSON.stringify(out));}
async function repair(){save();
 for(const ri in PUT)PUT[ri].forEach((q,k)=>{const p=city.roads[ri].p[k];moved[key(p)]=[+(q[0]-p[0]).toFixed(2),+(q[1]-p[1]).toFixed(2)];});
 const Q=await run({keep:true,fit:{move:moved,w,add,dup,hide,cut}});const LOW=11.5; // a ledge lower than that is over a lorry
 const id=i=>i.x.toFixed(0)+','+i.z.toFixed(0),near=i=>{const o=[];for(const a of [-1,0,1])for(const b of [-1,0,1])o.push((Math.round(i.x)+a)+','+(Math.round(i.z)+b));return o;};
 const C=Q.items.filter(i=>i.kind==='city'),stand=new Set(C.filter(i=>i.y0<LOW).map(id));
 const roof=i=>i.y1<18&&i.area>300&&Math.abs(i.x)<470&&Math.abs(i.z-205.7+0.186*i.x)<4;
 const items=C.filter(i=>!roof(i)&&(i.y0<LOW||near(i).some(k=>stand.has(k)))).concat(HAND,C.filter(roof).map(i=>({tris:i.lowT,flats:i.lowF}))); // walls and roof come as two pieces for the plain blocks
 items.forEach(i=>i.flats.forEach(f=>{const L=Math.hypot(f[2]-f[0],f[3]-f[1]),n=Math.ceil(L/0.2)||1;for(let k=0;k<=n;k++){const x=f[0]+(f[2]-f[0])*k/n,z=f[1]+(f[3]-f[1])*k/n;if(Math.abs(x)<O-1&&Math.abs(z)<O-1)D[ix(z)*N+ix(x)]=1;}}));
 items.forEach(it=>it.tris.forEach(t=>{const x0=Math.min(t[0],t[2],t[4]),x1=Math.max(t[0],t[2],t[4]),z0=Math.min(t[1],t[3],t[5]),z1=Math.max(t[1],t[3],t[5]);if(x0<-O+1||x1>O-1||z0<-O+1||z1>O-1)return;
  for(let i=ix(x0);i<=ix(x1);i++)for(let j=ix(z0);j<=ix(z1);j++)if(!D[j*N+i]&&GD.inTri(t,i*R-O,j*R-O))D[j*N+i]=1;}));
 const frozen=new Set();city.roads.forEach((r,ri)=>{if(r.c==='trunk'||r.c==='primary')r.p.forEach(q=>frozen.add(key(q)));});
 const mv=(k,dx,dz)=>{if(frozen.has(k))return;const m=moved[k]||[0,0];moved[k]=[+(m[0]+dx).toFixed(2),+(m[1]+dz).toFixed(2)];};
 let left=[];for(let round=0;round<12;round++){left=[];const roads=require('./street').fit(readCity().roads,{move:moved,w,add,hide}),src=require('./street').split(readCity().roads,add);let cut=0;
  let n=0;roads.forEach((r,ri)=>{const sm=small(r)||r.c==='pedestrian';for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],g=gap(a,b,5);if(!g)continue;
    const aL=Math.max(r.fa[0][i-1],r.fa[0][i]),aR=Math.max(r.fa[1][i-1],r.fa[1][i]);
    if(g.over){left.push([r.c,ri,i,'under',g.x.toFixed(0),g.z.toFixed(0)]);continue;}
    if(g.hi>=aL+0.2&&-g.lo>=aR+0.2)continue;
    if(sm&&!add[ri]&&round<2&&Math.hypot(b[0]-a[0],b[1]-a[1])>32&&(g.hi<1.7||-g.lo<1.7)){cut++;splitLane(ri);continue;}
    const G=g.hi-g.lo,M0=G<3.4?0.15:0.3;if(G<2){left.push([r.c,ri,i,'gap '+G.toFixed(1),...a.map(v=>v.toFixed(0)),...b.map(v=>v.toFixed(0))]);continue;}
    n++;const want=Math.min((aL+aR)/2,G/2-M0,sm?2.2:3.2),lo=g.lo+M0+want,hi=g.hi-M0-want;let d=Math.max(lo,Math.min(hi,0)); // least move that leaves room on both sides
    if(!sm)d=0;if(Math.abs(d)>0.05)for(const q of [i-1,i])mv(key(src[ri].p[q]),g.nx*d,g.nz*d);
    if(d===0&&(g.hi<1.5||-g.lo<1.5)&&!sm){left.push([r.c,ri,i,'line touches',...a.map(v=>v.toFixed(0)),...b.map(v=>v.toFixed(0))]);continue;}
    const h=W.half(r),nl=Math.min(aL,g.hi-d-M0),nr=Math.min(aR,d-g.lo-M0);
    const cur=w[ri]||(w[ri]=[h.asphalt,h.asphalt,h.walk,h.walk].map(v=>r.p.map(()=>Math.round(v*10))));
    for(const q of [i-1,i]){cur[0][q]=Math.min(cur[0][q],Math.floor(nl*10));cur[1][q]=Math.min(cur[1][q],Math.floor(nr*10));cur[2][q]=Math.min(cur[2][q],Math.max(cur[0][q]+2,Math.floor((g.hi-d)*10)+(h.walk-h.asphalt>0&&nl<aL?0:200)));cur[3][q]=Math.min(cur[3][q],Math.max(cur[1][q]+2,Math.floor((d-g.lo)*10)+(nr<aR?0:200)));}
   }});console.log('repair round',round,'stretches changed',n,'lanes cut',cut,'left',left.length);if(!n&&!cut)break;}
 if(process.argv.includes('--left'))left.forEach(l=>console.log('  ',l.join(' ')));}
await repair();
for(const q of [14,15])w[745][0][q]=Math.min(w[745][0][q],44); // a stub of 0.5 m at a bend: its round end touched the house on the corner (11 cm)
save();
console.log(`streets ${city.roads.length}, stretches ${seg}: narrowed ${narrow}, under a building ${under}, gap under 3 m ${tight}; corners ${Object.keys(node).length}, moved ${Object.keys(moved).length}`);

process.exit(0);})();
