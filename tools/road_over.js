// road_over.js — how far everything that stands above ground reaches over the DRAWN street:
// carriageway (asphalt) and sidewalk (shoulder) counted apart, down to half a metre.
// Used by tools/check_road.js. Truth of the street = the same formula underground.js draws with
// (STREET + street_fit.json, see tools/street.js), so the check sees what the visitor sees.
const {load}=require('./scene_headless');
const HELPERS=/^(batchAdd|lmBox|lmBoxMesh|texBox|faceBox|lBox|box|bx|part|M|mat|Object\.<anonymous>|Array\.forEach|forEach|new|I|tryCatch)$/;
function chain(st){const c=[];String(st||'').split('\n').forEach(l=>{const m=l.match(/at (?:new )?([\w$.<>]+) \(.*underground\.js:(\d+)/);if(m&&!HELPERS.test(m[1]))c.push(m[1].replace(/^.*\./,''));});return c;}
function lines(st){return [...String(st||'').matchAll(/underground\.js:(\d+)/g)].map(m=>+m[1]).slice(0,4);}
function street(roads){const C=50,G={},S=[];
 roads.forEach((r,ri)=>{for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i];if(a[0]===b[0]&&a[1]===b[1])continue;const id=S.length;
   S.push({a,b,A:[0,1].map(k=>[r.fa[k][i-1],r.fa[k][i]]),W:[0,1].map(k=>[r.fs[k][i-1],r.fs[k][i]]),first:i===1,last:i===r.p.length-1,c:r.c,ri});
   for(let x=Math.floor((Math.min(a[0],b[0])-20)/C);x<=Math.floor((Math.max(a[0],b[0])+20)/C);x++)for(let z=Math.floor((Math.min(a[1],b[1])-20)/C);z<=Math.floor((Math.max(a[1],b[1])+20)/C);z++)(G[x+','+z]=G[x+','+z]||[]).push(id);}});
 // depth: metres inside the asphalt edge / inside the sidewalk's outer edge (negative = off it)
 return{S,at(x,z){let da=-99,ds=-99,seg=null;for(const i of G[Math.floor(x/C)+','+Math.floor(z/C)]||[]){const s=S[i],vx=s.b[0]-s.a[0],vz=s.b[1]-s.a[1],L2=vx*vx+vz*vz;let t=((x-s.a[0])*vx+(z-s.a[1])*vz)/L2;
   if((t<0&&s.first)||(t>1&&s.last))continue;t=Math.max(0,Math.min(1,t));const d=Math.hypot(x-s.a[0]-vx*t,z-s.a[1]-vz*t);
   const k=(z-s.a[1])*vx-(x-s.a[0])*vz>=0?0:1,ha=s.A[k][0]+(s.A[k][1]-s.A[k][0])*t,hs=s.W[k][0]+(s.W[k][1]-s.W[k][0])*t;if(ha-d>da){da=ha-d;seg=s;}if(hs-d>ds)ds=hs-d;}return{da,ds,seg};}};}
