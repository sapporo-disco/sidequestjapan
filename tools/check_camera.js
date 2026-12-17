// Camera and floating-dot checks (2026-12-16, アニキ「近づいたら飛ぶ」
// 「黄色の点々が宙に浮いてる」). Runs the real scene headless.
// 1 Every THREE.Points cloud must be tagged userData.pointsOk (falling
//   snow, illumination on its frame...). Untagged clouds were random
//   "window" and street-lamp squares hanging over roads and roofs.
// 2 Pinch zoom (zoomAt, 1:1 like the phone) at busy spots, fingers at
//   several screen points: the camera may not end inside a building,
//   and the camera after collision handling may not jump between two
//   pinch steps further than the orbit itself moved (+3 m).
const {load}=require('./scene_headless');
(async()=>{
 const r=await load('ja');
 const ctx=r.ctx;let bad=0;
 // 1 floating points
 const pts=[];r.scene.traverse(o=>{if(o.isPoints)pts.push(o);});
 pts.forEach(o=>{
  let vis=true;for(let p=o;p;p=p.parent)if(p.visible===false)vis=false;
  if(o.userData.pointsOk){console.log('ok   points '+o.geometry.attributes.position.count+' ('+o.userData.pointsOk+')');return;}
  const a=o.geometry.attributes.position;let hi=0;
  for(let i=0;i<a.count;i++)if(a.getY(i)>3)hi++;
  if(!o.parent){console.log('ok   points not in the scene');return;}
  console.log('NEW  points cloud without userData.pointsOk: '+a.count+' points, '+hi+' above 3m'+(vis?'':' (hidden now, shows later)'));bad++;});
 // 2 pinch
 for(let i=0;i<40&&!(ctx.__UG_BAT&&ctx.__UG_BAT(0,0)[2]);i++)await r.step(200);
 const C=ctx.__UG_CAMX();
 if(!ctx.__UG_BAT(0,0)[2]){console.log('NEW  collision grid never loaded');process.exit(1);}
 const W=ctx.innerWidth,H=ctx.innerHeight;
 const spots=[[150,405,'すすきの交差点'],[100,-500,'駅前通（時計台付近）'],[30,-60,'大通'],[110,-900,'札幌駅前']];
 const fingers=[[0.5,0.5],[0.5,0.2],[0.5,0.8],[0.2,0.35],[0.8,0.65]];
 let steps=0,inside=0,jumps=0;
 for(const [tx,tz,name] of spots)for(const pol of [0.9,1.25])for(const az of [0.184,-2.2,1.6])for(const f of fingers){
  C.target.x=tx;C.target.z=tz;C.target.y=0;C.orbit.pol=pol;C.orbit.az=az;C.setDist(600);
  let last=null,lastOrb=null;
  for(let k=0;k<40;k++){
   C.zoomAt(0.9,f[0]*W,f[1]*H);steps++;
   const o=C.orbitCamPos(),rh=C.buildingH(o[0],o[2]);
   if(rh>0&&o[1]<rh+4){inside++;if(inside<=5)console.log('NEW  pinch put the camera inside a building at '+name+' ('+o.map(v=>v.toFixed(0))+', roof '+rh.toFixed(0)+')');}
   C.camera.position.set(o[0],o[1],o[2]);C.camera.lookAt(C.target.x,C.target.y,C.target.z);
   C.resolve(1/60);
   const p=[C.camera.position.x,C.camera.position.y,C.camera.position.z];
   if(last){const moved=Math.hypot(p[0]-last[0],p[1]-last[1],p[2]-last[2]),orb=Math.hypot(o[0]-lastOrb[0],o[1]-lastOrb[1],o[2]-lastOrb[2]);
    if(moved>orb+3){jumps++;if(jumps<=5)console.log('NEW  camera jumped '+moved.toFixed(0)+'m in one pinch step (orbit moved '+orb.toFixed(0)+'m) at '+name);}}
   last=p;lastOrb=o;}}
 console.log('pinch: '+steps+' steps, inside a building '+inside+', jumps '+jumps);
 bad+=inside+jumps;
 // 3 walking guide (owner 2026-12-17, Umeda comparison): during the
 // underground walk the area name, the next turn with its distance and
 // the mini map must all show, and the distance to the next turn only
 // counts down (it may jump up only once a turn has passed).
 for(const rt of ['sapporo:tokurei','odori:cross']){const [s0,d0]=rt.split(':');
  const r2=await load('ja',{search:'?from='+s0+'&to='+d0,drive:true});const G=()=>r2.ctx.__G();
  let follow=0,noArea=0,noTurn=0,noMap=0,up=0,prev=null,prevIcon='';
  for(let f=0;f<3000;f++){r2.step(1/30);const t=G().tour;if(!t)break;if(t.phase!=='follow')continue;
   const h=r2.ctx.__UG_HUD();follow++;if(!h.area)noArea++;if(!h.turn)noTurn++;if(!h.map)noMap++;
   const m=/(\d+)/.exec(h.turn),d=m?+m[1]:null;
   if(d!==null&&prev!==null&&h.icon===prevIcon&&d>prev+5){up++;if(up<=3)console.log('NEW  '+rt+': next-turn distance went up '+prev+' -> '+d);}
   prev=d;prevIcon=h.icon;}
  if(!follow){console.log('NEW  '+rt+': no walk');bad++;continue;}
  console.log('guide '+rt+': '+follow+' frames, no area '+noArea+', no turn '+noTurn+', no map '+noMap+', count up '+up);
  bad+=(noArea?1:0)+(noTurn?1:0)+(noMap?1:0)+up;}
 // 4 exit stairs (owner 2026-12-17, Claude: v199 still broke through
 // the ceiling at the exit): driving the real tour, the camera (and the
 // arrow on the climb) must never pass through a ceiling piece
 // (userData.ugCeil / ugShaft). The camera climbs the stairs behind the
 // arrow and rises to the street view only once it is out; no opening
 // is cut in any ceiling, so a crossing here is a failure.
 function triHit(a,b,c,o,dv,len){
  const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
  const pp=[dv[1]*e2[2]-dv[2]*e2[1],dv[2]*e2[0]-dv[0]*e2[2],dv[0]*e2[1]-dv[1]*e2[0]];
  const det=e1[0]*pp[0]+e1[1]*pp[1]+e1[2]*pp[2];if(Math.abs(det)<1e-9)return false;
  const inv=1/det,sv=[o[0]-a[0],o[1]-a[1],o[2]-a[2]];
  const u=(sv[0]*pp[0]+sv[1]*pp[1]+sv[2]*pp[2])*inv;if(u<0||u>1)return false;
  const q=[sv[1]*e1[2]-sv[2]*e1[1],sv[2]*e1[0]-sv[0]*e1[2],sv[0]*e1[1]-sv[1]*e1[0]];
  const v=(dv[0]*q[0]+dv[1]*q[1]+dv[2]*q[2])*inv;if(v<0||u+v>1)return false;
  const t=(e2[0]*q[0]+e2[1]*q[1]+e2[2]*q[2])*inv;return t>0.02&&t<len-0.02;}
 function ceilTris(scene){
  scene.updateMatrixWorld(true);const T=[];
  scene.traverse(m=>{if(!m.isMesh||!(m.userData.ugCeil||m.userData.ugShaft))return;
   const g=m.geometry,pos=g.attributes.position,ix=g.index,n=ix?ix.count:pos.count,e=m.matrixWorld.elements;
   const P=i=>{const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    return[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]];};
   for(let k=0;k+2<n;k+=3)T.push([P(ix?ix.getX(k):k),P(ix?ix.getX(k+1):k+1),P(ix?ix.getX(k+2):k+2)]);});
  return T;}
 function segCeilHit(T,A,B){
  const dv=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],len=Math.hypot(dv[0],dv[1],dv[2]);
  if(len<1e-6||len>20)return false;
  dv[0]/=len;dv[1]/=len;dv[2]/=len;
  for(const t of T){
   if(Math.max(t[0][0],t[1][0],t[2][0])<Math.min(A[0],B[0])-0.1)continue;
   if(Math.min(t[0][0],t[1][0],t[2][0])>Math.max(A[0],B[0])+0.1)continue;
   if(Math.max(t[0][2],t[1][2],t[2][2])<Math.min(A[2],B[2])-0.1)continue;
   if(Math.min(t[0][2],t[1][2],t[2][2])>Math.max(A[2],B[2])+0.1)continue;
   if(triHit(t[0],t[1],t[2],A,dv,len))return true;}
  return false;}
 for(const rt of ['odori:cross','odori:richmond']){
  const [s0,d0]=rt.split(':');
  const r3=await load('ja',{search:'?from='+s0+'&to='+d0,drive:true});
  const G3=()=>r3.ctx.__G();
  let T=null,prevC=null,prevH=null,hits=0,frames=0;
  for(let f=0;f<6000;f++){r3.step(1/30);const g=G3(),t=g.tour;if(!t)break;
   if(!T&&t.phase==='follow')T=ceilTris(r3.scene);
   const c=[g.camera.position.x,g.camera.position.y,g.camera.position.z];
   let h=null;const pa=t.path,L=t.lens,arc=t.arc||0;
   for(let i=1;i<pa.length;i++)if(arc<=L[i]){const sg=L[i]-L[i-1],fr=sg?(arc-L[i-1])/sg:0;
    h=[pa[i-1].x+(pa[i].x-pa[i-1].x)*fr,pa[i-1].y+(pa[i].y-pa[i-1].y)*fr,
       pa[i-1].z+(pa[i].z-pa[i-1].z)*fr];break;}
   if(!h&&pa.length){const l=pa[pa.length-1];h=[l.x,l.y,l.z];}
   if(T&&(t.phase==='follow'||t.phase==='exit'||t.phase==='surface')){
    frames++;
    if(prevC&&segCeilHit(T,prevC,c)){hits++;
     if(hits<=3)console.log('NEW  '+rt+': camera through the ceiling in '+t.phase+
      ' at arc '+Math.round(arc)+' ('+prevC.map(v=>v.toFixed(1))+' -> '+c.map(v=>v.toFixed(1))+')');}
    if(prevH&&h&&t.phase==='exit'&&segCeilHit(T,prevH,h)){hits++;
     if(hits<=3)console.log('NEW  '+rt+': arrow through the ceiling on the exit stairs at arc '+Math.round(arc));}}
   prevC=c;prevH=h;}
  if(!T||!frames){console.log('NEW  '+rt+': no ceiling check ran');bad++;continue;}
  console.log('ceiling '+rt+': '+frames+' frames, '+T.length+' ceiling tris, crossings '+hits);
  bad+=hits;}
 console.log(bad?'check_camera: NEW '+bad:'check_camera: ok');
 process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
