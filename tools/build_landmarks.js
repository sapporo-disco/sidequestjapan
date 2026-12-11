// Landmark placing tool for the underground 3D map.
//   node tools/build_landmarks.js          build, check, write into underground.js
//   node tools/build_landmarks.js --dry    build and check only, change nothing
// Reads the registry tools/landmarks.json. For each landmark, the
// footprint (outline), centre, size, angle and height are taken from the
// real data: the PLATEAU building (or the OSM building) found at the
// point(s) given in "parts". Nothing about size or position is typed by
// hand. The result is written into dist/underground/underground.js
// between the LANDMARKS BUILT markers as LM_BUILT, where:
//  - LM('id') gives {cx,cz,w,d,rot,h,parts:[{poly,h}]} to the drawing code
//    (lmP(f,lx,lz) turns a point on the building into map coordinates),
//  - the PLATEAU / OSM building under a landmark is hidden automatically,
//  - model "block" landmarks are drawn automatically from the outline,
//  - tools/check_overlap.js (DRIFT) fails when what is drawn for a
//    landmark does not stand on its footprint.
// The build fails (exit 1, nothing written) when a point is not inside a
// building, or when a footprint stands on a car road.
// Written 2026-12-11 (Claude), because hand-typed positions kept drifting.
const fs=require('fs'),path=require('path');
const G=require('./ground_data');
const DRY=process.argv.includes('--dry');
const REG=path.join(__dirname,'landmarks.json');
const UG=path.join(G.ROOT,'dist/underground/underground.js');
const reg=JSON.parse(fs.readFileSync(REG,'utf8'));
const rows=reg.landmarks||[];
const errors=[],out={},seen=new Set();
let PL=null,roofGrid=null;
function gridOf(list,get){const g={};list.forEach((o,i)=>{const pts=get(o);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
 pts.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1]);});
 for(let gx=Math.floor(x0/50);gx<=Math.floor(x1/50);gx++)for(let gz=Math.floor(z0/50);gz<=Math.floor(z1/50);gz++)(g[gx+','+gz]=g[gx+','+gz]||[]).push(i);});return g;}
const triPts=t=>[[t[0],t[1]],[t[2],t[3]],[t[4],t[5]]];
// the PLATEAU building at the point: the roof under it plus every roof
// joined to it by the building's own walls; footprint = outline of all
// those roofs seen from above, height = the highest roof
function plateauAt(x,z){
 if(!PL){PL=G.readPlateau();roofGrid=gridOf(PL.roofs,r=>[].concat(...r.tris.map(triPts)));}
 let start=-1,sh=-1;(roofGrid[Math.floor(x/50)+','+Math.floor(z/50)]||[]).forEach(i=>{const r=PL.roofs[i];
  if(r.tris.some(t=>G.inTri(t,x,z))&&r.h>sh){sh=r.h;start=i;}});
 if(start<0)return null;
 const set=new Set([start]),todo=[start];
 while(todo.length){const i=todo.pop();PL.links[i].forEach(j=>{if(!set.has(j)){set.add(j);todo.push(j);}});if(set.size>400)break;}
 const tris=[];let h=0;set.forEach(i=>{PL.roofs[i].tris.forEach(t=>tris.push(t));h=Math.max(h,PL.roofs[i].h);});
 const xs=[].concat(...tris.map(t=>[t[0],t[2],t[4]])),zs=[].concat(...tris.map(t=>[t[1],t[3],t[5]]));
 const big=Math.max(...xs)-Math.min(...xs)>160||Math.max(...zs)-Math.min(...zs)>160;
 const poly=G.outlineUnion(big?PL.roofs[start].tris:tris);
 return poly?{poly,h:big?PL.roofs[start].h:h,note:big?'joined roofs ran over 160 m, only the roof at the point used':''}:null;}
function osmAt(x,z){
 const c=G.city().buildings.find(b=>G.inPoly(b.p,x,z));if(c)return{p:c.p,h:c.h,src:'OSM city2'};
 const f=G.fill().find(b=>G.inPoly(b.p,x,z));if(f)return{p:f.p,h:f.h,src:'OSM fill'};
 return null;}
