// node tools/nightlook/capture.js DIST OUTDIR [URLQ] : straight pictures of the street fronts at night (with their distance)
// and of the blocks from above, taken from the map itself. bake.py works out light, shade and mirror from them.
const fs=require('fs'),{open}=require('./page.js');const [,,DIST,OUT,Q]=process.argv;fs.mkdirSync(OUT,{recursive:true});
const S={E:[[-2,24,96],[1,0,0],336],W:[[2,24,96],[-1,0,0],336],N:[[0,24,-20],[0,0,-1],256],S:[[0,24,11],[0,0,1],256],N5:[[0,24,131],[0,0,-1],256],S5:[[0,24,132],[0,0,1],256]};
function CAP(o){const T=THREE,R=__R,s=__UG_SCENE(),S=Math.sin(.184),K=Math.cos(.184),w=(a,y,b)=>new T.Vector3(110.5+K*a+S*b,y,380.5-S*a+K*b),dv=(a,y,b)=>new T.Vector3(K*a+S*b,y,-S*a+K*b);
 const c=new T.OrthographicCamera(-o.w/2,o.w/2,o.h/2,-o.h/2,o.near,o.far),p=w(...o.p);c.position.copy(p);c.up.copy(dv(...o.up));c.lookAt(p.clone().add(dv(...o.d)));c.updateMatrixWorld(true);c.updateProjectionMatrix();
 const rt=new T.WebGLRenderTarget(o.px,o.py,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});rt.depthTexture=new T.DepthTexture(o.px,o.py);rt.depthTexture.type=T.UnsignedIntType;
 // sky, falling snow, labels and the ground slab out; everything else writes its depth
 const off=[],mm=new Map();s.traverse(m=>{if(!m.material)return;[].concat(m.material).forEach(q=>{if(!mm.has(q)){mm.set(q,q.depthWrite);q.depthWrite=true;}});
  const g=m.geometry,P=g&&g.parameters||{};let h=m.isSprite||m.isPoints||(g&&g.type==='SphereGeometry'&&P.radius>1000)||P.width>2000||(m.renderOrder>=9&&!(m.isMesh&&g.type==='PlaneGeometry'&&P.width<30)&&!/face/.test(m.name))||/face_t(rees|wigs)/.test(m.name);if(h&&m.visible){off.push(m);m.visible=false;}});
 const bg=s.background,cc=new T.Color();s.background=null;R.getClearColor(cc);const ca=R.getClearAlpha();R.setClearColor(0,0);R.setRenderTarget(rt);R.clear();R.render(s,c);
 const buf=new Uint8Array(o.px*o.py*4);R.readRenderTargetPixels(rt,0,0,o.px,o.py,buf);
 const r2=new T.WebGLRenderTarget(o.px,o.py),qs=new T.Scene();qs.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{d:{value:rt.depthTexture}},depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:'uniform sampler2D d;varying vec2 v;void main(){float z=texture2D(d,v).r*65535.0;gl_FragColor=vec4(floor(z/256.0)/255.0,mod(floor(z),256.0)/255.0,z>65534.5?0.0:1.0,1.0);}'})));
 R.setRenderTarget(r2);R.render(qs,new T.OrthographicCamera(-1,1,1,-1,0,1));const db=new Uint8Array(o.px*o.py*4);R.readRenderTargetPixels(r2,0,0,o.px,o.py,db);
 R.setRenderTarget(null);R.setClearColor(cc,ca);s.background=bg;off.forEach(m=>{m.visible=true;});mm.forEach((v,q)=>{q.depthWrite=v;});
 const b64=u=>{let q='';for(let i=0;i<u.length;i+=32768)q+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(q);};return[b64(buf),b64(db)];}
(async()=>{const m=await open(DIST,300,300,Q);
 const take=async(name,o)=>{const r=await m.pg.evaluate(CAP,o);fs.writeFileSync(OUT+'/'+name+'.rgba',Buffer.from(r[0],'base64'));fs.writeFileSync(OUT+'/'+name+'.dist',Buffer.from(r[1],'base64'));fs.writeFileSync(OUT+'/'+name+'.json',JSON.stringify(o));console.log(name);};
 for(const k in S)await take(k,{p:S[k][0],d:S[k][1],up:[0,1,0],w:S[k][2],h:48,near:0,far:34,px:S[k][2]*4,py:192});
 await take('top',{p:[0,150,84],d:[0,-1,0],up:[0,0,-1],w:304,h:360,near:1,far:152,px:1216,py:1440});
 await m.close();process.exit(0);})().catch(e=>{console.log(e);process.exit(1);});
