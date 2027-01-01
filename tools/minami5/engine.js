'use strict';
/* Shapes, light and file writing for the buildings at Minami-5 (build.js). Taken over from tools/susukino/build.js
   on 2026-12-31 and kept apart, so that the two sets can be changed without touching each other.
   Added here: part '_occ' = neighbours that only throw shade (never written), LIVE = the few faces the page moves. */
const fs=require('fs'),path=require('path'),zlib=require('zlib');
let AT=null;const useAtlas=f=>{AT=JSON.parse(fs.readFileSync(f));};
const RAYS=+(process.env.RAYS||96);
let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
const pick=a=>a[Math.floor(rnd()*a.length)];

/* ---------- quads ---------- */
const Q=[];           // {p:[4 pts],m,uv:[4],part}
let PART='';const setPart=p=>{PART=p;};
const M=(t,o)=>Object.assign({t,c:[1,1,1],em:0,emD:0,g:0,max:3},o||{});
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len=v=>Math.hypot(v[0],v[1],v[2]);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// p0 lower left, p1 lower right, p2 upper right, p3 upper left seen from outside
function quad(p0,p1,p2,p3,m){
 const w=Math.max(len(sub(p1,p0)),len(sub(p2,p3))),h=Math.max(len(sub(p3,p0)),len(sub(p2,p1)));if(w<.005||h<.005)return;
 const at=(u,v)=>mix(mix(p0,p1,u),mix(p3,p2,u),v);let us,vs,f;
 const crop=m.uv||[0,0,1,1];
 if(m.rep){const cut=(L,r,off)=>{const o=[0];let k=Math.ceil((off%r===0?r:r-(off%r))/r*1e6)/1e6*r;for(let x=(r-(((off%r)+r)%r));x<L-1e-3;x+=r)o.push(x);o.push(L);return o;};
  const ou=m.ou||0,ov=m.ov||0;us=cut(w,m.rep[0],ou);vs=cut(h,m.rep[1],ov);
  // finer cells for the light where the picture repeat is coarse
  for(let i=0;i<us.length-1;i++)for(let j=0;j<vs.length-1;j++){
   const u0=(us[i]+ou)/m.rep[0],v0=(vs[j]+ov)/m.rep[1],fu=Math.floor(u0+1e-6),fv=Math.floor(v0+1e-6);
   const a=u0-fu,b=v0-fv,c=(us[i+1]+ou)/m.rep[0]-fu,d=(vs[j+1]+ov)/m.rep[1]-fv;
   emit(at(us[i]/w,vs[j]/h),at(us[i+1]/w,vs[j]/h),at(us[i+1]/w,vs[j+1]/h),at(us[i]/w,vs[j+1]/h),[a,b,c,d],m);}
  return;}
 const nx=Math.max(1,Math.ceil(w/m.max-.01)),ny=Math.max(1,Math.ceil(h/m.max-.01));
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)emit(at(i/nx,j/ny),at((i+1)/nx,j/ny),at((i+1)/nx,(j+1)/ny),at(i/nx,(j+1)/ny),
  [crop[0]+(crop[2]-crop[0])*i/nx,crop[1]+(crop[3]-crop[1])*j/ny,crop[0]+(crop[2]-crop[0])*(i+1)/nx,crop[1]+(crop[3]-crop[1])*(j+1)/ny],m);}
function emit(a,b,c,d,uv,m){Q.push({p:[a,b,c,d],uv,m,part:PART});}

// four corners, each with its own place in the picture
function quadUV(a,b,c,d,ua,ub,uc,ud,m){Q.push({p:[a,b,c,d],uv:[0,0,1,1],uv4:[ua,ub,uc,ud],m,part:PART});}

