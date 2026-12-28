// check_world.js — every object above ground in the 3D map vs the real map.
// Truth = data only, never photos or eyes: OSM roads / parks / water (dist/sky/city2.json)
// and real building outlines with heights: PLATEAU roofs (dist/underground/buildings3.bin.gz)
// + OSM buildings (city2.json) + fill buildings (dist/underground/fill_buildings.json).
//
// Why (2026-12-16): parts were placed by hand numbers / formulas, so trees, park blocks,
// signs and river pieces drifted onto roads, and only アニキ noticed. Now this check fails
// the publish (check_all.js, GitHub Actions) on anything NEW.
//
// Kinds (each counted per maker = function chain + shape):
//  road   : mesh / instance whose footprint is mostly inside a carriageway
//  sign   : signPlane / texPlane > 3 m from every drawn solid that stands on a real building
//  river  : blue water ribbon > 8 m off the real water (OSM area or waterway line)
//  over   : building-sized solid with 15-50% of its footprint on a road
//  bldg   : building-sized solid with < 30% of its footprint on a real building (parks excepted)
//  angle  : box building turned > 4 degrees off its nearest street
//  height : building far above the real roof under it (> 1.15 x real + 4 m)
//  ground : low park / plaza surface with >= 12% of its footprint on a road (closes the street)
//  yard   : low plaza / schoolyard surface with >= 30% drawn over real buildings
//  plain  : landmark building (userData.lm extrude) with windows / signs on < 30% of its walls (blank grey box)
//  moved  : position snapshot per maker; anything that moves and is not listed in
//           tools/world_moves_ok.json fails.
// Known findings: tools/world_known.json (count per maker); counts may only go down.
//
// Usage:
//  node tools/check_world.js              pass/fail + every NEW finding with x,z (metres east / south)
//  node tools/check_world.js --list       every finding, by kind and maker
//  node tools/check_world.js --out f.json all findings as JSON {pts:[{x,z,kind,maker,...}]}
//  node tools/check_world.js --export f.json  every drawn object (outline from above, bottom/top, yaw, colour,
//                                         maker + source line, river centre lines), taken from the running code
//  node tools/check_world.js --json       same, to screenshots/survey/drift.json (survey circles)
//  node tools/check_world.js --selftest   plants a misplaced sample of every kind in 4 areas
//                                         (+ moves a real object 3 m) and fails unless all are caught (10 kinds)
//  node tools/check_world.js --at x z     road / building at one point; --why x z  sign anchor debug
//  After a deliberate fix: list the maker in tools/world_moves_ok.json, then --update
//  (rewrites the snapshot, shrinks world_known.json; --add-kind K takes in a new kind once).
//  UG_FILE=other.js runs it on another underground.js (tools/world_regress.js uses the old live code).
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..');
const {load}=require('./scene_headless');
const args=process.argv.slice(2),UPDATE=args.includes('--update'),ADDK=args.includes('--add-kind')?args[args.indexOf('--add-kind')+1]+'|':null,JSON_OUT=args.includes('--json');
const OUTI=args.indexOf('--out'),EXPI=args.indexOf('--export'),EXPORT=[],SELFTEST=args.includes('--selftest');
// official heights / floor counts (tools/real_heights.json, each row with its source): a hand-drawn
// building near a row may rise to the official height, or floors*3.6+6 m, where PLATEAU predates it
const REALH=(()=>{try{return JSON.parse(fs.readFileSync(path.join(__dirname,'real_heights.json'),'utf8')).rows;}catch(e){return [];}})();
function officialTop(x,z){let t=0;for(const r of REALH){if(Math.hypot(x-r.x,z-r.z)>(r.r||15))continue;
 const v=r.h?r.h*1.05+2:r.floors?r.floors*3.6+6:0;if(v>t)t=v;}return t;}
const GONE=JSON.parse('['+fs.readFileSync(path.join(__dirname,'build_street_fit.js'),'utf8').match(/const GONE=\[([\s\S]*?)\];/)[1].replace(/\/\/.*$/gm,'')+']'); // lots cleared since the survey: a yard there is right
const KNOWN=path.join(__dirname,'world_known.json'),SNAP=path.join(__dirname,'world_snapshot.json'),MOVES=path.join(__dirname,'world_moves_ok.json');
const city=JSON.parse(fs.readFileSync(path.join(ROOT,'dist/sky/city2.json')));
const lined=city.roads.map(r=>({c:r.c,p:r.p.map(q=>q.slice())})); // the street as mapped: which way it runs (a fitted lane bends a little round houses)
require('./street').fit(city.roads); // as drawn since v231: r.p moved a little, r.fa = half widths per side
const SKIP_ROAD=/^(pedestrian|footway|service|path|steps|cycleway|track|living_street)$/;
const CELL=50,rg={},segs=[],lg={},lsegs=[];
function gk(x,z){return Math.floor(x/CELL)+','+Math.floor(z/CELL);}
city.roads.forEach(r=>{if(SKIP_ROAD.test(r.c||''))return;
 for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],si=segs.length;segs.push([a,b,Math.max(r.fa[0][i-1],r.fa[0][i]),Math.max(r.fa[1][i-1],r.fa[1][i])]);
  for(let gx=Math.floor(Math.min(a[0],b[0])/CELL)-1;gx<=Math.floor(Math.max(a[0],b[0])/CELL)+1;gx++)
   for(let gz=Math.floor(Math.min(a[1],b[1])/CELL)-1;gz<=Math.floor(Math.max(a[1],b[1])/CELL)+1;gz++)(rg[gx+','+gz]=rg[gx+','+gz]||[]).push(si);}});
lined.forEach(r=>{if(SKIP_ROAD.test(r.c||''))return;
 for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],si=lsegs.length;lsegs.push([a,b]);
  for(let gx=Math.floor(Math.min(a[0],b[0])/CELL)-1;gx<=Math.floor(Math.max(a[0],b[0])/CELL)+1;gx++)
   for(let gz=Math.floor(Math.min(a[1],b[1])/CELL)-1;gz<=Math.floor(Math.max(a[1],b[1])/CELL)+1;gz++)(lg[gx+','+gz]=lg[gx+','+gz]||[]).push(si);}});
