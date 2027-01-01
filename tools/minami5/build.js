'use strict';
/* The five buildings round the crossing Minami-5 x Ekimae-dori, measured from アニキ's night photos of 2026-12-31 and
   dated Street View (README.md). a = metres east, b = metres south of the Susukino crossing, y up.
     python3 tools/minami5/atlas.py ; node tools/minami5/build.js ; python3 tools/minami5/ground.py
   writes dist/underground/minami5/face.bin.gz (+ ground.raw/json for ground.py). RAYS=32 for a quick look, 160 for the final one. */
const path=require('path'),fs=require('fs');
const E=require('./engine.js');E.useAtlas(path.join(__dirname,'atlas.json'));
const {setPart,M,quad,quadUV,Fac,beam,sides,off,lid,ring,shop,live,rnd,pick,WHITE,RIM,DARK,BLK,GREY,STEEL,ROOF,CONC,glassDay}=E;
const OUTDIR=path.join(__dirname,'../../dist/underground/minami5');
const lamp=(c,em,emD)=>M('white',{c,em,emD:emD===undefined?em*.35:emD,max:9});
const OUT={
 nanko:[[-14.1,93.8],[-34.8,93.7],[-34.9,100.8],[-36.2,100.9],[-36.2,120.7],[-17.9,120.8],[-14.1,117.4]],
 kikura:[[-14.3,79.3],[-36.7,79.4],[-36.6,90],[-35.7,90.1],[-35.7,93.8],[-14.2,93.6]],
 prince:[[-15.8,142.2],[-24.1,142.2],[-24.2,173.8],[-12.8,173.8],[-12.7,145.7]],
 round1:[[46.3,142.6],[18.5,142.5],[13.5,149.8],[13.3,183.7],[36.7,183.9],[36.8,164.8],[46.2,164.9]],
 mimatsu:[[37.3,78.5],[20.3,78.5],[20.3,85.9],[13.3,86],[13.3,99.7],[18.8,99.7],[18.7,100.6],[37.3,100.6]]};
// wall with rectangular holes: strips between the holes; h = [s0,s1,y0,y1]
function holes(f,s0,s1,y0,y1,d,m,H){const ys=[...new Set([y0,y1,...H.flatMap(h=>[h[2],h[3]])])].filter(y=>y>=y0&&y<=y1).sort((a,b)=>a-b);
 for(let i=0;i<ys.length-1;i++){const lo=ys[i],hi=ys[i+1];if(hi-lo<.01)continue;const row=H.filter(h=>h[2]<=lo+.001&&h[3]>=hi-.001).sort((a,b)=>a[0]-b[0]);let s=s0;
  row.concat([[s1,s1]]).forEach(h=>{if(h[0]-s>.01)f.r(s,h[0],lo,hi,d,m.rep?Object.assign({},m,{ou:s,ov:lo}):m);s=h[1];});}}
function reveal(f,h,d0,d1,m,no){no=no||'';const[a,b,y,Y]=h,P=(s,q,d)=>f.P(s,q,d);
 if(!no.includes('l'))quad(P(a,y,d1),P(a,y,d0),P(a,Y,d0),P(a,Y,d1),m);if(!no.includes('r'))quad(P(b,y,d0),P(b,y,d1),P(b,Y,d1),P(b,Y,d0),m);
 if(!no.includes('u'))quad(P(a,y,d1),P(b,y,d1),P(b,y,d0),P(a,y,d0),m);if(!no.includes('t'))quad(P(a,Y,d0),P(b,Y,d0),P(b,Y,d1),P(a,Y,d1),m);}

