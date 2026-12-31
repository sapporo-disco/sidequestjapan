// node tools/nightlook/shoot.js DIST PREFIX name,... HOUR,... [URLQ]   fixed eyes round the crossing; env W,H (585,1000)
const {open}=require('./page.js');const [,,DIST,PRE,LIST,HRS,Q]=process.argv;
const V={xn:[-3,1.6,-34,4,9,20,72],xs:[2,1.6,30,4,8,-30,72],xw:[-30,1.6,2,20,8,4,72],xe:[34,1.6,4,-20,9,-2,72],st:[1,1.6,45,0,7,130,72],sn:[3,1.6,112,-1,8,0,72],swk:[9.5,1.6,60,10,4,100,72],
 s5w:[-20,1.6,131,-90,10,128,70],s5e:[22,1.6,131,90,9,135,70],coc:[-9.5,1.6,22,-22,4,10,72],foot:[10.5,1.6,132,16,3,146,72],up:[-20,55,-60,8,6,40,60],hi1:[-10,90,-40,8,0,60,60],hi2:[-60,170,-120,8,0,70,55]};
// where アニキ stood on 2026-12-31 (tools/minami5/shoot.js)
const P={'p-nk':[6.26,1.61,122.95,-68.65,9.07,1013],'p-pr':[4.48,1.67,124.76,223.41,15.57,1426],'p-dk':[5.8,1.6,91.75,88.11,23.07,807]};
for(const k in P){const p=P[k],y=p[3]*Math.PI/180,t=p[4]*Math.PI/180;V[k]=[p[0],p[1],p[2],p[0]+50*Math.sin(y)*Math.cos(t),p[1]+50*Math.sin(t),p[2]-50*Math.cos(y)*Math.cos(t),2*Math.atan(1000/p[5])*180/Math.PI];}
(async()=>{const m=await open(DIST,+(process.env.W||585),+(process.env.H||1000),Q);
 for(const h of HRS.split(','))for(const n of LIST.split(',')){await m.see(V[n],+h);await m.pg.screenshot({path:PRE+n+'-'+h+'.png'});
  console.log(n,h,await m.pg.evaluate(()=>{const r=window.__D,n=window.__E-window.__E0;return n>0?'drawings '+Math.round((r[0]-window.__D0[0])/n)+' triangles '+Math.round((r[1]-window.__D0[1])/n):'';}));}
 await m.close();process.exit(0);})().catch(e=>{console.log(e);process.exit(1);});
