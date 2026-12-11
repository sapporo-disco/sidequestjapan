// Ground data of the underground 3D map, read in Node (no GPU):
// PLATEAU roofs (dist/underground/buildings3.bin.gz), OSM buildings
// (dist/sky/city2.json + dist/underground/fill_buildings.json) and car
// roads. Used by tools/build_landmarks.js. Written 2026-12-11 (Claude).
// Coordinates: origin 43.059,141.352; x = metres east, z = metres south.
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const ROOT=path.join(__dirname,'..');
const COSLAT=Math.cos(43.059*Math.PI/180);
function fromLatLon(lat,lon){return[(lon-141.352)*111320*COSLAT,(43.059-lat)*111132];}
function toLatLon(x,z){return[+(43.059-z/111132).toFixed(6),+(141.352+x/(111320*COSLAT)).toFixed(6)];}

function readPlateauRoofs(){
 const buf=zlib.gunzipSync(fs.readFileSync(path.join(ROOT,'dist/underground/buildings3.bin.gz')));
 const dv=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);
 const wv=dv.getUint32(4,true),wi=dv.getUint32(8,true),rv=dv.getUint32(12,true),ri=dv.getUint32(16,true),scale=dv.getFloat32(24,true);
 let off=28;
 function read(nv,ni){
  const q=new Int16Array(buf.buffer.slice(buf.byteOffset+off,buf.byteOffset+off+nv*6));off+=nv*6;off+=nv*3;
  const idx=new Uint32Array(ni);let prev=0;
  for(let k=0;k<ni;k++){let v=0,sh=0,b;do{b=dv.getUint8(off++);v|=(b&127)<<sh;sh+=7;}while(b&128);prev+=(v>>>1)^-(v&1);idx[k]=prev;}
  const pos=new Float32Array(nv*3);for(let i=0;i<nv*3;i++)pos[i]=q[i]*scale;return{pos,idx};}
 const W=read(wv,wi),R=read(rv,ri);
 // one roof / one wall shell = triangles joined by shared vertices
 function groups(M){
  const nv=M.pos.length/3,par=new Int32Array(nv);for(let i=0;i<nv;i++)par[i]=i;
  const f=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;};
  for(let t=0;t<M.idx.length;t+=3){const r0=f(M.idx[t]);par[f(M.idx[t+1])]=r0;par[f(M.idx[t+2])]=r0;}
  const byRoot=new Map(),gs=[];
  for(let t=0;t<M.idx.length;t+=3){const r=f(M.idx[t]);let k=byRoot.get(r);
   if(k===undefined){k=gs.length;byRoot.set(r,k);gs.push({tris:[],h:0,y0:1e9});}
   const tri=[];for(let q=0;q<3;q++){const v=M.idx[t+q]*3;tri.push(M.pos[v],M.pos[v+1],M.pos[v+2]);gs[k].h=Math.max(gs[k].h,M.pos[v+1]);gs[k].y0=Math.min(gs[k].y0,M.pos[v+1]);}
   gs[k].tris.push(tri);}
  return gs;}
 const RG=groups(R),WG=groups(W);
 const roofs=RG.map(g=>({h:g.h,tris:g.tris.map(t=>[t[0],t[2],t[3],t[5],t[6],t[8]])}));
 // which roofs belong to one building: a wall shell links every roof
 // whose corners it touches (same 3D point, 0.1 m), so the tiers of a
 // stepped building end up together
 const K=(x,y,z)=>Math.round(x*10)+','+Math.round(y*10)+','+Math.round(z*10),VR=new Map();
 RG.forEach((g,ri)=>g.tris.forEach(t=>{for(let q=0;q<9;q+=3){const k=K(t[q],t[q+1],t[q+2]),l=VR.get(k);if(!l)VR.set(k,[ri]);else if(l[l.length-1]!==ri)l.push(ri);}}));
 const links=RG.map(()=>new Set());
 // a raised tier's walls start on the roof of the tier below: their
 // bottom corners lie inside that lower roof at its height
 const RB={};roofs.forEach((r,ri)=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;r.tris.forEach(t=>{for(let q=0;q<6;q+=2){x0=Math.min(x0,t[q]);x1=Math.max(x1,t[q]);z0=Math.min(z0,t[q+1]);z1=Math.max(z1,t[q+1]);}});
  for(let gx=Math.floor(x0/50);gx<=Math.floor(x1/50);gx++)for(let gz=Math.floor(z0/50);gz<=Math.floor(z1/50);gz++)(RB[gx+','+gz]=RB[gx+','+gz]||[]).push(ri);});
 const inRoof=(ri,x,z)=>roofs[ri].tris.some(t=>inTri(t,x,z));
 WG.forEach(g=>{const rs=new Set();g.tris.forEach(t=>{for(let q=0;q<9;q+=3){const l=VR.get(K(t[q],t[q+1],t[q+2]));if(l)l.forEach(r=>rs.add(r));}});
  if(g.y0>0.8){const seenB=new Set();g.tris.forEach(t=>{for(let q=0;q<9;q+=3){if(Math.abs(t[q+1]-g.y0)>0.3)continue;const x=t[q],z=t[q+2],kk=Math.round(x*2)+','+Math.round(z*2);if(seenB.has(kk))continue;seenB.add(kk);
   (RB[Math.floor(x/50)+','+Math.floor(z/50)]||[]).forEach(ri=>{if(Math.abs(roofs[ri].h-g.y0)<0.5&&(inRoof(ri,x,z)||inRoof(ri,x+0.3,z)||inRoof(ri,x-0.3,z)||inRoof(ri,x,z+0.3)||inRoof(ri,x,z-0.3)))rs.add(ri);});}});}
  const a=[...rs];for(let i=0;i<a.length;i++)for(let j=0;j<a.length;j++)if(i!==j)links[a[i]].add(a[j]);});
 return{roofs,links};}