/* a wall seen from outside, left end to right end */
class Fac{
 constructor(a0,b0,a1,b1){this.o=[a0,b0];this.L=Math.hypot(a1-a0,b1-b0);this.t=[(a1-a0)/this.L,(b1-b0)/this.L];this.n=[-this.t[1],this.t[0]];}
 P(s,y,d){return[this.o[0]+this.t[0]*s+this.n[0]*d,y,this.o[1]+this.t[1]*s+this.n[1]*d];}
 r(s0,s1,y0,y1,d,m){quad(this.P(s0,y0,d),this.P(s1,y0,d),this.P(s1,y1,d),this.P(s0,y1,d),m);return this;}
 // box standing on the wall between depths d0 (back) and d1 (front)
 box(s0,s1,y0,y1,d0,d1,m,ms,skip){skip=skip||'';ms=ms||m;const P=(s,y,d)=>this.P(s,y,d);
  if(!skip.includes('f'))this.r(s0,s1,y0,y1,d1,m);
  if(!skip.includes('l'))quad(P(s0,y0,d0),P(s0,y0,d1),P(s0,y1,d1),P(s0,y1,d0),ms);
  if(!skip.includes('r'))quad(P(s1,y0,d1),P(s1,y0,d0),P(s1,y1,d0),P(s1,y1,d1),ms);
  if(!skip.includes('t'))quad(P(s0,y1,d1),P(s1,y1,d1),P(s1,y1,d0),P(s0,y1,d0),ms);
  if(!skip.includes('u'))quad(P(s0,y0,d0),P(s1,y0,d0),P(s1,y0,d1),P(s0,y0,d1),ms);
  if(skip.includes('B'))quad(P(s1,y0,d0),P(s0,y0,d0),P(s0,y1,d0),P(s1,y1,d0),ms);
  return this;}
 // flat sheet: under = seen from below
 flat(s0,s1,y,d0,d1,m,under){const P=(s,d)=>this.P(s,y,d);if(under)quad(P(s0,d0),P(s1,d0),P(s1,d1),P(s0,d1),m);else quad(P(s0,d1),P(s1,d1),P(s1,d0),P(s0,d0),m);return this;}
 // a lit sign: board with a thin case and a pale rim round it
 sign(s0,s1,y0,y1,d0,d1,t,em,o){o=o||{};this.r(s0,s1,y0,y1,d1,M(t,Object.assign({em:em,max:4,c:o.c||[1,1,1],n:o.n},o.m||{})));this.box(s0,s1,y0,y1,d0,d1,null,o.side||RIM,'f'+(o.back?'B':''));return this;}
 vert(s,y0,y1,w,th,d0,t,em){ // sleeve sign standing out from the wall, both sides readable
  const f=(a,b)=>new Fac(a[0],a[2],b[0],b[2]);const p=this.P(s-th/2,0,d0),q=this.P(s-th/2,0,d0+w),r=this.P(s+th/2,0,d0),u=this.P(s+th/2,0,d0+w);
  // side facing smaller s: seen from there, left end is ... the wall or the street, whichever keeps the outside outward
  const A=f(p,q),B=f(u,r);A.r(0,w,y0,y1,0,M(t,{em,max:4}));B.r(0,w,y0,y1,0,M(t,{em,max:4}));
  this.box(s-th/2,s+th/2,y0,y1,d0,d0+w,RIM,RIM,'lr');
  this.box(s-.05,s+.05,y0+.5,y0+.62,0,d0,DARK,DARK,'u');this.box(s-.05,s+.05,y1-.62,y1-.5,0,d0,DARK,DARK,'u');return this;}
}
function beam(p,q,r,m){const d=sub(q,p),L=len(d);let up=Math.abs(d[1])/L>.8?[1,0,0]:[0,1,0];let x=cross(d,up);const lx=len(x);x=x.map(v=>v/lx*r);let z=cross(x,d);const lz=len(z);z=z.map(v=>v/lz*r);
 const c=(o,i,j)=>[o[0]+x[0]*i+z[0]*j,o[1]+x[1]*i+z[1]*j,o[2]+x[2]*i+z[2]*j];const k=[[-1,-1],[1,-1],[1,1],[-1,1]];
 for(let i=0;i<4;i++){const a=k[i],b=k[(i+1)%4];quad(c(p,a[0],a[1]),c(q,a[0],a[1]),c(q,b[0],b[1]),c(p,b[0],b[1]),Object.assign({},m,{max:50}));}}
