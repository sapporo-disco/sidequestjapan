// What stands on the ground round Sapporo Station: every wall, trunk, post and
// box of the real scene that crosses the first 1.5 m above the ground, drawn
// into a height raster. contact.py turns it into dist/underground/station/contact.webp.
//   node tools/station/contact.js OUT.bin   (writes OUT.bin and OUT.json)
const fs=require('fs'),path=require('path'),{load}=require('../scene_headless.js');
const C=Math.cos(.184),S=Math.sin(.184);
// street grid metres (see build.py): a = east of Ekimae-dori, s = south of the Susukino crossing
const A0=-330,A1=406.4,S0=-1560,S1=-968,N=1472,M=1184,PX=(A1-A0)/N; // 0.5003 m a pixel
(async()=>{
 const {scene,THREE,uZones}=await load('ja',{stacks:true,search:'?wi=20261226'}); // station trees up, no Christmas market
 const v=[0,1,2].map(()=>new THREE.Vector3()),im=new THREE.Matrix4(),mw=new THREE.Matrix4();
 const g=new Float32Array(N*M),st=new Float32Array(N*M),by={};
 const L=(x,z)=>{const u=x-110.5,w=z-380.5;return[C*u-S*w,S*u+C*w];};
 const cut=(x,y,z)=>uZones.some(q=>y<q[3]+2&&Math.hypot(x-q[0],z-q[1])<q[2]);
 function seg(p,q,h,out){const n=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/PX*2));
  for(let i=0;i<=n;i++){const a=p[0]+(q[0]-p[0])*i/n,s=p[1]+(q[1]-p[1])*i/n,x=Math.floor((a-A0)/PX),y=Math.floor((s-S0)/PX);
   if(x>=0&&x<N&&y>=0&&y<M){const k=y*N+x;if(h>out[k])out[k]=h;}}}
 function tri(t,isB,out){const ys=t.map(p=>p.y),lo=Math.min(...ys),hi=Math.max(...ys);if(lo>1.5||hi<1.0)return 0;
  if(isB&&cut((t[0].x+t[1].x+t[2].x)/3,1,(t[0].z+t[1].z+t[2].z)/3))return 0;
  for(const Y of[1.05,1.45]){const pts=[];
   for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3];if((a.y-Y)*(b.y-Y)<0){const k=(Y-a.y)/(b.y-a.y);pts.push(L(a.x+(b.x-a.x)*k,a.z+(b.z-a.z)*k));}}
   if(pts.length===2)seg(pts[0],pts[1],hi,out);}
  return 1;}
 scene.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.attributes.position)return;
  let p=o,station=false;while(p){if(!p.visible)return;if(/station/i.test(p.name||''))return;p=p.parent;}
  const mt=[].concat(o.material)[0];if(mt&&mt.userData&&mt.userData.surface)return; // exit dots: a map sign, not a thing
  if(mt&&mt.opacity!==undefined&&mt.opacity<0.3&&!mt.isShaderMaterial)return;
  const S_=(o.userData.st||'');station=/sapporoStation/.test(S_);if(/makeDestPin|destPin|startMarker|startBeam/i.test(S_))return;
  const P=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:P.count,K=o.isInstancedMesh?o.count:1,isB=!!(mt&&mt.uniforms&&mt.uniforms.uZones);
  let c=0;for(let k=0;k<K;k++){mw.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,im);mw.multiply(im);}
   for(let i=0;i+2<n;i+=3){for(let j=0;j<3;j++)v[j].fromBufferAttribute(P,I?I.getX(i+j):i+j).applyMatrix4(mw);
    const q=L(v[0].x,v[0].z);if(q[0]<A0-60||q[0]>A1+60||q[1]<S0-60||q[1]>S1+60)continue;c+=tri(v,isB,station?st:g);}}
  if(c){const nm=isB?'city buildings':((S_.match(/at (?:Object\.)?(\w+) \(underground/g)||[]).slice(0,3).join('<').replace(/at |Object\.| \(underground/g,'')||o.type+' '+o.renderOrder);by[nm]=(by[nm]||0)+c;}});
 // the baked station itself: feet of its wall pieces
 const J=JSON.parse(fs.readFileSync(path.join(__dirname,'../../dist/underground/station/station.json'),'utf8'));st.fill(0);
 for(let i=0;i<J.i.length;i+=3){const t=[0,1,2].map(j=>{const k=J.i[i+j]*3;return{a:J.p[k],y:J.p[k+1],s:J.p[k+2]};});
  const hi=Math.max(...t.map(p=>p.y));if(Math.min(...t.map(p=>p.y))>1||hi<2)continue;
  for(let j=0;j<3;j++){const p=t[j],q=t[(j+1)%3];if(p.y<1&&q.y<1)seg([p.a,p.s],[q.a,q.s],hi,st);}}
 fs.writeFileSync(process.argv[2],Buffer.concat([Buffer.from(g.buffer),Buffer.from(st.buffer)]));
 fs.writeFileSync(process.argv[2]+'.json',JSON.stringify({A0,A1,S0,S1,N,M,ground:J.ground}));
 console.log(Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,60).map(x=>x[1]+' '+x[0]).join('\n'));process.exit(0);
})();
