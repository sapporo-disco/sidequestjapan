// Every destination in the list against what stands on the map (2026-12-27, HOTEL NORTH CITY had lost its look and sign).
//  AWAY    the pin / arrival point is not on or beside a building (nothing 6 m high within 12 m)
//  NOSIGN  no sign with the place's name within 60 m
//  HIDDEN  there are such signs, but every one is inside or right behind another building
// Usage: node tools/check_dests.js [--list]
const fs=require('fs'),path=require('path');const {load}=require('./scene_headless');const LIST=process.argv.includes('--list');
const OKF=path.join(__dirname,'dests_ok.json'),OK=fs.existsSync(OKF)?JSON.parse(fs.readFileSync(OKF)):{}; // id: why
(async()=>{const r=await load('ja',{stacks:false,search:'?wi=20261220'});const {scene,THREE,F}=r;scene.updateMatrixWorld(true);const v=new THREE.Vector3(),n=new THREE.Vector3(),m4=new THREE.Matrix4();
 const X0=-1800,Z0=-2100,NX=2900,NZ=4600,T=new Float32Array(NX*NZ).fill(-99),key=(x,z)=>{const i=Math.floor(x-X0),j=Math.floor(z-Z0);return i<0||j<0||i>=NX||j>=NZ?-1:j*NX+i;},top=(x,z)=>{const k=key(x,z);return k<0?-99:T[k];};const signs=[];
 function fill(p){const [a,b,c]=p,d=(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]);if(Math.abs(d)<0.05||Math.min(a[1],b[1],c[1])<2.5)return;const x0=Math.floor(Math.min(a[0],b[0],c[0])),x1=Math.ceil(Math.max(a[0],b[0],c[0])),z0=Math.floor(Math.min(a[2],b[2],c[2])),z1=Math.ceil(Math.max(a[2],b[2],c[2]));if(x1-x0>400||z1-z0>400)return;
  for(let x=x0+.5;x<x1;x++)for(let z=z0+.5;z<z1;z++){const u=((x-a[0])*(c[2]-a[2])-(c[0]-a[0])*(z-a[2]))/d,w=((b[0]-a[0])*(z-a[2])-(x-a[0])*(b[2]-a[2]))/d;if(u<-1e-6||w<-1e-6||u+w>1+1e-6)continue;const y=a[1]+u*(b[1]-a[1])+w*(c[1]-a[1]),k=key(x,z);if(k>=0&&y>T[k])T[k]=y;}}
 (function walk(o){if(!o.visible)return;o.children.forEach(walk);if(!o.isMesh||!o.geometry||!o.geometry.attributes.position)return;const g=o.geometry;
  if(/Plane/.test(g.type)){if(o.userData.text){v.setFromMatrixPosition(o.matrixWorld);n.set(0,0,1).transformDirection(o.matrixWorld);signs.push({t:String(o.userData.text),x:v.x,y:v.y,z:v.z,nx:n.x,nz:n.z});}return;}
  if(/Sphere|Circle|Ring/.test(g.type)||g.attributes.position.count>60000&&[].concat(o.material)[0].type!=='ShaderMaterial')return;
  const P=g.attributes.position,I=g.index?g.index.array:null,N=I?I.length:P.count,f=mw=>{for(let t=0;t+2<N;t+=3){const p=[];for(let q=0;q<3;q++){v.fromBufferAttribute(P,I?I[t+q]:t+q).applyMatrix4(mw);p.push([v.x,v.y,v.z]);}fill(p);}};
  if(o.isInstancedMesh)for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.premultiply(o.matrixWorld);f(m4);}else f(o.matrixWorld);})(scene);
 const out=[];
 F.DESTS.forEach(d=>{const [x,z]=d.pos,want=(F.HOTEL_PERM.find(p=>p[0]===d.id)||[])[9];let near=99;for(let a=-12;a<=12;a++)for(let b=-12;b<=12;b++)if(top(x+a,z+b)>6)near=Math.min(near,Math.hypot(a,b));
  // a sign belongs to the place when it is within 45 m; the name is compared in the report
  const S=signs.filter(s=>Math.hypot(s.x-x,s.z-z)<60).map(s=>{let free=0;for(const q of[0.8,2,4,7,10])if(top(s.x+s.nx*q,s.z+s.nz*q)<s.y-1)free++;return Object.assign({free,d:Math.hypot(s.x-x,s.z-z)},s);});
  out.push({id:d.id,x,z,near,want,S,h:top(x,z)});});
 const texts=o=>{const M={};o.S.forEach(s=>{const e=M[s.t]||(M[s.t]={d:99,free:0,n:0});e.d=Math.min(e.d,s.d);e.n++;e.free=Math.max(e.free,s.free);});return M;};
 if(LIST||process.argv.includes('--json'))fs.writeFileSync('/tmp/dests.json',JSON.stringify(out.map(o=>({id:o.id,x:o.x,z:o.z,near:o.near,h:o.h,want:o.want,signs:texts(o)}))));
 // the names: tools/dests_signs.json says which sign belongs to which place (made once by hand from the list)
 const NF=path.join(__dirname,'dests_signs.json'),NM=fs.existsSync(NF)?JSON.parse(fs.readFileSync(NF)):{};let bad=0;const c={AWAY:0,NOSIGN:0,HIDDEN:0};
 out.forEach(o=>{if(OK[o.id]){return;}const M=texts(o),w=NM[o.id]||o.want,e=w&&M[w];let k=o.near>12?'AWAY':!e?'NOSIGN':e.free<3?'HIDDEN':'';if(k){c[k]++;bad++;console.log(' ',k.padEnd(7),o.id.padEnd(20),o.x+','+o.z,'wants',w||'-',LIST?JSON.stringify(Object.entries(M).filter(q=>q[1].d<45).map(q=>q[0]+' '+q[1].d.toFixed(0)+'m free'+q[1].free)):'');}});
 console.log('destinations:',out.length,JSON.stringify(c),'allowed with a reason:',Object.keys(OK).length);console.log('check_dests:',bad?'FAIL':'ok');process.exit(bad?1:0);})();