// outline helpers: corners listed so that each side runs left to right seen from outside
const sides=(P)=>P.map((p,i)=>{const q=P[(i+1)%P.length];return new Fac(p[0],p[1],q[0],q[1]);});
function off(P,d){const F=sides(P),n=P.length;return P.map((p,i)=>{const A=F[(i+n-1)%n],B=F[i];const x=A.n,y=B.n,k=1+x[0]*y[0]+x[1]*y[1];return[p[0]+(x[0]+y[0])*d/k,p[1]+(x[1]+y[1])*d/k];});}
function lid(P,y,m){ // any outline without hollows deeper than a cell, cut into squares so that the light on it stays smooth
 const g=(m.rep||[5,5])[0],A=P.map(p=>p[0]),B=P.map(p=>p[1]),a0=Math.floor(Math.min(...A)/g)*g,b0=Math.floor(Math.min(...B)/g)*g;
 const cut=(R,k,v,s)=>{const o=[];for(let i=0;i<R.length;i++){const p=R[i],q=R[(i+1)%R.length],x=(p[k]-v)*s,z=(q[k]-v)*s;if(x>=0)o.push(p);if(x*z<0){const t=x/(x-z);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}}return o;};
 for(let a=a0;a<Math.max(...A);a+=g)for(let b=b0;b<Math.max(...B);b+=g){let R=cut(cut(cut(cut(P,0,a,1),0,a+g,-1),1,b,1),1,b+g,-1);if(R.length<3)continue;
  const v=p=>[p[0],y,p[1]],u=p=>[(p[0]-a)/g,(b+g-p[1])/g];for(let i=1;i<R.length-1;i+=2){const c=R[Math.min(i+2,R.length-1)];quadUV(v(R[0]),v(R[i]),v(R[i+1]),v(c),u(R[0]),u(R[i]),u(R[i+1]),u(c),m);}}}
function ring(P,y,d0,d1,m,under){const A=sides(off(P,d0)),B=off(P,d1),I=off(P,d0),n=P.length;for(let i=0;i<n;i++){const j=(i+1)%n,a=I[i],b=I[j],c=B[j],d=B[i];
 if(under)quad([a[0],y,a[1]],[b[0],y,b[1]],[c[0],y,c[1]],[d[0],y,d[1]],m);else quad([d[0],y,d[1]],[c[0],y,c[1]],[b[0],y,b[1]],[a[0],y,a[1]],m);}}

const WHITE=M('white',{c:[.90,.90,.89]}),RIM=M('white',{c:[.80,.80,.79],max:8}),DARK=M('white',{c:[.17,.155,.15]}),BLK=M('white',{c:[.10,.095,.095]}),GREY=M('white',{c:[.52,.53,.54]}),STEEL=M('white',{c:[.60,.62,.63],max:9});
const ROOF=M('roof',{rep:[5,5],c:[.78,.80,.84]}),CONC=M('conc',{rep:[4,4]});
const glassDay=()=>'wd'+Math.floor(rnd()*4);
const lit=(p,dim)=>{const x=rnd();return x<p?{n:'wl'+Math.floor(rnd()*4),em:.92}:x<p+(dim||.12)?{n:'wm',em:.75}:{n:'wn',em:.10};};

/* shop glass at the foot of a wall: a real recess with a lit back wall,
   floor and ceiling, frames in front, and a thin reflecting pane */
