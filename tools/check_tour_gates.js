// Trial page /ja/underground-real/: a walk that only goes along the
// underground must never pass through a ticket gate line (2026-12-14:
// Odori → STREAM walked through the Susukino main gate; アニキ
// 「stream すすきの改札通ってたぞ笑」). For each route it builds the real
// scene in Node, collects every gate machine row the passages draw
// (the 0.6 × 3.4 m machine boxes, grouped by row), and fails when the
// walk crosses a row. Only exception: the first metres of a walk that
// starts at a station, where the walker comes out through the gate on
// purpose.
// Usage: node tools/check_tour_gates.js [start:dest ...]   (no args: all)
// Written 2026-12-14 (Claude).
const {load}=require('./scene_headless');
const comb=require('./ugreal_comb');
const START_FREE=30; // m: leaving the start station through its gate
function rows(w,THREE){
 const R=w.UG_REAL,body=R._gm&&R._gm.M&&R._gm.M.body,out=new Map();
 if(!body)return [];
 w.__SCENE.updateMatrixWorld(true);
 w.__SCENE.traverse(o=>{
  if(!o.isMesh||o.material!==body||!o.geometry.parameters)return;
  let vis=true;for(let q=o;q;q=q.parent)if(!q.visible)vis=false;if(!vis)return;
  const P=o.geometry.parameters;let ax;
  if(Math.abs(P.width-0.6)<0.02&&Math.abs(P.depth-3.4)<0.02)ax='x';
  else if(Math.abs(P.width-3.4)<0.02&&Math.abs(P.depth-0.6)<0.02)ax='z';else return;
  const k=o.parent.uuid+ax+(ax==='x'?o.position.z:o.position.x).toFixed(1);
  if(!out.has(k))out.set(k,{ax,par:o.parent,c:[]});out.get(k).c.push(o.position.clone());});
 const segs=[];
 out.forEach(r=>{if(r.c.length<2)return;
  const v=r.c.map(p=>r.ax==='x'?p.x:p.z),lo=Math.min(...v)-0.35,hi=Math.max(...v)+0.35,fix=r.ax==='x'?r.c[0].z:r.c[0].x,y=r.c[0].y;
  const A=new THREE.Vector3(r.ax==='x'?lo:fix,y,r.ax==='x'?fix:lo).applyMatrix4(r.par.matrixWorld);
  const B=new THREE.Vector3(r.ax==='x'?hi:fix,y,r.ax==='x'?fix:hi).applyMatrix4(r.par.matrixWorld);
  segs.push([A,B,r.c.length]);});
 return segs;}
function cross(a,b,c,d){const s=(p,q,r)=>(q.x-p.x)*(r.z-p.z)-(q.z-p.z)*(r.x-p.x);
 return s(a,b,c)*s(a,b,d)<0&&s(c,d,a)*s(c,d,b)<0;}
function checkRoute(w,THREE,start,dest){
 if(!w.__UG_GO(start,dest))return{skip:'no such route'};
 const tour=w.UG_REAL._tour;if(!tour||!tour.path)return{skip:'no tour'};
 const S=rows(w,THREE),p=tour.path,L=tour.lens,bad=[];
 for(let i=1;i<p.length;i++){
  if(p[i].y>-4||p[i-1].y>-4)continue; // underground only
  if(L[i]<(tour.arc0||0)+START_FREE)continue;
  S.forEach(s=>{if(cross(p[i-1],p[i],s[0],s[1]))bad.push('gate row ('+s[2]+' machines) at '+Math.round(L[i])+' m');});}
 return{bad,rows:S.length};}
(async()=>{
 const f=comb();let fail=0;
 let routes=process.argv.slice(2);
 if(!routes.length){const r0=await load('ja',{file:f});
  ['odori','sapporo','susukino'].forEach(s=>r0.F.DESTS.forEach(d=>routes.push(s+':'+d.id)));}
 const byStart={};routes.forEach(r=>{const[s,d]=r.split(':');(byStart[s]=byStart[s]||[]).push(d);});
 for(const s of Object.keys(byStart)){
  const r=await load('ja',{file:f,search:'?from='+s+'&to='+byStart[s][0]+'&tourT=0.3'});
  const w=r.ctx,THREE=r.THREE||w.THREE;
  for(const d of byStart[s]){
   let res;try{res=checkRoute(w,THREE,s,d);}catch(e){res={bad:['error '+e.message]};}
   if(res.skip){console.log('-',s+'→'+d,res.skip);continue;}
   const n=res.bad.length;if(n)fail++;
   if(n||process.argv.length>2)console.log(n?'NG':'ok',s+'→'+d,'rows '+res.rows,n?': '+res.bad.join(', '):'');}}
 if(fail){console.log('check_tour_gates: '+fail+' route(s) walk through a ticket gate');process.exit(1);}
 console.log('check_tour_gates: ok ('+routes.length+' routes)');})();
