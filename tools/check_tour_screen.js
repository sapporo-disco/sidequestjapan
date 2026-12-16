// Trial page /ja/underground-real/: what the visitor really sees.
// check_tour_walls tests only meshes tagged as walls and an ideal camera.
// This one plays the tour frame by frame (30 fps) with the page's own
// animate loop and camera (tools/scene_headless.js drive mode), and for
// every frame of the walk, the exit climb and the gate scene tests the
// line from the camera to the arrow head against EVERY mesh that is drawn
// at that moment (live opacity >= 0.25): buildings, park sheets, props,
// gate rooms ... It also fails when a mesh is closer than 0.4 m to the
// camera (the near plane cuts it open). The route line, arrow and
// walkers are left out.
// Found this way on 2026-12-14: the gate room's side wall (79 Odori
// routes), the COCONO wall at exit S4, the Odori park sheet over the
// stairwell, the Susukino / Sapporo buildings an exit comes up inside.
// Usage: node tools/check_tour_screen.js [start:dest ...]   LIVE=1: the live page
//   no args: one route for every exit (about 3 min). ALL=1: every route.
// Written 2026-12-14 (Claude).
const {load}=require('./scene_headless');
const comb=require('./ugreal_comb');
const fs=require('fs'),path=require('path');
const tsrc=fs.readFileSync(path.join(__dirname,'check_tour_walls.js'),'utf8');
const tri=new Function(tsrc.slice(tsrc.indexOf('function tri('),tsrc.indexOf('function walls('))+';return tri;')();
// one route for every exit code (exitPlan.code), plus the cases above
const DEFAULT=('odori:nikko odori:forza odori:richEkimae odori:cross odori:grand odori:kokoEkimae odori:resol '+
 'odori:sosei odori:stream odori:tokurei odori:apa odori:ana odori:rb odori:sangran odori:knot odori:newbudget '+
 'odori:soseiSquare odori:odoripark odori:busTerminal odori:kokoSusukino odori:hashimoto odori:richmond '+
 'sapporo:apa susukino:resol').split(' ');
