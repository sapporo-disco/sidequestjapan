// check_road.js — nothing may stick out into a street as it is DRAWN (2026-12-26, アニキ
// 「道路から建物がはみ出てないかチェック」). Counts carriageway (asphalt) and sidewalk apart, for
// everything above ground: bodies, canopies, signs, entrance huts, fences, tree trunks, and the
// city's own buildings (PLATEAU / OSM), which check_world, check_ground and check_overlap never saw.
//  - hand-made things: more than 0.6 m over the asphalt fails, unless tools/road_intended.json says
//    why it belongs there (bridges, tram, median, tree crowns ...); a trunk may not stand on it at all;
//  - hand-made buildings: a body that stands on the ground may take at most 2.5 m of the sidewalk;
//  - the park along the Sosei river: nothing on the streets that cross it;
//  - city buildings: none may reach over the asphalt, not by 5 cm (it was 30 cm until 2026-12-27: a warehouse corner 11 cm
//    over it slipped through). There is no list of known places any more
//    (75 were left on 2026-12-26, アニキ: 「先に直す所がある」; all put right). Only what really hangs over a street, named
//    in tools/road_real_over.json with where it was seen, may stay, and nothing of it below 4.5 m.
//    A new place = fit the streets again (tools/build_street_fit.js) or put the building right.
// node tools/check_road.js [--list] [--selftest]
const fs=require('fs'),path=require('path');
const A=process.argv.slice(2),SELF=A.includes('--selftest'),REAL=JSON.parse(fs.readFileSync(path.join(__dirname,'road_real_over.json')));
const {run,intended}=require('./road_over');
// the streets across the Sosei river, from underground.js
const src=fs.readFileSync(path.join(__dirname,'../dist/underground/underground.js'),'utf8');
const CROSS=eval((src.match(/var CROSS=(\[\[[\s\S]*?\]\]);/)||[0,'[]'])[1]);
const real=(x,z)=>REAL.find(r=>r.at?Math.hypot(x-r.at[0],z-r.at[1])<r.r:x>r.x[0]&&x<r.x[1]&&Math.abs(z-r.line[0]-r.line[1]*x)<r.half);
function places(items){const P=[];items.filter(i=>i.kind==='city'&&i.dRoad>0.05&&i.seg&&i.seg.c!=='pedestrian').sort((a,b)=>b.dRoad-a.dRoad).forEach(i=>{
  if(P.some(p=>Math.hypot(p.x-i.at[0],p.z-i.at[1])<12&&(p.low>0.3||!(i.dLow>0.3))&&(!p.real||real(i.at[0],i.at[1]))))return;P.push({x:i.at[0],z:i.at[1],d:i.dRoad,m2:i.road,low:i.dLow,real:(real(i.at[0],i.at[1])||{}).name});});return P;}
