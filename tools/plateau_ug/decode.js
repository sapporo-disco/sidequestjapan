const fs=require('fs'),path=require('path');
const draco3d=require('draco3d');
const DIR=process.argv[2],OUT=process.argv[3];
const COSLAT=Math.cos(43.059*Math.PI/180);
function fromLatLon(lat,lon){return[(lon-141.352)*111320*COSLAT,(43.059-lat)*111132];}
function ecef2llh(X,Y,Z){const a=6378137,f=1/298.257223563,e2=f*(2-f),b=a*(1-f),ep2=(a*a-b*b)/(b*b);
 const p=Math.hypot(X,Y),th=Math.atan2(Z*a,p*b);const lon=Math.atan2(Y,X);
 const lat=Math.atan2(Z+ep2*b*Math.sin(th)**3,p-e2*a*Math.cos(th)**3);const N=a/Math.sqrt(1-e2*Math.sin(lat)**2);
 return[lat*180/Math.PI,lon*180/Math.PI,p/Math.cos(lat)-N];}
(async()=>{
const dec=await draco3d.createDecoderModule({});
const out=[];
for(const fn of fs.readdirSync(DIR).filter(f=>f.endsWith('.b3dm'))){
 const b=fs.readFileSync(path.join(DIR,fn));
 const ftj=b.readUInt32LE(12),ftb=b.readUInt32LE(16),btj=b.readUInt32LE(20),btb=b.readUInt32LE(24);
 let o=28+ftj+ftb;const bt=btj?JSON.parse(b.slice(o,o+btj).toString()):{};o+=btj+btb;
 const glb=b.slice(o);const cl=glb.readUInt32LE(12);const gj=JSON.parse(glb.slice(20,20+cl).toString());
 const p=20+cl,bl=glb.readUInt32LE(p),bin=glb.slice(p+8,p+8+bl);
 const rtc=gj.extensions.CESIUM_RTC.center;
 for(const m of gj.meshes)for(const pr of m.primitives){
  const ex=pr.extensions.KHR_draco_mesh_compression,bv=gj.bufferViews[ex.bufferView];
  const data=bin.slice(bv.byteOffset||0,(bv.byteOffset||0)+bv.byteLength);
  const buf=new dec.DecoderBuffer();buf.Init(new Int8Array(data),data.length);
  const d=new dec.Decoder();const mesh=new dec.Mesh();const st=d.DecodeBufferToMesh(buf,mesh);
  if(!st.ok())throw new Error(st.error_msg());
  const nv=mesh.num_points(),nf=mesh.num_faces();
  const pa=d.GetAttributeByUniqueId(mesh,ex.attributes.POSITION),pf=new dec.DracoFloat32Array();d.GetAttributeFloatForAllPoints(mesh,pa,pf);
  const ba=d.GetAttributeByUniqueId(mesh,ex.attributes._BATCHID),bf=new dec.DracoFloat32Array();d.GetAttributeFloatForAllPoints(mesh,ba,bf);
  const V=[];for(let i=0;i<nv;i++){const x=pf.GetValue(i*3),y=pf.GetValue(i*3+1),z=pf.GetValue(i*3+2);
   const E=[rtc[0]+x,rtc[1]-z,rtc[2]+y];const l=ecef2llh(...E);const w=fromLatLon(l[0],l[1]);V.push([w[0],l[2],w[1]]);}
  const ia=new dec.DracoInt32Array();
  for(let f=0;f<nf;f++){d.GetFaceFromMesh(mesh,f,ia);const a=ia.GetValue(0),c=ia.GetValue(1),e=ia.GetValue(2);
   const bid=Math.round(bf.GetValue(a));
   out.push({t:(bt.feature_type||[])[bid],id:(bt['uro:buildingID']||[])[bid],g:(bt.gml_id||[])[bid],v:[V[a],V[c],V[e]].map(q=>q.map(n=>Math.round(n*100)/100))});}
  dec.destroy(mesh);dec.destroy(d);dec.destroy(buf);
 }}
fs.writeFileSync(OUT,JSON.stringify(out));
const types={};out.forEach(t=>types[t.t]=(types[t.t]||0)+1);console.log(out.length,types);
let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y0=1e9,y1=-1e9;out.forEach(t=>t.v.forEach(v=>{x0=Math.min(x0,v[0]);x1=Math.max(x1,v[0]);y0=Math.min(y0,v[1]);y1=Math.max(y1,v[1]);z0=Math.min(z0,v[2]);z1=Math.max(z1,v[2]);}));
console.log({x0,x1,y0,y1,z0,z1});
const ids={};out.forEach(t=>ids[t.id]=1);console.log(Object.keys(ids));
})();