const GLASS=[],SHELF={inconv:'shelfc',indrug:'shelfc',indaiso:'shelfc',infood:'shelff'};
function shop(f,s0,s1,y0,y1,dep,t,o){o=o||{};const em=o.em||1.0,d=o.d||0,W=s1-s0,H=y1-y0,back=d-dep;
 const wPer=o.w||H*2.4,n=Math.max(1,Math.round(W/wPer));
 for(let i=0;i<n;i++)f.r(s0+W*i/n,s0+W*(i+1)/n,y0,y1,back,M(t,{em,emD:.50,max:9,uv:i%2?[1,0,0,1]:[0,0,1,1]}));
 f.flat(s0,s1,y0+.06,back,d,M('floor',{rep:[1.5,1.5],em:.42,emD:.12}));
 f.flat(s0,s1,y1,back,d,M('ceil',{rep:[4,2.2],em:.95,emD:.35}),true);
 // side walls 1.5 cm inside the opening: in one plane with the pillar's own side the two showed through each other in black teeth
 const i0=s0+.015,i1=s1-.015;
 quad(f.P(i0,y0,d),f.P(i0,y0,back),f.P(i0,y1,back),f.P(i0,y1,d),M('white',{c:[.72,.66,.58],em:.5,emD:.15}));
 quad(f.P(i1,y0,back),f.P(i1,y0,d),f.P(i1,y1,d),f.P(i1,y1,back),M('white',{c:[.72,.66,.58],em:.5,emD:.15}));
 if(SHELF[t]&&dep>=2.5&&!o.bare){const sp=2.35,m=Math.floor((W-1.2)/sp),h=Math.min(1.5,H*.5);for(let i=0;i<m;i++){const s=s0+(W-(m-1)*sp)/2+i*sp;if((o.door||[]).some(q=>Math.abs(q-s)<1.0))continue;const u=(i*.37)%.6;
   const A=M(SHELF[t],{em:.92*em,emD:.40,max:9,uv:[u,0,u+.2,1]}),B=M(SHELF[t],{em:.80*em,emD:.30,max:9,uv:[0,0,.62,1]});f.box(s-.38,s+.38,y0+.06,y0+.06+h,back+.5,d-.9,A,B,'u');}}
 const fr=o.frame||DARK,k=Math.max(1,Math.round(W/(o.m||1.7)));
 for(let i=0;i<=k;i++){const s=s0+W*i/k;f.box(Math.max(s0,s-.05),Math.min(s1,s+.05),y0,y1,d-.12,d+.03,fr,fr,'tu');}
 f.box(s0,s1,y0,y0+.12,d-.12,d+.03,fr,fr,'lru');f.box(s0,s1,y1-.10,y1,d-.12,d+.03,fr,fr,'lrt');
 if(o.door)o.door.forEach(s=>{f.box(s-.9,s+.9,y0+2.25,y0+2.37,d-.10,d+.03,fr,fr,'lr');f.box(s-.03,s+.03,y0,y0+2.3,d-.10,d+.03,fr,fr,'tu');});
 if(o.transom)f.box(s0,s1,y0+o.transom,y0+o.transom+.07,d-.10,d+.03,fr,fr,'lr');
 if(o.post)o.post.forEach((p,i)=>f.r(p,p+(o.pw||1.5),y0+.5,y0+.5+(o.pw||1.5)*1.55,d-.25,M('post'+(i%3),{em:.9,emD:.1,max:9})));
 GLASS.push([f.P(s0,y0,d-.03),f.P(s1,y0,d-.03),f.P(s1,y1,d-.03),f.P(s0,y1,d-.03),f.n]);}
const LIVE=[];        // {k:kind,p:[4 pts],t:tile} hung by the page itself
function live(k,f,s0,s1,y0,y1,d,t){LIVE.push({k,p:[f.P(s0,y0,d),f.P(s1,y0,d),f.P(s1,y1,d),f.P(s0,y1,d)],t});}

function bake(OUT,opt){
/* ---------- no two faces in one plane ----------
   where two different surfaces lie in the same plane and overlap they show through each other in black teeth:
   the lit one (or the smaller one) comes 1.2 cm forward */
{const B=new Map(),area=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1];}return a/2;};
 const clip=(S,C)=>{if(area(C)<0)C=C.slice().reverse();let o=S;for(let i=0;i<C.length&&o.length;i++){const a=C[i],b=C[(i+1)%C.length],s=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),n=[];
  for(let j=0;j<o.length;j++){const p=o[j],q=o[(j+1)%o.length],sp=s(p),sq=s(q);if(sp>=0)n.push(p);if(sp*sq<0){const t=sp/(sp-sq);n.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}}o=n;}return o;};
 const I=Q.map(q=>{const p=q.p;let n=cross(sub(p[1],p[0]),sub(p[2],p[0]));const l=len(n);if(l<1e-6)return null;n=n.map(x=>x/l);return{n,d:n[0]*p[0][0]+n[1]*p[0][1]+n[2]*p[0][2]};});
 I.forEach((e,i)=>{if(!e)return;const h=e.n.map(x=>Math.round(x*50)).join();[Math.floor(e.d*50),Math.floor(e.d*50)+1].forEach(c=>{const k=h+','+c;(B.get(k)||B.set(k,[]).get(k)).push(i);});});
 const out=new Set();let cnt=0;for(const L of B.values())for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=Q[L[i]],b=Q[L[j]];if(a.m===b.m||Math.abs(I[L[i]].d-I[L[j]].d)>.006)continue;
  const n=I[L[i]].n,ax=[0,1,2].sort((x,y)=>Math.abs(n[x])-Math.abs(n[y])).slice(0,2),f=q=>q.p.map(p=>[p[ax[0]],p[ax[1]]]),P=f(a),R=f(b);if(Math.abs(area(clip(P,R)))<.004)continue;
  const e=(a.m.em||0)-(b.m.em||0),w=e>.05?L[i]:e<-.05?L[j]:Math.abs(area(P))<=Math.abs(area(R))?L[i]:L[j];out.add(w);cnt++;}
 out.forEach(i=>{const n=I[i].n;Q[i].p=Q[i].p.map(p=>p.map((v,c)=>v+n[c]*.012));});console.log('faces in one plane',cnt,'moved',out.size);}
