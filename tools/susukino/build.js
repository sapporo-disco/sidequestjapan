#!/usr/bin/env node
/* The three buildings at the Susukino crossing, as real shapes with their
   daylight and their night light worked out beforehand.
     python3 tools/susukino/atlas.py && node tools/susukino/build.js
   Out: dist/underground/susukino/face.bin.gz (shapes), ground.webp (via ground.py)
   Places: a = metres east, b = metres south of the crossing centre along the
   street grid, y up.  Sizes read off Street View 2025-08 (see README.md). */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const OUT=path.join(__dirname,'../../dist/underground/susukino');
const AT=JSON.parse(fs.readFileSync(path.join(__dirname,'atlas.json')));
const RAYS=+(process.env.RAYS||96);
let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
const pick=a=>a[Math.floor(rnd()*a.length)];

/* ---------- quads ---------- */
const Q=[];           // {p:[4 pts],m,uv:[4],part}
let PART='';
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
function lid(P,y,m,under){ // convex outline as a flat sheet
 const c=[0,0];P.forEach(p=>{c[0]+=p[0]/P.length;c[1]+=p[1]/P.length;});
 P.forEach((p,i)=>{const q=P[(i+1)%P.length],h=[(p[0]+q[0])/2,(p[1]+q[1])/2],C=[c[0],y,c[1]];
  if(under)quad([q[0],y,q[1]],[p[0],y,p[1]],C,C,m);else quad([p[0],y,p[1]],[q[0],y,q[1]],C,C,m);});}
function ring(P,y,d0,d1,m,under){const A=sides(off(P,d0)),B=off(P,d1),I=off(P,d0),n=P.length;for(let i=0;i<n;i++){const j=(i+1)%n,a=I[i],b=I[j],c=B[j],d=B[i];
 if(under)quad([a[0],y,a[1]],[b[0],y,b[1]],[c[0],y,c[1]],[d[0],y,d[1]],m);else quad([d[0],y,d[1]],[c[0],y,c[1]],[b[0],y,b[1]],[a[0],y,a[1]],m);}}

const WHITE=M('white',{c:[.90,.90,.89]}),RIM=M('white',{c:[.80,.80,.79],max:8}),DARK=M('white',{c:[.17,.155,.15]}),BLK=M('white',{c:[.10,.095,.095]}),GREY=M('white',{c:[.52,.53,.54]}),STEEL=M('white',{c:[.60,.62,.63],max:9});
const ROOF=M('roof',{rep:[5,5]}),CONC=M('conc',{rep:[4,4]});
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
 quad(f.P(s0,y0,d),f.P(s0,y0,back),f.P(s0,y1,back),f.P(s0,y1,d),M('white',{c:[.72,.66,.58],em:.5,emD:.15}));
 quad(f.P(s1,y0,back),f.P(s1,y0,d),f.P(s1,y1,d),f.P(s1,y1,back),M('white',{c:[.72,.66,.58],em:.5,emD:.15}));
 if(SHELF[t]&&dep>=2.5&&!o.bare){const sp=2.35,m=Math.floor((W-1.2)/sp),h=Math.min(1.5,H*.5);for(let i=0;i<m;i++){const s=s0+(W-(m-1)*sp)/2+i*sp;if((o.door||[]).some(q=>Math.abs(q-s)<1.0))continue;const u=(i*.37)%.6;
   const A=M(SHELF[t],{em:.92*em,emD:.40,max:9,uv:[u,0,u+.2,1]}),B=M(SHELF[t],{em:.80*em,emD:.30,max:9,uv:[0,0,.62,1]});f.box(s-.38,s+.38,y0+.06,y0+.06+h,back+.5,d-.9,A,B,'u');}}
 const fr=o.frame||DARK,k=Math.max(1,Math.round(W/(o.m||1.7)));
 for(let i=0;i<=k;i++){const s=s0+W*i/k;f.box(Math.max(s0,s-.05),Math.min(s1,s+.05),y0,y1,d-.12,d+.03,fr,fr,'tu');}
 f.box(s0,s1,y0,y0+.12,d-.12,d+.03,fr,fr,'lru');f.box(s0,s1,y1-.10,y1,d-.12,d+.03,fr,fr,'lrt');
 if(o.door)o.door.forEach(s=>{f.box(s-.9,s+.9,y0+2.25,y0+2.37,d-.10,d+.03,fr,fr,'lr');f.box(s-.03,s+.03,y0,y0+2.3,d-.10,d+.03,fr,fr,'tu');});
 if(o.transom)f.box(s0,s1,y0+o.transom,y0+o.transom+.07,d-.10,d+.03,fr,fr,'lr');
 if(o.post)o.post.forEach((p,i)=>f.r(p,p+(o.pw||1.5),y0+.5,y0+.5+(o.pw||1.5)*1.55,d-.25,M('post'+(i%3),{em:.9,emD:.1,max:9})));
 GLASS.push([f.P(s0,y0,d-.03),f.P(s1,y0,d-.03),f.P(s1,y1,d-.03),f.P(s0,y1,d-.03),f.n]);}

