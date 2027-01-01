'use strict';
/* Ekimae-dori at Minami-6, both sides, and the N Star Building on the corner of Minami-5: measured from アニキ's night
   photos of 2027-01-01, the PLATEAU outlines and dated Street View (README.md). a = metres east, b = metres south of the
   Susukino crossing, y up.
     python3 tools/minami6/atlas.py ; node tools/minami6/build.js
   writes dist/underground/minami6/face.bin.gz. RAYS=32 for a quick look, 160 for the final one. */
const path=require('path');
const E=require('../minami5/engine.js');E.useAtlas(path.join(__dirname,'atlas.json'));
const {setPart,M,quad,quadUV,Fac,beam,sides,off,lid,ring,shop,live,rnd,pick,WHITE,RIM,DARK,BLK,GREY,STEEL,ROOF,CONC,glassDay}=E;
const OUTDIR=path.join(__dirname,'../../dist/underground/minami6');
const lamp=(c,em,emD)=>M('white',{c,em,emD:emD===undefined?em*.35:emD,max:9});
const OUT={
 nstar:[[-12.8,173.8],[-24.2,173.8],[-24.2,165.6],[-31.2,165.6],[-31.2,173.8],[-33.9,173.8],[-33.9,183.7],[-13.5,183.7],[-12.8,183]],
 sank:[[27,196.2],[14.9,196.2],[14.9,207.5],[27,207.5]],low:[[14.9,195.6],[12.9,195.6],[12.9,207.5],[14.9,207.5]],
 chuo:[[27,207.5],[12.9,207.5],[12.9,216.8],[27,216.8]],
 central:[[34.6,216.8],[12.9,216.8],[12.9,244.9],[17,250],[34.6,249.8]],
 hitsuji:[[-13.3,196.1],[-19.4,196.1],[-19.4,206.6],[-13.3,206.6]],
 g4:[[-13.3,206.6],[-29.5,206.6],[-29.5,233.8],[-13.3,233.8]]};
function holes(f,s0,s1,y0,y1,d,m,H){const ys=[...new Set([y0,y1,...H.flatMap(h=>[h[2],h[3]])])].filter(y=>y>=y0&&y<=y1).sort((a,b)=>a-b);
 for(let i=0;i<ys.length-1;i++){const lo=ys[i],hi=ys[i+1];if(hi-lo<.01)continue;const row=H.filter(h=>h[2]<=lo+.001&&h[3]>=hi-.001).sort((a,b)=>a[0]-b[0]);let s=s0;
  row.concat([[s1,s1]]).forEach(h=>{if(h[0]-s>.01)f.r(s,h[0],lo,hi,d,m.rep?Object.assign({},m,{ou:s,ov:lo}):m);s=h[1];});}}
function reveal(f,h,d0,d1,m,no){no=no||'';const[a,b,y,Y]=h,P=(s,q,d)=>f.P(s,q,d);
 if(!no.includes('l'))quad(P(a,y,d1),P(a,y,d0),P(a,Y,d0),P(a,Y,d1),m);if(!no.includes('r'))quad(P(b,y,d0),P(b,y,d1),P(b,Y,d1),P(b,Y,d0),m);
 if(!no.includes('u'))quad(P(a,y,d1),P(b,y,d1),P(b,y,d0),P(a,y,d0),m);if(!no.includes('t'))quad(P(a,Y,d0),P(b,Y,d0),P(b,Y,d1),P(a,Y,d1),m);}
const roof=(P,H,m)=>{lid(P,H-.4,ROOF);ring(P,H,-.25,0,m||GREY);sides(off(P,-.25)).forEach(f=>quad(f.P(f.L,H-.4,0),f.P(0,H-.4,0),f.P(0,H,0),f.P(f.L,H,0),CONC));};
// a black iron arm with a small flood lamp, over (up) or under a board
const arm=(f,s,y,up,d)=>{d=d||1.3;beam(f.P(s,y,0),f.P(s,y+(up?.45:-.35),d),.03,DARK);f.box(s-.2,s+.2,y+(up?.42:-.58),y+(up?.62:-.36),d-.14,d+.2,lamp([1,1,.97],1.7,.3),DARK,'');};
const post=(f,s0,s1,y0,y1,d,t,em)=>f.box(s0,s1,y0,y1,0,d,M(t,{em,emD:.25,max:4}),RIM,'');

