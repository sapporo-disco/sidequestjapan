/* North side of the Susukino crossing, after the owner's night photos of 2026-12-31 (22:20) and Street View 2024-08 / 2025-08.
   Called by build.js; pictures: atlas2.py. a = metres east, b = metres south of the crossing centre; walls run left to right seen from outside. */
'use strict';
module.exports=function(X){const {part,M,Fac,quad,sides,off,lid,beam,shop,lit,glassDay,rnd,GLASS,WHITE,RIM,DARK,BLK,GREY,STEEL,ROOF,CONC}=X;
const LAMP=M('white',{c:[1,.97,.90],em:1.55,emD:.1}),SOF=M('white',{c:[.34,.32,.31]});
const roofEdge=(P,H,h,m)=>sides(P).forEach(f=>f.box(0,f.L,H-.02,H+h,-.25,.04,m,m,'u'+'B'));
const boxOn=(p,y0,y1,m,top)=>{sides(p).forEach(f=>f.r(0,f.L,y0,y1,0,m));lid(p,y1,top||ROOF);};
const rect=(a0,b0,a1,b1)=>[[a0,b1],[a1,b1],[a1,b0],[a0,b0]]; // a0<a1, b0<b1: south, east, north, west

/* ===================== Keiai Building: 8 floors, cut corner to the crossing ===================== */
const KP=[[-36.9,-33.15],[-24.6,-33.15],[-19.05,-38.8],[-19.05,-56.65],[-36.9,-56.65]];
function keiai(){part('ke');const Fs=sides(KP),[S,CH,E,N,W]=Fs,H=33.9;
 const PAN=M('white',{c:[.40,.355,.345],em:.30}),PAL=M('white',{c:[.70,.675,.67],max:12,em:.52}),BAND=M('white',{c:[.205,.195,.20]}),COL=M('white',{c:[.40,.24,.19]}),CAN=M('white',{c:[1,.86,.62],em:1.15,emD:.22});
 const sill=k=>9.6+4.04*(k-3),WH=1.98;
 // eight floors of the same grid: one wide pane and one slit in each bay, pale rails running from the 3rd floor to the top
 [[S,5,.10],[CH,3,.0],[E,7,.10]].forEach(([f,n,p],w)=>{const L=f.L,bw=L/n;
  for(let k=3;k<=8;k++){const y=sill(k);f.r(0,L,y-(k>3?2.06:.3),y,0,PAN);
   for(let i=0;i<n;i++){const s=i*bw,a=s+.08,b=s+bw*.70,c=b+.09,d=s+bw-.0,on=rnd()<p,L1=on?lit(1):{n:'wn',em:.22};
    if(w===1&&k<8&&k>3)continue;
    const tint=k===4&&!on?{n:'wn',em:.55,c:[.80,.70,1.05]}:{};
    f.r(a,b,y,y+WH,-.12,M(glassDay(),Object.assign({g:.5,max:9,win:1},L1,tint)));f.r(c,d,y,y+WH,-.12,M(glassDay(),Object.assign({g:.45,max:9,win:1,uv:[.3,0,.7,1]},L1)));
    f.flat(s,s+bw,y,-.12,0,PAL);f.flat(s,s+bw,y+WH,-.12,0,PAN,true);}}
  f.r(0,L,sill(8)+WH,H,0,w===1?BLK:PAN);
  for(let i=0;i<n;i++){const s=i*bw;[s+.04,s+bw*.70+.045].forEach(x=>{if(w===1)f.box(x-.045,x+.045,sill(8),sill(8)+WH,-.12,.09,PAL,PAL,'tu');else f.box(x-.045,x+.045,9.3,H,-.12,.10,PAL,PAL,'u');});}
  f.box(L-.09,L,9.3,H,-.12,.10,PAL,PAL,'u');f.box(0,L,H-.12,H+.02,-.3,.14,PAL,PAL,'u');});
 // floor signs
 S.sign(-.05,12.2,27.72,29.72,.08,.34,'k_7f',1.05);S.sign(-.05,12.2,19.64,21.64,.08,.34,'k_5f',1.05);S.sign(-.05,12.2,15.6,17.6,.08,.34,'k_4f',1.08);E.sign(1.2,13.4,15.6,17.6,.08,.34,'k_4f',1.08);
 E.vert(16.9,10.4,15.2,1.35,.35,.35,'k_jv',1.05);
 // cut corner: name, big board, screen, strip with the clock and the temperature, posters
 CH.sign(.02,CH.L-.02,31.85,33.85,-.02,.05,'k_name',1.15,{side:BLK});
 CH.box(-.1,CH.L+.1,18.15,29.95,-.1,.42,DARK,DARK,'f');CH.sign(-.1,CH.L+.1,18.2,29.9,.40,.52,'k_tera',.98,{side:M('white',{c:[.55,.55,.52]}),m:{max:3}});
 CH.box(-.35,CH.L+.35,12.45,18.1,-.1,.55,BLK,BLK,'');CH.r(.15,CH.L-.15,12.75,17.95,.57,M('k_scr',{em:1.35,emD:.75,max:4}));
 CH.r(.02,CH.L-.02,11.62,12.45,.05,M('k_sab',{em:1.25,emD:.25}));
 {const n=3,bw=CH.L/n,y=9.6;['k_p1','k_p2','k_p3'].forEach((t,i)=>{CH.r(i*bw+.1,i*bw+bw*.68,y,y+WH,.02,M(t,{em:.62,emD:.1,max:9}));CH.r(i*bw+bw*.72,(i+1)*bw,y,y+WH,-.04,M('white',{c:[[.95,.80,.20],[.96,.94,.9],[.92,.90,.86]][i],em:.8,emD:.1}));});CH.r(0,CH.L,9.3,9.6,0,PAL);}
 // dark band of the restaurant round three sides, its upper floor, warm lit eaves, street floor
 [[S,.9,8.0],[CH,0,0],[E,.8,7.4]].forEach(([f,a,b],w)=>{const L=f.L;f.box(-.12,L+.12,7.05,9.3,-.1,.30,BAND,BAND,'');if(b)f.sign(a,b,7.4,9.0,.28,.36,'k_mac',1.15,{side:BAND});
  const n=Math.round(L/1.35),x1=w===2?12.4:L;shop(f,.0,x1,5.15,7.05,2.6,'indim',{m:1.35,w:5,bare:1,em:.95,frame:PAL});if(w===2)f.r(x1,L,5.15,7.05,0,PAN);
  f.box(-.03,L+.03,3.72,5.15,-.1,.10,BAND,BAND,'');});
 CH.sign(2.75,5.15,7.0,9.35,.30,.44,'k_red',1.25,{side:BAND});
 [[CH,-.25,CH.L+.25],[E,-.25,12.6]].forEach(([f,a,b])=>{f.box(a,b,2.95,3.72,-.2,1.05,CAN,CAN,'tu');f.flat(a,b,3.72,-.2,1.05,GREY);f.flat(a,b,2.95,-.2,1.05,M('white',{c:[1,.90,.72],em:.9,emD:.25}),true);});
 S.box(0,S.L,2.95,3.72,-.2,.25,M('white',{c:[.74,.72,.68],em:.3}),GREY,'');
 // 1F: brown posts, a roller shutter on the cut corner, shops on the sides
 [[S,[0,4.2,8.3,S.L-.5]],[CH,[0,1.45,5.9,CH.L-.5]],[E,[0,4.0,8.2,12.4,E.L-.5]]].forEach(([f,p])=>p.forEach(s=>f.box(s,s+.5,0,2.95,-.5,.08,COL,COL,'t')));
 CH.r(1.95,5.9,0,2.95,-.25,M('shutter',{c:[.95,.72,.42],em:.62,emD:.05,max:9}));shop(CH,.5,1.45,0,2.95,2,'indim',{m:1,w:4});shop(CH,6.4,CH.L-.5,0,2.95,2,'infood',{m:1,w:4});
 shop(S,.5,4.2,0,2.95,2.6,'infood',{m:1.3,w:6,door:[2.2]});shop(S,4.7,8.3,0,2.95,2.6,'infood',{m:1.3,w:6});shop(S,8.8,S.L-.5,0,2.95,2.6,'indim',{m:1.3,w:6});
 shop(E,.5,4.0,0,2.95,2.6,'infood',{m:1.3,w:6,post:[1.0],pw:.9});shop(E,4.5,8.2,0,2.95,2.6,'infood',{m:1.3,w:6,door:[6.2]});shop(E,8.7,12.4,0,2.95,2.6,'inconv',{m:1.3,w:6});shop(E,12.9,E.L-.5,0,3.7,2.6,'indim',{m:1.5,w:6});E.box(12.6,E.L,3.7,5.15,-.1,.12,M('white',{c:[.62,.58,.54]}),GREY,'');
 // back and west side
 N.r(0,N.L,0,H,0,CONC);W.r(0,W.L,0,H,0,M('white',{c:[.44,.42,.42]}));for(let k=3;k<=8;k++)for(let i=0;i<5;i++){const l=lit(.2);N.r(1.2+i*3.4,3.2+i*3.4,sill(k),sill(k)+1.5,.03,M(glassDay(),Object.assign({g:.4,max:9,win:1},l)));}
 lid(KP,H-.6,ROOF);{const p=off(KP,-.3);p.forEach((q,i)=>{const r=p[(i+1)%5];quad([r[0],H-.6,r[1]],[q[0],H-.6,q[1]],[q[0],H,q[1]],[r[0],H,r[1]],PAN);const u=KP[i],v=KP[(i+1)%5];quad([u[0],H,u[1]],[v[0],H,v[1]],[r[0],H,r[1]],[q[0],H,q[1]],PAL);});}
 boxOn(rect(-36.7,-51.8,-31,-41.3),H-.6,42.2,M('white',{c:[.34,.32,.33]}));beam([-33.5,42,-46],[-33.5,46.6,-46],.05,STEEL);beam([-35.2,42,-44],[-35.2,45.4,-44],.05,STEEL);
 [[-24.4,-52],[-22.6,-47],[-29.4,-55]].forEach(q=>boxOn(rect(q[0],q[1],q[0]+2.2,q[1]+1.4),H-.6,H+1.1,STEEL,STEEL));
 // roof board in three planes, on a frame of tubes, ten lamps on long arms above it
 {const y0=35.5,y1=43.4,p0=CH.P(-.2,0,.25),p1=CH.P(CH.L+.2,0,.25),A=[p0[0]-3.3,p0[2]],B=[p0[0],p0[2]],C=[p1[0],p1[2]],D=[p1[0],p1[2]-2.6];
  const g=[new Fac(...A,...B),new Fac(...B,...C),new Fac(...C,...D)],tot=g.reduce((s,f)=>s+f.L,0);let s=0;
  g.forEach((f,i)=>{const u0=s/tot,u1=(s+f.L)/tot;s+=f.L;f.r(0,f.L,y0,y1,0,M('k_hill',{em:1.0,uv:[u0,0,u1,1],max:3,lamp:31}));quad(f.P(f.L,y0,-.3),f.P(0,y0,-.3),f.P(0,y1,-.3),f.P(f.L,y1,-.3),GREY);f.flat(0,f.L,y1,-.3,0,RIM);f.flat(0,f.L,y0,-.3,0,DARK,true);
   const n=[2,5,2][i];for(let k=0;k<=n;k++){const x=.15+(f.L-.3)*k/n;beam(f.P(x,H-.5,-.7),f.P(x,y1-.3,-.35),.07,STEEL);beam(f.P(x,H-.5,-2.6),f.P(x,y1-1.6,-.35),.055,STEEL);beam(f.P(x,H-.1,-.1),f.P(x,y0,-.1),.06,STEEL);}
   beam(f.P(0,34.5,-.2),f.P(f.L,34.5,-.2),.06,STEEL);
   const m=[2,6,2][i];for(let k=0;k<m;k++){const x=(k+.5)*f.L/m;beam(f.P(x,y1,-.1),f.P(x+.25,y1+1.7,1.35),.035,STEEL);f.box(x-.02,x+.52,y1+1.62,y1+1.80,1.2,1.62,DARK,DARK,'u');f.flat(x-.02,x+.52,y1+1.62,1.2,1.62,LAMP,true);f.r(x+.02,x+.48,y1+1.60,y1+1.76,1.64,LAMP);}});
  quad(g[0].P(0,y0,-.3),g[0].P(0,y0,0),g[0].P(0,y1,0),g[0].P(0,y1,-.3),RIM);quad(g[2].P(g[2].L,y0,0),g[2].P(g[2].L,y0,-.3),g[2].P(g[2].L,y1,-.3),g[2].P(g[2].L,y1,0),RIM);
  CH.sign(3.0,4.9,34.45,35.35,.15,.45,'k_temp',1.4,{side:BLK});}
}
/* ===================== Karaoke-kan, two doors up Ekimae-dori ===================== */
const QP=rect(-34.1,-90.4,-18.35,-67.3); // .5 m proud of the survey walls, which stay behind it
function karaoke(){part('ke');const Fs=sides(QP),[S,E,N,W]=Fs,H=32.3,PW=M('white',{c:[.80,.79,.77]}),FR=M('white',{c:[.58,.57,.56]});
 E.r(0,E.L,4.2,H,0,PW);S.r(0,S.L,0,H,0,PW);[N,W].forEach(f=>f.r(0,f.L,0,H,0,CONC));
 for(let k=0;k<8;k++){const y=5.1+k*3.3;for(let i=0;i<6;i++){const l=lit(.12);E.r(2.6+i*3.2,4.5+i*3.2,y,y+1.9,.03,M(glassDay(),Object.assign({g:.45,max:9,win:1},l)));}for(let i=0;i<3;i++){const l=lit(.10);if(k>1)S.r(6.2+i*2.7,8.0+i*2.7,y,y+1.9,.03,M(glassDay(),Object.assign({g:.45,max:9,win:1},l)));}
  E.box(0,E.L,y-.42,y-.30,0,.05,FR,FR,'lr');}
 E.box(0,.5,0,4.2,-.4,.05,FR,FR,'t');shop(E,.5,9.6,0,3.0,3.0,'infood',{m:1.6,w:8,door:[4.2],em:1.1});E.sign(.4,9.8,3.05,4.2,.0,.45,'q_h',1.25,{side:DARK});E.box(9.6,10.1,0,4.2,-.4,.05,FR,FR,'t');shop(E,10.1,E.L-.5,0,3.0,3.0,'inconv',{m:1.6,w:8});E.r(9.8,E.L,3.0,4.2,0,FR);
 E.vert(.55,13.4,31.2,1.45,.5,.25,'q_v1',1.1);E.vert(.55,4.6,12.4,1.45,.5,.25,'q_v2',1.1);
 lid(QP,H,ROOF);roofEdge(QP,H,.5,FR);
 const f=new Fac(-26.4,-77.4,-19.2,-73.9),y0=33.4,y1=45.6;f.sign(0,f.L,y0,y1,-.2,.15,'q_roof',.52,{});quad(f.P(f.L,y0,-.2),f.P(0,y0,-.2),f.P(0,y1,-.2),f.P(f.L,y1,-.2),GREY);
 for(let k=0;k<=4;k++){const x=.3+k*(f.L-.6)/4;beam(f.P(x,H,-.35),f.P(x,y1-.4,-.35),.07,STEEL);beam(f.P(x,H,-3),f.P(x,y1-3,-.35),.06,STEEL);}
 [1.6,5.2].forEach(x=>{beam(f.P(x,y1,0),f.P(x+.3,y1+.9,1.3),.035,STEEL);f.box(x,x+.6,y1+.85,y1+1.02,1.1,1.5,LAMP,DARK,'');});}

/* ===================== the clock in the middle of the crossing ===================== */
function clock(){part('ck');const a=-.45,b=-11.2,W1=M('white',{c:[.90,.91,.92],em:.42,max:12}),R=.62;
 {const n=12,q=[];for(let i=0;i<n;i++){const t=-2*Math.PI*i/n;q.push([a+1.9*Math.cos(t),b+1.55*Math.sin(t)]);}sides(q.slice().reverse()).forEach(f=>f.r(0,f.L,0,.22,0,CONC));lid(q.slice().reverse(),.22,M('conc',{rep:[3,3],c:[.92,.94,.97]}));}
 const p=[[a-.33,b+.33],[a+.33,b+.33],[a+.33,b-.33],[a-.33,b-.33]];sides(p).forEach(f=>f.r(0,f.L,.2,1.85,0,W1));lid(p,1.85,W1);
 [[-.20,-.20],[.20,-.20],[.20,.20],[-.20,.20]].forEach(([x,z])=>{ // four legs: straight, then opening like a flower under the clock
  const s=Math.SQRT2*.5,P=[[1.85,.0],[5.0,.02],[5.7,.10],[6.5,.32],[7.2,.52],[7.7,.60],[8.85,.62]];const at=q=>[a+x+Math.sign(x)*q[1]*s*1.1,q[0],b+z+Math.sign(z)*q[1]*s*1.1];
  for(let i=0;i<P.length-1;i++)beam(at(P[i]),at(P[i+1]),i>4?.10:.105,W1);});
 // short comb of rods at the waist
 for(let i=0;i<16;i++){const t=i/16*2*Math.PI,x=a+.44*Math.cos(t),z=b+.44*Math.sin(t),h=.10*(i%3);beam([x,4.05-h,z],[x,5.05+h*1.4,z],.028,W1);}
 [4.25,4.85].forEach(y=>{for(let i=0;i<12;i++){const t=i/12*2*Math.PI,u=(i+1)/12*2*Math.PI;beam([a+.44*Math.cos(t),y,b+.44*Math.sin(t)],[a+.44*Math.cos(u),y,b+.44*Math.sin(u)],.03,W1);}});
 // basket of upright rods round the dials
 for(let i=0;i<36;i++){const t=(i+.5)/36*2*Math.PI,c=Math.cos(t),s=Math.sin(t),k=Math.min(Math.abs(c),Math.abs(s));const r=.80,lo=7.05+.25*Math.abs(Math.sin(t*2));const x=a+r*c,z=b+r*s;if(k<.50){beam([x,lo,z],[x,7.52,z],.024,W1);beam([x,8.62,z],[x,8.95,z],.024,W1);}else beam([x,lo,z],[x,8.95,z],.024,W1);}
 [7.30,8.80].forEach(y=>{for(let i=0;i<18;i++){const t=i/18*2*Math.PI,u=(i+1)/18*2*Math.PI;beam([a+.78*Math.cos(t),y,b+.78*Math.sin(t)],[a+.78*Math.cos(u),y,b+.78*Math.sin(u)],.032,W1);}});
 // four drums; the page hangs the running dials on them (FACE.dials)
 [[0,1],[1,0],[0,-1],[-1,0]].forEach(([nx,nz])=>{const c=[a+nx*.80,8.07,b+nz*.80],n=14,tx=nz,tz=-nx,P=(i,d,r)=>{const t=2*Math.PI*i/n;return[c[0]+tx*r*Math.cos(t)+nx*d,c[1]+r*Math.sin(t),c[2]+tz*r*Math.cos(t)+nz*d];};
  for(let i=0;i<n;i++){quad(P(i,-.16,.52),P(i,.05,.52),P(i+1,.05,.52),P(i+1,-.16,.52),W1);quad([c[0]+nx*.03,c[1],c[2]+nz*.03],P(i,.05,.52),P(i+1,.05,.52),[c[0]+nx*.03,c[1],c[2]+nz*.03],M('white',{c:[.97,.97,.95],em:.72,emD:.05,max:9}));}});
 // black and white posts on the island
 for(let i=0;i<8;i++){const t=(i+.5)/8*2*Math.PI,x=a+1.55*Math.cos(t),z=b+1.25*Math.sin(t);for(let k=0;k<4;k++)beam([x,.2+k*.22,z],[x,.42+k*.22,z],.045,k%2?WHITE:BLK);}}

/* ===================== north-east corner: the beer board, 2M Building behind it ===================== */
const AP=[[17.3,-38.4],[22.9,-33.1],[27.2,-33.1],[27.2,-45.9],[17.3,-45.9]],MP=rect(17.4,-56.7,27.1,-45.9);
function beer(){part('ne');const Fs=sides(AP),[CH,S,E,N,W]=Fs,H=14.1;
 const TI=M('a_tile',{rep:[2.4,2.4]}),FR=M('white',{c:[.46,.45,.45]}),DK=M('white',{c:[.16,.13,.13]});
 const win=(f,s,y,w,h,t)=>{f.box(s-.06,s+w+.06,y-.06,y+h+.06,0,.05,FR,FR,'u');f.r(s,s+w,y,y+h,.06,t||M(glassDay(),{n:'wn',em:.2,g:.5,max:9}));};
 CH.r(0,CH.L,3.2,H,0,TI);S.r(0,S.L,3.2,H,0,TI);W.r(0,W.L,3.2,H,0,TI);E.r(0,E.L,0,H,0,CONC);N.r(0,N.L,0,H,0,CONC);
 [W,CH,S].forEach(f=>f.box(0,f.L,H-.25,H+.05,-.3,.07,M('white',{c:[.78,.77,.76]}),FR,'u'));
 CH.sign(-.1,5.7,10.4,12.5,.02,.28,'a_3f',.62);CH.box(-.2,7.5,6.75,9.95,0,.38,BLK,DK,'');CH.r(-.05,7.35,7.0,9.75,.40,M('a_scr',{em:1.35,emD:.35,max:4}));
 win(CH,6.2,11.0,1.1,1.25);win(S,1.0,10.9,1.3,1.35,M('a_s1',{em:.75,emD:.05}));win(S,1.0,5.0,1.2,1.3,M('a_s2',{em:.55,emD:.05}));win(CH,6.1,5.0,1.1,1.3,M('a_s2',{em:.55,emD:.05}));win(CH,1.4,4.9,1.1,1.3);
 S.vert(3.9,6.6,10.0,.75,.28,.12,'a_s3',.95);
 CH.sign(5.0,CH.L+.135,3.0,4.55,.02,.34,'a_info',1.2,{m:{uv:[0,0,.40,1]}});S.sign(-.135,3.9,3.0,4.55,.02,.34,'a_info',1.2,{m:{uv:[.40,0,1,1]}});
 CH.sign(-.1,4.6,3.35,4.4,.02,.3,'a_coco',1.15);CH.sign(.1,4.4,2.62,3.0,.0,.55,'a_wel',1.0);
 shop(CH,.3,4.5,0,2.6,2.6,'infood',{m:1.2,w:6,door:[3.2]});shop(CH,5.1,CH.L-.25,0,2.9,2.4,'indrug',{m:1.2,w:4,bare:1,em:1.15});shop(S,.25,2.9,0,2.9,2.4,'indrug',{m:1.2,w:5,bare:1,em:1.15,door:[1.5]});
 [[CH,0,.3],[CH,4.5,5.1],[CH,CH.L-.25,CH.L],[S,0,.25],[S,2.9,S.L]].forEach(([f,a,b])=>f.box(a,b,0,3.2,-.4,.03,TI,TI,'t'));CH.r(0,CH.L,2.6,3.2,.0,TI);S.r(0,S.L,2.9,3.2,0,TI);
 shop(W,.4,W.L-.4,0,2.7,2.4,'infood',{m:1.3,w:6});W.r(0,W.L,2.7,3.2,0,TI);W.box(0,.4,0,2.7,-.4,.03,TI,TI,'t');W.box(W.L-.4,W.L,0,2.7,-.4,.03,TI,TI,'t');
 W.sign(.3,4.2,3.3,4.3,.02,.3,'a_coco',1.1);[1,4.2].forEach(s=>[5.2,8.2,11].forEach(y=>win(W,s,y,1.5,1.4)));
 lid(AP,H-.3,ROOF);
 // corrugated wall of neon tubes: front, and a narrow wing folded back on each side
 const A=[17.75,-40.25],B=[24.4,-33.85],fr=new Fac(...A,...B),wl=new Fac(17.45,-41.9,...A),wr=new Fac(...B,25.75,-33.0),y0=14.75,yr=18.75;
 [[wl,29.6,29.8,[0,.14]],[fr,29.8,29.9,[.10,.90]],[wr,29.9,30.3,[.86,1]]].forEach(([f,ya,yb,u])=>{const n=f===fr?4:1,ys=t=>ya+(yb-ya)*t;
  for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,ua=u[0]+(u[1]-u[0])*t0,ub=u[0]+(u[1]-u[0])*t1;
   for(let j=0;j<3;j++){const v0=j/3,v1=(j+1)/3,q=(t,v)=>f.P(f.L*t,yr+(ys(t)-yr)*v,0);quad(q(t0,v0),q(t1,v0),q(t1,v1),q(t0,v1),M('a_yel',{em:1.12,emD:.10,uv:[ua,v0,ub,v1],max:9}));}
   f.r(f.L*t0,f.L*t1,y0,yr,.12,M('a_red',{em:1.08,emD:.10,uv:[ua,0,ub,1],max:9}));}
  f.flat(0,f.L,yr,0,.12,DK);f.flat(0,f.L,y0,-.4,.12,DK,true);
  const g=[f.P(f.L,y0,-.4),f.P(0,y0,-.4),f.P(0,ya,-.4),f.P(f.L,yb,-.4)];quad(...g,GREY);quad(f.P(0,ya,0),f.P(f.L,yb,0),f.P(f.L,yb,-.4),f.P(0,ya,-.4),RIM);});
 quad(wl.P(0,y0,-.4),wl.P(0,y0,.12),wl.P(0,29.6,.0),wl.P(0,29.6,-.4),DK);quad(wr.P(wr.L,y0,.12),wr.P(wr.L,y0,-.4),wr.P(wr.L,30.3,-.4),wr.P(wr.L,30.3,0),DK);
 for(let k=0;k<=6;k++){const x=.4+k*(fr.L-.8)/6;beam(fr.P(x,H-.3,-.6),fr.P(x,29,-.55),.08,STEEL);beam(fr.P(x,H-.3,-3.4),fr.P(x,27,-.55),.07,STEEL);beam(fr.P(x,H-.1,-.1),fr.P(x,y0,-.1),.06,DK);}
 // the can stands in front of it, leaning a little to the right
 {const cx=4.95,cy=25.75,hh=6.8,hw=3.1,t=-.10,d=.75,R=(u,v)=>{const x=u*hw,y=v*hh;return[cx+x*Math.cos(t)-y*Math.sin(t),cy+x*Math.sin(t)+y*Math.cos(t)];};
  const V=[[-1,.86],[-.975,.92],[-.94,1],[.90,1],[.945,.93],[.965,.90],[1,.90]],k=[];for(let i=0;i<V.length-1;i++)k.push([V[i],V[i+1]]);
  const CA=M('white',{c:[.52,.55,.62],em:.3}),pt=(u,v,dd)=>{const q=R(u,v);return fr.P(q[0],q[1],dd);};
  k.forEach(([p,q])=>{const n=q[0]-p[0]>1?3:1;for(let i=0;i<n;i++){const v0=p[0]+(q[0]-p[0])*i/n,v1=p[0]+(q[0]-p[0])*(i+1)/n,w0=p[1]+(q[1]-p[1])*i/n,w1=p[1]+(q[1]-p[1])*(i+1)/n,m=2;
   for(let j=0;j<m;j++){const a=-1+2*j/m,b=a+2/m;quad(pt(a*w0,v0,d),pt(b*w0,v0,d),pt(b*w1,v1,d),pt(a*w1,v1,d),M('a_can',{em:1.12,emD:.12,uv:[.5+a*w0*.5,.5+v0*.5,.5+b*w0*.5,.5+v1*.5],max:9}));}
   quad(pt(-w0,v0,.15),pt(-w0,v0,d),pt(-w1,v1,d),pt(-w1,v1,.15),CA);quad(pt(w0,v0,d),pt(w0,v0,.15),pt(w1,v1,.15),pt(w1,v1,d),CA);}});
  quad(pt(-.86,-1,.15),pt(.86,-1,.15),pt(.86,-1,d),pt(-.86,-1,d),CA);quad(pt(-.90,1,d),pt(.90,1,d),pt(.90,1,.15),pt(-.90,1,.15),CA);}
 // tall pale board of the hall round the corner, hung in the gap
 {const f=new Fac(27.25,-32.75,29.05,-32.75);f.sign(0,f.L,7.6,21.6,-.45,.0,'a_vegas',1.12,{back:1});}
}
function twoM(){part('ne');const Fs=sides(MP),[S,E,N,W]=Fs,H=32.1,RB=M('white',{c:[.44,.24,.20]}),DK=M('white',{c:[.20,.17,.17]});
 S.r(0,S.L,14,H,0,DK);E.r(0,E.L,0,H,0,CONC);N.r(0,N.L,0,H,0,CONC);W.r(0,W.L,3.4,H,0,RB);
 for(let k=0;k<8;k++){const y=4.6+k*3.35;for(let i=0;i<2;i++){const l=lit(.45);W.r(1.0+i*3.2,3.6+i*3.2,y,y+1.7,.03,M(glassDay(),Object.assign({g:.45,max:9,win:1},l)));}W.box(0,W.L,y-.6,y-.5,0,.06,DK,DK,'lr');}
 shop(W,.3,W.L-.3,0,2.9,2.6,'indrug',{m:1.4,w:6,door:[4.5]});W.r(0,W.L,2.9,3.4,.0,DK);W.box(0,.3,0,2.9,-.3,.05,DK,DK,'t');W.box(W.L-.3,W.L,0,2.9,-.3,.05,DK,DK,'t');
 W.vert(W.L-1.0,4.2,32.2,1.45,.45,.2,'a_2m',1.1);W.vert(2.0,4.2,15.8,1.3,.4,.2,'a_8m',1.1);
 lid(MP,H,ROOF);
 // black plinth and the white box board on the roof with its frame, lamps along the top edge and down the west edge
 const y0=35.4,y1=46.6,P=rect(17.2,-55.6,27.1,-46.1);{const p=off(P,-.5);sides(p).forEach((f,i)=>f.r(0,f.L,H,y0,0,BLK));}
 const [bs,be,bn,bw]=sides(P);bs.r(0,bs.L,y0,y1,0,M('a_samty',{em:1.02,max:4,lamp:33}));bw.r(0,bw.L,y0,y1,0,M('a_samtw',{em:.62,max:4,lamp:33}));
 [bs,bw].forEach(f=>{quad(f.P(f.L,y0,-.35),f.P(0,y0,-.35),f.P(0,y1,-.35),f.P(f.L,y1,-.35),GREY);f.flat(0,f.L,y1,-.35,0,RIM);f.flat(0,f.L,y0,-.35,0,DARK,true);
  for(let k=0;k<5;k++){const x=(k+.5)*f.L/5;beam(f.P(x,y1,0),f.P(x,y1+.8,1.3),.035,STEEL);f.box(x-.28,x+.28,y1+.72,y1+.92,1.1,1.5,LAMP,DARK,'');}});
 quad(bs.P(bs.L,y0,0),bs.P(bs.L,y0,-.35),bs.P(bs.L,y1,-.35),bs.P(bs.L,y1,0),RIM);quad(bw.P(0,y0,-.35),bw.P(0,y0,0),bw.P(0,y1,0),bw.P(0,y1,-.35),RIM);
 for(let k=0;k<6;k++){const y=y0+.7+k*1.95,q=bw.P(bw.L,y,0),r=[q[0]-1.35,y+.35,q[2]+.05];beam(q,r,.035,STEEL);const f=new Fac(r[0]-.25,r[2]+.2,r[0]+.25,r[2]+.2);f.box(0,.5,y+.25,y+.45,-.4,0,LAMP,DARK,'');}
 // the open side: posts, rails and braces
 for(let i=0;i<=4;i++){const x=26.7,z=-55.3+i*2.25;beam([x,H,z],[x,y1-.2,z],.07,STEEL);if(i<4)for(let j=0;j<4;j++)beam([x,y0+j*2.75,z],[x,y0+(j+1)*2.75,z+2.25],.045,STEEL);}
 for(let j=0;j<=4;j++){const y=y0+j*2.75;beam([26.7,y,-55.3],[26.7,y,-46.3],.055,STEEL);beam([17.8,y,-55.3],[26.7,y,-55.3],.055,STEEL);}
}
/* ===================== Hokusei Building: brown brick, four ribbons of windows ===================== */
const HP=rect(28.1,-56.8,55.6,-32.75);
function hokusei(){part('ne');const Fs=sides(HP),[S,E,N,W]=Fs,H=25.3,L=S.L,BR=M('h_brick',{rep:[3.2,2.4],em:.34}),DK=M('white',{c:[.17,.15,.14]});
 const rows=[[8.9,11.1],[12.95,15.25],[17.05,19.35],[20.85,23.1]],x0=.75,x1=26.6;
 S.r(0,x0,6.1,H,0,BR);S.r(x1,L,6.1,H,0,BR);let y=6.1;rows.concat([[H,H]]).forEach(r=>{S.r(x0,x1,y,r[0],0,BR);y=r[1];});
 rows.forEach((r,k)=>{const a=k?x0:4.6,n=k?7:6,w=(x1-a)/n;if(!k)S.r(x0,a,r[0],r[1],0,BR);
  S.flat(a,x1,r[0],-.16,0,DK);S.flat(a,x1,r[1],-.16,0,DK,true);quad(S.P(a,r[0],0),S.P(a,r[0],-.16),S.P(a,r[1],-.16),S.P(a,r[1],0),DK);quad(S.P(x1,r[0],-.16),S.P(x1,r[0],0),S.P(x1,r[1],0),S.P(x1,r[1],-.16),DK);
  for(let i=0;i<n;i++){const on=rnd()<[.55,.75,.95,.95][k];S.r(a+i*w,a+(i+1)*w,r[0],r[1],-.16,M('h_wd'+(i%2),{n:on?'h_wl'+Math.floor(rnd()*3):'h_wn',em:on?.50+rnd()*.16:.45,g:.42,max:9}));}});
 S.box(0,L,H-.02,H+.28,-.3,.10,M('white',{c:[.58,.42,.33]}),DK,'');
 for(let i=0;i<=14;i++)beam(S.P(.3+i*(L-.6)/14,H+.2,-.2),S.P(.3+i*(L-.6)/14,H+1.2,-.2),.03,STEEL);[.75,1.2].forEach(h=>beam(S.P(.3,H+h,-.2),S.P(L-.3,H+h,-.2),.03,STEEL));
 // hall of the building at the west end
 S.box(0,.4,0,6.1,-.6,.02,BR,BR,'t');S.r(.4,4.4,4.9,6.1,0,BR);S.sign(.45,4.35,4.75,5.55,-.05,.10,'h_name',.55,{side:DK});
 S.r(.4,4.4,0,4.75,-4.2,M('indim',{em:1.05,emD:.4,max:9}));S.flat(.4,4.4,.05,-4.2,0,M('floor',{rep:[1.5,1.5],em:.5}));S.flat(.4,4.4,4.75,-4.2,0,M('ceil',{rep:[4,4.2],em:.95,emD:.3}),true);
 quad(S.P(.41,0,0),S.P(.41,0,-4.2),S.P(.41,4.75,-4.2),S.P(.41,4.75,0),M('white',{c:[.78,.70,.52],em:.62,emD:.1}));quad(S.P(4.39,0,-4.2),S.P(4.39,0,0),S.P(4.39,4.75,0),S.P(4.39,4.75,-4.2),M('white',{c:[.78,.70,.52],em:.62,emD:.1}));
 S.sign(-.55,3.9,7.35,12.45,.05,.42,'h_yel',1.15,{side:DARK});
 {const P=[[-.62,7.28],[3.97,7.28],[3.97,12.52],[-.62,12.52]];P.forEach((p,i)=>{const q=P[(i+1)%4],n=Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/.38);for(let k=0;k<n;k++){const x=p[0]+(q[0]-p[0])*k/n,v=p[1]+(q[1]-p[1])*k/n;S.r(x-.07,x+.07,v-.07,v+.07,.46,M('white',{c:k%2?[1,.35,.30]:[1,.92,.70],em:1.6,emD:.3}));}});}
 // sushi shop
 S.box(4.4,5.6,0,6.1,-.6,.02,BR,BR,'t');S.sign(5.6,12.6,4.0,5.95,.0,.40,'h_s1',1.12);S.sign(12.7,22.2,4.0,5.95,.0,.40,'h_s2',1.1);S.sign(22.3,L-.1,4.0,5.95,.0,.40,'h_s1',1.12);S.r(5.6,L,5.9,6.1,0,BR);
 [[6.4,11.8],[13.6,17.6],[19.0,25.4]].forEach(q=>S.box(q[0],q[1],6.15,7.0,-.02,.06,M('white',{c:[.62,.60,.56],em:.25}),DK,'u'));
 shop(S,5.6,12.2,.25,3.9,2.8,'indim',{m:1.6,w:6,post:[5.8],pw:1.1,em:1.15});S.box(12.2,13.0,0,4,-.4,.03,BR,BR,'t');shop(S,13.0,17.9,0,3.9,3.0,'infood',{m:1.2,w:6,door:[15.4],em:1.15});S.box(17.9,18.7,0,4,-.4,.03,BR,BR,'t');shop(S,18.7,26.6,.25,3.9,2.8,'infood',{m:1.6,w:6,em:1.15});S.r(5.6,12.2,0,.25,0,BR);S.r(18.7,26.6,0,.25,0,BR);S.box(26.6,L,0,4,-.4,.03,BR,BR,'t');
 S.vert(L-.35,6.9,13.3,1.35,.42,.25,'h_sv',1.12);S.vert(L-.35,4.9,6.6,1.35,.42,.25,'h_24',1.15);
 // sides, back, roof
 [E,N].forEach(f=>f.r(0,f.L,0,H,0,M('backwin',{rep:[5,3.4],n:'backwinn',em:.45,c:[.80,.68,.60]})));W.r(0,W.L,0,H,0,CONC);[E,N,W].forEach(f=>f.box(0,f.L,H-.02,H+.28,-.3,.05,DK,DK,'u'));
 lid(HP,H,ROOF);boxOn(rect(28.4,-56,34,-43.6),H,32,WHITE);boxOn(rect(37,-52.4,50,-48.2),H,27.2,GREY);boxOn(rect(51.3,-55.6,53.7,-50.9),H,27,STEEL,STEEL);
 beam([31,32,-45],[31,37,-45],.05,STEEL);beam([33,32,-45.4],[33,35.6,-45.4],.04,STEEL);}