function fmt(x,z){const ll=G.toLatLon(x,z);return Math.round(x)+','+Math.round(z)+' ('+ll[0]+','+ll[1]+')';}
rows.forEach((row,ri)=>{
 const id=row.id,tag=(id||('row '+(ri+1)))+(row.name?' '+row.name:'');
 if(!id||!/^[a-zA-Z][\w]*$/.test(id)){errors.push(tag+': "id" must be letters/numbers, like "zepp"');return;}
 if(seen.has(id)){errors.push(tag+': the same id twice');return;}seen.add(id);
 if(!row.name)errors.push(tag+': "name" is missing');
 if((!Array.isArray(row.photos)||!row.photos.length)&&!row.photos_note)errors.push(tag+': "photos" needs at least one source URL (official page / photo used)');
 if(row.model!=='hand'&&row.model!=='block')errors.push(tag+': "model" must be "hand" or "block"');
 if(!Array.isArray(row.parts)||!row.parts.length){errors.push(tag+': "parts" is missing');return;}
 const parts=[];
 row.parts.forEach((pt,pi)=>{
  let x,z,from;
  if(pt.latlon){[x,z]=G.fromLatLon(pt.latlon[0],pt.latlon[1]);from=pt.from||'plateau';}
  else if(pt.plateau){[x,z]=pt.plateau;from='plateau';}
  else if(pt.osm){[x,z]=pt.osm;from='osm';}
  else{errors.push(tag+' part '+(pi+1)+': give "plateau":[x,z], "osm":[x,z] or "latlon":[lat,lon]');return;}
  let poly=null,h=0,src='';
  if(from==='plateau'){const r=plateauAt(x,z);if(r){poly=r.poly;h=r.h;src='PLATEAU';if(r.note)console.log('  note '+tag+': '+r.note);}}
  else{const o=osmAt(x,z);if(o){poly=G.simplify(o.p.slice(0,o.p[0][0]===o.p[o.p.length-1][0]&&o.p[0][1]===o.p[o.p.length-1][1]?-1:undefined),0.3);h=o.h||0;src=o.src;}}
  if(!poly){errors.push(tag+' part '+(pi+1)+': no '+(from==='plateau'?'PLATEAU':'OSM')+' building at '+fmt(x,z)+' (wrong point, or the building is not in the data)');return;}
  if(pt.h){h=pt.h;}
  parts.push({poly,h:+(+h).toFixed(1),src});});
 if(parts.length!==row.parts.length)return;
 const all=[].concat(...parts.map(p=>p.poly));
 const r=G.minRect(all);
 const h=row.h||Math.max(...parts.map(p=>p.h));
 // road check: 1 m cells of the footprint inside a car carriageway
 let onRoad=0,road=null;
 const xs=all.map(p=>p[0]),zs=all.map(p=>p[1]);
 for(let z=Math.floor(Math.min(...zs))+0.5;z<Math.max(...zs);z++)for(let x=Math.floor(Math.min(...xs))+0.5;x<Math.max(...xs);x++){
  if(!parts.some(p=>G.inPoly(p.poly,x,z)))continue;
  if(G.carriage(x,z)>=1.5){onRoad++;road=G.carriage.road;}}
 if(onRoad>=20&&!row.road_ok)errors.push(tag+': the footprint stands on a car road ('+onRoad+' m2 of '+(road?road.c+' w'+road.w:'road')+') at '+fmt(r.cx,r.cz)+'. Check the point, or if the building really spans the road (a gate, a bridge) add "road_ok":"reason".');
 const e={name:row.name,model:row.model,cx:r.cx,cz:r.cz,w:r.w,d:r.d,rot:r.rot,h:+(+h).toFixed(1),parts};
 if(row.label)e.label=row.label;
 if(row.label_zh)e.label_zh=row.label_zh;
 if(row.label_en)e.label_en=row.label_en;
 if(row.color)e.color=row.color;
 if(row.cover_min!==undefined)e.cover_min=row.cover_min;
 out[id]=e;
 console.log(('  '+id).padEnd(16),String(row.name).padEnd(26),'centre',fmt(r.cx,r.cz),' size',r.w+'x'+r.d,'h'+e.h,' angle',r.rot,' parts',parts.map(p=>p.src+' h'+p.h).join(' + '),onRoad?' road '+onRoad+' m2'+(row.road_ok?' (ok: '+row.road_ok+')':''):'');});
if(errors.length){console.log('\nBUILD FAILED, nothing written:');errors.forEach(e=>console.log('  - '+e));process.exit(1);}
console.log('\n'+Object.keys(out).length+' landmarks OK.');
if(DRY){console.log('(--dry: underground.js not changed)');process.exit(0);}
const B='// ==== LANDMARKS BUILT (generated by tools/build_landmarks.js from tools/landmarks.json; do not edit by hand) ====',
 E='// ==== END LANDMARKS BUILT ====';
let src=fs.readFileSync(UG,'utf8');
const i0=src.indexOf(B),i1=src.indexOf(E);
if(i0<0||i1<0){console.log('markers not found in underground.js');process.exit(1);}
const body=B+'\nvar LM_BUILT='+JSON.stringify(out).replace(/\],"/g,'],\n"').replace(/\},"/g,'},\n"')+';\n';
src=src.slice(0,i0)+body+src.slice(i1);
fs.writeFileSync(UG,src);
console.log('written into dist/underground/underground.js. Next: node tools/check_overlap.js');