function nstar(){setPart('nstar');
 const F=sides(OUT.nstar),S=F[6],C=F[7],W=F[5],AV=F[8],H=32.2,Y0=5.95,FL=3.2,n=8,TOP=Y0+FL*n,WH=M('ns_wh',{rep:[1.6,3.2]}),PU=M('ns_pur',{em:1.0,emD:.55,max:9}),FR=M('white',{c:[.24,.22,.21]}),SL=M('white',{c:[.62,.62,.64],max:9});
 const glass=(f,s0,bays,w,hot)=>{for(let k=0;k<n;k++)for(let i=0;i<bays;i++){const r=rnd(),y=Y0+FL*k,q=hot?hot(k,i):0;const t=q?q:r<.60?0:r<.90?1:2;f.r(s0+i*w,s0+(i+1)*w,y,y+FL,-.02,M('nsd'+Math.floor(rnd()*3),{n:'nsn'+t,em:[.16,.30,.50,.95][t],g:.62,max:9}));}
  for(let i=0;i<=bays;i++)f.box(s0+i*w-.035,s0+i*w+.035,Y0,TOP,-.02,.07,FR,FR,'tu');};
 glass(AV,.75,5,1.55,(k,i)=>k===4&&i===2?3:k===4&&i===3?2:0);glass(S,2.2,10,1.65,(k,i)=>k===2&&i===7?2:0);
 [[AV,0,.75],[AV,8.5,AV.L],[S,0,2.2],[S,18.7,S.L]].forEach(([f,a,b])=>f.box(a,b,Y0,TOP+.25,-.05,.10,Object.assign({},WH,{ou:a}),WH,'u'));
 C.r(0,C.L,Y0,TOP+.2,.02,M('white',{c:[.23,.16,.34],em:.14,g:.3,max:4}));
 [AV,S,C].forEach(f=>{f.box(0,f.L,TOP+.2,H,-.2,.12,WHITE,GREY,'');f.r(0,f.L,TOP,TOP+.3,-.01,FR);});
 [0,1,2,3,4,5].forEach(i=>{const f=F[i];f.r(0,f.L,0,H,0,CONC);});roof([[-12.8,173.8],[-33.9,173.8],[-33.9,183.7],[-13.5,183.7],[-12.8,183]],H);lid([[-24.2,165.6],[-31.2,165.6],[-31.2,173.8],[-24.2,173.8]],H-.4,ROOF);
 // boards and the two sleeve signs
 AV.sign(.85,2.15,7.55,8.75,.02,.16,'ns_aka0',1.15,{});AV.sign(2.22,3.52,7.55,8.75,.02,.16,'ns_aka1',1.15,{});
 AV.vert(8.95,8.2,31.2,.98,.42,.14,'ns_sleeve',1.18);
 // ---- foot, avenue ----
 const pan=(f,a,b,y,Y,m)=>{f.box(a,b,y,Y,0,.12,m,STEEL,'');f.box(a,b,y-.05,y,0,.16,SL,SL,'');};
 pan(AV,.06,.74,3.75,5.65,PU);post(AV,.1,.7,2.25,3.55,.13,'lp0',.95);post(AV,.1,.7,1.25,2.2,.13,'lp1',.95);pan(AV,.06,.74,.45,1.15,M('ns_star',{em:.8,emD:.3,uv:[.1,0,.72,1]}));AV.r(0,.8,0,Y0,-.02,SL);
 AV.r(.8,8.4,3.4,Y0,-.10,M('white',{c:[.10,.10,.12],g:.55,max:4}));for(let i=0;i<=5;i++)AV.box(.8+i*1.52-.04,.8+i*1.52+.04,3.4,Y0,-.10,.02,FR,FR,'tu');AV.r(4.6,6.9,4.35,5.45,-.085,M('nsn3',{em:.30,max:9}));AV.box(.8,8.4,3.3,3.42,-.1,.25,STEEL,STEEL,'');
 AV.box(.8,8.0,2.62,3.30,0,.34,M('ns_fm',{em:1.15,emD:.55,max:9}),M('white',{c:[.6,.85,.75],em:.6}),'');
 shop(AV,.95,8.25,.03,2.62,3.4,'inconv',{em:1.12,m:1.3,frame:STEEL,door:[2.6]});AV.r(.8,.95,0,2.62,0,SL);AV.r(8.25,8.4,0,2.62,0,SL);
 AV.r(8.4,AV.L,0,Y0,-.02,SL);pan(AV,8.46,9.14,3.9,5.65,PU);AV.vert(8.35,2.35,3.55,.85,.14,.1,'ns_fmv',1.1);post(AV,8.5,9.1,1.3,2.2,.13,'lp3',.95);pan(AV,8.46,9.14,.45,1.2,M('ns_star',{em:.8,emD:.3,uv:[.1,0,.72,1]}));
 // ---- corner ----
 C.r(0,C.L,0,Y0,0,SL);C.box(.12,C.L-.12,2.95,5.85,0,.16,M('ns_yaki',{em:.95,emD:.4,max:9}),STEEL,'');post(C,.15,C.L-.15,1.5,2.8,.13,'lp1',.95);pan(C,.1,C.L-.1,.45,1.2,M('ns_star',{em:.8,emD:.3,uv:[.1,0,.72,1]}));
 // ---- foot, Minami-6 side (west to east) ----
 S.r(0,S.L,0,Y0,-.03,SL);
 pan(S,19.45,20.3,3.75,5.65,PU);post(S,19.45,20.3,2.0,3.6,.13,'lp3',.95);pan(S,19.45,20.3,.45,1.25,M('ns_star',{em:.8,emD:.3,uv:[0,0,.6,1]}));
 post(S,17.9,19.3,3.55,5.6,.13,'lp1',.95);post(S,17.9,19.3,1.35,2.5,.13,'lp0',.95);pan(S,17.9,19.3,.4,1.15,M('ns_star',{em:.8,emD:.3}));S.box(12.9,19.35,2.62,3.30,0,.30,M('ns_fmb',{em:1.1,emD:.5,max:9,rep:[1.6,.68]}),STEEL,'');
 shop(S,13.1,17.7,.03,2.62,2.8,'inconv',{em:1.05,m:1.5,frame:STEEL});
 [[16.2,17.7,'lp2'],[14.6,16.1,0],[13.1,14.5,'lp0'],[11.3,12.7,0]].forEach(([a,b,t])=>t?post(S,a,b,3.6,5.65,.13,t,.95):pan(S,a,b,3.7,5.65,PU));
 S.box(9.1,12.6,1.15,2.75,0,.14,M('ns_dir',{em:.85,emD:.4,max:9}),STEEL,'');pan(S,9.1,11.2,3.7,5.65,PU);S.r(5.8,9.0,0,2.95,-.0,SL);S.r(5.9,8.9,.03,2.85,.03,M('ns_ent',{em:1.0,emD:.35,max:9}));S.box(5.5,9.0,2.95,3.15,0,1.1,STEEL,lamp([.75,.88,1],.9,.3),'');
 [[3.0,5.2,'lp2'],[.6,2.6,'lp3']].forEach(([a,b,t])=>post(S,a,b,1.1,3.0,.13,t,.9));pan(S,3.0,5.2,3.7,5.65,PU);S.vert(1.0,4.6,8.2,.9,.3,.2,'ns_sleeve',1.0);}

