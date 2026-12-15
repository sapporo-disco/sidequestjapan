// Writes the underground plan (walkway nodes, edges, exits) used by the
// position picker page and the Muse CSV tools.
//   node tools/export_ug_plan.js          write dist/ja/node-pick/plan.json
//   node tools/export_ug_plan.js --check  exit 1 if plan.json is out of date
// The CSV column rules (tools/muse_csv_schema.json) are copied in too.
// Everything is read from dist/underground/underground.js (and the trial
// exit fix in ug-real.js), never typed by hand. Coordinates are the map's
// local frame: x = 100 + metres east of Ekimae-dori, z grows to the south.
// Written 2026-12-15 (Claude) so Muse never has to write coordinates.
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
const UG=fs.readFileSync(path.join(ROOT,'dist/underground/underground.js'),'utf8');
const OUT=path.join(ROOT,'dist/ja/node-pick/plan.json');
function slice(a,b,inclusiveLine){
 const i=UG.indexOf(a);if(i<0)throw new Error('marker not found: '+a);
 let j=UG.indexOf(b,i);if(j<0)throw new Error('marker not found: '+b);
 if(inclusiveLine)j=UG.indexOf('\n',j);return UG.slice(i,j);}
function fn(name){const i=UG.indexOf('function '+name+'(');if(i<0)throw new Error('no '+name);
 let d=0,k=UG.indexOf('{',i);for(;k<UG.length;k++){if(UG[k]==='{')d++;else if(UG[k]==='}'&&--d===0)break;}
 return UG.slice(i,k+1);}
const src=[
 slice('var N={','N.nishi2=',true),
 slice('var EDGES=[','var SUBWAY_EDGES'),
 slice('var SEG_NAME=','var SEG_COLOR'),
 fn('chikahoZ'),
 slice('var EXITS=[','// trial: exits moved'),
].join('\n');
const ctx={};vm.createContext(ctx);
vm.runInContext(src+'\nthis.N=N;this.EDGES=EDGES;this.SEG_NAME=SEG_NAME;this.EXITS=EXITS;this.CH=CHIKAHO_EXITS;',ctx);
// trial page exit fix (ug-real.js R.exitsFix): exit S5 sits west of the concourse
(function(){const p=ctx.N.susukino;let s4=null,s5=null;
 ctx.EXITS.forEach(e=>{if(e[2]==='S4')s4=e;if(e[2]==='S5')s5=e;});
 if(s5){s5[0]=s4?s4[0]:p[0]-38;s5[1]=p[1]+36;}})();
const r1=v=>Math.round(v*10)/10;
const plan={
 note:'export_ug_plan.js が underground.js から作る。手で直さない。x=100+駅前通から東へのm、zは南へ増える（m）',
 nodes:Object.fromEntries(Object.entries(ctx.N).map(([k,v])=>[k,[r1(v[0]),r1(v[1])]])),
 edges:ctx.EDGES.map(e=>[e[0],e[1],ctx.SEG_NAME[e[0]+'-'+e[1]]||'']),
 exits:ctx.EXITS.map(e=>[r1(e[0]),r1(e[1]),e[2],e[3]]),
 chikaho:ctx.CH.map(c=>({n:c.n,ja:c.ja})),
 schema:JSON.parse(fs.readFileSync(path.join(__dirname,'muse_csv_schema.json'),'utf8'))};
const txt=JSON.stringify(plan)+'\n';
if(process.argv.includes('--check')){
 const old=fs.existsSync(OUT)?fs.readFileSync(OUT,'utf8'):'';
 if(old!==txt){console.log('plan.json is out of date: run node tools/export_ug_plan.js');process.exit(1);}
 console.log('export_ug_plan: ok ('+Object.keys(plan.nodes).length+' nodes, '+plan.exits.length+' exits)');process.exit(0);}
fs.mkdirSync(path.dirname(OUT),{recursive:true});fs.writeFileSync(OUT,txt);
console.log('wrote '+path.relative(ROOT,OUT)+': '+Object.keys(plan.nodes).length+' nodes, '+plan.edges.length+' edges, '+plan.exits.length+' exits');
