// check_lost.js — no house of the survey (PLATEAU) may disappear by accident (2026-12-27: the fit of the streets had left out
// some twenty houses at the edge of the survey that still stand, and nothing noticed).
// Every surveyed roof of 60 m2 or more and over 3 m high must have something drawn on at least 40 % of its place: the house itself, the OSM
// house instead, or a body made by hand. Houses really pulled down are named in tools/build_street_fit.js (GONE, with the source).
// lost_known.json: places empty since long before (the live v230 has them too), mostly beside hotels made by hand, whose surroundings are
// cleared by a circle (inHotelPerm). The list may only get shorter: --update takes out what is fixed, never adds.
// node tools/check_lost.js [--selftest | --update]
const fs=require('fs'),path=require('path'),G=require('./ground_data');
const GONE=eval(fs.readFileSync(path.join(__dirname,'build_street_fit.js'),'utf8').match(/const GONE=(\[\[[\s\S]*?\]\]);/)[1]);
const KF=path.join(__dirname,'lost_known.json'),KNOWN=fs.existsSync(KF)?JSON.parse(fs.readFileSync(KF)):null;
const SELF=process.argv.includes('--selftest'),C=20,S=2;
(async()=>{const items=(await require('./road_over').run({keep:true})).items.filter(i=>i.y1>2.5&&i.tris.length&&!(SELF&&Math.hypot(i.x-1130,i.z+750)<60)),g=new Map();
items.forEach(i=>i.tris.forEach(t=>{for(let a=Math.floor(Math.min(t[0],t[2],t[4])/C);a<=Math.floor(Math.max(t[0],t[2],t[4])/C);a++)for(let b=Math.floor(Math.min(t[1],t[3],t[5])/C);b<=Math.floor(Math.max(t[1],t[3],t[5])/C);b++){const k=a+','+b;let l=g.get(k);if(!l)g.set(k,l=[]);l.push(t);}}));
const at=(x,z)=>(g.get(Math.floor(x/C)+','+Math.floor(z/C))||[]).some(q=>G.inTri(q,x,z));
let all=0,gone=0;const bad=[];
G.readPlateau().roofs.forEach(r=>{if(r.h<=3)return;let n=0,h=0,sx=0,sz=0;const seen=new Set();
 r.tris.forEach(t=>{for(let x=Math.ceil(Math.min(t[0],t[2],t[4])/S)*S;x<=Math.max(t[0],t[2],t[4]);x+=S)for(let z=Math.ceil(Math.min(t[1],t[3],t[5])/S)*S;z<=Math.max(t[1],t[3],t[5]);z+=S){const k=x+','+z;if(seen.has(k)||!G.inTri(t,x,z))continue;seen.add(k);n++;sx+=x;sz+=z;if(at(x,z))h++;}});
 if(n*S*S<60)return;all++;const x=sx/n,z=sz/n;if(h/n>=0.4)return;if(GONE.some(b=>x>b[0]-3&&x<b[2]+3&&z>b[1]-3&&z<b[3]+3)){gone++;return;}bad.push([Math.round(x),Math.round(z),`${x.toFixed(0)},${z.toFixed(0)} ${n*S*S} m2, ${r.h.toFixed(0)} m high, ${Math.round(h/n*100)} % covered`]);});
if(!KNOWN)fs.writeFileSync(KF,JSON.stringify(bad.map(b=>[b[0],b[1]]))); // first run only
const is=(b,k)=>Math.hypot(b[0]-k[0],b[1]-k[1])<5,K=KNOWN||bad,fresh=bad.filter(b=>!K.some(k=>is(b,k))),still=K.filter(k=>bad.some(b=>is(b,k)));
if(process.argv.includes('--update')&&!SELF)fs.writeFileSync(KF,JSON.stringify(still.map(k=>[k[0],k[1]])));
console.log(`survey roofs of 60 m2 or more: ${all}; pulled down and looked up: ${gone}; empty since before: ${still.length} of ${K.length}; NEW missing: ${fresh.length}`);fresh.slice(0,40).forEach(b=>console.log('  '+b.join(' ')));
if(SELF){console.log(fresh.length?'selftest: ok':'selftest: FAIL');process.exit(fresh.length?0:1);}
console.log(fresh.length?'check_lost: FAIL':'check_lost: ok');process.exit(fresh.length?1:0);})();
