// Real-map lines for the survey overlay (written 2026-12-16, Claude).
// segsAround(x,z,R) -> [[x0,y0,z0,x1,y1,z1,colour], ...] in world metres:
//   yellow  = road edges (OSM centre line +- half width; widths are per road class, not measured)
//   cyan    = real building outlines at their real roof height (PLATEAU roofs + OSM + fill buildings)
//   blue    = water (OSM areas and waterway lines), green = parks (OSM)
// The survey draws these over the 3D top view, so anything off the real map shows at a glance.
const GD=require('./ground_data');
let D=null;
function prep(){if(D)return D;const city=GD.city(),S=[];
 const SKIP=/^(pedestrian|footway|service|path|steps|cycleway|track|living_street)$/;
 for(const r of city.roads||[]){if(SKIP.test(r.c||''))continue;const hw=Math.max(4,Math.min(30,r.w||8))/2;
  for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L*hw,nz=(b[0]-a[0])/L*hw;
   S.push([a[0]+nx,0.2,a[1]+nz,b[0]+nx,0.2,b[1]+nz,'y'],[a[0]-nx,0.2,a[1]-nz,b[0]-nx,0.2,b[1]-nz,'y']);}}
 const ring=(p,y,c)=>{for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];S.push([a[0],y,a[1],b[0],y,b[1],c]);}};
 for(const p of city.water||[])ring(p,0.2,'b');
 for(const r of Object.values(city.rivers||{}))for(const pl of (Array.isArray(r[0][0])?r:[r]))for(let i=1;i<pl.length;i++)S.push([pl[i-1][0],0.2,pl[i-1][1],pl[i][0],0.2,pl[i][1],'b']);
 for(const p of city.green||[])ring(p,0.2,'g');
 for(const b of [...(city.buildings||[]),...GD.fill()])if(b.p&&b.p.length>2)ring(b.p,b.h||10,'c');
 // PLATEAU: the edges used by only one triangle of a roof are its outline
 for(const r of GD.readPlateau().roofs){const cnt=new Map(),k=(x,z)=>Math.round(x*10)+','+Math.round(z*10);
  for(const t of r.tris)for(let i=0;i<3;i++){const a=[t[i*2],t[i*2+1]],b=[t[(i*2+2)%6],t[(i*2+3)%6]],ka=k(...a),kb=k(...b),key=ka<kb?ka+'|'+kb:kb+'|'+ka;const e=cnt.get(key);if(e)e.n++;else cnt.set(key,{n:1,a,b});}
  for(const e of cnt.values())if(e.n===1)S.push([e.a[0],r.h,e.a[1],e.b[0],r.h,e.b[1],'c']);}
 return D=S;}
function segsAround(x,z,R){return prep().filter(s=>Math.max(Math.abs(s[0]-x),Math.abs(s[3]-x))<R+50&&Math.max(Math.abs(s[2]-z),Math.abs(s[5]-z))<R+50&&Math.abs((s[0]+s[3])/2-x)<R&&Math.abs((s[2]+s[5])/2-z)<R);}
module.exports={segsAround};
if(require.main===module){const t=Date.now();const s=segsAround(+process.argv[2]||0,+process.argv[3]||0,260);const c={};s.forEach(q=>c[q[6]]=(c[q[6]]||0)+1);console.log(s.length,'segments',JSON.stringify(c),(Date.now()-t)+'ms');}
