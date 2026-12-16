// Alignment check for the ground of the underground 3D map.
// Usage: node tools/check_alignment.js [--all] [--json out.json]
//        [--positions a.csv,b.csv] [--out dir] [--photos dir]
//        (exit code 1 if any NG is found; warnings alone exit 0)
//
// Why: the same kinds of drift kept being found by eye on the owner's
// phone (a shop 50 m east of its street, a park lawn covering the
// cross roads, a river under the buildings, signs floating over the
// road, a hotel drawn as a plain coloured slab). check_overlap /
// check_attach already measure bodies against roads and pieces against
// their building; this tool measures the drawn map against the OUTSIDE
// data: the position tables (data-muse/*_positions, from OSM / official
// addresses) and the OSM extract in dist/sky/city2.json.
//
// Checks (name, drawn position, correct position, drift in metres):
//  POSITION  facility label / hotel pin / landmark centre vs the
//            position-table coordinate of the same name.
//            >20 m warning, >50 m NG. (Tenant labels inside a host
//            building can legitimately sit off the table centre.)
//  ROAD      building body, park lawn block or tree trunk standing in
//            the carriageway (centre line >=1.5 m inside, like
//            check_overlap; lawns/trees sampled on a grid).
//  SIGN      a sign plane (signPlane / texPlane, renderOrder 9) whose
//            centre is >8 m (warning) / >15 m (NG) from every building
//            footprint (hand-drawn bodies + OSM buildings): floating.
//  ANGLE     hand-drawn body / landmark whose rotation differs from the
//            street grid (GRID_ROT=0.184) by >0.10 rad (warning) /
//            >0.20 rad (NG), modulo 90 degrees. Real buildings turned
//            to their own street will show up; that is the point of
//            the list, a person judges.
//  PLAIN     registry "block" landmark drawn as a plain coloured slab
//            with no facade entry (LOVE_FACADE) and no sign: the
//            La Mer / Blue Hotel shape. Warning (a person judges).
//  RIVER     drawn water strip centreline vs the OSM water polygons /
//            river lines in city2.json: mean drift >10 m warning,
//            >20 m NG, per strip.
// With --out dir it also writes dir/index.html: for each of the 12
// survey blocks, the capture photo (if --photos points at the
// map-capture folder) next to an OSM plan (roads, buildings, water,
// green) with the findings of that block circled in red.
// Written 2026-12-16 (Muse) at the owner's request:
// 「チェックツール作れ 何度も何度もズレてる」.
const fs=require('fs'),path=require('path');
const {load}=require('./scene_headless');
const G=require('./ground_data');
const ROOT=path.join(__dirname,'..');
const args=process.argv.slice(2);
const ALL=args.includes('--all');
function opt(name){const i=args.indexOf(name);return i>=0?args[i+1]:null;}
const JSON_OUT=opt('--json'),OUT_DIR=opt('--out'),PHOTOS=opt('--photos');
const GRID_ROT=0.184;
const findings=[]; // {sev:'NG'|'WARN',kind,name,x,z,detail,correct}
function add(sev,kind,name,x,z,detail,correct){findings.push({sev,kind,name,x:Math.round(x),z:Math.round(z),detail,correct:correct||''});}
function latlon(x,z){const p=G.toLatLon(x,z);return p[0]+','+p[1];}
// ---------- position tables (CSV from the muse-data branch) ----------
function readCsv(file){
 const text=fs.readFileSync(file,'utf8').replace(/^\ufeff/,'');
 const rows=[];let row=[],cur='',q=false;
 for(let i=0;i<text.length;i++){const c=text[i];
  if(q){if(c==='"'){if(text[i+1]==='"'){cur+='"';i++;}else q=false;}else cur+=c;}
  else if(c==='"')q=true;
  else if(c===','){row.push(cur);cur='';}
  else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cur);cur='';rows.push(row);row=[];}
  else cur+=c;}
 if(cur||row.length){row.push(cur);rows.push(row);}
 const head=rows.shift();return rows.filter(r=>r.length>2).map(r=>{const o={};head.forEach((h,i)=>o[h]=r[i]);return o;});}
