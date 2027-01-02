#!/usr/bin/env node
/* The five buildings and the police box at the Susukino crossing, as real shapes with their
   daylight and their night light worked out beforehand.
     python3 tools/susukino/atlas.py && node tools/susukino/build.js
   Out: dist/underground/susukino/face.bin.gz (shapes), ground.webp (via ground.py)
   Places: a = metres east, b = metres south of the crossing centre along the
   street grid, y up.  Sizes read off Street View 2025-08 (see README.md). */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const OUT=path.join(__dirname,'../../dist/underground/susukino');
// two sheets, two files: face (first) and face2 (the north side in build2.js, the police box and Dai-1); the light is worked out over all of them together
const SHEET=['atlas.json','atlas2.json'].map(f=>JSON.parse(fs.readFileSync(path.join(__dirname,f)))),SET2=new Set(['ke','ck','ne','kb','g1','nh']);
const setOf=p=>SET2.has(p)?1:0,TI=(part,t)=>SHEET[setOf(part)].t[t];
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
const GLASS=[];GLASS.push=function(g){g.part=PART;return Array.prototype.push.call(this,g);};const SHELF={inconv:'shelfc',indrug:'shelfc',indaiso:'shelfc',infood:'shelff'};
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

/* ===================== Susukino Building ===================== */
function susukino(){PART='su';
 const N0=[28.6,18.0],N1=[17.6,18.0],W0=[12.64,24.28],W1=[12.8,47.6],E1=[28.6,47.6],OUTL=[N0,N1,W0,W1,E1];
 const Fs=sides(OUTL),N=Fs[0],CH=Fs[1],W=Fs[2],S=Fs[3],E=Fs[4];
 const BZ=M('fin',{rep:[1.5,3.2],c:[.86,.84,.82],n:'finn'}),BZD=M('fin',{rep:[2,3],c:[.52,.50,.49],n:'finn'});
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
 {const SH=M('shutter',{c:[.62,.62,.64],max:9}),lit2=M('indim',{em:.55,emD:.3,max:9});[[.5,2.7,0],[2.85,5.15,1],[5.3,7.5,1]].forEach(([a,b,k])=>{CH.r(a,b,0,2.65,k?-.25:-.3,k?SH:lit2);if(!k)for(let y=.15;y<2.6;y+=.17)CH.box(a,b,y,y+.03,-.24,-.2,DARK,DARK,'lr');});[2.7,5.15].forEach(a=>CH.box(a,a+.15,0,2.65,-.3,.05,STEEL,STEEL,'tu'));}
 [[CH,.4,7.6,10],[W,.5,11.2,14],[N,4.6,10.8,7]].forEach(([f,a,b,n])=>{for(let i=0;i<n;i++){const x=a+(b-a)*(i+.5)/n;f.box(x-.09,x+.09,2.6,2.68,.18,.36,M('white',{c:[1,.95,.86],em:2.2,emD:.3}),DARK,'');}}); // downlights under the band
 CH.box(0,.5,0,2.7,-.5,.1,BZD,BZD,'t');CH.box(7.5,CH.L,0,2.7,-.5,.1,BZD,BZD,'t');
 CH.box(-.05,CH.L+.05,2.7,4.2,0,.35,M('su_bld',{n:'su_bldn',em:.30,max:4}),BZD,'');
 CH.r(0,CH.L,4.2,6.8,0,M('louvre',{rep:[2.4,1.2],c:[.7,.7,.7]}));
 // west: shops
 let s=0;const wl=W.L;
 [[11.7,18.3,'infood'],[18.7,wl-.4,'inconv']].forEach((q,i)=>{shop(W,q[0],q[1],0,2.95,2.8,q[2],{m:1.6,door:[q[0]+2.2],w:7});});
 [[.6,5.6],[6.1,11.2]].forEach(q=>{for(let k=0;k<2;k++){const a=q[0]+k*2.55,b=Math.min(q[1],a+2.45);W.r(a,b,0,2.95,-.2,M('shutter',{c:[.60,.60,.62],max:9}));}});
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
 F1.r(0,F1.L,yb,yt,0,M('kirin',{em:.50,max:4,lamp:33}));F2.r(0,F2.L,yb,yt,0,M('white',{c:[.83,.13,.16],em:.50,max:4,lamp:33}));F3.r(0,F3.L,yb,yt,0,M('kirinw',{em:.50,max:4,lamp:33}));
 F2.sign(1.1,F2.L-1.0,yb+1.4,yt-1.2,0,.14,'ichiban',.6,{m:{lamp:33}});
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
 quad(N.P(9.015,0,0),N.P(9.015,0,-2.6),N.P(9.015,2.6,-2.6),N.P(9.015,2.6,0),M('white',{c:[.62,.36,.26],em:.5}));quad(N.P(12.885,0,-2.6),N.P(12.885,0,0),N.P(12.885,2.6,0),N.P(12.885,2.6,-2.6),M('white',{c:[.62,.36,.26],em:.5}));
 N.box(9.35,10.45,.45,2.35,-1.0,-.85,M('white',{c:[1,.42,.72],em:1.5,emD:.4}),FR);N.r(9.5,10.3,.7,2.1,-.84,M('post2',{em:1.0,emD:.3,max:9}));N.sign(9.0,12.9,2.6,3.45,-.1,.3,'g_sapp1',1.0);
 N.box(12.9,13.3,0,3.6,-.6,.1,FR,FR,'t');
 shop(N,13.3,19.6,0,2.55,3.0,'indrug',{m:1.55,door:[16.6],w:5,em:.32});N.sign(13.3,19.7,2.55,3.45,-.1,.4,'g_happy',.45);N.box(19.6,L,0,3.6,-.6,.05,FR,FR,'t');
 // wall behind the signs, then the signs with their white cases
 N.r(0,L,3.45,H,0,M('white',{c:[.22,.22,.23]}));
 const sg=(s0,s1,y0,y1,t,em)=>N.sign(s0,s1,y0,y1,.02,.34,t,em);
 sg(-.05,9.35,3.65,6.75,'g_able',1.05);sg(9.5,13.85,3.65,6.75,'g_kushi',1.05);sg(14.0,19.85,3.65,6.75,'g_satu',.40);
 sg(-.05,19.85,6.95,10.0,'g_sapp',1.05);
 sg(-.05,9.35,10.2,16.55,'g_city',.85);sg(9.55,19.85,10.2,13.75,'g_acqua',1.2);sg(9.55,19.85,13.95,16.75,'g_hibiki',1.05);
 sg(-.25,9.6,16.95,20.5,'g_kuro',1.05);sg(9.8,14.6,16.95,20.5,'g_ag',.35);sg(14.8,19.8,16.95,20.5,'g_onya',1.1);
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
 E.vert(E.L-.35,13.6,19.2,.78,.30,.08,'g_v',1.05);} // in the narrow gap beside the police box