/* ===================== Susukino Building ===================== */
function susukino(){PART='su';
 const N0=[28.6,18.0],N1=[17.6,18.0],W0=[12.64,24.28],W1=[12.8,47.6],E1=[28.6,47.6],OUTL=[N0,N1,W0,W1,E1];
 const Fs=sides(OUTL),N=Fs[0],CH=Fs[1],W=Fs[2],S=Fs[3],E=Fs[4];
 const BZ=M('fin',{rep:[1.5,3.2],c:[.86,.84,.82]}),BZD=M('fin',{rep:[2,3],c:[.52,.50,.49]});
 // street floor ------------------------------------------------------------
 const TOP1=3.4;
 // north: stair hall, wall, kiosk, glass
 N.box(0,.35,0,TOP1,-3,0,BZD,BZD,'t');
 N.r(.35,3.9,0,TOP1,-3.2,M('stairs',{em:.95,emD:.45,max:9}));N.flat(.35,3.9,.06,-3.2,0,M('floor',{rep:[1.5,1.5],em:.4}));N.flat(.35,3.9,3.0,-3.2,0,M('ceil',{rep:[4,3.2],em:.85,emD:.3}),true);N.r(.35,3.9,3.0,TOP1,0,BZD);
 [[.35,0,-3.2],[3.9,-3.2,0]].forEach(q=>quad(N.P(q[0],0,q[1]),N.P(q[0],0,q[2]),N.P(q[0],3,q[2]),N.P(q[0],3,q[1]),M('conc',{rep:[3,3],em:.35})));
 N.box(3.9,4.35,0,TOP1,-1,.12,BZD,BZD,'t');
 N.r(4.35,5.0,0,TOP1,-.2,M('tilep',{rep:[1.6,1.6]}));
 N.box(5.0,9.1,0,2.8,-.4,.45,M('tilep',{rep:[1.6,1.6]}),M('tilep',{rep:[1.6,1.6]}),'u');
 N.box(5.75,8.35,.95,2.45,.45,.50,M('shutter',{max:9}),DARK);N.box(5.4,8.7,2.45,2.72,.45,.95,M('white',{c:[.70,.72,.66]}),DARK);
 N.r(5.0,9.1,2.8,TOP1,-.3,BZD);
 shop(N,9.35,11,0,3.0,2.6,'indim',{m:1.6,w:6});N.r(9.35,11,3.0,TOP1,0,BZD);N.box(9.1,9.35,0,TOP1,-.4,.1,BZD,BZD,'t');
 N.sign(.2,4.3,2.85,4.1,.1,.32,'su_stair',1.0);
 // chamfer: glass doors under the SUSUKINO BLD. band
 shop(CH,.5,7.5,0,2.65,3,'indim',{m:1.75,door:[4.0],w:7});CH.box(0,.5,0,2.7,-.5,.1,BZD,BZD,'t');CH.box(7.5,CH.L,0,2.7,-.5,.1,BZD,BZD,'t');
 CH.box(-.05,CH.L+.05,2.7,4.2,0,.35,M('su_bld',{em:.55,max:4}),BZD,'');
 CH.r(0,CH.L,4.2,6.8,0,M('louvre',{rep:[2.4,1.2],c:[.7,.7,.7]}));
 // west: shops
 let s=0;const wl=W.L;
 [[.6,5.6,'indim'],[6.1,11.2,'indim'],[11.7,18.3,'infood'],[18.7,wl-.4,'inconv']].forEach((q,i)=>{shop(W,q[0],q[1],0,2.95,2.8,q[2],{m:1.6,door:[q[0]+2.2],w:7});});
 [[0,.6],[5.6,6.1],[11.2,11.7],[18.3,18.7],[wl-.4,wl]].forEach(q=>W.box(q[0],q[1],0,TOP1,-.4,.1,BZD,BZD,'t'));W.r(0,wl,2.95,TOP1,0,BZD);
 W.sign(18.7,wl-.3,3.05,4.0,.05,.3,'lawson',1.05);
 [[.6,5.6],[6.1,11.2]].forEach(q=>{W.box(q[0],q[1],3.0,3.95,.0,.30,BZD,BZD,'');W.box(q[0]+.2,q[1]-.2,3.02,3.09,.30,.36,M('white',{c:[1,.86,.62],em:1.2,emD:.3}),DARK,'');});
 [S,E].forEach(f=>f.r(0,f.L,0,6.8,0,CONC));
 // dark louvred second floor
 N.r(0,N.L,TOP1,6.8,-.12,M('louvre',{rep:[2.4,1.2],c:[.62,.60,.58]}));
 N.box(0,N.L,TOP1,3.62,-.12,.18,BZD,BZD,'lr');
 W.r(0,11.4,TOP1,6.8,-.12,M('louvre',{rep:[2.4,1.2],c:[.62,.60,.58]}));
 for(let k=0;k<8;k++){const a=11.4+k*(wl-11.4)/8,b=11.4+(k+1)*(wl-11.4)/8;W.r(a+.1,b-.1,4.25,6.3,-.1,M('indim',{em:.95,emD:.12,g:.35,uv:[k%4*.25,.25,k%4*.25+.25,1],max:9}));W.box(a-.1,a+.1,TOP1,6.8,-.12,.06,BZD,BZD,'tu');}
 W.r(11.4,wl,6.3,6.8,0,BZD);W.r(11.4,wl,TOP1,4.25,0,BZD);
 W.sign(12.6,18.4,3.35,4.15,.05,.28,'izaka',.95);
 // finned floors -----------------------------------------------------------
 const Y0=6.8,ROW=3.45,R0=7.72,YT=22.6;
 [[N,7,.18],[CH,5,.05],[W,15,.22]].forEach(q=>{const f=q[0],n=q[1],L=f.L,bw=L/n;
  f.r(0,L,Y0,R0,0,M('fin',{rep:[1.5,.92],c:[.60,.58,.56]}));f.r(0,L,R0+4*ROW,YT,0,M('fin',{rep:[1.5,1],c:[.70,.68,.66]}));
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){if(f===CH)continue;const l=rnd()<q[2];
   f.r(i*bw,(i+1)*bw,R0+j*ROW,R0+(j+1)*ROW,0,M(rnd()<.25?'hxd1':'hxd0',{n:l?'hxl':'hxn',em:l?.95:.06,g:0,max:9,win:1}));}
  if(f!==CH)for(let i=0;i<=n;i++){const c=Math.min(L-.14,Math.max(.14,i*bw));
   f.box(c-.14,c+.14,Y0+.5,YT,0,.52,BZ,BZ,'u');quad(f.P(c-.14,Y0,.10),f.P(c+.14,Y0,.10),f.P(c+.14,Y0+.5,.52),f.P(c-.14,Y0+.5,.52),BZD);}});
 CH.r(0,CH.L,Y0,YT,0.02,M('fin',{rep:[1.5,3],c:[.6,.58,.57]}));
 // set-back glass floor
 const IN=off(OUTL,-.7),Fi=sides(IN);ring(OUTL,YT,-.7,0,BZD);
 [0,1,2].forEach(i=>{const f=Fi[i],n=Math.round(f.L/1.52),bw=f.L/n;for(let k=0;k<n;k++){const l=lit(.42);f.r(k*bw,(k+1)*bw,YT,25.1,0,M(glassDay(),Object.assign({g:.55,max:9,c:[.8,.8,.82],win:1},l)));}
  for(let k=0;k<=n;k++)f.box(Math.max(0,k*bw-.06),Math.min(f.L,k*bw+.06),YT,25.1,0,.1,BZD,BZD,'tu');});
 // glazed crown standing out over it
 const UP=off(OUTL,.62),Fu=sides(UP);
 for(let i=0;i<3;i++){const f=Fu[i],g=Fi[i],a=OUTL[i],b=OUTL[i+1],L=f.L;
  quad([IN[i][0],25.1,IN[i][1]],[IN[i+1][0],25.1,IN[i+1][1]],[UP[i+1][0],25.95,UP[i+1][1]],[UP[i][0],25.95,UP[i][1]],BZD);
  f.r(0,L,25.95,26.5,0,BZ);const n=Math.round(L/1.55),bw=L/n;
  for(let k=0;k<n;k++){const l=lit(.45);f.r(k*bw+.10,(k+1)*bw-.10,26.5,30.0,-.22,M(glassDay(),Object.assign({g:.55,max:9,c:[.78,.78,.80],win:1},l)));}
  for(let k=0;k<=n;k++)f.box(Math.max(0,k*bw-.13),Math.min(L,k*bw+.13),26.5,30.0,-.22,(k%3?.0:.10),BZ,BZ,'tu');
  f.flat(0,L,26.5,-.22,0,BZD);f.flat(0,L,30,-.22,0,BZD,true);f.r(0,L,30.0,30.6,0,BZ);
  f.box(-.02,L+.02,30.6,31.0,0,.22,M('white',{c:[.70,.68,.66]}),M('white',{c:[.70,.68,.66]}),'lr');
  f.r(0,L,31.0,33.2,.04,M('conc',{rep:[4,2.2],c:[1.06,1.05,1.03]}));}
 [3,4].forEach(i=>{const f=Fs[i];f.r(0,f.L,6.8,30.6,0,M('backwin',{rep:[5,3.4],n:'backwinn',em:.55,c:[.80,.76,.72]}));Fu[i].r(0,Fu[i].L,30.6,33.2,0,CONC);});
 ring(OUTL,30.6,-1,.62,GREY,true);lid(UP,32.7,ROOF);ring(UP,33.2,-.35,0,WHITE);{const Fp=sides(off(UP,-.35)).map((f,i)=>{const p=off(UP,-.35),a=p[(i+1)%5],b=p[i];return new Fac(a[0],a[1],b[0],b[1]);});Fp.forEach(f=>f.r(0,f.L,32.7,33.2,0,WHITE));}
 Fu[1].sign(.15,Fu[1].L-.15,31.15,33.05,.05,.3,'su_name',.9);
 // roof boards (red), with the frame that carries them
 const B=[[28.2,18.35],[22.0,18.35],[12.5,27.6],[12.55,47.3]],yb=33.4,yt=46;
 const F1=new Fac(...B[0],...B[1]),F2=new Fac(...B[1],...B[2]),F3=new Fac(...B[2],...B[3]);
 F1.r(0,F1.L,yb,yt,0,M('kirin',{em:.95,max:4,lamp:33}));F2.r(0,F2.L,yb,yt,0,M('white',{c:[.83,.13,.16],em:.95,max:4,lamp:33}));F3.r(0,F3.L,yb,yt,0,M('kirinw',{em:.95,max:4,lamp:33}));
 F2.sign(1.1,F2.L-1.0,yb+1.4,yt-1.2,0,.14,'ichiban',1.0,{m:{lamp:33}});
 const Bi=[F1,F2,F3].map((f,i)=>[f,f.L]);
 Bi.forEach(([f,L])=>{f.r;quad(f.P(L,yb,-.35),f.P(0,yb,-.35),f.P(0,yt,-.35),f.P(L,yt,-.35),M('white',{c:[.55,.56,.57],max:5}));f.flat(0,L,yt,-.35,0,RIM);f.flat(0,L,yb,-.35,0,RIM,true);});
 quad(F1.P(0,yb,-.35),F1.P(0,yb,0),F1.P(0,yt,0),F1.P(0,yt,-.35),RIM);quad(F3.P(F3.L,yb,0),F3.P(F3.L,yb,-.35),F3.P(F3.L,yt,-.35),F3.P(F3.L,yt,0),RIM);
 [[F1,3],[F2,6],[F3,9]].forEach(([f,n])=>{for(let i=0;i<=n;i++){const x=.3+(f.L-.6)*i/n;beam(f.P(x,32.7,-.5),f.P(x,yt-.4,-.5),.07,STEEL);if(f!==F1||i<3){beam(f.P(x,yt-1.5,-.5),f.P(x,32.7,-4.2),.06,STEEL);beam(f.P(x,38.5,-.5),f.P(x,32.7,-2.3),.05,STEEL);}
   beam(f.P(x,32.7,.05),f.P(x,yb,-.1),.07,STEEL);}
  [35.5,39,42.5].forEach(y=>beam(f.P(.2,y,-.55),f.P(f.L-.2,y,-.55),.05,STEEL));});
 // lamps along the foot of the boards
 [[F1,3],[F2,6],[F3,9]].forEach(([f,n])=>{for(let i=0;i<n;i++){const x=(i+.5)*f.L/n;beam(f.P(x,33.6,0),f.P(x,33.75,1.1),.035,STEEL);f.box(x-.22,x+.22,33.68,33.86,.95,1.25,M('white',{c:[.95,.93,.86],em:1.3}),DARK,'');}});
 // penthouse
 {const p=[[26,30],[18,30],[18,42],[26,42]];sides(p).forEach(f=>f.r(0,f.L,32.7,36.4,0,CONC));lid(p,36.4,ROOF);}
 // sleeve signs
 W.vert(wl-.35,20.6,27.0,1.35,.42,.75,'su_v',1.05);
 N.vert(.35,22.4,27.4,1.05,.36,.75,'su_v',1.0);N.vert(.35,9.0,13.2,1.0,.34,.55,'otaru',1.0);
 // board on the corner: case and rims (the picture itself is hung by the page)
 CH.box(.2,8.42,4.2,22.45,0,.55,M('white',{c:[.88,.87,.85],em:.35,glow:[.62,.56,.50]}),RIM,'');
 CH.box(.2,8.42,9.0,9.2,.55,.62,RIM);
 for(let i=0;i<4;i++){const x=1.2+i*2.05;beam(CH.P(x,22.5,.5),CH.P(x,23.0,1.7),.04,DARK);CH.box(x-.28,x+.28,22.9,23.06,1.5,1.85,DARK,DARK);CH.flat(x-.22,x+.22,22.89,1.55,1.8,M('white',{c:[1,.97,.9],em:1.5}),true);}
 return{board:CH};}

