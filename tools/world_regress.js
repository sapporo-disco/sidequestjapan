// Regression test for the world drift check (written 2026-12-16, Claude).
// Runs check_world on the old live code (tools/regress/underground_v189.js.gz, before the
// 2026-12-16 fixes) and on the current code, then checks every case in world_regress.json:
//   every case must be caught on the old code (the checker would have stopped that publish);
//   status "fixed": gone from the current code; status "open": still caught today.
// Usage: node tools/world_regress.js   (exit 1 on any failure)
const cp=require('child_process'),fs=require('fs'),path=require('path'),zlib=require('zlib'),os=require('os');
const T=path.join(os.tmpdir(),'world_regress_'+process.pid);fs.mkdirSync(T,{recursive:true});
const oldJs=path.join(T,'underground_v189.js');fs.writeFileSync(oldJs,zlib.gunzipSync(fs.readFileSync(path.join(__dirname,'regress/underground_v189.js.gz'))));
function run(file,out){const env=Object.assign({},process.env);if(file)env.UG_FILE=file;else delete env.UG_FILE;
 const r=cp.spawnSync('node',[path.join(__dirname,'check_world.js'),'--out',out],{env,encoding:'utf8',maxBuffer:64<<20});
 if(!fs.existsSync(out)){console.log(r.stdout,r.stderr);throw new Error('check_world gave no result for '+(file||'current code'));}
 return JSON.parse(fs.readFileSync(out)).pts;}
const oldP=run(oldJs,path.join(T,'old.json')),curP=run(null,path.join(T,'cur.json'));
const R=JSON.parse(fs.readFileSync(path.join(__dirname,'world_regress.json')));
const hits=(pts,c)=>pts.filter(p=>p.kind===c.kind&&(!c.maker||String(p.maker).includes(c.maker))&&(c.x===undefined||Math.hypot(p.x-c.x,p.z-c.z)<c.r));
let bad=0;
for(const c of R.cases){const o=hits(oldP,c).length,n=hits(curP,c).length;let ok=o>0,why='';
 if(!o)why='old code: NOT caught';
 if(c.status==='fixed'&&n){ok=false;why+=(why?'; ':'')+'current code: still there ('+n+')';}
 if(c.status==='open'&&!n){ok=false;why+=(why?'; ':'')+'current code: no longer caught (fixed? then set status fixed)';}
 console.log((ok?'  ok  ':'  FAIL')+' '+c.status.padEnd(5)+' '+c.kind.padEnd(6)+' old '+o+' now '+n+'  '+c.name+(why?'  <- '+why:''));if(!ok)bad++;}
for(const n of R.not_machine_checked||[])console.log('  (not checked by map data) '+n);
fs.rmSync(T,{recursive:true,force:true});
console.log(bad?`world_regress: FAIL (${bad})`:`world_regress: ok (${R.cases.length} cases: all caught on the old code; ${R.cases.filter(c=>c.status==='fixed').length} fixed, ${R.cases.filter(c=>c.status==='open').length} still open and still caught)`);
process.exit(bad?1:0);