function nanko(){setPart('nanko');
 const [N,W1,W2,W3,S,C,E1]=sides(OUT.nanko),H=29.7,B=k=>[4.9,8.0,10.95,14.1,17.4,20.4,23.4,26.7][k],HW=1.75,FR=M('white',{c:[.27,.23,.21]}),PAN=M('nk_span',{rep:[3.37,1.37],max:4}),LOW=M('conc',{rep:[4,4],c:[1,.97,.92]}),BLU=M('white',{c:[.12,.42,.72],g:.35,em:.42});
 // windows in bands with pale panels between, dark uprights in front of both
 const band=(f,s0,s1,bays,blue)=>{const q=(s1-s0)/bays;
  for(let k=0;k<8;k++){const y=B(k),Y=y+HW,top=k<7?B(k+1):H,seg=Math.max(1,Math.round(bays/4));
   if(!(k===0&&blue===2))for(let i=0;i<seg;i++){const a=s0+(s1-s0)*i/seg,b=s0+(s1-s0)*(i+1)/seg,z=Math.floor(rnd()*2),part=bays<4?.375:1,fl=rnd()<.5,x0=Math.floor(rnd()*2)*.25*(part<1?1:0),uv=fl?[x0+part,0,x0,1]:[x0,0,x0+part,1];
     f.r(a,b,y,Y,-.10,M('nwd'+z,{n:'nwn'+Math.floor(rnd()*2),g:.30,em:.85,uv,max:7}));}
   f.flat(s0,s1,y,-.10,0,PAN);f.flat(s0,s1,Y,-.10,0,PAN,true);
   if(k<7)f.r(s0,s1,Y,top,0,Object.assign({},PAN,{ou:rnd()*3}));else f.r(s0,s1,Y,top,0,Object.assign({},PAN,{rep:[3.37,1.3]}));}
  for(let i=0;i<=bays;i++){const s=s0+q*i;f.box(Math.max(s0,s-.045),Math.min(s1,s+.045),4.9,H+(i%1?0:.12),0,.20,FR,FR,'B'.repeat(0)+'');}
  for(let k=0;k<8;k++)f.box(s0,s1,B(k)-.10,B(k),0,.06,FR,FR,'lru');};
 band(E1,0,E1.L,14);band(C,0,C.L,3,2);band(S,0,S.L,11);
 // panes behind the signs at the corner are lit blue by them
 for(let i=0;i<4;i++){const q=E1.L/14;if(i!==1)E1.r(i*q+.05,(i+1)*q-.05,4.95,6.6,-.07,BLU);}
 // back and side walls
 N.r(0,N.L,0,H,0,CONC);W1.r(0,W1.L,0,H,0,CONC);W2.r(0,W2.L,0,H,0,CONC);
 {const h=[];for(let k=0;k<8;k++)for(let i=0;i<5;i++)h.push([1.6+i*3.7,3.2+i*3.7,B(k)+.2,B(k)+1.5]);holes(W3,0,W3.L,0,H,0,CONC,h);h.forEach(x=>W3.r(...x,-.12,M(glassDay(),{n:rnd()<.12?'wm':'wn',em:.6,g:.4,max:9})));}
 // roof: low upstand, pipe frames of the sign ladders
 lid(OUT.nanko,H-.35,ROOF);{const I=sides(off(OUT.nanko,-.22));I.forEach(f=>quad(f.P(f.L,H-.35,0),f.P(0,H-.35,0),f.P(0,H,0),f.P(f.L,H,0),CONC));}ring(OUT.nanko,H,-.22,0,GREY);
 [[.4,2.0],[2.6,4.6]].forEach(([a,b])=>{beam(E1.P(a,H,-.5),E1.P(a,H+.55,-.5),.03,STEEL);beam(E1.P(b,H,-.5),E1.P(b,H+.55,-.5),.03,STEEL);beam(E1.P(a,H+.55,-.5),E1.P(b,H+.55,-.5),.03,STEEL);});
 // ---- ground floor ----
 const ST=M('nk_stone',{rep:[1.2,1.2]}),WP=M('white',{c:[.88,.90,.88],em:.40}),TILE=M('floor',{rep:[1.5,1.5]});
 // karaoke house at the corner: dark fascia with red letters between two blue lines
 const NB=lamp([.25,.70,1],1.5,.5);
 const fas=(f,a,b,sg)=>{f.box(a,b,2.98,4.02,-.1,.42,M('white',{c:[.16,.10,.10]}),DARK,'');sg.forEach(([x,y])=>f.r(x,y,3.06,3.94,.435,M('nk_neon',{em:1.25,emD:.25,max:9})));
  f.box(a,b,4.03,4.10,.30,.46,NB,NB,'');f.box(a,b,2.86,2.93,.30,.46,NB,NB,'');f.r(a,b,4.02,4.9,0,LOW);};
 fas(E1,0,5.35,[[.35,4.6]]);fas(C,0,C.L,[[.3,4.75]]);fas(S,14.2,S.L,[]);
 [.9,2.6,4.2].forEach(s=>{E1.box(s-.28,s+.28,4.28,4.40,.42,.75,lamp([1,.95,.75],1.2,.1),STEEL,'');C.box(s-.28,s+.28,4.28,4.40,.42,.75,lamp([1,.95,.75],1.2,.1),STEEL,'');});
 // corner wall: lit white panel with a dark board and two posters
 C.r(.55,C.L-.5,0,2.86,0,WP);C.box(1.0,3.95,.95,2.35,0,.06,M('white',{c:[.20,.20,.22],em:.10}),DARK,'');[[1.12,0],[2.05,2],[2.98,1]].forEach(([s,i])=>C.r(s,s+.86,1.02,2.28,.075,M('post'+i,{em:.75,emD:.1,max:9})));
 C.box(0,.55,0,2.86,-.1,.16,ST,ST,'tu');C.box(C.L-.5,C.L+.05,0,2.86,-.1,.16,ST,ST,'tu');E1.box(-.05,.62,0,2.86,-.1,.16,ST,ST,'tu');E1.box(5.35,6.0,0,4.5,-.1,.30,ST,ST,'u');
 C.box(1.1,1.75,.05,.95,.02,.5,M('white',{c:[.35,.55,.80],em:.5}),STEEL,'');
 // way in on the avenue, set back behind glass doors
 shop(E1,.62,5.35,.03,2.86,2.6,'pr_hall',{w:4.7,em:1.12,d:-.55,m:1.18,frame:STEEL,transom:2.25});E1.flat(.62,5.35,.03,-.55,0,TILE);E1.flat(.62,5.35,2.86,-.55,.42,lamp([1,.97,.88],1.0,.3),true);
 quad(E1.P(5.35,0,-.55),E1.P(5.35,0,0),E1.P(5.35,2.86,0),E1.P(5.35,2.86,-.55),ST);quad(E1.P(.62,0,0),E1.P(.62,0,-.55),E1.P(.62,2.86,-.55),E1.P(.62,2.86,0),ST);
 // south side: metal letters on white panels, long picture
 S.r(0,14.2,0,4.9,0,LOW);S.r(14.2,S.L-.4,0,2.86,0,WP);S.box(S.L-.4,S.L,0,2.86,-.1,.16,ST,ST,'tu');S.box(9.4,14.2,.05,4.2,0,.10,WHITE,WHITE,'u');S.r(9.8,13.8,2.95,3.75,.115,M('nk_rel',{em:.35,max:9}));S.box(9.7,13.9,1.1,2.5,.10,.16,M('nk_mural',{em:.5,max:9}),DARK,'');
 S.box(5.2,7.6,0,2.5,-.05,.06,M('shutter',{rep:[2.4,2.4]}),GREY,'');S.box(1.0,3.4,0,2.5,-.05,.06,M('shutter',{rep:[2.4,2.4]}),GREY,'');S.box(5.0,7.8,2.55,3.1,0,.5,GREY,GREY,'');
 // ---- the row of small shops along the avenue ----
 E1.r(6.0,E1.L,3.0,4.9,0,LOW);const wall=(a,b)=>E1.r(a,b,0,3.0,0,LOW);wall(6.0,6.9);
 E1.box(6.9,8.4,0,2.05,-.2,-.12,M('white',{c:[.13,.12,.12]}),BLK,'');E1.r(6.9,8.4,2.05,3.0,0,BLK);E1.box(7.05,8.32,2.1,4.55,0,.14,M('nk_gold',{em:.62,emD:.05,max:9}),DARK,'');
 E1.r(8.4,8.9,0,3.0,0,LOW);
 E1.box(8.9,14.1,3.0,4.05,0,.35,M('white',{c:[.44,.66,.20],em:.22}),M('white',{c:[.44,.66,.20],em:.22}),'');E1.sign(11.3,13.9,3.12,3.92,.35,.47,'nk_ken',.85,{});
 E1.box(8.9,9.15,0,3.0,-.2,.12,M('white',{c:[.44,.66,.20],em:.16}),null,'');E1.box(13.85,14.1,0,3.0,-.2,.12,M('white',{c:[.44,.66,.20],em:.16}),null,'');E1.r(9.15,13.85,0,3.0,-.16,M('shutter',{rep:[2.4,2.4],c:[.86,.86,.86]}));
 wall(14.1,14.7);
 shop(E1,14.7,17.5,.03,2.55,2.4,'indim',{w:2.8,em:.9,d:-.5,m:1.4,frame:STEEL});E1.flat(14.7,17.5,.03,-.5,0,TILE);E1.flat(14.7,17.5,2.55,-.5,.9,lamp([.85,1,.92],.95,.2),true);E1.r(14.7,17.5,2.55,3.0,0,GREY);
 [14.7,17.5].forEach((s,i)=>{const a=E1.P(s,0,i?-.5:0),b=E1.P(s,0,i?0:-.5);quad(a,b,[b[0],2.55,b[2]],[a[0],2.55,a[2]],GREY);});
 E1.box(14.55,17.65,2.62,3.6,0,.95,DARK,DARK,'');E1.r(14.9,17.3,2.70,3.50,.965,M('nk_ent',{em:1.15,emD:.3,max:9}));
 E1.r(17.5,19.4,0,3.0,0,M('white',{c:[.42,.20,.20]}));E1.r(17.6,18.9,.1,2.3,.02,M('dk_list',{em:.25,max:9,uv:[0,.5,1,1]}));
 E1.box(19.4,22.6,0,2.4,-.35,-.3,M('indim',{em:.55,max:9}),DARK,'');E1.r(19.4,22.6,2.4,3.0,0,M('nk_btile',{rep:[.96,.96]}));E1.box(19.6,22.4,2.45,3.0,0,.25,M('dk_white',{rep:[1.6,.8],em:.5}),GREY,'');E1.box(22.6,E1.L,0,4.6,-.1,.12,M('nk_btile',{rep:[.96,.96]}),null,'u');
 // boards on the second floor
 E1.box(8.6,12.95,6.35,7.85,.2,.34,M('nk_lion',{em:.42,max:9}),DARK,'');E1.sign(8.7,12.85,4.25,5.75,.2,.36,'white',1.25,{c:[1,1,.98],m:{emD:.35}});
 for(let i=0;i<5;i++)E1.box(9.2+i*.8,9.3+i*.8,5.8,5.9,.36,.6,DARK,DARK,'');
 E1.sign(17.45,21.75,4.0,7.6,.22,.40,'nk_atel',.95,{});
 // corner boards
 C.sign(.12,C.L-.12,4.5,8.1,.22,.62,'nk_party',1.12,{side:M('white',{c:[.10,.34,.60],em:.5}),m:{emD:.2}});C.box(.1,C.L-.05,12.6,14.25,.2,.34,M('nk_board',{em:.85,emD:.05,max:9}),DARK,'');
 // sleeve signs
 S.vert(17.35,3.95,13.6,1.55,.34,.25,'nk_kara',1.15);E1.vert(3.05,4.95,10.25,.95,.30,.25,'nk_kara',1.15);E1.vert(3.05,10.5,15.2,.95,.30,.25,'nk_list2',1.15);E1.vert(3.05,17.9,31.3,.95,.30,.25,'nk_list2',1.15);E1.vert(22.55,6.9,30.4,1.15,.30,.25,'nk_list',1.15);
 E1.box(9.0,9.7,B(2)+.3,B(2)+.9,0,.5,GREY,GREY,'');}

