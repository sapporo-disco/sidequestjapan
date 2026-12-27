// Ground check: no hand-drawn building may stand on a major road.
// Usage: node tools/check_ground.js   (exit code 1 if anything is on a road)
// Loads underground.js headless (tools/headless.js), records every box the
// landmark/hotel builders draw (lmBox, lmBoxMesh, texBox, faceBox) and
// tests each footprint (on the 0.184 rad street grid) against the road
// widths in dist/sky/city2.json. Written 2026-12-10 after buildings were
// found standing on Ekimae-dori (e.g. Hokuyo Odori Center drawn mid-road).
const fs=require('fs'),path=require('path'),cp=require('child_process');
const ROOT=path.join(__dirname,'..'),F=path.join(ROOT,'dist/underground/underground.js');
let s=fs.readFileSync(F,'utf8');
const hook="if(typeof __LOGB==='function')__LOGB(%s,w,h,d,x,y,z,new Error().stack.split('\\n')[2].trim());";
['function lmBox(w,h,d,x,y,z,color,op){','function lmBoxMesh(w,h,d,x,y,z,color,op){','function texBox(w,h,d,x,y,z,tex,roofColor){',
 'function faceBox(w,h,d,x,y,z,texE,texW,texS,texN,roofColor){'].forEach(fn=>{
 if(s.indexOf(fn)<0)throw new Error('builder signature changed: '+fn);
 s=s.replace(fn,fn+hook.replace('%s',"'"+fn.split('(')[0].slice(9)+"'"));});
s="var __BX=[];function __LOGB(k,w,h,d,x,y,z,st){__BX.push([k,w,h,d,x,y,z,st]);}\n"+
  s.replace("window.__UG_TRAMS=function","window.__BL=function(){return __BX;};window.__UG_TRAMS=function");
const tmp=path.join(require('os').tmpdir(),'ug_ground_check.js');fs.writeFileSync(tmp,s);
const out=cp.execFileSync('node',[path.join(__dirname,'headless.js'),tmp,'ja'],{env:Object.assign({},process.env,{HOTELS:'JSON.stringify(__BL())'}),maxBuffer:1<<28}).toString();
const line=out.split('\n').find(l=>l.startsWith('[['));if(!line){console.log(out);throw new Error('no box log');}
const B=JSON.parse(line);
const city=JSON.parse(fs.readFileSync(path.join(ROOT,'dist/sky/city2.json')));
const MAJOR=new Set(['trunk','primary','secondary','tertiary','motorway']);
const G=20,idx={};city.roads.filter(r=>MAJOR.has(r.c)).forEach(r=>{for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i];
 for(let x=Math.floor(Math.min(a[0],b[0])/G)-1;x<=Math.floor(Math.max(a[0],b[0])/G)+1;x++)for(let z=Math.floor(Math.min(a[1],b[1])/G)-1;z<=Math.floor(Math.max(a[1],b[1])/G)+1;z++)(idx[x+','+z]=idx[x+','+z]||[]).push([a,b,r.w||8,r.c]);}});
function on(x,z){for(const [a,b,w,c] of (idx[Math.floor(x/G)+','+Math.floor(z/G)]||[])){const dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1;let t=((x-a[0])*dx+(z-a[1])*dz)/l2;t=Math.max(0,Math.min(1,t));if(Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<w/2-2)return c+' '+w;}return null;}
// allowed exceptions (none at the moment; the station complex is built from
// PLATEAU massing and stays off the roads)
const ALLOW=[];
// boxes that the code turns off the street grid after drawing them: tested at their real angle
const TURNED=[[415.6,1046.2,-0.3614]]; // MYSTAYS Premier (survey outline)
const bad=[];B.forEach(([k,w,h,d,x,y,z,st])=>{if(h<5||y-h/2<-1)return;if(ALLOW.some(a=>Math.hypot(a[0]-x,a[1]-z)<3))return;
 const tr=TURNED.find(a=>Math.hypot(a[0]-x,a[1]-z)<1),CS=Math.cos(tr?tr[2]:0.184),SN=Math.sin(tr?tr[2]:0.184);
 let n=0,road='';for(let lx=-w/2+1.5;lx<w/2;lx+=3)for(let lz=-d/2+1.5;lz<d/2;lz+=3){const r=on(x+CS*lx+SN*lz,z-SN*lx+CS*lz);if(r){n++;road=r;}}
 if(n*9>=90)bad.push([n*9,k,w+'x'+d+' h'+h,Math.round(x)+','+Math.round(z),road,st]);});
bad.sort((a,b)=>b[0]-a[0]);
console.log('boxes checked:',B.length,' on a major road (>=90 m2):',bad.length);bad.forEach(b=>console.log(' ',b.join(' | ')));
process.exit(bad.length?1:0);