/* ===================== Dai-2 Green Building ===================== */
function green(){PART='g2';
 const P=[[48.9,17.75],[28.95,17.75],[28.95,44.2],[48.9,44.2]],Fs=sides(P),N=Fs[0],S=Fs[2],E=Fs[3],H=31.4,L=N.L;
 const WL=M('backwin',{rep:[5,3.4],n:'backwinn',em:.7,c:[.86,.88,.86]}),FR=M('white',{c:[.13,.13,.14]});
 // street floor
 shop(N,.35,8.6,0,2.5,3.0,'inconv',{m:1.65,door:[2.4],w:6.6});N.sign(.1,8.7,2.5,3.45,-.1,.35,'g_seven',1.15);
 N.box(8.6,9.0,0,3.6,-.6,.1,FR,FR,'t');
 N.r(9.0,12.9,0,2.6,-2.6,M('stairs',{em:.95,emD:.4,max:9}));N.flat(9,12.9,.06,-2.6,0,M('floor',{rep:[1.5,1.5],em:.45}));N.flat(9,12.9,2.6,-2.6,0,M('ceil',{rep:[4,2.6],em:.9,emD:.3}),true);
 quad(N.P(9,0,0),N.P(9,0,-2.6),N.P(9,2.6,-2.6),N.P(9,2.6,0),M('white',{c:[.62,.36,.26],em:.5}));quad(N.P(12.9,0,-2.6),N.P(12.9,0,0),N.P(12.9,2.6,0),N.P(12.9,2.6,-2.6),M('white',{c:[.62,.36,.26],em:.5}));
 N.box(9.35,10.35,.75,2.3,-1.5,-1.35,M('post2',{em:1.0,emD:.2,max:9}),FR);N.sign(9.0,12.9,2.6,3.45,-.1,.3,'g_sapp1',1.0);
 N.box(12.9,13.3,0,3.6,-.6,.1,FR,FR,'t');
 shop(N,13.3,19.6,0,2.55,3.0,'indrug',{m:1.55,door:[16.6],w:5});N.sign(13.3,19.7,2.55,3.45,-.1,.4,'g_happy',1.1);N.box(19.6,L,0,3.6,-.6,.05,FR,FR,'t');
 // wall behind the signs, then the signs with their white cases
 N.r(0,L,3.45,H,0,M('white',{c:[.22,.22,.23]}));
 const sg=(s0,s1,y0,y1,t,em)=>N.sign(s0,s1,y0,y1,.02,.34,t,em);
 sg(-.05,9.35,3.65,6.75,'g_able',1.05);sg(9.5,13.85,3.65,6.75,'g_kushi',1.05);sg(14.0,19.85,3.65,6.75,'g_satu',1.1);
 sg(-.05,19.85,6.95,10.0,'g_sapp',1.05);
 sg(-.05,9.35,10.2,16.55,'g_city',.92);sg(9.55,19.85,10.2,13.75,'g_acqua',1.05);sg(9.55,19.85,13.95,16.75,'g_hibiki',1.05);
 sg(-.25,9.6,16.95,20.5,'g_kuro',1.05);sg(9.8,14.6,16.95,20.5,'g_ag',.92);sg(14.8,19.8,16.95,20.5,'g_onya',.95);
 N.sign(-.1,19.9,20.8,31.0,.02,.55,'stad',1.25,{side:M('white',{c:[.30,.31,.32]})});
 // roof board and frame
 const yb=32.4,yt=43.9;N.sign(-.1,19.9,yb,yt,-.15,.25,'g_maru',.98,{m:{lamp:32}});
 quad(N.P(19.9,yb,-.15),N.P(-.1,yb,-.15),N.P(-.1,yt,-.15),N.P(19.9,yt,-.15),M('white',{c:[.55,.56,.57],max:5}));
 for(let i=0;i<=10;i++){const x=.2+i*1.94;beam(N.P(x,H,-.35),N.P(x,yt-.4,-.35),.07,STEEL);beam(N.P(x,yt-1.4,-.35),N.P(x,H,-4.4),.06,STEEL);beam(N.P(x,H,.1),N.P(x,yb,0),.06,STEEL);if(i<10)beam(N.P(x,H,.1),N.P(x+1.94,yb,0),.045,STEEL);
  if(i<10){beam(N.P(x+.97,32.55,.2),N.P(x+.97,32.6,1.25),.03,STEEL);N.box(x+.75,x+1.19,32.55,32.7,1.1,1.4,M('white',{c:[.95,.93,.86],em:1.3}),DARK);}}
 [34.5,38,41.5].forEach(y=>beam(N.P(0,y,-.4),N.P(L,y,-.4),.05,STEEL));
 // other sides
 E.r(0,E.L,0,3.4,0,M('conc',{rep:[4,3.4],c:[.8,.8,.8]}));E.r(0,E.L,3.4,H,0,WL);S.r(0,S.L,0,H,0,WL);Fs[1].r(0,Fs[1].L,0,H,0,CONC);
 E.box(2.2,3.3,0,2.2,0,.06,DARK,DARK);[6,12,18].forEach((x,i)=>E.box(x,x+1.1,4.2+i*6.8,5.0+i*6.8,0,.55,STEEL,STEEL));
 for(let y=6.8;y<H-3;y+=3.4)E.box(20.6,24.8,y,y+.12,0,1.2,STEEL,STEEL); // outside stair landings
 for(let y=6.8;y<H-6;y+=3.4)beam(E.P(20.9,y+.1,.7),E.P(24.5,y+3.4,.7),.12,STEEL);
 [20.6,24.8].forEach(x=>beam(E.P(x,4.2,1.15),E.P(x,H,1.15),.07,STEEL));
 lid(P,H,ROOF);sides(P).forEach(f=>f.box(0,f.L,H,H+.7,-.25,.04,GREY,GREY,'u'+'B'));
 {const p=[[45,28],[36,28],[36,39],[45,39]];sides(p).forEach(f=>f.r(0,f.L,H,H+4,0,CONC));lid(p,H+4,ROOF);}
 [[33,24],[33,31],[41,24.5]].forEach(q=>{const p=[[q[0]+1.6,q[1]],[q[0],q[1]],[q[0],q[1]+1.2],[q[0]+1.6,q[1]+1.2]];sides(p).forEach(f=>f.r(0,f.L,H,H+1.5,0,STEEL));lid(p,H+1.5,STEEL);});
 E.vert(E.L-.5,11.6,18.2,1.0,.36,.45,'g_v',1.05);}

