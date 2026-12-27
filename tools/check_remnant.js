// Left-over pieces of survey houses round hand-made buildings (2026-12-27, the Tokyu department store).
// check_overlap asks whether a whole data house stands inside a hand-made one. It cannot see the opposite: a hand-made
// box that is too wide swallows most of the neighbour, the neighbour's roof is taken away, and the strip of it that
// sticks out stays behind as a bare screen. This one draws a height map (1 m) of what is really on the page and asks:
//  SCREEN  an upright survey wall with no roof (survey or hand-made) behind its top edge
//  REST    a survey roof that is gone, with 25 m2 or more of it bare ground beside the hand-made body that took it
//  CUT     a survey house that is drawn, with 25 m2 or more of its roof inside a higher hand-made body
// Usage: node tools/check_remnant.js [--list] [--at x z r] [--update] [--selftest]
const path=require('path'),fs=require('fs'),G=require('./ground_data');const {load}=require('./scene_headless');
const LIST=process.argv.includes('--list'),AT=process.argv.indexOf('--at')>0?process.argv.slice(process.argv.indexOf('--at')+1).map(Number):null,SELF=process.argv.includes('--selftest');
const X0=-1800,Z0=-1700,NX=2900,NZ=3700,key=(x,z)=>{const i=Math.floor(x-X0),j=Math.floor(z-Z0);return i<0||j<0||i>=NX||j>=NZ?-1:j*NX+i;};
const KF=path.join(__dirname,'remnant_known.json'),KNOWN=fs.existsSync(KF)?JSON.parse(fs.readFileSync(KF)):[]; // [kind,x,z,m2], looked at from above and in the pictures 2026-12-27; only shrinks
const GONE=(m=>JSON.parse('['+m[1].replace(/\/\/.*$/gm,'')+']'))(fs.readFileSync(path.join(__dirname,'build_street_fit.js'),'utf8').match(/const GONE=\[([\s\S]*?)\];/)); // lots cleared since the survey
(async()=>{const r=await load('ja',{stacks:true,search:'?wi=20261220'});const {scene,THREE}=r;scene.updateMatrixWorld(true);
 const city=new Float32Array(NX*NZ).fill(-99),hand=new Float32Array(NX*NZ).fill(-99),who=new Map(),walls=[];const v=new THREE.Vector3(),m4=new THREE.Matrix4();
 function fill(M,p,st){const [a,b,c]=p,d=(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]);if(Math.abs(d)<0.05)return;
  const x0=Math.floor(Math.min(a[0],b[0],c[0])),x1=Math.ceil(Math.max(a[0],b[0],c[0])),z0=Math.floor(Math.min(a[2],b[2],c[2])),z1=Math.ceil(Math.max(a[2],b[2],c[2]));if(x1-x0>400||z1-z0>400)return;
  for(let x=x0+.5;x<x1;x++)for(let z=z0+.5;z<z1;z++){const u=((x-a[0])*(c[2]-a[2])-(c[0]-a[0])*(z-a[2]))/d,w=((b[0]-a[0])*(z-a[2])-(x-a[0])*(b[2]-a[2]))/d;if(u<-1e-6||w<-1e-6||u+w>1+1e-6)continue;
   const y=a[1]+u*(b[1]-a[1])+w*(c[1]-a[1]),k=key(x,z);if(k>=0&&y>M[k]){M[k]=y;if(st)who.set(k,st);}}}
 function tris(g,mw,f){const P=g.attributes.position,I=g.index?g.index.array:null,n=I?I.length:P.count;for(let t=0;t+2<n;t+=3){const p=[];for(let q=0;q<3;q++){v.fromBufferAttribute(P,I?I[t+q]:t+q).applyMatrix4(mw);p.push([v.x,v.y,v.z]);}f(p);}}
 (function walk(o){if(!o.visible)return;o.children.forEach(walk);if(!o.isMesh||!o.geometry||!o.geometry.attributes.position)return;const mt=[].concat(o.material)[0],g=o.geometry;if(!mt||/Sphere|Plane|Circle|Ring/.test(g.type))return;
  if(mt.type==='ShaderMaterial'){tris(g,o.matrixWorld,p=>{const ux=p[1][0]-p[0][0],uy=p[1][1]-p[0][1],uz=p[1][2]-p[0][2],wx=p[2][0]-p[0][0],wy=p[2][1]-p[0][1],wz=p[2][2]-p[0][2];const nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,L=Math.hypot(nx,ny,nz);if(L<0.02)return;if(Math.abs(ny)/L>0.3)fill(city,p);else if(L>2)walls.push([p,nx/L,nz/L,L/2]);});return;}
  if(g.attributes.position.count>60000)return;const st=o.userData.st;
  const f=(mw,s)=>tris(g,mw,p=>{if(Math.min(p[0][1],p[1][1],p[2][1])<2.5)return;fill(hand,p,s);});
  if(o.isInstancedMesh)for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.premultiply(o.matrixWorld);f(m4,o.userData.stList&&o.userData.stList[i]);}else f(o.matrixWorld,st);})(scene);
 const name=s=>{const l=String(Array.isArray(s)?s.join('\n'):s&&s.stack||s||'').match(/at (?!new )([\w.]+) \(/g)||[];return l.map(q=>q.slice(3,-2)).filter(q=>!/lmBox|faceBox|texBox|stStack|batch|Object|lmAdd/.test(q)).slice(0,2).join('<');};
 const out=[],push=(kind,x,z,a,h,s)=>{if(GONE.some(b=>x>b[0]-3&&x<b[2]+3&&z>b[1]-3&&z<b[3]+3))return;out.push({kind,x:Math.round(x),z:Math.round(z),a:Math.round(a),h:+h.toFixed(0),s});};
 if(SELF){const q=G.readPlateau().roofs.filter(q=>q.h>25&&q.h<50&&Math.hypot(q.tris[0][0]+600,q.tris[0][1]-300)<200&&G.area).map(q=>[q,q.tris.reduce((s,t)=>s+Math.abs((t[2]-t[0])*(t[5]-t[1])-(t[4]-t[0])*(t[3]-t[1]))/2,0)]).sort((a,b)=>b[1]-a[1])[0][0]; // the Tokyu case: a hand-made body takes one half of a house, the rest of it goes with it
  let mx=0;q.tris.forEach(t=>mx+=(t[0]+t[2]+t[4])/3/q.tris.length);q.tris.forEach(t=>{for(let x=Math.floor(Math.min(t[0],t[2],t[4]))+.5;x<Math.max(t[0],t[2],t[4]);x++)for(let z=Math.floor(Math.min(t[1],t[3],t[5]))+.5;z<Math.max(t[1],t[3],t[5]);z++)if(G.inTri(t,x,z)){const k=key(x,z);city[k]=-99;if(x<mx)hand[k]=60;}});}
 // REST and CUT, roof by roof
 G.readPlateau().roofs.forEach(q=>{if(q.h<4)return;let n=0,cx=0,cz=0,bare=0,cut=0,by=0,h=0,s='';const seen=new Set();
  q.tris.forEach(t=>{const x0=Math.floor(Math.min(t[0],t[2],t[4])),x1=Math.ceil(Math.max(t[0],t[2],t[4])),z0=Math.floor(Math.min(t[1],t[3],t[5])),z1=Math.ceil(Math.max(t[1],t[3],t[5]));if(x1-x0>300||z1-z0>300)return;
   for(let x=x0+.5;x<x1;x++)for(let z=z0+.5;z<z1;z++){if(!G.inTri(t,x,z))continue;const k=key(x,z);if(k<0||seen.has(k))continue;seen.add(k);n++;cx+=x;cz+=z;const C=city[k],H=hand[k];
    if(H>=q.h-3||H>8){by++;if(!s&&who.get(k))s=name(who.get(k));}
    if(Math.max(C,H)<Math.min(3,q.h-1))bare++;else if(C>=q.h-1&&H>C+0.5)cut++;}});
  if(!n)return;cx/=n;cz/=n;
  if(bare>=25&&by>=5&&bare<n*0.95)push('REST',cx,cz,bare,q.h,s);
  if(cut>=25&&cut<n*0.95)push('CUT',cx,cz,cut,q.h,s);});
 // SCREEN
 const sc=new Map();walls.forEach(([p,nx,nz,A])=>{const top=Math.max(p[0][1],p[1][1],p[2][1]);if(top<4||A<4)return;const cx=(p[0][0]+p[1][0]+p[2][0])/3,cz=(p[0][2]+p[1][2]+p[2][2])/3;
  let ok=false;for(const s of [1.3,-1.3,2.2,-2.2]){const k=key(cx+nx*s,cz+nz*s);if(k<0||Math.max(city[k],hand[k])>=top*0.6){ok=true;break;}}
  if(ok)return;let near=false;for(let d=3;d<=12&&!near;d+=3)for(let a=0;a<8;a++){const k=key(cx+d*Math.cos(a*.785),cz+d*Math.sin(a*.785));if(k>=0&&hand[k]>8){near=true;break;}}
  const id=Math.round(cx/12)+','+Math.round(cz/12);const e=sc.get(id)||{a:0,x:0,z:0,h:0,near:false};e.a+=A;e.x+=cx*A;e.z+=cz*A;e.h=Math.max(e.h,top);e.near=e.near||near;sc.set(id,e);});
 sc.forEach(e=>{if(e.a>=40)push(e.near?'SCREEN':'SCREEN-far',e.x/e.a,e.z/e.a,e.a,e.h,'');});
 const c={};out.forEach(o=>c[o.kind]=(c[o.kind]||0)+1);
 // SCREEN-far (no hand-made building near) are the survey's own thin walls, at the edge of its data
 const fresh=out.filter(o=>o.kind!=='SCREEN-far'&&!KNOWN.some(k=>k[0]===o.kind&&Math.hypot(k[1]-o.x,k[2]-o.z)<8&&o.a<=k[3]*1.15+15));
 if(process.argv.includes('--update')){fs.writeFileSync(KF,'[\n'+out.filter(o=>o.kind!=='SCREEN-far').map(o=>JSON.stringify([o.kind,o.x,o.z,o.a])).join(',\n')+'\n]\n');console.log('written');process.exit();}
 (LIST?out:AT?out.filter(o=>Math.hypot(o.x-AT[0],o.z-AT[1])<AT[2]):fresh).sort((a,b)=>b.a-a.a).slice(0,LIST||AT?400:30).forEach(o=>console.log(' ',o.kind.padEnd(10),(o.x+','+o.z).padEnd(12),o.a+' m2','h'+o.h,o.s));
 console.log('left-over pieces:',JSON.stringify(c),'known',KNOWN.length,'NEW',fresh.length);const bad=SELF?!fresh.length:fresh.length>0;console.log(SELF?(bad?'selftest: FAIL (missed)':'selftest ok (caught)'):bad?'check_remnant: FAIL':'check_remnant: ok');process.exit(bad?1:0);})();