/* ===================== Dai-3 Green Building ===================== */
function green3(){PART='g3';
 const P=[[107.5,17.5],[61,17.5],[61,52.6],[114.4,52.6],[114.4,25.4]],Fs=sides(P),N=Fs[0],WS=Fs[1],SO=Fs[2],E=Fs[3],CH=Fs[4],H=31.0,L=N.L,TT=30.2;
 const TAN=M('tan',{rep:[2.4,2.4]}),GR=M('granite',{rep:[1.2,1.2]}),RB=M('ribv',{rep:[2.2,3]}),GT=M('gtile',{rep:[2.4,2.4]}),RAIL=o=>M('grail',Object.assign({rep:[2.5,1.15]},o||{})),BEI=M('white',{c:[.80,.755,.70]}),FR=M('white',{c:[.20,.15,.13]}),CAN=M('white',{c:[.72,.76,.78],em:.35});
 // north, street floor: porch, meal shops, FamilyMart, stairs down, ramen alley ----
 const p0=.5,p1=7.5,D=-3.4;N.box(0,p0,0,6.5,-1,.0,GR,GR,'t');N.r(p0,p1,5.4,6.5,0,BEI);N.flat(p0,p1,5.4,D,0,M('ceil',{rep:[4,3.4],em:.85,emD:.3}),true);N.flat(p0,p1,.06,D,0,M('floor',{rep:[1.5,1.5],em:.45,emD:.05}));
 quad(N.P(p0,0,0),N.P(p0,0,D),N.P(p0,5.4,D),N.P(p0,5.4,0),GR);quad(N.P(p1,0,D),N.P(p1,0,0),N.P(p1,5.4,0),N.P(p1,5.4,D),GR);
 shop(N,p0,p1,.06,2.65,2.2,'indim',{d:D,m:1.4,door:[4],w:7});N.r(p0,p1,2.65,2.95,D,STEEL);for(let i=0;i<4;i++)N.r(p0+i*1.75,p0+(i+1)*1.75,2.95,5.4,D,M('indim',{em:.8,emD:.1,g:.4,uv:[i*.25,.3,i*.25+.25,1],max:9}));for(let i=0;i<=4;i++)N.box(p0+i*1.75-.05,p0+i*1.75+.05,2.95,5.4,D,D+.1,FR,FR,'tu');
 for(let i=0;i<8;i++){const a=i/8,b=(i+1)/8,f=t=>2.55+.62*Math.sin(Math.PI*t),x=t=>p0+.4+(p1-p0-.8)*t;for(const u of[0,1]){const y=u?-.05:.04;const q=[N.P(x(a),f(a)+y,1.0),N.P(x(b),f(b)+y,1.0),N.P(x(b),f(b)+y,D+.4),N.P(x(a),f(a)+y,D+.4)];if(u)quad(q[3],q[2],q[1],q[0],CAN);else quad(...q,CAN);}quad(N.P(x(a),f(a)-.05,1),N.P(x(b),f(b)-.05,1),N.P(x(b),f(b)+.04,1),N.P(x(a),f(a)+.04,1),STEEL);}
 N.sign(6.0,7.3,1.6,2.5,.05,.2,'t_misd2',.9);
 const col=(a,b,y)=>N.box(a,b,0,y||4.2,-.8,.06,GR,GR,'t');
 col(7.5,9.6,6.5);shop(N,9.6,18.1,0,2.85,3.2,'infood',{m:1.4,door:[11.5],w:8,post:[14.6],pw:1.1});N.sign(9.5,18.15,2.95,3.98,-.1,.35,'t_matsu1',1.05);
 col(18.1,18.6);shop(N,18.6,23.5,0,2.85,3.2,'infood',{m:1.3,door:[20.2],w:5});N.sign(18.6,23.5,2.95,3.98,-.1,.35,'t_matsu2',1.1);
 col(23.5,25.5);shop(N,25.5,33.9,0,2.85,3.2,'inconv',{m:1.5,door:[29.5],w:8});N.sign(25.5,33.9,2.95,3.9,-.1,.4,'t_fami',1.15);
 col(33.9,34.4);shop(N,34.4,37.6,0,2.85,3.0,'infood',{m:1.1,w:5,door:[36]});N.r(34.4,37.6,2.85,4.2,0,FR);col(37.6,38.2,6.5);
 N.r(38.2,41.0,0,2.7,-2.6,M('stairs',{em:.95,emD:.4,max:9}));N.flat(38.2,41,.06,-2.6,0,M('floor',{rep:[1.5,1.5],em:.45}));N.flat(38.2,41,2.7,-2.6,0,M('ceil',{rep:[4,2.6],em:.9,emD:.3}),true);N.r(38.2,41,2.7,6.5,0,GR);
 quad(N.P(38.2,0,0),N.P(38.2,0,-2.6),N.P(38.2,2.7,-2.6),N.P(38.2,2.7,0),GR);quad(N.P(41,0,-2.6),N.P(41,0,0),N.P(41,2.7,0),N.P(41,2.7,-2.6),GR);
 N.sign(38.3,40.9,4.75,5.55,.05,.7,'t_tori',1.05);N.sign(38.3,40.9,3.85,4.65,.05,.7,'t_leik',1.05);
 col(41,41.5,6.5);{const a=41.6,b=45.8;N.r(a,b,0,2.2,-4.6,M('infood',{em:1.05,emD:.4,max:9}));N.flat(a,b,.06,-4.6,0,M('floor',{rep:[1.5,1.5],em:.5}));N.flat(a,b,2.2,-4.6,0,M('ceil',{rep:[4,4.6],em:.9,emD:.3}),true);
  for(let i=0;i<3;i++){N.box(a,a+.9,.06,.95,-4.4+i*1.45,-3.2+i*1.45,M('white',{c:[.56,.36,.22],em:.35}),M('white',{c:[.56,.36,.22],em:.35}),'u');const y=1.75;N.box(a+.95,a+1.2,y-.35,y,-4.2+i*1.45,-3.95+i*1.45,M('white',{c:[1,.30,.20],em:1.2,emD:.2}));}
  quad(N.P(a,0,0),N.P(a,0,-4.6),N.P(a,2.2,-4.6),N.P(a,2.2,0),M('infood',{em:.9,emD:.35,max:9}));quad(N.P(b,0,-4.6),N.P(b,0,0),N.P(b,2.2,0),N.P(b,2.2,-4.6),M('infood',{em:.9,emD:.35,max:9}));
  N.sign(a-.05,b+.05,2.2,4.7,-.1,.45,'t_ramen',1.15);N.r(41.5,L,4.7,6.6,0,M('conc',{rep:[3,3],c:[.62,.60,.58]}));}
 N.box(45.8,L,0,4.7,-.6,.04,GR,GR,'t');
 // second floor glass
 [[9.6,18.0,.55],[18.6,37.6,.40]].forEach(([a,b,p])=>{const n=Math.round((b-a)/1.7),w=(b-a)/n;for(let i=0;i<n;i++){const on=rnd()<p;N.r(a+i*w,a+(i+1)*w,4.25,6.35,-.15,M(glassDay(),{n:on?'indim':'wm',em:on?1.0:.6,g:.6,max:9}));}for(let i=0;i<=n;i++)N.box(Math.max(a,a+i*w-.06),Math.min(b,a+i*w+.06),4.2,6.4,-.15,.08,FR,FR,'tu');});
 N.box(18.0,18.6,4.0,6.5,-.2,.06,GR,GR,'t');N.r(9.6,37.6,3.9,4.25,0,FR);N.r(9.6,37.6,6.35,6.6,0,FR);
 // wall of signs
 N.r(0,3.2,6.5,TT,0,TAN);N.r(3.2,36.4,6.5,H,0,M('white',{c:[.24,.23,.24]}));
 const sg=(a,b,y0,y1,t,em,o)=>N.sign(a,b,y0,y1,.02,.36,t,em,o);
 N.sign(3.9,10.55,6.6,8.05,.02,.36,'white',.62,{c:[.93,.93,.95]});sg(10.7,18.25,6.6,8.05,'t_nikka',1.05);sg(18.4,27.2,6.6,8.05,'t_leik',1.1);sg(27.3,36.1,6.6,8.05,'t_leik',1.1);
 sg(3.4,12.5,8.5,11.5,'t_nama',1.0);sg(12.65,16.3,8.5,11.5,'t_nico',1.0);sg(16.45,28.0,8.5,11.5,'t_wata',1.05);sg(28.15,36.1,8.5,11.5,'t_mash',1.0);
 sg(2.9,12.5,12.0,14.9,'t_tori',1.05);sg(12.65,19.75,12.0,14.9,'t_ushi',.98);sg(2.6,19.75,15.3,21.7,'t_seico',1.08);sg(19.95,36.1,12.0,21.7,'t_prom',1.05);
 sg(3.8,27.9,22.2,29.7,'t_mane',.98);sg(28.1,36.2,22.2,29.7,'t_koro',1.05);
 [7.95,11.9,15.1,22.0].forEach(y=>{for(let i=0;i<6;i++){const x=5.2+i*5.8;N.box(x-.07,x+.07,y+.14,y+.21,.36,.85,DARK,DARK,'');}});
 N.vert(1.9,10.8,20.2,1.35,.46,.55,'t_v3',1.05);
 // outside stair, eight floors, green pipes
 {const a=36.4,b=41.45,h=2.9;quad(N.P(a,6.5,0),N.P(a,6.5,-2),N.P(a,H,-2),N.P(a,H,0),M('white',{c:[.42,.46,.43]}));quad(N.P(b,6.5,-2),N.P(b,6.5,0),N.P(b,H,0),N.P(b,H,-2),M('white',{c:[.42,.46,.43]}));N.r(a,b,6.5,H,-2,M('conc',{rep:[4,4],c:[.52,.56,.52]}));
  for(let k=0;k<8;k++){const y=6.7+k*h;N.box(a,b,y-.18,y,-2,.12,M('white',{c:[.50,.60,.53]}),M('white',{c:[.50,.60,.53]}),'lr');N.r(a,b,y,y+1.12,.10,RAIL());quad(N.P(b,y,.04),N.P(a,y,.04),N.P(a,y+1.12,.04),N.P(b,y+1.12,.04),RAIL({c:[.6,.6,.6]}));
   N.box(a+2.1,a+3.0,y+h-.32,y+h-.2,-1.5,-.7,M('white',{c:[1,.96,.86],em:1.25,emD:.3}));if(k<7)beam(N.P(a+.4,y+.1,-1.6),N.P(b-.5,y+h-.1,-1.6),.13,M('white',{c:[.50,.60,.53]}));}
  N.r(a,b,30,H,.1,BEI);}
 // tall champagne board
 N.r(41.45,L,6.6,H,0,GT);N.sign(41.65,46.15,6.95,29.4,.05,.4,'t_hath',.98);
 // roof board, frame, and the beer can at its west end
 {const yb=30.9,yt=40.0,a=2.7,b=38.4;N.sign(a,b,yb,yt,-.2,.25,'t_beer',.98,{m:{lamp:31}});quad(N.P(b,yb,-.2),N.P(a,yb,-.2),N.P(a,yt,-.2),N.P(b,yt,-.2),M('white',{c:[.55,.56,.57],max:5}));
  for(let i=0;i<=11;i++){const x=a+.3+i*(b-a-.6)/11;beam(N.P(x,H-.3,-.45),N.P(x,yt-.3,-.45),.07,STEEL);beam(N.P(x,yt-1.4,-.45),N.P(x,H-.2,-4.0),.06,STEEL);if(i<11){beam(N.P(x+1.6,yt+.02,.1),N.P(x+1.6,yt+.45,1.3),.03,STEEL);N.box(x+1.35,x+1.85,yt+.35,yt+.52,1.1,1.45,DARK,DARK);N.flat(x+1.4,x+1.8,yt+.34,1.15,1.4,M('white',{c:[1,.97,.9],em:1.5}),true);}}
  [33.5,36.7].forEach(y=>beam(N.P(a,y,-.5),N.P(b,y,-.5),.05,STEEL));
  const c=N.P(41.3,0,-2.5),r=2.62,n=16,q=i=>{const t=-2*Math.PI*i/n-.30;return[c[0]+r*Math.cos(t),c[2]+r*Math.sin(t)];},R=[];for(let i=0;i<n;i++){const u=q(i+1),v=q(i);R.push(v);const f=new Fac(v[0],v[1],u[0],u[1]);f.r(0,f.L,30.9,41.3,0,M('t_can',{em:1.0,max:6,uv:[i/n,0,(i+1)/n,1]}));f.r(0,f.L,H-.2,30.9,0,STEEL);}
  lid(R,41.3,M('white',{c:[.80,.81,.83]}));}
 // cut corner: donut shop, bar, tan stair tower with green tiled balconies -----------
 const wl=2.9,wr=7.75;shop(CH,.3,6.4,0,2.35,3.0,'infood',{m:1.2,door:[3.3],w:6});CH.box(0,.3,0,2.4,-.5,.05,GR,GR,'t');
 CH.box(-.05,6.5,2.4,3.5,-.1,.33,M('white',{c:[.32,.33,.36]}),DARK,'');CH.sign(.6,5.9,2.42,3.48,.3,.40,'t_misd',1.1,{side:DARK});CH.box(-.05,6.5,3.58,4.38,-.1,.33,M('white',{c:[.29,.30,.33]}),DARK,'');CH.sign(.5,6.0,3.6,4.36,.3,.38,'t_nikka2',1.0,{side:DARK});
 for(let i=0;i<5;i++){const w=6.4/5;CH.r(i*w,(i+1)*w,4.4,6.35,-.15,M(glassDay(),{n:'indim',em:1.0,g:.6,max:9}));CH.box(i*w-.05,i*w+.05,4.4,6.4,-.15,.06,FR,FR,'tu');}
 CH.r(6.5,CH.L,0,6.5,0,GR);CH.r(0,6.5,6.35,6.6,0,GR);CH.sign(8.6,9.9,4.7,5.6,.02,.5,'t_misd2',1.05);CH.sign(8.6,9.9,3.6,4.6,.02,.5,'t_nico',1.0);
 CH.r(0,wl,6.6,TT,0,TAN);CH.r(wr,CH.L,6.6,TT,0,TAN);{const n=6,h=3.45,y0=8.0;CH.r(wl,wr,6.6,y0,0,TAN);for(let k=0;k<n;k++){const y=y0+k*h,yt=y+2.55;CH.r(wl,wr,yt,k<n-1?y+h:TT,0,TAN);CH.r(wl,wr,y,yt,-1.25,GT);if(k%2==0)CH.r(wl+.4,wl+2.3,y+1.0,yt-.15,-1.23,M(glassDay(),{n:k%4?'wm':'wl1',em:k%4?.6:.9,g:.4,max:9}));
   quad(CH.P(wl,y,0),CH.P(wl,y,-1.25),CH.P(wl,yt,-1.25),CH.P(wl,yt,0),TAN);quad(CH.P(wr,y,-1.25),CH.P(wr,y,0),CH.P(wr,yt,0),CH.P(wr,yt,-1.25),TAN);CH.flat(wl,wr,y,-1.25,0,BEI);CH.flat(wl,wr,yt,-1.25,0,BEI,true);
   const m=5,cv=t=>.5*Math.sin(Math.PI*t);for(let i=0;i<m;i++){const a=wl+(wr-wl)*i/m,b=wl+(wr-wl)*(i+1)/m,da=cv(i/m),db=cv((i+1)/m);quad(CH.P(a,y-.30,da),CH.P(b,y-.30,db),CH.P(b,y,db),CH.P(a,y,da),TAN);quad(CH.P(a,y-.30,0),CH.P(b,y-.30,0),CH.P(b,y-.30,db),CH.P(a,y-.30,da),TAN);quad(CH.P(a,y,da),CH.P(b,y,db),CH.P(b,y,0),CH.P(a,y,0),BEI);
    beam(CH.P(a,y+.95,da-.04),CH.P(b,y+.95,db-.04),.035,M('white',{c:[.42,.60,.50]}));}
   for(let i=0;i<=10;i++){const t=i/10;beam(CH.P(wl+(wr-wl)*t,y,cv(t)-.04),CH.P(wl+(wr-wl)*t,y+.95,cv(t)-.04),.018,M('white',{c:[.42,.60,.50]}));}}}
 CH.box(-.05,CH.L+.05,TT,30.8,-.4,.10,BEI,BEI,'');
 {const f=new Fac(...[0,2].map(i=>CH.P(1.2,0,-.5)[i]),...[0,2].map(i=>CH.P(9.3,0,-.5)[i])),WP=M('pan',{rep:[4,3.5],c:[1.12,1.14,1.15]});f.r(0,f.L,H-.3,42.6,0,WP);f.box(0,f.L,H-.3,42.6,-3.2,0,WP,WP,'f'+'B');}
 // east side --------------------------------------------------------------------------
 const e1=4.4,e2=25.0;E.r(e2,E.L,6.6,TT,0,TAN);E.box(e2,E.L,TT,30.8,-.4,.1,BEI,BEI,'');
 shop(E,20.2,E.L-.1,0,2.35,3.0,'infood',{m:1.4,w:6,door:[25]});shop(E,14.3,19.8,0,2.35,3.0,'indim',{m:1.7,w:6});E.box(19.8,20.2,0,2.4,-.4,.05,M('tan',{rep:[1,1],c:[.8,.76,.7]}),BEI,'t');E.box(13.9,14.3,0,2.4,-.4,.05,BEI,BEI,'t');
 E.box(13.9,E.L+.05,2.4,3.5,-.1,.35,M('white',{c:[.32,.33,.36]}),DARK,'');E.sign(21.2,26.7,2.45,3.45,.3,.42,'t_misd',1.1,{side:DARK});E.box(13.9,E.L+.05,3.58,4.38,-.1,.35,M('white',{c:[.29,.30,.33]}),DARK,'');E.sign(17.6,23.2,3.6,4.36,.3,.40,'t_nikka2',1.0,{side:DARK});E.sign(14.8,16.8,2.6,3.2,.3,.42,'t_nikka2',.9,{side:DARK});
 shop(E,9.4,13.6,0,3.0,3.4,'indim',{d:-1.2,m:1.4,w:5,door:[11.5]});E.r(9.1,13.9,3.0,4.4,0,BEI);E.box(9.1,9.4,0,3,-1.3,.02,BEI,BEI,'t');E.box(13.6,13.9,0,3,-1.3,.02,BEI,BEI,'t');E.flat(9.4,13.6,3.0,-1.2,0,M('ceil',{rep:[4,1.2],em:.9,emD:.3}),true);E.sign(13.0,13.8,.5,2.8,.02,.5,'white',1.1,{c:[1,.62,.22]});
 shop(E,.5,8.7,0,3.1,3.2,'indim',{m:1.6,w:7,door:[4.4]});E.box(0,.5,0,4.6,-.4,.05,GR,GR,'t');E.box(8.7,9.1,0,4.6,-.4,.05,GR,GR,'t');E.box(.5,8.7,3.1,3.5,-.1,.25,DARK,DARK,'');E.sign(.6,8.6,3.55,4.45,-.05,.3,'t_mill',1.1,{side:DARK});
 {const n=16,w=E.L/n;for(let i=0;i<n;i++){const on=rnd()<.45;E.r(i*w,(i+1)*w,4.6,6.45,-.12,M(glassDay(),{n:on?'indim':'wm',em:on?1:.5,g:.6,max:9}));E.box(Math.max(0,i*w-.08),i*w+.08,4.6,6.5,-.12,.08,GR,GR,'tu');}E.r(0,E.L,4.4,4.6,0,DARK);}
 E.r(0,e2,6.45,9.0,0,BEI);E.box(0,e2,8.8,9.0,0,.5,GREY,GREY,'');
 E.r(e1,e2,9,26,.25,RB);E.r(e1,e2,29.8,41,.25,RB);quad(E.P(e2,H-.2,.1),E.P(e1,H-.2,.1),E.P(e1,41,.1),E.P(e2,41,.1),M('ribv',{rep:[2.2,3],c:[.8,.8,.8]}));quad(E.P(e2,29.8,.25),E.P(e2,29.8,-.0),E.P(e2,41,0),E.P(e2,41,.25),STEEL);
 for(let i=0;i<=22;i++){const s=e1+(e2-e1)*i/22;[[9,26],[29.8,41]].forEach(([a,b])=>E.box(s-.05,s+.05,a,b,.25,.42,M('white',{c:[.50,.52,.56],max:6}),M('white',{c:[.30,.31,.34],max:6}),'tu'));}
 {const n=11,w=(e2-e1)/n;for(let i=0;i<n;i++){const l=lit(.4);E.r(e1+i*w,e1+(i+1)*w,26.2,29.6,-.3,M(glassDay(),Object.assign({g:.5,max:9,win:1},l)));}for(let i=0;i<=n;i++)E.box(e1+i*w-.14,e1+i*w+.14,26,29.8,-.3,.1,M('white',{c:[.34,.33,.34]}),DARK,'tu');E.r(e1,e2,26,26.2,.1,DARK);E.r(e1,e2,29.6,29.8,.1,DARK);E.flat(e1,e2,26,-.3,.42,DARK);E.flat(e1,e2,29.8,-.3,.42,DARK,true);}
 for(let k=0;k<7;k++){const y=7.4+k*3.42;E.r(0,e1,y+1.3,y+3.42,-1.3,M('white',{c:[.26,.26,.27]}));E.box(0,e1,y,y+1.3,-1.3,.45,BEI,BEI,'');if(k%3==1)E.r(.5,1.6,y+1.4,y+3.1,-1.28,M('wl0',{em:.9,max:9}));E.box(1.9,2.6,y+3.2,y+3.32,-.8,-.2,M('white',{c:[1,.95,.84],em:1.2,emD:.2}));}
 quad(E.P(e1,7.4,-1.3),E.P(e1,7.4,0),E.P(e1,H,0),E.P(e1,H,-1.3),BEI);quad(E.P(0,7.4,0),E.P(0,7.4,-1.3),E.P(0,H,-1.3),E.P(0,H,0),BEI);
 [0.1,2.2,4.3].forEach(s=>beam(E.P(s,H,.1),E.P(s,41,.1),.06,STEEL));for(let y=31.5;y<41.2;y+=1.55)beam(E.P(.1,y,.1),E.P(4.3,y,.1),.045,STEEL);for(let y=31.5;y<40;y+=3.1){beam(E.P(.1,y,.1),E.P(4.3,y+3.1,.1),.04,STEEL);}
 for(let i=0;i<=6;i++){const s=e1+.4+(e2-e1-.8)*i/6;beam(E.P(s,40.6,0),E.P(s,H,-3.6),.06,STEEL);}
 // back and west
 SO.r(0,SO.L,0,H,0,M('conc',{rep:[4,4],c:[.80,.78,.76]}));WS.r(0,WS.L,4,H,0,M('gtile',{rep:[2.4,2.4],c:[.92,.95,.92]}));WS.r(0,WS.L,0,4,0,CONC);for(let k=0;k<6;k++)for(let i=0;i<4;i++){const l=lit(.3);WS.r(5+i*7.4,7.2+i*7.4,8+k*3.45,9.9+k*3.45,.03,M(glassDay(),Object.assign({g:.45,max:9,win:1},l)));}
 lid([[107.5,17.5],[61,17.5],[61,52.6],[114.4,52.6],[114.4,25.4]],H,ROOF);[WS,SO].forEach(f=>f.box(0,f.L,H,H+.7,-.25,.04,GREY,GREY,'uB'));
 {const p=[[96,30],[84,30],[84,42],[96,42]];sides(p).forEach(f=>f.r(0,f.L,H,H+4.4,0,CONC));lid(p,H+4.4,ROOF);}
 [[70,28],[70,36],[76,30],[103,40],[103,46]].forEach(q=>{const p=[[q[0]+1.9,q[1]],[q[0],q[1]],[q[0],q[1]+1.3],[q[0]+1.9,q[1]+1.3]];sides(p).forEach(f=>f.r(0,f.L,H,H+1.6,0,STEEL));lid(p,H+1.6,STEEL);});}

