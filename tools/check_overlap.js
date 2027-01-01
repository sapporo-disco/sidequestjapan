// Overlap / road check for the ground of the underground 3D map.
// Usage: node tools/check_overlap.js [--all]   (exit code 1 if anything is found)
//
// Builds the real scene in Node (tools/scene_headless.js: real three.js,
// no GPU) and measures, with names and coordinates:
//  (a) DOUBLE  a hand-drawn body (landmark, hotel, tenant box ...) with a
//              PLATEAU / OSM-fill building still drawn inside it
//              (overlap >= 25 m2 and >= 30% of the smaller of the two).
//  (b) ROAD    any building body (hand-drawn, PLATEAU or OSM-fill) standing
//              on a road: the road centre line is at least 1.5 m inside the
//              building for 6 m or more (roads: trunk .. unclassified,
//              not pedestrian streets). Hand-drawn bodies are also caught
//              when they cover >= 40 m2 of the carriageway (half width - 1.5 m).
//  (e) UNDER   underground pieces (passage bands, station boxes ...) seen
//              through the translucent ground in the normal view.
//  (f) LABEL   labels drawn on top of each other on a phone-size screen
//              (opening view and around the three stations).
//  (g) DRIFT   a landmark of tools/landmarks.json that is not drawn on its
//              real footprint (PLATEAU / OSM): less than cover_min (default
//              60%) of the footprint is covered by hand-drawn bodies.
//  (h) ROOF    an arcade / canopy roof (mesh tagged userData.roof) over a
//              car road, or a hand-drawn building standing on a covered
//              shopping street (Tanukikoji).
//  (i) SHELL   data buildings drawn as broken shells: roof faces turned
//              down (not drawn from above), walls turned inward, or walls
//              with no roof inside them.
//  (c) PIN     a hotel / spot pin or a facility label whose anchor is in the
//              middle of a road (>= 2 m inside the carriageway).
// What PLATEAU / fill pieces are hidden is taken from the code itself
// (dropSusuBlocks, tryFillBuildings, the STN_CUT and Odori Park discards),
// so the result is what the phone draws. Bodies under 6 m tall or under
// 60 m2, underground meshes and flat planes are ignored.
// Written 2026-12-11 (Claude) after the TV Tower base and two hotels
// standing on a street were found on the owner's iPhone.
const path=require('path');
const {load}=require('./scene_headless');
const ALL=process.argv.includes('--all');
// Known, real cases. [x,z,radius,reason]
// Entries marked 未確認 were looked at on 2026-12-11 and could not be
// settled from the data here; they are listed so that the check is clean
// today and anything NEW stands out. Remove an entry once it is fixed.
const ALLOW_ROAD=[
 [488,-282,45,'Chuo Bus Sapporo Terminal: buses drive through the ground floor'],
];
const ALLOW_DOUBLE=[
 [-913,349,4,'プリンスホテル：丸い塔のまわりを測量どおりの低い階が囲む（実物も同じ形）'],
 [-995,-219,30,'未確認 Grand Mercure: PLATEAU has a 25m block over the whole site, the hotel is drawn 68m'],
 [-421,235,12,'未確認 Shiseikan school position vs PLATEAU (small overlap)'],
 [-409,247,8,'未確認 Shiseikan school position vs PLATEAU (small overlap)'],
 [-413,332,8,'未確認 Shiseikan school position vs PLATEAU (small overlap)'],
 [179,129,10,'未確認 Shinkin bank box vs PLATEAU (small overlap)'],
 [154,403,10,'未確認 Susukino koban: real spot not found in the data'],
 [-226,551,10,'未確認 Holiday Inn Express podium vs OSM (small overlap)'],
 [182,542,4,'ラウンドワンのL字の切れ込みに建つ別のビル（測量の屋根7527、高さ22.6m、重なりなし）。OSMの外形だけ2mほどずれて32m2かかる'],
];
function latlon(x,z){return (43.059-z/111132).toFixed(5)+','+(141.352+x/(111320*Math.cos(43.059*Math.PI/180))).toFixed(5);}
function frames(st){
 if(!st)return '';
 const out=[];String(st).split('\n').forEach(l=>{const m=l.match(/at (?:new )?([\w$.]+)? ?\(?underground\.js:(\d+)/);
  if(m&&!/^(M|batchAdd|lmBox|lmBoxMesh|texBox|faceBox|lBox|fMat|mat)$/.test(m[1]||''))out.push((m[1]||'?')+':'+m[2]);});
 const h=String(st).split('\n').map(l=>l.match(/at (?:new )?([\w$.]+)? ?\(?underground\.js:(\d+)/)).filter(Boolean)[0];
 return (h?(h[1]||'?')+':'+h[2]+' < ':'')+out.slice(0,3).join(' < ');}
function hull(pts){pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];
 for(const p of pts){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p);}
 for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}
 up.pop();lo.pop();return lo.concat(up);}