function kikura(){setPart('kikura');
 const [N,W1,W2,W3,S,E1]=sides(OUT.kikura),L=E1.L,TX=5.07,HL=22.3,HT=30.4,RT=22.9,Wd=M('kk_pan',{rep:[2.04,3.2],ov:1.6}),RIB=M('white',{c:[.90,.90,.90],max:4}),SH=M('white',{c:[.80,.80,.81]});
 const rows=[[8.72,10.26],[11.9,13.5],[15.1,16.65],[18.3,19.9]],tall=[[21.0,22.5],[23.8,25.5],[26.9,28.4]],n=14,q=L/n;
 const win=(f,h,li)=>{const t=li===2?M('wl2',{em:1.0,emD:.12,g:.2,max:9}):li===3?M('wl0',{em:.6,g:.3,c:[.8,.92,.9],max:9}):M(glassDay(),{n:rnd()<.12?'wm':'wn',em:rnd()<.3?.5:.25,g:.42,max:9});f.r(...h,-.16,t);reveal(f,h,-.16,0,SH);if(li<1&&rnd()<.35)f.box(h[0],h[1],h[2]+(h[3]-h[2])*.62,h[2]+(h[3]-h[2])*.66,-.16,-.10,GREY,GREY,'lr');if(li===-1)f.box(h[0]+.1,h[1]-.1,h[3]-.45,h[3]-.05,-.15,.16,GREY,GREY,'');};
 const rib=(f,s,y0,y1)=>{const w=.17,d=.34,P=(a,y,c)=>f.P(a,y,c),t=y0-.28; // a folded plate: two slanting faces meeting at a narrow edge
  quad(P(s-w,y0,0),P(s-.05,t,d),P(s-.05,y1,d),P(s-w,y1,0),RIB);quad(P(s-.05,t,d),P(s+.05,t,d),P(s+.05,y1,d),P(s-.05,y1,d),RIB);quad(P(s+.05,t,d),P(s+w,y0,0),P(s+w,y1,0),P(s+.05,y1,d),RIB);
  quad(P(s-w,y1,0),P(s-.05,y1,d),P(s+.05,y1,d),P(s+w,y1,0),RIB);quad(P(s+w,y0,0),P(s+.05,t,d),P(s-.05,t,d),P(s-w,y0,0),RIB);};
 // front: panels, windows, uprights
 {const h=[];for(let i=0;i<n;i++){const a=q*i+.165,b=q*(i+1)-.165;rows.forEach((r,k)=>h.push([a,b,r[0],r[1],k===2&&(i===9||i===10)?2:k===2&&i===11?3:rnd()<.08?-1:0]));if(i<5)tall.forEach(r=>h.push([a,b,r[0],r[1],0]));}
  const lo=h.filter(x=>x[0]>TX),hi=h.filter(x=>x[0]<TX);holes(E1,0,TX,6.1,HT,0,Wd,hi);holes(E1,TX,L,6.1,21.6,0,Wd,lo);h.forEach(x=>win(E1,x.slice(0,4),x[4]));
  E1.r(TX,L,21.6,HL,-.35,M('white',{c:[.16,.16,.17]}));E1.flat(TX,L,21.6,-.35,0,SH);E1.box(TX,L,HL,HL+.12,-.6,-.2,SH,SH,'');
  for(let i=0;i<=n;i++){const s=Math.min(L-.10,Math.max(.10,q*i));rib(E1,s,i>=5?(i<14?6.2:5.9):6.1,i<=5?HT+.35:RT);}}
 // tall part: its own side walls, landings of the stairs
 const D=12.5,T=new Fac(E1.P(TX,0,0)[0],E1.P(TX,0,0)[2],E1.P(TX,0,-D)[0],E1.P(TX,0,-D)[2]);T.r(0,D,HL-.5,HT,0,Object.assign({},Wd,{ov:1.2}));[23.1,26.1,29.2].forEach(y=>T.box(.5,2.6,y,y+.62,0,.95,WHITE,SH,''));
 {const a=E1.P(TX,0,-D),b=E1.P(0,0,-D);new Fac(a[0],a[2],b[0],b[2]).r(0,TX,HL-.5,HT,0,CONC);const P=[E1.P(TX,0,0),E1.P(TX,0,-D),E1.P(0,0,-D),E1.P(0,0,0)].map(p=>[p[0],p[2]]);lid(P,HT,ROOF);ring(P,HT+.3,-.2,0,SH);sides(P).forEach(f=>f.box(0,f.L,HT,HT+.3,-.2,0,SH,SH,'uB'));}
 S.r(0,S.L,HL-.5,HT-6,0,CONC);S.r(S.L-D,S.L,HL-.5,HT,0,CONC);
 // north side: four ribbed bays, then plain wall stepping down
 {const h=[];for(let i=0;i<4;i++)rows.forEach(r=>h.push([q*i+.165,q*(i+1)-.165,r[0],r[1]]));holes(N,0,4*q,3.2,21.6,0,Wd,h);h.forEach(x=>win(N,x,0));for(let i=0;i<=4;i++)rib(N,Math.max(.10,q*i),6.1,RT);
  N.r(0,4*q,21.6,HL,-.35,M('white',{c:[.16,.16,.17]}));N.r(4*q,N.L,0,HL,0,CONC);const g=[];for(let k=0;k<5;k++)[7,11,15].forEach(s=>g.push([s,s+1.1,5.4+k*3.2,6.9+k*3.2]));g.forEach(x=>{N.r(...x,.012,M(glassDay(),{n:'wn',em:.3,g:.4,max:9}));N.box(x[0]-.05,x[1]+.05,x[2]-.08,x[2],0,.08,GREY,GREY,'');});}
 [W1,W2,W3].forEach(f=>f.r(0,f.L,0,HL,0,CONC));lid([[-14.3,79.3],[-36.7,79.4],[-36.6,90],[-35.7,90.1],[-35.7,93.8],[-14.2,93.6]],HL-.02,ROOF);
 // ---- champagne board with its lamp bar ----
 E1.box(4.95,13.35,6.45,9.6,.38,.66,M('kk_ad',{em:1.05,emD:.25,max:4.3}),M('white',{c:[.72,.66,.68]}),'');E1.box(5.3,12.8,9.86,9.96,.95,1.08,lamp([1,1,1],1.35,.3),STEEL,'');[5.4,9.1,12.7].forEach(s=>E1.box(s-.03,s+.03,9.6,9.9,.6,1.02,STEEL,STEEL,''));
 // ---- lower floors ----
 const PIL=M('white',{c:[.84,.82,.80]}),WOOD=M('white',{c:[.30,.17,.12],em:.35});
 E1.r(0,L,5.9,6.12,.0,PIL);E1.box(0,.22,0,5.9,-.3,.02,PIL,PIL,'tu');E1.box(4.75,5.6,0,5.9,-.3,.04,PIL,PIL,'tu');E1.box(12.15,13.1,0,5.9,-.3,.04,PIL,PIL,'tu');E1.r(13.1,L,3.4,5.9,0,PIL);E1.r(13.1,L,0,3.4,-1.2,PIL);
 // left shop: closed, board left plain
 E1.r(.22,4.75,0,2.75,-.18,M('shutter',{rep:[2.4,2.4],c:[.92,.90,.88]}));E1.box(.15,4.85,2.72,3.92,-.18,.22,M('white',{c:[.70,.70,.72],em:.12}),GREY,'');E1.r(.22,4.75,3.92,4.2,-.1,PIL);E1.r(.22,4.75,4.2,5.9,-.22,M('white',{c:[.10,.12,.14],g:.5}));[1.7,3.25].forEach(s=>E1.box(s-.04,s+.04,4.2,5.9,-.22,-.12,DARK,DARK,'tu'));
 // seafood place upstairs: glass, three paper-coloured boards lit from inside
 shop(E1,5.6,12.15,4.82,5.95,2.2,'kk_in',{w:2.6,em:1.0,d:-.15,m:2.2,frame:M('white',{c:[.34,.26,.20]})});
 E1.sign(5.65,7.65,4.02,4.8,-.1,.10,'kk_h1',1.12,{side:DARK});E1.sign(7.75,10.0,4.02,4.8,-.1,.10,'kk_h2',1.12,{side:DARK});E1.sign(10.1,12.1,4.02,4.8,-.1,.10,'kk_h3',1.12,{side:DARK});
 for(let i=0;i<10;i++)E1.box(5.95+i*.63,6.0+i*.63,3.92,4.12,.10,.30,DARK,DARK,'');
 for(let i=6;i<12;i++){const s=q*i;E1.box(s-.09,s+.09,5.55,6.2,-.02,.30,RIB,RIB,'');}
 // ramen shop
 E1.r(5.6,12.15,2.55,4.02,-.16,WOOD);[6.1,11.6].forEach(s=>E1.box(s-.06,s+.06,3.72,3.86,-.16,.10,lamp([1,.75,.45],1.5,.2),DARK,''));E1.box(6.95,10.6,2.72,3.86,-.1,.24,M('kk_yama',{em:1.15,emD:.2,max:9}),M('white',{c:[.6,.1,.08],em:.4}),'');
 [0,1].forEach(i=>E1.r(5.6+i*3.275,8.875+i*3.275,0,2.55,-.30,M('kk_shoji',{em:1.08,emD:.25,max:9})));E1.box(5.6,12.15,2.45,2.6,-.35,-.1,WOOD,WOOD,'');[5.62,7.24,8.87,10.5,12.05].forEach(s=>E1.box(s,s+.09,0,2.5,-.30,-.22,WOOD,WOOD,'tu'));E1.flat(5.6,12.15,.02,-.3,0,M('floor',{rep:[1.5,1.5]}));
 E1.box(5.75,7.5,1.95,2.45,-.12,-.09,M('kk_yama',{em:.85,emD:.15,max:9}),DARK,'');
 E1.r(12.22,13.03,.35,3.75,.055,M('kk_yamav',{em:.62,max:9}));
 // right end: tall white sleeve sign, small signs of the two eating places turning the corner
 E1.vert(13.25,9.95,16.1,.80,.36,.30,'kk_sleeve',1.18);E1.vert(12.65,4.65,6.55,.75,.10,.28,'kk_hv',1.15);
 {const p=E1.P(13.3,0,0);E1.sign(13.35,14.95,3.75,4.6,-.9,-.65,'kk_h2',1.15,{side:DARK,back:1});E1.sign(13.4,14.85,2.5,3.7,-.9,-.68,'kk_yama',1.05,{side:DARK,back:1});}
 N.r(0,4*q,0,3.2,0,PIL);N.sign(.9,3.0,2.0,3.1,.02,.14,'kk_yama',.9,{side:DARK});}

