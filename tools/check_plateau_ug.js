// The underground passage walls must stay inside the real mall outline
// (PLATEAU Sapporo underground mall 2020 LOD4, tools/plateau_ug/outline.json),
// owner 2026-12-23 「重ねて直して」. For each route it builds the real live
// scene in Node (tools/scene_headless.js), takes the foot of every passage
// wall (userData.ugWall) and measures how far it lies OUTSIDE the outline.
// Only walls next to the mall count: a wall foot within 30 m of the outline
// whose nearest walk point lies inside it (exit stairs that leave the mall
// sideways, and Sapporo station / the 500m gallery, which PLATEAU does not
// cover, are left out). A wall foot more than 1.5 m outside fails, unless the
// route is listed in tools/plateau_ug_known.json with at least that count
// (the known list only shrinks).
// Also checks that the outline embedded in underground.js is current.
// Usage: node tools/check_plateau_ug.js [start:dest ...] [--write-known]
//   --selftest: the live code before the fix (tools/regress/underground_v224.js.gz,
//   walls 8 m out north of Aurora Town, diagonal exit cuts at Susukino) must fail.
// Written 2026-12-23 (Claude).
const fs=require('fs'),path=require('path'),cp=require('child_process');
const {load}=require('./scene_headless');
const KNOWN=path.join(__dirname,'plateau_ug_known.json');
const rings=JSON.parse(fs.readFileSync(path.join(__dirname,'plateau_ug/outline.json'),'utf8'));
const TH=0.184,CO=Math.cos(TH),SI=Math.sin(TH),TX=110.5-(100*CO+380.5*SI),TZ=380.5-(-100*SI+380.5*CO);
const inv=(X,Z)=>{const dx=X-TX,dz=Z-TZ;return[dx*CO-dz*SI,dx*SI+dz*CO];};
function inside(x,z){let c=false;for(const r of rings)for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];
 if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
function dEdge(x,z){let m=1e9;for(const r of rings)for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[j],b=r[i];
 const dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1;let t=((x-a[0])*dx+(z-a[1])*dz)/L;t=Math.max(0,Math.min(1,t));
 m=Math.min(m,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz));}return m;}
const DEFAULT=('odori:apa odori:tvtower sapporo:odoripark odori:busTerminal odori:soseiSquare odori:kokoSusukino '+
 'odori:intercontinental sapporo:tokurei susukino:nikko susukino:odoripark sapporo:grandMercure odori:tanukikoji '+
 'sapporo:apa odori:rb sapporo:richmond susukino:tvtower odori:resol odori:kokoOdori odori:viewOdori').split(' ');
(async()=>{
 if(process.argv.includes('--selftest')){
  const tmp=path.join(require('os').tmpdir(),'ug_v224_selftest.js');
  fs.writeFileSync(tmp,require('zlib').gunzipSync(fs.readFileSync(path.join(__dirname,'regress/underground_v224.js.gz'))));
  const rts=['odori:busTerminal','sapporo:tokurei'];
  const r=cp.spawnSync('node',[__filename].concat(rts),{encoding:'utf8',env:Object.assign({},process.env,{UG_FILE:tmp})});
  process.stdout.write(r.stdout);
  const miss=rts.filter(t=>!new RegExp('^FAIL '+t,'m').test(r.stdout));
  if(r.status!==1||miss.length){console.log('SELFTEST FAILED: old drift not caught on '+(miss.join(' ')||'(exit code)'));process.exit(1);}
  console.log('selftest ok: the old drift is caught');process.exit(0);}
 const up=process.env.UG_FILE?{stdout:'(UG_FILE set: embed check skipped)\n',status:0}:cp.spawnSync('node',[path.join(__dirname,'plateau_ug.js'),'--check'],{encoding:'utf8'});
 process.stdout.write(up.stdout);if(up.status){process.exit(1);}
 const args=process.argv.slice(2).filter(a=>!a.startsWith('--'));
 const routes=args.length?args:DEFAULT,known=fs.existsSync(KNOWN)?JSON.parse(fs.readFileSync(KNOWN,'utf8')):{},res={};
 let bad=0;
 for(const rt of routes){const[s,d]=rt.split(':');
  const r=await load('ja',{search:'?from='+s+'&to='+d});const G=r.ctx.__G?r.ctx.__G():null;
  r.scene.updateMatrixWorld(true);
  // walk points of this route (local frame) = middle line of the passage walls
  const walls=[];
  r.scene.traverse(m=>{if(!m.isMesh||!m.userData.ugWall)return;let vis=true;for(let o=m;o;o=o.parent)if(!o.visible)vis=false;if(!vis)return;
   const pos=m.geometry.attributes.position,e=m.matrixWorld.elements,w=[];
   for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),wy=e[1]*x+e[5]*y+e[9]*z+e[13];if(wy>-6)continue;
    const q=inv(e[0]*x+e[4]*y+e[8]*z+e[12],e[2]*x+e[6]*y+e[10]*z+e[14]);
    if(!w.length||Math.hypot(q[0]-w[w.length-1][0],q[1]-w[w.length-1][1])>0.05)w.push(q);}
   if(w.length>1)walls.push(w);});
  // a wall foot counts when the passage it bounds lies inside the outline:
  // the facing foot on another wall (across the passage, perpendicular to
  // this wall) and the middle point between them is inside the mall
  let n=0,worst=0,wp=null;
  walls.forEach((w,wi)=>w.forEach((f,k)=>{
   if(inside(f[0],f[1]))return;const de=dEdge(f[0],f[1]);if(de<=1.5||de>30)return;
   const a=w[Math.max(0,k-1)],b=w[Math.min(w.length-1,k+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
   let best=null,bs=1e9;
   walls.forEach((v,vi)=>{if(vi===wi)return;v.forEach(g=>{const dx=g[0]-f[0],dz=g[1]-f[1],dd=Math.hypot(dx,dz);if(dd<4||dd>60)return;
    const along=Math.abs(dx*tx+dz*tz);if(along>4)return;const sc=along+dd*0.01;if(sc<bs){bs=sc;best=[(f[0]+g[0])/2,(f[1]+g[1])/2];}});});
   if(!best||!inside(best[0],best[1]))return;
   n++;if(de>worst){worst=de;wp=f;}}));
  res[rt]=n;const k=known[rt]||0,over=n>k;if(over)bad++;
  console.log((over?'FAIL ':'ok   ')+rt.padEnd(26)+' walls outside the mall: '+n+(k?' (known '+k+')':'')+(n?'  worst '+worst.toFixed(1)+' m at local '+wp.map(v=>v.toFixed(0)).join(','):''));}
 if(process.argv.includes('--write-known')){const o={};for(const k in res)if(res[k])o[k]=res[k];fs.writeFileSync(KNOWN,JSON.stringify(o,null,1)+'\n');console.log('wrote',KNOWN);}
 console.log(bad?bad+' route(s) with passage walls outside the PLATEAU mall outline':'ALL passage walls inside the PLATEAU mall outline');
 process.exit(bad?1:0);})();