function sank(){setPart('sank');
 const [N,W,S,E1]=sides(OUT.sank),H=22,GW=M('sn_wall',{rep:[4,4]}),RB=b=>Object.assign({},M('sn_rib',{rep:[1.9,1.9]}),{ou:b}),b=x=>x-196.2;
 W.r(0,W.L,0,H,0,GW);N.r(0,N.L,0,H,0,GW);S.r(0,S.L,0,H,0,CONC);E1.r(0,E1.L,0,H,0,CONC);roof(OUT.sank,H);
 W.box(b(199.5),b(201.2),3.5,H+.05,0,.10,RB(0),GREY,'u');W.box(b(203.0),b(203.9),3.5,H+.05,0,.14,RB(.3),GREY,'u');[11.3,15.6,19.9].forEach(y=>W.box(b(199.55),b(201.15),y-.85,y+.85,.10,.17,M('sn_nb',{em:.22,emD:.05,max:9}),RIM,''));
 [[202.1,13.2],[202.2,18.0]].forEach(([s,y])=>W.box(b(s),b(s)+.5,y,y+.5,0,.45,GREY,DARK,''));
 // lit board hung forward over the street, with its lamps
 W.box(b(202.7),b(207.05),6.7,12.9,1.0,1.35,M('sn_ad',{em:.80,emD:.2,max:3.2}),BLK,'B');[0,1,2].forEach(i=>W.box(b(203.4+i*1.45)-.2,b(203.4+i*1.45)+.2,13.3,13.5,1.9,2.2,lamp([1,1,1],1.8,.4),DARK,''));[0,1,2].forEach(i=>beam(W.P(b(203.4+i*1.45),12.9,1.2),W.P(b(203.4+i*1.45),13.4,2.0),.03,DARK));
 W.vert(b(207.28),8.2,22.6,1.25,.34,1.9,'sn_sleeve',1.0);
 // north side: a lit band over small shop doors, its own sleeve sign
 N.r(.3,11.6,0,3.6,.02,M('sn_wall',{rep:[4,4],c:[.75,.75,.78]}));N.box(5.2,11.8,3.3,4.5,0,.35,M('sn_band',{em:.95,emD:.4,rep:[4.8,1.2],max:9}),GREY,'');shop(N,7.0,10.6,.03,2.7,2.0,'indim',{em:.8,m:1.2,frame:DARK});N.r(3.0,4.1,.05,2.1,.03,M('white',{c:[.30,.20,.16]}));N.r(5.0,6.2,.05,2.1,.03,M('white',{c:[.16,.16,.18]}));
 // ======== the low front: Kaishoro and Strawberry Jam ========
 const [n,w,s,e]=sides(OUT.low),q=x=>x-195.6,WD=M('ka_wood',{rep:[1.6,1.6]}),RD=M('sj_red',{rep:[1.5,1.5],g:.18});
 w.r(0,q(199.5),0,3.1,0,WD);n.r(0,n.L,0,3.1,0,WD);lid([[14.9,195.6],[12.9,195.6],[12.9,199.5],[14.9,199.5]],3.1,ROOF);
 // the glowing sheet: arched foot, upright seams, leaning back towards the top
 const sail=M('ka_sail',{em:.70,emD:.34,g:.06}),K=q(199.47),nx=6,ny=5,lean=v=>.42-1.05*Math.pow(v,1.7),P=(u,v)=>{const y0=2.60+.38*Math.sin(Math.PI*u),y1=7.08+.12*Math.sin(Math.PI*u);return w.P(K*u,y0+(y1-y0)*v,lean(v));};
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const u=i/nx,U=(i+1)/nx,v=j/ny,V=(j+1)/ny;quadUV(P(u,v),P(U,v),P(U,V),P(u,V),[u,v],[U,v],[U,V],[u,V],sail);}
 // its north wing flares out at the foot and runs up to a point behind
 const sd=M('ka_side',{em:.66,emD:.33}),Q=(u,v)=>{const x0=12.9-lean(v),x1=14.9,y0=2.60-.15*u,y1=7.08+1.5*u,fl=.62*Math.pow(1-v,1.6);return[x0+(x1-x0)*u,y0+(y1-y0)*v,195.6-fl*(.25+.75*u)];};
 for(let i=0;i<3;i++)for(let j=0;j<ny;j++){const u=i/3,U=(i+1)/3,v=j/ny,V=(j+1)/ny;quadUV(Q(U,v),Q(u,v),Q(u,V),Q(U,V),[U,v],[u,v],[u,V],[U,V],sd);}
 for(let j=0;j<ny;j++){const v=j/ny,V=(j+1)/ny,a=P(1,v),c=P(1,V);quad(a,[14.9,a[1],a[2]],[14.9,c[1],c[2]],c,M('ka_side',{em:.6,emD:.3,max:9}));}
 {const r=u=>{const a=P(u,1);return a;};for(let i=0;i<nx;i++){const a=r(i/nx),c=r((i+1)/nx);quad(a,c,[14.9,7.3,c[2]],[14.9,7.3,a[2]],GREY);}}
 w.flat(0,K,2.60,0,.40,lamp([1,.96,.82],.8,.3),true);
 // under it: wood slats, screen, black door, two vent hoods, cones
 w.box(q(196.2),q(198.0),1.15,2.3,.02,.12,M('ka_scr',{em:.85,emD:.5,max:9}),M('white',{c:[.62,.58,.54]}),'');w.box(q(198.15),q(199.3),.05,2.25,-.02,.05,M('white',{c:[.07,.07,.085],g:.25}),BLK,'');w.box(q(198.2),q(198.25),1.0,1.25,.05,.11,STEEL,STEEL,'');[196.95,197.3].forEach(x=>w.box(q(x)-.13,q(x)+.13,2.42,2.66,0,.2,WHITE,GREY,''));w.box(q(198.9),q(199.1),2.35,2.5,.0,.3,WHITE,GREY,'');
 [196.35,196.75,197.15].forEach(x=>{const c=w.P(q(x),0,.75),m=M('white',{c:[.86,.20,.14]});w.box(q(x)-.17,q(x)+.17,0,.04,.58,.92,m,m,'');for(let i=0;i<4;i++){const a=i*Math.PI/2+.78,g=a+Math.PI/2,p=(r,y,t)=>[c[0]+r*Math.cos(t),y,c[2]+r*Math.sin(t)];quad(p(.15,.04,g),p(.15,.04,a),p(.03,.75,a),p(.03,.75,g),m);}});
 // ---- Strawberry Jam: red tiles, long wavy sign ----
 const J=x=>q(199.5)+x; // metres from its left edge, 8.0 wide
 holes(w,J(0),J(8),0,3.9,0,RD,[[J(1.15),J(3.05),0,2.45],[J(4.5),J(7.4),.30,2.60]]);lid([[14.9,199.5],[12.9,199.5],[12.9,207.5],[14.9,207.5]],3.9,ROOF);w.r(J(0),J(8),3.9,5.4,-.35,BLK);w.flat(J(0),J(8),5.4,-.8,-.35,BLK);
 w.r(J(1.15),J(3.05),.02,2.45,-.22,M('sj_door',{em:.92,emD:.18,max:9}));reveal(w,[J(1.15),J(3.05),.02,2.45],-.22,0,M('white',{c:[.20,.11,.08]}),'u');w.r(J(4.5),J(7.4),.30,2.60,-.16,M('sj_win',{em:.95,emD:.18,g:.35,max:9}));reveal(w,[J(4.5),J(7.4),.30,2.60],-.16,0,BLK);
 {const a=J(1.0),z=J(3.25),A=M('white',{c:[.09,.085,.09]});quad(w.P(a,2.72,.72),w.P(z,2.72,.72),w.P(z,3.08,.02),w.P(a,3.08,.02),A);w.r(a,z,2.55,2.72,.72,A);quad(w.P(a,2.55,0),w.P(a,2.55,.72),w.P(a,2.72,.72),w.P(a,3.08,0),A);quad(w.P(z,2.55,.72),w.P(z,2.55,0),w.P(z,3.08,0),w.P(z,2.72,.72),A);}
 [.55,3.55,4.2,7.75].forEach(x=>{w.box(J(x)-.03,J(x)+.03,2.78,2.86,0,.2,DARK,DARK,'');w.box(J(x)-.11,J(x)+.11,2.62,2.84,.14,.34,lamp([1,.72,.38],1.35,.25),DARK,'');});
 w.box(J(3.3),J(4.05),.55,2.35,0,.07,M('sj_menu',{em:.55,emD:.05,max:9}),DARK,'');w.box(J(.35),J(.8),.05,1.1,.25,.33,M('sj_menu',{em:.35,emD:.05,max:9,uv:[0,0,1,.7]}),M('white',{c:[.32,.2,.14]}),'');
 // sign: foot and head follow two curves; rim of bulbs, red and green in turn
 const up=u=>5.55+.62*Math.pow(1-u,2.2)-.35*u*u+.10*Math.sin(u*9.5),dn=u=>3.62+.16*Math.sin(u*Math.PI*2.2+.6),X0=J(.05),X1=J(8.25),m1=M('sj_sign',{n:'sj_neon',em:.78,emD:0}),N1=14,D=.48,V=(u,v)=>w.P(X0+(X1-X0)*u,dn(u)+(up(u)-dn(u))*v,D);
 for(let i=0;i<N1;i++){const u=i/N1,U=(i+1)/N1;quadUV(V(u,0),V(U,0),V(U,1),V(u,1),[u,0],[U,0],[U,1],[u,1],m1);const a=V(u,1),c=V(U,1),f=V(u,0),g=V(U,0),k=p=>[p[0]+D,p[1],p[2]];quad(a,c,k(c),k(a),BLK);quad(k(f),k(g),g,f,BLK);}
 {const a=V(0,0),c=V(0,1),k=p=>[p[0]+D,p[1],p[2]];quad(k(a),a,c,k(c),BLK);const f=V(1,0),g=V(1,1);quad(f,k(f),k(g),g,BLK);}
 const RL=lamp([1,.16,.14],1.35,.10),GL=lamp([.12,1,.38],1.25,.10);let z=0;const bulb=(u,v)=>{const p=V(u,v),c=z++%2?RL:GL,h=.034;const f=new Fac(p[0],p[2]-h,p[0],p[2]+h);f.box(0,2*h,p[1]-h,p[1]+h,0,.07,c,c,'u');};
 for(let i=0;i<=34;i++)bulb(.01+.98*i/34,.985);for(let i=0;i<=34;i++)bulb(.01+.98*i/34,.015);for(let i=1;i<9;i++){bulb(.005,i/9);bulb(.995,i/9);}
 {const p=V(.60,1);w.box(X0+(X1-X0)*.575,X0+(X1-X0)*.625,p[1],p[1]+.34,.2,.46,M('white',{c:[.10,.09,.09]}),BLK,'');for(let i=0;i<7;i++){const a=i/6*Math.PI,c=i%2?RL:GL,s0=X0+(X1-X0)*.60+.30*Math.cos(a),y=p[1]+.10+.34*Math.sin(a);w.box(s0-.05,s0+.05,y-.05,y+.05,.46,.54,c,c,'');}}}

