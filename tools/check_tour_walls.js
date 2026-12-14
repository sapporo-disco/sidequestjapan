// Trial page /ja/underground-real/: the walker and the tour camera must
// never go through a wall. For each route it builds the real scene in
// Node (tools/scene_headless.js), takes every wall mesh tagged
// userData.wall (passage walls, side passages, stair shafts), and tests
//   - the walk itself (body height, 0.5 m and 1.5 m above the path)
//   - the line from the camera to the arrow, for every metre the eye
//     camera is in use (follow, exit climb, first metres on the street)
// against the wall triangles. Any crossing fails the check.
// Usage: node tools/check_tour_walls.js [start:dest ...]   (no args: all)
// Written 2026-12-14 (Claude).
const {load}=require('./scene_headless');
const comb=require('./ugreal_comb');
// default: every start × every destination (about 430 routes, ~70 s)
function tri(a,b,c,o,dv,len){ // segment o..o+dv*len vs triangle abc
 const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
 const p=[dv[1]*e2[2]-dv[2]*e2[1],dv[2]*e2[0]-dv[0]*e2[2],dv[0]*e2[1]-dv[1]*e2[0]];
 const det=e1[0]*p[0]+e1[1]*p[1]+e1[2]*p[2];if(Math.abs(det)<1e-9)return false;
 const inv=1/det,s=[o[0]-a[0],o[1]-a[1],o[2]-a[2]];
 const u=(s[0]*p[0]+s[1]*p[1]+s[2]*p[2])*inv;if(u<0||u>1)return false;
 const q=[s[1]*e1[2]-s[2]*e1[1],s[2]*e1[0]-s[0]*e1[2],s[0]*e1[1]-s[1]*e1[0]];
 const v=(dv[0]*q[0]+dv[1]*q[1]+dv[2]*q[2])*inv;if(v<0||u+v>1)return false;
 const t=(e2[0]*q[0]+e2[1]*q[1]+e2[2]*q[2])*inv;return t>0.02&&t<len-0.02;}
function walls(scene,key){
 key=key||'wall';
 scene.updateMatrixWorld(true);
 const T=[],grid=new Map();
 scene.traverse(m=>{
  if(!m.isMesh||!m.userData[key])return;
  let vis=true;for(let o=m;o;o=o.parent)if(!o.visible)vis=false;if(!vis)return;
  const g=m.geometry,pos=g.attributes.position,ix=g.index,n=ix?ix.count:pos.count,e=m.matrixWorld.elements;
  const P=i=>{const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   return[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]];};
  for(let k=0;k+2<n;k+=3){const a=P(ix?ix.getX(k):k),b=P(ix?ix.getX(k+1):k+1),c=P(ix?ix.getX(k+2):k+2);
   const id=T.length;T.push([a,b,c]);
   const x0=Math.floor(Math.min(a[0],b[0],c[0])/8),x1=Math.floor(Math.max(a[0],b[0],c[0])/8);
   const z0=Math.floor(Math.min(a[2],b[2],c[2])/8),z1=Math.floor(Math.max(a[2],b[2],c[2])/8);
   for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const k2=x+','+z;if(!grid.has(k2))grid.set(k2,[]);grid.get(k2).push(id);}}});
 return{T,grid,hit(A,B){
  const dv=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],len=Math.hypot(dv[0],dv[1],dv[2]);if(len<1e-6)return false;
  dv[0]/=len;dv[1]/=len;dv[2]/=len;
  const seen=new Set(),ns=Math.ceil(len/4);
  for(let s=0;s<=ns;s++){const x=A[0]+(B[0]-A[0])*s/ns,z=A[2]+(B[2]-A[2])*s/ns;
   for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const l=grid.get((Math.floor(x/8)+dx)+','+(Math.floor(z/8)+dz));if(!l)continue;
    for(const id of l){if(seen.has(id))continue;seen.add(id);const t=T[id];if(tri(t[0],t[1],t[2],A,dv,len))return t;}}}
  return false;}};}
const DBG=process.env.DEBUG;
function dbg(A,B,t){if(!DBG)return '';const f=v=>v.map(x=>x.toFixed(1)).join(',');
 return ' ['+f(A)+'→'+f(B)+' tri '+f(t[0])+' / '+f(t[1])+' / '+f(t[2])+']';}