function roadDir(x,z,maxD){let best=maxD,ang=null;for(const i of lg[gk(x,z)]||[]){const [a,b]=lsegs[i];const vx=b[0]-a[0],vz=b[1]-a[1],L2=vx*vx+vz*vz||1;
 const t=Math.max(0,Math.min(1,((x-a[0])*vx+(z-a[1])*vz)/L2));const d=Math.hypot(x-a[0]-vx*t,z-a[1]-vz*t);if(d<best&&L2>100){best=d;ang=Math.atan2(vz,vx);}}return ang;}
function inRoad(x,z){for(const i of rg[gk(x,z)]||[]){const [a,b,hl,hr]=segs[i];const vx=b[0]-a[0],vz=b[1]-a[1],L2=vx*vx+vz*vz||1,hw=(z-a[1])*vx-(x-a[0])*vz>=0?hl:hr;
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
// every real building outline we have: PLATEAU roofs (buildings3.bin.gz), OSM (city2 + fill_buildings).
// city2 alone leaves out the outlines under hand-built landmarks, so it can't judge those.
const GD=require('./ground_data');const RT={};
(function(){const {roofs}=GD.readPlateau();for(const r of roofs)for(const t of r.tris){const h=r.h;const x0=Math.min(t[0],t[2],t[4]),x1=Math.max(t[0],t[2],t[4]),z0=Math.min(t[1],t[3],t[5]),z1=Math.max(t[1],t[3],t[5]);
  for(let gx=Math.floor(x0/CELL);gx<=Math.floor(x1/CELL);gx++)for(let gz=Math.floor(z0/CELL);gz<=Math.floor(z1/CELL);gz++)(RT[gx+','+gz]=RT[gx+','+gz]||[]).push({t,h,x0,x1,z0,z1});}
 for(const b of [...(city.buildings||[]),...GD.fill()]){const p=b.p;if(!p||p.length<3)continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;p.forEach(q=>{x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);});
  for(let gx=Math.floor(x0/CELL);gx<=Math.floor(x1/CELL);gx++)for(let gz=Math.floor(z0/CELL);gz<=Math.floor(z1/CELL);gz++)(RT[gx+','+gz]=RT[gx+','+gz]||[]).push({p,h:b.h||0,x0,x1,z0,z1});}})();
let realH=0;
function realAt(x,z,pad){pad=pad||0;let hit=false;realH=0;for(const e of RT[Math.floor(x/CELL)+','+Math.floor(z/CELL)]||[]){if(x<e.x0-pad||x>e.x1+pad||z<e.z0-pad||z>e.z1+pad)continue;
  if((e.t?GD.inTri(e.t,x,z):GD.inPoly(e.p,x,z))||(pad&&!e.t&&GD.distPoly(e.p,x,z)<pad)){hit=true;realH=Math.max(realH,e.h);}}return hit;}
// parks (OSM green): kiosks, stages, fountains and illuminations there have no building outline on purpose
const GREEN=(city.green||[]).map(p=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;p.forEach(q=>{x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);});return{p,x0,x1,z0,z1};});
function inGreen(x,z){return GREEN.some(G=>x>=G.x0&&x<=G.x1&&z>=G.z0&&z<=G.z1&&GD.inPoly(G.p,x,z));}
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
const WHY=args.indexOf('--why');const AT=args.indexOf('--at');if(AT>=0){const x=+args[AT+1],z=+args[AT+2];console.log('at',x,z,'inRoad',inRoad(x,z),'building dist',distToBuilding(x,z).toFixed(1),'h',lastH);process.exit(0);}
// N x N points over an object's footprint (the two local axes that lie flattest in the world)
function footSamples(bb,mw,N,cb){const e=mw.elements,ext=[bb.max.x-bb.min.x,bb.max.y-bb.min.y,bb.max.z-bb.min.z],up=[0,1,2].map(k=>{const L=Math.hypot(e[k*4],e[k*4+1],e[k*4+2])||1;return Math.abs(e[k*4+1])/L;});
 let vk=-1;for(const k of [0,1,2])if(ext[k]<=1e-4){vk=k;break;}if(vk<0){vk=0;for(const k of [1,2])if(up[k]>up[vk])vk=k;}
 const [ka,kb]=[0,1,2].filter(k=>k!==vk),bmin=[bb.min.x,bb.min.y,bb.min.z],q=[0,0,0],w=new THREE_V();
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){q[vk]=bmin[vk];q[ka]=bmin[ka]+ext[ka]*(i+.5)/N;q[kb]=bmin[kb]+ext[kb]*(j+.5)/N;w.set(q[0],q[1],q[2]).applyMatrix4(mw);cb(w.x,w.z);}}
// ---- self-test (--selftest): plant one deliberately misplaced thing of every kind into the
// real scene, run the same checks, and fail unless every one of them is caught.
const ST={planted:[],moved:null};
function stStack(...names){return 'Error\n'+names.map((n,i)=>'    at '+n+' (/selftest/underground.js:'+(i+1)+':1)').join('\n');}
// four areas (station north, station-Odori, Odori-Susukino, Susukino-Nakajima): one test spot of each sort in each
const ST_BANDS=[[-1100,-600],[-600,-150],[-150,500],[500,1300]];
function findSpots(z0,z1){const S={};
 // a wide carriageway, mid-block, not on a building / park / water
 for(const [a,b,hl,hr] of segs){const hw=Math.min(hl,hr),L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(hw<8||L<40)continue;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  if(Math.abs(m[0])>600||m[1]<z0||m[1]>=z1)continue;if(!inRoad(m[0],m[1])||realAt(m[0],m[1],0)||inGreen(m[0],m[1])||waterDist(m[0],m[1])<25)continue;
  S.road={x:m[0],z:m[1],hw,ux:(b[0]-a[0])/L,uz:(b[1]-a[1])/L};break;}
 // open ground: no road, no real building, no park, no water within 12 m
 const clear=(x,z,r)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const px=x+i*r,pz=z+j*r;if(inRoad(px,pz)||realAt(px,pz,2)||inGreen(px,pz)||waterDist(px,pz)<15)return false;}return true;};
 outer:for(let x=-600;x<=600;x+=7)for(let z=z0;z<z1;z+=7)if(clear(x,z,12)){S.open={x,z};break outer;}
 // inside a real building, 20 x 20 m, next to a street
 outer2:for(let x=-600;x<=600;x+=9)for(let z=z0;z<z1;z+=9){let ok=true,mh=0,mn=1e9;for(let i=-2;i<=2&&ok;i++)for(let j=-2;j<=2;j++){if(!realAt(x+i*5,z+j*5,0)){ok=false;break;}mh=Math.max(mh,realH);mn=Math.min(mn,realH);}
  if(!ok||mn<8||inGreen(x,z))continue;const ra=roadDir(x,z,30);if(ra===null)continue;S.bldg={x,z,h:mh,ra};break outer2;}
 return S;}