/* ===================== Dai-1 Green Building ===================== */
function green1(){PART='g1';
 const A=13.3,B=37.4,N0=47.7,S0=67.4,H=34.4,HL=32.7,PN=M('pan',{rep:[4,3.5],c:[.80,.79,.80]}),PD=M('pan',{rep:[4,3.5],c:[.50,.53,.55]}),FR=M('white',{c:[.30,.29,.29]}),SOF=M('white',{c:[.66,.64,.64]});
 const W=new Fac(A,N0,A,S0),S=new Fac(A,S0,B,S0),E=new Fac(B,S0,B,44.25),NN=new Fac(28.7,N0,A,N0),LK=new Fac(28.7,44.25,28.7,N0);
 const m=8.1,WL=W.L,SL=S.L,yb=k=>8.55+3.5*k; // window bands
 // west, left half (heights worked out from the four photos of 2026-12-31): blank floodlit board, black board, gold board, wide screen, letter strip, sign band
 W.box(0,m,3.9,HL,-1,-.12,PD,PD,'l');W.box(-.02,.14,3.9,26,-.2,.18,PD,PD,'');W.box(m-.35,m,3.9,26,-.2,.25,PD,PD,'');W.box(0,m,25.85,26.1,-.2,.25,PD,PD,'');
 W.box(.05,7.75,4.6,8.85,-.1,.34,BLK,DARK,'');W.r(.2,7.6,5.12,8.75,.36,M('white',{c:[.07,.075,.09],em:.4,max:4,glow:[.62,.20,.60]})); // the page hangs the moving picture here
 W.r(.2,7.6,4.72,5.05,.36,M('n_tick',{em:1.25,emD:.5,max:5}));
 W.sign(.02,8.05,3.96,4.5,0,.36,'n_sub',1.15,{side:DARK});
 W.sign(.15,7.7,8.92,12.6,-.1,.32,'n_gold',1.0,{side:DARK});W.sign(.15,7.7,12.75,19.2,-.1,.30,'n_dark',.75,{side:DARK});W.sign(.15,7.7,19.5,25.7,-.1,.30,'n_teal',1.0);
 const arm=(f,s,y,d,up)=>{beam(f.P(s,y,d),f.P(s,y+(up?.75:-.65),d+1.15),.03,DARK);f.box(s-.2,s+.2,y+(up?.68:-.72),y+(up?.84:-.56),d+.95,d+1.3,DARK,DARK,'');f.box(s-.15,s+.15,y+(up?.60:-.80),y+(up?.69:-.71),d+.98,d+1.27,M('white',{c:[1,.97,.90],em:2.4,emD:.25}),M('white',{c:[1,.97,.90],em:2.4,emD:.25}),'t');};
 [.9,2.1,3.3,4.5,5.7,6.9].forEach(s=>arm(W,s,26.0,.1,1));
 // right part: pale panels, long windows, boards
 const band=(f,s0,s1,k)=>{const y=yb(k),l=s1-s0;f.r(s0,s1,y,y+1.7,-.12,M('strip',{rep:[6,1.7],n:'stripn',em:.80,g:.45,win:1,ou:k*1.0}));f.flat(s0,s1,y,-.12,0,SOF);f.flat(s0,s1,y+1.7,-.12,0,SOF,true);};
 const wall=(f,s0,s1,k0,yT)=>{let y=k0>0?yb(k0-1)+1.7:3.9;for(let k=k0;k<7;k++){f.r(s0,s1,y,yb(k),0,PN);f.box(s0,s1,yb(k)-.5,yb(k)-.02,0,.10,PN,PN,'u');y=yb(k)+1.7;}f.r(s0,s1,y,yT,0,PN);};
 const wr=(s0,s1,k0,k1)=>{for(let k=k0;k<k1;k++)band(W,s0,s1,k);};
 wall(W,m,WL,0,H);wr(8.55,WL-.5,0,7);[8.1,WL-.5].forEach((s,i)=>W.r(s,i?WL:8.55,8.55,31.3,.01,PN));
 W.sign(9.7,15.0,7.7,22.1,.02,.40,'n_kai',1.0);W.sign(15.15,19.0,15.1,21.8,.02,.36,'n_mou1',1.0);W.sign(15.15,19.0,8.0,14.95,.02,.36,'n_mou2',1.05);
 [10.6,11.9,13.2,14.5,16.2,17.4,18.6].forEach(s=>arm(W,s,22.1,.3,1));[10.6,12.5,14.4,16.4,18.4].forEach(s=>arm(W,s,7.75,.3,0));
 W.sign(8.75,WL+.05,3.9,6.95,.02,.42,'n_aji',1.1);W.r(9.2,19.3,32.55,33.65,.03,M('n_g1',{em:1.2,emD:.1,max:6}));
 // west street floor
 W.box(-.05,WL+.05,3.76,3.88,-.3,.5,RIM,RIM,'');W.sign(0,8.25,2.86,3.92,-.1,.36,'n_row',1.05,{side:DARK});W.sign(8.4,14.7,2.86,3.74,-.1,.42,'n_aft',1.25,{side:DARK});W.sign(14.75,WL,2.86,3.74,-.1,.42,'n_art',1.1);
 // foot: dark wall with a small screen, the entrance under its sign, poster boards, second entrance, tall screen at the corner
 W.box(0,3.3,0,2.62,-.4,.02,M('white',{c:[.20,.20,.22]}),SOF,'t');W.box(.12,1.25,1.0,2.3,.02,.12,M('n_led',{uv:[0,.35,1,.85],em:1.4,emD:.5,max:4}),BLK,'');W.box(1.45,3.05,.95,2.35,.02,.06,M('white',{c:[.05,.05,.06],g:.5}),BLK,'');W.box(0,3.3,0,.75,.02,.06,CONC,CONC,'');
 W.r(0,WL,2.62,2.86,0,SOF);for(let i=0;i<14;i++){const x=.8+i*1.4;W.box(x-.1,x+.1,2.78,2.84,.12,.34,M('white',{c:[1,.86,.62],em:1.7,emD:.2}),DARK,'');}
 W.box(3.3,8.2,0,.15,-.5,.35,M('white',{c:[.36,.34,.33]}),CONC,'u');
 shop(W,3.4,8.0,.15,2.62,3.4,'indim',{m:1.15,door:[5.8],w:5,em:1.25});W.sign(4.75,6.95,2.38,2.68,.05,.3,'n_g1b',1.35);W.box(7.05,7.95,.5,2.2,-.6,-.52,M('white',{c:[.95,.97,1],em:1.5,emD:.4}),DARK);W.r(7.2,7.8,.65,2.05,-.5,M('n_led',{em:1.1,emD:.4,max:9}));
 W.box(8.0,8.35,0,2.62,-.4,.02,SOF,SOF,'t');W.box(8.35,9.25,.1,2.6,.0,.35,M('n_food',{em:1.2,emD:.15,max:4}),DARK,'');W.box(9.3,10.2,.05,2.6,.0,.40,M('n_menu',{em:.8,emD:.1,max:4}),M('white',{c:[.60,.25,.10]}),'');
 shop(W,10.3,14.4,.1,2.62,3.2,'infood',{m:1.0,door:[12.2],w:8,em:.95});W.sign(11.2,12.7,2.40,2.66,.05,.28,'n_g1b',1.1);
 W.box(14.4,15.7,.1,2.6,-.1,.12,M('post1',{em:1.1,emD:.12,max:4}),DARK,'');W.box(15.75,16.7,.1,2.6,-.1,.10,M('white',{c:[.14,.17,.22],em:.3}),DARK,'');W.box(16.75,18.1,.1,2.6,-.1,.12,M('n_aji3',{em:1.05,emD:.1,max:4}),SOF,'');
 W.box(18.1,WL,0,2.86,-1,.05,M('white',{c:[.88,.86,.84]}),SOF,'t');W.box(18.3,19.55,.1,2.62,.05,.30,M('n_led',{em:1.5,emD:.6,max:4}),BLK,'');
 // north side over the Susukino Building, and the joint to Dai-2
 NN.r(0,NN.L,0,H,0,CONC);LK.r(0,LK.L,0,HL-2,0,CONC);
 // south lane
 wall(S,0,SL,0,H);for(let k=1;k<7;k++)band(S,.5,SL-.4,k);S.r(.0,SL,8.4,10.4,.015,PN);[0,SL-.4].forEach((s,i)=>S.r(s,i?SL:.5,12,31.3,.01,PN));
 S.sign(0,7.4,3.9,6.95,.02,.42,'n_aji2',1.1);[.9,2.6,4.3,6.0,7.2].forEach(s=>arm(S,s,7.0,.3,1));S.box(0,1.6,.1,2.7,0,.12,M('n_ten',{em:.9,emD:.1,max:4}),SOF,'');
S.sign(7.6,11.1,4.8,8.9,.02,.36,'n_teal',.95,{m:{uv:[.42,.1,.96,.96]}});S.sign(11.2,14.5,4.8,8.9,.02,.36,'n_lamer',1.05);
 S.box(14.6,22.2,4.8,8.9,0,.2,M('white',{c:[.36,.22,.18]}),DARK,'');S.sign(16.3,20.4,4.7,10.8,.1,.75,'n_dream',1.15,{side:DARK});
 [7.8,9.4,11,12.6,14.2].forEach(s=>arm(S,s,8.9,.3,1));
 S.box(0,SL,3.8,3.95,-.2,.3,RIM,RIM,'');S.r(0,SL,2.75,3.9,.02,SOF);S.box(0,.5,0,2.75,-.4,.05,SOF,SOF,'t');
 shop(S,1.7,6.6,0,2.7,3.0,'infood',{m:1.5,w:6});S.r(.5,1.7,0,2.75,-.02,SOF);S.box(6.6,7.0,0,2.75,-.4,.05,SOF,SOF,'t');shop(S,7,12.8,0,2.7,3.0,'infood',{m:1.5,w:6,door:[9.8]});
 S.r(12.8,17.9,0,4.4,.03,M('n_cafe',{uv:[0,0,.25,1],c:[.9,.9,.9]}));S.sign(13.2,17.6,2.9,4.3,.03,.16,'n_cafe',1.0);shop(S,13.6,15.9,0,2.5,2.4,'indim',{m:1.2,w:4,d:.06});
 S.box(17.9,18.3,0,2.75,-1.6,.05,SOF,SOF,'t');shop(S,18.3,22.6,0,2.7,2.6,'stairs',{d:-1.5,m:1.4,door:[20.4],w:5});S.flat(18.3,22.6,2.7,-1.5,0,M('ceil',{rep:[4,1.5],em:.9,emD:.3}),true);S.box(22.6,SL,0,2.75,-1.6,.05,SOF,SOF,'t');S.sign(18.5,22.4,2.9,3.6,.02,.14,'n_g1b',.95);
 S.vert(.75,9.3,15.6,1.2,.6,.5,'n_v',1.05);S.box(.4,.85,15,15.2,0,.5,DARK);S.box(.4,.85,9.8,10,0,.5,DARK);
 // east side, dark ribbed annex with ducts
 E.r(0,E.L,20,H,0,PN);E.r(0,E.L,0,20,0,CONC);for(let k=4;k<7;k++)for(let i=0;i<4;i++){const l=lit(.35);E.r(2+i*5.3,4.6+i*5.3,yb(k),yb(k)+1.7,.03,M(glassDay(),Object.assign({g:.45,max:9,win:1},l)));}
 {const q=[[40.3,44.2],[B,44.2],[B,S0-.3],[40.3,S0-.3]],F=sides(q),h=22;F.forEach((f,i)=>{if(i===1)return;f.r(0,f.L,3.6,h,0,M('ribv',{rep:[2.2,3],c:[.72,.74,.76]}));f.r(0,f.L,0,3.6,0,CONC);});lid(q,h,GREY);const f=F[2];
  const DU=M('white',{c:[.66,.70,.70]});f.box(1.0,1.9,7.4,17,.05,.95,DU,DU,'');f.box(.2,1.9,6.5,7.4,.05,.95,DU,DU,'');f.box(1.0,2.6,17,17.9,.05,.95,DU,DU,'');[.15,1.5].forEach(s=>f.box(s,s+1.1,3.8,4.7,.05,.75,M('white',{c:[.84,.84,.80]}),GREY,''));}
 // roof
 lid([[B,N0],[A,N0],[A,S0],[B,S0]],HL-.3,ROOF);lid([[B,44.25],[28.7,44.25],[28.7,N0],[B,N0]],HL-2,ROOF);
 const q=[[B,N0+m],[A,N0+m],[A,S0],[B,S0]];lid(q,H-.4,ROOF);const T1=new Fac(B,N0+m,A,N0+m);T1.r(0,T1.L,HL-.3,H,0,PN);
 [[W,m,WL],[S,0,SL],[E,0,12]].forEach(([f,a,b])=>{f.flat(a,b,H,-.35,0,SOF);quad(f.P(b,H-.4,-.35),f.P(a,H-.4,-.35),f.P(a,H,-.35),f.P(b,H,-.35),SOF);});
 {const p=[[34,58],[23,58],[23,65],[34,65]];sides(p).forEach(f=>f.r(0,f.L,H-.4,H+3.4,0,PN));lid(p,H+3.4,ROOF);}
 [[18,50],[22,51],[33,50]].forEach(o=>{const p=[[o[0]+1.7,o[1]],[o[0],o[1]],[o[0],o[1]+1.2],[o[0]+1.7,o[1]+1.2]];sides(p).forEach(f=>f.r(0,f.L,HL-.3,HL+1.2,0,STEEL));lid(p,HL+1.2,STEEL);});}

// letters standing free in front of a wall: flat pieces from words.json (words.py)
const WORDS=JSON.parse(fs.readFileSync(path.join(__dirname,'words.json')));
function word(f,t,s0,s1,y0,y1,d,m){const W=s1-s0,H=y1-y0;WORDS[t].forEach(q=>quad(f.P(s0+q[2]*W,y0+q[5]*H,d),f.P(s0+q[3]*W,y0+q[5]*H,d),f.P(s0+q[1]*W,y0+q[4]*H,d),f.P(s0+q[0]*W,y0+q[4]*H,d),m));}
// flat shape from corners listed like an outline (sides run left to right seen from outside)
function poly(P,y,m,under){for(let i=1;i+1<P.length;i+=2){const a=P[0],b=P[i],c=P[i+1],d=P[Math.min(i+2,P.length-1)],v=p=>[p[0],y,p[1]];if(under)quad(v(d),v(c),v(b),v(a),m);else quad(v(a),v(b),v(c),v(d),m);}}
function cut(P,n,k){const o=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length],a=p[0]*n[0]+p[1]*n[1]-k,b=q[0]*n[0]+q[1]*n[1]-k;if(a>=0)o.push(p);if(a*b<0){const t=a/(a-b);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}});return o;}
/* ===================== COCONO SUSUKINO =====================
   Places measured 2027-01-02 from three photos of the owner (IMG_2887, 2888, 2795) solved together: the brown tower stands
   back from the avenue, the hotel and the corner hall with its slatted ceiling come forward of it. */