/* ---------- ray casting ---------- */
const NT=Q.length*2,V=new Float32Array(NT*9),TN=new Float32Array(NT*3);
Q.forEach((q,i)=>{const p=q.p,n=cross(sub(p[1],p[0]),sub(p[3],p[0]));let L=len(n);if(L<1e-9){const n2=cross(sub(p[2],p[1]),sub(p[3],p[1]));for(let k=0;k<3;k++)n[k]=n2[k];L=len(n);}
 q.n=n.map(v=>v/(L||1));const t=[p[0],p[1],p[2],p[0],p[2],p[3]];t.forEach((v,k)=>{for(let c=0;c<3;c++)V[i*18+k*3+c]=v[c];});});
const order=new Int32Array(NT).map((_,i)=>i),cen=new Float32Array(NT*3);
for(let t=0;t<NT;t++)for(let c=0;c<3;c++)cen[t*3+c]=(V[t*9+c]+V[t*9+3+c]+V[t*9+6+c])/3;
const nodes=[];(function build(lo,hi){const id=nodes.length,n={b:[1e9,1e9,1e9,-1e9,-1e9,-1e9],l:0,r:0,lo,hi};nodes.push(n);const cb=[1e9,1e9,1e9,-1e9,-1e9,-1e9];
 for(let i=lo;i<hi;i++){const t=order[i];for(let c=0;c<3;c++){for(let k=0;k<3;k++){const v=V[t*9+k*3+c];if(v<n.b[c])n.b[c]=v;if(v>n.b[c+3])n.b[c+3]=v;}const v=cen[t*3+c];if(v<cb[c])cb[c]=v;if(v>cb[c+3])cb[c+3]=v;}}
 if(hi-lo<=4)return id;let ax=0;for(let c=1;c<3;c++)if(cb[c+3]-cb[c]>cb[ax+3]-cb[ax])ax=c;
 const part=Array.from(order.subarray(lo,hi)).sort((a,b)=>cen[a*3+ax]-cen[b*3+ax]);order.set(part,lo);const mid=(lo+hi)>>1;n.lo=-1;n.l=build(lo,mid);n.r=build(mid,hi);return id;})(0,NT);
const NB=new Float32Array(nodes.length*6),NC=new Int32Array(nodes.length*2);nodes.forEach((n,i)=>{NB.set(n.b,i*6);if(n.lo<0){NC[i*2]=n.l;NC[i*2+1]=n.r;}else{NC[i*2]=-1-n.lo;NC[i*2+1]=n.hi;}});
const stack=new Int32Array(80);let hitT=0;
function cast(ox,oy,oz,dx,dy,dz,max){const ix=1/dx,iy=1/dy,iz=1/dz;let best=max,hit=-1,sp=0;stack[sp++]=0;
 while(sp){const i=stack[--sp],b=i*6;let t0=(NB[b]-ox)*ix,t1=(NB[b+3]-ox)*ix;if(t0>t1){const q=t0;t0=t1;t1=q;}let u0=(NB[b+1]-oy)*iy,u1=(NB[b+4]-oy)*iy;if(u0>u1){const q=u0;u0=u1;u1=q;}if(u0>t0)t0=u0;if(u1<t1)t1=u1;u0=(NB[b+2]-oz)*iz;u1=(NB[b+5]-oz)*iz;if(u0>u1){const q=u0;u0=u1;u1=q;}if(u0>t0)t0=u0;if(u1<t1)t1=u1;
  if(t1<t0||t1<0||t0>best)continue;const c=NC[i*2];if(c>=0){stack[sp++]=c;stack[sp++]=NC[i*2+1];continue;}
  for(let k=-1-c;k<NC[i*2+1];k++){const t=order[k],o=t*9,ax=V[o],ay=V[o+1],az=V[o+2],e1x=V[o+3]-ax,e1y=V[o+4]-ay,e1z=V[o+5]-az,e2x=V[o+6]-ax,e2y=V[o+7]-ay,e2z=V[o+8]-az;
   const px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz;if(det<1e-9&&det>-1e-9)continue;const inv=1/det,tx=ox-ax,ty=oy-ay,tz=oz-az,u=(tx*px+ty*py+tz*pz)*inv;if(u<0||u>1)continue;
   const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(dx*qx+dy*qy+dz*qz)*inv;if(v<0||u+v>1)continue;const s=(e2x*qx+e2y*qy+e2z*qz)*inv;if(s>1e-4&&s<best){best=s;hit=t;}}}
 hitT=best;return hit;}