function plantSelftest(scene,THREE){ST.spots=[];
 const add=(name,geo,color,x,y,z,ry,kind)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color}));m.position.set(x,y,z);m.rotation.y=ry||0;m.userData.st=stStack(...[].concat(name));scene.add(m);ST.planted.push({kind,name:[].concat(name).join('<'),x:+x.toFixed(1),z:+z.toFixed(1)});return m;};
 ST_BANDS.forEach(([z0,z1],bi)=>{const S=findSpots(z0,z1);ST.spots.push(S);const R=S.road,O=S.open,B=S.bldg;const n=String(bi+1);
 if(!R||!O||!B){ST.err=(ST.err||'')+' area '+n+': no test spot ('+Object.keys(S).join(',')+')';return;}
 const along=(d)=>[R.x+R.ux*d,R.z+R.uz*d],px=-R.uz,pz=R.ux;
 // tree on the carriageway
 let p=along(-12);add('selfTestTree'+n,new THREE.ConeGeometry(2,8,8),0xffffff,p[0],4,p[1],0,'road');
 // park lawn laid across the road
 add('selfTestPark'+n,new THREE.BoxGeometry(60,0.6,60),0x3a7a3a,R.x,0.3,R.z,Math.atan2(R.uz,R.ux),'ground');
 // building partly over the road edge
 add('selfTestOver'+n,new THREE.BoxGeometry(30,20,30),0x999999,R.x-px*(R.hw+6),10,R.z-pz*(R.hw+6),-Math.atan2(R.uz,R.ux),'over');
 // river ribbon laid on dry land
 {const pos=[];for(let i=0;i<10;i++){const c=along(-40+i*8);pos.push(c[0]+px*3,0.3,c[1]+pz*3,c[0]-px*3,0.3,c[1]-pz*3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));add('selfTestRiver'+n,g,0x2060c0,0,0,0,0,'river');}
 // building where there is no real building
 add('selfTestNoBldg'+n,new THREE.BoxGeometry(16,20,16),0x999999,O.x,10,O.z,0,'bldg');
 // sign floating away from any building
 add(['signPlane','selfTestSign'+n],new THREE.PlaneGeometry(6,2),0xffffff,O.x,8,O.z,0,'sign') /* the middle of the open spot: at its edge it could hang on a survey house */;
 // building turned 10 degrees off its street
 add('selfTestAngle'+n,new THREE.BoxGeometry(20,B.h,20),0x999999,B.x,B.h/2,B.z,-(B.ra+10*Math.PI/180),'angle');
 // block far taller than the real roof
 let rh=0;for(let i=0;i<6;i++)for(let j=0;j<6;j++)if(realAt(B.x-5+(i+.5)*10/6,B.z-5+(j+.5)*10/6,1))rh=Math.max(rh,realH);const H=rh*1.15+40;add('selfTestTall'+n,new THREE.BoxGeometry(10,H,10),0x999999,B.x,H/2,B.z,-B.ra,'height');
 // plaza painted over a real building
 {const sh=new THREE.Shape([new THREE.Vector2(-10,-10),new THREE.Vector2(10,-10),new THREE.Vector2(10,10),new THREE.Vector2(-10,10)]);
  const m=add('selfTestPlainBody'+n,new THREE.ExtrudeGeometry(sh,{depth:B.h,bevelEnabled:false}),0x999999,B.x,0,B.z,0,'plain');m.rotation.x=-Math.PI/2;m.userData.lm='selfTestPlain'+n;ST.planted[ST.planted.length-1].name='selfTestPlain'+n;}
 add('selfTestYard'+n,new THREE.BoxGeometry(20,0.4,20),0xbbbbbb,B.x,0.2,B.z,-B.ra,'yard');});
 // move a real existing object by 3 m: the position snapshot must notice
 let target=null;scene.traverse(o=>{if(target||!o.isMesh||o.isInstancedMesh||!o.userData.st||!o.visible)return;const g=o.geometry;if(!g||g.type!=='BoxGeometry')return;const mk=maker(o.userData.st);if(mk==='(top)'||/Tree|Tram/.test(mk))return;target=o;});
 if(target){target.updateMatrixWorld(true);target.position.x+=3/(target.parent?target.parent.matrixWorld.getMaxScaleOnAxis():1);ST.moved=maker(target.userData.st)+'|Box';}}
