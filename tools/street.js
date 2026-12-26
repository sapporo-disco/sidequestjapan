// street.js — the streets as the 3D map draws them, for the checks: centre line (city2.json) + fit
// (dist/underground/street_fit.json, see build_street_fit.js) + the class widths STREET in underground.js.
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..');
const src=fs.readFileSync(process.env.UG_FILE||path.join(ROOT,'dist/underground/underground.js'),'utf8');
const m=src.match(/var STREET=(\{[\s\S]*?\}\});/);
const STREET=m?Function('return '+m[1])():{asphalt:{},walk:{},walkAdd:{}};
const base=r=>Math.max(4,Math.min(30,r.w||8));
const half=r=>({asphalt:base(r)*(STREET.asphalt[r.c]||1)/2,walk:(base(r)*(STREET.walk[r.c]||1)+(STREET.walkAdd[r.c]||0))/2});
// extra points in long lanes (add: {street:[[after corner i,x,z],...]}); r.q marks them: no junction there
function split(roads,add){for(const ri in add||{}){const r=roads[ri],p=[],q={};let k=0;r.p.forEach((c,i)=>{p.push(c);for(;k<add[ri].length&&add[ri][k][0]===i+1;k++){q[p.length]=1;p.push([add[ri][k][1],add[ri][k][2]]);}});r.p=p;r.q=q;}return roads;}
// same as fitStreets() in underground.js
function fit(roads,f){if(!f){try{f=JSON.parse(fs.readFileSync(path.join(ROOT,'dist/underground/street_fit.json')));}catch(e){f=null;}}
 if(f)split(roads,f.add);
 roads.forEach((r,i)=>{if(f&&f.hide&&f.hide.includes(i))r.p=[];const h=half(r);if(f)r.p=r.p.map(p=>{const d=f.move[Math.round(p[0]*10)+','+Math.round(p[1]*10)];return d?[p[0]+d[0],p[1]+d[1]]:p;});
  const w=f&&f.w[i],H=(q,d)=>r.p.map((p,k)=>w?Math.min(d,w[q][k]/10):d);r.fa=[H(0,h.asphalt),H(1,h.asphalt)];r.fs=[H(2,h.walk),H(3,h.walk)];});
 return roads;}
module.exports={street:{STREET,half},fit,split};