/* ---------- light ---------- */
const lin=v=>Math.pow(Math.max(0,v),2.2);
Q.forEach(q=>{const m=q.m,a=AT.t[m.t].m,b=AT.t[m.n||m.t].m;q.alb=a.map((v,i)=>Math.min(.85,v*lin(m.c[i])));q.albN=b.map((v,i)=>Math.min(.85,v*lin(m.c[i])));q.emN=b.map((v,i)=>v*lin(m.c[i])*lin(m.em)*(m.win?.8:1.35));if(m.glow)q.emN=m.glow;q.emDy=a.map((v,i)=>v*lin(m.c[i])*lin(m.emD));q.rD=[0,0,0];q.rN=[0,0,0];});
const SUN=(()=>{const v=[-.42,.62,.66],l=len(v);return v.map(x=>x/l);})(); // early afternoon, from the south-south-west
const DIR=[];for(let i=0;i<RAYS;i++){const u=(i+.5)/RAYS,v=(i*.6180339887)%1,r=Math.sqrt(u),p=2*Math.PI*v;DIR.push([r*Math.cos(p),r*Math.sin(p),Math.sqrt(1-u)]);}
// the open ground and the town across the street, for rays that leave the three buildings
function envDay(dx,dy,dz,o){if(dy<0)return o[1]<.02?[0,0,0]:[.40,.41,.43];const k=Math.min(1,dy*3.2);return[.42+.50*k,.45+.55*k,.50+.66*k];}
// street lamps and shop light thrown back by the snow on the road: warm light from below, the thing that shows the walls in the photos
function envNight(dx,dy,dz,o){if(dy<0)return[.25,.216,.170];const h=Math.max(0,1-dy*2.4);const pink=.5+.5*Math.sin(Math.atan2(dz,dx)*7);return[.016+.120*h*(.85+.3*pink),.018+.104*h,.028+.092*h*(1.15-.3*pink)];}
function gather(p,n,rounds){const up=Math.abs(n[1])>.9?[1,0,0]:[0,1,0];let x=cross(up,n);const l=len(x);x=x.map(v=>v/l);const z=cross(n,x),D=[0,0,0],N=[0,0,0];let near=0;
 const ox=p[0]+n[0]*.04,oy=p[1]+n[1]*.04,oz=p[2]+n[2]*.04;
 for(const d of DIR){const dx=x[0]*d[0]+z[0]*d[1]+n[0]*d[2],dy=x[1]*d[0]+z[1]*d[1]+n[1]*d[2],dz=x[2]*d[0]+z[2]*d[1]+n[2]*d[2];
  const g=dy<-1e-4?-oy/dy:1e9,h=cast(ox,oy,oz,dx,dy,dz,Math.min(400,g));
  if(h>=0){const q=Q[h>>1],back=q.n[0]*dx+q.n[1]*dy+q.n[2]*dz>0;if(back){near++;continue;}for(let c=0;c<3;c++){D[c]+=q.rD[c];N[c]+=q.rN[c];}}
  else{const e=envDay(dx,dy,dz,p),f=envNight(dx,dy,dz,p);
   if(dy<0&&g<60){ // street near the shop fronts: a little darker right at the wall by day
    for(let c=0;c<3;c++){D[c]+=e[c]*(.55+.45*Math.min(1,g/5));N[c]+=f[c]*1.6;}}
   else for(let c=0;c<3;c++){D[c]+=e[c];N[c]+=f[c];}}}
 for(let c=0;c<3;c++){D[c]/=RAYS;N[c]/=RAYS;}
 const s=n[0]*SUN[0]+n[1]*SUN[1]+n[2]*SUN[2];if(s>.02&&cast(ox,oy,oz,SUN[0],SUN[1],SUN[2],500)<0){D[0]+=.72*s;D[1]+=.66*s;D[2]+=.56*s;}
 return[D,N,near/RAYS];}