// signs of the houses further up Ekimae-dori, hung on their survey walls
function upstreet(){part('ne');const f=new Fac(17.1,-88.4,17.55,-68.1);f.vert(f.L-1.1,5.6,31.5,1.45,.45,.12,'a_3s',1.08);f.vert(f.L-4.6,5.4,27,1.35,.4,.12,'a_2m',.98);f.vert(f.L-11,5.4,19,1.3,.4,.12,'a_8m',.98);const g=new Fac(17.0,-92.6,17.0,-88.5);g.vert(2.6,6,30,1.4,.4,.12,'a_3s',.98);}
/* ===================== New Hokusei Building, KITAKO S4, Toyoko Inn (east of Hokusei) ===================== */
const NP=rect(56.25,-56.7,73.45,-32.95),KT=rect(73.85,-56.8,82.4,-33.0),TY=rect(85.3,-56.4,117.8,-33.6);
// a tall window with a round head: the wall left and right of it up to the top of the arch
function archWall(f,s0,s1,y0,yA,yT,d,m,rim2){const r=(s1-s0)/2,c=(s0+s1)/2,rise=r*.42,n=10;for(let i=0;i<n;i++){const a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+1)/n,h=x=>yA-rise*(1-Math.sqrt(Math.max(0,1-((x-c)/r)**2)));
  quad(f.P(a,h(a),0),f.P(b,h(b),0),f.P(b,yT,0),f.P(a,yT,0),m);quad(f.P(a,h(a),d),f.P(b,h(b),d),f.P(b,h(b),0),f.P(a,h(a),0),rim2);}
 quad(f.P(s0,y0,0),f.P(s0,y0,d),f.P(s0,yA-rise,d),f.P(s0,yA-rise,0),rim2);quad(f.P(s1,y0,d),f.P(s1,y0,0),f.P(s1,yA-rise,0),f.P(s1,yA-rise,d),rim2);}
