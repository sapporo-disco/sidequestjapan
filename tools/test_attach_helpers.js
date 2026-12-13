// Test of the attach helpers in underground.js (BLD, wallSign, wallText,
// roofPlate, roofBox, roofSign): puts test pieces on real buildings with
// the helpers and runs tools/check_attach.js on that copy. The helper pieces
// must give NO new problem; one piece placed the old way (world x/z, turn
// typed by hand) must be caught. Usage: node tools/test_attach_helpers.js
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const F=path.join(__dirname,'../dist/underground/underground.js');
const anchor='flushBatches(); // trees, median, lamps, park furniture -> instanced';
let src=fs.readFileSync(F,'utf8');if(src.indexOf(anchor)<0)throw new Error('anchor not found');
const tex="canvasTex(64,64,function(g){g.fillStyle='#c33';g.fillRect(0,0,64,64);})";
const good=`(function(){['parco','mitsukoshi','maruiImai','pivotCross'].forEach(function(id){var b=BLD(id);
 ['S','N','E','W'].forEach(function(fc){wallSign(b,fc,0,b.h/2,8,4,${tex});wallText(b,fc,2,b.h-4,10,2.5,'TEST','#123','#fff');});
 roofPlate(b,${tex},0.5);roofBox(b,b.w/4,-b.d/4,6,3,5,0xffffff);roofSign(b,-b.w/4,b.d/4,10,3,'TEST','#123','#fff','E');});})();\n`;
const bad=`(function(){var b=BLD('parco');texPlane(${tex},20,5,b.cx,b.h-6,b.cz+b.d/2+0.2,0);})();\n`;
function run(extra){const tmp=path.join(os.tmpdir(),'ug_helper_test.js');fs.writeFileSync(tmp,src.replace(anchor,extra+anchor));
 const r=cp.spawnSync('node',[path.join(__dirname,'check_attach.js')],{env:Object.assign({},process.env,{UG_FILE:tmp}),encoding:'utf8'});
 const m=r.stdout.match(/NEW: (\d+)/);if(!m){console.log(r.stdout,r.stderr);throw new Error('check_attach did not run');}
 return{n:+m[1],out:r.stdout};}
const g=run(good),b=run(good+bad);
console.log('helpers (4 buildings x 4 walls + roof pieces): NEW',g.n,g.n===0?'OK':'FAIL');
if(g.n)console.log(g.out);
console.log('old-way sign turned by hand: NEW',b.n,b.n>0?'OK (caught)':'FAIL (not caught)');
process.exit(g.n===0&&b.n>0?0:1);