// Known and accepted, one route only (Odori station to Odori park, 43 m
// underground, overview camera): the camera brushes a post of the event
// booth and comes up over the road layer. Only shrink this list.
// The road-layer hit is keyed by what the source line draws (asphalt /
// shoulder ribbons), not by its line number, which moves with every edit
// above it (2026-12-16: 27xx -> 28xx broke the old regex).
const UGSRC=fs.readFileSync(path.join(__dirname,'../dist/underground/underground.js'),'utf8').split('\n');
const roadLine=k=>{const m=/^@(\d+)$/.exec(k);if(!m)return false;const n=+m[1];
 return [n-2,n-1,n].some(i=>/roadGeo\(|var (shoulder|asphalt)=/.test(UGSRC[i-1]||''));};
const KNOWN={'odori:odoripark':{test:k=>/^box \(/.test(k)||roadLine(k)}};
function ptTri(p,t){const[a,b,c]=t;const sub=(u,v)=>[u[0]-v[0],u[1]-v[1],u[2]-v[2]],dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
 const ab=sub(b,a),ac=sub(c,a),ap=sub(p,a);const d1=dot(ab,ap),d2=dot(ac,ap);let q;
 if(d1<=0&&d2<=0)q=a;else{const bp=sub(p,b),d3=dot(ab,bp),d4=dot(ac,bp);
 if(d3>=0&&d4<=d3)q=b;else{const vc=d1*d4-d3*d2;
 if(vc<=0&&d1>=0&&d3<=0){const v=d1/(d1-d3);q=[a[0]+ab[0]*v,a[1]+ab[1]*v,a[2]+ab[2]*v];}else{const cp=sub(p,c),d5=dot(ab,cp),d6=dot(ac,cp);
 if(d6>=0&&d5<=d6)q=c;else{const vb=d5*d2-d1*d6;
 if(vb<=0&&d2>=0&&d6<=0){const w=d2/(d2-d6);q=[a[0]+ac[0]*w,a[1]+ac[1]*w,a[2]+ac[2]*w];}else{const va=d3*d6-d5*d4;
 if(va<=0&&(d4-d3)>=0&&(d5-d6)>=0){const w=(d4-d3)/((d4-d3)+(d5-d6));q=[b[0]+(c[0]-b[0])*w,b[1]+(c[1]-b[1])*w,b[2]+(c[2]-b[2])*w];}
 else{const den=1/(va+vb+vc),v=vb*den,w=vc*den;q=[a[0]+ab[0]*v+ac[0]*w,a[1]+ab[1]*v+ac[1]*w,a[2]+ab[2]*v+ac[2]*w];}}}}}}
 return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);}
let OFF=0;
function origin(m){const l=(m.userData.st||'').split('\n').filter(x=>/underground\.js/.test(x));
 return l.slice(0,3).map(x=>x.trim().replace(/^at /,'').replace(/\(.*underground\.js:(\d+):\d+\)/,(a,n)=>'('+(n-OFF)+')').replace(/^.*underground\.js:(\d+):\d+$/,(a,n)=>'@'+(n-OFF))).join(' < ')||'?';}
function effOp(m){for(let o=m;o;o=o.parent)if(!o.visible)return 0;const mat=Array.isArray(m.material)?m.material[0]:m.material;
 if(!mat||mat.visible===false||mat.colorWrite===false)return 0;return mat.transparent?mat.opacity:1;}
const SKIP=/drawRoute|routeChevrons|pulse|placeArrow|makeArrow|walker|People|person/;
// test only the two innermost frames: the whole corridor (walls, ceilings,
// stair shafts) is built from inside drawRoute, and matching the full
// stack left it out of the check (2026-12-16, exit ceiling on live).
const skipMesh=m=>SKIP.test((m.userData.st||'').split('\n').filter(x=>/underground\.js|ug-real/.test(x)).slice(0,2).join('\n'));
async function checkRoute(file,rt){
 const[s,d]=rt.split(':');
 const r=await load('ja',{file:process.env.LIVE?undefined:file,search:'?from='+s+'&to='+d+(process.env.EXTRA_SEARCH||''),drive:true,stacks:true});
 const w=r.ctx,G=()=>w.__G(),cam=G().camera,THREE=r.THREE;
 if(!G().tour)return{skip:'no tour'};
 let T=null,grid=null,M=null,nMesh=-1;const S=4;
 const tmp=new THREE.Matrix4(),me=new THREE.Matrix4();
 function build(){T=[];grid=new Map();M=[];const t=G().tour;
  let bx0=1e9,bx1=-1e9,bz0=1e9,bz1=-1e9;t.path.forEach(p=>{bx0=Math.min(bx0,p.x);bx1=Math.max(bx1,p.x);bz0=Math.min(bz0,p.z);bz1=Math.max(bz1,p.z);});
  r.scene.updateMatrixWorld(true);
  r.scene.traverse(m=>{if(!m.isMesh)return;const g=m.geometry;if(!g||!g.attributes.position)return;
   if(skipMesh(m))return;
   const pos=g.attributes.position,ix=g.index,n=ix?ix.count:pos.count,inst=m.isInstancedMesh?m.count:1;
   if(n>200000)return;
   for(let k2=0;k2<inst;k2++){
    if(m.isInstancedMesh){m.getMatrixAt(k2,tmp);me.multiplyMatrices(m.matrixWorld,tmp);}else me.copy(m.matrixWorld);
    const e=me.elements;
    const P=i=>{const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);return[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]];};
    const mid=M.length;M.push(m);
    for(let k=0;k+2<n;k+=3){const a=P(ix?ix.getX(k):k),b=P(ix?ix.getX(k+1):k+1),c=P(ix?ix.getX(k+2):k+2);
     const xa=Math.min(a[0],b[0],c[0]),xb=Math.max(a[0],b[0],c[0]),za=Math.min(a[2],b[2],c[2]),zb=Math.max(a[2],b[2],c[2]);
     if(xb<bx0-60||xa>bx1+60||zb<bz0-60||za>bz1+60)continue;
     if(Math.min(a[1],b[1],c[1])>40)continue;
     const x0=Math.floor(xa/S),x1=Math.floor(xb/S),z0=Math.floor(za/S),z1=Math.floor(zb/S);
     if((x1-x0+1)*(z1-z0+1)>3000)continue;
     const id=T.length;T.push([a,b,c,mid]);
     for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const kk=x+','+z;if(!grid.has(kk))grid.set(kk,[]);grid.get(kk).push(id);}}}});}
 const hits=new Map();let prevCam=null;
 function hitTest(A,B,nearCheck,label){ // segment A->B against what is drawn now
  const dv=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],len=Math.hypot(...dv);if(len<1e-6)return;dv[0]/=len;dv[1]/=len;dv[2]/=len;
  const seen=new Set(),ns=Math.ceil(len/2)+1,hitM=new Set();
  for(let i=0;i<=ns;i++){const x=A[0]+(B[0]-A[0])*i/ns,z=A[2]+(B[2]-A[2])*i/ns;
   for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const l=grid.get((Math.floor(x/S)+dx)+','+(Math.floor(z/S)+dz));if(!l)continue;
    for(const id of l){if(seen.has(id))continue;seen.add(id);const tt=T[id];if(hitM.has(tt[3]))continue;
     const thru=tri(tt[0],tt[1],tt[2],A,dv,len),nd=thru||!nearCheck?9:ptTri(A,tt);
     if(!thru&&!(nd<0.4))continue;/* NaN (zero-area triangle) is no hit */const m=M[tt[3]];if(effOp(m)<0.25)continue;hitM.add(tt[3]);
     const body=!thru||/^camera moving/.test(label); // the camera itself, not the line to the arrow
     const k=origin(m)+(body?' [camera]':'');if(!hits.has(k))hits.set(k,{n:0,ex:'',body});const h=hits.get(k);h.n++;
     if(!h.ex){h.ex=label+(thru?' through':' near '+nd.toFixed(2)+' m');h.A=A.map(v=>+v.toFixed(1));h.B=B.map(v=>+v.toFixed(1));}}}}}
 for(let f=0;f<2400;f++){r.step(1/30);const t=G().tour;if(!t)break;
  if(t.phase==='arrival'||t.phase==='overview'||t.phase==='surface')break;
  if(t.phase==='approach'&&cam.position.y>3)continue; // still flying in from above
  let c=0;r.scene.traverse(o=>{if(o.isMesh){c+=1+(o.geometry?o.geometry.id*1e-7:0);}});if(c!==nMesh){nMesh=c;build();} // geometry swaps (doorways cut in walls) count too
  const pa=t.path,Ls=t.lens,arc=t.arc||0;let hp=pa[pa.length-1];
  for(let i=1;i<pa.length;i++)if(arc<=Ls[i]){const sg=Ls[i]-Ls[i-1],q=sg?(arc-Ls[i-1])/sg:0;hp=pa[i-1].clone().lerp(pa[i],q);break;}
  const A=[cam.position.x,cam.position.y,cam.position.z],B=[hp.x,hp.y+1.0,hp.z];
  hitTest(A,B,true,t.phase+' at '+arc.toFixed(0)+' m');
  // the camera itself moving through something between two frames (it
  // rose through the exit's stair-shaft ceiling, 2026-12-16). A jump of
  // more than 20 m is the cut into the gate scene, behind the fade.
  if(prevCam&&Math.hypot(A[0]-prevCam[0],A[1]-prevCam[1],A[2]-prevCam[2])<20)hitTest(prevCam,A,false,'camera moving, '+t.phase+' at '+arc.toFixed(0)+' m');
  prevCam=A;}
 return{hits};}