function newHokusei(){part('nh');const Fs=sides(NP),[S,E,N,W]=Fs,H=35.2,L=S.L,BR=M('d_brick',{rep:[3.2,2.4],c:[.94,.96,1.06],em:.38}),DK=M('white',{c:[.17,.15,.14]}),PIP=M('white',{c:[.80,.78,.72],em:.2});
 const g0=4.05,g1=8.65,gb=3.5;
 S.r(0,g0,5.3,31.7,0,BR).r(g1,L,8.5,31.7,0,BR);archWall(S,g0,g1,gb,30.5,31.7,-.35,BR,DK);
 S.r(0,1.3,31.7,H,0,BR).r(15.9,L,31.7,H,0,BR).r(1.3,15.9,33.7,H,0,BR);S.r(1.3,15.9,31.7,33.7,-.12,M('d_otw',{em:.62,emD:.05,g:.3,max:5}));S.box(1.0,16.2,31.55,31.72,-.1,.28,DK,DK,'');S.flat(1.3,15.9,33.7,-.12,0,DK,true);
 S.box(0,L,H-.02,H+.22,-.3,.08,M('white',{c:[.66,.50,.33]}),DK,'');
 // the glass column, floor by floor, with what hangs behind it
 {const d=-.35,G=(y0,y1,em,o)=>S.r(g0,g1,y0,y1,d,M('wd1',Object.assign({uv:[0,0,1,.5],n:'wn',em,g:.5,max:9},o||{}))),P=(s0,s1,y0,y1,t,em)=>S.r(s0,s1,y0,y1,d+.05,M(t,{em,emD:.10,g:.25,max:4}));
  G(gb,30.5,.10);S.r(g0,g1,3.5,5.1,d+.03,M('infood',{em:.55,emD:.1,max:9}));
  P(g0+.1,g1-.1,24.8,26.9,'d_yaki',.75);[[23.9,24.2],[19.3,19.6]].forEach(q=>S.r(g0+.1,g1-.1,q[0],q[1],d+.05,M('white',{c:[.92,1,.98],em:1.5,emD:.1})));S.r(g0+.1,g1-.1,19.9,23.2,d+.04,M('white',{c:[.52,.56,.56],em:.5,emD:.04,g:.3}));
  P(5.25,g1-.1,14.9,18.5,'d_ladder',.8);P(5.35,g1-.1,8.8,14.4,'d_yel',1.0);P(4.2,g1-.05,5.2,7.9,'d_850',1.15);
  for(let i=0;i<=4;i++){const x=g0+(g1-g0)*i/4;S.box(x-.035,x+.035,gb,i%4?(i===2?30.5:30.1):29.5,d,d+.10,DK,DK,'tu');}for(let y=5;y<30;y+=1.34)S.box(g0,g1,y-.03,y+.03,d,d+.10,DK,DK,'lr');}
 [[3.55,0],[9.05,0]].forEach(([s])=>{S.box(s-.14,s+.14,3.4,18.0,.02,.22,PIP,PIP,'');S.box(s-.14,s+.14,23.4,30.0,.02,.22,PIP,PIP,'');});S.r(3.35,3.75,18.4,23.0,.03,M('d_nhv',{em:.25,max:5}));
 // signs on the brick
 S.sign(9.4,15.4,28.6,31.0,.02,.38,'d_ot',.95,{side:DARK});S.sign(9.6,16.4,11.4,25.0,.02,.22,'d_gin',.95);
 for(let i=0;i<9;i++){const x=9.8+i*.8;[[25.6,1],[10.8,0]].forEach(([y,up])=>{beam(S.P(x,y,0),S.P(x,y+(up?.3:-.3),.8),.02,STEEL);S.box(x-.10,x+.10,y+(up?.2:-.4),y+(up?.34:-.26),.7,.92,LAMP,STEEL,'');});}
 S.sign(.05,3.3,6.7,9.3,.02,.24,'d_tab',1.15);S.sign(.15,3.3,5.35,6.5,.02,.20,'d_nhk',.8);
 // red shop, entrance hall
 S.sign(10.0,L-.05,3.5,8.45,.0,.22,'d_koku',.72,{side:M('white',{c:[.50,.06,.10]})});S.r(10.0,L,0,3.5,.05,M('d_red1',{em:.85,emD:.12,max:4}));S.r(g1,10.0,0,8.5,0,BR);
 S.box(0,.35,0,5.3,-.5,.02,BR,BR,'t');S.box(3.2,g0,0,5.3,-.5,.02,BR,BR,'t');S.r(.35,3.2,4.0,5.3,0,BR);shop(S,.35,3.2,0,4.0,3.0,'indim',{m:1.4,w:4,em:1.2});shop(S,g0,g1,0,gb,3.4,'indim',{m:1.15,w:5,em:1.1,door:[6.4]});
 // dark sleeve of lit names at the joint to KITAKO
 S.vert(L-.12,5.2,32.6,.95,.34,.10,'d_vb',1.0);
 [E,N].forEach(f=>f.r(0,f.L,0,H,0,M('backwin',{rep:[5,3.4],n:'backwinn',em:.45,c:[.84,.68,.50]})));W.r(0,W.L,0,H,0,M('white',{c:[.50,.37,.25],max:6,em:.3}));[E,N,W].forEach(f=>f.box(0,f.L,H-.02,H+.22,-.3,.04,DK,DK,'u'));
 lid(NP,H,ROOF);const PH=M('white',{c:[.60,.44,.29],max:6,em:.4});boxOn(rect(56.6,-56.2,66.3,-40.9),H,43.3,PH);boxOn(rect(67.8,-55.4,72.8,-46),H,38.4,PH);
 [[58.5,-42,50],[60.3,-42.6,49],[62.2,-42,47.5],[64.8,-43,48]].forEach(([x,z,y])=>{beam([x,43.2,z],[x,y,z],.06,STEEL);beam([x+.35,y-3.6,z],[x+.35,y-1.2,z],.16,RIM);beam([x-.35,y-4.2,z+.2],[x-.35,y-2.2,z+.2],.16,RIM);});}