function prince(){setPart('prince');
 const [N,W,S,E1,C]=sides(OUT.prince),H=27.9,CO=25.8,WL=M('pr_wall',{rep:[4,4]}),WR=M('white',{c:[.80,.76,.72]}),REL=M('pr_rel',{rep:[.95,.95],c:[.62,.64,.68]}),BASE=M('pr_dark',{rep:[2.4,1.6]}),FRM=M('white',{c:[.62,.58,.55]});
 // ---- the avenue side: window pairs between strips of bronze-brown relief ----
 const starts=[3.2,7.3,11.4,15.5,19.6,23.7],GW=1.9,H1=[],bays=[[.35,3.0]].concat(starts.map((s,i)=>[s+GW+.12,(i<5?starts[i+1]:27.55)-.12]));
 for(let k=0;k<7;k++){const Y=24.5-3.14*k,y=Y-1.3;bays.forEach(([a,b],i)=>{const m=(a+b)/2;H1.push([a+.06,m-.12,y,Y,k,i],[m+.12,b-.06,y,Y,k,i]);});}
 holes(E1,0,E1.L,4.1,CO,0,WL,H1);H1.forEach(h=>{const r=rnd(),t=h[4]===3&&h[5]===6?M('white',{c:[.10,.16,1],em:1.0,emD:.1}):M(glassDay(),{n:r<.08?'wl'+Math.floor(rnd()*4):r<.24?'wm':'wn',em:r<.08?.8:.45,g:.32,max:9});
  E1.r(h[0],h[1],h[2],h[3],-.16,t);reveal(E1,h,-.16,0,WR);E1.box(h[0]-.03,h[1]+.03,h[2]-.07,h[2],0,.07,FRM,FRM,'');if(rnd()<.10)E1.box(h[0]+.1,h[1]-.05,h[2]-.6,h[2]-.1,0,.42,WHITE,GREY,'');});
 bays.forEach(([a,b])=>{const m=(a+b)/2;E1.box(m-.05,m+.05,4.1,CO,0,.12,WHITE,WHITE,'tu');});
 starts.forEach(s=>{for(let i=0;i<2;i++){const a=s+i*GW/2;E1.box(a+.02,a+GW/2-.02,4.1,CO-.45,0,.30,REL,FRM,'');}});
 E1.box(0,E1.L-.2,CO-.12,CO+.10,-.2,.42,WR,WR,'');E1.r(0,E1.L-3.2,CO,H,-.5,WR);E1.r(E1.L-3.2,E1.L,CO,H,0,WL);E1.r(25.9,27.0,26.3,27.3,.012,M('wd1',{n:'wn',em:.3,g:.3,max:9}));quad(E1.P(E1.L-3.2,CO,-.5),E1.P(E1.L-3.2,CO,0),E1.P(E1.L-3.2,H,0),E1.P(E1.L-3.2,H,-.5),WR);
 // small shops under it
 E1.box(0,E1.L-.05,3.35,4.1,-.1,.50,M('white',{c:[.46,.43,.41]}),DARK,'');
 const sh=(a,b)=>E1.r(a,b,0,3.35,-.10,M('shutter',{rep:[2.4,2.4],c:[.86,.85,.84]}));
 E1.box(24.8,28.05,2.55,3.4,-.05,.62,M('white',{c:[.80,.94,.92],em:1.05,emD:.4}),STEEL,'');E1.r(25.0,27.9,2.72,3.25,.632,M('pr_guide',{em:1.1,emD:.35,max:9}));E1.r(24.8,25.7,0,2.55,-.02,M('white',{c:[.86,.86,.86],em:.35}));E1.r(25.7,27.5,0,2.55,-.10,M('shutter',{rep:[2.4,2.4]}));E1.r(27.5,28.1,0,2.55,-.02,M('white',{c:[.86,.86,.86],em:.35}));
 E1.box(21.3,24.7,2.5,3.45,-.05,.60,M('pr_miyo',{em:.55,max:9}),M('white',{c:[.34,.08,.08]}),'');shop(E1,21.5,24.6,.03,2.5,2.0,'kk_in',{w:3.1,em:.8,m:1.0,frame:DARK});
 E1.box(12.4,20.6,2.45,3.7,-.05,.55,M('white',{c:[.72,.10,.12],em:.22}),M('white',{c:[.5,.08,.09],em:.12}),'');E1.r(14.4,18.6,2.55,3.55,.562,M('pr_drug',{em:.42,max:9}));sh(12.4,20.6);[15.1,17.9].forEach(s=>E1.box(s-.1,s+.1,0,2.45,-.1,.02,WR,WR,'tu'));
 E1.r(20.6,21.3,0,3.35,0,WL);E1.r(11.4,12.4,0,3.35,0,WL);E1.box(5.6,11.3,2.6,2.85,0,1.3,M('white',{c:[.90,.36,.12],em:.45}),null,'');E1.sign(7.2,10.6,3.5,5.1,.75,.95,'pr_neon',1.3,{side:DARK});shop(E1,5.6,11.3,.03,2.6,2.0,'infood',{em:.6,m:1.4});E1.r(3.4,5.6,0,3.35,0,WL);shop(E1,.3,3.4,.03,2.6,2.0,'indim',{em:.6,m:1.5});E1.r(0,.3,0,3.35,0,WL);E1.r(.3,3.4,2.6,3.35,0,WL);
 E1.r(24.6,24.8,0,3.35,0,WL);
 // ---- the cut corner: gilt strip with clock and letters, two screens, dark porch ----
 C.r(0,C.L,5.5,H,0,WL);const LN=lamp([1,.86,.52],1.5,.5);
 C.box(.95,4.0,13.8,H+.05,0,.22,WR,WR,'u');C.r(1.1,3.85,13.7,27.75,.235,M('pr_gold',{rep:[.8,.8],em:.62,emD:.06}));[1.02,3.88].forEach(s=>C.box(s-.045,s+.045,13.8,27.8,.2,.32,LN,LN,'tu'));
 {const cx=2.475,cy=25.75,K=M('white',{c:[.13,.11,.09],max:9});for(let i=0;i<12;i++){const a=i*Math.PI/6,r0=.80,r1=1.02,c=Math.sin(a),v=Math.cos(a),w=i%3?.035:.07,p=(r,q)=>C.P(cx+c*r+v*q,cy+v*r-c*q,.26);quad(p(r0,w),p(r0,-w),p(r1,-w),p(r1,w),K);quad(p(r0,-w),p(r0,w),p(r1,w),p(r1,-w),K);}
  [[2*Math.PI*10.25/12,.50,.05],[2*Math.PI*.25,.78,.035]].forEach(([a,r,w])=>{const c=Math.sin(a),v=Math.cos(a),p=(q,z)=>C.P(cx+c*q+v*z,cy+v*q-c*z,.275);quad(p(-.12,w),p(-.12,-w),p(r,-w),p(r,w),K);quad(p(-.12,-w),p(-.12,w),p(r,w),p(r,-w),K);});}
 live(2,C,1.75,3.2,14.5,23.6,.30,'pr_txt');
 const SC=(y0,y1,k,c)=>{C.box(.75,4.4,y0,y1,0,.40,M('white',{c,em:.9,emD:.4,max:2}),BLK,'');live(k,C,.82,4.33,y0+.07,y1-.07,.43,'white');};SC(10,13.7,0,[.95,.25,.45]);SC(5.5,9.15,1,[.85,.18,.55]);C.box(1.3,3.9,9.15,10,0,.32,M('white',{c:[.22,.10,.16],em:.5}),BLK,'');
 // porch: dark band round corner and north side, lit letters, glass doors behind
 const PY=2.45;[[C,0,C.L],[N,0,N.L]].forEach(([f,a,b])=>{f.box(a,b,PY,5.5,-.2,.18,BASE,BASE,'u');f.flat(a,b,PY,-2.6,.18,M('ceil',{rep:[1.6,1.6],em:.75,emD:.25}),true);});
 C.r(.35,4.45,2.60,3.18,.20,M('pr_bld',{em:1.3,emD:.25,max:9}));
 shop(C,.35,4.35,.03,PY,1.8,'pr_hall',{w:4,em:1.05,d:-1.4,m:1.0,frame:M('white',{c:[.45,.35,.25]})});C.r(0,.35,0,PY,-.05,WR);C.box(4.0,4.65,0,2.4,-.9,-.7,M('white',{c:[.55,.80,1],em:1.05,emD:.4}),DARK,'');C.flat(0,C.L,.03,-1.4,0,M('floor',{rep:[1.5,1.5],em:.35}));
 N.r(3.0,N.L-.25,0,PY,-1.6,M('white',{c:[.60,.54,.48],em:.35}));N.r(.4,2.9,0,2.3,-1.55,M('pr_hall',{em:.75,max:9}));N.box(N.L-.12,N.L-.04,0,PY,.02,.14,LN,LN,'');N.r(N.L-.25,N.L,0,PY,0,WR);N.flat(0,N.L,.03,-1.6,0,M('floor',{rep:[1.5,1.5],em:.3}));quad(N.P(N.L-.25,0,-1.6),N.P(N.L-.25,0,0),N.P(N.L-.25,PY,0),N.P(N.L-.25,PY,-1.6),WR);
 // ---- north side: the tall red board in a frame of light ----
 N.r(0,N.L,5.5,H,0,WL);N.box(.23,7.3,6.4,27.8,.2,.55,M('pr_joy',{em:1.0,emD:.18,max:4}),M('white',{c:[.6,.5,.45]}),'');
 [[.13,.30,6.3,27.9],[7.23,7.40,6.3,27.9]].forEach(([a,b,y,Y])=>N.box(a,b,y,Y,.45,.64,LN,LN,''));N.box(.13,7.4,27.8,27.95,.45,.64,LN,LN,'');N.box(.3,7.2,5.95,6.1,.4,.7,DARK,DARK,'');
 for(let i=0;i<4;i++){const s=1.0+i*1.85;beam(N.P(s,28.0,.1),N.P(s,28.7,1.35),.05,STEEL);N.box(s-.24,s+.24,28.6,28.86,1.15,1.6,lamp([1,1,1],1.7,.4),STEEL,'');}
 W.r(0,W.L,0,H,0,CONC);S.r(0,S.L,0,H,0,CONC);lid(OUT.prince,H-.4,ROOF);ring(OUT.prince,H,-.25,0,WR);sides(off(OUT.prince,-.25)).forEach(f=>quad(f.P(f.L,H-.4,0),f.P(0,H-.4,0),f.P(0,H,0),f.P(f.L,H,0),CONC));
 {const P=[[-18.2,144.5],[-23.6,144.5],[-23.6,153],[-18.2,153]];sides(P).forEach(f=>f.r(0,f.L,H-.4,31.9,0,WL));lid(P,31.9,ROOF);}}