(async()=>{
 const file=comb();OFF=process.env.LIVE?0:comb.off;
 let routes=process.argv.slice(2);
 if(!routes.length&&process.env.ALL){const r0=await load('ja',{file});['odori','sapporo','susukino'].forEach(s=>r0.F.DESTS.forEach(d=>routes.push(s+':'+d.id)));}
 if(!routes.length)routes=DEFAULT;
 let fail=0,nKnown=0;
 // What the check already found when it was widened to the whole
 // passage (2026-12-16; before, everything built by drawRoute was left
 // out): listed per route in check_tour_screen_known.json and allowed
 // until fixed. [camera] = the camera itself goes through or within
 // 0.4 m of the part; the rest = the line from the camera to the arrow.
 // Only shrink that list (regenerate: WRITE_KNOWN=1, or KNOWN_OUT=file
 // per chunk and merge). A NEW hit on any route fails.
 const KF=path.join(__dirname,'check_tour_screen_known.json'),pk=process.env.LIVE?'live':'trial';
 const known=fs.existsSync(KF)&&!process.env.NOKNOWN?JSON.parse(fs.readFileSync(KF,'utf8')):{};known.live=known.live||{};known.trial=known.trial||{};
 // Key on the innermost frame's bare name only: line numbers move with every
 // edit (and are negative on the trial page), and Node versions name outer
 // frames differently (R.drawExit vs @, Object.offsetRibbon vs offsetRibbon).
 const norm=k=>{const cam=/\[camera\]/.test(k);const f=k.split(' < ')[0].replace(/\[camera\]/,'').replace(/\(-?\d+\)/g,'').replace(/@-?\d+/g,'@').trim().split('.').pop();return f+(cam?' [camera]':'');};
 for(const rt of routes){let res;try{res=await checkRoute(file,rt);}catch(e){res={hits:new Map([['error '+e.message,{n:1,ex:'',body:true}]])};}
  if(res.skip){console.log('-',rt,res.skip);continue;}
  let list=[...res.hits.entries()].filter(([k])=>!(KNOWN[rt]&&KNOWN[rt].test(k))).sort((a,b)=>b[1].n-a[1].n);
  if(process.env.WRITE_KNOWN){const ks=[...new Set(list.filter(([k])=>!/^error/.test(k)).map(([k])=>norm(k)))].sort();if(ks.length)known[pk][rt]=ks;else delete known[pk][rt];}
  const was=list.length;const kn=new Set((known[pk][rt]||[]).map(norm));list=list.filter(([k])=>!kn.has(norm(k)));
  if(was>list.length)nKnown++;
  if(list.length)fail++;
  if(process.env.HITJSON)fs.appendFileSync(process.env.HITJSON,JSON.stringify({rt,hits:list.map(([k,h])=>({k,n:h.n,ex:h.ex,A:h.A,B:h.B,body:h.body}))})+'\n');
  console.log(list.length?'NG':'ok',rt,list.map(([k,h])=>k+' ('+h.n+' frames, first '+h.ex+')').join('; '));}
 const pg=process.env.LIVE?' (live page)':' (trial page)';
 if(process.env.KNOWN_OUT){const o={};routes.forEach(r=>{if(known[pk][r])o[r]=known[pk][r];});fs.writeFileSync(process.env.KNOWN_OUT,JSON.stringify(o));}
 else if(process.env.WRITE_KNOWN){fs.writeFileSync(KF,JSON.stringify(known,null,0).replace(/\],"/g,'],\n"')+'\n');console.log('wrote',KF);}
 if(nKnown)console.log(nKnown+' route(s) still have known hits (check_tour_screen_known.json)');
 if(fail){console.log('check_tour_screen'+pg+': '+fail+' route(s) show the camera through something');process.exit(1);}
 console.log('check_tour_screen'+pg+': ok ('+routes.length+' routes)');})();