function kitako(){part('nh');const Fs=sides(KT),[S,E,N,W]=Fs,H=38.5,L=S.L,FR=M('white',{c:[.80,.80,.78],em:.42,max:5}),DK=M('white',{c:[.20,.20,.21]});
 const g0=1.05,g1=7.55,gb=4.5,cw=(g1-g0)/6,rh=1.30;
 S.r(0,g0,3.3,H,0,FR).r(g1,L,3.3,H,0,FR).r(g0,g1,3.3,gb,0,FR);archWall(S,g0,g1,gb,37.0,H,-.22,FR,M('white',{c:[.52,.51,.49]}));
 S.r(g0,g1,gb,37.0,-.22,M('d_gd',{rep:[cw,rh],n:'d_gn',em:.9,g:.5}));
 const P=(c0,c1,r0,r1,t,em,o)=>S.r(g0+c0*cw+.03,g0+c1*cw-.03,gb+r0*rh+.03,gb+r1*rh-.03,-.19,M(t,Object.assign({em,emD:.10,g:.2,max:4},o||{})));
 P(0,6,0,2,'d_kar2',1.0);P(0,5,3,5,'d_pic',.95);P(0,6,6,8,'d_kar',1.0);P(0,5,12,14,'d_shi',.95);P(0,1,8,10.9,'white',.9,{c:[.50,.66,.96]});
 [[1,11],[3,16],[2,22],[4,20],[0,18],[5,23]].forEach(([c,r])=>P(c,c+1,r,r+1,'white',.5,{c:[.86,.80,.62]}));P(0,3,14.2,14.6,'white',1.5,{c:[.9,1,1]});
 // name over the entrance, red doorway
 S.r(0,L,3.1,3.3,0,FR);S.sign(2.1,6.4,3.45,4.2,.02,.10,'d_ks4',1.15,{side:DK});S.box(0,1.2,0,3.1,-.5,.02,FR,FR,'t');S.box(L-1.2,L,0,3.1,-.5,.02,FR,FR,'t');shop(S,1.2,3.9,0,3.1,2.6,'indim',{m:1.3,w:4,em:.9});S.box(3.9,4.1,0,3.1,-.4,.02,FR,FR,'t');
 shop(S,4.1,L-1.2,0,3.1,2.6,'indim',{m:1.5,w:4,em:1.1,frame:M('white',{c:[.70,.10,.12]}),door:[5.7]});
 S.vert(L-.12,5.0,26.5,.80,.30,.10,'d_vw',1.05);S.box(L-.45,L-.1,26.5,37,.05,.5,DK,DK,'');
 [E,N].forEach(f=>f.r(0,f.L,0,H,0,M('backwin',{rep:[5,3.4],n:'backwinn',em:.45,c:[.80,.80,.80]})));W.r(0,W.L,0,H,0,CONC);roofEdge(KT,H,.3,GREY);lid(KT,H,ROOF);
 // slatted box with the name on the roof
 {const p=rect(74.0,-35.6,82.3,-33.1),F=sides(p);F[0].r(0,F[0].L,H+.6,42.6,0,M('d_kit',{n:'d_kitn',em:1.3,max:5}));[F[1],F[3]].forEach(f=>f.r(0,f.L,H+.6,42.6,0,M('d_kit',{uv:[0,0,.1,1],n:'d_kitn',em:.5,max:5})));F[2].r(0,F[2].L,H+.6,42.6,0,GREY);lid(p,42.6,GREY);for(let i=0;i<5;i++)beam([74.3+i*1.9,H-.1,-34],[74.3+i*1.9,H+.7,-34],.08,STEEL);}
 boxOn(rect(75.6,-54.5,81,-42),H,41,WHITE);}