function chuo(){setPart('chuo');
 const [N,W,S,E1]=sides(OUT.chuo),H=33.5,OV=M('ch_ov',{rep:[1.1625,3.0]}),x=b=>b-207.5,LW=M('white',{c:[.36,.32,.28]});
 {const h=[];for(let k=0;k<9;k++){const y=7.35+3*k;if(y+1>H-1)continue;[.22,8.16].forEach(s=>h.push([s,s+.92,y,y+.95]));}holes(W,0,W.L,4.15,H-.9,0,Object.assign({},OV,{}),h);h.forEach(q=>{W.r(...q,-.14,M(glassDay(),{n:rnd()<.22?'wm':'wn',em:.55,g:.35,max:9}));reveal(W,q,-.14,0,WHITE);});}
 W.box(0,W.L,H-.9,H,-.3,.18,LW,LW,'');[N,S].forEach(f=>f.r(0,f.L,0,H,0,M('conc',{rep:[4,4],c:[.80,.74,.68]})));E1.r(0,E1.L,0,H,0,CONC);roof(OUT.chuo,H,LW);
 {const h=[];for(let k=3;k<9;k++)[3,7,11].forEach(s=>h.push([s,s+1.2,7.35+3*k,8.5+3*k]));h.filter(q=>q[3]<H-1).forEach(q=>N.r(...q,.012,M(glassDay(),{n:rnd()<.15?'wm':'wn',em:.5,g:.35,max:9})));}
 W.box(x(209.0),x(214.8),9.6,14.1,.25,.55,M('ch_ad0',{em:.85,emD:.20,max:4}),BLK,'');W.box(x(209.1),x(214.6),5.05,9.3,.25,.55,M('ch_ad1',{em:1.05,emD:.25,max:4}),GREY,'');[210,211.9,213.8].forEach(s=>{arm(W,x(s),14.1,1,1.2);arm(W,x(s),4.65,1,1.35);});
 W.vert(x(216.45),4.5,17.3,.92,.30,.2,'ch_list',1.0);
 W.box(.05,W.L-.05,3.12,4.15,0,.55,M('ch_band',{em:.62,emD:.15,max:9}),M('white',{c:[.72,.72,.60],em:.3}),'');
 // foot: food stall with its counter, the way in, a shutter
 const DK=M('white',{c:[.22,.19,.17]});W.r(0,W.L,2.6,3.12,0,DK);W.r(.15,4.75,.03,2.6,-.12,M('ch_stall',{em:.92,emD:.25,max:9}));W.r(0,.15,0,2.6,0,DK);
 {const m=M('ch_awn',{rep:[1.6,1.0],em:.14}),a=2.1,z=5.2;quad(W.P(a,2.42,1.25),W.P(z,2.42,1.25),W.P(z,2.95,.02),W.P(a,2.95,.02),m);W.r(a,z,2.22,2.42,1.25,m);quad(W.P(a,2.24,0),W.P(z,2.24,0),W.P(z,2.24,1.25),W.P(a,2.24,1.25),lamp([1,.9,.7],.6,.1));}
 shop(W,4.9,7.0,.03,2.6,2.6,'indim',{em:1.0,m:1.05,frame:STEEL});W.r(4.75,4.9,0,2.6,0,DK);W.r(7.0,W.L,0,2.6,-.05,M('shutter',{rep:[2.4,2.4]}));}