(async()=>{
 const R=await run();
 const ST=R.ST,fail=[];
 if(SELF){ // use the streets themselves for the samples: middle of a tertiary street, long stretch
  const s=ST.S.find(s=>s.c==='tertiary'&&Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1])>60&&Math.abs(s.a[0])<900&&Math.abs(s.a[1])<900);
  const mx=(s.a[0]+s.b[0])/2,mz=(s.a[1]+s.b[1])/2,q=ST.at(mx,mz);if(!(q.da>2)){console.log('selftest: FAIL (street test)');process.exit(1);}
  const road=require('./road_over');const tri=(w,d,ox)=>{const L=Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1]),ux=(s.b[0]-s.a[0])/L,uz=(s.b[1]-s.a[1])/L,nx=-uz,nz=ux;
   const p=(a,b)=>[mx+ux*a+nx*(ox+b),mz+uz*a+nz*(ox+b)],c=[p(-w/2,-d/2),p(w/2,-d/2),p(w/2,d/2),p(-w/2,d/2)];return[[...c[0],...c[1],...c[2]],[...c[0],...c[2],...c[3]]];};
  const half=s.A[0][0],walk=s.W[0][0];
  const canopy=road.measure(ST,tri(8,1.6,half+0.1),[]),clear=road.measure(ST,tri(8,1.6,walk+1.2),[]),body=road.measure(ST,tri(20,12,half+6-1),[]);
  const wide=places((await run({fit:{move:{},w:{}}})).items).length;
  const ok=canopy.dRoad>0.5&&clear.dRoad===0&&body.dRoad>0.9&&body.dWalk>1&&wide>400;
  console.log(`selftest: canopy ${canopy.dRoad} m, clear ${clear.dRoad} m, body ${body.dRoad}/${body.dWalk} m, streets at the old widths ${wide} places`);
  console.log(ok?'selftest: ok':'selftest: FAIL');process.exit(ok?0:1);}
 const say=(i,w)=>fail.push(`${w}: ${i.chain||'(top level)'} ${i.geo} at ${(i.at||i.sat).join(',')} y ${i.y0}..${i.y1} m, asphalt ${i.dRoad} m, sidewalk ${i.dWalk} m, line ${i.line.join('<')}`);
 let nh=0,ni=0;const why={};
 for(const i of R.items){if(i.kind!=='hand')continue;nh++;const ped=i.seg&&i.seg.c==='pedestrian';
  if(/^winterTree/.test(i.chain)&&i.geo==='Cylinder'&&!/ekimaeDori|soseiRiver/.test(i.chain)){const q=ST.at(i.x,i.z);if(q.da>0.5&&q.seg.c!=='pedestrian')say(i,'tree on the asphalt');continue;}
  if(/soseiRiver$/.test(i.chain)&&i.y1>1.2&&!/^batchLimb/.test(i.chain)&&i.z>-1060&&i.z<560&&(i.geo!=='Cone')){
   const k=CROSS.find(c=>i.z-(i.x-xAt(i.z))*-0.183>c[0]+1.5&&i.z-(i.x-xAt(i.z))*-0.183<c[1]-1.5);if(k){say(i,'river park on the crossing street');continue;}}
  if(i.dRoad>0.6&&i.y1>1.2&&!ped){const o=intended(i);if(o){ni++;why[o.why]=(why[o.why]||0)+1;}else say(i,'over the carriageway');}
  else if(i.y0<2&&i.y1>4&&i.area>=40&&i.dWalk>2.5&&/Box|Extrude|Buffer/.test(i.geo)&&!intended(i))say(i,'body on the sidewalk');}
 const P=places(R.items),fresh=P.filter(p=>!p.real||p.low>0.3);
 const city=R.items.filter(i=>i.kind==='city');
 console.log(`checked ${R.items.length} things (${city.length} city building parts, ${nh} hand-made parts)`);
 console.log(`carriageway: hand-made ${fail.length} wrong, ${ni} allowed with a reason; city buildings ${fresh.length} wrong, ${P.length-fresh.length} places where something really hangs over the street`);
 console.log(`sidewalk: city building parts over 1.5 m: ${city.filter(i=>i.dWalk>1.5).length}, hand-made parts over 1.5 m: ${R.items.filter(i=>i.kind==='hand'&&i.dWalk>1.5&&i.y1>2&&i.area>20&&!intended(i)).length}`);
 if(A.includes('--list')){Object.entries(why).forEach(([k,n])=>console.log(`  ${n} x ${k}`));P.forEach(p=>console.log(`  ${p.x},${p.z} ${p.d} m ${p.m2} m2 ${p.real||'?'}`));}
 fresh.forEach(p=>fail.push(`city building over the carriageway: ${p.x},${p.z} ${p.d} m, ${p.m2} m2${p.real?', '+p.real+' but down to the road':''}`));
 fail.slice(0,60).forEach(l=>console.log('  '+l));console.log(fail.length?`check_road: FAIL (${fail.length})`:'check_road: ok');process.exit(fail.length?1:0);
})();
function xAt(z){const p=xAt.p||(xAt.p=eval(src.slice(src.indexOf('var pts=',src.indexOf('function soseiRiver'))+8).match(/^\[\[[\s\S]*?\]\]/)[0]));for(let i=1;i<p.length;i++)if(z<=p[i][1])return p[i-1][0]+(p[i][0]-p[i-1][0])*(z-p[i-1][1])/(p[i][1]-p[i-1][1]);return p[p.length-1][0];}