// a turned body: rings [radius, height] from bottom to top round a point
function turned(a,b,R,m,n){n=n||12;for(let k=0;k<R.length-1;k++){const p=R[k],q=R[k+1],mm=p[2]||m;for(let i=0;i<n;i++){const u=-2*Math.PI*i/n,v=-2*Math.PI*(i+1)/n,at=(r,y,t)=>[a+r*Math.cos(t),y,b+r*Math.sin(t)];quad(at(p[0],p[1],u),at(p[0],p[1],v),at(q[0],q[1],v),at(q[0],q[1],u),mm);}}}
// south side on Minami-6 (his photo of 2027-01-01): a stair bay with one lit window per floor, dark foot, car lift
function south(S,F,rows,GW){const H=44,Y0=4.15,DK=M('pr_dark',{rep:[2.4,1.6],c:[.72,.76,.80]}),WN=M('white',{c:[.78,.78,.79]});
 rows(F,{1:[[0,9.8]],10:[[0,9.8]],24:[[0,9.8]],35:[[0,4]]},null,1.34);[5.2,15].forEach((s,i)=>{const a=S.P(s,0,i?.6:0),b=S.P(s,0,i?0:.6);new Fac(a[0],a[2],b[0],b[2]).r(0,.6,0,H,0,GW);});S.flat(5.2,15,H,0,.6,GREY);
 for(let k=0;k<6;k++){const y=8.7+5.9*k;F.r(2.8,5.3,y,y+1.45,.012,M('wd1',{n:'wl'+(k%4),em:1.0,g:.25,max:9}));F.box(2.72,5.38,y-.08,y,0,.07,WN,WN,'');F.box(2.72,5.38,y+1.45,y+1.52,0,.07,WN,WN,'');F.box(4.0,4.07,y,y+1.45,0,.05,WN,WN,'tu');}
 S.r(0,5.2,0,Y0,.0,DK);F.r(0,9.8,0,Y0,0,DK);S.r(15,15.2,0,Y0,0,DK);S.r(20.2,S.L,0,Y0,0,DK);S.r(15.2,20.2,3.7,Y0,0,DK);S.r(15.2,20.2,0,3.7,-.25,M('shutter',{rep:[2.4,2.4],c:[.8,.8,.82]}));S.flat(15.2,20.2,3.7,-.25,0,GREY,true);
 S.box(1.0,2.1,.95,2.65,0,.1,M('post0',{em:.95,emD:.3,max:9}),STEEL,'');F.box(-.3,2.1,.05,1.95,.02,.8,M('vend',{em:1.0,emD:.25,max:9,c:[.62,.74,1]}),M('white',{c:[.10,.18,.50]}),'');F.box(3.1,4.9,.02,2.6,0,.05,WN,GREY,'');[2.6,5.4,8.4].forEach(s=>{F.box(s-.14,s+.14,3.2,3.4,0,.3,lamp([1,.97,.9],1.3,.2),STEEL,'');});}