const STEP=0.5;
function measure(ST,tris,flats){ // tris: [x0,z0,x1,z1,x2,z2] ; flats: [x0,z0,x1,z1] (upright planes)
 const seen=new Set();let ca=0,sa=0,dmax=0,smax=0,at=null,sat=null,n=0,seg=null;
 const hit=(x,z)=>{const k=Math.round(x/STEP)*100003+Math.round(z/STEP);if(seen.has(k))return;seen.add(k);n++;const r=ST.at(x,z);
  if(r.da>0.05){ca++;if(r.da>dmax){dmax=r.da;at=[+x.toFixed(1),+z.toFixed(1)];seg=r.seg;}}else if(r.ds>0.05){sa++;if(r.ds>smax){smax=r.ds;sat=[+x.toFixed(1),+z.toFixed(1)];}}};
 for(const t of tris){const x0=Math.min(t[0],t[2],t[4]),x1=Math.max(t[0],t[2],t[4]),z0=Math.min(t[1],t[3],t[5]),z1=Math.max(t[1],t[3],t[5]);
  const d=(t[2]-t[0])*(t[5]-t[1])-(t[4]-t[0])*(t[3]-t[1]);if(Math.abs(d)<0.02)continue;
  for(let x=Math.ceil(x0/STEP)*STEP;x<=x1;x+=STEP)for(let z=Math.ceil(z0/STEP)*STEP;z<=z1;z+=STEP){
   const a=((t[2]-x)*(t[5]-z)-(t[4]-x)*(t[3]-z))/d,b=((t[4]-x)*(t[1]-z)-(t[0]-x)*(t[5]-z))/d;if(a>=0&&b>=0&&a+b<=1)hit(x,z);}
  for(let q=0;q<6;q+=2){const e=(q+2)%6,L=Math.hypot(t[e]-t[q],t[e+1]-t[q+1]),m=Math.max(1,Math.ceil(L/STEP));for(let i=0;i<m;i++){const x=t[q]+(t[e]-t[q])*i/m,z=t[q+1]+(t[e+1]-t[q+1])*i/m;edge(x,z);}}}
 function edge(x,z){const r=ST.at(x,z);if(r.da>dmax){dmax=r.da;at=[+x.toFixed(1),+z.toFixed(1)];seg=r.seg;}if(r.da<=0.05&&r.ds>smax){smax=r.ds;sat=[+x.toFixed(1),+z.toFixed(1)];}}
 for(const f of flats){const L=Math.hypot(f[2]-f[0],f[3]-f[1]),m=Math.max(1,Math.ceil(L/STEP));for(let i=0;i<=m;i++)hit(f[0]+(f[2]-f[0])*i/m,f[1]+(f[3]-f[1])*i/m);}
 return{road:+(ca*STEP*STEP).toFixed(1),walk:+(sa*STEP*STEP).toFixed(1),dRoad:+dmax.toFixed(2),dWalk:+smax.toFixed(2),at,sat,seg,area:n*STEP*STEP};}