function selftestReport(pts,snap){let miss=0;
 if(ST.err){console.log('selftest: FAIL',ST.err);process.exit(1);}
 console.log('selftest spots:',JSON.stringify(ST.spots));
 if(process.env.ST_DEBUG)console.log(JSON.stringify(pts.filter(p=>/selfTest/.test(p.maker))));
 for(const t of ST.planted){const hit=pts.find(p=>p.kind===t.kind&&new RegExp(t.name.split('<').pop()+'($|[|<])').test(String(p.maker)));
  console.log(hit?'  caught':'  MISSED',t.kind.padEnd(7),t.name);if(!hit)miss++;}
 const oldSnap=fs.existsSync(SNAP)?JSON.parse(fs.readFileSync(SNAP)):{};
 if(ST.moved){const l=(snap[ST.moved]||[]).slice().sort();const h=l.length+':'+crypto.createHash('sha1').update(l.join(';')).digest('hex').slice(0,12);
  const ok=oldSnap[ST.moved]&&oldSnap[ST.moved]!==h;console.log(ok?'  caught':'  MISSED','moved  ',ST.moved,'by 3 m');if(!ok)miss++;}
 else{console.log('  MISSED moved   (no object to move)');miss++;}
 console.log(miss?`selftest: FAIL (${miss} missed)`:'selftest: ok (every kind caught)');process.exit(miss?1:0);}
// --export: every drawn object as the renderer has it (taken from the running drawing code, no typed coordinates)
function hull(P){P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];
 for(const p of P){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p);}
 for(let i=P.length-1;i>=0;i--){const p=P[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}
 up.pop();lo.pop();return lo.concat(up);}