/* ===================== COCONO SUSUKINO ===================== */
function cocono(){PART='co';
 const ST=M('stone',{rep:[4,4]}),STD=M('stone',{rep:[4,4],c:[.80,.80,.80]}),BR=M('brick',{rep:[3.2,3.2]}),BE=M('beige',{rep:[8,6]}),MU=M('white',{c:[.26,.24,.235]}),BL=M('white',{c:[.80,.735,.66]}),SOF=M('soffit',{rep:[4,2],em:.75});
 // corner tower ------------------------------------------------------------
 const A0=-14.6,A1=-27.8,TB=18.2,TS=38.9,TT=68.2,TW=A0-A1;
 const TN=new Fac(A0,TB,A1,TB),TE=new Fac(A0,TS,A0,TB),TWs=new Fac(A1,TB,A1,TS),TSo=new Fac(A1,TS,A0,TS);
 TN.r(0,.95,4,31.2,0,ST).r(9.25,TW,4,31.2,0,ST).r(.95,9.25,4,8.1,0,ST).r(0,TW,31.2,TT,0,ST);
 TN.box(.95,9.25,8.1,31.15,0,.28,BLK,DARK,'');TN.r(1.15,9.05,8.35,30.9,.30,M('white',{c:[.07,.075,.09],em:.4,max:4,glow:[.16,.34,.62]})); // screen (the page plays colour over it)
 TN.sign(.25,11.55,32.5,60.9,0,.30,'c_usen',1.0);
 TN.r(2.6,10.6,62.6,65.7,.03,M('c_logo',{n:'c_logon',em:1.1,max:4}));
 // east side: text board, slot window, blue glass bay
 TE.r(0,TE.L,4,TT,0,ST);const eb=(b0,b1)=>[TS-b1,TS-b0];let e=eb(19,28.5);TE.sign(e[0],e[1],32.5,60.9,0,.30,'c_usenv',1.0);
 e=eb(22.3,24.2);TE.box(e[0],e[1],24.4,31,-.02,.03,M('white',{c:[.10,.10,.12],g:.4}),DARK,'');
 TWs.r(0,TWs.L,20.6,TT,0,STD);TSo.r(0,TW,42,TT,0,STD);lid([[A0,TB],[A1,TB],[A1,TS],[A0,TS]],TT-.8,ROOF);
 [TN,TE,TWs,TSo].forEach(f=>quad(f.P(f.L,TT-.8,-.35),f.P(0,TT-.8,-.35),f.P(0,TT,-.35),f.P(f.L,TT,-.35),STD));[TN,TE,TWs,TSo].forEach(f=>f.flat(0,f.L,TT,-.35,0,ST));
 // foot of the tower: recessed shop fronts, pillars
 shop(TN,.8,TW,0,4.0,3.2,'infood',{d:-1.8,m:1.9,door:[4.6,9.4],w:8,transom:2.6});TN.flat(0,TW,4.0,-5,0,SOF,true);
 TN.box(0,.8,0,4,-2.2,0,ST,ST,'t');TN.box(6.2,6.9,0,4,-2.2,-.1,DARK,DARK,'t');
 shop(TE,2,TE.L-.8,0,4.0,3.0,'infood',{d:-.25,m:1.9,w:8,transom:2.7,post:[4,11]});TE.box(0,2,0,4,-.5,0,ST,ST,'t');TE.box(TE.L-.8,TE.L,0,4,-.5,0,ST,ST,'t');
 // podium ledge with the banner and the row of lamps
 const LD=new Fac(A0+.02,TB,-50,TB);
 {const f=new Fac(A0,TB,-50.4,TB);f.box(.3,f.L,4.15,6.0,-.5,.75,M('beige',{rep:[8,1.85],c:[1.08,1.07,1.04],ov:2}),BL,'');f.sign(3.6,11.2,4.45,5.75,.75,.88,'c_banner',1.05);
  f.box(4.3,17.5,7.05,8.05,-.2,.7,M('c_lan',{rep:[6.6,1],em:1.25,emD:.25}),DARK,'');}
 // canopy with the name on its edge
 {const y0=16.0,f=new Fac(-20.6,17.3,-36.4,17.3);f.box(0,f.L,y0,y0+.55,-8.7,0,MU,MU,'fu');f.r(0,f.L,y0,y0+.55,0,MU);f.flat(0,f.L,y0,-8.7,0,M('soffit',{rep:[4,2],em:1.0,emD:.12}),true);
  f.sign(.35,14.2,y0+.55,y0+2.95,-.45,-.1,'c_canopy',1.2,{back:1});}
 // hall behind it: tall glass, floors with light, dark pillars
 {const f=new Fac(A1,25.8,-50,25.8),L=f.L;const n=3;
  for(let i=0;i<n;i++)f.r(L*i/n,L*(i+1)/n,6.0,16.6,-3.4,M('atrium',{em:1.05,emD:.42,max:6,uv:i%2?[1,0,0,1]:[0,0,1,1]}));
  f.flat(0,L,6.0,-3.4,0,M('floor',{rep:[2,2],em:.6,emD:.2}));f.flat(0,L,16.6,-3.4,0,M('ceil',{rep:[4,3.4],em:.9,emD:.3}),true);
  for(let i=0;i<=11;i++)f.box(L*i/11-.07,L*i/11+.07,6,16.6,-.15,.12,DARK,DARK,'tu');[9.5,13].forEach(y=>f.box(0,L,y,y+.14,-.12,.08,DARK,DARK,'lr'));
  GLASS.push([f.P(0,6,0),f.P(L,6,0),f.P(L,16.6,0),f.P(0,16.6,0),f.n]);
  const g=new Fac(A1,23.2,-50,23.2);shop(g,0,L,0,4.15,3.2,'infood',{m:2.0,door:[5,15],w:8.5,transom:2.7});g.flat(0,L,4.15,-1,5,M('soffit',{rep:[4,2],em:.9}),true);
  g.flat(0,L,6.0,-2.6,5,M('floor',{rep:[2,2]}));
  [[-27.6,20],[-32.6,20],[-45,20.6]].forEach((q,i)=>{const p=new Fac(q[0]+.5,q[1],q[0]-.5,q[1]);p.box(0,1,0,i?20.6:16,-1,0,MU,MU,'tu'+'B');});
  // dark mass over the hall, carrying the slab
  const h=new Fac(A1,22.6,-50,22.6);h.r(0,L,16.6,20.6,0,M('louvre',{rep:[2.4,1.2],c:[.7,.68,.68]}));h.flat(0,L,16.6,-3.5,0,MU,true);}
 // hotel slab ---------------------------------------------------------------
 const HB=22.2,HW=-119.2,HD=43.2,RW=[20.6,29.2,37.9,45.5,54.5,64,73.3],HT=78.0;
 const HN=new Fac(A1,HB,HW,HB),HWf=new Fac(HW,HB,HW,HD),HS=new Fac(HW,HD,A1,HD),PIT=1.94;
 const a2=a=>A1-a; // a -> distance along the front
 const boxes=[[-31,-63,31,38],[-54,-79,20.6,27.4],[-101,-119,31.5,38.5]].map(q=>[a2(q[0]),a2(q[1]),q[2],q[3]]);
 const list=[a2(-36),a2(-46.4),20.7,30.2];
 HN.r(0,HN.L,20.6,73.3,-.35,M('white',{c:[.12,.115,.12],max:6}));
 const nb=Math.floor(HN.L/PIT),pw=HN.L/nb;
 for(let r=0;r<6;r++){const y0=RW[r],y1=RW[r+1],fl=3;HN.box(0,HN.L,y1-.42,y1,-.35,.10,MU,MU,'lr');
  for(let i=0;i<nb;i++){const sh=[0,.42,.14,.55,.28,.62][r],w=[1.14,.98,1.20,1.06][(i*5+r*3)%4],s0=i*pw+((r%2)?.0:.86),s1=Math.min(HN.L,s0+w),ym=y1-.42;
   const hid=boxes.concat([list]).some(b=>s0>b[0]-.4&&s1<b[1]+.4&&y0>b[2]-.7&&ym<b[3]+.5);if(hid)continue;
   const tone=.90+((i*7+r*11)%5)*.045,bm=M('bronze',{rep:[1.4,4.3],c:[tone,tone*.985,tone*.97]}),flip=((i+r)%2);
   // each sheet is folded: one edge stands 0.28 m out
   const d0=flip?.04:.28,d1=flip?.28:.04;
   quad(HN.P(s0,y0,d0),HN.P(s1,y0,d1),HN.P(s1,ym,d1),HN.P(s0,ym,d0),bm);
   if(flip)quad(HN.P(s1,y0,d1),HN.P(s1,y0,-.35),HN.P(s1,ym,-.35),HN.P(s1,ym,d1),M('white',{c:[.42,.35,.30],max:5}));
   else quad(HN.P(s0,y0,-.35),HN.P(s0,y0,d0),HN.P(s0,ym,d0),HN.P(s0,ym,-.35),M('white',{c:[.42,.35,.30],max:5}));
   const e1=Math.min(HN.L,(i+1)*pw+((r%2)?0:.86));if(e1-s1>.2)for(let k=0;k<fl;k++){const h=(ym-y0)/fl,l=r<1?lit(.12,.05):lit(.40,.14);HN.r(s1+.03,e1-.03,y0+k*h+.12,y0+(k+1)*h,-.20,M(glassDay(),Object.assign({g:.7,max:9,c:[.86,.88,.92],win:1},l)));}
  }}
 // glass boxes standing out of the front
 boxes.forEach((q,i)=>{const m=M('curt',{rep:[3.0,q[3]-q[2]],n:'curtn',em:.72,g:.62});HN.box(q[0],q[1],q[2],q[3],-.3,1.55,m,m,'tu');HN.flat(q[0],q[1],q[3],-.3,1.55,ROOF);HN.flat(q[0],q[1],q[2],-.3,1.55,MU,true);HN.box(q[0],q[1],q[2]-.16,q[2],1.5,1.6,MU,MU);HN.box(q[0],q[1],q[3],q[3]+.12,1.5,1.62,MU,MU);});
 HN.sign(list[0],list[1],list[2],list[3],-.3,.55,'c_listn',1.25,{side:MU});
 // sides and back of the slab
 const BK=M('bronze',{rep:[1.94,4.3],c:[.74,.73,.72]});
 [[HWf,0],[HS,1]].forEach(([f,k])=>{const y00=k?43:26.4;f.r(0,f.L,y00,HT-.4,0,BK);const n=Math.floor(f.L/3.88);for(let y=y00+1;y<HT-5;y+=3.1)for(let i=0;i<n;i++){const l=lit(.24);f.r(i*3.88+1.2+(k?0:.2),i*3.88+2.5,y,y+2.0,.03,M(glassDay(),Object.assign({g:.6,max:9,win:1},l)));}});
 // top floor: terrace glass, dark roof edge over the east end, hotel name
 HN.r(0,HN.L,73.3,74.0,.05,MU);
 {const n=48;for(let i=0;i<n;i++){const l=lit(.62,.2),x0=HN.L*i/n,x1=HN.L*(i+1)/n;if(i>38&&i%2)HN.box(x0,x1,74,HT,-.3,.2,M('bronze',{rep:[1.9,4]}),MU,'');else HN.r(x0,x1,74,HT,-.45,M('curt',{uv:[0,0,.5,.5],n:l.em>.5?'curtn':'wn',em:l.em*.9,g:.65,max:9}));}
  for(let i=0;i<=38;i+=2)HN.box(HN.L*i/n-.06,HN.L*i/n+.06,74,HT,-.45,.05,MU,MU,'tu');}
 HN.box(-.2,26,HT,HT+1.0,-9,1.1,MU,MU,'l');HN.flat(0,26,HT,-.45,1.1,SOF,true);HN.box(26,HN.L,HT,HT+.35,-.8,.18,MU,MU,'');
 HN.sign(3.0,16.8,74.9,76.7,.05,.3,'c_stream',1.2,{side:MU});
 lid([[A1,HB],[HW,HB],[HW,HD],[A1,HD]],HT-.2,ROOF);
 const TEa=new Fac(A1,HD,A1,HB);TEa.r(0,HD-TS,42,HT,0,BK);TEa.r(HD-TS,TEa.L,TT-1,HT,0,BK);
 [[-60,28,-84,40,3.4],[-92,29,-110,39,2.6],[-40,30,-52,39,2.4]].forEach(q=>{const p=[[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]];sides(p).forEach(f=>f.r(0,f.L,HT-.2,HT+q[4],0,M('louvre',{rep:[2.4,1.2],c:[1.2,1.2,1.2]})));lid(p,HT+q[4],GREY);});
 // lower front, west part: bands of glass, black louvre and a beige ledge ----
 const LB=18.9,X0=-50,X1=-119.4,LN=new Fac(X0,LB,X1,LB),LL=LN.L,b0=a2(-70)-a2(X0),b1=26,xs=a=>X0-a;
 const br0=xs(-70),br1=xs(-96); // black brick with the tenant tiles
 shop(LN,.4,br0,0.35,5.2,3.6,'infood',{m:2.3,door:[7,15],w:10,transom:3.4,post:[2,10.5],pw:1.6});
 shop(LN,br1+2.8,LL-.4,0.35,5.2,3.6,'inconv',{m:2.4,door:[br1+6],w:10,transom:3.4,post:[br1+12],pw:1.7});
 LN.r(0,LL,0,.35,.02,MU);LN.r(br0,br1+2.8,.35,5.2,0,BR);LN.box(br0+3,br0+5.2,.35,2.7,0,.05,DARK,DARK);LN.sign(br1+.1,br1+2.7,3.1,3.85,0,.25,'lawsonb',1.05);
 LN.box(0,LL,5.2,6.8,-.1,.12,M('louvre',{rep:[2.4,.8],c:[.72,.70,.70]}),MU,'');
 shop(LN,.4,br0,6.8,9.7,3.2,'indim',{m:1.9,w:7});LN.r(br0,br1,6.8,10,0,BR);shop(LN,br1,LL-9.6,6.8,9.7,3.2,'indaiso',{m:1.9,w:8});
 LN.sign(xs(-83.6),xs(-94.2),5.55,9.5,.05,.3,'c_tenE',1.1);
 LN.box(0,LL-9.6,9.95,12.0,-1,.85,M('beige',{rep:[8,2.05],c:[1.02,1.0,.97],ov:2}),BL,'');
 {const GL3=(y0,y1,p)=>{const n=30,w=(LL-9.6)/n;for(let i=0;i<n;i++){const on=rnd()<p;LN.r(i*w,(i+1)*w,y0,y1,-.25,M('curt',{n:on?'curtn':'wn',em:on?.85:.15,g:.72,max:9}));}LN.box(0,LL-9.6,y1,y1+.2,-.3,.1,MU,MU,'');};
  GL3(12.0,14.6,.75);LN.r(0,LL-9.6,14.8,15.8,0,MU);GL3(15.8,19.6,.6);LN.r(0,LL-9.6,19.8,20.6,0,MU);}
 LN.flat(0,LL,20.6,-3.4,0,ROOF);{const f=new Fac(X0,22.6,X0,LB);f.r(0,f.L,6,20.6,0,MU);const g=new Fac(X0,23.2,X0,LB);g.r(0,g.L,0,4.2,0,MU);}
 // dark north-west corner wall with the sign stack
 LN.box(LL-9.6,LL,5.2,31.4,-3.4,.16,BR,BR,'');LN.sign(LL-8.9,LL-1.0,13.8,25.0,.16,.42,'c_liste',1.15,{side:MU});
 // west side
 {const f=new Fac(HW-.1,LB,HW-.1,64.6);shop(f,.8,18,.35,4.6,3.2,'infood',{m:2.2,w:10});f.r(18,f.L,0,4.6,0,BR);f.r(0,.8,0,4.6,0,BR);f.r(0,f.L,4.6,26.4,0,BR);for(let y=8;y<24;y+=5)f.r(4,30,y,y+2.3,.04,M('curt',{rep:[3,2.3],n:'curtn',em:.6,g:.65}));}
 // beige box to the south-east ------------------------------------------------
 const BT=43.4,BA=A0-.35,BS=64.6,BWx=-73,LT=26.4;
 {const f=new Fac(BA,BS,BA,TS),L=f.L,at=b=>BS-b;
  f.r(0,L,10.9,BT,0,BE);
  shop(f,.6,L-.3,.35,5.1,3.6,'indrug',{m:2.6,door:[7.5,17],w:9,transom:3.5,post:[2.2,5,12.2,20],pw:1.9});f.r(0,L,0,.35,.02,MU);f.box(0,.6,.35,5.1,-.4,.02,BR,BR,'tu');f.box(L-.3,L,.35,5.1,-.4,.02,BR,BR,'tu');
  f.box(0,L,5.1,7.0,-.1,.14,BR,BR,'');shop(f,.3,L-.3,7.0,10.7,3.0,'indaiso',{m:1.8,w:8.5});f.box(0,L,10.7,10.95,-.1,.12,MU,MU,'');f.box(0,.3,7,10.7,-.3,0,MU,MU,'tu');f.box(L-.3,L,7,10.7,-.3,0,MU,MU,'tu');
  f.sign(at(63.6),at(55.6),11.2,22.3,0,.34,'c_liste',1.2,{side:MU});f.sign(at(53.2),at(41.0),12.5,17.5,0,.3,'c_tenE',1.15,{side:MU});
  f.sign(at(51.5),at(46.8),9.2,10.3,.02,.16,'c_daiso',1.3,{side:MU});
  // blue glass bay between the tower and the box
  const g=new Fac(BA+.2,TS+2.3,BA+.2,TS-.0);g.r(0,g.L,10.95,23.5,0.05,M('curt',{rep:[2.3,3.2],n:'curtn',em:.7,g:.7}));}
 {const f=new Fac(BWx,BS,BA,BS);f.r(0,f.L,5,BT,0,BE);f.r(0,f.L,0,5,0,BR);for(let i=0;i<4;i++)f.box(5+i*13,10.5+i*13,.1,3.6,0,.05,M('shutter',{max:9}),DARK);
  const w=new Fac(BWx,HD,BWx,BS);w.r(0,w.L,LT,BT,0,BE);const n=new Fac(A1,HD,BWx,HD);
  const q=[[BA,TS],[A1,TS],[A1,HD],[BWx,HD],[BWx,BS],[BA,BS]];
  quad([BA,BT,TS],[A1,BT,TS],[A1,BT,HD],[BA,BT,HD],ROOF);quad([BA,BT,HD],[BWx,BT,HD],[BWx,BT,BS],[BA,BT,BS],ROOF);
  [new Fac(BWx,BS,BA,BS),new Fac(BA,BS,BA,TS),w].forEach(f=>f.box(0,f.L,BT,BT+.8,-.3,.02,BL,BL,'uB'));
  [[-22,47,-34,58,3],[-44,48,-62,60,3.6]].forEach(c=>{const p=[[c[0],c[1]],[c[2],c[1]],[c[2],c[3]],[c[0],c[3]]];sides(p).forEach(f=>f.r(0,f.L,BT,BT+c[4],0,M('louvre',{rep:[2.4,1.2],c:[1.2,1.2,1.2]})));lid(p,BT+c[4],GREY);});}
 // low south-west block
 {const f=new Fac(HW-.1,BS,BWx,BS);f.r(0,f.L,5,LT,0,M('beige',{rep:[8,6],c:[.80,.78,.76]}));f.r(0,f.L,0,5,0,BR);for(let i=0;i<3;i++)f.box(4+i*14,10+i*14,.1,3.8,0,.05,M('shutter',{max:9}),DARK);
  quad([BWx,LT,HD],[HW-.1,LT,HD],[HW-.1,LT,BS],[BWx,LT,BS],ROOF);quad([HW,LT,LB],[HW-.1,LT,LB],[HW-.1,LT,HD],[HW,LT,HD],ROOF);[f,new Fac(HW-.1,HD,HW-.1,BS)].forEach(k=>k.box(0,k.L,LT,LT+.8,-.3,.02,MU,MU,'uB'));}
}

