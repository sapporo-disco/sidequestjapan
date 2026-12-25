// The baked ticket-gate rooms (tools/gates → dist/underground/gates): every
// room named in underground.js has its files, the geometry file matches its
// index, the detail tiles exist, a room stays light enough for a phone, and
// the walk tools that cut or hide passage parts skip the baked rooms.
// Usage: node tools/check_gates.js   Written 2026-12-25 (Claude).
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),DIR=path.join(ROOT,'dist/underground/gates'),LIMIT=700*1024;
const src=fs.readFileSync(process.env.UG_FILE||path.join(ROOT,'dist/underground/underground.js'),'utf8'),bad=[];
const map=(src.match(/function gateRoom\(name\)\{return\{([\s\S]*?)\}\[name\]/)||[])[1]||'';
const rooms=[...map.matchAll(/'([^']+)':'(\w+)'/g)];
if(!rooms.length)bad.push('gateRoom() not found');
rooms.forEach(([,name,id])=>{
 if(src.split("name:'"+name+"'").length<2)bad.push(id+': no gate called '+name);
 let tot=0;const f=n=>path.join(DIR,id,n);
 for(const n of['a.webp','m.webp','f.webp','gate.bin','gate.json']){if(!fs.existsSync(f(n))){bad.push(id+'/'+n+' missing');return;}tot+=fs.statSync(f(n)).size;}
 const j=JSON.parse(fs.readFileSync(f('gate.json'),'utf8')),b=fs.readFileSync(f('gate.bin'));let end=0;
 for(const k of['a','m','f'])for(const g of j.groups[k]){
  const at=g.o+g.nv*(g.t?24:16);end=Math.max(end,at+g.ni*2);
  if(at+g.ni*2>b.length){bad.push(id+' '+k+'/'+g.t+' runs past gate.bin');continue;}
  for(let i=0;i<g.ni;i++)if(b.readUInt16LE(at+i*2)>=g.nv){bad.push(id+' '+k+'/'+g.t+' bad index');break;}
  if(g.t){const t=path.join(DIR,'tex',g.t+'.webp');if(!fs.existsSync(t))bad.push(id+': tile '+g.t+' missing');else tot+=fs.statSync(t).size;}}
 if(b.length-end>3)bad.push(id+' gate.bin has '+(b.length-end)+' unread bytes');
 if(!(j.gx.length>j.lane+1)||Math.abs(j.gx[j.lane]+j.gx[j.lane+1])>0.02)bad.push(id+': the walk lane is not centred');
 if(tot>LIMIT)bad.push(id+' '+Math.round(tot/1024)+' KB is over the limit');
 console.log(' ',id,Math.round(tot/1024)+' KB');});
src.split('\n').forEach((l,i)=>{if(l.includes('scene.traverse(function(m){if(!m.isMesh||m.isInstancedMesh||')&&l.includes('geometry.attributes.position')&&!l.includes('gateRoom'))bad.push('underground.js:'+(i+1)+' does not skip the baked gate rooms (userData.gateRoom)');});
if(bad.length){console.log('check_gates: '+bad.length+' problem(s)\n  '+bad.join('\n  '));process.exit(1);}
console.log('check_gates: ok ('+rooms.length+' rooms)');