function cocono(){PART='co';
 const ST=M('stone',{rep:[3.2,11],c:[.68,.625,.62]}),STD=M('stone',{rep:[3.2,11],c:[.56,.515,.515]}),BR=M('brick',{rep:[3.2,3.2]}),BE=M('beige',{rep:[8,6]}),MU=M('white',{c:[.26,.24,.235]}),BL=M('white',{c:[.80,.735,.66]}),SOF=M('soffit',{rep:[4,2],em:.75});
 const NAVY=M('white',{c:[.105,.11,.135],max:6}),RIB=M('bronze',{rep:[1.7,1.7],c:[.90,.80,.77]}),LINE=M('white',{c:[1,.98,.94],em:1.7,emD:.35,max:20}),WARM=M('white',{c:[1,.80,.50],em:1.25,emD:.2,max:9}),LET=M('white',{c:[1,1,1],em:1.35,emD:.2,max:20});
 // corner tower ------------------------------------------------------------
 const A0=-14.6,A1=-28.9,TB=26.1,TM=34.7,TS=38.9,TU=40.4,TT=73.9,TW=A0-A1,T0=3.8,CY=18.5,CA=-25.05;
 const TN=new Fac(A0,TB,A1,TB),TE=new Fac(A0,TM,A0,TB),TWs=new Fac(A1,TB,A1,TM),TSo=new Fac(A1,TM,A0,TM);
 const cs=A0-CA,w0=3.75,w1=10.0;TN.r(0,w0,T0,CY,0,ST).r(w1,cs,T0,CY,0,ST).r(w0,w1,T0,5.3,0,ST).r(w0,w1,8.45,CY,0,ST).r(0,TW,CY,TT,0,ST);
 shop(TN,w0,w1,5.3,8.45,1.6,'indim',{m:1.25,em:.85,w:6.3,bare:1});
 TN.box(1.03,10.05,8.66,34.0,0,.28,BLK,DARK,'');TN.r(1.2,9.9,8.85,33.85,.30,M('white',{c:[.07,.10,.16],em:.5,max:4,glow:[.55,.95,1.7]})); // the page draws its picture over this
 TN.sign(.12,12.5,35.4,66.4,0,.30,'c_usen',1.0,{side:BLK});
 word(TN,'cocono',3.85,11.4,70.55,72.1,.18,LET);word(TN,'SUSUKINO',3.95,11.4,69.35,70.15,.18,LET);
 // east side: board, slot window, tall window strip (CASINO, HUB, DAISO)
 const sb=b=>TM-b;TE.sign(sb(33.05),sb(25.75),35.15,65.8,0,.30,'c_usenv',1.0,{side:BLK});
 {const x0=sb(32.75),x1=sb(27.5),y0=5.18,y1=18.5,u0=sb(29.85),u1=sb(27.55);
  TE.r(0,x0,T0,TT,0,ST).r(x1,TE.L,T0,TT,0,ST).r(x0,x1,T0,y0,0,ST).r(x0,x1,y1,27.6,0,ST).r(x0,u0,27.6,34,0,ST).r(x0,x1,34,TT,0,ST);
  TE.r(u0,x1,27.6,34,-.12,NAVY);TE.r(u0+.15,x1-.15,28.8,32.1,-.10,M('curt',{uv:[0,0,1,1],n:'curtn',em:.7,g:.6,max:9}));
  TE.box(x0-.16,x1+.16,y0-.16,y0,-.4,.10,BLK,DARK,'');TE.box(x0-.16,x1+.16,y1,y1+.16,-.4,.10,BLK,DARK,'');[x0-.16,x1].forEach(x=>TE.box(x,x+.16,y0,y1,-.4,.10,BLK,DARK,'tu'));
  TE.r(x0,x1,y0,5.75,-.15,BLK);const yw=[[5.75,8.26,[.769,.753,.769],.85],[8.26,9.81],[9.81,13.2,[.470,.478,.486],1.0],[13.2,14.57],[14.57,18.5,0,.45]];
  yw.forEach(([a,b,c,em],q)=>{TE.r(x0,x1,a,b,-.15,c?M('white',{c,em,emD:.08,max:9}):M('curt',{uv:[0,0,1,1],n:em?'in2f':'wn',em:em||.12,g:.6,max:9}));if(q)TE.box(x0,x1,a-.03,a+.03,-.15,-.09,DARK,DARK,'lr');});
  TE.r(x0+.9,x1-.9,6.1,7.9,-.13,M('c_dai',{em:.9,emD:.08,max:4}));TE.r(x0+.95,x1-.8,10.5,12.5,-.13,M('c_hub',{em:1.0,emD:.08,max:4}));TE.r(x0+.9,x1-.35,16.0,17.35,-.12,M('c_casino',{em:1.4,emD:.12,max:4}));
  for(let i=1;i<4;i++){const x=x0+(x1-x0)*i/4;TE.box(x-.03,x+.03,5.75,y1,-.15,-.09,DARK,DARK,'tu');}}
 // dark grey part between the tower and the beige block, with its own window strip
 {const G=new Fac(A0-.12,TU,A0-.12,TM),CL=M('pan',{rep:[4,3.5],c:[.20,.21,.23]}),yT=19.7,g0=.95,g1=3.85,d0=TU-TS;
  G.r(0,g0,5,yT,0,CL).r(g1,G.L,5,yT,0,CL).r(g0,g1,17.75,yT,0,CL).r(d0,G.L,2.9,5,0,CL).r(0,d0,3.62,5,0,CL).r(d0,d0+.5,0,2.9,0,CL).r(G.L-.5,G.L,0,2.9,0,CL);
  shop(G,d0+.5,G.L-.5,0,2.9,2.4,'indim',{em:.7,m:1.2});
  [[5,7.5,'infood',.5],[7.5,10.2],[10.2,13.2,'infood',.6],[13.2,14.6],[14.6,17.75,'in2f',.25]].forEach(([a,b,t,em])=>G.r(g0,g1,a,b,-.25,M('curt',{uv:[0,0,1,1],n:t||'wn',em:em||.10,g:.6,max:9})));
  for(let i=0;i<=2;i++){const x=g0+(g1-g0)*i/2;G.box(x-.05,x+.05,5,17.75,-.25,.04,DARK,DARK,'tu');}[5,7.5,8.9,10.2,13.2,14.6,17.75].forEach(y=>G.box(g0,g1,y-.05,y+.05,-.25,.04,DARK,DARK,'lr'));
  const q=A0-4.2;quad([A0-.12,yT,TU],[A0-.12,yT,TM],[q,yT,TM],[q,yT,TU],ROOF);
  new Fac(q,TU,q,TM).r(0,TU-TM,yT,43.4,0,M('louvre',{rep:[2.4,1.2],c:[.75,.75,.76]}));quad([q,43.4,TU],[q,43.4,TM],[A1,43.4,TM],[A1,43.4,TU],ROOF);
  new Fac(A0-.35,TU,q,TU).r(0,4.2-.35,yT,43.4,0,BE);}
 new Fac(A0-.13,TM+.005,A0,TM+.005).r(0,.13,T0,19.72,0,STD);
 TWs.r(0,TWs.L,72,TT,0,STD);TSo.r(0,TW,19.7,TT,0,STD);lid([[A0,TB],[A1,TB],[A1,TM],[A0,TM]],TT-.8,ROOF);
 [TN,TE,TWs,TSo].forEach(f=>{quad(f.P(f.L,TT-.8,-.35),f.P(0,TT-.8,-.35),f.P(0,TT,-.35),f.P(f.L,TT,-.35),STD);f.flat(0,f.L,TT,-.35,0,ST);});
 // foot of the tower: glass shop set back under it, round steel pillar on the corner
 {const a=A0-.9,f=new Fac(a,TM,a,TB+1.5);shop(f,.1,f.L-.1,0,T0,3.0,'infood',{m:1.9,door:[3.6],w:8,transom:2.6,em:.85});poly([[A0,TB],[-21,TB],[-21,TB+4],[A0,TB+4]],T0,SOF,true);poly([[A0,TB+4],[a,TB+4],[a,TM],[A0,TM]],T0,SOF,true);
  TE.box(0,.9,0,T0,-.9,0,ST,ST,'t');const c=[];for(let i=0;i<8;i++){const t=-Math.PI*i/4;c.push([A0-.95+.62*Math.cos(t),TB+.95-.62*Math.sin(t)*-1]);}c.reverse();sides(c).forEach(s=>s.r(0,s.L,0,T0,0,M('white',{c:[.40,.34,.31],g:.25,max:9})));}
 // corner hall -------------------------------------------------------------
 // glass runs in from both sides to a fold deep inside; ledge, deck, upper terrace, stairs, slatted ceiling with the name on its edge
 const TP=[-24.9,TB-.05],LE=[-30.7,18.75],FO=[-33,33.5],GE=[-47.6,18.9],K0=[-20.2,25.9],K1=[-28.5,17.33],K2=[-50,17.33],X0=-50;
 const PIN=M('beige',{rep:[8,6],c:[1.02,.90,.86]}),CAP=M('white',{c:[.66,.56,.52]}),DK=6.0,UT=10.35;
 const E0=[-20.4,26.4],E1=[-26.6,20.8],fw=(p,q)=>new Fac(p[0],p[1],q[0],q[1]);
 poly([K0,K1,E1,E0],3.85,M('white',{c:[.86,.80,.74],em:.30,emD:.05}),true);poly([K1,K2,[X0,20.8],E1],3.85,M('white',{c:[.86,.80,.74],em:.30,emD:.05}),true);
 [[K0,K1],[K1,K2]].forEach(([p,q],i)=>{const f=fw(p,q),L=f.L,e0=i?.15:0,e1=i?L:L-.15;f.r(0,L,3.85,5.28,0,M('beige',{rep:[8,1.43],ov:.05,c:[1.02,.90,.86]}));quad(f.P(0,5.28,0),f.P(L,5.28,0),f.P(e1,5.68,-.32),f.P(e0,5.68,-.32),CAP);f.flat(e0,e1,5.68,-.55,-.32,CAP);
  for(let s=i?3.4:2.9;s<L-1;s+=3.55)f.box(s-.02,s+.02,3.87,5.3,-.02,.012,DARK,DARK,'u');
  f.box(e0,e1,5.68,5.92,-1.05,-.55,M('white',{c:[.90,.92,.95],max:2}),null,'u');f.r(.05,L-.05,3.9,3.98,.02,M('white',{c:[1,.84,.58],em:.9,emD:.05,max:20}));
  const n=Math.round(L/1.45);for(let k=0;k<=n;k++){const s=Math.min(L-.6,Math.max(.6,L*k/n));f.box(s-.03,s+.03,DK,7.0,-1.38,-1.32,DARK,DARK,'tu');}f.box(.4,L-.4,6.96,7.04,-1.40,-1.30,DARK,DARK,'');for(let s=.7;s<L-.6;s+=.24)f.r(s,s+.035,DK+.1,6.96,-1.35,DARK);f.box(.4,L-.4,DK+.06,DK+.11,-1.38,-1.32,DARK,DARK,'');});
 const FLO=M('floor',{rep:[2,2],em:.35,emD:.1});poly([[-20.6,26.1],[-28.7,17.9],FO,[CA,26.1]],DK,FLO);poly([[-28.7,17.9],[X0,17.9],GE,FO],DK,FLO);
 {const f=fw([CA,26.35],FO),g=fw([-33.25,33.75],GE),L=f.L,N=g.L,B=-2.3;
  f.r(-.2,L+1.4,DK,CY,B,M('atrium',{em:1.1,emD:.30,max:3,uv:[0,0,1,1]}));f.flat(0,L,CY-.02,B,0,M('white',{c:[.5,.4,.26],em:.3}),true);f.flat(0,L,14.0,B,0,BLK,true);f.flat(0,L,14.9,B,0,M('floor',{rep:[2,2],em:.3}));
  word(f,'CASINO',3.1,7.5,16.3,17.4,-.9,M('white',{c:[1,.88,.42],em:2.0,emD:.4,max:20}));
  [[3.6,16.0],[7.75,15.75],[.7,16.6],[9.9,15.9]].forEach(([s,y],k)=>{const r=k<2?.42:.28,W=M('white',{c:[1,.90,.62],em:1.6,emD:.4,max:9});for(let j=0;j<6;j++){const t0=Math.PI*j/3,t1=Math.PI*(j+1)/3;quad(f.P(s,y,-.9),f.P(s+r*Math.cos(t0),y+r*Math.sin(t0),-.95),f.P(s+r*Math.cos((t0+t1)/2)*1.06,y+r*Math.sin((t0+t1)/2)*1.06,-.95),f.P(s+r*Math.cos(t1),y+r*Math.sin(t1),-.95),W);}});
  for(let i=0;i<=9;i++)f.box(L*i/9-.035,L*i/9+.035,DK,CY,-.12,.06,BLK,BLK,'tu');[8.9,9.75,11.9,13.95,14.9,16.7,CY-.1].forEach(y=>f.box(0,L,y-.05,y+.05,-.1,.06,BLK,BLK,'lr'));
  GLASS.push([f.P(0,DK,0),f.P(L,DK,0),f.P(L,CY,0),f.P(0,CY,0),f.n]);
  // right wall: warm hall over the terrace, shops under it
  g.r(-1.2,N,UT,CY,B,M('atriumr',{em:1.05,emD:.32,max:3}));g.flat(0,N,CY-.02,B,0,M('white',{c:[.8,.60,.36],em:.5,emD:.1}),true);g.flat(0,N,UT,B,0,FLO);
  for(let i=0;i<=16;i++)g.box(N*i/16-.045,N*i/16+.045,UT,CY,-.14,.08,BLK,BLK,'tu');[UT+.1,UT+.75,14.3,CY-.1].forEach(y=>g.box(0,N,y-.06,y+.06,-.12,.08,BLK,BLK,'lr'));
  GLASS.push([g.P(0,UT,0),g.P(N,UT,0),g.P(N,CY,0),g.P(0,CY,0),g.n]);
  shop(g,0,N,DK,8.6,2.6,'indim',{m:2.1,w:7,em:.55,bare:1});
  const c0=f.P(L,0,0),c1=g.P(0,0,0),z=fw([c0[0],c0[2]],[c1[0],c1[2]]);z.r(0,z.L,DK,CY+.34,0,BLK);
  const ends=(F,s0,s1,y0,m)=>{quad(F.P(s0,y0,0),F.P(s0,y0,B),F.P(s0,CY,B),F.P(s0,CY,0),m);quad(F.P(s1,y0,B),F.P(s1,y0,0),F.P(s1,CY,0),F.P(s1,CY,B),m);};ends(f,.01,L-.01,DK,M('white',{c:[.20,.15,.09],em:.35}));ends(g,.01,N-.01,UT,M('white',{c:[.42,.31,.18],em:.5}));
  f.r(0,L,CY-.1,CY+.34,.03,BLK);g.r(0,N,CY-.1,CY+.34,.03,BLK);
  new Fac(GE[0]+.02,18.93,X0,18.93).r(0,GE[0]+.02-X0,DK,CY+.34,0,NAVY);}
 // upper terrace: pinkish parapet, dark rail, gold underside
 {const T=[[-34.0,28.4],[-41.5,19.1],[-43.3,18.35],[X0,18.35]],IN=[[-37.1,28.2],[-45.6,19.6]];const GO=M('white',{c:[.95,.78,.50],em:.62,emD:.12,max:3});
  poly([T[0],T[1],IN[1],IN[0]],8.62,GO,true);poly([T[1],T[2],[X0,18.35],[X0,19.4],IN[1]],8.62,GO,true);poly([T[0],T[1],IN[1],IN[0]],UT-.9,FLO);poly([T[1],T[2],[X0,18.35],[X0,19.4],IN[1]],UT-.9,FLO);
  fw(IN[0],T[0]).r(0,fw(IN[0],T[0]).L,8.62,UT-.9,0,PIN);
  for(let i=0;i<3;i++){const f=fw(T[i],T[i+1]),L=f.L;f.r(0,L,8.62,UT-.32,0,M('beige',{rep:[8,1.43],c:[1.02,.90,.86]}));quad(f.P(0,UT-.32,0),f.P(L,UT-.32,0),f.P(L-.05,UT,-.26),f.P(.05,UT,-.26),CAP);f.flat(0,L,UT,-.5,-.26,CAP);f.flat(0,L,UT-.9,-.5,-.26,CAP);f.r(0,L,UT-.9,UT,-.5,CAP);
   for(let s=2.6;s<L-.8;s+=3.3)f.box(s-.02,s+.02,8.64,UT-.3,-.02,.012,DARK,DARK,'u');
   const n=Math.max(1,Math.round(L/1.4));for(let k=0;k<=n;k++){const s=Math.min(L-.05,Math.max(.05,L*k/n));f.box(s-.03,s+.03,UT,UT+.85,-.42,-.36,DARK,DARK,'tu');}f.box(0,L,UT+.82,UT+.90,-.44,-.34,DARK,DARK,'');for(let s=.2;s<L;s+=.26)f.r(s,s+.035,UT,UT+.82,-.39,DARK);}}
 // stairs from the deck up to the terrace, along the left glass
 {const p=[-26.4,24.4],q=[-34.2,28.9],f=fw(p,q),L=f.L-.9,W=1.7,y0=DK,y1=UT-.9,n=14,G=M('white',{c:[.62,.58,.52],em:.2});
  for(let i=0;i<n;i++){const a=L*i/n,b=L*(i+1)/n,y=y0+(y1-y0)*(i+1)/n;f.box(a,b,y-(y1-y0)/n,y,-W,0,i%2?G:CAP,CAP,'ur');}
  quad(f.P(0,y0,.03),f.P(L,y0,.03),f.P(L,y1-.5,.03),f.P(.8,y0,.03),NAVY);quad(f.P(0,y0,.04),f.P(.8,y0,.04),f.P(L,y1-.5,.04),f.P(L,y1+.04,.04),M('white',{c:[.80,.62,.38],em:.55,emD:.1}));
  [.05,-W].forEach(d=>{const A=f.P(0,y0+1.0,d),B=f.P(L,y1+1.0,d);beam(A,B,.035,STEEL);for(let i=0;i<=5;i++){const a=f.P(L*i/5,y0+(y1-y0)*i/5,d),b=f.P(L*i/5,y0+(y1-y0)*i/5+1,d);beam(a,b,.025,STEEL);}});
  f.box(L,f.L+.6,y1-.5,y1,-W,0,CAP,CAP,'');}
 // ceiling of pale slats lit from the hall, set the way the slanting edge runs; dark glossy back behind them
 {const P=[TP,LE,[X0,18.75],[X0,18.9],GE,[-33.25,33.75],FO,[CA,26.35]],d=Math.hypot(LE[0]-TP[0],LE[1]-TP[1]),u=[(LE[0]-TP[0])/d,(LE[1]-TP[1])/d],v=[u[1],-u[0]],k0=TP[0]*v[0]+TP[1]*v[1];
  poly(P,CY+.30,M('white',{c:[.20,.155,.10],em:.55,emD:.04,max:5}),true);
  for(let t=.08;t<24;t+=.46){const c=cut(cut(P,v,k0+t),[-v[0],-v[1]],-(k0+t+.25));if(c.length<3)break;const g=Math.min(1,t/9);poly(c,CY,M('white',{c:[.98,.84-.02*g,.66-.20*g],em:.46+.40*g,emD:.10,max:4}),true);}
  const f=fw(TP,LE),L=f.L;f.box(0,L,CY-.02,CY+.82,-.5,0,NAVY,NAVY,'');f.r(0,L,CY-.02,CY+.08,.012,M('white',{c:[.55,.47,.48],max:9}));
  for(let s=3.0;s<8;s+=1.5)f.box(s-.05,s+.05,CY+.8,CY+2.2,-.35,-.28,DARK,DARK,'');
  word(f,'cocono',2.75,7.35,CY+1.30,CY+2.28,-.12,LET);word(f,'SUSUKINO',2.85,7.3,CY+.50,CY+1.04,.10,LET);
  f.box(2.7,7.4,CY+1.5,CY+1.58,-.28,-.20,NAVY,NAVY,'');}
 // pillars, and the glass fin with two lines of light beside the first
 [[-32.5,-33.8,DK],[-41.75,-43.0,UT-.9]].forEach(([a,b,y],i)=>{const f=new Fac(a,18.95,b,18.95);f.box(0,1.28,y,CY,-1.25,0,NAVY,NAVY,'tu'+'B');[9.2,12.4,15.5].forEach(h=>h>y&&f.box(-.01,1.29,h-.02,h+.02,-1.26,.01,BLK,BLK,''));});
 {const f=new Fac(-31.35,19.5,-32.5,19.5);f.box(.02,1.13,DK,CY,-.10,-.02,M('white',{c:[.30,.29,.27],g:.5,max:6}),null,'tuB');[.28,.90].forEach(s=>f.box(s-.05,s+.05,DK,CY,-.01,.06,LINE,LINE,'tu'));
  const h=fw([CA,26.35],FO);[1.9,2.75].forEach(s=>h.r(s-.03,s+.03,DK,CY,.10,M('white',{c:[1,.90,.66],em:.8,emD:.1,max:20})));}
 // ground floor under the ledge: entrance glass on the slant, pale wall and a round pillar further on
 {const f=fw(E0,E1),L=f.L;shop(f,.1,L-.1,0,3.85,3.0,'infood',{m:1.65,w:8.3,door:[2.9,5.0],transom:2.45,em:.95});f.box(.1,L-.1,2.55,3.7,-.05,.04,M('white',{c:[.30,.38,.56],em:.35,max:9}),null,'');word(f,'cocono',3.0,5.6,3.02,3.55,.07,LET);word(f,'SUSUKINO',3.1,5.5,2.70,2.92,.07,LET);
  const g=new Fac(E1[0],20.8,X0,20.8),PW=M('conc',{rep:[2,2],c:[.84,.76,.68]});g.r(0,3.2,0,3.85,0,PW);shop(g,3.2,g.L-2.2,0,3.85,3.0,'infood',{m:2.2,w:8.5,transom:2.7,door:[9],em:.62});g.r(g.L-2.2,g.L,0,3.85,0,PW);
  const c=[];for(let i=0;i<10;i++){const t=Math.PI*2*i/10;c.push([-35.6+1.15*Math.cos(t),19.0-1.15*Math.sin(t)]);}sides(c).forEach(s=>s.r(0,s.L,0,3.85,0,PW));
  const w=new Fac(X0,22.6,X0,18.9);w.r(0,w.L,0,CY,0,MU);const e=new Fac(X0,17.33,X0,18.9);e.r(.32,e.L,3.85,5.68,0,CAP);e.r(0,.32,3.85,5.28,0,CAP);e.r(.55,1.05,5.68,5.92,0,M('white',{c:[.90,.92,.95]}));const e2=new Fac(X0,18.35,X0,18.9);e2.r(0,e2.L,8.62,UT,0,CAP);}
 // hotel slab ---------------------------------------------------------------
 const HB=18.6,HW=-119.2,HD=43.2,HT=72.6,RW=[34.9,41.1,49.7,58.6,66.3],SB=18.8;
 const HN=new Fac(A1,HB,HW,HB),HWf=new Fac(HW,HB,HW,HD),HS=new Fac(HW,HD,A1,HD),HE=new Fac(A1,TB,A1,HB),a2=a=>A1-a;
 // one tier of the front: ribbed upright panels with tall windows between them
 function tier(f,s0,s1,y0,y1,fl,ph,o){o=o||{};const PW=1.66,PE=3.2,ym=y1-.30,tone=()=>.94+.10*rnd();f.r(s0,s1,y0,y1,-.22,NAVY);f.box(s0,s1,ym,y1,-.22,.16,NAVY,NAVY,'lr');
  for(let s=s0-PE+ph;s<s1;s+=PE){const a=Math.max(s0,s),b=Math.min(s1,s+PW),hid=(x,y)=>(o.hid||[]).some(h=>x>h[0]-.4&&y<h[1]+.4&&y0>h[2]-1.5&&ym<h[3]+1.5);
   if(b-a>.15&&!hid(a,b)){const t=tone();f.box(a,b,y0,ym,-.22,.10,M('bronze',{rep:[1.7,4.3],c:[.86*t,.88*t,.93*t]}),M('white',{c:[.40,.35,.32],max:5}),'tuB');}
   const c=Math.max(s0,s+PW),d=Math.min(s1,s+PE);if(d-c>.25&&!hid(c,d))for(let k=0;k<fl;k++){const h=(ym-y0)/fl,x=rnd(),l=x<.05?{n:'wl'+Math.floor(rnd()*4),em:.55}:x<.24?{n:'wm',em:.50}:{n:'wn',em:.42};f.r(c+.05,d-.05,y0+k*h+.55,y0+(k+1)*h-.06,-.17,M(glassDay(),Object.assign({g:.7,max:9,c:[.80,.88,.98],win:1},l)));
     if(x>.72&&x<.90)f.r(c+.3+rnd()*.5,c+.52+rnd()*.5,y0+(k+1)*h-.50,y0+(k+1)*h-.30,-.15,M('white',{c:[1,.80,.48],em:1.7,emD:.05,max:9}));}}}
 const boxes=[[0,a2(-58.6),27.7,33.8],[a2(-50.5),a2(-73.1),19.5,25.2],[a2(-95),a2(-112),28.6,34.9]];
 [0,.8,-.3,.5].forEach((ph,r)=>{tier(HN,0,HN.L,RW[r],RW[r+1],r?3:2,ph+3.2,{hid:boxes});tier(HE,0,HE.L,RW[r],RW[r+1],r?3:2,[2.5,1.2,2.9,1.9][r]);});
 tier(HN,a2(-58.6),HN.L,27.7,34.9,3,1.2,{hid:boxes});tier(HN,a2(-50),HN.L,SB,27.7,3,2.4,{hid:boxes});
 // dark corner wall under the lobby: slatted board with four names between bronze panels, its end wall towards the crossing
 {const ay=27.8,s=a=>a2(a),BZ=(a,b)=>HN.r(s(a),s(b),CY,ay,-.02,M('bronze',{rep:[1.7,4.3],c:[.62,.55,.53]}));HN.r(s(-30.8),s(X0),CY,ay,-.10,NAVY);BZ(-31.4,-33.2);BZ(-43.1,-43.5);BZ(-46.5,-47.5);BZ(-47.55,-49.2);HN.box(s(-30.8),s(-31.0),CY,ay,-.1,.02,RIB,NAVY,'tu');
  HN.sign(s(-33.3),s(-43.05),CY-.05,27.4,-.1,.14,'c_listn',1.25,{side:NAVY});HN.box(s(-30.8),s(X0),CY-.2,CY+.02,-.3,.16,NAVY,NAVY,'');
  const e=new Fac(-30.8,TB,-30.8,HB);e.r(0,e.L,CY,ay,0,NAVY);[[.1,1.5],[2.2,4.6],[5.35,7.5]].forEach(q=>e.r(q[0],q[1],CY,ay,.02,M('bronze',{rep:[1.7,4.3],c:[.98,.84,.84]})));const k=new Fac(A1,TB-.01,-30.8,TB-.01);k.r(0,k.L,CY,ay,0,NAVY);}
 // glass boxes standing out of the front: the lobby floor at the corner, with fins and a line of warm light along its foot
 const lob=(f,s0,s1,y0,y1,d,em)=>{const h=y1-y0,a=y0+h*.31,b=y1-h*.15;f.r(s0,s1,y0,a,d,M('white',{c:[.34,.36,.42],g:.55,max:6,em:.10}));f.r(s0,s1,a,b,d-.05,M('lobby',{rep:[9,h*.54],em,emD:.25,g:.35}));f.r(s0,s1,b,y1,d,M('white',{c:[.16,.20,.27],g:.6,max:6}));f.box(s0,s1,a-.05,a+.05,d-.02,d+.05,STEEL,STEEL,'lr');
  const n=Math.round((s1-s0)/1.37);for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n;f.box(s-.035,s+.035,y0,y1+.05,d,d+.24,M('white',{c:[.72,.76,.84],max:9,em:.06}),null,'');}f.r(s0,s1,y0+.02,y0+.11,d+.03,WARM);};
 {const L=boxes[0][1];lob(HN,0,L,27.75,33.8,1.0,.85);const e=new Fac(A1,TB,A1,17.6);lob(e,0,e.L,27.75,33.8,0,.85);poly([[A1,17.6],[-58.6,17.6],[-58.6,HB],[A1,HB]],33.8,ROOF);poly([[A1,17.6],[-58.6,17.6],[-58.6,HB+.02],[A1,HB+.02]],27.75,BLK,true);poly([[A1,HB],[-30.8,HB],[-30.8,TB],[A1,TB]],27.74,BLK,true);HE.r(0,HE.L,33.8,34.9,.0,NAVY);HN.r(0,L,33.8,34.9,0,NAVY);
  const w=new Fac(-58.6,17.6,-58.6,HB);w.r(0,1,27.75,33.8,0,M('white',{c:[.34,.36,.42],g:.5}));}
 boxes.slice(1).forEach(q=>{lob(HN,q[0],q[1],q[2],q[3],1.3,.6);[[q[0],'r'],[q[1],'l']].forEach(z=>HN.box(z[0]-.02,z[0]+.02,q[2],q[3],-.1,1.3,M('white',{c:[.34,.36,.42],g:.5}),null,'f'));HN.flat(q[0],q[1],q[3],-.1,1.3,ROOF);HN.flat(q[0],q[1],q[2],-.1,1.3,MU,true);});
 // sides and back of the slab
 const BK=M('bronze',{rep:[1.94,4.3],c:[.74,.73,.72]});
 [[HWf,0],[HS,1]].forEach(([f,k])=>{const y00=k?43:26.4;f.r(0,f.L,y00,HT-.4,0,BK);const n=Math.floor(f.L/3.88);for(let y=y00+1;y<HT-5;y+=3.1)for(let i=0;i<n;i++){const l=lit(.24);f.r(i*3.88+1.2+(k?0:.2),i*3.88+2.5,y,y+2.0,.03,M(glassDay(),Object.assign({g:.6,max:9,win:1},l)));}});
 // top floor: terrace glass, dark roof edge over the east end, hotel name
 {const y0=RW[4],n=40,GB=M('white',{c:[.56,.55,.53],max:9});HN.r(0,HN.L,y0,HT-.7,-1.4,NAVY);for(let i=0;i<n;i++)HN.r(HN.L*i/n+.06,HN.L*(i+1)/n-.06,y0+.1,HT-.8,-1.35,M('curt',{uv:[0,0,1,1],n:i<7||rnd()<.3?'curtn':'wn',em:i<7?.42:.25,g:.7,max:9}));
  for(let i=0;i<=n;i++)HN.box(HN.L*i/n-.05,HN.L*i/n+.05,y0,HT-.7,-1.4,-1.2,NAVY,NAVY,'tu');HN.flat(0,HN.L,y0,-1.4,0,ROOF);
  HN.box(0,HN.L,HT-.7,HT,-1.6,.25,GB,GB,'u');HN.flat(0,HN.L,HT-.7,-1.4,.25,M('white',{c:[.80,.66,.44],em:.45,emD:.05,max:4}),true);HN.box(0,.35,y0,HT-.7,-1.4,.25,GB,GB,'tu');
  HE.r(0,HE.L-1.4,y0,HT,0,GB);HE.r(0,HE.L-1.4,y0+.5,HT-.8,.02,M('white',{c:[.60,.52,.40],em:.14,max:4}));HE.r(HE.L-1.4,HE.L+.25,HT-.7,HT,0,GB);}
 word(HN,'STREAM HOTEL',1.6,16.2,64.15,65.6,.42,LET);
 lid([[A1,HB],[HW,HB],[HW,HD],[A1,HD]],HT-.2,ROOF);
 HS.r(0,46.2,26.4,43,0,BK); // the back above the low block was open
 const TEa=new Fac(A1,HD,A1,TM);TEa.r(0,TEa.L,42,HT,0,BK);
 [[-60,28,-84,40,3.4],[-92,29,-110,39,2.6],[-40,30,-52,39,2.4]].forEach(q=>{const p=[[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]];sides(p).forEach(f=>f.r(0,f.L,HT-.2,HT+q[4],0,M('louvre',{rep:[2.4,1.2],c:[1.2,1.2,1.2]})));lid(p,HT+q[4],GREY);});
 // lower front, west part: bands of glass, black louvre and a beige ledge ----
 const LB=18.9,X1=-119.4,LN=new Fac(X0,LB,X1,LB),LL=LN.L,b0=a2(-70)-a2(X0),b1=26,xs=a=>X0-a;
 const br0=xs(-70),br1=xs(-96); // black brick with the tenant tiles
 shop(LN,.4,br0,0.35,4.0,3.6,'infood',{m:2.3,door:[7,15],w:10,transom:2.7,post:[2,10.5],pw:1.5});
 shop(LN,br1+2.8,LL-.4,0.35,4.0,3.6,'inconv',{m:2.4,door:[br1+6],w:10,transom:2.7,post:[br1+12],pw:1.5});
 LN.r(0,LL,0,.35,.02,MU);LN.r(br0,br1+2.8,.35,4.0,0,BR);LN.box(br0+3,br0+5.2,.35,2.7,0,.05,DARK,DARK);LN.sign(br1+.1,br1+2.7,2.95,3.7,0,.25,'lawsonb',1.05);
 LN.box(0,LL,4.0,5.7,-.1,.12,M('louvre',{rep:[2.4,.8],c:[.72,.70,.70]}),MU,'');
 shop(LN,.4,br0,5.7,8.4,3.2,'indim',{m:1.9,w:7});LN.r(br0,br1,5.7,8.6,0,BR);shop(LN,br1,LL-9.6,5.7,8.4,3.2,'indaiso',{m:1.9,w:8});
 LN.sign(xs(-83.6),xs(-94.2),4.45,8.4,.05,.3,'c_tenE',1.1);
 LN.box(0,LL-9.6,8.62,10.35,-1,.62,M('beige',{rep:[8,1.73],c:[1.02,.90,.86],ov:.05}),CAP,'');
 {const GL3=(y0,y1,p)=>{const n=30,w=(LL-9.6)/n;for(let i=0;i<n;i++){const on=rnd()<p;LN.r(i*w,(i+1)*w,y0,y1,-.25,M('curt',{n:on?'curtn':'wn',em:on?.85:.15,g:.72,max:9}));}LN.box(0,LL-9.6,y1,y1+.2,-.3,.1,MU,MU,'');};
  GL3(10.35,12.7,.6);LN.r(0,LL-9.6,12.9,13.7,0,MU);GL3(13.7,17.2,.5);LN.r(0,LL-9.6,17.4,18.8,0,MU);}
 // dark north-west corner wall with the sign stack
 LN.box(LL-9.6,LL,4.0,27.7,-3.4,.16,BR,BR,'');LN.sign(LL-8.9,LL-1.0,11.9,23.1,.16,.42,'c_liste',1.15,{side:MU});
 // west side
 {const f=new Fac(HW-.1,LB,HW-.1,64.6);shop(f,.8,18,.35,4.6,3.2,'infood',{m:2.2,w:10});f.r(18,f.L,0,4.6,0,BR);f.r(0,.8,0,4.6,0,BR);f.r(0,f.L,4.6,26.4,0,BR);for(let y=8;y<24;y+=5)f.r(4,30,y,y+2.3,.04,M('curt',{rep:[3,2.3],n:'curtn',em:.6,g:.65}));}
 // beige box to the south-east ------------------------------------------------
 const BT=43.4,BA=A0-.35,BS=64.6,BWx=-73,LT=26.4;
 {const f=new Fac(BA,BS,BA,TS),L=f.L,LU=BS-TU,at=b=>BS-b;
  f.r(0,LU,10.9,BT,0,BE);
  shop(f,.6,20.9,.35,5.1,3.6,'indrug',{m:1.9,door:[7.5,15],w:9,transom:3.4,em:.72});f.r(0,L,0,.35,.02,MU);f.box(0,.6,.35,5.1,-.4,.02,BR,BR,'tu');
  {const CL=M('pan',{rep:[4,3.5],c:[.20,.21,.23]});f.r(20.9,23.6,.35,5.1,0,CL).r(23.6,L,2.75,5.1,0,CL).r(25.4,L,.35,2.75,0,CL);f.box(21.5,23.0,.35,2.6,0,.05,DARK,DARK);shop(f,23.6,25.4,.2,2.75,3.4,'stairs',{m:.9,em:1.15,bare:1});f.sign(23.5,25.5,2.85,3.5,.03,.17,'c_eki',1.35);}
  f.box(0,LU,5.1,7.0,-.1,.14,BR,BR,'');shop(f,.3,LU-.3,7.0,10.7,3.0,'in2f',{m:1.35,w:8.5,em:.8});f.box(0,LU,10.7,10.95,-.1,.12,MU,MU,'');f.box(0,.3,7,10.7,-.3,0,MU,MU,'tu');f.box(LU-.3,LU,7,10.7,-.3,0,MU,MU,'tu');
  f.sign(at(63.6),at(55.6),11.2,22.3,0,.34,'c_liste',1.2,{side:MU});f.sign(at(54.0),at(41.8),12.5,17.5,0,.3,'c_tenE',1.15,{side:MU});
  f.r(3.6,6.4,9.0,9.63,-.2,M('c_daiso',{em:1.4,emD:.2,max:4}));}
 {const f=new Fac(BWx,BS,BA,BS);f.r(0,f.L,5,BT,0,BE);f.r(0,f.L,0,5,0,BR);for(let i=0;i<4;i++)f.box(5+i*13,10.5+i*13,.1,3.6,0,.05,M('shutter',{max:9}),DARK);
  const w=new Fac(BWx,HD,BWx,BS);w.r(0,w.L,LT,BT,0,BE);const n=new Fac(A1,HD,BWx,HD);
  const q=[[BA,TS],[A1,TS],[A1,HD],[BWx,HD],[BWx,BS],[BA,BS]];
  quad([BA,BT,TU],[A1,BT,TU],[A1,BT,HD],[BA,BT,HD],ROOF);quad([BA,BT,HD],[BWx,BT,HD],[BWx,BT,BS],[BA,BT,BS],ROOF);
  [new Fac(BWx,BS,BA,BS),new Fac(BA,BS,BA,TU),w].forEach(f=>f.box(0,f.L,BT,BT+.8,-.3,.02,BL,BL,'uB'));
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
/* ===================== tram stop and station stairs round the crossing =====================
   Street View 2024-08 / 2025-08: the thin survey boxes on the island west of the crossing are the two
   shelters of the Susukino tram stop; the ones on the pavements are the stairs of Susukino Station. */
function street(){PART='st';
 const CR=M('white',{c:[.85,.84,.79]}),STO=M('conc',{rep:[3,3],c:[.60,.56,.52]}),FL=M('floor',{rep:[2,2],em:.30}),CEI=M('ceil',{rep:[4,2.2],em:.90,emD:.30}),YE=M('white',{c:[.85,.68,.20],em:.12});
 const back=(R,d)=>{const p=R.P(R.L,0,-d),q=R.P(0,0,-d);return new Fac(p[0],p[2],q[0],q[2]);};
 const pane=(f,s0,s1,y0,y1,d)=>{GLASS.push([f.P(s0,y0,d),f.P(s1,y0,d),f.P(s1,y1,d),f.P(s0,y1,d),f.n]);};
 // tram shelter: R = wall along the road, D deep, open to the track; win = glass bays of the wall
 function tram(R,D,win,tint,post){const L=R.L,T=back(R,D),I=back(R,.13),SI=.95,GT=3.1,H=3.7,PF=.26;
  R.box(0,L,0,SI,-.18,0,STO,STO,'uB');
  let s=0;win.concat([[L,L]]).forEach(w=>{if(w[0]-s>.05){R.box(s,w[0],SI,GT,-.12,0,CR,CR,'tuB');const map=post===0&&w[0]>=L,n=map?0:Math.floor((w[0]-s)/1.3);if(map){const u=s+.95;I.r(L-u-.42,L-u+.42,1.25,2.55,.02,M('white',{c:[.86,.86,.82],em:.25,max:9}));for(let k=0;k<9;k++)I.r(L-u-.30,L-u+.30,1.4+k*.115,1.43+k*.115,.03,M('white',{c:k===6?[.8,.2,.2]:[.35,.36,.38],max:9}));I.r(L-u-.03,L-u+.03,1.36,2.38,.035,M('white',{c:[.35,.36,.38],max:9}));}for(let i=0;i<n&&w[0]-s<4;i++){const c=(s+w[0])/2+(i-(n-1)/2)*1.25;I.r(L-c-.5,L-c+.5,1.05,2.6,.02,M('post'+((post+i)%3),{em:.8,emD:.1,max:9}));}}
   if(w[1]>w[0]){const n=Math.round((w[1]-w[0])/1.6);for(let i=1;i<n;i++){const x=w[0]+(w[1]-w[0])*i/n;R.box(x-.035,x+.035,SI,GT,-.09,-.02,STEEL,STEEL,'tuB');}R.box(w[0],w[1],SI,SI+.07,-.1,.02,CR,CR,'lruB');pane(R,w[0],w[1],SI,GT,-.03);pane(I,L-w[1],L-w[0],SI,GT,-.04);}s=w[1];});
  R.box(-.12,L+.12,GT,H,-D-.30,.06,CR,CR,'u');R.box(-.14,L+.14,H,H+.07,-D-.32,.08,M('white',{c:[.66,.66,.63]}),CR,'u');R.flat(-.12,L+.12,GT,-D-.30,.06,CEI,true);
  R.box(0,L,0,PF,-D,-.18,FL,STO,'fu'+'B');R.flat(0,L,PF+.012,-D+.25,-D+.55,YE);
  for(let i=0,n=Math.round(L/4.6);i<=n;i++){const x=Math.min(L-.07,Math.max(.07,L*i/n));T.box(x-.07,x+.07,PF,GT,-.18,-.04,CR,CR,'tuB');}
  win.forEach((w,k)=>{const x=(w[0]+w[1])/2;if(w[1]-w[0]<2.6)return;R.box(x-1.1,x+1.1,PF+.40,PF+.47,-.72,-.28,M('white',{c:[.52,.38,.26]}),DARK,'B');[-.9,.9].forEach(o=>R.box(x+o-.04,x+o+.04,PF,PF+.4,-.66,-.34,DARK,DARK,'tuB'));});
  T.sign(L/2-3.4,L/2+3.4,GT+.08,GT+.60,.30,.36,'st_tram',1.05,{m:{c:tint},side:CR});return{T,H,PF};}
 const A=new Fac(-64.55,-4.40,-31.25,-4.40),a=tram(A,2.0,[[1.4,10.4],[13.4,19.6],[21.2,27.0],[28.6,31.4]],[1,.80,.52],0);
 const B=new Fac(-41.70,-14.75,-64.50,-14.75),b=tram(B,2.1,[[1.3,4.0],[6.8,18.2],[19.6,21.7]],[.72,.90,1],1);
 // name over the end that faces the crossing, ramp down to the crossing with its rails
 [[A,-31.25,-4.34,-6.70,[1,.80,.52]],[B,-41.70,-12.35,-14.81,[.72,.90,1]]].forEach(q=>{const f=new Fac(q[1]+.12,q[2],q[1]+.12,q[3]);f.sign(.18,f.L-.18,3.2,3.58,.0,.06,'st_tram',1.05,{m:{c:q[4],uv:[.20,0,.58,1]},side:CR});});
 {const x0=-31.25,x1=-24.6,G=M('white',{c:[.36,.32,.30]});quad([x0,.26,-4.58],[x1,.03,-4.58],[x1,.03,-6.4],[x0,.26,-6.4],FL);quad([x0,0,-4.58],[x1,0,-4.58],[x1,.03,-4.58],[x0,.26,-4.58],STO);quad([x1,0,-6.4],[x0,0,-6.4],[x0,.26,-6.4],[x1,.03,-6.4],STO);
  [-4.64,-6.34].forEach(z=>{for(let i=0;i<=4;i++){const x=x0+(x1-x0)*i/4,y=.26-.23*i/4;beam([x,y,z],[x,y+.95,z],.03,G);}[.5,.95].forEach(h=>beam([x0,.26+h,z],[x1,.03+h,z],.028,G));});}
 {const x0=-41.70,x1=-36.0,G=M('white',{c:[.36,.32,.30]});quad([x0,.26,-12.7],[x1,.03,-12.7],[x1,.03,-14.5],[x0,.26,-14.5],FL);quad([x0,0,-12.7],[x1,0,-12.7],[x1,.03,-12.7],[x0,.26,-12.7],STO);quad([x1,0,-14.5],[x0,0,-14.5],[x0,.26,-14.5],[x1,.03,-14.5],STO);
  [-12.76,-14.44].forEach(z=>{for(let i=0;i<=3;i++){const x=x0+(x1-x0)*i/3,y=.26-.23*i/3;beam([x,y,z],[x,y+.95,z],.03,G);}[.5,.95].forEach(h=>beam([x0,.26+h,z],[x1,.03+h,z],.028,G));});}
 // stairs down to the station: R = wall along the road, D deep; body s0..s1 glazed on both long sides, open at the end 'open'
 function hut(R,D,s0,s1,o){const L=R.L,K=back(R,D),C=o.c,SI=o.sill,GT=o.gt,H=o.H,ov=o.ov||0,n=Math.max(2,Math.round((s1-s0)/(o.m||2.4)));
  [[R,s0,s1],[K,L-s1,L-s0]].forEach(q=>{const f=q[0],u=q[1],v=q[2];f.box(u,v,0,SI,-.16,0,C,C,'uB');for(let i=0;i<=n;i++){const x=Math.min(v-.06,Math.max(u+.06,u+(v-u)*i/n));f.box(x-.06,x+.06,SI,GT,-.14,-.01,o.fr||C,o.fr||C,'tuB');}pane(f,u,v,SI,GT,-.04);});
  if(o.gap){R.box(s0-ov,s1+ov,GT,GT+.52,-D-ov,ov,C,C,'u');R.box(s0-ov+.1,s1+ov-.1,GT+.52,GT+.62,-D-ov+.1,ov-.1,DARK,DARK,'tu');R.box(s0-ov,s1+ov,GT+.62,H,-D-ov+.05,ov-.05,C,C,'u');}else R.box(s0-ov,s1+ov,GT,H,-D-ov,ov,C,C,'u');
  R.flat(s0-ov,s1+ov,GT,-D-ov,ov,CEI,true);R.flat(s0,s1,.06,-D+.16,-.16,FL);
  // the stair well: low wall round a dark opening, lit picture at its end
  const w0=o.open==='l'?s0+2.0:s0+.1,w1=o.open==='l'?s1-.1:s1-2.0,W=M('brick',{rep:[3.2,3.2],em:.30,c:[.86,.84,.84]});
  R.box(w0,w1,.06,1.0,-.42,-.26,W,W,'uB');R.box(w0,w1,.06,1.0,-D+.26,-D+.42,W,W,'uB');R.flat(w0,w1,.09,-D+.42,-.42,M('white',{c:[.13,.12,.12],em:.15}));
  const e=o.open==='l'?s1-.05:s0+.05,E=o.open==='l'?new Fac(...[R.P(e,0,-D),R.P(e,0,0)].flatMap(p=>[p[0],p[2]])):new Fac(...[R.P(e,0,0),R.P(e,0,-D)].flatMap(p=>[p[0],p[2]]));
  E.r(.16,E.L-.16,.06,GT,0,M('stairs',{em:.85,emD:.30,max:9}));}
 // Exit 2 on the north-west corner: white panels and glass, dark tiled air shaft at the crossing end
 const WH=M('white',{c:[.88,.86,.85]}),GT=M('conc',{rep:[2,2],c:[.42,.43,.45]}),LV=M('shutter',{rep:[2.6,1.7],c:[.74,.74,.70]});
 {const R=new Fac(-37.70,-26.45,-23.70,-26.45),D=3.1;hut(R,D,0,11.2,{c:WH,sill:1.1,gt:3.3,H:4.45,gap:1,open:'l',m:2.8});
  R.box(11.2,14,0,5.9,-D,0,GT,GT,'uB');R.r(11.9,13.8,1.3,5.6,.03,LV);const e=new Fac(-23.70,-26.45,-23.70,-29.55);e.r(1.05,2.95,1.3,5.6,.03,LV);const k=back(R,D);k.r(.2,2.1,1.3,5.6,.03,LV);
  e.sign(.08,.98,3.3,3.75,.02,.12,'st_sta2',1.0,{side:DARK});R.sign(1.0,3.4,4.5,5.4,-.5,-.35,'st_sta2',1.0,{side:DARK,back:1});}
 // stairs in front of COCONO (photos 2026-12-31 and 2027-01-02): low white hut of glass, and at its crossing end the dark tiled
 // shaft with a sloping top, ladder and door, slats and the station sign on the side to the crossing
 {const R=new Fac(-25.30,5.80,-38.20,5.80),D=4.0,DT=M('conc',{rep:[1.3,1.3],c:[.27,.28,.31]}),H0=5.45,H1=4.95;hut(R,D,.25,12.9,{c:WH,sill:.75,gt:2.5,H:3.15,open:'r',m:3.1});
  for(let s=1.8;s<12.8;s+=1.58)R.box(s-.015,s+.015,2.52,3.15,-.02,.012,DARK,DARK,'u');
  const B0=-.32,B1=3.75,hy=s=>H0+(H1-H0)*(s-B0)/(B1-B0),q=(u,v,d)=>quad(R.P(u,d>-1?0:3.15,d),R.P(v,d>-1?0:3.15,d),R.P(v,hy(v),d),R.P(u,hy(u),d),DT);
  q(B0,.25,0);q(.25,B1,-1.35);quad(R.P(.25,3.15,0),R.P(.25,3.15,-1.35),R.P(.25,hy(.25),-1.35),R.P(.25,hy(.25),0),DT);quad(R.P(B1,0,-1.35),R.P(B1,0,-D-.05),R.P(B1,hy(B1),-D-.05),R.P(B1,hy(B1),-1.35),DT);
  quad(R.P(B1,0,-D-.05),R.P(B0,0,-D-.05),R.P(B0,H0,-D-.05),R.P(B1,H1,-D-.05),DT);quad(R.P(B0,H0,0),R.P(.25,hy(.25),0),R.P(.25,hy(.25),-D-.05),R.P(B0,H0,-D-.05),DT);quad(R.P(.25,hy(.25),-1.35),R.P(B1,H1,-1.35),R.P(B1,H1,-D-.05),R.P(.25,hy(.25),-D-.05),DT);
  R.r(1.15,1.62,3.2,4.28,-1.32,M('white',{c:[.22,.26,.31],g:.2}));R.box(1.52,1.56,3.68,3.74,-1.32,-1.27,STEEL,STEEL,'');[2.05,3.45].forEach(s=>R.box(s-.08,s+.08,3.55,3.72,-1.35,-1.24,M('white',{c:[.34,.35,.36]}),null,''));
  {const S='';[2.2,2.52].forEach(s=>{const y=hy(s);beam(R.P(s,y-.55,-1.25),R.P(s,y+.38,-1.25),.022,STEEL);beam(R.P(s,y+.38,-1.25),R.P(s,y+.50,-1.45),.022,STEEL);beam(R.P(s,y+.50,-1.45),R.P(s,y+.1,-1.62),.022,STEEL);});[.5,.25].forEach(k=>beam(R.P(2.2,hy(2.2)-k,-1.25),R.P(2.52,hy(2.52)-k,-1.25),.018,STEEL));}
  const e=new Fac(R.P(B0,0,0)[0],5.8+D+.05,R.P(B0,0,0)[0],5.8);e.r(0,e.L,0,H0,0,DT);e.box(.12,1.95,1.35,5.2,0,.05,M('louvre',{rep:[2.0,1.0],c:[2.3,2.2,2.0]}),DARK,'');e.sign(2.15,3.95,3.05,3.85,0,.14,'st_sta',1.05,{side:DARK});e.r(2.35,3.75,.55,2.45,.02,M('stairs',{em:.8,emD:.25,max:9}));e.box(2.3,3.8,.50,.55,0,.05,STEEL,STEEL,'');e.box(2.3,3.8,2.45,2.50,0,.05,STEEL,STEEL,'');
 }
 // the cream street lamp with two round globes on the north side of the track
 {const x=-26.9,z=-13.25,CRM=M('white',{c:[.74,.71,.58],max:9}),GRN=M('white',{c:[.10,.24,.20],max:9}),GL=M('white',{c:[1,.97,.86],em:1.15,emD:.55,max:9});const at=(r,i,y,X,Z)=>{const t=Math.PI*2*i/8;return[X+r*Math.cos(t),y,Z-r*Math.sin(t)];},pole=(y0,y1,r0,r1,m)=>{for(let i=0;i<8;i++)quad(at(r0,i,y0,x,z),at(r0,i+1,y0,x,z),at(r1,i+1,y1,x,z),at(r1,i,y1,x,z),m);};
  pole(0,1.9,.15,.14,GRN);pole(1.9,4.5,.115,.095,CRM);pole(4.5,7.1,.085,.02,CRM);
  [[.05,-.40,6.15],[-.07,.40,6.05]].forEach(([d,e,y])=>{beam([x,y-1.0,z],[x+d,y-.38,z+e],.035,CRM);const r=j=>.23*Math.cos(-Math.PI/2+Math.PI*j/6),h=j=>y+.23*Math.sin(-Math.PI/2+Math.PI*j/6);
   for(let i=0;i<8;i++)for(let j=0;j<6;j++)quad(at(r(j)+.001,i,h(j),x+d,z+e),at(r(j)+.001,i+1,h(j),x+d,z+e),at(r(j+1)+.001,i+1,h(j+1),x+d,z+e),at(r(j+1)+.001,i,h(j+1),x+d,z+e),GL);
   for(let i=0;i<8;i++)quad(at(.09,i,y-.42,x+d,z+e),at(.09,i+1,y-.42,x+d,z+e),at(.11,i+1,y-.2,x+d,z+e),at(.11,i,y-.2,x+d,z+e),GREY);});}
 // the pair on Ekimae-dori north of the crossing: low, pinkish eaves standing out, air box at the crossing end
 const PK=M('white',{c:[.80,.70,.68]}),GO=M('white',{c:[.62,.54,.36]});
 [[new Fac(-13.15,-35.25,-13.15,-49.55),2.1,2.9,'r'],[new Fac(11.20,-46.60,11.20,-35.20),2.2,2.5,'l']].forEach((q,i)=>{const R=q[0],D=q[1],L=R.L,t=q[2],r=q[3]==='r';
  hut(R,D,r?t:0,r?L:L-t,{c:PK,fr:i?GO:PK,sill:.6,gt:2.9,H:3.45,ov:.32,open:q[3],m:1.9});const u=r?0:L-t,v=r?t:L;R.box(u,v,0,3.45,-D,0,PK,PK,'uB');R.box(u-.0,v+.0,3.45,5.2,-D+.15,-.15,LV,LV,'uB');
  const g=r?[L-3.0,L-.3]:[.3,3.0];R.sign(g[0],g[1],3.5,4.35,-.35,-.2,'st_sta',1.0,{side:DARK,back:1});});}
/* ===================== Susukino police box (between Dai-2 and Dai-3) =====================
   sizes read off three Street View pictures of 2025-08 against the signs of Dai-2; lot from the survey */
function koban(){PART='kb';
 const K=[[57.3,17.6],[49.9,17.6],[49.9,25.9],[57.3,25.9]],[N,W,S,E]=sides(K),H=15.5,HR=14.0,RP=1.65,J0=3.85;
 const PA=M('kb_pan'),SI=M('kb_side'),FR=M('white',{c:[.60,.57,.50]}),MUL=M('white',{c:[.80,.80,.78]}),CAP=M('white',{c:[.74,.74,.74]}),RED=M('white',{c:[.95,.05,.13],em:1.1,emD:.22,glow:[.30,.02,.04]}),BRK=M('kb_brick',{rep:[1.2,.9],c:[.58,.34,.24]}),BRW=M('kb_brick',{rep:[1.2,.9],c:[.93,.93,.92]});
 const mod=(a,r)=>{const v=((a%r)+r)%r;return v<1e-6||r-v<1e-6?0:v;};
 // panel wall with holes; joints keep one grid over the whole wall
 function wall(f,s0,s1,y0,y1,d,m,rs,off,holes){holes=holes||[];const sc=[s0,s1],yc=[y0,y1];holes.forEach(h=>{[h[0],h[1]].forEach(v=>v>s0&&v<s1&&sc.push(v));});sc.sort((a,b)=>a-b);
  for(let i=0;i<sc.length-1;i++){const a=sc[i],b=sc[i+1];if(b-a<.01)continue;let y=y0;const hs=holes.filter(h=>h[0]<b-.005&&h[1]>a+.005).sort((p,q)=>p[2]-q[2]);
   hs.concat([[0,0,y1,y1]]).forEach(h=>{if(h[2]-y>.01)f.r(a,b,y,h[2],d,Object.assign({},m,{rep:[rs,RP],ou:mod(a-off,rs),ov:mod(y-J0,RP)}));y=h[3];});}}
 function win(f,h,mid,on,mark){const q=-.17,[a,b,y0,y1]=h;f.box(a,b,y0,y0+.06,q,.05,CAP,CAP,'');quad(f.P(a,y0,0),f.P(a,y0,q),f.P(a,y1,q),f.P(a,y1,0),FR);quad(f.P(b,y0,q),f.P(b,y0,0),f.P(b,y1,0),f.P(b,y1,q),FR);f.flat(a,b,y1,q,0,FR,true);
  const L=on?{n:'wl1',em:.85}:{n:'wn',em:.10};[[y0+.06,mid-.05],[mid+.05,y1]].forEach(v=>f.r(a,b,v[0],v[1],q,M(glassDay(),Object.assign({g:.5,max:9,win:1},L))));f.box(a,b,mid-.05,mid+.05,q,q+.07,FR,FR,'lr');[a,b-.07].forEach(x=>f.box(x,x+.07,y0+.06,y1,q,q+.07,FR,FR,'tu'));f.box(a,b,y1-.07,y1,q,q+.07,FR,FR,'lrt');
  if(mark){const c=(a+b)/2,y=mid+(y1-mid)*.5;quad(f.P(c,y-.09,q+.02),f.P(c,y-.09,q+.02),f.P(c+.10,y+.08,q+.02),f.P(c-.10,y+.08,q+.02),M('white',{c:[.85,.12,.12]}));}}
 // ---- front: end wall, glass wall with the running letters, tower ----
 const g0=.75,g1=3.88,L=N.L,G=-.14;
 wall(N,0,g0,.0,H,0,PA,g0,0);
 const w1=[5.72,6.60,10.50,12.85],w2=[4.80,5.68,7.25,9.60];
 N.r(g1,L,J0,J0+RP,0,M('kb_name',{n:'kb_namen',max:9,em:1.15}));wall(N,g1,L,J0+RP,H,0,PA,(L-g1)/4,g1,[w1,w2]);win(N,w1,11.42,false,1);win(N,w2,8.22,false,1);
 const rows=[.96,2.89,3.95,6.35,7.40,9.65,10.70,12.90,13.95],cols=[g0,1.45,2.24,3.03,g1],on=[1,0,1,0,1,0,0,0]; // three rows of frosted panes are lit, the top is dark (photo 2026-12-31, 22:20)
 N.box(g0,g1,0,.96,-.3,-.04,BRW,BRW,'lru');
 for(let j=0;j<rows.length-1;j++){const y0=rows[j],y1=rows[j+1],l=on[j];
  N.r(cols[0],cols[1],y0,y1,G,M('kb_led',{em:1.7,emD:.24,g:.10,max:9,uv:[0,(y0-.96)/12.99,1,(y1-.96)/12.99]}));
  for(let i=1;i<4;i++)N.r(cols[i],cols[i+1],y0,y1,G,M(glassDay(),{n:l?'kb_fr':'wn',em:l?.80:.30,g:l?.35:.62,max:9,c:[.80,.86,.92],win:1}));
  N.box(g0,g1,y0-.035,y0+.035,G,G+.09,MUL,MUL,'lr');}
 cols.forEach(x=>N.box(Math.max(g0,x-.035),Math.min(g1,x+.035),.96,13.95,G,G+.10,MUL,MUL,'tu'));
 [[g0,1],[g1,0]].forEach(([x,l])=>{const a=l?-.5:0,b=l?0:-.5;quad(N.P(x,.0,b),N.P(x,.0,a),N.P(x,H,a),N.P(x,H,b),CAP);if(!l)quad(N.P(x-.004,.96,G),N.P(x-.004,.96,.01),N.P(x-.004,13.95,.01),N.P(x-.004,13.95,G),M('white',{c:[.90,.95,1],em:1.15}));}); // the edge of the pillar glows with the letters
 // slats over the glass
 N.box(g0,g1,13.95,14.10,-.5,-.02,MUL,MUL,'lr');N.r(g0,g1,14.10,H-.05,-.5,M('white',{c:[.30,.29,.28]}));
 for(let k=0;k<8;k++){const y=14.17+k*.162;N.box(g0,g1,y,y+.095,-.40,-.10,M('white',{c:[.70,.67,.63]}),M('white',{c:[.60,.57,.54]}),'lr');}
 N.box(g0,g1,H-.08,H,-.5,-.04,CAP,CAP,'lr');quad(N.P(g1,13.95,-.5),N.P(g0,13.95,-.5),N.P(g0,H,-.5),N.P(g1,H,-.5),CAP);
 // red letters, each one a solid stroke
 {const Y0=14.40,h=.56,w=.125,d0=.05,d1=.17,RL=M('white',{c:[.88,.09,.10],em:1.7,emD:.08,max:9});
  const stroke=(pts,closed)=>{const n=pts.length,q=w/2,V=pts.map((p,i)=>{const a=pts[closed?(i+n-1)%n:Math.max(0,i-1)],b=pts[closed?(i+1)%n:Math.min(n-1,i+1)],u=(x,y)=>{const l=Math.hypot(y[0]-x[0],y[1]-x[1])||1;return[(y[0]-x[0])/l,(y[1]-x[1])/l];};let t0=u(a,p),t1=u(p,b);if(!closed&&i===0)t0=t1;if(!closed&&i===n-1)t1=t0;const n0=[-t0[1],t0[0]],n1=[-t1[1],t1[0]],k=1+n0[0]*n1[0]+n0[1]*n1[1],o=[(n0[0]+n1[0])/k*q,(n0[1]+n1[1])/k*q];return{l:[p[0]+o[0],p[1]+o[1]],r:[p[0]-o[0],p[1]-o[1]]};});
   const at=(v,d)=>N.P(v[0],v[1],d),m=closed?n:n-1;for(let i=0;i<m;i++){const a=V[i],b=V[(i+1)%n];quad(at(a.r,d1),at(b.r,d1),at(b.l,d1),at(a.l,d1),RL);quad(at(a.r,d0),at(b.r,d0),at(b.r,d1),at(a.r,d1),RL);quad(at(a.l,d1),at(b.l,d1),at(b.l,d0),at(a.l,d0),RL);}
   if(!closed){const a=V[0],b=V[n-1];quad(at(a.r,d0),at(a.r,d1),at(a.l,d1),at(a.l,d0),RL);quad(at(b.r,d1),at(b.r,d0),at(b.l,d0),at(b.l,d1),RL);}};
  const q=w/2,B=Y0+q,T=Y0+h-q,mY=(B+T)/2;let x=4.26;const X=W=>{const a=x+q,b=x+W-q;x+=W+.115;return[a,b];};
  let[a,b]=X(.42);stroke([[a,Y0],[a,T],[b-.10,T],[b,T-.09],[b,mY+.03],[b-.10,mY-.06],[a+q,mY-.06]]);
  [a,b]=X(.50);const c=.11;stroke([[a+c,B],[b-c,B],[b,B+c],[b,T-c],[b-c,T],[a+c,T],[a,T-c],[a,B+c]],1);
  [a,b]=X(.38);stroke([[a,Y0+h],[a,B],[b+q,B]]);[a]=X(.125);stroke([[a,Y0],[a,Y0+h]]);
  [a,b]=X(.46);stroke([[b,B+c+.02],[b,B+.08],[b-c,B],[a+c,B],[a,B+c],[a,T-c],[a+c,T],[b-c,T],[b,T-.08],[b,T-c-.02]]);
  [a,b]=X(.38);stroke([[b+q,B],[a,B],[a,T],[b+q,T]]);stroke([[a+q,mY],[b+q*.6,mY]]);}
 // brick foot of the tower: way in, red boxes on both corners, plate with a plain gold disc
 {const a=4.95,b=6.55,D=-.70,F=.06;N.box(g1,L,3.78,J0,-.1,.10,CAP,CAP,'');N.box(g1,a,0,3.78,-.3,F,BRK,BRK,'tu');N.box(b,L,0,3.78,-.3,F,BRK,BRK,'tu');N.r(a,b,3.12,3.78,F,BRK);
  quad(N.P(a,0,F),N.P(a,0,D),N.P(a,3.12,D),N.P(a,3.12,F),BRK);quad(N.P(b,0,D),N.P(b,0,F),N.P(b,3.12,F),N.P(b,3.12,D),BRK);
  N.box(a-.10,b+.05,2.62,3.12,D,F+.05,CAP,CAP,'');N.flat(a,b,2.615,D,F,M('ceil',{rep:[1.6,1.6],em:1.0,emD:.35}),true);N.flat(a,b,.05,D,F+.2,M('floor',{rep:[1.5,1.5],em:.35}));
  shop(N,a,b,.05,2.60,1.9,'kb_in',{d:D,m:.8,w:1.7,frame:FR,em:1.25});N.sign(a+.02,b-.02,2.36,2.60,D+.02,D+.06,'kb_lint',.75,{side:CAP});N.box(a+.10,a+.17,.3,2.2,D+.03,D+.09,M('white',{c:[1,.98,.92],em:1.4,emD:.6}),FR,'');
  N.box(g1+.08,a-.10,2.64,3.10,F,F+.13,RED,RED,'');N.box(b+.05,L+.02,2.64,3.10,F,F+.13,RED,RED,'');
  const c=[(a+b)/2,2.88],r=.13,GO=M('white',{c:[.80,.60,.20],em:.4});for(let i=0;i<8;i++){const u=t=>N.P(c[0]+r*Math.cos(t*Math.PI/4),c[1]+r*Math.sin(t*Math.PI/4),F+.075),o=N.P(c[0],c[1],F+.085);quad(o,u(i),u(i+1),o,GO);}
  }
 // ---- east side: dark panels, windows, hoods; it steps down behind the front ----
 const Z=E.L,dp=(d0,d1,y0,y1)=>[Z-d1,Z-d0,y0,y1],wn=[dp(2.75,3.85,11.15,12.7),dp(2.75,3.85,7.9,9.45),dp(.97,2.10,4.55,6.1),dp(6.4,7.0,11.3,12.6),dp(6.4,7.0,7.9,9.2)];
 wall(E,Z-2.6,Z,0,H,0,SI,.867,Z,wn);wall(E,0,Z-2.6,0,HR,0,SI,.95,0,wn);wn.forEach((h,i)=>win(E,h,h[2]+(h[3]-h[2])*.36,i===2||i===3));wall(E,0,2.9,HR,17,0,SI,.95,0);
 [13.05,9.85,6.6].forEach(y=>[2.1,3.75].forEach(d=>E.box(Z-d-.11,Z-d+.11,y-.13,y+.13,0,.20,CAP,CAP,'')));
 wall(W,0,2.6,0,H,0,SI,.867,0);wall(W,2.6,W.L,0,HR,0,SI,.95,0);S.r(0,S.L,0,HR,0,CONC);
 // ---- roof ----
 N.box(0,g0,HR-.1,H,-2.6,0,CAP,PA,'flu'+'B');N.box(g1,L,HR-.1,H,-2.6,0,CAP,PA,'fru'+'B');
 lid(K,HR-.02,ROOF);{const f=new Fac(57.3,23.0,54.9,23.0),k=new Fac(54.9,25.9,57.3,25.9),q=new Fac(54.9,23.0,54.9,25.9);f.r(0,2.4,HR,17,0,CONC);k.r(0,2.4,HR,17,0,CONC);q.r(0,2.9,HR,17,0,CONC);lid([[57.3,23.0],[54.9,23.0],[54.9,25.9],[57.3,25.9]],17,ROOF);}
 E.box(2.9,Z-2.6,HR,HR+.35,-.2,.03,CAP,SI,'u'+'B');beam([53.2,HR,20.6],[53.2,17.4,20.6],.03,STEEL);[56.2,56.7].forEach(a=>beam([a,HR,22.9],[a,18,22.9],.03,STEEL));for(let y=14.4;y<18;y+=.45)beam([56.2,y,22.9],[56.7,y,22.9],.02,STEEL);}
const info=susukino();green();cocono();lamps();green3();green1();street();koban();
const LOTS=require('./build2.js')({part:p=>{PART=p;},M,Fac,quad,sides,off,lid,ring,beam,shop,lit,glassDay,rnd,GLASS,WHITE,RIM,DARK,BLK,GREY,STEEL,ROOF,CONC});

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
{const no=new Set();Q.forEach(q=>[q.m.t,q.m.n].forEach(t=>t&&!TI(q.part,t)&&no.add(q.part+':'+t)));if(no.size){console.log('no such picture:',[...no].join(' '));process.exit(1);}}
Q.forEach(q=>{const m=q.m,a=TI(q.part,m.t).m,b=TI(q.part,m.n||m.t).m;q.alb=a.map((v,i)=>Math.min(.85,v*lin(m.c[i])));q.albN=b.map((v,i)=>Math.min(.85,v*lin(m.c[i])));q.emN=b.map((v,i)=>v*lin(m.c[i])*lin(m.em)*(m.win?.8:1.35));if(m.glow)q.emN=m.glow;q.emDy=a.map((v,i)=>v*lin(m.c[i])*lin(m.emD));q.rD=[0,0,0];q.rN=[0,0,0];});
const SUN=(()=>{const v=[-.42,.62,.66],l=len(v);return v.map(x=>x/l);})(); // early afternoon, from the south-south-west
const DIR=[];for(let i=0;i<RAYS;i++){const u=(i+.5)/RAYS,v=(i*.6180339887)%1,r=Math.sqrt(u),p=2*Math.PI*v;DIR.push([r*Math.cos(p),r*Math.sin(p),Math.sqrt(1-u)]);}
// the open ground and the town across the street, for rays that leave the three buildings
function envDay(dx,dy,dz,o){if(dy<0)return o[1]<.02?[0,0,0]:[.40,.41,.43];const k=Math.min(1,dy*3.2);return[.42+.50*k,.45+.55*k,.50+.66*k];}
function envNight(dx,dy,dz,o){if(dy<0)return[.050,.044,.038];const h=Math.max(0,1-dy*2.4);const pink=.5+.5*Math.sin(Math.atan2(dz,dx)*7);return[.014+.058*h*(.87+.26*pink),.016+.056*h,.024+.054*h*(1.13-.26*pink)];}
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
const cache=new Map();
const EXD=1.62,EXN=2.6,enc=v=>Math.max(0,Math.min(255,Math.round(Math.pow(Math.max(0,v),1/2.2)*127.5)));
fs.mkdirSync(OUT,{recursive:true});
['face','face2'].forEach((NAME,SI)=>{const AT=SHEET[SI],S=AT.size,vm=new Map(),VP=[],VU=[],CD=[],CN=[],IDX=[],PARTS={};let lastPart=null;
Q.forEach((q,qi)=>{if(setOf(q.part)!==SI)return;const m=q.m,T=AT.t[m.t],T2=AT.t[m.n||m.t],cc=[0,1,2].map(k=>(q.p[0][k]+q.p[1][k]+q.p[2][k]+q.p[3][k])/4),[u0,v0,u1,v1]=q.uv;
 if(q.part!==lastPart){lastPart=q.part;if(PARTS[q.part])throw new Error('part '+q.part+' is built in two places');PARTS[q.part]=[IDX.length,0];}
 const uvs=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],id=[];
 const cr=m.n&&m.uv&&T2!==T?null:0; // cropped picture whose night twin is whole
 q.p.forEach((p,k)=>{let g;
  for(const pull of [.06,.22,.45,.8]){const s=p.map((v,c)=>v+(cc[c]-v)*pull),lk=[s.map(v=>Math.round(v*20)),q.n.map(v=>Math.round(v*50))].join();
   g=cache.get(lk);if(!g){g=gather(s,q.n);cache.set(lk,g);}if(g[2]<.45)break;}
  const w=uvs[k];let w2=w;if(m.uv&&m.n&&T2.w!==T.w)w2=[k==1||k==2?1:0,k>1?1:0];
  const u=[(T.x+.5+w[0]*(T.w-1))/S,1-(T.y+T.h-.5-w[1]*(T.h-1))/S,(T2.x+.5+w2[0]*(T2.w-1))/S,1-(T2.y+T2.h-.5-w2[1]*(T2.h-1))/S];
  const day=[0,1,2].map(c=>{const L=g[0][c]*EXD;return Math.pow(L+lin(m.emD),1/2.2)*m.c[c];}),ef=m.lamp?m.em*(1.10-.34*Math.min(1,Math.max(0,(p[1]-m.lamp)/12.5))):m.em,ngt=[0,1,2].map(c=>Math.pow(g[1][c]*EXN+lin(ef),1/2.2)*m.c[c]);
  const e=v=>Math.max(0,Math.min(255,Math.round(v*127.5)));const az=Math.round((Math.atan2(q.n[0],q.n[2])/(2*Math.PI)+1)%1*256)&255;
  const rec=[Math.round(p[0]*200),Math.round(p[1]*200),Math.round(p[2]*200),...u.map(v=>Math.round(v*65535)),...day.map(v=>e(v)&254),Math.round(m.g*255),...ngt.map(v=>e(v)&254),az];
  const key=rec.join();let i=vm.get(key);if(i===undefined){i=VP.length/3;vm.set(key,i);VP.push(rec[0],rec[1],rec[2]);VU.push(rec[3],rec[4],rec[5],rec[6]);CD.push(rec[7]&254,rec[8]&254,rec[9]&254,rec[10]);CN.push(rec[11]&254,rec[12]&254,rec[13]&254,rec[14]);}
  id.push(i);});
 const L=c=>CD[id[c]*4]+CD[id[c]*4+1]+CN[id[c]*4]+CN[id[c]*4+1];
 const same=(a,b)=>id[a]===id[b]||len(sub(q.p[a],q.p[b]))<1e-6;
 if(same(2,3))IDX.push(id[0],id[1],id[2]);else if(Math.abs(L(0)-L(2))<=Math.abs(L(1)-L(3)))IDX.push(id[0],id[1],id[2],id[0],id[2],id[3]);else IDX.push(id[0],id[1],id[3],id[1],id[2],id[3]);
 PARTS[q.part][1]=IDX.length-PARTS[q.part][0];});
const nv=VP.length/3;
const gl=[];GLASS.forEach(g=>{if(setOf(g.part)!==SI)return;for(let k=0;k<4;k++)gl.push(...g[k]);const az=Math.atan2(g[4][0],g[4][1]);gl.push(az);});
const head=Buffer.from(JSON.stringify({v:1,nv,ni:IDX.length,parts:PARTS,glass:gl.map(v=>+v.toFixed(3)),board:SI?undefined:{p:info.board.P(4.31,0,.60).map(v=>+v.toFixed(3)),ry:+(Math.atan2(info.board.n[0],info.board.n[1])).toFixed(4),w:8.0}}));
const pad=Buffer.alloc((4-(head.length+4)%4)%4,32),hl=Buffer.alloc(4);hl.writeUInt32LE(head.length+pad.length);
// planes of bytes pack far better than mixed records
const i16=new Int16Array(nv*3);for(let c=0;c<3;c++){let pr=0;for(let i=0;i<nv;i++){const v=VP[i*3+c];i16[c*nv+i]=v-pr;pr=v;}}
const u16=new Uint16Array(nv*4);for(let c=0;c<4;c++)for(let i=0;i<nv;i++)u16[c*nv+i]=VU[i*4+c];
const c8=new Uint8Array(nv*8);for(let c=0;c<4;c++)for(let i=0;i<nv;i++){c8[c*nv+i]=CD[i*4+c];c8[(4+c)*nv+i]=CN[i*4+c];}
const di=new Int32Array(IDX.length);let pr=0;IDX.forEach((v,i)=>{di[i]=v-pr;pr=v;});
const bv=[];di.forEach(v=>{let z=v>=0?v*2:-v*2-1;while(z>127){bv.push(z&127|128);z=Math.floor(z/128);}bv.push(z);});
const split=(b,w)=>{const o=Buffer.alloc(b.length),n=b.length/w;for(let i=0;i<n;i++)for(let k=0;k<w;k++)o[k*n+i]=b[i*w+k];return o;};
const raw=Buffer.concat([hl,head,pad,split(Buffer.from(i16.buffer),2),split(Buffer.from(u16.buffer),2),Buffer.from(c8.buffer),Buffer.from(bv)]);
const gz=zlib.gzipSync(raw,{level:9});fs.writeFileSync(path.join(OUT,NAME+'.bin.gz'),gz);
console.log(NAME,'vertices',nv,'triangles',IDX.length/3,'raw',raw.length,'gz',gz.length,JSON.stringify(Object.fromEntries(Object.entries(PARTS).map(([k,v])=>[k,v[1]/3]))),((Date.now()-t0)/1000).toFixed(1)+'s');});

