// What is really at a place, from the truth data only (no guessing):
// PLATEAU buildings (roof tiers joined into one building) and OSM
// buildings (city2 + fill) near x,z, each with the rectangle that fits it
// (cx,cz,w,d,rot as underground.js boxes use) and heights.
// Usage: node tools/real_near.js X Z [R=60] [--json]
// x = metres east, z = metres south of 43.059,141.352. Claude 2026-12-16.
const G=require('./ground_data.js');
const a=process.argv.slice(2),X=+a[0],Z=+a[1],R=+(a[2]&&!a[2].startsWith('--')?a[2]:60),J=a.includes('--json');
if(!isFinite(X)||!isFinite(Z)){console.log('usage: node tools/real_near.js X Z [R]');process.exit(1);}
const P=G.readPlateau(),seen=new Set(),out={plateau:[],osm:[],roads:[]};
function pts(tris){const p=[];tris.forEach(t=>{for(let q=0;q<6;q+=2)p.push([t[q],t[q+1]]);});return p;}
function near(p){return p.some(v=>Math.hypot(v[0]-X,v[1]-Z)<R);}
P.roofs.forEach((r,i)=>{if(seen.has(i))return;const grp=[i],st=[i];seen.add(i);
 while(st.length){const k=st.pop();P.links[k].forEach(j=>{if(!seen.has(j)){seen.add(j);grp.push(j);st.push(j);}});}
 const tris=[].concat(...grp.map(g=>P.roofs[g].tris)),p=pts(tris);if(!near(p))return;
 const rc=G.minRect(p),tiers=[...new Set(grp.map(g=>+P.roofs[g].h.toFixed(1)))].sort((x,y)=>y-x);
 const ol=G.outlineUnion(tris);
 out.plateau.push({...rc,h:tiers[0],tiers:tiers.slice(0,6),dist:+Math.hypot(rc.cx-X,rc.cz-Z).toFixed(1),outline:ol});});
[...G.city().buildings.map(b=>({...b,src:'city2'})),...G.fill().map(b=>({...b,src:'fill'}))].forEach(b=>{if(!near(b.p))return;
 const rc=G.minRect(b.p);out.osm.push({src:b.src,...rc,h:b.h,dist:+Math.hypot(rc.cx-X,rc.cz-Z).toFixed(1),outline:b.p});});
G.city().roads.forEach(rd=>{for(let i=1;i<rd.p.length;i++){const p0=rd.p[i-1],p1=rd.p[i];
 const dx=p1[0]-p0[0],dz=p1[1]-p0[1],l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((X-p0[0])*dx+(Z-p0[1])*dz)/l2));
 const d=Math.hypot(X-p0[0]-t*dx,Z-p0[1]-t*dz);if(d<R)out.roads.push({c:rd.c,w:rd.w,d:+d.toFixed(1),dir:+(Math.atan2(-dz,dx)).toFixed(3),a:p0,b:p1});}});
out.plateau.sort((p,q)=>p.dist-q.dist);out.osm.sort((p,q)=>p.dist-q.dist);out.roads.sort((p,q)=>p.d-q.d);
if(J){console.log(JSON.stringify(out));return;}
console.log(`real things within ${R} m of ${X},${Z} (lat/lon ${G.toLatLon(X,Z)})`);
console.log('PLATEAU buildings (rect cx cz w d rot | top h | tiers):');
out.plateau.forEach(b=>console.log(`  d${b.dist}  ${b.cx} ${b.cz}  ${b.w}x${b.d}  rot ${b.rot}  h ${b.h}  [${b.tiers}]`));
console.log('OSM buildings:');
out.osm.forEach(b=>console.log(`  d${b.dist}  ${b.src}  ${b.cx} ${b.cz}  ${b.w}x${b.d}  rot ${b.rot}  h ${b.h}`));
console.log('roads (nearest segments):');
out.roads.slice(0,8).forEach(r=>console.log(`  d${r.d} ${r.c} w${r.w} dir ${r.dir}  ${r.a} -> ${r.b}`));
