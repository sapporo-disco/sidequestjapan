// The Sapporo TV Tower (TVT in underground.js, tools/tvtower/README.md): stands on the four feet the city survey
// has, reaches 144 m, deck at 90 m, clock on four sides, the police box and the store house at its foot on their surveyed outlines, light enough for a phone, nothing out over the road.
// Usage: node tools/check_tvtower.js [--selftest]   Written 2026-12-31 (Claude).
const {load}=require('./scene_headless.js'),G=require('./ground_data.js');
const C=Math.cos(0.184),S=Math.sin(0.184);
// 大通交番 at the north-west foot: the survey's outline (tower's own frame), a little room for lamps
const kb=[-14.1,-31.1,-4.6,-21.6];function KB(x,y,z){return x>kb[0]-0.5&&x<kb[2]+0.5&&z>kb[1]-0.3&&z<kb[3]+0.3&&y<11||ST(x,y,z)||x>-20.2&&x<-18.4&&z>-33.5&&z<-32.6&&y<8;}
// the cream store house (survey outline, stair on its west side); the street lamp is the last box of KB
const sh=[11.9,-26.9,19.9,-20.5];function ST(x,y,z){return x>sh[0]-1.15&&x<sh[2]+0.35&&z>sh[1]-0.4&&z<sh[3]+0.35&&y<9.2;}
function check(g,feet){const bad=[],P={};g.children.forEach(o=>P[o.name]=o);
 for(const n of ['tvt_steel','tvt_solid','tvt_clock','tvt_lamps','tvt_ground'])if(!P[n]){bad.push(n+' missing');return bad;}
 let tri=0;for(const k in P){const q=P[k].geometry;if(P[k].isMesh)tri+=q.index.count/3;const a=q.attributes.position;let far=0;
  for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);if(!(isFinite(x)&&isFinite(y)&&isFinite(z))||y<-0.1||y>145||(k!=='tvt_ground'&&!KB(x,y,z)&&Math.max(Math.abs(x),Math.abs(z))>21))far++;}
  if(far)bad.push(k+': '+far+' corners off the lot, below ground or in the sky');}
 if(tri>20000)bad.push(tri+' triangles: too heavy');
 const a=P.tvt_steel.geometry.attributes.position;let top=0;const near=feet.map(()=>1e9);
 for(let i=0;i<a.count;i++){const y=a.getY(i);top=Math.max(top,y);if(y<0.5){const x=a.getX(i),z=a.getZ(i),wx=g.position.x+C*x+S*z,wz=g.position.z-S*x+C*z;feet.forEach((f,j)=>near[j]=Math.min(near[j],Math.hypot(wx-f[0],wz-f[1])));}}
 if(Math.abs(top-144)>0.3)bad.push('height '+top.toFixed(1)+' m, not 144');
 near.forEach((d,j)=>{if(d>2.5)bad.push('foot '+j+' is '+d.toFixed(1)+' m from the surveyed one');});
 const s=P.tvt_solid.geometry.attributes.position,e=[1e9,1e9,-1e9,-1e9];for(let i=0;i<s.count;i++){const x=s.getX(i),z=s.getZ(i);if(z<-21&&x<0&&x>-18){e[0]=Math.min(e[0],x);e[1]=Math.min(e[1],z);e[2]=Math.max(e[2],x);e[3]=Math.max(e[3],z);}}
 e.forEach((v,j)=>{if(!(Math.abs(v-kb[j])<0.6))bad.push('police box: side '+'WNES'[j]+' is '+Math.abs(v-kb[j]).toFixed(1)+' m off the surveyed outline');});
 const h=[1e9,1e9,-1e9,-1e9];for(let i=0;i<s.count;i++){const x=s.getX(i),z=s.getZ(i);if(z<-20.2&&x>9){h[0]=Math.min(h[0],x);h[1]=Math.min(h[1],z);h[2]=Math.max(h[2],x);h[3]=Math.max(h[3],z);}}
 h[0]+=1.05;h.forEach((v,j)=>{if(!(Math.abs(v-sh[j])<0.6))bad.push('store house: side '+'WNES'[j]+' is '+Math.abs(v-sh[j]).toFixed(1)+' m off the surveyed outline');});
 const c=P.tvt_clock.geometry,sides=new Set();for(let i=0;i<c.attributes.position.count;i+=4)if(c.attributes.k.getX(i)>0.5){const x=c.attributes.position.getX(i)+c.attributes.position.getX(i+1),z=c.attributes.position.getZ(i)+c.attributes.position.getZ(i+1);sides.add(Math.abs(x)>Math.abs(z)?(x>0?'E':'W'):(z>0?'S':'N'));}
 if(sides.size!==4)bad.push('clock on '+sides.size+' sides');
 check.tri=tri;return bad;}
(async()=>{const {scene}=await load('ja'),feet=[];let g=null;scene.children.forEach(o=>{if(o.name==='tvtower')g=o;});
 if(!g){console.log('check_tvtower: the tower is not in the scene');process.exit(1);}
 G.readPlateau().roofs.forEach(r=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;r.tris.forEach(t=>{for(let q=0;q<6;q+=2){x0=Math.min(x0,t[q]);x1=Math.max(x1,t[q]);z0=Math.min(z0,t[q+1]);z1=Math.max(z1,t[q+1]);}});
  const x=(x0+x1)/2,z=(z0+z1)/2;if(r.h<2.5&&x1-x0<6&&z1-z0<6&&Math.hypot(x-360.9,z+234.1)>20&&Math.hypot(x-360.9,z+234.1)<28)feet.push([x,z]);});
 const bad=feet.length===4?check(g,feet):['the survey has '+feet.length+' feet here, not 4'];
 if(process.argv.includes('--selftest')&&!bad.length){const x=g.position.x;g.position.x+=6;if(!check(g,feet).some(m=>/foot/.test(m)))bad.push('selftest: moved tower not caught');g.position.x=x;
  const a=g.children.find(o=>o.name==='tvt_solid').geometry.attributes.position,v=a.getX(5);a.setX(5,60);if(!check(g,feet).some(m=>/off the lot/.test(m)))bad.push('selftest: piece off the lot not caught');a.setX(5,v);
  const w=[];for(let i=0;i<a.count;i++)if(a.getZ(i)<-21){w.push([i,a.getX(i)]);a.setX(i,a.getX(i)-3);}if(!check(g,feet).some(m=>/police box/.test(m)))bad.push('selftest: moved police box not caught');w.forEach(q=>a.setX(q[0],q[1]));
  if(!bad.length)console.log('  selftest: 3 of 3 caught');}
 if(bad.length){console.log('check_tvtower: '+bad.length+' problem(s)\n  '+bad.join('\n  '));process.exit(1);}
 console.log('check_tvtower: ok ('+check.tri+' triangles)');})();
