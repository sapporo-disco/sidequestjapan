// The baked Sapporo Station (tools/station -> dist/underground/station): all
// files are there, the pieces fit together, and it stays light for a phone.
// Usage: node tools/check_station.js   Written 2026-12-25 (Claude).
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),DIR=path.join(ROOT,'dist/underground/station'),LIMIT=450*1024,bad=[];
const src=fs.readFileSync(path.join(ROOT,'dist/underground/underground.js'),'utf8');
const size=n=>{const f=path.join(DIR,n);if(!fs.existsSync(f)){bad.push(n+' missing');return 0;}return fs.statSync(f).size;};
const used=[...new Set([...src.matchAll(/STN\.load\('([\w-]+)'\)/g)].map(m=>m[1]+'.webp'))];
if(used.length<5)bad.push('STN.load() calls not found in underground.js');
used.forEach(size);
const day=size('station-day.webp')+size('ground-day.webp')+size('station.json')+size('contact.webp');
const night=day-size('station-day.webp')+size('station-night.webp')+size('ground-night.webp')+size('mirror-night.webp');
console.log('  day '+Math.round(day/1024)+' KB, night '+Math.round(night/1024)+' KB');
if(Math.max(day,night)>LIMIT)bad.push('over '+LIMIT/1024+' KB for one time of day');
if(!bad.length){const j=JSON.parse(fs.readFileSync(path.join(DIR,'station.json'),'utf8')),n=j.p.length/3;
 if(j.u.length!==n*2)bad.push('uv count does not match the points');
 if(j.i.length%3||j.i.some(k=>!(k>=0&&k<n)))bad.push('bad index');
 if(j.u.some(v=>!(v>=0&&v<=1)))bad.push('uv outside the picture');
 if(j.i.length/3>600)bad.push((j.i.length/3)+' triangles: too many for a flat-piece model');
 if(!Array.isArray(j.ground)||j.ground.length!==4)bad.push('ground rectangle missing');
 // nothing flies off: inside the station block of the street grid
 for(let k=0;k<n;k++){const a=j.p[k*3],y=j.p[k*3+1],s=j.p[k*3+2];if(a<-112||a>252||s<-1424||s>-1320||y<-0.5||y>176){bad.push('point off the station block: '+[a,y,s].join(','));break;}}}
if(bad.length){console.log('check_station: '+bad.length+' problem(s)\n  '+bad.join('\n  '));process.exit(1);}
console.log('check_station: ok');