function exportObj(o,g,mw,st,y0,y1){const P=g.attributes.position,step=Math.max(1,Math.floor(P.count/1500)),pts=[],w=new THREE_V(),e=mw.elements;
 for(let i=0;i<P.count;i+=step){w.fromBufferAttribute(P,i).applyMatrix4(mw);pts.push([Math.round(w.x*10)/10,Math.round(w.z*10)/10]);}
 const mk=maker(st),mt=[].concat(o.material)[0],chain=[];String(st||'').split('\n').forEach(l=>{const m=l.match(/at (?:new )?([\w$.<>]+) \(.*underground\.js:(\d+)/);if(m&&!HELPERS.test(m[1])&&chain.length<5)chain.push(m[1].replace(/^.*\./,'')+':'+m[2]);}),rec={maker:mk,chain:chain.join('<'),line:lineOf(st),geo:g.type.replace('BufferGeometry','').replace('Geometry',''),y0:+y0.toFixed(1),y1:+y1.toFixed(1),
  yaw:+(Math.atan2(-e[2],e[0])*180/Math.PI).toFixed(1),hull:hull(pts)};
 if(o.userData.lm)rec.lm=o.userData.lm;if(mt&&mt.color)rec.color='#'+mt.color.getHexString();if(mt&&mt.map)rec.textured=true;
 if(/signPlane|texPlane/.test(mk))rec.sign=true;
 // a water ribbon: pairs of edge points -> centre line
 if(/[Rr]iver/.test(String(st||''))&&mt&&mt.color&&mt.color.b>0.25&&y1<1.5){const C=[];for(let i=0;i+1<P.count;i+=2){const a=new THREE_V().fromBufferAttribute(P,i).applyMatrix4(mw),b=new THREE_V().fromBufferAttribute(P,i+1).applyMatrix4(mw);C.push([+((a.x+b.x)/2).toFixed(1),+((a.z+b.z)/2).toFixed(1)]);}rec.centerline=C;}
 const c=rec.hull.reduce((s,p)=>[s[0]+p[0],s[1]+p[1]],[0,0]);rec.x=+(c[0]/(rec.hull.length||1)).toFixed(1);rec.z=+(c[1]/(rec.hull.length||1)).toFixed(1);
 EXPORT.push(rec);}
let THREE_V=null;const LOWB={on:true};
(async()=>{
 // ?wi=: a fixed day inside the illumination season. With the real date the market and the light arches
 // vanish on 12-26 (and more in Feb and Mar) and every publish stopped on "MOVED" (2026-12-26).
 // fxTime: a fixed evening hour too: some lights are only shown at night, so by day one read as gone (2026-12-28).
 const t0=Date.now();const r=await load(process.env.CW_LANG||'ja',{stacks:true,search:process.env.CW_SEARCH||'?wi=20261220&fxTime=20'});const {scene,THREE}=r;THREE_V=THREE.Vector3;if(SELFTEST)plantSelftest(scene,THREE);scene.updateMatrixWorld(true);
 const v=new THREE.Vector3(),m4=new THREE.Matrix4();
 const onRoad={},signOff={},overRoad={},noBldg={},angleOff={},tooTall={},onGround={},onBldg={},pts=[],snap={},signs=[],solids={},riverOff={};
 // the planted median of Ekimae-dori: the strip between the two carriageways, whose drawn widths
 // meet in the middle (city2.json lines run 5.5 m either side of this line); 3 m each way is not lane
 const EKI=[[-116,-835],[-101,-750],[-92,-700],[-73,-600],[-45,-450],[-17,-300],[2,-200],[21,-100],[40,0],[59,100],[76,200],[95,300],[106,360]];
 const onMedian=(x,z)=>{for(let i=1;i<EKI.length;i++){const a=EKI[i-1],b=EKI[i];if(z<a[1]||z>b[1])continue;return Math.abs(x-a[0]-(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))*0.983<3;}return false;};
 function visit(o,mw,st){const g=o.geometry;if(!g)return;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox;
  let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  for(const x of [bb.min.x,bb.max.x])for(const y of [bb.min.y,bb.max.y])for(const z of [bb.min.z,bb.max.z]){v.set(x,y,z).applyMatrix4(mw);
   y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);}
  if(EXPI>=0&&g.attributes&&g.attributes.position)exportObj(o,g,mw,st,y0,y1);
  const mc=o.material&&o.material.color,blue=mc&&mc.b>0.25&&mc.b>mc.r*1.5&&mc.b>mc.g*1.1;
  // only the water surface itself (blue) must lie on the real water; banks, roads and parks are offset on purpose
  if(blue&&y1<1.5&&y0>-0.5&&/at (?:new )?\w*[Rr]iver\w* \(/.test(String(st||''))&&g.attributes&&g.attributes.position){const rn=(String(st).match(/at (?:new )?(\w*[Rr]iver\w*) \(/)||[])[1];const mk0='river|'+rn+'<'+maker(st)+'|'+g.type.replace('BufferGeometry','').replace('Geometry','');
   const P=g.attributes.position,C=[],w2=new THREE.Vector3();let off=0;
   // ribbon = pairs of edge vertices; test the centre line, also halfway between sections (a straight cut between two points can leave the water)
   for(let i=0;i+1<P.count;i+=2){v.fromBufferAttribute(P,i).applyMatrix4(mw);w2.fromBufferAttribute(P,i+1).applyMatrix4(mw);C.push([(v.x+w2.x)/2,(v.z+w2.z)/2]);}
   for(let i=0;i<C.length;i++){const q=[C[i]];if(i+1<C.length)q.push([(C[i][0]+C[i+1][0])/2,(C[i][1]+C[i+1][1])/2]);
    for(const [x,z] of q){if(x<-1400||x>1400||z<-1400||z>2000)continue;const d=waterDist(x,z);if(d>8){off++;pts.push({x:+x.toFixed(1),z:+z.toFixed(1),y:0.5,kind:'river',maker:mk0,d:+d.toFixed(1)});}}}
   if(off)riverOff[mk0]=(riverOff[mk0]||0)+off;}
  // a ground surface (park lawn, plaza, snow) lying across a real road: the park closes the street
  if(y1<2.5&&y0>-0.5&&(x1-x0)*(z1-z0)>80&&x1-x0<500&&z1-z0<500&&!blue&&!/Tram|tram|road|Road|crosswalk|zebra|asphalt|ekimaeDori|bridge|Bridge/.test(maker(st))&&waterDist((x0+x1)/2,(z0+z1)/2)>6){let n=0,k=0;footSamples(bb,mw,8,(x,z)=>{k++;if(inRoad(x,z))n++;});
   if(LOWB.on&&(x1-x0)*(z1-z0)>300&&!GONE.some(b=>(x0+x1)/2>b[0]&&(x0+x1)/2<b[2]&&(z0+z1)/2>b[1]&&(z0+z1)/2<b[3])){let nb=0;footSamples(bb,mw,8,(x,z)=>{if(realAt(x,z,0))nb++;});if(nb/k>=0.3){const yk=maker(st)+'|'+g.type.replace('BufferGeometry','').replace('Geometry','');(onBldg[yk]=onBldg[yk]||[]).push([+((x0+x1)/2).toFixed(1),+((z0+z1)/2).toFixed(1),Math.round(nb/k*100),lineOf(st)]);pts.push({x:+((x0+x1)/2).toFixed(1),z:+((z0+z1)/2).toFixed(1),y:0.5,kind:'yard',maker:yk,pct:Math.round(nb/k*100)});}}
   if(n/k>=0.12){const gk2=maker(st)+'|'+g.type.replace('BufferGeometry','').replace('Geometry','');(onGround[gk2]=onGround[gk2]||[]).push([+((x0+x1)/2).toFixed(1),+((z0+z1)/2).toFixed(1),Math.round(n/k*100),lineOf(st)]);pts.push({x:+((x0+x1)/2).toFixed(1),z:+((z0+z1)/2).toFixed(1),y:0.5,kind:'ground',maker:gk2,pct:Math.round(n/k*100)});}}
  if(y1<0.6||y0<-1.5||y0>80)return;if(x1-x0>500||z1-z0>500)return;
  const mk=maker(st)+'|'+g.type.replace('BufferGeometry','').replace('Geometry','');const cx=(x0+x1)/2,cz=(z0+z1)/2;
  if(!/Tram/.test(mk))(snap[mk]=snap[mk]||[]).push(Math.round(cx*2)/2+','+Math.round(cz*2)/2+','+Math.round(y1*2)/2);
  // a low deck or rail over the real water is a bridge: it belongs on the road
  const bridge=y1-y0<3&&y1<5&&waterDist(cx,cz)<4;
  const sx=bb.max.x-bb.min.x,sy=bb.max.y-bb.min.y,sz=bb.max.z-bb.min.z,flat=sz<1e-4;const N=6;let inr=0,inb=0,maxRH=0;if(bridge)return;
  // a building-sized solid must stand on a real building footprint and keep off the road
  const big=!flat&&y1-y0>6&&(x1-x0)*(z1-z0)>60&&!/Tree|tree|Tram|lamp|Lamp|signPlane|texPlane/.test(mk);
  const solidC=!/signPlane|texPlane/.test(mk)&&y1-y0>5&&(x1-x0)*(z1-z0)>40&&!/Tree|tree|Tram/.test(mk);
  // footprint = the two local axes that lie flattest in the world (an extrude is turned on its side,
  // so local z can be its height); a thin axis (plane) is never the height
  const e=mw.elements,ext=[sx,sy,sz],up=[0,1,2].map(k=>{const L=Math.hypot(e[k*4],e[k*4+1],e[k*4+2])||1;return Math.abs(e[k*4+1])/L;});
  let vk=0;for(const k of [1,2])if(ext[k]>1e-4&&(ext[vk]<=1e-4||up[k]>up[vk]))vk=k;if(flat)vk=1;
  const [ka,kb]=[0,1,2].filter(k=>k!==vk),bmin=[bb.min.x,bb.min.y,bb.min.z],q3=[0,0,0];
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const fx=(i+.5)/N,fz=(j+.5)/N;
   q3[vk]=bmin[vk];q3[ka]=bmin[ka]+ext[ka]*fx;q3[kb]=bmin[kb]+ext[kb]*fz;
   v.set(q3[0],q3[1],q3[2]).applyMatrix4(mw);if(inRoad(v.x,v.z))inr++;if((big||solidC)&&realAt(v.x,v.z,1)){inb++;maxRH=Math.max(maxRH,realH);}}
  if(big&&g.type==='BoxGeometry'&&(x1-x0)*(z1-z0)>150){const ra=roadDir(cx,cz,Math.max(x1-x0,z1-z0)/2+25);if(ra!==null){const ya=Math.atan2(e[2],e[0]);const dq=a=>{let d=Math.abs(((ya-a)%(Math.PI/2)+Math.PI/2)%(Math.PI/2));return Math.min(d,Math.PI/2-d);};
    // a building faces its own street: compare with the nearest real road (within 25 m of the building)
    const d=dq(ra);
    if(d>4*Math.PI/180){(angleOff[mk]=angleOff[mk]||[]).push([+cx.toFixed(1),+cz.toFixed(1),+(d*180/Math.PI).toFixed(1),lineOf(st)]);pts.push({x:+cx.toFixed(1),z:+cz.toFixed(1),y:+y1.toFixed(1),kind:'angle',maker:mk,deg:+(d*180/Math.PI).toFixed(1)});}}}
  if(big){const fr=inr/(N*N),fb=inb/(N*N);
   // stands on real buildings but rises well above their real (PLATEAU / OSM) roofs: a stray block
   if(!/standBoard/.test(st)&&fb>=0.5&&maxRH>3&&y1>maxRH*1.15+4&&!(officialTop(cx,cz)>=y1)){(tooTall[mk]=tooTall[mk]||[]).push([+cx.toFixed(1),+cz.toFixed(1),+(y1-maxRH).toFixed(1),lineOf(st)]);pts.push({x:+cx.toFixed(1),z:+cz.toFixed(1),y:+y1.toFixed(1),kind:'height',maker:mk,over:+(y1-maxRH).toFixed(1)});}
   if(fr>=0.15&&fr<0.5){(overRoad[mk]=overRoad[mk]||[]).push([+cx.toFixed(1),+cz.toFixed(1),Math.round(fr*100),lineOf(st)]);pts.push({x:+cx.toFixed(1),z:+cz.toFixed(1),y:+y1.toFixed(1),kind:'over',maker:mk,pct:Math.round(fr*100)});}
   if(fb<0.3&&fr<0.5&&!(y1<25&&inGreen(cx,cz))){(noBldg[mk]=noBldg[mk]||[]).push([+cx.toFixed(1),+cz.toFixed(1),Math.round(fb*100),lineOf(st)]);pts.push({x:+cx.toFixed(1),z:+cz.toFixed(1),y:+y1.toFixed(1),kind:'bldg',maker:mk,pct:Math.round(fb*100)});}}
  const isSign=/signPlane|texPlane/.test(mk);
  // a tree counts once, by its trunk (winterTree|Cylinder): its limbs and skirts stand where the trunk stands
  if(inr/(N*N)>=0.5&&!/Tram/.test(mk)&&!/^batchLimb|^winterTree.*\|Cone$/.test(mk)&&!(/ekimaeDori/.test(mk)&&(x1-x0)*(z1-z0)<40&&onMedian(cx,cz))){(onRoad[mk]=onRoad[mk]||[]).push([+cx.toFixed(1),+cz.toFixed(1),lineOf(st)]);pts.push({x:+cx.toFixed(1),z:+cz.toFixed(1),y:+y1.toFixed(1),kind:'road',maker:mk,line:lineOf(st)});}
  // a board on its own posts is no wall sign: tools/check_signs.js looks after those
  if(isSign&&!/standBoard|buildTram/.test(st))signs.push({mk,cx,cz,y0,y1,yc:(y0+y1)/2,st});
  else if(y1-y0>5&&(x1-x0)*(z1-z0)>40&&!/Tree|tree|Tram/.test(mk)){const inv=new THREE.Matrix4().copy(mw).invert();const s3=new THREE.Vector3();mw.decompose(new THREE.Vector3(),new THREE.Quaternion(),s3);
   const so={mk,fb:inb/(N*N),bb:bb.clone(),inv,sc:Math.min(Math.abs(s3.x),Math.abs(s3.z))||1,y0,y1};for(let gx=Math.floor(x0/CELL);gx<=Math.floor(x1/CELL);gx++)for(let gz=Math.floor(z0/CELL);gz<=Math.floor(z1/CELL);gz++)(solids[gx+','+gz]=solids[gx+','+gz]||[]).push(so);}}
 // the houses of the survey as they are drawn now (upright faces): a sign may hang on one of those too
 const cw=new Map(),cv=new THREE.Vector3();
 function cityWalls(o){const P=o.geometry.attributes.position;if(!P||o.geometry.type==='SphereGeometry')return;const I=o.geometry.index?o.geometry.index.array:null,n=I?I.length:P.count;
  for(let t=0;t<n;t+=3){const p=[];let hi=-1e9;for(let q=0;q<3;q++){cv.fromBufferAttribute(P,I?I[t+q]:t+q).applyMatrix4(o.matrixWorld);p.push([cv.x,cv.z]);hi=Math.max(hi,cv.y);}
   let L=0,e=null;for(const [a,b] of [[0,1],[1,2],[2,0]]){const l=Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1]);if(l>L){L=l;e=[...p[a],...p[b]];}}
   if(L<1.5||Math.abs((p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[2][0]-p[0][0])*(p[1][1]-p[0][1]))>0.05*L)continue;
   for(let gx=Math.floor(Math.min(e[0],e[2])/20);gx<=Math.floor(Math.max(e[0],e[2])/20);gx++)for(let gz=Math.floor(Math.min(e[1],e[3])/20);gz<=Math.floor(Math.max(e[1],e[3])/20);gz++){const k=gx+','+gz;let l=cw.get(k);if(!l)cw.set(k,l=[]);l.push([e,hi]);}}}
 function onCity(g){for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(const [e,hi] of cw.get((Math.floor(g.cx/20)+dx)+','+(Math.floor(g.cz/20)+dz))||[]){if(hi<g.yc)continue;const ax=e[2]-e[0],az=e[3]-e[1],u=Math.max(0,Math.min(1,((g.cx-e[0])*ax+(g.cz-e[1])*az)/(ax*ax+az*az)));if(Math.hypot(g.cx-e[0]-u*ax,g.cz-e[1]-u*az)<1.5)return true;}return false;}
 (function walk(o){if(!o.visible)return;o.children.forEach(walk);if(!o.isMesh)return;const mt=[].concat(o.material)[0];if(mt&&mt.type==='ShaderMaterial'){cityWalls(o);return;}
  if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.premultiply(o.matrixWorld);visit(o,m4,o.userData.stList&&o.userData.stList[i]);}}
  else visit(o,o.matrixWorld,o.userData.st);})(scene);
 // signs: must touch a drawn building (box) at the sign's own height
 const lv=new THREE.Vector3();
 for(const g of signs){let best=1e9;const gx=Math.floor(g.cx/CELL),gz=Math.floor(g.cz/CELL);
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(const so of solids[(gx+dx)+','+(gz+dz)]||[]){if(g.yc<so.y0-1||g.yc>so.y1+1.5)continue;if(so.fb<0.3)continue; // a sign on a drawn thing that has no real building under it is itself adrift
   lv.set(g.cx,g.yc,g.cz).applyMatrix4(so.inv);const b=so.bb;const ddx=Math.max(b.min.x-lv.x,0,lv.x-b.max.x),ddz=Math.max(b.min.z-lv.z,0,lv.z-b.max.z);
   const dd=Math.hypot(ddx,ddz)*so.sc;if(WHY>=0&&Math.hypot(g.cx-+args[WHY+1],g.cz-+args[WHY+2])<2&&dd<5)console.log('  why',g.mk,'near',so.mk,dd.toFixed(1),so.y0.toFixed(1),so.y1.toFixed(1));best=Math.min(best,dd);}
  if(best>3&&!onCity(g)){const d=best>1e8?99:best;(signOff[g.mk]=signOff[g.mk]||[]).push([+g.cx.toFixed(1),+g.cz.toFixed(1),+d.toFixed(1),lineOf(g.st)]);pts.push({x:+g.cx.toFixed(1),z:+g.cz.toFixed(1),y:+g.y1.toFixed(1),kind:'sign',maker:g.mk,d:+d.toFixed(1)});}}
 // plain box: a landmark building (userData.lm extrude) whose outer walls carry windows / signs on
 // less than 30% of their area, so it shows as a blank grey box (Ramen Yokocho, 2026-12-16; idea from Muse's audit)
 const plainBox={};{const lms=[],planes=[],bx=new THREE.Box3();
  scene.traverse(o=>{if(!o.isMesh||!o.visible||!o.geometry)return;
   if(o.userData.lm&&o.geometry.type==='ExtrudeGeometry'){bx.setFromObject(o);lms.push({lm:o.userData.lm,x0:bx.min.x,x1:bx.max.x,z0:bx.min.z,z1:bx.max.z,y0:bx.min.y,y1:bx.max.y});return;}
   const mt=[].concat(o.material)[0];if(!mt||!mt.map||!/signPlane|texPlane/.test(maker(o.userData.st)))return;bx.setFromObject(o);
   planes.push({cx:(bx.min.x+bx.max.x)/2,cz:(bx.min.z+bx.max.z)/2,w:Math.max(bx.max.x-bx.min.x,bx.max.z-bx.min.z),h:bx.max.y-bx.min.y,y1:bx.max.y});});
  for(const b of lms){const h=b.y1-Math.max(0,b.y0);if(h<6)continue;const wall=2*((b.x1-b.x0)+(b.z1-b.z0))*h;let cov=0;
   for(const p of planes)if(p.cx>b.x0-4&&p.cx<b.x1+4&&p.cz>b.z0-4&&p.cz<b.z1+4&&p.y1>2)cov+=p.w*p.h;
   const ratio=cov/wall;if(ratio<0.3){const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;(plainBox[b.lm]=plainBox[b.lm]||[]).push([+cx.toFixed(1),+cz.toFixed(1),Math.round(ratio*100)]);
    pts.push({x:+cx.toFixed(1),z:+cz.toFixed(1),y:+b.y1.toFixed(1),kind:'plain',maker:b.lm,pct:Math.round(ratio*100)});}}}
 const cur={};for(const [k,l] of Object.entries(plainBox))cur['plain|'+k]=l.length;for(const [k,l] of Object.entries(onRoad))cur['road|'+k]=l.length;for(const [k,l] of Object.entries(signOff))cur['sign|'+k]=l.length;for(const [k,n] of Object.entries(riverOff))cur[k]=n;for(const [k,l] of Object.entries(overRoad))cur['over|'+k]=l.length;for(const [k,l] of Object.entries(noBldg))cur['bldg|'+k]=l.length;for(const [k,l] of Object.entries(angleOff))cur['angle|'+k]=l.length;for(const [k,l] of Object.entries(tooTall))cur['height|'+k]=l.length;for(const [k,l] of Object.entries(onGround))cur['ground|'+k]=l.length;for(const [k,l] of Object.entries(onBldg))cur['yard|'+k]=l.length;
 const hash={};for(const [k,l] of Object.entries(snap)){l.sort();hash[k]=l.length+':'+crypto.createHash('sha1').update(l.join(';')).digest('hex').slice(0,12);}
 const total=Object.values(cur).reduce((a,b)=>a+b,0);
 const roadN=Object.values(onRoad).reduce((a,l)=>a+l.length,0),signN=Object.values(signOff).reduce((a,l)=>a+l.length,0);
 const riverN=Object.values(riverOff).reduce((a,b)=>a+b,0),overN=Object.values(overRoad).reduce((a,l)=>a+l.length,0),bldgN=Object.values(noBldg).reduce((a,l)=>a+l.length,0),angleN=Object.values(angleOff).reduce((a,l)=>a+l.length,0),heightN=Object.values(tooTall).reduce((a,l)=>a+l.length,0),groundN=Object.values(onGround).reduce((a,l)=>a+l.length,0),plainN=Object.values(plainBox).reduce((a,l)=>a+l.length,0),yardN=Object.values(onBldg).reduce((a,l)=>a+l.length,0);
 console.log(`world: ${roadN} on roads, ${signN} signs away from buildings, ${riverN} river points off the real water, ${overN} buildings over a road edge, ${bldgN} buildings with no real building under them, ${angleN} buildings turned off their street, ${heightN} buildings far above the real roof, ${groundN} park/plaza surfaces across a road, ${yardN} yards/plazas drawn over real buildings, ${plainN} landmark buildings with blank walls (${((Date.now()-t0)/1000).toFixed(1)}s)`);
 if(JSON_OUT){const d=path.join(ROOT,'screenshots/survey');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,'drift.json'),JSON.stringify({roadN,signN,riverN,overN,bldgN,angleN,heightN,groundN,yardN,plainN,pts}));}
 if(EXPI>=0){fs.writeFileSync(args[EXPI+1],JSON.stringify({about:'every drawn object above ground, taken from the running 3D code by tools/check_world.js --export. x = metres east, z = metres south of 43.059,141.352. hull = outline seen from above, y0/y1 = bottom/top (m), yaw = turn of the local x axis (deg), line = underground.js line of the maker, centerline = river ribbons.',file:process.env.UG_FILE||'dist/underground/underground.js',count:EXPORT.length,objects:EXPORT}));console.log('exported',EXPORT.length,'objects to',args[EXPI+1]);}
 if(OUTI>=0)fs.writeFileSync(args[OUTI+1],JSON.stringify({file:process.env.UG_FILE||'dist/underground/underground.js',roadN,signN,riverN,overN,bldgN,angleN,heightN,groundN,yardN,plainN,pts}));
 if(SELFTEST)return selftestReport(pts,snap);
 if(args.includes('--list')){for(const [k,l] of Object.entries(onRoad).sort((a,b)=>b[1].length-a[1].length))console.log(' road',String(l.length).padStart(5),k,JSON.stringify(l.slice(0,3)));
  for(const [k,l] of Object.entries(signOff).sort((a,b)=>b[1].length-a[1].length))console.log(' sign',String(l.length).padStart(5),k,JSON.stringify(l.slice(0,4)));
  for(const [k,l] of Object.entries(overRoad).sort((a,b)=>b[1].length-a[1].length))console.log(' over',String(l.length).padStart(5),k,JSON.stringify(l.slice(0,4)));
  for(const [k,l] of Object.entries(noBldg).sort((a,b)=>b[1].length-a[1].length))console.log(' bldg',String(l.length).padStart(5),k,JSON.stringify(l.slice(0,4)));
  for(const [k,l] of Object.entries(angleOff).sort((a,b)=>b[1].length-a[1].length))console.log(' angle',String(l.length).padStart(5),k,JSON.stringify(l.slice(0,4)));
  for(const [k,l] of Object.entries(tooTall).sort((a,b)=>b[1].length-a[1].length))console.log(' height',String(l.length).padStart(5),k,JSON.stringify(l.slice(0,4)));
  for(const [k,l] of Object.entries(onGround).sort((a,b)=>b[1].length-a[1].length))console.log(' ground',String(l.length).padStart(5),k,JSON.stringify(l.slice(0,4)));
  for(const [k,l] of Object.entries(onBldg).sort((a,b)=>b[1].length-a[1].length))console.log(' yard',String(l.length).padStart(5),k,JSON.stringify(l.slice(0,4)));
  for(const [k,l] of Object.entries(plainBox))console.log(' plain',String(l.length).padStart(5),k,JSON.stringify(l.slice(0,4)));}
 const known=fs.existsSync(KNOWN)?JSON.parse(fs.readFileSync(KNOWN)):{};
 const oldSnap=fs.existsSync(SNAP)?JSON.parse(fs.readFileSync(SNAP)):null;
 const movesOk=fs.existsSync(MOVES)?JSON.parse(fs.readFileSync(MOVES)):[];
 if(UPDATE){const nk={};for(const [k,n] of Object.entries(cur)){if(known[k]===undefined&&Object.keys(known).length&&!(ADDK&&k.startsWith(ADDK))){console.log('  refusing to add NEW finding to known list:',k,n);process.exitCode=1;continue;}
   nk[k]=Math.min(n,known[k]===undefined?n:known[k]);}
  fs.writeFileSync(KNOWN,JSON.stringify(nk,null,1)+'\n');fs.writeFileSync(SNAP,JSON.stringify(hash,null,0).replace(/,"/g,',\n"')+'\n');fs.writeFileSync(MOVES,'[]\n');
  console.log('updated world_known.json, world_snapshot.json; cleared world_moves_ok.json');return;}
 let bad=0;
 for(const [k,n] of Object.entries(cur)){const kn=known[k]||0;if(n>kn){bad++;console.log(`  NEW ${k}: ${n} (known ${kn})`,JSON.stringify((k.startsWith('road|')?onRoad[k.slice(5)]:k.startsWith('sign|')?signOff[k.slice(5)]:k.startsWith('over|')?overRoad[k.slice(5)]:k.startsWith('bldg|')?noBldg[k.slice(5)]:k.startsWith('angle|')?angleOff[k.slice(6)]:k.startsWith('height|')?tooTall[k.slice(7)]:k.startsWith('ground|')?onGround[k.slice(7)]:k.startsWith('yard|')?onBldg[k.slice(5)]:k.startsWith('plain|')?plainBox[k.slice(6)]:[]).slice(0,4)));}}
 for(const [k,kn] of Object.entries(known)){const n=cur[k]||0;if(n<kn)console.log(`  fixed ${k}: ${kn} -> ${n} (run --update to shrink the list)`);}
 if(oldSnap){const moved=[];const all=new Set([...Object.keys(oldSnap),...Object.keys(hash)]);
  for(const k of all)if(oldSnap[k]!==hash[k]&&!movesOk.some(p=>k.includes(p)))moved.push(k);
  if(moved.length){bad++;console.log(`  MOVED (not in world_moves_ok.json): ${moved.length} makers`);moved.slice(0,25).forEach(k=>console.log('   ',k,oldSnap[k]||'(new)','->',hash[k]||'(gone)'));
   console.log('  If these moves are the fix: add the maker names to tools/world_moves_ok.json, then node tools/check_world.js --update');}}
 if(bad){console.log('check_world: FAIL');process.exit(1);}console.log('check_world: ok');
})().catch(e=>{console.error(e);process.exit(1);});