function round1(){setPart('round1');
 const [N,C,W,S,E1,S2,E2]=sides(OUT.round1),H=44,Y0=4.15,PH=1.03,n=Math.round((H-Y0)/PH),g=(a)=>M('r1_plank',{rep:[5.6,1.03],c:a});
 const COL={l:g([.60,.60,.60]),b:g([.43,.435,.455]),d:g([.345,.35,.365]),m:g([.50,.505,.52]),r:g([.72,.11,.14])};
 // sheets in rows; red ones where the photo has them, greys in uneven lengths
 const rows=(f,red,cover,lt)=>{lt=lt||1;for(let k=0;k<n;k++){const y=Y0+PH*k,Y=k===n-1?H:y+PH,cuts=[];let s=0;const low=k<11;
  while(s<f.L-.1){let e=Math.min(f.L,s+pick([8.4,11.2,14,19.6]));if(f.L-e<2.8)e=f.L;const r=rnd();cuts.push([s,e,low?(r<.24?'l':r<.62?'m':'b'):(r<.04?'l':r<.30?'m':r<.80?'b':'d')]);s=e;}
  (red[k]||[]).forEach(([a,b])=>{const o=[];cuts.forEach(c=>{if(c[1]<=a||c[0]>=b)return o.push(c);if(c[0]<a)o.push([c[0],a,c[2]]);if(c[1]>b)o.push([b,c[1],c[2]]);});o.push([a,Math.min(b,f.L),'r']);cuts.length=0;cuts.push(...o);});
  cuts.forEach(([a,b,c])=>{if(cover&&a>=cover[0]&&b<=cover[1]&&y>cover[2]&&Y<cover[3])return;f.r(a,b,y,Y,0,Object.assign({},COL[c],{ou:(k*1.7+a)%5.6,c:c==='r'?COL.r.c:COL[c].c.map(v=>v*lt)}));});}};
 rows(N,{1:[[0,30]],5:[[0,19.9]],10:[[1,13.3],[20,30]],14:[[1,5],[20,30]],19:[[6.5,30]],24:[[2,30]],29:[[8,19.9]],34:[[2,20]]});
 rows(C,{1:[[0,9]],10:[[0,9]],14:[[0,9]],19:[[0,9]],24:[[0,9]],29:[[0,9]]});
 rows(W,{1:[[0,34]],5:[[0,16],[30,34]],10:[[0,7],[15.5,31]],14:[[4,20]],19:[[0,12],[20,34]],24:[[8,30]],29:[[0,18]],34:[[12,34]]},null,1.14);
 const GW=M('r1_plank',{rep:[5.6,2.06],c:[.60,.61,.63]});[E1,S2,E2].forEach(f=>f.r(0,f.L,0,H,0,GW));
 rows(S,{1:[[0,24]],5:[[0,7]],10:[[0,24]],19:[[15,24]],24:[[0,6],[14,24]],35:[[0,10]]},null,1.34);const S3=new Fac(S.P(5.2,0,.6)[0],S.P(5.2,0,.6)[2],S.P(15,0,.6)[0],S.P(15,0,.6)[2]);south(S,S3,rows,GW);
 lid(OUT.round1,H-.5,ROOF);ring(OUT.round1,H,-.3,0,GREY);sides(off(OUT.round1,-.3)).forEach(f=>quad(f.P(f.L,H-.5,0),f.P(0,H-.5,0),f.P(0,H,0),f.P(f.L,H,0),CONC));
 {const P=[[40,150],[28,150],[28,160],[40,160]];sides(P).forEach(f=>f.r(0,f.L,H-.5,H+3.2,0,GW));lid(P,H+3.2,ROOF);}
 [N,C,W].forEach(f=>f.box(0,f.L,Y0-.12,Y0+.02,0,.12,DARK,DARK,''));
 const LP=(f,s,y,up,d)=>{d=d||1.5;beam(f.P(s,y,0),f.P(s,y+(up?.5:-.4),d),.035,DARK);f.box(s-.22,s+.22,y+(up?.45:-.62),y+(up?.68:-.38),d-.15,d+.22,lamp([1,1,.97],1.7,.3),DARK,'');};
 // boards
 N.box(20.1,N.L-.05,33,44.1,.05,.45,M('r1_crane',{em:1.02,emD:.18,max:4}),M('white',{c:[.45,.28,.10]}),'');for(let i=0;i<5;i++){LP(N,20.7+i*1.65,44.1,1);LP(N,20.7+i*1.65,33,0);}
 C.box(1.0,7.8,29.5,44.6,.05,.55,M('r1_round',{em:.95,emD:.15,max:4}),M('white',{c:[.42,.10,.12]}),'');for(let i=0;i<4;i++){LP(C,1.7+i*1.8,44.6,1);LP(C,1.7+i*1.8,29.5,0);}
 C.box(1.1,8.2,8.5,27.5,.05,.55,M('r1_dam',{em:1.08,emD:.28,max:4.8}),STEEL,'');
 {const Z=lamp([1,.93,.74],1.15,.45);[[1.0,1.3,8.4,27.6],[8.0,8.3,8.4,27.6]].forEach(h=>C.r(...h,.56,Z));[[1.3,8.0,8.4,8.7],[1.3,8.0,27.3,27.6]].forEach(h=>C.r(...h,.56,Z));[[1.0,1.1],[8.2,8.3]].forEach(h=>C.box(...h,8.4,27.6,.3,.56,Z,Z,''));}
 {const B=lamp([1,1,.97],2.2,.8),q=(s,y)=>C.box(s-.13,s+.13,y-.13,y+.13,.55,.72,B,B,'lrtu');for(let i=0;i<=8;i++){q(1.2+i*.862,8.6);q(1.2+i*.862,27.4);}for(let i=1;i<22;i++){q(1.2,8.6+i*.855);q(8.1,8.6+i*.855);}}
 for(let i=0;i<4;i++)LP(C,1.8+i*1.85,27.6,1,1.2);
 C.box(1.0,8.1,4.45,6.35,.05,.42,M('r1_ten',{em:1.1,emD:.25,max:9}),DARK,'');[2.4,4.5,6.6].forEach(s=>LP(C,s,6.4,1,.9));
 // roof corner: the big bowling pin, lit from below
 {const c=C.P(C.L/2,0,-1.9),m=M('white',{c:[1,.99,.97],em:.85,emD:.1}),rd=M('white',{c:[.80,.10,.14],em:.7});turned(c[0],c[2],[[0.82,H-.5],[1.02,H+1.20],[1.60,H+2.60],[1.80,H+4.20],[1.60,H+5.80],[1.02,H+7.20],[0.69,H+8.10,rd],[0.66,H+8.45],[0.69,H+8.70,rd],[0.80,H+9.05],[0.93,H+9.80],[0.78,H+10.50],[0.41,H+10.95],[0.01,H+11.05]],m,12);}
 // ---- ground floor ----
 const DK=M('pr_dark',{rep:[2.4,1.6],c:[.72,.76,.80]});
 holes(N,0,N.L,0,Y0,0,DK,[[2.2,7.9,0,2.9]]);shop(N,2.2,7.9,.03,2.9,3.2,'r1_gar',{w:5.7,em:.8,m:9,bare:1,frame:GREY});N.sign(2.2,7.9,3.35,5.35,.05,.35,'r1_park',.85,{side:M('white',{c:[.5,.1,.1]})});
 N.box(8.5,13.4,.05,1.95,0,.75,M('vend',{em:.95,emD:.2,max:9}),GREY,'');
 for(let i=0;i<5;i++){const s=16.6+i*1.75;N.box(s-.02,s+.02,0,2.6,.9,.94,STEEL,STEEL,'');N.box(s+.02,s+.62,.6,2.5,.91,.93,M('white',{c:[[.95,.94,.90],[.93,.70,.22],[.90,.86,.80],[.86,.40,.36]][i%4],em:.35}),null,'lrtu'+'B');}
 C.box(0,1.0,0,Y0,-.1,.02,DK,DK,'tu');C.box(8.1,C.L,0,Y0,-.1,.02,DK,DK,'tu');shop(C,1.0,8.1,.03,Y0,3.6,'r1_arc',{w:7.1,em:1.12,m:1.42,frame:STEEL,transom:2.5,door:[4.5]});C.flat(1.0,8.1,Y0-.02,0,1.3,lamp([1,.96,.86],.95,.25),true);C.box(.8,8.3,Y0,Y0+.22,0,1.4,DARK,DARK,'');
 shop(W,.4,31.2,.03,Y0,3.2,'r1_arc',{w:10.3,em:.95,m:2.05,frame:STEEL,transom:2.7,door:[12,22]});W.r(0,.4,0,Y0,0,DK);W.r(31.2,W.L,0,Y0,0,DK);W.box(31.9,32.9,.9,2.6,0,.1,M('post1',{em:.95,emD:.3,max:9}),STEEL,'');W.vert(33.3,4.5,12.1,1.3,.34,.2,'r1_sleeve',1.1);
 W.box(13.8,26.4,5.35,10.2,.05,.40,M('r1_crane2',{em:1.02,emD:.18,max:6}),M('white',{c:[.45,.28,.10]}),'');[15.3,18.4,21.5,24.6].forEach(s=>LP(W,s,10.25,1,1.1));
 for(let k=0;k<6;k++)[6.5,29.5].forEach(s=>W.r(s,s+.45,12.2+k*5.15,13.4+k*5.15,.012,M('wd2',{n:'wn',em:.4,g:.3,max:9})));}