const t0=Date.now();
for(let r=0;r<2;r++){const nr=[];for(const q of Q){const c=q.p[0].map((_,k)=>(q.p[0][k]+q.p[1][k]+q.p[2][k]+q.p[3][k])/4);const save=DIR.length;const g=gather(c,q.n);nr.push(g);}
 Q.forEach((q,i)=>{for(let c=0;c<3;c++){q.rD[c]=q.alb[c]*nr[i][0][c]+q.emDy[c];q.rN[c]=q.albN[c]*nr[i][1][c]+q.emN[c];}});}
console.log('bounce',((Date.now()-t0)/1000).toFixed(1)+'s','quads',Q.length);
/* ---------- vertices ---------- */
const OB=(opt&&opt.ob)||0; // positions are written as 5 mm steps in 16 bits (163 m either way): the file counts b from here
const S=AT.size,vm=new Map(),VP=[],VU=[],VN=[],CD=[],CN=[],IDX=[],PARTS={},cache=new Map();
const EXD=1.62,EXN=2.6,enc=v=>Math.max(0,Math.min(255,Math.round(Math.pow(Math.max(0,v),1/2.2)*127.5)));
let lastPart=null;
Q.forEach((q,qi)=>{if(q.part==='_occ')return;const m=q.m,T=AT.t[m.t],T2=AT.t[m.n||m.t],cc=[0,1,2].map(k=>(q.p[0][k]+q.p[1][k]+q.p[2][k]+q.p[3][k])/4),[u0,v0,u1,v1]=q.uv;
 if(q.part!==lastPart){lastPart=q.part;PARTS[q.part]=[IDX.length,0];}
 const uvs=q.uv4||[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],id=[];
 const cr=m.n&&m.uv&&T2!==T?null:0; // cropped picture whose night twin is whole
 q.p.forEach((p,k)=>{let g;
  for(const pull of [.06,.22,.45,.8]){const s=p.map((v,c)=>v+(cc[c]-v)*pull),lk=[s.map(v=>Math.round(v*20)),q.n.map(v=>Math.round(v*50))].join();
   g=cache.get(lk);if(!g){g=gather(s,q.n);cache.set(lk,g);}if(g[2]<.45)break;}
  const w=uvs[k];let w2=w;if(m.uv&&m.n&&T2.w!==T.w)w2=[k==1||k==2?1:0,k>1?1:0];
  const u=[(T.x+.5+w[0]*(T.w-1))/S,1-(T.y+T.h-.5-w[1]*(T.h-1))/S,(T2.x+.5+w2[0]*(T2.w-1))/S,1-(T2.y+T2.h-.5-w2[1]*(T2.h-1))/S];
  const day=[0,1,2].map(c=>{const L=g[0][c]*EXD;return Math.pow(L+lin(m.emD),1/2.2)*m.c[c];}),ef=m.lamp?m.em*(1.10-.34*Math.min(1,Math.max(0,(p[1]-m.lamp)/12.5))):m.em,ngt=[0,1,2].map(c=>Math.pow(g[1][c]*EXN+lin(ef),1/2.2)*m.c[c]);
  const e=v=>Math.max(0,Math.min(255,Math.round(v*127.5)));const az=Math.round((Math.atan2(q.n[0],q.n[2])/(2*Math.PI)+1)%1*256)&255;
  const rec=[Math.round(p[0]*200),Math.round(p[1]*200),Math.round((p[2]-OB)*200),...u.map(v=>Math.round(v*65535)),...day.map(v=>e(v)&254),Math.round(m.g*255),...ngt.map(v=>e(v)&254),az];
  const key=rec.join();let i=vm.get(key);if(i===undefined){i=VP.length/3;vm.set(key,i);VP.push(rec[0],rec[1],rec[2]);VU.push(rec[3],rec[4],rec[5],rec[6]);CD.push(rec[7]&254,rec[8]&254,rec[9]&254,rec[10]);CN.push(rec[11]&254,rec[12]&254,rec[13]&254,rec[14]);}
  id.push(i);});
 const L=c=>CD[id[c]*4]+CD[id[c]*4+1]+CN[id[c]*4]+CN[id[c]*4+1];
 const same=(a,b)=>id[a]===id[b]||len(sub(q.p[a],q.p[b]))<1e-6;
 if(same(2,3))IDX.push(id[0],id[1],id[2]);else if(Math.abs(L(0)-L(2))<=Math.abs(L(1)-L(3)))IDX.push(id[0],id[1],id[2],id[0],id[2],id[3]);else IDX.push(id[0],id[1],id[3],id[1],id[2],id[3]);
 PARTS[q.part][1]=IDX.length-PARTS[q.part][0];});