function norm(s){return String(s||'').replace(/[\s　・\-ー()（）]/g,'').replace(/札幌/g,'').replace(/店$/,'').toLowerCase();}
function loadPositions(){
 let files=(opt('--positions')||'').split(',').filter(Boolean);
 if(!files.length)for(const f of['data-muse/susukino_positions/positions.csv','data-muse/central_positions/positions.csv'])
  if(fs.existsSync(path.join(ROOT,f)))files.push(path.join(ROOT,f));
 const rows=[];
 for(const f of files)for(const r of readCsv(f)){
  const lat=parseFloat(r['緯度']),lon=parseFloat(r['経度']);
  if(!isFinite(lat)||!isFinite(lon))continue;
  const [x,z]=G.fromLatLon(lat,lon);
  rows.push({name:r['正式名'],key:norm(r['正式名']),x,z,lat,lon,file:path.basename(path.dirname(f))});}
 return{files,rows};}
// ---------- geometry helpers ----------
function hull(pts){pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];
 for(const p of pts){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p);}
 for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}
 up.pop();lo.pop();return lo.concat(up);}
function area(h){let s=0;for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length];s+=a[0]*b[1]-b[0]*a[1];}return Math.abs(s)/2;}
function inPoly(p,x,z){return G.inPoly(p,x,z);}
function distPoly(p,x,z){return inPoly(p,x,z)?0:G.distPoly(p,x,z);}
function frames(st){if(!st)return'';
 const m=String(st).split('\n').map(l=>l.match(/at (?:new )?([\w$.]+)? ?\(?underground\.js:(\d+)/)).filter(Boolean);
 const f=m.find(x=>x[1]&&!/^(M|batchAdd|lmBox|lmBoxMesh|texBox|faceBox|lBox|fMat|mat|signPlane|texPlane)$/.test(x[1]))||m[1]||m[0];
 return f?(f[1]||'?')+':'+f[2]:'';}
(async()=>{
 const src=fs.readFileSync(path.join(ROOT,'dist/underground/underground.js'),'utf8');
 const r=await load('ja',{stacks:true});
 const {scene,THREE,F}=r;
 const city=G.city();
 // registry landmarks (LM_BUILT is generated into underground.js)
 let LM={};const lmM=src.match(/var LM_BUILT=(\{[\s\S]*?\});\n\/\/ ==== END LANDMARKS BUILT ====/);
 if(lmM){try{LM=JSON.parse(lmM[1]);}catch(e){console.log('LM_BUILT parse failed: '+e.message);}}
 const facadeKeys=new Set();const lfM=src.match(/var LOVE_FACADE=\{([\s\S]*?)\n\};/);
 if(lfM)for(const m of lfM[1].matchAll(/^\s*(\w+):\{/gm))facadeKeys.add(m[1]);
 // ---------- scene bodies, signs, lawns, trees, water ----------
 const bodies=[],signs=[],lawns=[],trees=[],waters=[];
 const v=new THREE.Vector3(),m4=new THREE.Matrix4();
 function boxInfo(o,mw){
  const g=o.geometry;if(!g||!g.boundingBox&&!g.computeBoundingBox)return null;
  if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox;
  const pts=[];let y0=1e9,y1=-1e9;
  for(const x of[bb.min.x,bb.max.x])for(const y of[bb.min.y,bb.max.y])for(const z of[bb.min.z,bb.max.z]){
   v.set(x,y,z).applyMatrix4(mw);pts.push([v.x,v.z]);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);}
  const hl=hull(pts);let cx=0,cz=0;hl.forEach(p=>{cx+=p[0];cz+=p[1];});
  return{hl,a:area(hl),y0,y1,cx:cx/hl.length,cz:cz/hl.length,
   w:Math.max(...pts.map(p=>p[0]))-Math.min(...pts.map(p=>p[0])),h:y1-y0,d:Math.max(...pts.map(p=>p[1]))-Math.min(...pts.map(p=>p[1]))};}
 (function walk(o){if(!o.visible)return;o.children.forEach(walk);
  if(!o.isMesh||!o.geometry)return;
  const g=o.geometry,t=g.type,mats=[].concat(o.material);
  const st=frames(o.userData.st);
  if(t==='PlaneGeometry'&&o.renderOrder===9&&mats.some(m=>m.map)){
   const p=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
   if(p.y>2&&g.parameters.width>=6)signs.push({x:p.x,y:p.y,z:p.z,w:g.parameters.width,h:g.parameters.height,ry:o.rotation.y,st});
   return;}
  if(mats.some(m=>m.color&&m.color.getHex&&m.color.getHex()===0x1e4258)&&t==='BufferGeometry'){
   const pos=g.attributes.position.array,pts=[];
   for(let i=0;i+5<pos.length;i+=6)pts.push([(pos[i]+pos[i+3])/2,(pos[i+2]+pos[i+5])/2]);
   if(pts.length>2)waters.push({pts,st});return;}
  const each=(mw,st2)=>{
   const b=boxInfo(o,mw);if(!b)return;
   const op=Math.max(...mats.map(m=>m.transparent?m.opacity:1));
   if(t==='BoxGeometry'&&b.y1<=3.2&&b.a>=800&&b.a<=20000&&b.y0>-0.5){lawns.push(Object.assign(b,{st:st2}));return;} // park lawn / ground slab
   if(mats.some(m=>m.color&&m.color.getHex&&m.color.getHex()===0x5d4c3c)&&b.w<=3&&b.d<=3&&b.h>=2&&b.h<=12&&b.y0>-0.5&&b.y0<2){trees.push(Object.assign(b,{st:st2}));return;} // trunk-like
   if(!(t==='BoxGeometry'||t==='ExtrudeGeometry'||(t==='CylinderGeometry'&&g.parameters.radiusBottom>=5)))return;
   if(b.y1<=0.5||b.y1-b.y0<6||b.y0<-1||b.y0>1.5||b.a<60||op<0.8)return;
   bodies.push(Object.assign(b,{st:st2,rot:o.rotation?o.rotation.y:0,lm:o.userData.lm||null}));};
  if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.premultiply(o.matrixWorld);
    each(m4.clone(),frames(o.userData.stList&&o.userData.stList[i]));}}
  else each(o.matrixWorld,st);})(scene);
 // OSM building footprints (for sign distance)
 const osmPolys=city.buildings.map(b=>b.p);
 const bodyPolys=bodies.map(b=>b.hl);
 const polyGrid={};
 let plateauTris=[];
 try{plateauTris=G.readPlateau().roofs.flatMap(rf=>rf.tris.map(t=>[[t[0],t[1]],[t[2],t[3]],[t[4],t[5]]]));}catch(e){console.log('plateau roofs unreadable: '+e.message);}
 for(const p of bodyPolys.concat(osmPolys,plateauTris)){
  let mnx=1e9,mxx=-1e9,mnz=1e9,mxz=-1e9;
  for(const q of p){mnx=Math.min(mnx,q[0]);mxx=Math.max(mxx,q[0]);mnz=Math.min(mnz,q[1]);mxz=Math.max(mxz,q[1]);}
  for(let gx=Math.floor(mnx/50);gx<=Math.floor(mxx/50);gx++)
   for(let gz=Math.floor(mnz/50);gz<=Math.floor(mxz/50);gz++)
    (polyGrid[gx+','+gz]=polyGrid[gx+','+gz]||[]).push(p);}
 function distToBuilding(x,z){
  // search widening rings of 50 m cells until a footprint is found
  for(let ring=0;ring<=2;ring++){
   let best=1e9;const seen=new Set();
   for(let gx=Math.floor(x/50)-ring;gx<=Math.floor(x/50)+ring;gx++)
    for(let gz=Math.floor(z/50)-ring;gz<=Math.floor(z/50)+ring;gz++)
     for(const p of polyGrid[gx+','+gz]||[]){if(seen.has(p))continue;seen.add(p);
      const d=distPoly(p,x,z);if(d<best)best=d;}
   if(best<=ring*50)return best;
   if(ring===2)return best;}
  return 1e9;}
 // ---------- 1. POSITION vs position tables ----------
 const pos=loadPositions();
 const destNames={};
 try{const h=fs.readFileSync(path.join(ROOT,'dist/ja/underground/index.html'),'utf8');
  const m=h.match(/window\.UG_CFG=(\{[\s\S]*?\});<\/script>/);
  if(m)Object.assign(destNames,JSON.parse(m[1]).destNames||{});}catch(e){}
 const drawn=[]; // {name,x,z,what}
 F.FACILITY_LABELS.forEach(l=>drawn.push({name:String(l[3]).split('\n')[0],x:l[0],z:l[2],what:'label'}));
 F.DESTS.forEach(d=>drawn.push({name:destNames[d.id]||d.id,x:d.pos[0],z:d.pos[1],what:'hotel pin '+d.id}));
 Object.keys(LM).forEach(id=>drawn.push({name:LM[id].name,x:LM[id].cx,z:LM[id].cz,what:'landmark '+id}));
 let posChecked=0;const posNoTable=[];
 for(const d of drawn){
  const key=norm(d.name);if(key.length<3)continue;
  let best=null;
  for(const row of pos.rows){
   if(row.key.length<4)continue; // すすきの / 大通 alone matches everything
   if(row.key===key||row.key.includes(key)||key.includes(row.key)){
    const ratio=Math.min(row.key.length,key.length)/Math.max(row.key.length,key.length);
    if(ratio<0.55)continue;
    const score=(row.key===key?2:0)+ratio;
    if(!best||score>best.score)best={row,score};}}
  if(!best){posNoTable.push(d.name);continue;}
  posChecked++;
  const drift=Math.hypot(d.x-best.row.x,d.z-best.row.z);
  if(drift>20)add(drift>50?'NG':'WARN','POSITION',d.name,d.x,d.z,
   d.what+' is '+drift.toFixed(0)+' m from the position table ('+best.row.name+', '+best.row.file+')',
   latlon(best.row.x,best.row.z)+' ('+Math.round(best.row.x)+','+Math.round(best.row.z)+')');}
 // ---------- 2. ROAD: bodies, lawns, trees ----------
 const roadSeen=new Set();
 function roadCheck(kind,name,cx,cz,hl,st){
  // sample the footprint on a 4 m grid; count carriageway depth
  let mnx=1e9,mxx=-1e9,mnz=1e9,mxz=-1e9;
  hl.forEach(p=>{mnx=Math.min(mnx,p[0]);mxx=Math.max(mxx,p[0]);mnz=Math.min(mnz,p[1]);mxz=Math.max(mxz,p[1]);});
  let inside=0,deep=0,maxIn=0,roadName='';
  for(let x=mnx+2;x<mxx;x+=4)for(let z=mnz+2;z<mxz;z+=4){
   if(!inPoly(hl,x,z))continue;
   const c=G.carriage(x,z);
   if(c>0.5){inside++;if(c>maxIn){maxIn=c;roadName=(G.carriage.road&&(G.carriage.road.n||G.carriage.road.c))||'';}
    if(c>=1.5)deep++;}}
  const key=kind+Math.round(cx/10)+','+Math.round(cz/10);
  if(deep>=2&&!roadSeen.has(key)){roadSeen.add(key);
   add(deep>=6?'NG':'WARN','ROAD',name||st||kind,cx,cz,
    kind+' covers the carriageway'+(roadName?' ('+roadName+')':'')+': ~'+(inside*16)+' m2 on the road, centre line up to '+maxIn.toFixed(1)+' m inside'+(st?' ['+st+']':''));}
  return deep;}
 bodies.forEach(b=>roadCheck('building',b.lm?(LM[b.lm]||{}).name||b.lm:'',b.cx,b.cz,b.hl,b.st));
 lawns.forEach(b=>roadCheck('park lawn / ground slab','',b.cx,b.cz,b.hl,b.st));
 let treeOnRoad=0;const treeSpots=[];
 trees.forEach(t=>{if(G.carriage(t.cx,t.cz)>=1.5){treeOnRoad++;treeSpots.push(t);}});
 // cluster tree spots into 60 m cells so the list stays readable
 const cells={};treeSpots.forEach(t=>{const k=Math.round(t.cx/60)+','+Math.round(t.cz/60);
  (cells[k]=cells[k]||[]).push(t);});
 Object.values(cells).forEach(list=>{
  const cx=list.reduce((s,t)=>s+t.cx,0)/list.length,cz=list.reduce((s,t)=>s+t.cz,0)/list.length;
  add(list.length>=5?'NG':'WARN','ROAD','trees on the carriageway',cx,cz,
   list.length+' trunk(s) >=1.5 m inside the carriageway around here'+(list[0].st?' ['+list[0].st+']':''));});
 // ---------- 3. SIGN floating ----------
 const signSeen=new Set();
 for(const s of signs){
  const d=distToBuilding(s.x,s.z);
  if(d<=8)continue;
  const key=Math.round(s.x/5)+','+Math.round(s.z/5);
  if(signSeen.has(key))continue;signSeen.add(key);
  add(d>15?'NG':'WARN','SIGN','sign plane '+s.w.toFixed(0)+'x'+s.h.toFixed(0)+' m',s.x,s.z,
   'sign centre is '+(d>200?'>200':d.toFixed(0))+' m from the nearest building footprint, height '+s.y.toFixed(0)+' m'+(s.st?' ['+s.st+']':''));}
 // ---------- 4. ANGLE vs street grid ----------
 function angleDev(rot){let best=1e9;
  for(const base of[GRID_ROT,-GRID_ROT]){let d=(rot-base)%(Math.PI/2);
   if(d>Math.PI/4)d-=Math.PI/2;if(d<-Math.PI/4)d+=Math.PI/2;best=Math.min(best,Math.abs(d));}
  return best;}
 Object.keys(LM).forEach(id=>{const f=LM[id],dev=angleDev(f.rot||0);
  if(dev>0.10)add(dev>0.20?'NG':'WARN','ANGLE',f.name,f.cx,f.cz,
   'landmark rotation '+(f.rot||0).toFixed(3)+' rad differs from the street grid '+GRID_ROT+' by '+(dev*180/Math.PI).toFixed(1)+' degrees');});
 // ---------- 5. PLAIN slab landmarks ----------
 Object.keys(LM).forEach(id=>{const f=LM[id];
  if(f.model!=='block')return;
  if(facadeKeys.has(id))return;
  add('WARN','PLAIN',f.name,f.cx,f.cz,
   'registry block with plain colour '+(f.color||'(none)')+' and no facade entry: drawn as a slab without windows/sign (La Mer / Blue Hotel shape)');});
 // ---------- 6. RIVER vs OSM water ----------
 const waterLines=[];
 (city.water||[]).forEach(p=>waterLines.push(p));
 Object.values(city.rivers||{}).forEach(list=>list.forEach(p=>waterLines.push(p)));
 function distToWater(x,z){let best=1e9;
  for(const p of waterLines){const d=distPoly(p,x,z);if(d<best)best=d;}
  return best;}
 for(const w of waters){
  const ds=w.pts.map(p=>distToWater(p[0],p[1]));
  const mean=ds.reduce((a,b)=>a+b,0)/ds.length,max=Math.max(...ds);
  const cx=w.pts.reduce((s,p)=>s+p[0],0)/w.pts.length,cz=w.pts.reduce((s,p)=>s+p[1],0)/w.pts.length;
  if(mean>10)add(mean>20?'NG':'WARN','RIVER','drawn water strip',cx,cz,
   'centreline is on average '+mean.toFixed(0)+' m (max '+max.toFixed(0)+' m) from the OSM water polygons / river lines'+(w.st?' ['+w.st+']':''));}
 // ---------- report ----------
 const order={NG:0,WARN:1};
 findings.sort((a,b)=>order[a.sev]-order[b.sev]||a.kind.localeCompare(b.kind));
 const ng=findings.filter(f=>f.sev==='NG').length,warn=findings.length-ng;
 console.log('check_alignment: bodies '+bodies.length+', signs '+signs.length+', lawns '+lawns.length+
  ', trunks '+trees.length+' ('+treeOnRoad+' on carriageway), water strips '+waters.length);
 console.log('position tables: '+(pos.files.length?pos.files.join(', '):'(none found: pass --positions)')+
  ' rows '+pos.rows.length+', drawn names matched '+posChecked+', no table row '+posNoTable.length);
 if(ALL&&posNoTable.length)console.log('no position-table row: '+[...new Set(posNoTable)].join(' / '));
 for(const f of findings)
  console.log(f.sev+' '+f.kind+' '+f.name+' at '+f.x+','+f.z+' ('+latlon(f.x,f.z)+') '+f.detail+(f.correct?' | correct: '+f.correct:''));
 console.log('check_alignment: NG '+ng+', WARN '+warn);
 if(JSON_OUT)fs.writeFileSync(JSON_OUT,JSON.stringify({ng,warn,findings},null,1));
 if(OUT_DIR)writeCompare(OUT_DIR,city,findings);
 process.exit(ng?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
// ---------- comparison page: capture photo next to OSM plan ----------
const BLOCKS=[
 ['01-sapporo-station','札幌駅・JRタワー付近',-110,-860],['02-kita4','札幌駅前・北4条付近',-80,-700],
 ['03-kita3-kita2','北3条〜北2条付近',-60,-540],['04-kita1','北1条付近',-25,-370],
 ['05-odori','大通・テレビ塔付近',70,-180],['06-odori-tanuki','大通南〜狸小路付近',25,-10],
 ['07-tanuki-minami3','狸小路〜南3条付近',60,180],['08-susukino','すすきの交差点付近',110,370],
 ['09-susukino-south','すすきの南・南5〜6条付近',145,560],['10-hosui','豊水すすきの付近',380,700],
 ['11-nakajima-north','中島公園北付近',330,920],['12-nakajima','中島公園付近',410,1130]];
function writeCompare(dir,city,findings){
 fs.mkdirSync(dir,{recursive:true});
 const R=260,S=560; // block half-size m, svg px
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
 let html='<!DOCTYPE html><html lang="ja"><meta charset="utf-8"><title>ずれ点検 区画比較</title>'+
  '<style>body{font-family:sans-serif}img,svg{width:560px;vertical-align:top;border:1px solid #999}'+
  '.ng{color:#c00}.warn{color:#b60}</style><h1>ずれ点検 区画比較（左: 3D写真 / 右: OSM平面図、赤丸=検出）</h1>\n';
 for(const[id,name,cx,cz]of BLOCKS){
  const X=x=>((x-(cx-R))/(2*R)*S).toFixed(1),Y=z=>((z-(cz-R))/(2*R)*S).toFixed(1);
  const inB=(x,z)=>Math.abs(x-cx)<R+40&&Math.abs(z-cz)<R+40;
  let svg='<svg viewBox="0 0 '+S+' '+S+'" xmlns="http://www.w3.org/2000/svg"><rect width="'+S+'" height="'+S+'" fill="#f4f6f4"/>';
  const poly=(p,fill,stroke,w)=>{if(!p.some(q=>inB(q[0],q[1])))return;
   svg+='<polygon points="'+p.map(q=>X(q[0])+','+Y(q[1])).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+(w||1)+'"/>';};
  (city.green||[]).forEach(p=>poly(p,'#cfe3cf','#9db89d'));
  (city.water||[]).forEach(p=>poly(p,'#bcd6ea','#7aa7c7'));
  (city.buildings||[]).forEach(b=>poly(b.p,'#ddd6c8','#b8ae98'));
  (city.roads||[]).forEach(rd=>{if(!rd.p.some(q=>inB(q[0],q[1])))return;
   svg+='<polyline points="'+rd.p.map(q=>X(q[0])+','+Y(q[1])).join(' ')+'" fill="none" stroke="#8a8a8a" stroke-width="'+Math.max(1,(rd.w||8)/(2*R)*S)+'" stroke-opacity="0.55"/>';});
  const here=findings.filter(f=>Math.abs(f.x-cx)<R&&Math.abs(f.z-cz)<R);
  here.forEach((f,i)=>{svg+='<circle cx="'+X(f.x)+'" cy="'+Y(f.z)+'" r="14" fill="none" stroke="'+(f.sev==='NG'?'#e00':'#e80')+'" stroke-width="3"/>'+
   '<text x="'+(+X(f.x)+16)+'" y="'+Y(f.z)+'" font-size="15" fill="#c00">'+(i+1)+'</text>';});
  svg+='</svg>';
  const photo=PHOTOS?path.join(PHOTOS,id+'-top.jpg'):null;
  html+='<h2>'+esc(name)+' ('+id+', centre '+cx+','+cz+')</h2>\n';
  html+=(photo&&fs.existsSync(photo)?'<img src="'+esc(path.relative(dir,photo))+'">':'<span>(写真なし: --photos で map-capture フォルダを指定)</span>')+svg+'\n<ol>\n';
  here.forEach(f=>{html+='<li class="'+f.sev.toLowerCase()+'">'+f.sev+' '+f.kind+' '+esc(f.name)+' at '+f.x+','+f.z+' '+esc(f.detail)+(f.correct?' | correct: '+esc(f.correct):'')+'</li>\n';});
  html+='</ol>\n';}
 fs.writeFileSync(path.join(dir,'index.html'),html);
 console.log('compare page: '+path.join(dir,'index.html'));}
