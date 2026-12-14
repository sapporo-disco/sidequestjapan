// OSM (subway_entrance + highway=steps) -> which way each exit's stairs climb.
// Input: /mnt/project-files/refs/osm.json (Overpass, fetched on Colab 2026-12-14).
// Output: per EXITS code, the OSM entrance it matches, distance, and the
// climb direction in the local grid frame (x east along the grid, z south).
const fs=require('fs');const {fromLatLon}=require('./ground_data.js');
const src=fs.readFileSync(__dirname+'/../dist/underground/underground.js','utf8');
function grab(a,b){const i=src.indexOf(a);const j=src.indexOf(b,i);return src.slice(i,j+b.length);}
const code=grab('var N={','};')+grab('var UG_TH','});\n')+grab('var EXITS=[','];')+
 grab('EXITS.forEach(function(ex){var r',']]);')+grab('var CHIKAHO_EXITS=[','}];')+grab('EXITS.forEach(function(ex){var m=','});});')+grab('function chikahoZ','}}');
const ctx={};new Function('ctx',code+';ctx.EXITS=EXITS;ctx.ugW=ugW;ctx.UG_TX=UG_TX;ctx.UG_TZ=UG_TZ;ctx.CO=UG_CO;ctx.SI=UG_SI;ctx.CH=CHIKAHO_EXITS;')(ctx);
function toLocal(w){const dx=w[0]-ctx.UG_TX,dz=w[1]-ctx.UG_TZ;return[dx*ctx.CO-dz*ctx.SI,dx*ctx.SI+dz*ctx.CO];}
const osm=JSON.parse(fs.readFileSync(process.argv[2]||'/mnt/project-files/refs/osm.json'));
const ents=osm.elements.filter(e=>e.type==='node'&&e.tags&&(e.tags.railway==='subway_entrance'||e.tags.entrance));
const steps=osm.elements.filter(e=>e.type==='way'&&e.tags&&e.tags.highway==='steps'&&e.geometry);
const L=g=>toLocal(fromLatLon(g.lat,g.lon));
const out=[];
ctx.EXITS.forEach(ex=>{
 let best=null;ents.forEach(e=>{const p=L(e);const d=Math.hypot(p[0]-ex[0],p[1]-ex[1]);if(!best||d<best.d)best={e,d,p};});
 let dir=null,how='';
 if(best&&best.d<30){
  // steps way with an end within 6 m of the entrance: climb = far end -> near end
  let sb=null;steps.forEach(s=>{const g=s.geometry.map(L);[[g[0],g[g.length-1],g[1]],[g[g.length-1],g[0],g[g.length-2]]].forEach(([near,far,nxt])=>{
   const d=Math.hypot(near[0]-best.p[0],near[1]-best.p[1]);if(d<6&&(!sb||d<sb.d))sb={d,near,far:nxt,id:s.id,incline:s.tags.incline};});});
  if(sb){let v=[sb.near[0]-sb.far[0],sb.near[1]-sb.far[1]];
   // incline=up means drawing direction is upward
   const n=Math.hypot(v[0],v[1]);v=[v[0]/n,v[1]/n];dir=v;how='steps '+sb.id+(sb.incline?' incline='+sb.incline:'');}
 }
 const g=dir?(Math.abs(dir[0])>Math.abs(dir[1])?(dir[0]>0?'E':'W'):(dir[1]>0?'S':'N')):'?';
 out.push({code:ex[2],local:[Math.round(ex[0]),Math.round(ex[1])],osm:best?{id:best.e.id,name:best.e.tags.name||best.e.tags.ref||'',d:+best.d.toFixed(1)}:null,
  climb:dir?dir.map(v=>+v.toFixed(2)):null,grid:g,how});});
if(process.argv[3]==='--json')console.log(JSON.stringify(out,null,1));
else out.forEach(o=>console.log(o.code.padEnd(8),o.osm?(o.osm.d+'m').padStart(7)+' '+String(o.osm.name).padEnd(22):'-'.padEnd(30),o.grid,o.how));