const nv=VP.length/3;
const gl=[];GLASS.forEach(g=>{for(let k=0;k<4;k++)gl.push(g[k][0],g[k][1],g[k][2]-OB);const az=Math.atan2(g[4][0],g[4][1]);gl.push(az);});
const head=Buffer.from(JSON.stringify({v:1,ob:OB,nv,ni:IDX.length,parts:PARTS,glass:gl.map(v=>+v.toFixed(3)),live:LIVE.map(l=>{const T=AT.t[l.t]||{x:0,y:0,w:1,h:1};return[l.k,...l.p.flatMap(q=>[q[0],q[1],q[2]-OB]).map(v=>+v.toFixed(3)),(T.x+.5)/S,1-(T.y+T.h-.5)/S,(T.x+T.w-.5)/S,1-(T.y+.5)/S].map(v=>+v.toFixed(5));})}));
const pad=Buffer.alloc((4-(head.length+4)%4)%4,32),hl=Buffer.alloc(4);hl.writeUInt32LE(head.length+pad.length);
// planes of bytes pack far better than mixed records
const i16=new Int16Array(nv*3);for(let c=0;c<3;c++){let pr=0;for(let i=0;i<nv;i++){const v=VP[i*3+c];i16[c*nv+i]=v-pr;pr=v;}}
const u16=new Uint16Array(nv*4);for(let c=0;c<4;c++)for(let i=0;i<nv;i++)u16[c*nv+i]=VU[i*4+c];
const c8=new Uint8Array(nv*8);for(let c=0;c<4;c++)for(let i=0;i<nv;i++){c8[c*nv+i]=CD[i*4+c];c8[(4+c)*nv+i]=CN[i*4+c];}
const di=new Int32Array(IDX.length);let pr=0;IDX.forEach((v,i)=>{di[i]=v-pr;pr=v;});
const bv=[];di.forEach(v=>{let z=v>=0?v*2:-v*2-1;while(z>127){bv.push(z&127|128);z=Math.floor(z/128);}bv.push(z);});
const split=(b,w)=>{const o=Buffer.alloc(b.length),n=b.length/w;for(let i=0;i<n;i++)for(let k=0;k<w;k++)o[k*n+i]=b[i*w+k];return o;};
const raw=Buffer.concat([hl,head,pad,split(Buffer.from(i16.buffer),2),split(Buffer.from(u16.buffer),2),Buffer.from(c8.buffer),Buffer.from(bv)]);
fs.mkdirSync(OUT,{recursive:true});const gz=zlib.gzipSync(raw,{level:9});fs.writeFileSync(path.join(OUT,'face.bin.gz'),gz);
console.log('vertices',nv,'triangles',IDX.length/3,'raw',raw.length,'gz',gz.length,JSON.stringify(Object.fromEntries(Object.entries(PARTS).map(([k,v])=>[k,v[1]/3]))),((Date.now()-t0)/1000).toFixed(1)+'s');
return{cast,Q,DIR,EXN,gz:gz.length,tris:IDX.length/3};}
module.exports={useAtlas,Q,setPart,M,quad,quadUV,Fac,beam,sides,off,lid,ring,shop,live,LIVE,GLASS,rnd,pick,mix,WHITE,RIM,DARK,BLK,GREY,STEEL,ROOF,CONC,glassDay,lit,bake};