function checkRoute(w,start,dest){
 if(!w.__UG_GO(start,dest))return{skip:'no such route'};
 const R=w.UG_REAL,tour=R._tour;
 if(!tour||!tour._ugrB)return{skip:'no eye camera'};
 const W=walls(w.__SCENE),bad=[];
 const pa=tour.path,L=tour.lens;
 function at(arc){if(arc<=0)return pa[0].clone();
  for(let i=1;i<pa.length;i++)if(arc<=L[i]){const s=L[i]-L[i-1],f=s?(arc-L[i-1])/s:0;return pa[i-1].clone().lerp(pa[i],f);}
  return pa[pa.length-1].clone();}
 const tp=arc=>({pos:at(arc)});
 // the walk
 for(let i=1;i<pa.length;i++){if(pa[i].y>-0.5&&pa[i-1].y>-0.5)continue;
  for(const h of[0.5,1.5]){const A=[pa[i-1].x,pa[i-1].y+h,pa[i-1].z],B=[pa[i].x,pa[i].y+h,pa[i].z];
   const ht=W.hit(A,B);if(ht){bad.push('walk at '+Math.round(L[i])+' m'+dbg(A,B,ht));break;}}}
 // the climb must go up real stairs, never straight up like a lift
 const XP=R.exitPlan;
 if(XP&&Math.hypot(XP.T[0]-XP.F[0],XP.T[1]-XP.F[1])<5)bad.push('exit stairs have no length (rises straight up)');
 // the street walk just after the exit: never through the exit itself
 const X=walls(w.__SCENE,'exitBox');
 for(let i=1;i<pa.length;i++){if(L[i-1]<tour.exitArc-0.5||L[i-1]>tour.exitArc+80)continue;
  if(pa[i].y<-0.5||pa[i-1].y<-0.5)continue;
  for(const h of[0.5,1.5]){const A=[pa[i-1].x,pa[i-1].y+h,pa[i-1].z],B=[pa[i].x,pa[i].y+h,pa[i].z];
   const ht=X.hit(A,B);if(ht){bad.push('street walk through the exit at '+Math.round(L[i])+' m'+dbg(A,B,ht));break;}}}
 // the camera line of sight
 const a0=Math.max(tour.arc0||0,tour.underLen>120?30:8),a1=Math.min(tour.total,tour.exitArc+20);
 for(let arc=a0;arc<=a1;arc+=1){
  let c;
  if(arc<=tour.underLen)c=R.eyeCam(tour,arc,tour.esc?8:18,undefined,tp);
  else if(arc<=tour.exitArc)c=R.exitCam(tour,arc,0.5,tp)&&R.exitCam(tour,arc,0.5,tp).cam;
  else c=R.eyeCam(tour,arc,6,1.2,tp);
  if(!c)continue;
  const head=at(arc);head.y+=1.0;
  if(c.pos.y>0.2&&head.y>0.2)continue; // both on the street
  const h=W.hit([c.pos.x,c.pos.y,c.pos.z],[head.x,head.y,head.z]);
  if(h)bad.push('camera at '+arc.toFixed(0)+' m'+dbg([c.pos.x,c.pos.y,c.pos.z],[head.x,head.y,head.z],h));}
 return{bad,tris:W.T.length,under:tour.underLen,exit:tour.exitArc,code:R.exitPlan&&R.exitPlan.code};}
(async()=>{
 const f=comb();let fail=0;
 let routes=process.argv.slice(2);
 if(!routes.length){const r0=await load('ja',{file:f});
  ['odori','sapporo','susukino'].forEach(s=>r0.F.DESTS.forEach(d=>routes.push(s+':'+d.id)));}
 const byStart={};routes.forEach(r=>{const[s,d]=r.split(':');(byStart[s]=byStart[s]||[]).push(d);});
 for(const s of Object.keys(byStart)){
  const r=await load('ja',{file:f,search:'?from='+s+'&to='+byStart[s][0]+'&tourT=0.3'});
  const w=r.ctx;
  for(const d of byStart[s]){
   let res;try{res=checkRoute(w,s,d);}catch(e){res={bad:['error '+e.message]};}
   if(res.skip){console.log('-',s+'→'+d,res.skip);continue;}
   const n=res.bad.length;if(n)fail++;
   if(n||DBG||process.argv.length>2)console.log(n?'NG':'ok',s+'→'+d,res.code||'',
    'walls '+res.tris+' tris',n?': '+res.bad.slice(0,DBG?40:6).join(DBG?'\n  ':', ')+(n>6?' …(+'+(n-6)+')':''):'');}}
 if(fail){console.log('check_tour_walls: '+fail+' route(s) go through a wall');process.exit(1);}
 console.log('check_tour_walls: ok ('+routes.length+' routes)');})();