function lamps(){PART='co';const P=M('white',{c:[.40,.31,.24],max:9}),L=M('white',{c:[1,.90,.70],em:1.5,emD:.45});
 [26.9,42.9,58.9].forEach(b=>{const a=-10.3,pt=[[a,0,b],[a,5.6,b],[a+.25,7.1,b],[a+1.1,8.25,b],[a+2.3,8.55,b],[a+3.3,8.2,b]];
  for(let i=0;i<5;i++)beam(pt[i],pt[i+1],i<1?.13:.085,P);beam([a,4.4,b],[a+1.3,8.25,b],.04,P);
  const f=new Fac(a+3.0,b-.27,a+3.54,b-.27),x=a+3.27;beam([x,8.2,b],[x,7.75,b],.03,P);
  const c=[[x+.26,b-.26],[x-.26,b-.26],[x-.26,b+.26],[x+.26,b+.26]];sides(c).forEach(k=>k.r(0,k.L,7.05,7.65,0,L));lid(c,7.05,L,true);const c2=off(c,.10);sides(c2).forEach(k=>k.r(0,k.L,7.65,7.78,0,P));lid(c2,7.78,P);lid(c2,7.65,P,true);});}
const info=susukino();green();cocono();lamps();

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
function envNight(dx,dy,dz,o){if(dy<0)return[.050,.044,.038];const h=Math.max(0,1-dy*2.4);const pink=.5+.5*Math.sin(Math.atan2(dz,dx)*7);return[.014+.062*h*(.85+.3*pink),.016+.056*h,.026+.064*h*(1.15-.3*pink)];}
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
const S=AT.size,vm=new Map(),VP=[],VU=[],VN=[],CD=[],CN=[],IDX=[],PARTS={},cache=new Map();
const EXD=1.62,EXN=2.6,enc=v=>Math.max(0,Math.min(255,Math.round(Math.pow(Math.max(0,v),1/2.2)*127.5)));
let lastPart=null;
Q.forEach((q,qi)=>{const m=q.m,T=AT.t[m.t],T2=AT.t[m.n||m.t],cc=[0,1,2].map(k=>(q.p[0][k]+q.p[1][k]+q.p[2][k]+q.p[3][k])/4),[u0,v0,u1,v1]=q.uv;
 if(q.part!==lastPart){lastPart=q.part;PARTS[q.part]=[IDX.length,0];}
 const uvs=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],id=[];
 const cr=m.n&&m.uv&&T2!==T?null:0; // cropped picture whose night twin is whole
 q.p.forEach((p,k)=>{let g;
  for(const pull of [.06,.22,.45,.8]){const s=p.map((v,c)=>v+(cc[c]-v)*pull),lk=[s.map(v=>Math.round(v*20)),q.n.map(v=>Math.round(v*50))].join();
   g=cache.get(lk);if(!g){g=gather(s,q.n);cache.set(lk,g);}if(g[2]<.45)break;}
  const w=uvs[k];let w2=w;if(m.uv&&m.n&&T2.w!==T.w)w2=[k==1||k==2?1:0,k>1?1:0];
  const u=[(T.x+.5+w[0]*(T.w-1))/S,1-(T.y+T.h-.5-w[1]*(T.h-1))/S,(T2.x+.5+w2[0]*(T2.w-1))/S,1-(T2.y+T2.h-.5-w2[1]*(T2.h-1))/S];
  const day=[0,1,2].map(c=>{const L=g[0][c]*EXD;return Math.pow(L+lin(m.emD),1/2.2)*m.c[c];}),ef=m.lamp?m.em*(1.10-.34*Math.min(1,Math.max(0,(p[1]-m.lamp)/12.5))):m.em,ngt=[0,1,2].map(c=>Math.pow(g[1][c]*EXN+lin(ef),1/2.2)*m.c[c]);
  const e=v=>Math.max(0,Math.min(255,Math.round(v*127.5)));const az=Math.round((Math.atan2(q.n[0],q.n[2])/(2*Math.PI)+1)%1*256)&255;
  const rec=[Math.round(p[0]*200),Math.round(p[1]*200),Math.round(p[2]*200),...u.map(v=>Math.round(v*65535)),...day.map(e),Math.round(m.g*255),...ngt.map(e),az];
  const key=rec.join();let i=vm.get(key);if(i===undefined){i=VP.length/3;vm.set(key,i);VP.push(rec[0],rec[1],rec[2]);VU.push(rec[3],rec[4],rec[5],rec[6]);CD.push(rec[7],rec[8],rec[9],rec[10]);CN.push(rec[11],rec[12],rec[13],rec[14]);}
  id.push(i);});
 const L=c=>CD[id[c]*4]+CD[id[c]*4+1]+CN[id[c]*4]+CN[id[c]*4+1];
 const same=(a,b)=>id[a]===id[b]||len(sub(q.p[a],q.p[b]))<1e-6;
 if(same(2,3))IDX.push(id[0],id[1],id[2]);else if(Math.abs(L(0)-L(2))<=Math.abs(L(1)-L(3)))IDX.push(id[0],id[1],id[2],id[0],id[2],id[3]);else IDX.push(id[0],id[1],id[3],id[1],id[2],id[3]);
 PARTS[q.part][1]=IDX.length-PARTS[q.part][0];});
