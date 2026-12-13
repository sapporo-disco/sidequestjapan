// Attachment check: everything that is put ON or ONTO a hand-drawn building
// (roof plates, roof snow, roof boxes, rooftop signs, wall signs, glass
// strips, towers on podiums ...) must sit on that building, turned the same
// way, at the right height.
// Usage: node tools/check_attach.js [--all] [--shrink]
//   exit code 1 if anything NEW is found (not in tools/attach_known.json).
//   The known list holds the problems found on v163 (2026-12-13). It may only
//   get shorter: --shrink drops the entries that are fixed now, it never adds.
//
// Builds the real scene in Node (tools/scene_headless.js: real three.js,
// no GPU) and, for every hand-drawn building box (faceBox, texBox, lmBox,
// lmBoxMesh, ...), takes every other mesh that stands on its roof or hangs
// on its walls and measures:
//  OVERHANG  roof piece reaching past the edge of the roof it stands on
//            (more than 1.5 m)
//  TURN      piece turned against its building (more than 2 degrees off the
//            building's walls, a 90-degree turn counts as straight)
//  FLOAT     roof piece hovering over the roof with nothing under it
//            (more than 0.8 m)
//  FLICKER   flat roof piece lying in the roof itself (closer than 0.08 m),
//            which flickers on phones
//  WALLGAP   wall sign / glass strip standing off its wall (0.6 m or more)
//            or sunk into it (0.3 m or more, it is then not seen)
//  WALLEDGE  wall sign / glass strip running past the corner of its wall
//            (more than 1.5 m)
// Buildings drawn from their real outline (registry "block" rows such as the
// love hotels, and the drugstore tenant rows) have no box; things put on them
// with lmP() are measured against the outline's own walls (same kinds, text
// "外形の壁").
// Each line has the nearest building name, the size of the error, the
// position and the code that drew the piece (function:line).
// Written 2026-12-13 (Claude) after the roof snow plates of PARCO,
// Mitsukoshi, Marui Imai and PIVOT CROSS were found turned 21 degrees
// against their buildings (v139, roofSnow rotation.z=-0.184).
const path=require('path'),fs=require('fs');
const {load}=require('./scene_headless');
const ALL=process.argv.includes('--all'),SHRINK=process.argv.includes('--shrink');
const KNOWN_FILE=path.join(__dirname,'attach_known.json');
// Known, real cases. [x,z,radius,kind,reason]. Remove an entry once fixed.
const ALLOW=[];
// pieces that are not attached to the building they stand next to:
// trees and the JR trains on the elevated line
const SKIP=/(winterTree|spruce|Tree|tree)[\w$]*:|train:/;
const TOL={over:1.5,turn:2,float:0.8,flick:0.08,gapOut:0.6,gapIn:0.3,edge:1.5};
function frames(st){
 if(!st)return '';
 const out=[];String(st).split('\n').forEach(l=>{const m=l.match(/at (?:new )?([\w$.]+)? ?\(?underground\.js:(\d+)/);
  if(m&&!/^(M|batchAdd|lBox|fMat|mat|Object\.)$/.test(m[1]||''))out.push((m[1]||'?')+':'+m[2]);});
 return out.slice(0,3).join(' < ');}
(async()=>{
 const r=await load('ja',{stacks:true});
 const {scene,THREE,F,ctx}=r;
 const v=new THREE.Vector3(),m4=new THREE.Matrix4();
 const deg=a=>a*180/Math.PI;
 // yaw of a horizontal direction, folded to [0,90)
 const fold=a=>{a=deg(a)%90;if(a<0)a+=90;return a;};
 const turnDiff=(a,b)=>{let d=Math.abs(fold(a)-fold(b));return Math.min(d,90-d);};
 // how much to add to the piece's turn (rotation.y) to line it up, in (-45,45] degrees
 const turnAdd=(piece,bld)=>{let d=fold(bld)-fold(piece);if(d>45)d-=90;if(d<=-45)d+=90;return d;};
 const turnHint=(piece,bld)=>{const d=turnAdd(piece,bld),r=d*Math.PI/180;
  return '案: 回転に '+(r>=0?'+':'')+r.toFixed(3)+' を足す（'+d.toFixed(1)+'度'+(Math.abs(Math.abs(r)-0.184)<0.004?'＝建物の0.184を入れ忘れ':'')+'）。wallSign/roofSign を使えば自動';};
 const items=[];
 function add(o,mw,st){
  const g=o.geometry;if(!g||!g.attributes||!g.attributes.position)return;
  if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox;
  if(!isFinite(bb.min.x))return;
  const mats=[].concat(o.material);
  if(mats.every(mm=>mm.visible===false||(mm.transparent&&mm.opacity<0.05)))return;
  // local axes in world space (scaled)
  const e=mw.elements;
  const ax=[e[0],e[1],e[2]],ay=[e[4],e[5],e[6]],az=[e[8],e[9],e[10]];
  const sx=(bb.max.x-bb.min.x),sy=(bb.max.y-bb.min.y),sz=(bb.max.z-bb.min.z);
  const L=a=>Math.hypot(a[0],a[1],a[2]);
  const dims=[[ax,sx*L(ax)],[ay,sy*L(ay)],[az,sz*L(az)]];
  const pts=[];let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  for(const x of [bb.min.x,bb.max.x])for(const y of [bb.min.y,bb.max.y])for(const z of [bb.min.z,bb.max.z]){
   v.set(x,y,z).applyMatrix4(mw);pts.push([v.x,v.y,v.z]);
   y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);}
  // horizontal axes (those lying flat) give the turn of the piece
  let yaw=null,hmax=0,thin=null;
  dims.forEach(([a,len])=>{const hl=Math.hypot(a[0],a[2]),vl=Math.abs(a[1]);
   if(len>0.05&&hl>0.98*L(a)&&len>hmax){hmax=len;yaw=Math.atan2(-a[2],a[0]);}
   if(len<0.05)thin=a;});
  // flat in y (roof plate) / flat in a horizontal direction (wall sign)
  let flat=null;
  if(thin){const tl=L(thin)||1;flat=Math.abs(thin[1])/tl>0.98?'h':(Math.abs(thin[1])/tl<0.02?'v':null);}
  else{ // geometry with no thickness (PlaneGeometry): its z axis is the normal
   const minDim=Math.min(sx,sy,sz);if(minDim<1e-6){const n=sz<1e-6?az:(sy<1e-6?ay:ax);const nl=L(n)||1;
    flat=Math.abs(n[1])/nl>0.98?'h':(Math.abs(n[1])/nl<0.02?'v':null);thin=n;}}
  const t=g.type;
  const symmetric=/Cylinder|Sphere|Icosahedron|Cone|Circle|Ring|Torus|Lathe/.test(t);
  items.push({o,t,st:frames(st),pts,y0,y1,x0,x1,z0,z1,cx:(x0+x1)/2,cz:(z0+z1)/2,yaw:symmetric?null:yaw,symmetric,hmax,flat,thin,
   ax,az,sx:sx*L(ax),sz:sz*L(az),sy:sy*L(ay),box:t==='BoxGeometry',
   op:Math.max(...mats.map(mm=>mm.transparent?mm.opacity:1)),sprite:o.isSprite});}
 (function walk(o){if(!o.visible)return;o.children.forEach(walk);
  if(!o.isMesh||o.material.type==='ShaderMaterial')return;
  if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.premultiply(o.matrixWorld);add(o,m4.clone(),o.userData.stList&&o.userData.stList[i]);}}
  else add(o,o.matrixWorld,o.userData.st);})(scene);
 // ---------- supports: solid boxes a piece can stand on ----------
 const sup=[];
 items.forEach(it=>{
  if(!it.box||it.op<0.8||it.y0<-1)return;
  if(it.sx*it.sz<40||it.sy<2)return;
  // local frame on the box's own axes
  const ux=[it.ax[0],it.ax[2]],uz=[it.az[0],it.az[2]];const nx=Math.hypot(...ux)||1,nz=Math.hypot(...uz)||1;
  if(Math.abs(it.ax[1])>0.02*Math.hypot(...it.ax))return; // tilted box: not a building
  it.ux=[ux[0]/nx,ux[1]/nx];it.uz=[uz[0]/nz,uz[1]/nz];
  it.mx=(it.x0+it.x1)/2;it.mz=(it.z0+it.z1)/2;it.hw=it.sx/2;it.hd=it.sz/2;
  sup.push(it);});
 const loc=(s,x,z)=>{const dx=x-s.mx,dz=z-s.mz;return[dx*s.ux[0]+dz*s.ux[1],dx*s.uz[0]+dz*s.uz[1]];};
 const inside=(s,x,z,pad)=>{const l=loc(s,x,z);return Math.abs(l[0])<=s.hw+pad&&Math.abs(l[1])<=s.hd+pad;};
 const G=40,grid={};sup.forEach((s,i)=>{for(let gx=Math.floor((s.x0-4)/G);gx<=Math.floor((s.x1+4)/G);gx++)for(let gz=Math.floor((s.z0-4)/G);gz<=Math.floor((s.z1+4)/G);gz++)(grid[gx+','+gz]=grid[gx+','+gz]||[]).push(s);});
 const near=(x,z)=>grid[Math.floor(x/G)+','+Math.floor(z/G)]||[];
 // ---------- names ----------
 const names=[];
 const LMB=ctx.LM_BUILT||{};Object.keys(LMB).forEach(k=>{const f=LMB[k];names.push([f.cx,f.cz,f.name,Math.max(f.w,f.d)/2+5]);});
 F.FACILITY_LABELS.forEach(l=>names.push([l[0],l[2],String(l[3]).split('\n')[0],40]));
 F.DESTS.forEach(d=>names.push([d.pos[0],d.pos[1],d.name||d.id,40]));
 function nameAt(x,z){let b=null,bd=1e9;names.forEach(n=>{const d=Math.hypot(n[0]-x,n[1]-z);if(d<n[3]&&d<bd){bd=d;b=n[2];}});return b||'(名前なし)';}
 const bad=[];
 let HINT='';
 function flag(kind,it,s,size,unit,txt){
  const x=it.cx,z=it.cz;
  if(ALLOW.some(a=>a[3]===kind&&Math.hypot(a[0]-x,a[1]-z)<a[2]))return;
  bad.push({kind,name:(s&&s.lmName)||nameAt(s?s.mx:x,s?s.mz:z),size:+size.toFixed(1),unit,pos:Math.round(x)+','+Math.round(z)+' y'+it.y0.toFixed(1),txt,st:it.st,bst:s?s.st:'',hint:HINT});HINT='';}
 // ---------- roof pieces ----------
 items.forEach(it=>{
  if(it.sprite||it.y1<0.5||SKIP.test(it.st))return;
  // the support: a box under the piece whose roof is at (or just under) the piece's bottom
  // first a roof right under the piece's centre; failing that, a roof the
  // piece hangs over (centre past the edge by up to half the piece, 8 m max)
  let s=null;
  for(const pad of [0,Math.min(it.hmax/2,8)]){let best=1e9;
   near(it.cx,it.cz).forEach(c=>{if(c===it)return;
    if(!inside(c,it.cx,it.cz,pad))return;
    const gap=it.y0-c.y1;if(gap<-3||gap>(pad?6:40))return;
    if(c.sx*c.sz<it.sx*it.sz*0.6)return; // supports are the bigger box
    if(it.hmax>2*Math.max(c.sx,c.sz))return; // much longer (arcade, rail): not on this roof
    const sc=Math.abs(gap);if(sc<best){best=sc;s=c;}});
   if(s)break;}
  if(!s)return;
  it.sup=s;
  // OVERHANG: every corner of the piece (only the part at or over the roof)
  let over=0;it.pts.forEach(p=>{if(p[1]<s.y1-0.5)return;const l=loc(s,p[0],p[2]);over=Math.max(over,Math.abs(l[0])-s.hw,Math.abs(l[1])-s.hd);});
  if(over>TOL.over){HINT='案: 屋根の内側へ'+over.toFixed(1)+'m 寄せるか縮める。向きのずれ(TURN)が同じ物にあれば先にそれを直す。roofPlate/roofBox を使えば自動';flag('OVERHANG',it,s,over,'m',it.t+' '+it.sx.toFixed(0)+'x'+it.sz.toFixed(0)+' が屋根の端から');}
  // TURN
  if(it.yaw!==null&&it.hmax>=4&&it.flat!=='v'){
   const sy=Math.atan2(-s.ax[2],s.ax[0]);const d=turnDiff(it.yaw,sy);
   if(d>TOL.turn){HINT=turnHint(it.yaw,sy);flag('TURN',it,s,d,'度',it.t+' '+it.hmax.toFixed(0)+'m が建物の向きから');}}
  if(it.flat==='v'&&it.yaw!==null&&it.hmax>=4){const sy=Math.atan2(-s.ax[2],s.ax[0]);const d=turnDiff(it.yaw,sy);
   if(d>TOL.turn){HINT=turnHint(it.yaw,sy);flag('TURN',it,s,d,'度','屋上の看板 '+it.hmax.toFixed(0)+'m が建物の向きから');}}
  // FLICKER
  if(it.flat==='h'&&Math.abs(it.y0-s.y1)<TOL.flick)flag('FLICKER',it,s,Math.abs(it.y0-s.y1),'m','平らな板が屋根と同じ高さ（差）');
 });
 // FLOAT: roof piece with nothing under it
 items.forEach(it=>{
  const s=it.sup;if(!s)return;const gap=it.y0-s.y1;if(gap<=TOL.float)return;
  if(it.o.isLine||it.symmetric)return;
  const bx=it.cx,bz=it.cz;
  const held=items.some(o=>{if(o===it||o.y1<it.y0-0.5||o.y0>=it.y0)return false;
   const pad=it.flat==='v'?Math.max(1,it.hmax/2):0.5;
   return bx>=o.x0-pad&&bx<=o.x1+pad&&bz>=o.z0-pad&&bz<=o.z1+pad;});
  if(!held){HINT='案: '+gap.toFixed(1)+'m 下げて屋根に載せるか、下に支え（柱・台）を置く';flag('FLOAT',it,s,gap,'m',it.t+' '+it.hmax.toFixed(0)+'m が屋根から浮いている');}});
 // ---------- wall pieces: vertical planes / thin boxes on the side of a building ----------
 items.forEach(it=>{
  if(it.sup||it.flat!=='v'||it.hmax<2||it.y1<1||it.sprite||SKIP.test(it.st))return;
  const n=it.thin,nl=Math.hypot(n[0],n[2])||1,nx=n[0]/nl,nz=n[2]/nl;
  let s=null,bestD=1e9,dist=0,edge=0;
  near(it.cx,it.cz).forEach(c=>{if(c===it||it.y0>c.y1-0.5||it.y1<c.y0+0.5)return;
   if(!inside(c,it.cx,it.cz,1.2))return;
   if(it.hmax>2*Math.max(c.sx,c.sz))return; // much longer than the building: not its sign
   const l=loc(c,it.cx,it.cz);
   // which wall: the plane's normal must point across that wall
   const nlx=nx*c.ux[0]+nz*c.ux[1],nlz=nx*c.uz[0]+nz*c.uz[1];
   let d,e;
   if(Math.abs(nlx)>Math.abs(nlz)){d=Math.abs(l[0])-c.hw;e=Math.abs(l[1])+it.hmax/2-c.hd;}
   else{d=Math.abs(l[1])-c.hd;e=Math.abs(l[0])+it.hmax/2-c.hw;}
   if(Math.abs(d)<bestD){bestD=Math.abs(d);s=c;dist=d;edge=e;}});
  if(!s)return;
  it.wallBox=s;
  if(dist>=TOL.gapOut||dist<=-TOL.gapIn)HINT='案: 壁の面から0.15m外へ（今 '+(dist>=0?'+':'')+dist.toFixed(1)+'m）。wallSign/wallText を使えば自動';
  if(dist>=TOL.gapOut)flag('WALLGAP',it,s,dist,'m','壁の看板・ガラス '+it.hmax.toFixed(0)+'m が壁から浮いている');
  else if(dist<=-TOL.gapIn)flag('WALLGAP',it,s,-dist,'m','壁の看板・ガラス '+it.hmax.toFixed(0)+'m が壁に埋まっている');
  if(edge>TOL.edge){HINT='案: 幅を'+edge.toFixed(1)+'m 縮めるか、壁の中ほどへ寄せる';flag('WALLEDGE',it,s,edge,'m','壁の看板・ガラス '+it.hmax.toFixed(0)+'m が壁の角から');}
  const sy=Math.atan2(-s.ax[2],s.ax[0]);const d=turnDiff(it.yaw,sy);
  if(d>TOL.turn){HINT=turnHint(it.yaw,sy);flag('TURN',it,s,d,'度','壁の看板・ガラス '+it.hmax.toFixed(0)+'m が壁の向きから');}});
 // ---------- wall pieces on registry outlines (no box: "block" buildings and
 // tenant rows drawn from their real outline). Added 2026-12-13: lmP() places
 // things by the outline's own turn (f.rot); the box check above cannot see
 // these buildings, so they are measured against the outline's walls here.
 (function outlines(){
  const src=fs.readFileSync(path.join(__dirname,'..','dist','underground','underground.js'),'utf8');
  const mm=src.match(/var LM_BUILT=(\{[\s\S]*?\});\n/);if(!mm)return;
  const LMB=Function('return ('+mm[1]+')')();
  const walls=[];
  Object.keys(LMB).forEach(id=>{const f=LMB[id];if(f.model==='hand'&&!/^drug/.test(id))return; // hand = drawn as boxes, checked above
   (f.parts||[]).forEach(pt=>{const P=pt.poly;if(!P||P.length<3)return;
    // join edges that run on in nearly the same direction (outline jitter)
    let E=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if(Math.hypot(b[0]-a[0],b[1]-a[1])>0.05)E.push([a,b]);}
    const dir=e=>Math.atan2(e[1][1]-e[0][1],e[1][0]-e[0][0]);
    let merged=true;while(merged&&E.length>3){merged=false;
     for(let i=0;i<E.length;i++){const e=E[i],n=E[(i+1)%E.length];let d=Math.abs(dir(e)-dir(n));d=Math.min(d,2*Math.PI-d);
      if(d<5*Math.PI/180){E.splice(i,1,[e[0],n[1]]);E.splice((i+1)%(E.length),1);merged=true;break;}}}
    E.forEach(e=>{const L=Math.hypot(e[1][0]-e[0][0],e[1][1]-e[0][1]);if(L<3)return;
     walls.push({id,name:f.name,a:e[0],b:e[1],L,h:pt.h||f.h,poly:P});});});});
  const inPoly=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
  items.forEach(it=>{
   if(it.sup||it.wallBox||it.flat!=='v'||it.hmax<4||it.y1<1||it.sprite||SKIP.test(it.st))return;
   let best=null;
   walls.forEach(w=>{if(it.y0>w.h-0.5||it.y1<0.5)return;
    // drugstore rows are tenants: only their own chain sign (signPlane) is
    // theirs; the Tanukikoji arcade signs follow the arcade, not the shop
    if(/^drug/.test(w.id)&&!/signPlane/.test(it.st))return;
    if(it.hmax>2*w.L+8)return;
    const dx=w.b[0]-w.a[0],dz=w.b[1]-w.a[1];const t=((it.cx-w.a[0])*dx+(it.cz-w.a[1])*dz)/(w.L*w.L);
    if(t<-0.1||t>1.1)return;
    const px=w.a[0]+t*dx,pz=w.a[1]+t*dz,d=Math.hypot(it.cx-px,it.cz-pz);if(d>1.5)return;
    if(!best||d<best.d)best={w,d,t,px,pz};});
   if(!best)return;
   const w=best.w,dx=(w.b[0]-w.a[0])/w.L,dz=(w.b[1]-w.a[1])/w.L;
   // outward: the side of the wall that is not inside the outline
   let nx=dz,nz=-dx;if(inPoly(w.poly,best.px+nx*0.5,best.pz+nz*0.5)){nx=-nx;nz=-nz;}
   const dist=(it.cx-best.px)*nx+(it.cz-best.pz)*nz;
   const s={lmName:w.name,mx:best.px,mz:best.pz,st:'outline '+w.id};
   if(dist>=TOL.gapOut||dist<=-TOL.gapIn)HINT='案: 外形の壁から0.15m外へ（今 '+(dist>=0?'+':'')+dist.toFixed(1)+'m）';
   if(dist>=TOL.gapOut)flag('WALLGAP',it,s,dist,'m','外形の壁の看板・面 '+it.hmax.toFixed(0)+'m が壁から浮いている');
   else if(dist<=-TOL.gapIn)flag('WALLGAP',it,s,-dist,'m','外形の壁の看板・面 '+it.hmax.toFixed(0)+'m が壁に埋まっている');
   const along=Math.abs((best.t-0.5)*w.L)+it.hmax/2-w.L/2;
   if(along>TOL.edge){HINT='案: 幅を'+along.toFixed(1)+'m 縮めるか、外形の壁の中ほどへ。四角い面を四角でない外形に貼っている時は、面を壁ごとに分ける';flag('WALLEDGE',it,s,along,'m','外形の壁の看板・面 '+it.hmax.toFixed(0)+'m が壁の角から');}
   const wy=Math.atan2(-dz,dx),d=turnDiff(it.yaw,wy);
   if(d>TOL.turn){HINT=turnHint(it.yaw,wy).replace('。wallSign/roofSign を使えば自動','。外形の壁の向きに合わせる');flag('TURN',it,s,d,'度','外形の壁の看板・面 '+it.hmax.toFixed(0)+'m が壁の向きから');}});})();
 // ---------- report: one line per building + kind + drawing code ----------
 const groups={};bad.forEach(b=>{const k=b.kind+'|'+b.name+'|'+b.st;(groups[k]=groups[k]||[]).push(b);});
 const rows=Object.values(groups).map(g=>{g.sort((a,b)=>b.size-a.size);return Object.assign({n:g.length},g[0]);});
 rows.sort((a,b)=>a.kind.localeCompare(b.kind)||b.size-a.size);
 // key that survives line shifts: kind | building | drawing functions | position (5 m)
 const keyOf=r=>{const p=r.pos.split(' ')[0].split(',').map(n=>Math.round(+n/5)*5);
  return [r.kind,r.name,r.st.replace(/:\d+/g,''),p.join(',')].join(' | ');};
 rows.forEach(r=>r.key=keyOf(r));
 if(process.argv.includes('--keys')){rows.forEach(r=>console.log(r.key));process.exit(0);} // prints, never writes
 const KN=JSON.parse(fs.readFileSync(KNOWN_FILE,'utf8'));const known=new Set(KN.known);
 // Intentional overhangs (Claude judged, tools/attach_intended.json):
 // not counted at all. Only Claude-judged entries may be added there.
 const INTENDED_FILE=path.join(__dirname,'attach_intended.json');
 const intended=new Set(fs.existsSync(INTENDED_FILE)?
  JSON.parse(fs.readFileSync(INTENDED_FILE,'utf8')).intended.map(e=>e.key):[]);
 const intendedRows=rows.filter(r=>intended.has(r.key));
 for(let i=rows.length-1;i>=0;i--)if(intended.has(rows[i].key))rows.splice(i,1);
 const now=new Set(rows.map(r=>r.key));
 const fresh=rows.filter(r=>!known.has(r.key)),fixed=KN.known.filter(k=>!now.has(k));
 const kinds={};fresh.forEach(r=>{kinds[r.kind]=(kinds[r.kind]||0)+1;});
 console.log('supports:',sup.length,' pieces:',items.length,' known:',known.size,' still there:',rows.length-fresh.length,' fixed:',fixed.length,' NEW:',fresh.length,JSON.stringify(kinds),' intended:',intendedRows.length);
 fresh.forEach(r=>console.log('  NEW',r.kind,'|',r.name,'|',r.txt,r.size+r.unit,(r.n>1?'(x'+r.n+')':''),'|',r.pos,'|',r.st,(r.bst?' on '+r.bst:''),'\n      '+r.hint));
 if(ALL)rows.filter(r=>known.has(r.key)).forEach(r=>console.log('  known',r.kind,'|',r.name,'|',r.txt,r.size+r.unit,(r.n>1?'(x'+r.n+')':''),'|',r.pos,'|',r.st,'\n      '+r.hint));
 if(fixed.length){console.log('  fixed (no longer found):');fixed.forEach(k=>console.log('   ',k));
  if(SHRINK){KN.known=KN.known.filter(k=>now.has(k));fs.writeFileSync(KNOWN_FILE,JSON.stringify(KN,null,1)+'\n');console.log('  known list shrunk to',KN.known.length);}
  else console.log('  -> run: node tools/check_attach.js --shrink  (removes them from tools/attach_known.json)');}
 process.exit(fresh.length?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