function loopOf(segs,keepAll){ // longest closed loop from 2D segments (keepAll: walls, drawn from both sides)
 const K=(x,z)=>Math.round(x*20)+','+Math.round(z*20),P={},E=new Map();
 segs.forEach(s=>{const a=K(s[0],s[1]),b=K(s[2],s[3]);if(a===b)return;P[a]=[s[0],s[1]];P[b]=[s[2],s[3]];
  const k=a<b?a+'|'+b:b+'|'+a;E.set(k,(E.get(k)||0)+1);});
 const adj={};E.forEach((n,k)=>{if(!keepAll&&n%2===0)return;const [a,b]=k.split('|');(adj[a]=adj[a]||[]).push(b);(adj[b]=adj[b]||[]).push(a);});
 const used=new Set(),loops=[];
 Object.keys(adj).forEach(s=>{if(used.has(s))return;const loop=[];let cur=s,prev=null;
  for(let g=0;g<100000;g++){loop.push(P[cur]);used.add(cur);const nx=(adj[cur]||[]).find(n=>n!==prev&&!used.has(n));if(!nx)break;prev=cur;cur=nx;}
  if(loop.length>=3)loops.push(loop);});
 loops.sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)));
 return loops.length?simplify(loops[0],0.3):null;}

function inTri(t,x,z){
 const d=(t[2]-t[0])*(t[5]-t[1])-(t[4]-t[0])*(t[3]-t[1]);if(Math.abs(d)<1e-9)return false;
 const a=((t[2]-x)*(t[5]-z)-(t[4]-x)*(t[3]-z))/d,b=((t[4]-x)*(t[1]-z)-(t[0]-x)*(t[5]-z))/d;
 return a>=-1e-6&&b>=-1e-6&&1-a-b>=-1e-6;}
function inPoly(p,x,z){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];
 if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
function area(p){let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1];}return s/2;}
function distSeg(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1;let t=((x-a[0])*dx+(z-a[1])*dz)/l2;t=Math.max(0,Math.min(1,t));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);}
function distPoly(p,x,z){let m=1e9;for(let i=0;i<p.length;i++)m=Math.min(m,distSeg(x,z,p[i],p[(i+1)%p.length]));return m;}
// outer outline of a roof made of triangles (edges used once, longest loop)
function outline(tris){ // outer outline of a roof made of triangles
 const segs=[];tris.forEach(t=>{for(let i=0;i<3;i++)segs.push([t[i*2],t[i*2+1],t[(i+1)%3*2],t[(i+1)%3*2+1]]);});
 return loopOf(segs);}
// outline of many roofs seen from above (stacked tiers overlap, so the
// edges of the triangles can't be used): fill a 0.5 m grid, trace the edge
function outlineUnion(tris){
 const S=0.5;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
 tris.forEach(t=>{for(let q=0;q<6;q+=2){x0=Math.min(x0,t[q]);x1=Math.max(x1,t[q]);z0=Math.min(z0,t[q+1]);z1=Math.max(z1,t[q+1]);}});
 x0=Math.floor(x0/S)*S-S;z0=Math.floor(z0/S)*S-S;const nx=Math.ceil((x1-x0)/S)+2,nz=Math.ceil((z1-z0)/S)+2,on=new Uint8Array(nx*nz);
 tris.forEach(t=>{const a=Math.min(t[0],t[2],t[4]),b=Math.max(t[0],t[2],t[4]),c=Math.min(t[1],t[3],t[5]),d=Math.max(t[1],t[3],t[5]);
  for(let i=Math.max(0,Math.floor((a-x0)/S));i<=Math.min(nx-1,Math.ceil((b-x0)/S));i++)for(let j=Math.max(0,Math.floor((c-z0)/S));j<=Math.min(nz-1,Math.ceil((d-z0)/S));j++){
   if(!on[j*nx+i]&&inTri(t,x0+(i+0.5)*S,z0+(j+0.5)*S))on[j*nx+i]=1;}});
 const f=(i,j)=>i>=0&&j>=0&&i<nx&&j<nz&&on[j*nx+i],segs=[];
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){if(!f(i,j))continue;const X=x0+i*S,Z=z0+j*S;
  if(!f(i-1,j))segs.push([X,Z,X,Z+S]);if(!f(i+1,j))segs.push([X+S,Z,X+S,Z+S]);
  if(!f(i,j-1))segs.push([X,Z,X+S,Z]);if(!f(i,j+1))segs.push([X,Z+S,X+S,Z+S]);}
 const lp=loopOf(segs,true);return lp?simplify(lp,0.6):null;}
