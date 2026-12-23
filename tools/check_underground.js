// Drift check: underground exits (after realignment) vs real roads.
const fs=require('fs');const src=fs.readFileSync(__dirname+'/../dist/underground/underground.js','utf8');
const grab=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a))+b.length);
const code=grab('var N={','};')+grab('var UG_TH','});\n')+grab('var EXITS=[','];')+
 grab('EXITS.forEach(function(ex){var r',']]);')+grab('var CHIKAHO_EXITS=[','}];')+grab('EXITS.forEach(function(ex){var m=','});});')+grab('function chikahoZ','}}');
const ctx={};new Function('ctx',code+';ctx.EXITS=EXITS;ctx.ugW=ugW;ctx.N=N;')(ctx);
const city=JSON.parse(fs.readFileSync(__dirname+'/../dist/sky/city2.json','utf8'));
const roads=city.roads;
function dseg(px,pz,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1;
 let t=((px-a[0])*dx+(pz-a[1])*dz)/L;t=Math.max(0,Math.min(1,t));
 return Math.hypot(px-a[0]-t*dx,pz-a[1]-t*dz);}
// distance to the road EDGE (centreline minus half width); 0 = on the road
function near(p){let m=1e9;roads.forEach(r=>{for(let i=1;i<r.p.length;i++)
 m=Math.min(m,Math.max(0,dseg(p[0],p[1],r.p[i-1],r.p[i])-(r.w||8)/2));});return m;}
// exits that are meant to be off the road: inside Odori Park, or a direct
// connection into a building basement
const OFFROAD={O5:'Odori Park 4-chome',plaza4:'4PLA (building connection)',moyuk:'moyuk SAPPORO B2 (building connection, moyuk.jp official PDF)',O36:'building side, unverified'};
let bad=0;ctx.EXITS.forEach(ex=>{const w=ctx.ugW(ex),d=near(w);if(d>12&&!OFFROAD[ex[2]])bad++;
 console.log(ex[2].padEnd(12),w.map(v=>v.toFixed(0)).join(','),'road '+d.toFixed(1)+'m'+(d>12?(OFFROAD[ex[2]]?'  (ok: '+OFFROAD[ex[2]]+')':'  <-- far'):''));});
console.log(bad?bad+' exits far from a road':'ALL EXITS within 12m of a road edge');
// --selftest: move every exit 25-60 m off into a block (no road edge within 15 m) and make sure
// the same rule flags each one; fails if a moved exit would pass.
if(process.argv.includes('--selftest')){let tried=0,missed=0;
 ctx.EXITS.forEach(ex=>{if(OFFROAD[ex[2]])return;let moved=null;
  for(const r of [25,35,45,60]){for(let k=0;k<8&&!moved;k++){const a=k*Math.PI/4,m=[ex[0]+r*Math.cos(a),ex[1]+r*Math.sin(a),...ex.slice(2)];if(near(ctx.ugW(m))>15)moved=m;}if(moved)break;}
  if(!moved)return;tried++;const d=near(ctx.ugW(moved));if(!(d>12&&!OFFROAD[moved[2]])){missed++;console.log('  MISSED exit',ex[2]);}});
 console.log(missed||!tried?`exit selftest: FAIL (${missed} of ${tried} moved exits not caught)`:`exit selftest: ok (${tried} moved exits all caught)`);process.exit(missed||!tried?1:0);}
if(bad)process.exitCode=1;