function mimatsu(){setPart('mimatsu');
 const [N,W1,N2,F,S1,W3,S2,E1]=sides(OUT.mimatsu),H=32,SL=y=>M('dk_slab',{rep:[4,3.2],ov:y+2.1}),SW=M('dk_white',{rep:[1.6,.8]}),RED=M('white',{c:[.72,.07,.10],em:.35}),GRN=lamp([.10,1,.32],.95,.4);
 const slab=(f,a,b,y,Y)=>f.r(a,b,y,Y,0,SL(y));
 slab(F,0,F.L,6.6,26.9);slab(F,0,F.L,28.3,H);F.r(0,F.L,26.9,28.3,-.2,M('white',{c:[.10,.12,.14],g:.5}));for(let i=0;i<=8;i++)F.box(Math.max(0,i*F.L/8-.05),Math.min(F.L,i*F.L/8+.05),26.9,28.3,-.2,0,GREY,GREY,'tu');F.flat(0,F.L,26.9,-.2,0,GREY);
 [N2,S1].forEach(f=>{slab(f,0,f.L,0,H);});[N,W1,W3,S2,E1].forEach(f=>f.r(0,f.L,0,H,0,CONC));
 {const P=[[37.3,78.5],[20.3,78.5],[20.3,100.6],[37.3,100.6]],R=[[20.3,85.9],[13.3,86],[13.3,99.7],[20.3,99.7]];lid(P,H-.4,ROOF);lid(R,H-.4,ROOF);ring(OUT.mimatsu,H,-.25,0,GREY);sides(off(OUT.mimatsu,-.25)).forEach(f=>quad(f.P(f.L,H-.4,0),f.P(0,H-.4,0),f.P(0,H,0),f.P(f.L,H,0),CONC));}
 // ---- round board: night sky, flat at the foot, ring of light ----
 {const cs=4.5,cy=9.2,R=3.7,yb=7.3,D=.62,top=cy+R,uv=(s,y)=>[(s-cs+R)/(2*R),(y-yb)/(top-yb)],m=M('dk_wel',{em:1.12,emD:.22}),n=20,x0=Math.sqrt(R*R-(cy-yb)*(cy-yb)),RM=lamp([1,.62,.86],1.35,.4);
  const pt=t=>[cs+R*Math.cos(t),cy+R*Math.sin(t)],a0=-Math.asin((cy-yb)/R),a1=Math.PI-a0,A=[];for(let i=0;i<=n;i++)A.push(pt(a0+(a1-a0)*i/n));const c=[cs,cy-.3];
  for(let i=0;i<n;i++){const p=A[i],q=A[i+1],h=t=>[(p[0]+q[0])/2,(p[1]+q[1])/2];quadUV(F.P(c[0],c[1],D),F.P(...p,D),F.P(...q,D),F.P(c[0],c[1],D),uv(...c),uv(...p),uv(...q),uv(...c),m);
   quad(F.P(...p,D),F.P(...p,.02),F.P(...q,.02),F.P(...q,D),M('white',{c:[.22,.14,.30]}));
   const o=v=>[cs+(v[0]-cs)*1.018,cy+(v[1]-cy)*1.018],i0=v=>[cs+(v[0]-cs)*.975,cy+(v[1]-cy)*.975];quad(F.P(...i0(p),D+.03),F.P(...o(p),D+.03),F.P(...o(q),D+.03),F.P(...i0(q),D+.03),RM);}
  {const p=A[0],q=A[n];quadUV(F.P(c[0],c[1],D),F.P(...q,D),F.P(...p,D),F.P(c[0],c[1],D),uv(...c),uv(...q),uv(...p),uv(...c),m);}
  [[96,132,60,0],[318,82,54,1],[210,96,46,2]].forEach(([x,y,r,k])=>{const s=cs-R+x/416*2*R,Y=top-y/344*(top-yb),q=r/416*2*R;live(3,F,s-q,s+q,Y-q*.95,Y+q*.95,D+.045,'dk_fw'+k);});}
 // ---- black band with the name ----
 F.box(-.1,8.85,4.95,6.8,.05,.85,M('dk_sign',{em:1.25,emD:.12,max:4.6}),BLK,'');F.box(-.1,F.L,6.8,7.12,.05,.70,DARK,DARK,'');[1.2,3.4,5.6,7.8].forEach(s=>{beam(F.P(s,7.1,.6),F.P(s,7.5,1.25),.03,BLK);F.box(s-.16,s+.16,7.4,7.62,1.1,1.36,lamp([1,1,1],1.4,.1),BLK,'');});
 F.box(-.1,F.L,4.58,4.93,0,1.15,DARK,DARK,'');for(let i=0;i<5;i++)F.box(1+i*1.7,1.35+i*1.7,4.545,4.58,.4,.75,lamp([1,1,.95],1.5,.4),STEEL,'t');
 F.r(8.85,F.L,4.9,6.8,.02,SW);[10.2,11.9].forEach(s=>F.box(s-.25,s+.25,5.0,5.2,.3,.9,DARK,DARK,''));
 // ---- shop front ----
 F.r(0,.75,0,4.6,0,SW);F.box(7.85,8.95,0,4.6,-.1,.04,SW,SW,'tu');F.box(7.85,8.95,0,.9,.04,.06,M('white',{c:[.26,.26,.28]}),DARK,'u');F.box(.75,7.85,3.45,4.5,-.1,.22,M('dk_row',{em:.95,emD:.2,max:9}),DARK,'');
 F.r(.75,7.85,.03,3.45,-.7,M('dk_in',{em:1.0,emD:.3,max:9}));F.flat(.75,7.85,.03,-.7,0,M('floor',{rep:[1.5,1.5],em:.25,c:[1,.8,1]}));F.flat(.75,7.85,3.45,-.7,0,lamp([.60,.32,1],.8,.2),true);
 [[.75,1],[7.85,-1]].forEach(([s,d])=>{const a=F.P(s,.03,d>0?0:-.7),b=F.P(s,.03,d>0?-.7:0);quad(a,b,[b[0],3.45,b[2]],[a[0],3.45,a[2]],lamp([.42,.18,1],.95,.2));F.box(s-.06,s+.06,.03,3.45,-.05,.06,RED,RED,'tu');});
 F.box(.7,7.9,3.36,3.48,-.1,.10,RED,RED,'');[[.15,2.75],[4.75,7.2]].forEach(([a,b])=>F.box(a,b,.03,1.55,.12,.62,M('dk_gacha',{em:.16,max:9}),GREY,''));
 // way up to the Mimatsu Building on the right
 F.box(8.95,F.L,3.4,4.58,-.1,.20,M('white',{c:[.90,.89,.86],em:.25}),GREY,'');F.r(9.0,F.L-.05,3.5,4.2,.215,M('dk_mim',{em:.62,max:9}));F.r(8.95,10.1,0,3.4,0,SW);F.box(9.05,10.0,1.0,2.4,0,.06,M('dk_list',{em:.4,max:9,uv:[0,.7,1,1]}),GREY,'');
 shop(F,10.1,F.L-.15,.03,3.4,2.4,'dk_hall',{w:3.5,em:1.12,d:-.25,m:1.15,frame:M('white',{c:[.62,.52,.36]})});F.r(F.L-.15,F.L,0,3.4,0,SW);
 // ---- sleeve signs: tenants on white plates in green light on the right; Dai-23 Keiwa next door on the left ----
 const pole=(f,s,y0,y1,w,t,em)=>{f.vert(s,y0,y1,w,.34,.30,t,em);[[.30+w-.02,.30+w+.05]].forEach(([a,b])=>f.box(s-.19,s+.19,y0-.05,y1+.05,a,b,GRN,GRN,''));};
 pole(F,13.35,7.3,26.3,1.45,'dk_list',1.12);
 {const K=new Fac(13.25,78.7,13.25,85.85);K.vert(6.75,9.5,19.5,1.25,.30,.10,'dk_keiwa',1.2);K.box(6.6,6.9,20.2,27.5,.1,1.4,GRN,GRN,'');}}

