// Writes tools/plateau_ug/outline.json (PLATEAU Sapporo underground mall
// outline, local frame) into underground.js between the PLATEAU_UG markers.
//   node tools/plateau_ug.js          write
//   node tools/plateau_ug.js --check  exit 1 if underground.js is out of date
// Written 2026-12-23 (Claude).
const fs=require('fs'),path=require('path');
const F=path.join(__dirname,'../dist/underground/underground.js');
const rings=JSON.parse(fs.readFileSync(path.join(__dirname,'plateau_ug/outline.json'),'utf8'));
const src=fs.readFileSync(F,'utf8');
const A='/*PLATEAU_UG BEGIN*/',B='/*PLATEAU_UG END*/';
const i=src.indexOf(A),j=src.indexOf(B);if(i<0||j<0)throw new Error('PLATEAU_UG markers missing in underground.js');
const body=JSON.stringify(rings);
if(process.argv.includes('--check')){
 if(src.slice(i+A.length,j)!==body){console.log('PLATEAU_UG in underground.js does not match tools/plateau_ug/outline.json: run node tools/plateau_ug.js');process.exit(1);}
 console.log('PLATEAU_UG up to date ('+rings.length+' rings)');process.exit(0);}
fs.writeFileSync(F,src.slice(0,i+A.length)+body+src.slice(j));
console.log('wrote PLATEAU_UG ('+rings.length+' rings, '+body.length+' bytes)');
