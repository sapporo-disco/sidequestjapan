#!/usr/bin/env node
// Signs that hang in the air: every signPlane / texPlane, and every other upright picture
// sheet of 20 m2 or more, of the running scene must have
// something drawn right behind it (a wall within 1.6 m), or stand on something
// (posts, a roof, a wall top, the ground within 0.8 m under its lower edge).
//   node tools/check_signs.js          list + exit 1 when a sign floats
//   node tools/check_signs.js --selftest   hangs a sign in the air and wants it caught
const fs=require('fs'),path=require('path'),{load}=require('./scene_headless.js');
const SELF=process.argv.includes('--selftest');
(async()=>{
 const {scene,THREE,uZones}=await load('ja',{stacks:true,search:'?wi=20261220'});
 const C=12,grid=new Map(),v=[0,1,2].map(()=>new THREE.Vector3()),m4=new THREE.Matrix4(),mw=new THREE.Matrix4(),signs=[];
 const key=(a,b)=>a*100003+b,q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3(),n=new THREE.Vector3();
 const line=st=>(String(st).match(/underground\.js:(\d+)/g)||[]).map(a=>+a.split(':')[1]);
 if(SELF){const m=new THREE.Mesh(new THREE.PlaneGeometry(20,5),new THREE.MeshBasicMaterial({map:new THREE.Texture()}));m.position.set(100,20,172);m.userData.st='at signPlane (underground.js:1)';scene.add(m);}
 scene.updateMatrixWorld(true);
 (function walk(o){if(!o.visible)return;o.children.forEach(walk);if(!o.isMesh||!o.geometry||!o.geometry.attributes.position)return;
  const st=o.userData.st||'',g=o.geometry,mt=[].concat(o.material)[0];
  if(g.type==='PlaneGeometry'&&(/signPlane|texPlane/.test(st)||(mt&&mt.map&&!o.isInstancedMesh&&g.parameters.width*g.parameters.height>=20))){o.matrixWorld.decompose(p,q,s);if(p.y<0)return;
   n.set(0,0,1).applyQuaternion(q);if(Math.abs(n.y)>0.5)return;
   signs.push({x:p.x,y:p.y,z:p.z,w:g.parameters.width*s.x,h:g.parameters.height*s.y,n:n.clone(),u:new THREE.Vector3(1,0,0).applyQuaternion(q),line:line(st),tex:mt.map&&mt.map.uuid});return;}
  if(mt&&mt.opacity!==undefined&&mt.opacity<0.35&&!mt.isShaderMaterial)return;
  if(/makeDestPin|destPin|startMarker/i.test(st))return;
  const P=g.attributes.position,I=g.index,N=I?I.count:P.count,K=o.isInstancedMesh?o.count:1;
  for(let k=0;k<K;k++){mw.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,m4);mw.multiply(m4);}
   for(let i=0;i+2<N;i+=3){for(let j=0;j<3;j++)v[j].fromBufferAttribute(P,I?I.getX(i+j):i+j).applyMatrix4(mw);
    const y1=Math.max(v[0].y,v[1].y,v[2].y);if(y1<-0.5)continue;
    const x0=Math.min(v[0].x,v[1].x,v[2].x),x1=Math.max(v[0].x,v[1].x,v[2].x),z0=Math.min(v[0].z,v[1].z,v[2].z),z1=Math.max(v[0].z,v[1].z,v[2].z);
    if(x1-x0>900||z1-z0>900)continue;
    const t=[v[0].x,v[0].y,v[0].z,v[1].x,v[1].y,v[1].z,v[2].x,v[2].y,v[2].z];
    for(let a=Math.floor(x0/C);a<=Math.floor(x1/C);a++)for(let b=Math.floor(z0/C);b<=Math.floor(z1/C);b++){const kk=key(a,b);let l=grid.get(kk);if(!l)grid.set(kk,l=[]);l.push(t);}}}
 })(scene);
 // segment o -> o+d (length 1) against the triangles of its cells
 function hit(ox,oy,oz,dx,dy,dz){const seen=new Set();
  for(const [a,b] of[[ox,oz],[ox+dx,oz+dz]]){const kk=key(Math.floor(a/C),Math.floor(b/C));if(seen.has(kk))continue;seen.add(kk);
   for(const t of grid.get(kk)||[]){
    const ex=t[3]-t[0],ey=t[4]-t[1],ez=t[5]-t[2],fx=t[6]-t[0],fy=t[7]-t[1],fz=t[8]-t[2];
    const px=dy*fz-dz*fy,py=dz*fx-dx*fz,pz=dx*fy-dy*fx,det=ex*px+ey*py+ez*pz;if(Math.abs(det)<1e-9)continue;
    const tx=ox-t[0],ty=oy-t[1],tz=oz-t[2],u=(tx*px+ty*py+tz*pz)/det;if(u<0||u>1)continue;
    const qx=ty*ez-tz*ey,qy=tz*ex-tx*ez,qz=tx*ey-ty*ex,w=(dx*qx+dy*qy+dz*qz)/det;if(w<0||u+w>1)continue;
    const r=(fx*qx+fy*qy+fz*qz)/det;if(r>=0&&r<=1)return true;}}
  return false;}
 const bad=[];const done=new Set();
 for(const g of signs){const id=[g.x.toFixed(1),g.y.toFixed(1),g.z.toFixed(1),g.w.toFixed(1)].join();if(done.has(id))continue;done.add(id);
  let wall=0,foot=0;const N=9;
  for(let i=0;i<N;i++){const f=((i+.5)/N-.5)*g.w,x=g.x+g.u.x*f,z=g.z+g.u.z*f;
   for(const h of[-.35,0,.35]){const y=g.y+g.h*h,L=1.6;
    if(hit(x,y,z,-g.n.x*L,0,-g.n.z*L)||hit(x,y,z,g.n.x*L,0,g.n.z*L))wall++;}
   for(const o of[-.4,0,.4])if(hit(x+g.n.x*o,g.y-g.h/2+0.15,z+g.n.z*o,0,-0.95,0)||hit(x+g.n.x*o,g.y+g.h/2-0.15,z+g.n.z*o,0,0.95,0)){foot++;break;}} // stands on it, or hangs from it
  let pole=0;for(const e of[-1,1])for(const h of[-.3,0,.3])if(hit(g.x+g.u.x*g.w*.49*e,g.y+g.h*h,g.z+g.u.z*g.w*.49*e,g.u.x*e*.9,0,g.u.z*e*.9))pole++; // a flag on its pole
  if(pole>1)continue;
  if(wall/(N*3)>=0.2||foot/N>=0.2)continue;
  bad.push({x:+g.x.toFixed(0),z:+g.z.toFixed(0),y0:+(g.y-g.h/2).toFixed(1),w:+g.w.toFixed(0),h:+g.h.toFixed(1),wall,foot,line:g.line});}
 const src=fs.readFileSync(path.join(__dirname,'../dist/underground/underground.js'),'utf8').split('\n');
 bad.sort((a,b)=>b.w-a.w);
 console.log(`signs: ${done.size}, hanging in the air: ${bad.length}`);
 for(const b of bad){const l=b.line.find(k=>!/function (signPlane|texPlane)|new THREE\.Mesh\(new THREE\.PlaneGeometry\(w,h\)|^\s*\[ry,ry\+Math\.PI\]/.test(src[k-1]||''))||b.line[0];
  console.log(`  ${b.w}x${b.h} m at ${b.x},${b.z} lower edge ${b.y0} m | wall ${b.wall}/27 foot ${b.foot}/9 | line ${l}: ${(src[l-1]||'').trim().slice(0,90)}`);}
 if(SELF){const ok=bad.some(b=>b.x===100&&b.z===172&&b.w===20);console.log(ok?'selftest: ok':'selftest: FAIL');process.exit(ok?0:1);}
 console.log(bad.length?'check_signs: FAIL':'check_signs: ok');process.exit(bad.length?1:0);
})();