function simplify(p,eps){ // drop points that lie on the line of their neighbours
 let q=p.slice(),ch=true;
 while(ch&&q.length>3){ch=false;for(let i=0;i<q.length&&q.length>3;i++){const a=q[(i-1+q.length)%q.length],b=q[i],c=q[(i+1)%q.length];
  if(distSeg(b[0],b[1],a,c)<eps){q.splice(i,1);ch=true;i--;}}}
 if(area(q)<0)q.reverse();
 return q.map(v=>[+v[0].toFixed(1),+v[1].toFixed(1)]);}
function hull(pts){pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];
 for(const p of pts){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p);}
 for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}
 up.pop();lo.pop();return lo.concat(up);}
// smallest rectangle around the points, turned to the angle nearest the
// street grid (0.184 rad) among its four equivalent ones.
// rot follows three.js rotation.y: world = [cx+cos*lx+sin*lz, cz-sin*lx+cos*lz]
function minRect(pts){
 const h=hull(pts);let best=null;
 for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length];let th=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);
  const c=Math.cos(th),s=Math.sin(th);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  h.forEach(p=>{const lx=c*p[0]-s*p[1],lz=s*p[0]+c*p[1];x0=Math.min(x0,lx);x1=Math.max(x1,lx);z0=Math.min(z0,lz);z1=Math.max(z1,lz);});
  const ar=(x1-x0)*(z1-z0);if(!best||ar<best.ar-0.01)best={ar,th,x0,x1,z0,z1};}
 let {th,x0,x1,z0,z1}=best;const lcx=(x0+x1)/2,lcz=(z0+z1)/2,c=Math.cos(th),s=Math.sin(th);
 const cx=c*lcx+s*lcz,cz=-s*lcx+c*lcz;let w=x1-x0,d=z1-z0;
 // turn by 90-degree steps toward the grid angle
 let r=th;while(r-0.184>Math.PI/4){r-=Math.PI/2;[w,d]=[d,w];}while(r-0.184<-Math.PI/4){r+=Math.PI/2;[w,d]=[d,w];}
 return{cx:+cx.toFixed(1),cz:+cz.toFixed(1),w:+w.toFixed(1),d:+d.toFixed(1),rot:+r.toFixed(4)};}

let _city=null,_fill=null;
function city(){return _city||(_city=JSON.parse(fs.readFileSync(path.join(ROOT,'dist/sky/city2.json'),'utf8')));}
function fill(){return _fill||(_fill=JSON.parse(fs.readFileSync(path.join(ROOT,'dist/underground/fill_buildings.json'),'utf8')));}
const CAR=new Set(['trunk','primary','secondary','tertiary','residential','unclassified']);
let _RG=null;
// metres a point is inside the carriageway of a car road (<=0: not on one)
function carriage(x,z){
 if(!_RG){_RG={};city().roads.forEach(rd=>{if(!CAR.has(rd.c))return;for(let i=1;i<rd.p.length;i++){const a=rd.p[i-1],b=rd.p[i];
  for(let gx=Math.floor(Math.min(a[0],b[0])/50)-1;gx<=Math.floor(Math.max(a[0],b[0])/50)+1;gx++)for(let gz=Math.floor(Math.min(a[1],b[1])/50)-1;gz<=Math.floor(Math.max(a[1],b[1])/50)+1;gz++)(_RG[gx+','+gz]=_RG[gx+','+gz]||[]).push([a,b,(rd.w||8)/2,rd]);}});}
 let best=-1e9,road=null;for(const [a,b,hw,rd] of (_RG[Math.floor(x/50)+','+Math.floor(z/50)]||[])){const d=hw-distSeg(x,z,a,b);if(d>best){best=d;road=rd;}}
 carriage.road=road;return best;}
module.exports={ROOT,fromLatLon,toLatLon,readPlateau:readPlateauRoofs,loopOf,inTri,inPoly,area,distPoly,outline,outlineUnion,simplify,hull,minRect,city,fill,carriage};