function central(){setPart('central');
 const [N,W,C,S,E1]=sides(OUT.central),H=32,CW=M('ce_wall',{rep:[4,4]}),RED=M('ce_red',{rep:[3,3]}),SH=M('white',{c:[.66,.64,.60]}),IN=M('white',{c:[.34,.22,.18]});
 const P=2.75,Y1=13.1,bay=[3.5,24.9],q=(bay[1]-bay[0])/7,h=[],rec=[];
 for(let k=0;k<7;k++){const y=Y1+.95+P*k;if(y+1.35>H-.7)break;for(let i=0;i<7;i++)h.push([bay[0]+i*q+.20,bay[0]+(i+1)*q-.20,y,y+1.30]);[[.75,3.05],[25.3,27.6]].forEach(a=>rec.push([a[0],a[1],y-.65,y+1.45]));}
 const lo=[];for(let i=0;i<8;i++){const a=.9+i*3.37;lo.push([a+.12,a+3.25,4.75,6.15],[a+.12,a+3.25,8.05,9.35]);}
 const bal=[.9,27.8,11.35,12.9];
 holes(W,0,W.L,4.0,H-.6,0,CW,h.concat(rec,lo,[bal]));
 const win=(f,a)=>{const z=Math.floor(rnd()*2);f.r(...a,-.15,M('ced'+z,{n:'cen'+Math.floor(rnd()*2),em:.55,g:.28,max:9,uv:rnd()<.5?[0,0,1,1]:[1,0,0,1]}));reveal(f,a,-.15,0,SH);};h.concat(lo).forEach(a=>win(W,a));
 rec.forEach(a=>{W.r(...a,-1.0,IN);reveal(W,a,-1.0,0,SH);W.box(a[0],a[1],a[2],a[2]+.85,-.06,.05,CW,SH,'');if(rnd()<.25)W.r(a[0]+.5,a[1]-.9,a[2]+.9,a[3]-.1,-.99,M('wl1',{em:.5,max:9}));});
 W.r(...bal,-1.3,IN);reveal(W,bal,-1.3,0,SH);W.box(.9,27.8,11.35,12.05,-.08,.06,CW,SH,'');for(let i=1;i<8;i++)W.box(.9+i*3.36-.12,.9+i*3.36+.12,12.05,12.9,-.3,0,CW,SH,'tu');for(let i=0;i<8;i++)W.r(1.5+i*3.36,3.4+i*3.36,11.9,12.85,-1.28,M('wd2',{n:i%3?'wn':'wm',em:.5,g:.3,max:9}));
 W.box(0,.45,4.0,H+.5,-.1,.55,RED,RED,'u');W.box(.45,W.L,H-.6,H,-.25,.12,CW,SH,'');[7.1,10.2].forEach(y=>W.box(.45,W.L,y,y+.12,0,.10,SH,SH,''));
 C.r(0,C.L,0,H,0,RED);C.r(1.2,5.3,27.4,28.45,.03,M('ce_name',{max:9}));[[.9,5.6,5.2,6.7,'ce_dull',.5],[1.0,3.0,3.3,4.6,'ce_blue',.95],[3.6,5.0,7.4,10.2,'ce_neon',1.2]].forEach(([a,b,y,Y,t,e])=>C.box(a,b,y,Y,.05,.2,M(t,{em:e,emD:.25,max:9}),GREY,''));shop(C,.8,5.6,.03,2.6,2.0,'indim',{em:.9,m:1.5});
 {const g=[];for(let k=0;k<9;k++)for(let i=0;i<4;i++)g.push([1.2+i*4.1,4.2+i*4.1,4.9+P*k,6.2+P*k]);holes(S,0,S.L,3.6,H,0,CW,g);g.forEach(a=>win(S,a));S.r(0,S.L,0,3.6,0,CW);S.box(1,7,.03,2.6,-.05,.03,M('shutter',{rep:[2.4,2.4]}),GREY,'');shop(S,8,15,.03,2.7,2.2,'infood',{em:.85,m:1.7});S.sign(8.2,14.8,2.8,3.5,.05,.3,'ce_blue',.9,{});}
 N.r(0,N.L,0,H,0,CW);E1.r(0,E1.L,0,H,0,CONC);roof(OUT.central,H);{const R=[[30,224],[21,224],[21,232],[30,232]];sides(R).forEach(f=>f.r(0,f.L,H-.4,H+3,0,CW));lid(R,H+3,ROOF);}
 // ---- small shops ----
 const FS=M('white',{c:[.72,.70,.67]}),sg=(a,b,y,Y,t,e,d)=>W.box(a,b,y,Y,.04,d||.28,M(t,{em:e,emD:.3,max:9}),RIM,''),sh=(a,b)=>W.r(a,b,0,2.7,-.10,M('shutter',{rep:[2.4,2.4]}));
 W.r(0,W.L,2.7,4.0,0,FS);sg(.55,1.75,2.85,3.95,'ce_green',1.05);sh(.3,1.9);sg(2.0,5.9,2.85,3.85,'ce_dull',.45);shop(W,1.9,6.0,.03,2.7,2.2,'indim',{em:.75,m:1.3});
 sg(6.3,8.8,2.8,3.9,'ce_blue',1.1);shop(W,6.2,9.6,.03,2.7,2.4,'infood',{em:1.05,m:1.1});W.vert(9.75,2.6,4.6,1.0,.25,.1,'ce_neon',1.25);
 W.box(10.2,18.2,5.45,7.5,.1,.35,M('ce_mane',{em:1.1,emD:.35,max:4.1}),RIM,'');[11.2,13.2,15.2,17.2].forEach(s=>arm(W,s,7.5,1,1.0));shop(W,10.1,17.4,.03,2.7,3.0,'infood',{em:1.1,m:1.8,frame:STEEL});sg(10.3,17.2,2.85,3.75,'ce_mane',1.0);
 W.vert(20.2,5.2,10.4,1.1,.3,.15,'ce_manv',1.15);sh(17.7,20.6);sg(17.9,20.4,2.9,3.8,'ce_dull',.35);shop(W,20.9,24.4,.03,2.7,2.2,'indim',{em:.95,m:1.2});sg(21.1,24.2,2.85,3.85,'lp1',1.05);sh(24.7,27.9);sg(25,27.6,2.85,3.8,'lp3',.95);
 [[0,.3],[6.0,6.2],[9.6,10.1],[17.4,17.7],[20.6,20.9],[24.4,24.7],[27.9,W.L]].forEach(([a,b])=>W.r(a,b,0,2.7,0,FS));}