async function run(o){o=o||{};
 const r=await load('ja',{stacks:true,search:'?wi=20261220',file:o.file});const {scene,THREE}=r;if(o.plant)o.plant(scene,THREE);scene.updateMatrixWorld(true);
 const roads=require('./street').fit(JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'../dist/sky/city2.json'))).roads,o.fit);const ST=street(roads),STc=street(roads.map(r=>r.c==='pedestrian'?Object.assign({},r,{p:[]}):r)); // STc: carriageways only
 const v=new THREE.Vector3(),m4=new THREE.Matrix4(),out=[];
 function world(g,mw){const P=g.attributes.position,a=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(mw);a[i*3]=v.x;a[i*3+1]=v.y;a[i*3+2]=v.z;}return a;}
 function item(a,idx,meta){let y0=1e9,y1=-1e9,cx=0,cz=0;const tris=[],flats=[],lowT=[],lowF=[];
  for(let t=0;t<idx.length;t+=3){const p=[];for(let q=0;q<3;q++){const k=idx[t+q]*3;p.push(a[k],a[k+2]);y0=Math.min(y0,a[k+1]);y1=Math.max(y1,a[k+1]);cx+=a[k];cz+=a[k+2];}
   if(meta.fromY!==undefined){const ys=[a[idx[t]*3+1],a[idx[t+1]*3+1],a[idx[t+2]*3+1]];if(Math.max(...ys)<meta.fromY)continue;}
   const low=meta.kind==='city'&&Math.min(a[idx[t]*3+1],a[idx[t+1]*3+1],a[idx[t+2]*3+1])<4.5;
   const d=(p[2]-p[0])*(p[5]-p[1])-(p[4]-p[0])*(p[3]-p[1]);if(Math.abs(d)<0.02){let b=0,e=[p[0],p[1],p[2],p[3]];for(const [i,j] of [[0,2],[2,4],[4,0]]){const L=Math.hypot(p[i]-p[j],p[i+1]-p[j+1]);if(L>b){b=L;e=[p[i],p[i+1],p[j],p[j+1]];}}flats.push(e);if(low)lowF.push(e);}else{tris.push(p);if(low)lowT.push(p);}}
  if(y1<0.8||y1>400||y0<-20&&y1<1)return;const n=idx.length;const R=measure(ST,tris,flats);
  if(meta.kind==='city'&&R.dRoad>0.3)R.dLow=measure(STc,lowT,lowF).dRoad; // the part a car would hit (below 4.5 m)
  out.push(Object.assign({x:+(cx/n).toFixed(1),z:+(cz/n).toFixed(1),y0:+y0.toFixed(1),y1:+y1.toFixed(1)},meta,R,o.keep?{tris,flats,lowT,lowF}:{}));}
 (function walk(ob){if(!ob.visible)return;ob.children.forEach(walk);if(!ob.isMesh)return;const mt=[].concat(ob.material)[0],g=ob.geometry;if(!g||!g.attributes.position||!mt)return;
  if(g.type==='SphereGeometry'&&mt.type==='ShaderMaterial')return;
  const cnt=g.attributes.position.count,idxA=g.index?g.index.array:Uint32Array.from({length:cnt},(_,i)=>i);
  if(mt.type==='ShaderMaterial'){ // the city's own buildings: one item per connected building
   const a=world(g,ob.matrixWorld),K=new Map(),par=new Int32Array(cnt);const id=new Int32Array(cnt);
   for(let i=0;i<cnt;i++){par[i]=i;const k=Math.round(a[i*3]*20)+','+Math.round(a[i*3+2]*20);const h=K.get(k);if(h===undefined)K.set(k,i),id[i]=i;else id[i]=h;}
   const f=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;};
   for(let t=0;t<idxA.length;t+=3){const q=f(id[idxA[t]]);par[f(id[idxA[t+1]])]=q;par[f(id[idxA[t+2]])]=q;}
   const G=new Map();for(let t=0;t<idxA.length;t+=3){const q=f(id[idxA[t]]);let l=G.get(q);if(!l)G.set(q,l=[]);l.push(idxA[t],idxA[t+1],idxA[t+2]);}
   const src=ob.userData.st?lines(ob.userData.st)[0]:0;G.forEach(l=>item(a,l,{kind:'city',osm:ob.userData.osm,maker:'city:'+(cnt>100000?'':'')+src,line:[src]}));return;}
  const idx=idxA;
  if(ob.isInstancedMesh){for(let i=0;i<ob.count;i++){ob.getMatrixAt(i,m4);m4.premultiply(ob.matrixWorld);const st=ob.userData.stList&&ob.userData.stList[i];const c=chain(st);item(world(g,m4),idx,{kind:'hand',maker:c.slice(0,2).join('<')||'(top)',chain:c.join('<'),line:lines(st),geo:g.type.replace('Geometry','')});}}
  else{const st=ob.userData.st,c=chain(st);if(cnt>60000)return;item(world(g,ob.matrixWorld),idx,{kind:'hand',maker:c.slice(0,2).join('<')||'(top)',chain:c.join('<'),line:lines(st),geo:g.type.replace('BufferGeometry','Buffer').replace('Geometry','')});}
 })(scene);
 return{items:out,ST,roads};}
// what belongs over a street and why: road_intended.json
const fs=require('fs'),path=require('path');
const OK=JSON.parse(fs.readFileSync(path.join(__dirname,'road_intended.json'))).map(o=>Object.assign(o,{re:new RegExp(o.chain),ge:o.geo&&new RegExp('^('+o.geo+')$'),se:o.seg&&new RegExp(o.seg)}));
function intended(i){return OK.find(o=>o.re.test(i.chain)&&(!o.ge||o.ge.test(i.geo))&&(!o.se||i.seg&&o.se.test(i.seg.c))&&(o.max===undefined||i.dRoad<=o.max)&&(o.y1===undefined||i.y1<=o.y1)&&(!o.z||i.z>=o.z[0]&&i.z<=o.z[1]));}
module.exports={run,street,measure,intended};
if(require.main===module)(async()=>{const R=await run();require('fs').writeFileSync(process.argv[2]||'/tmp/road_over.json',JSON.stringify(R.items));console.log(R.items.length);process.exit(0);})();
