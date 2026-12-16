// check_world.js — every object above ground vs the real map (OSM roads +
// building footprints in dist/sky/city2.json), plus a position snapshot.
//
// Why (2026-12-16): parts were placed by hand numbers / formulas, so trees,
// park blocks, signs and river pieces drifted onto roads and nobody caught
// it (old checks skipped trees, small parts, signs and flat things).
//
//  1. ON ROAD  : any mesh / instance whose footprint is mostly inside a
//                carriageway (pedestrian/footway/service/path excluded).
//  2. SIGN OFF : signPlane / texPlane whose centre is > 4 m from every
//                building footprint.
//  3. MOVED    : position snapshot per maker (function chain + shape).
//                If anything moves that is not listed in
//                tools/world_moves_ok.json the check fails. After a fix:
//                node tools/check_world.js --update   (rewrites snapshot,
//                --add-kind river  lets --update take in findings of a newly added check kind once
//                clears world_moves_ok.json, shrinks world_known.json).
//
// Known findings live in tools/world_known.json (count per maker). The
// counts may only go down. --json writes screenshots/survey/drift.json
// (points for the red circles in the survey shots).
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..');
const {load}=require('./scene_headless');
const args=process.argv.slice(2),UPDATE=args.includes('--update'),ADDK=args.includes('--add-kind')?args[args.indexOf('--add-kind')+1]+'|':null,JSON_OUT=args.includes('--json');
const KNOWN=path.join(__dirname,'world_known.json'),SNAP=path.join(__dirname,'world_snapshot.json'),MOVES=path.join(__dirname,'world_moves_ok.json');
const city=JSON.parse(fs.readFileSync(path.join(ROOT,'dist/sky/city2.json')));
const SKIP_ROAD=/^(pedestrian|footway|service|path|steps|cycleway|track|living_street)$/;
const CELL=50,rg={},segs=[];
function gk(x,z){return Math.floor(x/CELL)+','+Math.floor(z/CELL);}
city.roads.forEach(r=>{if(SKIP_ROAD.test(r.c||''))return;const hw=Math.max(4,Math.min(30,r.w||8))/2;
 for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],si=segs.length;segs.push([a,b,hw]);
  for(let gx=Math.floor(Math.min(a[0],b[0])/CELL)-1;gx<=Math.floor(Math.max(a[0],b[0])/CELL)+1;gx++)
   for(let gz=Math.floor(Math.min(a[1],b[1])/CELL)-1;gz<=Math.floor(Math.max(a[1],b[1])/CELL)+1;gz++)(rg[gx+','+gz]=rg[gx+','+gz]||[]).push(si);}});
function inRoad(x,z){for(const i of rg[gk(x,z)]||[]){const [a,b,hw]=segs[i];const vx=b[0]-a[0],vz=b[1]-a[1],L2=vx*vx+vz*vz||1;
 const t=Math.max(0,Math.min(1,((x-a[0])*vx+(z-a[1])*vz)/L2));if(Math.hypot(x-a[0]-vx*t,z-a[1]-vz*t)<hw-0.8)return true;}return false;}
const bg={};(city.buildings||[]).forEach((b,bi)=>{const p=b.p;if(!p||p.length<3)return;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;p.forEach(q=>{x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);});
 for(let gx=Math.floor(x0/CELL);gx<=Math.floor(x1/CELL);gx++)for(let gz=Math.floor(z0/CELL);gz<=Math.floor(z1/CELL);gz++)(bg[gx+','+gz]=bg[gx+','+gz]||[]).push({p,h:b.h||10});});
// OSM water polygons (rivers, ponds) for the river check
const WATER=(city.water||[]).map(p=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;p.forEach(q=>{x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);});return{p,x0,x1,z0,z1};});
// OSM waterway centre lines (city2 rivers): where no water area is mapped, the line is the real course
const WLINES=Object.values(city.rivers||{}).flatMap(r=>Array.isArray(r[0][0])?r:[r]);
function lineDist(x,z){let b=1e9;for(const pl of WLINES)for(let i=0;i+1<pl.length;i++){const a=pl[i],q=pl[i+1],vx=q[0]-a[0],vz=q[1]-a[1],l2=vx*vx+vz*vz||1,t=Math.max(0,Math.min(1,((x-a[0])*vx+(z-a[1])*vz)/l2));b=Math.min(b,Math.hypot(x-a[0]-vx*t,z-a[1]-vz*t));}return b;}
function waterDist(x,z){return Math.min(areaDist(x,z),Math.max(0,lineDist(x,z)-5));}
function areaDist(x,z){let best=1e9;for(const W of WATER){if(x<W.x0-60||x>W.x1+60||z<W.z0-60||z>W.z1+60)continue;const p=W.p;let inside=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if(((a[1]>z)!==(b[1]>z))&&(x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]))inside=!inside;
  const vx=b[0]-a[0],vz=b[1]-a[1],L2=vx*vx+vz*vz||1,t=Math.max(0,Math.min(1,((x-a[0])*vx+(z-a[1])*vz)/L2));best=Math.min(best,Math.hypot(x-a[0]-vx*t,z-a[1]-vz*t));}
 if(inside)return 0;}return best;}