function hitsuji(){setPart('hitsuji');
 const [N,W,S,F]=sides(OUT.hitsuji),H=12.4,WL=M('hi_wall',{rep:[4,4],c:[.80,.84,.86]}),SH=M('white',{c:[.78,.66,.58]}),x=b=>206.6-b;
 const h=[[.9,1.75,7.5,8.5],[2.6,3.4,7.5,8.5],[7.6,8.4,7.9,8.8],[9.1,9.9,7.9,8.8],[1.1,1.9,10.3,11.2],[4.3,5.1,10.3,11.2],[7.6,8.4,10.3,11.2]];
 holes(F,0,F.L,3.0,H,0,WL,h);h.forEach(q=>{F.r(...q,-.14,M(glassDay(),{n:'wn',em:.35,g:.35,max:9}));reveal(F,q,-.14,0,SH);});
 [N,W,S].forEach(f=>f.r(0,f.L,0,H,0,WL));[[1.5,2.6,6,7.2],[3.6,4.7,6,7.2],[1.5,2.6,9,10.2]].forEach(q=>N.r(...q,.012,M(glassDay(),{n:'wn',em:.35,g:.3,max:9})));roof(OUT.hitsuji,H,SH);
 // roof board on a white louvred frame, six lamps over it
 F.box(.35,9.3,H+.1,13.5,-.7,-.45,M('louvre',{rep:[2.4,1.4],c:[1,1,1]}),STEEL,'B');F.box(.35,9.3,13.5,20.9,-.8,-.35,M('hi_ad',{em:.82,emD:.24,max:3.1}),STEEL,'B');for(let i=0;i<6;i++){const s=1.0+i*1.53;beam(F.P(s,20.9,-.5),F.P(s,21.6,.8),.03,STEEL);F.box(s-.17,s+.17,21.5,21.7,.6,.95,lamp([1,1,1],1.9,.4),STEEL,'');}
 [1.2,4.8,8.4].forEach(s=>{beam(F.P(s,H,-3.2),F.P(s,20.2,-.85),.06,STEEL);F.box(s-.06,s+.06,H-.3,13.6,-.9,-.78,STEEL,STEEL,'');});
 F.box(2.9,9.4,3.42,6.92,.08,.42,M('hi_sheep',{em:.92,emD:.30,max:3.4}),M('white',{c:[.70,.70,.68]}),'');[3.7,5.3,6.9,8.5].forEach(s=>arm(F,s,6.92,1,1.1));
 F.vert(.5,3.5,6.1,.95,.28,.12,'hi_sl',1.05);
 // red awning under snow, wooden front
 const A=(a,z,m,y0,d0,y1,d1)=>quad(F.P(a,y0,d0),F.P(z,y0,d0),F.P(z,y1,d1),F.P(a,y1,d1),m),AW=M('hi_awn',{rep:[2.4,.9],em:.05}),SN=M('hi_snow',{rep:[2.4,.9],em:.50}),WO=M('hi_wood',{rep:[1.6,1.6]});
 A(.15,10.35,SN,2.72,1.05,3.35,.03);F.r(.15,10.35,2.50,2.72,1.05,AW);F.flat(.15,10.35,2.52,0,1.04,lamp([1,.84,.58],.55,.12),true);[.15,10.35].forEach((s,i)=>{const a=F.P(s,2.5,i?1.05:0),b=F.P(s,2.5,i?0:1.05),c=F.P(s,i?3.35:2.72,i?0:1.05),d=F.P(s,i?2.72:3.35,i?1.05:0);quad(a,b,c,d,AW);});
 {const g0=.55,g1=3.05,m=1.8,y=2.75,Y=3.75,R=M('hi_snow',{rep:[2,1],em:.50});quad(F.P(g0,y,1.35),F.P(m,Y,1.35),F.P(m,Y,0),F.P(g0,y,0),R);quad(F.P(m,Y,1.35),F.P(g1,y,1.35),F.P(g1,y,0),F.P(m,Y,0),R);quadUV(F.P(g0,y,1.34),F.P(g1,y,1.34),F.P(m,Y,1.34),F.P(m,Y,1.34),[0,0],[1,0],[.5,.8],[.5,.8],WO);}
 F.r(0,F.L,0,3.0,0,WO);F.r(.75,2.85,.03,2.35,.03,M('hi_door',{em:.50,emD:.1,max:9}));F.box(3.15,4.4,.55,2.35,0,.12,M('hi_food',{em:1.1,emD:.4,max:9}),DARK,'');F.box(4.55,5.1,1.0,2.2,0,.06,M('hi_menu',{em:.8,emD:.3,max:9}),DARK,'');F.r(5.3,9.7,.03,2.42,.03,M('hi_shop',{em:1.0,emD:.25,max:9}));F.box(9.85,10.3,.8,2.2,0,.06,M('hi_menu',{em:.8,emD:.3,max:9}),DARK,'');[.45,3.0,5.2,9.8].forEach(s=>F.box(s-.09,s+.09,2.1,2.35,.05,.25,lamp([1,.74,.42],1.3,.2),DARK,''));}

