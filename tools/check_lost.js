// check_lost.js — no house of the survey (PLATEAU) may disappear by accident (2026-12-27: the fit of the streets had left out
// some twenty houses at the edge of the survey that still stand, and nothing noticed).
// Every surveyed roof of 60 m2 or more and over 3 m high must have something drawn on at least 40 % of its place: the house itself, the OSM
// house instead, or a body made by hand. Houses really pulled down are named in tools/build_street_fit.js (GONE, with the source).
// SAME: a surveyed roof that is part of a building made by hand and has nothing drawn exactly there, each looked at one by one.
// lost_known.json: places empty since long before (the live v230 has them too), mostly beside hotels made by hand, whose surroundings are
// cleared by a circle (inHotelPerm): 57 of them until 2026-12-27, then all looked up and filled. The list may only get shorter: --update takes out what is fixed, never adds.
// node tools/check_lost.js [--selftest | --update]
const fs=require('fs'),path=require('path'),G=require('./ground_data');
const GONE=eval(fs.readFileSync(path.join(__dirname,'build_street_fit.js'),'utf8').match(/const GONE=(\[\[[\s\S]*?\]\]);/)[1]);
const SAME=[ // [x,z,what it is]
 [45,-974,'札幌駅の駅ビルの一部（駅は手作り）'],[24,-963,'札幌駅の駅ビルの一部（駅は手作り）'],[66,-979,'札幌駅の駅ビルの一部（駅は手作り）'],
 [-25,-937,'札幌駅の駅ビルの一部（駅は手作り）'],[-28,-960,'札幌駅の駅ビルの一部（駅は手作り）'],[-63,-954,'札幌駅の駅ビルの一部（駅は手作り）'],
 [-231,-975,'大丸のまわりの細い段（駅は手作り）'],[-247,-970,'大丸のまわりの細い段（駅は手作り）'],[-127,-965,'大丸のまわりの細い段（駅は手作り）'],[-203,-921,'大丸のまわりの細い段（駅は手作り）'],
 [-806,1100,'もう1つの地図の形で同じ家を描いてある（衛星写真の紫の屋根の家）'],[-331,-1071,'ヨドバシカメラの建物の端（手作り）'],[-304,-1061,'ヨドバシカメラの建物の端（手作り）'],
 [266,-68,'丸井今井の建物の端（手作りの壁のすぐ内側）'],[26,59,'4丁目プレイスの裏側の段。2026年の衛星写真では青いシートがかかり、工事中']];
const KF=path.join(__dirname,'lost_known.json'),KNOWN=fs.existsSync(KF)?JSON.parse(fs.readFileSync(KF)):null;
const Z_N=+(fs.readFileSync(process.env.UG_FILE||path.join(__dirname,'../dist/underground/underground.js'),'utf8').match(/uniform vec4 uZones\[(\d+)\]/)||[0,0])[1];
const SELF=process.argv.includes('--selftest'),C=20,S=2;
(async()=>{
// the page's shader cuts round holes (uZones) out of the city buildings: a roof in there is drawn but not seen (2026-12-27)
const Z=(await require('./scene_headless').load('ja',{})).uZones.slice(0,Z_N);
const items=(await require('./road_over').run({keep:true})).items.filter(i=>i.y1>2.5&&i.tris.length&&!(SELF&&Math.hypot(i.x-1130,i.z+750)<60)),g=new Map();
items.forEach(i=>i.tris.forEach(t=>{for(let a=Math.floor(Math.min(t[0],t[2],t[4])/C);a<=Math.floor(Math.max(t[0],t[2],t[4])/C);a++)for(let b=Math.floor(Math.min(t[1],t[3],t[5])/C);b<=Math.floor(Math.max(t[1],t[3],t[5])/C);b++){const k=a+','+b;let l=g.get(k);if(!l)g.set(k,l=[]);l.push(i.kind==='city'?[...t,i.y1]:t);}}));
const hole=(x,z,y)=>Z.some(q=>y<q[3]+2&&Math.hypot(x-q[0],z-q[1])<q[2]);
const at=(x,z)=>(g.get(Math.floor(x/C)+','+Math.floor(z/C))||[]).some(q=>G.inTri(q,x,z)&&!(q.length>6&&hole(x,z,q[6])));
let all=0,gone=0,same=0;const bad=[];
G.readPlateau().roofs.forEach(r=>{if(r.h<=3)return;let n=0,h=0,sx=0,sz=0;const seen=new Set();
 r.tris.forEach(t=>{for(let x=Math.ceil(Math.min(t[0],t[2],t[4])/S)*S;x<=Math.max(t[0],t[2],t[4]);x+=S)for(let z=Math.ceil(Math.min(t[1],t[3],t[5])/S)*S;z<=Math.max(t[1],t[3],t[5]);z+=S){const k=x+','+z;if(seen.has(k)||!G.inTri(t,x,z))continue;seen.add(k);n++;sx+=x;sz+=z;if(at(x,z))h++;}});
 if(n*S*S<60)return;all++;const x=sx/n,z=sz/n;if(h/n>=0.4)return;if(SAME.some(q=>Math.hypot(x-q[0],z-q[1])<4)){same++;return;}if(GONE.some(b=>x>b[0]-3&&x<b[2]+3&&z>b[1]-3&&z<b[3]+3)){gone++;return;}bad.push([Math.round(x),Math.round(z),`${x.toFixed(0)},${z.toFixed(0)} ${n*S*S} m2, ${r.h.toFixed(0)} m high, ${Math.round(h/n*100)} % covered`]);});
if(!KNOWN)fs.writeFileSync(KF,JSON.stringify(bad.map(b=>[b[0],b[1]]))); // first run only
const is=(b,k)=>Math.hypot(b[0]-k[0],b[1]-k[1])<5,K=KNOWN||bad,fresh=bad.filter(b=>!K.some(k=>is(b,k))),still=K.filter(k=>bad.some(b=>is(b,k)));
if(process.argv.includes('--update')&&!SELF)fs.writeFileSync(KF,JSON.stringify(still.map(k=>[k[0],k[1]])));
console.log(`survey roofs of 60 m2 or more: ${all}; pulled down and looked up: ${gone}; part of a hand-made building: ${same}; empty since before: ${still.length} of ${K.length}; NEW missing: ${fresh.length}`);fresh.slice(0,40).forEach(b=>console.log('  '+b.join(' ')));
if(SELF){console.log(fresh.length?'selftest: ok':'selftest: FAIL');process.exit(fresh.length?0:1);}
console.log(fresh.length?'check_lost: FAIL':'check_lost: ok');process.exit(fresh.length?1:0);})();