function area(h){let s=0;for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length];s+=a[0]*b[1]-b[0]*a[1];}return Math.abs(s)/2;}
// signed margin of p inside convex hull (counter-clockwise from hull()): >0 inside
function margin(h,x,z){let m=1e9;for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length];
 const ex=b[0]-a[0],ez=b[1]-a[1],L=Math.hypot(ex,ez)||1;const d=(ex*(z-a[1])-ez*(x-a[0]))/L;if(d<m)m=d;}return m;}
(async()=>{
 const r=await load('ja',{stacks:true});
 const {scene,THREE,F,stationCut}=r;
 const city=JSON.parse(require('fs').readFileSync(path.join(__dirname,'../dist/sky/city2.json')));
 require('./street').fit(city.roads); // the streets as drawn (v231)
 const REAL=JSON.parse(require('fs').readFileSync(path.join(__dirname,'road_real_over.json'))),realOver=(x,z)=>REAL.some(r=>r.at?Math.hypot(x-r.at[0],z-r.at[1])<r.r:x>r.x[0]&&x<r.x[1]&&Math.abs(z-r.line[0]-r.line[1]*x)<r.half);
 // ---------- hand-drawn bodies ----------
 const bodies=[],seeThrough=[];const v=new THREE.Vector3(),m4=new THREE.Matrix4();
 function addBody(o,mw,st){
  const g=o.geometry;if(!g)return;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox;
  const pts=[];let y0=1e9,y1=-1e9;
  for(const x of [bb.min.x,bb.max.x])for(const y of [bb.min.y,bb.max.y])for(const z of [bb.min.z,bb.max.z]){
   v.set(x,y,z).applyMatrix4(mw);pts.push([v.x,v.z]);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);}
  // an outline body (ExtrudeGeometry, e.g. an L-shaped school) is its own
  // corners, not its bounding box: the box covered the yard and the street
  // (DOUBLE looks at the flat top itself, cap, as the page does since 2026-12-27)
  let rp=null,cap=null;if(g.type==='ExtrudeGeometry'&&g.attributes.position){const pa=g.attributes.position;rp=[];cap=[];let t=[],flat=true;
   for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(mw);rp.push([v.x,v.z]);t.push(v.x,v.z);if(Math.abs(v.y-y1)>0.05)flat=false;if(i%3===2){if(flat)cap.push(t);t=[];flat=true;}}}
  if(y1<=0.5||y1-y0<6||y0<-1||y0>1.5)return; // standing on the ground
  const hl=hull(pts),a=area(hl);if(a<60)return;
  const mats=[].concat(o.material);const op=Math.max(...mats.map(mm=>mm.transparent?mm.opacity:1));
  if(op<0.8)return;
  if(mats.some(mm=>mm.depthTest===false))seeThrough.push({cx:(Math.min(...pts.map(p=>p[0]))+Math.max(...pts.map(p=>p[0])))/2,cz:(Math.min(...pts.map(p=>p[1]))+Math.max(...pts.map(p=>p[1])))/2,st:frames(st)});
  let cx=0,cz=0;hl.forEach(p=>{cx+=p[0];cz+=p[1];});cx/=hl.length;cz/=hl.length;
  bodies.push({cap,h:hl,hr:rp?hull(rp):hl,a,y0,y1,cx,cz,st:frames(st),geo:g.type});}
 (function walk(o){if(!o.visible)return;o.children.forEach(walk);
  if(!o.isMesh||o.material.type==='ShaderMaterial')return;
  const g=o.geometry,t=g&&g.type;
  // solid bodies only: boxes, extrusions, wide cylinders (no trees, lamps, signs)
  if(!(t==='BoxGeometry'||t==='ExtrudeGeometry'||(t==='CylinderGeometry'&&g.parameters.radiusBottom>=5)))return;
  if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.premultiply(o.matrixWorld);addBody(o,m4,o.userData.stList&&o.userData.stList[i]);}}
  else addBody(o,o.matrixWorld,o.userData.st);})(scene);
 // ---------- PLATEAU + OSM fill roofs, as drawn (after the code's own hiding) ----------
 const X0=-1800,Z0=-1700,NX=2800,NZ=3700;
 const cid=new Int32Array(NX*NZ),chg=new Float32Array(NX*NZ);
 function hidden(x,y,z){
  const plx=0.9831*x-0.1830*(z+176),plz=0.1830*x+0.9831*(z+176);
  if(plx>-1190&&plx<322&&Math.abs(plz)<37)return true;
  return stationCut(x,z);}
 const comps=[null];
 function raster(ax,az,bx,bz,qx,qz,y,id){
  const mnx=Math.max(0,Math.floor(Math.min(ax,bx,qx)-X0)),mxx=Math.min(NX-1,Math.ceil(Math.max(ax,bx,qx)-X0));
  const mnz=Math.max(0,Math.floor(Math.min(az,bz,qz)-Z0)),mxz=Math.min(NZ-1,Math.ceil(Math.max(az,bz,qz)-Z0));
  const d=(bz-qz)*(ax-qx)+(qx-bx)*(az-qz);if(Math.abs(d)<1e-6)return 0;let n=0;
  for(let j=mnz;j<=mxz;j++)for(let i=mnx;i<=mxx;i++){const x=X0+i+0.5,z=Z0+j+0.5;
   const l1=((bz-qz)*(x-qx)+(qx-bx)*(z-qz))/d,l2=((qz-az)*(x-qx)+(ax-qx)*(z-qz))/d;
   if(l1<-1e-6||l2<-1e-6||l1+l2>1+1e-6)continue;
   if(hidden(x,y,z))continue;const k=j*NX+i;
   if(y>chg[k]){chg[k]=y;cid[k]=id;}n++;}return n;}
 const shaderMeshes=[];scene.traverse(o=>{if(o.isMesh&&o.material.type==='ShaderMaterial'&&o.material.uniforms&&o.material.uniforms.uRoof&&o.material.uniforms.uRoof.value===1)shaderMeshes.push(o);});
 for(const o of shaderMeshes){
  const pos=o.geometry.attributes.position.array,idx=o.geometry.index?o.geometry.index.array:null;
  if(idx){ // PLATEAU: connected vertex groups = buildings
   const nv=pos.length/3,par=new Int32Array(nv);for(let i=0;i<nv;i++)par[i]=i;
   const f=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;};
   for(let t=0;t<idx.length;t+=3){const r0=f(idx[t]);par[f(idx[t+1])]=r0;par[f(idx[t+2])]=r0;}
   const map=new Map();
   for(let t=0;t<idx.length;t+=3){const root=f(idx[t]);let id=map.get(root);
    if(!id){id=comps.length;map.set(root,id);comps.push({src:'PLATEAU',mnx:1e9,mxx:-1e9,mnz:1e9,mxz:-1e9,h:0,cells:0});}
    const c=comps[id],a=idx[t]*3,b=idx[t+1]*3,q=idx[t+2]*3,y=(pos[a+1]+pos[b+1]+pos[q+1])/3;
    [a,b,q].forEach(k=>{c.mnx=Math.min(c.mnx,pos[k]);c.mxx=Math.max(c.mxx,pos[k]);c.mnz=Math.min(c.mnz,pos[k+2]);c.mxz=Math.max(c.mxz,pos[k+2]);});
    c.h=Math.max(c.h,y);
    raster(pos[a],pos[a+2],pos[b],pos[b+2],pos[q],pos[q+2],y,id);}
  }else{ // OSM fill: userData.starts = first roof triangle of each building
   const starts=new Set(o.userData.starts||[]);let cur=null;
   for(let t=0;t<pos.length;t+=9){
    if(cur===null||starts.has(t/9)){cur=comps.length;comps.push({src:'OSM',mnx:1e9,mxx:-1e9,mnz:1e9,mxz:-1e9,h:pos[t+1],cells:0});}
    const c=comps[cur];for(let s=0;s<9;s+=3){c.mnx=Math.min(c.mnx,pos[t+s]);c.mxx=Math.max(c.mxx,pos[t+s]);c.mnz=Math.min(c.mnz,pos[t+s+2]);c.mxz=Math.max(c.mxz,pos[t+s+2]);}
    raster(pos[t],pos[t+2],pos[t+3],pos[t+5],pos[t+6],pos[t+8],pos[t+1],cur);}}}
 for(let k=0;k<cid.length;k++)if(cid[k]&&chg[k]>=3)comps[cid[k]].cells++;
 comps.forEach(c=>{if(c){c.cx=(c.mnx+c.mxx)/2;c.cz=(c.mnz+c.mxz)/2;}});
 const cellAt=(x,z)=>{const i=Math.floor(x-X0),j=Math.floor(z-Z0);if(i<0||j<0||i>=NX||j>=NZ)return 0;const k=j*NX+i;return chg[k]>=3?cid[k]:0;};
 // names: nearest label / pin
 const names=[];F.FACILITY_LABELS.forEach(l=>names.push([l[0],l[2],String(l[3]).split('\n')[0]]));
 F.DESTS.forEach(d=>names.push([d.pos[0],d.pos[1],d.id]));
 F.HOTEL_PERM.forEach(p=>names.push([p[1],p[2],p[0]]));
 function nameAt(x,z,R){let best=null,bd=R||45;names.forEach(n=>{const d=Math.hypot(n[0]-x,n[1]-z);if(d<bd){bd=d;best=n[2];}});return best||'-';}
 const out=[];
 // ---------- (a) DOUBLE ----------
 const dbl=new Map();
 bodies.forEach((b,bi)=>{
  const mnx=Math.min(...b.h.map(p=>p[0])),mxx=Math.max(...b.h.map(p=>p[0])),mnz=Math.min(...b.h.map(p=>p[1])),mxz=Math.max(...b.h.map(p=>p[1]));
  const cnt=new Map();
  for(let z=Math.floor(mnz)+0.5;z<mxz;z++)for(let x=Math.floor(mnx)+0.5;x<mxx;x++){
   if(margin(b.h,x,z)<1||b.cap&&!b.cap.some(t=>{const s1=(t[2]-t[0])*(z-t[1])-(t[3]-t[1])*(x-t[0]),s2=(t[4]-t[2])*(z-t[3])-(t[5]-t[3])*(x-t[2]),s3=(t[0]-t[4])*(z-t[5])-(t[1]-t[5])*(x-t[4]);return s1>=0&&s2>=0&&s3>=0||s1<=0&&s2<=0&&s3<=0;}))continue;const id=cellAt(x,z);if(id)cnt.set(id,(cnt.get(id)||0)+1);}
  cnt.forEach((n,id)=>{const c=comps[id];if(n<25||n<0.3*Math.min(c.cells,b.a))return;
   if(ALLOW_DOUBLE.some(a=>Math.hypot(a[0]-c.cx,a[1]-c.cz)<a[2]))return;
   const k=id;const prev=dbl.get(k);if(prev&&prev.n>=n)return;
   const how=c.h>b.y1+1?'pokes through the top':(c.cells-n>=20?'sticks out at the side':'hidden inside');
   dbl.set(k,{n,b,c,how});});});
 dbl.forEach(({n,b,c,how})=>out.push(['DOUBLE',n,c.src+' '+Math.round(c.mxx-c.mnx)+'x'+Math.round(c.mxz-c.mnz)+' h'+c.h.toFixed(0)+' inside hand body '+Math.round(b.cx)+','+Math.round(b.cz)+' h'+b.y0.toFixed(0)+'-'+b.y1.toFixed(0)+' ('+n+' m2, '+how+')',nameAt(c.cx,c.cz),Math.round(c.cx)+','+Math.round(c.cz),latlon(c.cx,c.cz),b.st]));
 // ---------- (b) ROAD ----------
 const RC=new Set(['trunk','primary','secondary','tertiary','residential','unclassified']);
 // metres a point is inside the carriageway of a car road (<=0: not on one)
 const RG={};city.roads.forEach(rd=>{if(!RC.has(rd.c))return;for(let i=1;i<rd.p.length;i++){const a=rd.p[i-1],b=rd.p[i];
  for(let gx=Math.floor(Math.min(a[0],b[0])/50)-1;gx<=Math.floor(Math.max(a[0],b[0])/50)+1;gx++)for(let gz=Math.floor(Math.min(a[1],b[1])/50)-1;gz<=Math.floor(Math.max(a[1],b[1])/50)+1;gz++)(RG[gx+','+gz]=RG[gx+','+gz]||[]).push([a,b,Math.min((rd.w||8)/2,Math.max(rd.fa[0][i-1],rd.fa[0][i],rd.fa[1][i-1],rd.fa[1][i]))]);}});
 function carriage(x,z){let best=-1e9;for(const [a,b,hw] of (RG[Math.floor(x/50)+','+Math.floor(z/50)]||[])){const dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1;let t=((x-a[0])*dx+(z-a[1])*dz)/l2;t=Math.max(0,Math.min(1,t));const d=hw-Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);if(d>best)best=d;}return best;}
 const road=new Map();
 const ground=bodies.filter(b=>b.y0<4.5);
 const gIdx={};ground.forEach((b,i)=>{const G=50;for(let gx=Math.floor(Math.min(...b.h.map(p=>p[0]))/G);gx<=Math.floor(Math.max(...b.h.map(p=>p[0]))/G);gx++)for(let gz=Math.floor(Math.min(...b.h.map(p=>p[1]))/G);gz<=Math.floor(Math.max(...b.h.map(p=>p[1]))/G);gz++)(gIdx[gx+','+gz]=gIdx[gx+','+gz]||[]).push(i);});
 city.roads.forEach((rd,ri)=>{if(!RC.has(rd.c))return;
  for(let s=1;s<rd.p.length;s++){const a=rd.p[s-1],q=rd.p[s],L=Math.hypot(q[0]-a[0],q[1]-a[1]),n=Math.max(1,Math.round(L/2));
   for(let t=0;t<=n;t++){if(t===n&&s<rd.p.length-1)continue;const x=a[0]+(q[0]-a[0])*t/n,z=a[1]+(q[1]-a[1])*t/n,seg=L/n;
    if(ALLOW_ROAD.some(al=>Math.hypot(al[0]-x,al[1]-z)<al[2]))continue;
    const id=cellAt(x,z);
    if(id&&cellAt(x+1.5,z)===id&&cellAt(x-1.5,z)===id&&cellAt(x,z+1.5)===id&&cellAt(x,z-1.5)===id){
     const k='C'+id+'|'+ri;const e=road.get(k)||{len:0,kind:'data',id,ri,x,z};e.len+=seg;road.set(k,e);}
    (gIdx[Math.floor(x/50)+','+Math.floor(z/50)]||[]).forEach(bi=>{const b=ground[bi];
     if(margin(b.hr,x,z)>=1.5){const k='B'+bi+'|'+ri;const e=road.get(k)||{len:0,kind:'hand',bi,ri,x,z};e.len+=seg;road.set(k,e);}});}}});
 // hand bodies on the carriageway (area)
 ground.forEach((b,bi)=>{let n=0,ri=-1;
  const mnx=Math.min(...b.h.map(p=>p[0])),mxx=Math.max(...b.h.map(p=>p[0])),mnz=Math.min(...b.h.map(p=>p[1])),mxz=Math.max(...b.h.map(p=>p[1]));
  for(let z=Math.floor(mnz)+0.5;z<mxz;z++)for(let x=Math.floor(mnx)+0.5;x<mxx;x++){if(margin(b.hr,x,z)<0)continue;
   if(ALLOW_ROAD.some(al=>Math.hypot(al[0]-x,al[1]-z)<al[2]))continue;
   if(carriage(x,z)>=1.5)n++;}
  if(n>=40){const k='B'+bi+'|w';if(![...road.keys()].some(kk=>kk.startsWith('B'+bi+'|')))road.set(k,{len:0,area:n,kind:'hand',bi,ri:-1,x:b.cx,z:b.cz});}});
 road.forEach(e=>{
  if(e.kind==='hand'&&e.len<6&&!e.area)return;if(e.kind==='data'&&(e.len<6||realOver(e.x,e.z)))return; // check_road.js sees to it that these stay clear of the lane
  const rd=e.ri>=0?city.roads[e.ri]:null;const rdesc=rd?rd.c+' w'+rd.w+' road#'+e.ri:'carriageway';
  if(e.kind==='data'){const c=comps[e.id];
   out.push(['ROAD',Math.round(e.len),c.src+' '+Math.round(c.mxx-c.mnx)+'x'+Math.round(c.mxz-c.mnz)+' h'+c.h.toFixed(0)+' on '+rdesc+' for '+Math.round(e.len)+' m',nameAt(c.cx,c.cz),Math.round(c.cx)+','+Math.round(c.cz),latlon(c.cx,c.cz),'']);}
  else{const b=ground[e.bi];
   out.push(['ROAD',Math.round(e.len||e.area/5),'hand body '+Math.round(Math.sqrt(b.a))+'^2 h'+b.y0.toFixed(0)+'-'+b.y1.toFixed(0)+' on '+rdesc+(e.len?' for '+Math.round(e.len)+' m':' ('+e.area+' m2)'),nameAt(b.cx,b.cz),Math.round(b.cx)+','+Math.round(b.cz),latlon(b.cx,b.cz),b.st]);}});
 // ---------- (c) PIN ----------
 F.DESTS.forEach(d=>{const cl=-carriage(d.pos[0],d.pos[1]);if(cl<-2)out.push(['PIN',Math.round(-cl),'pin '+d.id+' is '+(-cl).toFixed(1)+' m inside a car road',d.id,d.pos.map(Math.round).join(','),latlon(d.pos[0],d.pos[1]),'DESTS']);});
 F.FACILITY_LABELS.forEach(l=>{const cl=-carriage(l[0],l[2]);if(ALLOW_ROAD.some(al=>Math.hypot(al[0]-l[0],al[1]-l[2])<al[2]))return;if(cl<-2)out.push(['PIN',Math.round(-cl),'label is '+(-cl).toFixed(1)+' m inside a car road',String(l[3]).split('\n')[0],Math.round(l[0])+','+Math.round(l[2]),latlon(l[0],l[2]),'FACILITY_LABELS']);});
 // (d) SEE-THROUGH: solid bodies drawn with depthTest off show through every building
 const stSeen=new Set();seeThrough.forEach(b=>{const k=Math.round(b.cx/5)+','+Math.round(b.cz/5);if(stSeen.has(k))return;stSeen.add(k);
  out.push(['SEE',0,'solid body drawn over everything (depthTest off)',nameAt(b.cx,b.cz),Math.round(b.cx)+','+Math.round(b.cz),latlon(b.cx,b.cz),b.st]);});
 // (e) UNDER: underground pieces seen through the translucent ground in
 // the normal view (they read as paint on roads/park and floating slabs).
 // Only the dark under-plane is meant to be there.
 {const bx=new THREE.Box3(),seenU=new Set();
  scene.traverse(o=>{if(!(o.isMesh||o.isLine||o.isSprite)||o.isInstancedMesh)return;let p=o;while(p){if(!p.visible)return;p=p.parent;}
   const mats=[].concat(o.material);const op=Math.max(...mats.map(m=>m.visible===false?0:(m.transparent?m.opacity:1)));if(op<=0.05)return;
   if(o.geometry.type==='PlaneGeometry'&&mats[0].color&&mats[0].color.getHex()===0x0d1526)return;
   bx.setFromObject(o);if(bx.max.y>-0.5&&!((bx.min.y+bx.max.y)/2<-2&&bx.min.y<-4))return; // wholly or mostly underground
   const cx=(bx.min.x+bx.max.x)/2,cz=(bx.min.z+bx.max.z)/2,k=o.geometry.type+Math.round(cx/20)+','+Math.round(cz/20);if(seenU.has(k))return;seenU.add(k);
   out.push(['UNDER',0,'underground '+o.geometry.type+' #'+(mats[0].color?mats[0].color.getHexString():'')+' opacity '+op.toFixed(2)+' visible from above',nameAt(cx,cz),Math.round(cx)+','+Math.round(cz),latlon(cx,cz),o.userData.st||'']);});}
 // (f) LABEL: labels drawn on top of each other on a phone screen
 // (390x844) at the opening view and around the three stations.
 {const U=F.ui(),cam=U.camera,ctx=r.ctx;const W0=ctx.innerWidth,H0=ctx.innerHeight,asp=cam.aspect;
  ctx.innerWidth=390;ctx.innerHeight=844;cam.aspect=390/844;cam.updateProjectionMatrix();
  const views=[['opening view',100,-430,1180]];
  Object.keys(U.STARTS).forEach(k=>{const w=U.ugW(U.N[U.STARTS[k]]);
   [300,450,700].forEach(d=>[0,-0.9,0.9,1.8].forEach(da=>views.push([k+' '+d+'m turn '+da,w[0],w[1],d,da])));});
  const seenL=new Set();
  views.forEach(v=>{const az=U.AZ0+(v[4]||0);U.target.set(v[1],0,v[2]);U.orbit.az=az;U.orbit.pol=1.0;U.orbit.dist=v[3];
   const sp=Math.sin(1.0),cp=Math.cos(1.0);
   cam.position.set(v[1]+v[3]*sp*Math.sin(az),v[3]*cp,v[2]+v[3]*sp*Math.cos(az));cam.lookAt(U.target);cam.updateMatrixWorld(true);
   U.updateLabels();
   const shown=[];U.labels.forEach(l=>{if(l.el.style.display!=='block')return;
    const m=String(l.el.style.transform).match(/translate\(([-\d.]+)px, ?([-\d.]+)px\)$/);if(!m)return;
    const cls=l.el.className,stem=/facility|dest|station/.test(cls);
    const fs=/bigexit/.test(cls)?14:(/dest/.test(cls)?13:(/station/.test(cls)?parseFloat(l.el.style.fontSize)||15:(/area/.test(cls)?14:(/facility/.test(cls)?12:11))));
    const w=(U.labelTextW?U.labelTextW(l.el.textContent,fs):[...l.el.textContent].reduce((s,c)=>s+(c.charCodeAt(0)>0x2e7f?fs*1.04:fs*0.62),0))+(/exit/.test(cls)?16:22),h=fs*1.4+8,x=+m[1],y=+m[2];
    shown.push({t:l.el.textContent,x0:x-w/2,x1:x+w/2,y0:stem?y-h:y-h/2,y1:stem?y:y+h/2,wx:l.x,wz:l.z});});
   for(let i=0;i<shown.length;i++)for(let j=i+1;j<shown.length;j++){const a=shown[i],b=shown[j];
    if(a.x0<b.x1&&b.x0<a.x1&&a.y0<b.y1&&b.y0<a.y1){const k=[a.t,b.t].sort().join('|');if(seenL.has(k))continue;seenL.add(k);
     out.push(['LABEL',0,'"'+a.t+'" and "'+b.t+'" drawn on top of each other ('+v[0]+')',a.t,Math.round(a.wx)+','+Math.round(a.wz),latlon(a.wx,a.wz),'labels']);}}});
  ctx.innerWidth=W0;ctx.innerHeight=H0;cam.aspect=asp;cam.updateProjectionMatrix();}
 // (g) DRIFT: landmarks of tools/landmarks.json must stand on their
 // real footprint (LM_BUILT, written by tools/build_landmarks.js)
 {const src=require('fs').readFileSync(path.join(__dirname,'../dist/underground/underground.js'),'utf8');
  const m=src.match(/var LM_BUILT=([\s\S]*?);\n\/\/ ==== END LANDMARKS BUILT/);const LMB=m?JSON.parse(m[1]):{};
  const reg=JSON.parse(require('fs').readFileSync(path.join(__dirname,'landmarks.json'),'utf8')).landmarks||[];
  reg.forEach(r=>{if(!LMB[r.id])out.push(['DRIFT',100,'"'+r.id+'" is in tools/landmarks.json but not built: run node tools/build_landmarks.js',r.name,'','','landmarks.json']);});
  const inPoly=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
  Object.keys(LMB).forEach(id=>{const f=LMB[id],pts=[].concat(...f.parts.map(p=>p.poly));
   const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]);let tot=0,inn=0;
   const near=bodies.filter(b=>b.h.some(p=>p[0]>Math.min(...xs)-60&&p[0]<Math.max(...xs)+60&&p[1]>Math.min(...zs)-60&&p[1]<Math.max(...zs)+60));
   for(let z=Math.floor(Math.min(...zs))+0.5;z<Math.max(...zs);z++)for(let x=Math.floor(Math.min(...xs))+0.5;x<Math.max(...xs);x++){
    if(!f.parts.some(p=>inPoly(p.poly,x,z)))continue;tot++;if(near.some(b=>margin(b.h,x,z)>0))inn++;}
   const cov=tot?inn/tot:0,need=f.cover_min!==undefined?f.cover_min:0.6;
   if(cov<need)out.push(['DRIFT',Math.round((need-cov)*100),'"'+id+'" covers '+Math.round(cov*100)+'% of its real footprint (needs '+Math.round(need*100)+'%): drawn off its building, or not drawn',f.name,Math.round(f.cx)+','+Math.round(f.cz),latlon(f.cx,f.cz),'landmarks.json']);
   else if(ALL)console.log('  DRIFT ok',id,Math.round(cov*100)+'%');});}
 // (h) ROOF: arcade / canopy roofs over car roads, buildings on covered streets
 {const COVERED=[{name:'狸小路',z:x=>202-0.186*(x-20),x0:-430,x1:450,hw:4}];
  scene.traverse(o=>{if(!o.isMesh||!o.userData.roof||!o.visible)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox;
   o.updateMatrixWorld(true);const pts=[];for(const x of [bb.min.x,bb.max.x])for(const y of [bb.min.y,bb.max.y])for(const z of [bb.min.z,bb.max.z]){v.set(x,y,z).applyMatrix4(o.matrixWorld);pts.push([v.x,v.z]);}
   const hl=hull(pts);let n=0,wx=0,wz=0;const xs=hl.map(p=>p[0]),zs=hl.map(p=>p[1]);
   for(let z=Math.floor(Math.min(...zs))+0.5;z<Math.max(...zs);z++)for(let x=Math.floor(Math.min(...xs))+0.5;x<Math.max(...xs);x++)if(margin(hl,x,z)>0&&carriage(x,z)>=1.5){n++;wx=x;wz=z;}
   if(n>=5)out.push(['ROOF',n,'roof "'+o.userData.roof+'" covers '+n+' m2 of a car road',nameAt(wx,wz),Math.round(wx)+','+Math.round(wz),latlon(wx,wz),frames(o.userData.st)]);});
  COVERED.forEach(c=>bodies.forEach(b=>{let n=0,wx=0,wz=0;for(let x=c.x0;x<=c.x1;x+=1)for(let d=-c.hw;d<=c.hw;d+=1){const z=c.z(x)+d;if(margin(b.h,x,z)>0.5){n++;wx=x;wz=z;}}
   if(n>=6)out.push(['ROOF',n,'building body stands on the covered street '+c.name+' ('+n+' m2)',nameAt(wx,wz),Math.round(wx)+','+Math.round(wz),latlon(wx,wz),b.st]);}));}
 // (i) SHELL: data buildings drawn as broken shells (faces are drawn
 // from one side only: a roof turned down or a wall turned inward is
 // not drawn, and the building reads as a hollow zig-zag of walls)
 {const RX0=-1800,RZ0=-1700,RNX=2800*2,RNZ=3700*2,cov=new Uint8Array(RNX*RNZ);
  const shellCells=new Map();const bad=(x,z,why)=>{const k=Math.floor(x/15)+','+Math.floor(z/15);const e=shellCells.get(k)||{n:0,x,z,why:new Set()};e.n++;e.why.add(why);shellCells.set(k,e);};
  const meshes=[];scene.traverse(o=>{if(o.isMesh&&o.visible&&o.material.type==='ShaderMaterial'&&o.material.uniforms&&o.material.uniforms.uRoof)meshes.push(o);});
  const triOf=(o,t)=>{const g=o.geometry,p=g.attributes.position.array,idx=g.index?g.index.array:null;const v=k=>idx?idx[t*3+k]*3:t*9+k*3;const a=v(0),b=v(1),c=v(2);
   return[[p[a],p[a+1],p[a+2]],[p[b],p[b+1],p[b+2]],[p[c],p[c+1],p[c+2]]];};
  const nT=o=>o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count/3;
  // roofs: facing down = hole; mark covered cells (fill roofs only, for the wall test)
  meshes.filter(o=>o.material.uniforms.uRoof.value===1).forEach(o=>{const flat=!o.geometry.index;for(let t=0;t<nT(o);t++){const [A,B,C]=triOf(o,t);
   const ny=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]);if(ny<-1e-6&&Math.abs(ny)/2>=2)bad((A[0]+B[0]+C[0])/3,(A[2]+B[2]+C[2])/3,'roof face turned down');
   if(!flat||ny<=0)continue;
   const mnx=Math.floor((Math.min(A[0],B[0],C[0])-RX0)*2),mxx=Math.ceil((Math.max(A[0],B[0],C[0])-RX0)*2),mnz=Math.floor((Math.min(A[2],B[2],C[2])-RZ0)*2),mxz=Math.ceil((Math.max(A[2],B[2],C[2])-RZ0)*2);
   const d=(B[2]-C[2])*(A[0]-C[0])+(C[0]-B[0])*(A[2]-C[2]);
   for(let j=Math.max(0,mnz);j<=Math.min(RNZ-1,mxz);j++)for(let i=Math.max(0,mnx);i<=Math.min(RNX-1,mxx);i++){const x=RX0+(i+0.5)/2,z=RZ0+(j+0.5)/2;
    const l1=((B[2]-C[2])*(x-C[0])+(C[0]-B[0])*(z-C[2]))/d,l2=((C[2]-A[2])*(x-C[0])+(A[0]-C[0])*(z-C[2]))/d;if(l1>=-1e-6&&l2>=-1e-6&&l1+l2<=1+1e-6)cov[j*RNX+i]=1;}}});
  const covAt=(x,z)=>{const i=Math.floor((x-RX0)*2),j=Math.floor((z-RZ0)*2);return i>=0&&j>=0&&i<RNX&&j<RNZ&&cov[j*RNX+i];};
  // fill walls: the drawn side must face out of the building, and the
  // building must have a roof inside its walls
  meshes.filter(o=>o.material.uniforms.uRoof.value===0&&!o.geometry.index).forEach(o=>{for(let t=0;t<nT(o);t+=2){const [A,B,C]=triOf(o,t);
   if(Math.abs(A[1])>0.01||Math.abs(B[1])>0.01)continue;const ex=B[0]-A[0],ez=B[2]-A[2],L=Math.hypot(ex,ez);if(L<2)continue;
   // drawn side normal of triangle A,B,C: (-ez, ex) horizontally
   const nx=-ez/L,nz=ex/L,mx=(A[0]+B[0])/2,mz=(A[2]+B[2])/2;const out_=covAt(mx+nx*0.8,mz+nz*0.8),in_=covAt(mx-nx*0.8,mz-nz*0.8);
   if(out_&&!in_)bad(mx,mz,'wall turned inward');else if(!out_&&!in_)bad(mx,mz,'wall with no roof inside');}});
  shellCells.forEach(e=>{if(e.n<3)return;out.push(['SHELL',e.n,'data building drawn as a broken shell: '+[...e.why].join(', ')+' ('+e.n+' faces)',nameAt(e.x,e.z),Math.round(e.x)+','+Math.round(e.z),latlon(e.x,e.z),'']);});}
 const order={SEE:0,DOUBLE:1,ROAD:2,PIN:3,UNDER:4,LABEL:5,DRIFT:6,ROOF:7,SHELL:8};out.sort((a,b)=>order[a[0]]-order[b[0]]||b[1]-a[1]);
 const cnt={SEE:0,DOUBLE:0,ROAD:0,PIN:0,UNDER:0,LABEL:0,DRIFT:0,ROOF:0,SHELL:0};out.forEach(o=>cnt[o[0]]++);
 console.log('hand bodies:',bodies.length,' PLATEAU/OSM buildings drawn:',comps.length-1);
 console.log('SEE (solid body drawn through buildings):',cnt.SEE,' DOUBLE (data building inside a hand-drawn one):',cnt.DOUBLE,' ROAD (building on a road):',cnt.ROAD,' PIN (pin/label in a road):',cnt.PIN,' UNDER (underground seen from above):',cnt.UNDER,' LABEL (labels on top of each other):',cnt.LABEL,' DRIFT (landmark off its real footprint):',cnt.DRIFT,' ROOF (arcade over a road / building on a covered street):',cnt.ROOF,' SHELL (data building drawn as a broken shell):',cnt.SHELL);
 out.forEach(o=>console.log(' ',o[0].padEnd(6),'|',o[3],'|',o[4],'|',o[5],'|',o[2],ALL||o[6]?'| '+o[6]:''));
 process.exit(out.length?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