/* ---------- light and shade on the pavement round them ---------- */
const D2=DIR.filter((_,i)=>i%2==0);
const OUTL=[[[28.6,18],[17.6,18],[12.64,24.28],[12.8,47.6],[28.6,47.6]],[[48.9,17.75],[28.6,17.75],[28.6,44.2],[48.9,44.2]],[[-14.6,27.6],[-14.95,64.6],[-119.3,64.6],[-119.4,18.9],[-50,18.9],[-50,20.8],[-26.6,20.8],[-20.4,26.4],[-20.4,27.6]],
 [[107.5,17.5],[61,17.5],[61,52.6],[114.4,52.6],[114.4,25.4]],[[40.3,44.2],[28.7,44.2],[28.7,47.7],[13.3,47.7],[13.3,67.4],[40.3,67.1]],[[57.3,17.6],[49.9,17.6],[49.9,25.9],[57.3,25.9]]].concat(LOTS);
const inside=(a,b)=>OUTL.some(P=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[i],q=P[j];if((p[1]>b)!==(q[1]>b)&&a<(q[0]-p[0])*(b-p[1])/(q[1]-p[1])+p[0])c=!c;}return c;});
[['face',4,78],['face2',-92,-18]].forEach(([NAME,b0,b1])=>{const G={a0:-126,a1:130,b0,b1,step:.5},gw=(G.a1-G.a0)/G.step,gh=(G.b1-G.b0)/G.step,gb=Buffer.alloc(gw*gh*4);
for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const a=G.a0+(i+.5)*G.step,b=G.b0+(j+.5)*G.step;let sky=0;const n=[0,0,0];
 for(const d of D2){const h=cast(a,.05,b,d[0],d[2],d[1],300);if(h<0){sky++;continue;}const q=Q[h>>1];if(q.n[0]*d[0]+q.n[1]*d[2]+q.n[2]*d[1]>0)continue;for(let c=0;c<3;c++)n[c]+=q.rN[c];}
 const o=(j*gw+i)*4;if(inside(a,b)){gb[o]=gb[o+1]=gb[o+2]=0;gb[o+3]=255;continue;}for(let c=0;c<3;c++)gb[o+c]=Math.min(255,Math.round(Math.pow(n[c]/D2.length*.45*EXN,1/2.2)*255));gb[o+3]=Math.round(255*sky/D2.length);}
fs.writeFileSync(path.join(__dirname,NAME+'_ground.raw'),gb);fs.writeFileSync(path.join(__dirname,NAME+'_ground.json'),JSON.stringify(Object.assign(G,{w:gw,h:gh})));});
console.log('done',((Date.now()-t0)/1000).toFixed(1)+'s');

/* ---------- the north fronts at night, small, for the wet street to mirror ---------- */
[['face',10,1],['face2',-20,-1]].forEach(([NAME,from,dir])=>{const EL={a0:-126,a1:130,y1:64,step:.5},ew=(EL.a1-EL.a0)/EL.step,eh=EL.y1/EL.step,eb=Buffer.alloc(ew*eh*3);
for(let j=0;j<eh;j++)for(let i=0;i<ew;i++){const a=EL.a0+(i+.5)*EL.step,y=EL.y1-(j+.5)*EL.step,h=cast(a,y,from,1e-7,1e-7,dir,60);if(h<0)continue;const q=Q[h>>1];
 for(let c=0;c<3;c++)eb[(j*ew+i)*3+c]=Math.min(255,Math.round(Math.pow(q.rN[c]*(q.m.glow?1:.85),1/2.2)*255));}
fs.writeFileSync(path.join(__dirname,NAME+'_mirror.raw'),eb);fs.writeFileSync(path.join(__dirname,NAME+'_mirror.json'),JSON.stringify({w:ew,h:eh}));});