function g4(){setPart('g4');
 const [N,W,S,F]=sides(OUT.g4),H=29.4,q=2.52,n=10,PI=M('g4_pil',{rep:[.62,2.6]}),SP=M('g4_span',{rep:[2.4,1.5]}),PL=M('g4_pil',{rep:[1.6,3.2]}),T=25.3,y=k=>4.1+2.757*k,HW=1.3;
 for(let k=0;k<8;k++){const a=y(k),b=a+HW,c=k<7?y(k+1):T;for(let i=0;i<n;i++){const s=i*q+.31,e=(i+1)*q-.31,r=rnd(),hot=k===0?(i%3===1?1:0):r<.03;F.r(s,e,a,b,-.24,M('g4d'+Math.floor(rnd()*3),{n:hot?'g4nl':'g4n'+Math.floor(rnd()*3),em:hot?.9:.35,g:.30,max:9}));F.r(s,e,b,c,-.10,Object.assign({},SP,{ou:i*.7}));F.flat(s,e,a,-.24,-.10,SP);F.flat(s,e,b,-.24,-.10,SP,true);}}
 F.r(0,n*q,3.9,4.1,-.10,SP);
 for(let i=0;i<=n;i++){const s=i*q,a=Math.max(0,s-.31),b=Math.min(F.L,s+.31);if(a<s-.05)F.box(a,s-.045,3.9,T+.4,-.24,.20,PI,PI,'tu');if(b>s+.05&&i<n)F.box(s+.045,b,3.9,T+.4,-.24,.20,PI,PI,'tu');F.r(Math.max(0,s-.05),s+.05,3.9,T+.4,-.02,DARK);}
 F.r(n*q,F.L,3.9,H,.02,PL);
 // parapet with a six-sided light in every bay
 F.box(0,n*q,T,H,-.3,.06,PL,PL,'');for(let i=0;i<n;i++){const c=(i+.5)*q,cy=27.05,r=.52,G=M('wd1',{n:'wn',em:.3,g:.3}),hx=R=>[0,1,2,3,4,5].map(k=>[c+R*Math.cos(k*Math.PI/3),cy+R*1.05*Math.sin(k*Math.PI/3)]),A=hx(r),B=hx(r+.10),p=(v,d)=>F.P(v[0],v[1],d),u=v=>[(v[0]-c)/1.4+.5,(v[1]-cy)/1.4+.5];
  quadUV(p(A[3],.08),p(A[4],.08),p(A[5],.08),p(A[0],.08),u(A[3]),u(A[4]),u(A[5]),u(A[0]),G);quadUV(p(A[0],.08),p(A[1],.08),p(A[2],.08),p(A[3],.08),u(A[0]),u(A[1]),u(A[2]),u(A[3]),G);for(let k=0;k<6;k++){const j=(k+1)%6;quad(p(A[j],.10),p(B[j],.10),p(B[k],.10),p(A[k],.10),GREY);}}
 [N,S].forEach(f=>f.r(0,f.L,0,H,0,PL));W.r(0,W.L,0,H,0,CONC);roof(OUT.g4,H,M('white',{c:[.70,.66,.64]}));{const R=[[-18,212],[-27,212],[-27,222],[-18,222]];sides(R).forEach(f=>f.r(0,f.L,H-.4,H+3.2,0,PL));lid(R,H+3.2,ROOF);}
 {const g=[];for(let k=0;k<7;k++)[4,8,12].forEach(s=>g.push([s,s+1.3,y(k+1),y(k+1)+1.2]));g.forEach(a=>S.r(...a,.012,M(glassDay(),{n:'wn',em:.4,g:.3,max:9})));}
 // yellow list of the tenants, one length per floor
 F.box(0,F.L,3.14,3.88,0,.42,null,M('white',{c:[.85,.78,.2],em:.5}),'f');for(let i=0;i<6;i++)F.r(F.L*i/6,F.L*(i+1)/6,3.14,3.88,.42,M('g4_b'+i%3,{em:1.02,emD:.42,max:9}));F.box(0,F.L,3.88,3.96,0,.46,lamp([.18,.34,1],1.0,.3),STEEL,'');
 F.vert(25.95,6.3,30.9,1.36,.42,.15,'g4_sleeve',1.18);
 // ---- shops, from the south ----
 const TI=M('g4_tile',{rep:[1.2,1.2]}),ST=M('g4_stone',{rep:[1.2,1.2]});F.r(0,F.L,2.5,3.14,0,ST);
 F.box(.2,12.5,2.52,3.10,0,.32,M('g4_law',{em:1.05,emD:.5,rep:[5.2,.58],max:9}),M('white',{c:[.3,.5,.9],em:.5}),'');shop(F,.4,12.3,.03,2.5,3.4,'inconv',{em:1.15,m:1.6,frame:STEEL,door:[6.2]});[[0,.4],[12.3,12.8]].forEach(([a,b])=>F.box(a,b,0,2.5,-.1,.05,TI,TI,'tu'));
 F.box(12.85,15.25,2.06,3.10,0,.30,M('g4_bagel',{em:1.0,emD:.4,max:9}),RIM,'');shop(F,13.0,15.1,.03,2.06,2.2,'infood',{em:1.1,m:1.05});F.r(12.8,13.0,0,2.5,0,TI);F.r(15.1,15.3,0,2.5,0,TI);
 F.box(15.3,16.6,0,3.0,-.1,.10,ST,ST,'u');F.box(15.5,16.4,.9,2.4,.1,.16,M('g4_pre',{em:.7,emD:.15,max:9}),DARK,'');
 shop(F,16.6,20.4,.03,2.08,3.4,'g4_hall',{w:3.8,em:1.15,m:9,frame:M('white',{c:[.4,.36,.3]}),bare:1});F.box(16.6,20.4,2.08,3.12,0,.30,M('g4_arch',{em:.9,emD:.1,max:9}),ST,'');F.box(20.4,20.9,0,3.1,-.1,.10,ST,ST,'u');
 F.box(20.95,27.15,2.06,3.10,0,.38,M('g4_yama',{em:1.18,emD:.40,max:9}),M('white',{c:[.7,.1,.1],em:.5}),'');
 F.r(20.9,21.9,0,2.06,0,TI);F.r(25.2,27.2,0,2.5,0,TI);shop(F,21.9,25.2,.03,2.06,2.4,'g4_in',{w:3.3,em:1.15,m:1.1,frame:M('white',{c:[.5,.1,.1]}),bare:1});F.r(22.1,25.0,1.42,2.02,.10,M('g4_nor',{em:.55,emD:.05,max:9}));F.box(25.6,26.7,.5,1.9,0,.08,M('g4_pre',{em:.8,emD:.15,max:9}),DARK,'');}

const ALL={nstar,sank,chuo,central,hitsuji,g4},want=(process.env.ONLY||'nstar,sank,chuo,central,hitsuji,g4').split(',');
want.forEach(k=>ALL[k]&&ALL[k]());
// neighbours, only for shade: Prince 5.4 and Round One over the road, the house behind N Sankyo
setPart('_occ');[[[[-15.8,142.2],[-24.1,142.2],[-24.1,173.7],[-12.9,173.7],[-12.7,145.7]],28],[[[46.3,142.6],[18.5,142.5],[13.5,149.8],[13.3,183.7],[36.7,183.9]],44],[[[37.5,196.3],[27.3,196.3],[27.3,216.7],[37.5,216.7]],30]].forEach(([P,h])=>{sides(P).forEach(f=>f.r(0,f.L,0,h,0,Object.assign({},GREY,{max:20})));});
{const AT=JSON.parse(require('fs').readFileSync(path.join(__dirname,'atlas.json'))),bad=new Set();E.Q.forEach(q=>{[q.m.t,q.m.n].forEach(t=>{if(t&&!AT.t[t])bad.add(t);});});if(bad.size){console.log('no such tile',[...bad]);process.exit(1);}}
E.bake(OUTDIR,{ob:205});
