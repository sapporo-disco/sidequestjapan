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
 console.log(bad?'check_camera: NEW '+bad:'check_camera: ok');
 process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