const want=(process.env.ONLY||'nanko,kikura,prince,round1,mimatsu').split(',');
const ALL={nanko,kikura,prince,round1,mimatsu};
want.forEach(k=>ALL[k]&&ALL[k]());
// neighbours, only for shade: Dai-23 Keiwa, white building west of Prince, ZERO-ish block north of Kikura
setPart('_occ');[[[[37.3,67.3],[14.3,67.3],[14.3,78.6],[37.3,78.6]],30],[[[-14.95,43],[-73,43],[-73,64.6],[-14.95,64.6]],43]].forEach(([P,h])=>{sides(P).forEach(f=>f.r(0,f.L,0,h,0,Object.assign({},GREY,{max:20})));});
want.concat(Object.keys(OUT)).filter((k,i,a)=>a.indexOf(k)===i&&!(ALL[k]&&want.includes(k))).forEach(k=>sides(OUT[k]).forEach(f=>f.r(0,f.L,0,{prince:28,round1:44,mimatsu:32}[k]||25,0,Object.assign({},GREY,{max:20}))));
const R=E.bake(OUTDIR,{ob:131});

/* ---------- light and shade on the pavement ---------- */
{const {cast,Q,DIR,EXN}=R,G={a0:-44,a1:56,b0:70,b1:194,step:.5},gw=(G.a1-G.a0)/G.step,gh=(G.b1-G.b0)/G.step,gb=Buffer.alloc(gw*gh*4),D2=DIR.filter((_,i)=>i%2==0);
 const inside=(a,b)=>Object.values(OUT).some(P=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[i],q=P[j];if((p[1]>b)!==(q[1]>b)&&a<(q[0]-p[0])*(b-p[1])/(q[1]-p[1])+p[0])c=!c;}return c;});
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const a=G.a0+(i+.5)*G.step,b=G.b0+(j+.5)*G.step,o=(j*gw+i)*4;if(inside(a,b)){gb[o+3]=255;continue;}let sky=0;const n=[0,0,0];
  for(const d of D2){const h=cast(a,.05,b,d[0],d[2],d[1],300);if(h<0){sky++;continue;}const q=Q[h>>1];if(q.n[0]*d[0]+q.n[1]*d[2]+q.n[2]*d[1]>0||q.part==='_occ')continue;for(let c=0;c<3;c++)n[c]+=q.rN[c];}
  for(let c=0;c<3;c++)gb[o+c]=Math.min(255,Math.round(Math.pow(n[c]/D2.length*.45*EXN,1/2.2)*255));gb[o+3]=Math.round(255*sky/D2.length);}
 fs.writeFileSync(path.join(__dirname,'ground.raw'),gb);fs.writeFileSync(path.join(__dirname,'ground.json'),JSON.stringify(Object.assign(G,{w:gw,h:gh})));}