function toyoko(){part('nh');const Fs=sides(TY),[S,E,N,W]=Fs,H=45.4,L=S.L,CR=M('white',{c:[.86,.82,.75],max:5,em:.3}),WT=M('white',{c:[.93,.91,.87],max:6,em:.34}),BN=M('white',{c:[.62,.50,.43],max:5,em:.30}),LO=M('white',{c:[.64,.60,.54],max:5}),TN=M('white',{c:[.78,.71,.62],max:5,em:.34});
 const x0=3.6,x1=L-1.2,nb=8,bw=(x1-x0)/nb,fh=3.14,y1=4.6;
 const C=k=>k<2?'l':k<10?'t':'u';
 // thirteen hotel floors, eight rooms wide
 for(let k=0;k<13;k++){const y=y1+k*fh,c=C(k);for(let i=0;i<nb;i++){const on=rnd()<.40;S.r(x0+i*bw,x0+(i+1)*bw,y,y+fh,0,M('d_b'+c+'d',{n:'d_b'+c+(on?'l':'n'),em:.46,max:9}));}}
 [[2,.42],[10,.5],[13,.35],[0,.25]].forEach(([k,h])=>S.box(x0-.1,L+.1,y1+k*fh-h/2,y1+k*fh+h/2,-.1,.22,WT,WT,''));
 S.r(x1,L,y1,H,0,TN);
 // the balconies of the escape stair at the west corner: brown fronts that stand out at an angle
 S.r(0,x0,0,H,-1.5,TN);quad(S.P(x0,0,-1.5),S.P(x0,0,0),S.P(x0,H,0),S.P(x0,H,-1.5),TN);
 for(let k=0;k<14;k++){const y=3.3+k*3.05,p=[[0,-1.4],[.15,-.15],[1.9,.35],[x0,.05]];for(let j=0;j<3;j++){const a=p[j],b=p[j+1];quad(S.P(a[0],y,a[1]),S.P(b[0],y,b[1]),S.P(b[0],y+1.15,b[1]),S.P(a[0],y+1.15,a[1]),BN);quad(S.P(a[0],y+1.15,a[1]+.02),S.P(b[0],y+1.15,b[1]+.02),S.P(b[0],y+1.30,b[1]+.02),S.P(a[0],y+1.30,a[1]+.02),WT);}
  quad(S.P(0,y,-1.5),S.P(x0,y,-1.5),S.P(x0,y,.05),S.P(0,y,-.1),LO);}
 // east corner: the same brown strips, names in a tall board
 E.r(0,E.L,0,H,0,TN);for(let k=0;k<13;k++){const y=6.2+k*3.05;E.box(.3,3.4,y,y+1.15,0,.8,BN,WT,'');for(let i=0;i<3;i++){const s=5+i*4.4;E.r(s,s+1.5,y-.2,y+1.3,.02,M('wd1',Object.assign({g:.4,max:9},lit(.35))));}}
 S.vert(L+.15,9.5,36,1.25,.4,.25,'d_tv',1.15);S.vert(L-1.0,5.2,14.0,.95,.35,.25,'d_tv2',1.1);
 // street floor
 S.r(x0,L,4.0,y1,0,LO);S.box(x0,x0+1.2,0,4,-.5,.02,LO,LO,'t');shop(S,x0+1.2,13,.3,4.0,3.2,'indim',{m:2.0,w:6,em:1.05});S.box(13,14.2,0,4,-.5,.02,LO,LO,'t');shop(S,14.2,21.5,0,4.0,3.6,'infood',{m:1.9,w:8,em:1.05,door:[17.8]});S.box(21.5,22.7,0,4,-.5,.02,LO,LO,'t');shop(S,22.7,L-.8,.3,4.0,3.2,'indim',{m:2.0,w:6,em:1.0});S.box(L-.8,L,0,4,-.5,.02,LO,LO,'t');S.r(x0+1.2,13,0,.3,0,LO);S.r(22.7,L-.8,0,.3,0,LO);
 S.box(13.6,22.2,4.04,4.34,0,1.2,WT,WT,'');S.flat(13.8,22,4.03,.1,1.1,M('white',{c:[1,.92,.76],em:1.2,emD:.3}),true);
 // dark blue hoarding in front of the stair
 {const p=rect(83.1,-34.0,89.4,-32.9),F=sides(p);F.forEach((f,i)=>f.r(0,f.L,0,5.0,0,i?LO:WT));F[0].r(.3,F[0].L-.3,.5,4.6,.03,M('white',{c:[.09,.13,.26],max:6}));lid(p,5.0,GREY);}
 [N,W].forEach(f=>f.r(0,f.L,0,H,0,M('backwin',{rep:[5,3.4],n:'backwinn',em:.45,c:[.88,.80,.72]})));lid(TY,H,ROOF);
 // the big name on the roof, on all four sides of the lift house
 {const p=rect(85.4,-50,117.7,-33.65),F=sides(p),y0=H+.1,yT=53.4;F[0].r(0,F[0].L,y0,yT,0,M('d_ty',{n:'d_tyn',em:1.05,max:5}));[F[1],F[3]].forEach(f=>f.r(0,f.L,y0,yT,0,M('d_tyw',{n:'d_tywn',em:1.15,max:5})));F[2].r(0,F[2].L,y0,yT,0,GREY);lid(p,yT-.3,ROOF);}}
keiai();karaoke();clock();beer();twoM();hokusei();upstreet();newHokusei();kitako();toyoko();
return[KP,QP,AP,MP,HP,NP,KT,TY];};