let lastH=0;
function distToBuilding(x,z){let best=1e9;lastH=0;const cx=Math.floor(x/CELL),cz=Math.floor(z/CELL);
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(const B of bg[(cx+dx)+','+(cz+dz)]||[]){const p=B.p;let inside=false,bd=1e9;
  for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];
   if(((a[1]>z)!==(b[1]>z))&&(x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]))inside=!inside;
   const vx=b[0]-a[0],vz=b[1]-a[1],L2=vx*vx+vz*vz||1,t=Math.max(0,Math.min(1,((x-a[0])*vx+(z-a[1])*vz)/L2));bd=Math.min(bd,Math.hypot(x-a[0]-vx*t,z-a[1]-vz*t));}
  if(inside){lastH=B.h;return 0;}if(bd<best){best=bd;lastH=B.h;}}return best;}
const HELPERS=/^(batchAdd|lmBox|lmBoxMesh|texBox|faceBox|lBox|box|bx|part|M|mat|Object\.<anonymous>|Array\.forEach|forEach|new)$/;
function maker(st){if(!st)return '?';const names=[];String(st).split('\n').forEach(l=>{const m=l.match(/at (?:new )?([\w$.<>]+) \(.*underground\.js:\d+/);if(m&&!HELPERS.test(m[1]))names.push(m[1].replace(/^.*\./,''));});
 return names.slice(0,2).join('<')||'(top)';}
function lineOf(st){const m=String(st||'').match(/underground\.js:(\d+)/g);return m?m.slice(0,args.includes('--deep')?5:2).map(s=>s.split(':')[1]).join('<'):'?';}
const AT=args.indexOf('--at');if(AT>=0){const x=+args[AT+1],z=+args[AT+2];console.log('at',x,z,'inRoad',inRoad(x,z),'building dist',distToBuilding(x,z).toFixed(1),'h',lastH);process.exit(0);}
(async()=>{
 const t0=Date.now();const r=await load('ja',{stacks:true});const {scene,THREE}=r;scene.updateMatrixWorld(true);
 const v=new THREE.Vector3(),m4=new THREE.Matrix4();
 const onRoad={},signOff={},pts=[],snap={},signs=[],solids={},riverOff={};
 function visit(o,mw,st){const g=o.geometry;if(!g)return;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox;
  let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  for(const x of [bb.min.x,bb.max.x])for(const y of [bb.min.y,bb.max.y])for(const z of [bb.min.z,bb.max.z]){v.set(x,y,z).applyMatrix4(mw);
   y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);}
  const mc=o.material&&o.material.color,blue=mc&&mc.b>0.25&&mc.b>mc.r*1.5&&mc.b>mc.g*1.1;
  // only the water surface itself (blue) must lie on the real water; banks, roads and parks are offset on purpose
  if(blue&&y1<1.5&&y0>-0.5&&/at (?:new )?\w*[Rr]iver\w* \(/.test(String(st||''))&&g.attributes&&g.attributes.position){const rn=(String(st).match(/at (?:new )?(\w*[Rr]iver\w*) \(/)||[])[1];const mk0='river|'+rn+'<'+maker(st)+'|'+g.type.replace('BufferGeometry','').replace('Geometry','');
   const P=g.attributes.position,C=[],w2=new THREE.Vector3();let off=0;
   // ribbon = pairs of edge vertices; test the centre line, also halfway between sections (a straight cut between two points can leave the water)
   for(let i=0;i+1<P.count;i+=2){v.fromBufferAttribute(P,i).applyMatrix4(mw);w2.fromBufferAttribute(P,i+1).applyMatrix4(mw);C.push([(v.x+w2.x)/2,(v.z+w2.z)/2]);}
   for(let i=0;i<C.length;i++){const q=[C[i]];if(i+1<C.length)q.push([(C[i][0]+C[i+1][0])/2,(C[i][1]+C[i+1][1])/2]);
    for(const [x,z] of q){if(x<-1400||x>1400||z<-1400||z>2000)continue;const d=waterDist(x,z);if(d>8){off++;pts.push({x:+x.toFixed(1),z:+z.toFixed(1),y:0.5,kind:'river',maker:mk0,d:+d.toFixed(1)});}}}
   if(off)riverOff[mk0]=(riverOff[mk0]||0)+off;}
  if(y1<0.6||y0<-1.5||y0>80)return;if(x1-x0>500||z1-z0>500)return;
  const mk=maker(st)+'|'+g.type.replace('BufferGeometry','').replace('Geometry','');const cx=(x0+x1)/2,cz=(z0+z1)/2;
  if(!/Tram/.test(mk))(snap[mk]=snap[mk]||[]).push(Math.round(cx*2)/2+','+Math.round(cz*2)/2+','+Math.round(y1*2)/2);
  // a low deck or rail over the real water is a bridge: it belongs on the road
  const bridge=y1-y0<3&&y1<5&&waterDist(cx,cz)<4;
  const sx=bb.max.x-bb.min.x,sy=bb.max.y-bb.min.y,sz=bb.max.z-bb.min.z,flat=sz<1e-4;const N=6;let inr=0;if(bridge)return;
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const fx=(i+.5)/N,fz=(j+.5)/N;
   v.set(bb.min.x+sx*fx,bb.min.y+(flat?sy*fz:0),bb.min.z+(flat?0:sz*fz)).applyMatrix4(mw);if(inRoad(v.x,v.z))inr++;}
  const isSign=/signPlane|texPlane/.test(mk);
  if(inr/(N*N)>=0.5&&!/Tram/.test(mk)){(onRoad[mk]=onRoad[mk]||[]).push([+cx.toFixed(1),+cz.toFixed(1),lineOf(st)]);pts.push({x:+cx.toFixed(1),z:+cz.toFixed(1),y:+y1.toFixed(1),kind:'road',maker:mk,line:lineOf(st)});}
  if(isSign)signs.push({mk,cx,cz,y0,y1,yc:(y0+y1)/2,st});
  else if(y1-y0>5&&(x1-x0)*(z1-z0)>40&&!/Tree|tree|Tram/.test(mk)){const inv=new THREE.Matrix4().copy(mw).invert();const s3=new THREE.Vector3();mw.decompose(new THREE.Vector3(),new THREE.Quaternion(),s3);
   const so={bb:bb.clone(),inv,sc:Math.min(Math.abs(s3.x),Math.abs(s3.z))||1,y0,y1};for(let gx=Math.floor(x0/CELL);gx<=Math.floor(x1/CELL);gx++)for(let gz=Math.floor(z0/CELL);gz<=Math.floor(z1/CELL);gz++)(solids[gx+','+gz]=solids[gx+','+gz]||[]).push(so);}}
 (function walk(o){if(!o.visible)return;o.children.forEach(walk);if(!o.isMesh)return;const mt=[].concat(o.material)[0];if(mt&&mt.type==='ShaderMaterial')return;
  if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.premultiply(o.matrixWorld);visit(o,m4,o.userData.stList&&o.userData.stList[i]);}}
  else visit(o,o.matrixWorld,o.userData.st);})(scene);
 // signs: must touch a drawn building (box) at the sign's own height
 const lv=new THREE.Vector3();
 for(const g of signs){let best=1e9;const gx=Math.floor(g.cx/CELL),gz=Math.floor(g.cz/CELL);
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(const so of solids[(gx+dx)+','+(gz+dz)]||[]){if(g.yc<so.y0-1||g.yc>so.y1+1.5)continue;
   lv.set(g.cx,g.yc,g.cz).applyMatrix4(so.inv);const b=so.bb;const ddx=Math.max(b.min.x-lv.x,0,lv.x-b.max.x),ddz=Math.max(b.min.z-lv.z,0,lv.z-b.max.z);
   best=Math.min(best,Math.hypot(ddx,ddz)*so.sc);}
  if(best>3){const d=best>1e8?99:best;(signOff[g.mk]=signOff[g.mk]||[]).push([+g.cx.toFixed(1),+g.cz.toFixed(1),+d.toFixed(1),lineOf(g.st)]);pts.push({x:+g.cx.toFixed(1),z:+g.cz.toFixed(1),y:+g.y1.toFixed(1),kind:'sign',maker:g.mk,d:+d.toFixed(1)});}}
 const cur={};for(const [k,l] of Object.entries(onRoad))cur['road|'+k]=l.length;for(const [k,l] of Object.entries(signOff))cur['sign|'+k]=l.length;for(const [k,n] of Object.entries(riverOff))cur[k]=n;
 const hash={};for(const [k,l] of Object.entries(snap)){l.sort();hash[k]=l.length+':'+crypto.createHash('sha1').update(l.join(';')).digest('hex').slice(0,12);}
 const total=Object.values(cur).reduce((a,b)=>a+b,0);
 const roadN=Object.values(onRoad).reduce((a,l)=>a+l.length,0),signN=Object.values(signOff).reduce((a,l)=>a+l.length,0);
 const riverN=Object.values(riverOff).reduce((a,b)=>a+b,0);
 console.log(`world: ${roadN} on roads, ${signN} signs away from buildings, ${riverN} river points off the real water (${((Date.now()-t0)/1000).toFixed(1)}s)`);
 if(JSON_OUT){const d=path.join(ROOT,'screenshots/survey');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,'drift.json'),JSON.stringify({roadN,signN,riverN,pts}));}
 if(args.includes('--list')){for(const [k,l] of Object.entries(onRoad).sort((a,b)=>b[1].length-a[1].length))console.log(' road',String(l.length).padStart(5),k,JSON.stringify(l.slice(0,3)));
  for(const [k,l] of Object.entries(signOff).sort((a,b)=>b[1].length-a[1].length))console.log(' sign',String(l.length).padStart(5),k,JSON.stringify(l.slice(0,4)));}
 const known=fs.existsSync(KNOWN)?JSON.parse(fs.readFileSync(KNOWN)):{};
 const oldSnap=fs.existsSync(SNAP)?JSON.parse(fs.readFileSync(SNAP)):null;
 const movesOk=fs.existsSync(MOVES)?JSON.parse(fs.readFileSync(MOVES)):[];
 if(UPDATE){const nk={};for(const [k,n] of Object.entries(cur)){if(known[k]===undefined&&Object.keys(known).length&&!(ADDK&&k.startsWith(ADDK))){console.log('  refusing to add NEW finding to known list:',k,n);process.exitCode=1;continue;}
   nk[k]=Math.min(n,known[k]===undefined?n:known[k]);}
  fs.writeFileSync(KNOWN,JSON.stringify(nk,null,1)+'\n');fs.writeFileSync(SNAP,JSON.stringify(hash,null,0).replace(/,"/g,',\n"')+'\n');fs.writeFileSync(MOVES,'[]\n');
  console.log('updated world_known.json, world_snapshot.json; cleared world_moves_ok.json');return;}
 let bad=0;
 for(const [k,n] of Object.entries(cur)){const kn=known[k]||0;if(n>kn){bad++;console.log(`  NEW ${k}: ${n} (known ${kn})`,JSON.stringify((k.startsWith('road|')?onRoad[k.slice(5)]:k.startsWith('sign|')?signOff[k.slice(5)]:[]).slice(0,4)));}}
 for(const [k,kn] of Object.entries(known)){const n=cur[k]||0;if(n<kn)console.log(`  fixed ${k}: ${kn} -> ${n} (run --update to shrink the list)`);}
 if(oldSnap){const moved=[];const all=new Set([...Object.keys(oldSnap),...Object.keys(hash)]);
  for(const k of all)if(oldSnap[k]!==hash[k]&&!movesOk.some(p=>k.includes(p)))moved.push(k);
  if(moved.length){bad++;console.log(`  MOVED (not in world_moves_ok.json): ${moved.length} makers`);moved.slice(0,25).forEach(k=>console.log('   ',k,oldSnap[k]||'(new)','->',hash[k]||'(gone)'));
   console.log('  If these moves are the fix: add the maker names to tools/world_moves_ok.json, then node tools/check_world.js --update');}}
 if(bad){console.log('check_world: FAIL');process.exit(1);}console.log('check_world: ok');
})().catch(e=>{console.error(e);process.exit(1);});