const nv=VP.length/3;
const gl=[];GLASS.forEach(g=>{for(let k=0;k<4;k++)gl.push(...g[k]);const az=Math.atan2(g[4][0],g[4][1]);gl.push(az);});
const head=Buffer.from(JSON.stringify({v:1,nv,ni:IDX.length,parts:PARTS,glass:gl.map(v=>+v.toFixed(3)),board:{p:info.board.P(4.31,0,.60).map(v=>+v.toFixed(3)),ry:+(Math.atan2(info.board.n[0],info.board.n[1])).toFixed(4),w:8.0}}));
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

/* ---------- light and shade on the pavement round them ---------- */
const G={a0:-126,a1:62,b0:4,b1:70,step:.5},gw=(G.a1-G.a0)/G.step,gh=(G.b1-G.b0)/G.step,gb=Buffer.alloc(gw*gh*4);
const D2=DIR.filter((_,i)=>i%2==0);
const OUTL=[[[28.6,18],[17.6,18],[12.64,24.28],[12.8,47.6],[28.6,47.6]],[[48.9,17.75],[28.6,17.75],[28.6,44.2],[48.9,44.2]],[[-14.6,20],[-14.95,64.6],[-119.3,64.6],[-119.4,18.9],[-50,18.9],[-50,23.2],[-27.8,23.2],[-27.8,20]]];
const inside=(a,b)=>OUTL.some(P=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[i],q=P[j];if((p[1]>b)!==(q[1]>b)&&a<(q[0]-p[0])*(b-p[1])/(q[1]-p[1])+p[0])c=!c;}return c;});
for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const a=G.a0+(i+.5)*G.step,b=G.b0+(j+.5)*G.step;let sky=0;const n=[0,0,0];
 for(const d of D2){const h=cast(a,.05,b,d[0],d[2],d[1],300);if(h<0){sky++;continue;}const q=Q[h>>1];if(q.n[0]*d[0]+q.n[1]*d[2]+q.n[2]*d[1]>0)continue;for(let c=0;c<3;c++)n[c]+=q.rN[c];}
 const o=(j*gw+i)*4;if(inside(a,b)){gb[o]=gb[o+1]=gb[o+2]=0;gb[o+3]=255;continue;}for(let c=0;c<3;c++)gb[o+c]=Math.min(255,Math.round(Math.pow(n[c]/D2.length*.45*EXN,1/2.2)*255));gb[o+3]=Math.round(255*sky/D2.length);}
fs.writeFileSync(path.join(__dirname,'ground.raw'),gb);fs.writeFileSync(path.join(__dirname,'ground.json'),JSON.stringify(Object.assign(G,{w:gw,h:gh})));
console.log('done',((Date.now()-t0)/1000).toFixed(1)+'s');

/* ---------- the north fronts at night, small, for the wet street to mirror ---------- */
const EL={a0:-126,a1:62,y1:64,step:.5},ew=(EL.a1-EL.a0)/EL.step,eh=EL.y1/EL.step,eb=Buffer.alloc(ew*eh*3);
for(let j=0;j<eh;j++)for(let i=0;i<ew;i++){const a=EL.a0+(i+.5)*EL.step,y=EL.y1-(j+.5)*EL.step,h=cast(a,y,10,1e-7,1e-7,1,60);if(h<0)continue;const q=Q[h>>1];
 for(let c=0;c<3;c++)eb[(j*ew+i)*3+c]=Math.min(255,Math.round(Math.pow(q.rN[c]*(q.m.glow?1:.85),1/2.2)*255));}
fs.writeFileSync(path.join(__dirname,'mirror.raw'),eb);fs.writeFileSync(path.join(__dirname,'mirror.json'),JSON.stringify({w:ew,h:eh}));
