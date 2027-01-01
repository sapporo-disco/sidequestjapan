// The winter street at Susukino (tools/nightlook -> dist/underground/susukino/night): the pictures are there and light, the
// street lamps, snow ridges, heaps and sleeve signs stand where they may: no lamp or sign out over the lanes, none inside a
// hand-built house, heaps low enough to look over. Usage: node tools/check_nightlook.js [--selftest]   Written 2027-01-01.
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..'),DIR=path.join(ROOT,'dist/underground/susukino/night'),LIMIT=360*1024;
const src=fs.readFileSync(path.join(ROOT,'dist/underground/underground.js'),'utf8');
const get=n=>{const m=src.match(new RegExp('SNW\\.'+n+'=(\\[\\[[\\s\\S]*?\\]\\]);'));return m?JSON.parse(m[1]):null;};
// lanes [a0,a1,b0,b1] in metres east / south of the crossing; houses = the stand-in outlines of FACE and FACE5
const LANE=[[-7.6,7.6,20,200],[-10.8,10.8,-80,-32],[-130,130,-24.8,4.4],[-130,130,125.2,137.8]];
const HOUSE=[...src.matchAll(/FACE\.block\((\[\[[^;]*?\]\]),([\d.]+),/g)].map(m=>[JSON.parse(m[1]),+m[2]]);
const inside=(P,a,b)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[j],q=P[i];if((p[1]>b)!==(q[1]>b)&&a<(q[0]-p[0])*(b-p[1])/(q[1]-p[1])+p[0])c=!c;}return c;};
const edge=(P,a,b)=>Math.min(...P.map((p,i)=>{const q=P[(i+1)%P.length],x=q[0]-p[0],y=q[1]-p[1],t=Math.max(0,Math.min(1,((a-p[0])*x+(b-p[1])*y)/(x*x+y*y)));return Math.hypot(a-p[0]-x*t,b-p[1]-y*t);}));
function check(L,R,H,S){const bad=[],lane=(a,b)=>LANE.some(q=>a>q[0]&&a<q[1]&&b>q[2]&&b<q[3]),house=(a,b)=>HOUSE.some(h=>inside(h[0],a,b));
 L.forEach(q=>{if(lane(q[0],q[1]))bad.push('street lamp in the lanes at '+q.slice(0,2));if(house(q[0],q[1]))bad.push('street lamp in a house at '+q.slice(0,2));});
 R.forEach(r=>{for(let t=0;t<=1;t+=.05){const a=r[0]+(r[2]-r[0])*t,b=r[1]+(r[3]-r[1])*t;if(lane(a,b)||house(a,b)){bad.push('snow ridge off the kerb at '+a.toFixed(1)+','+b.toFixed(1));break;}}if(r[5]>.8)bad.push('snow ridge too high '+r);});
 H.forEach(q=>{if(lane(q[0],q[1])||house(q[0],q[1]))bad.push('snow heap in the lanes or a house at '+q.slice(0,2));if(q[3]>1.4)bad.push('snow heap over 1.4 m at '+q.slice(0,2));});
 S.forEach(q=>{const a=q[0]+(q[2]?0:q[3]*1.3),b=q[1]+(q[2]?q[3]*1.3:0);if(house(a,b))bad.push('sleeve sign in a hand-built house at '+q.slice(0,2));if(HOUSE.some(h=>edge(h[0],q[0],q[1])<1))bad.push('made-up sleeve sign on the wall of a hand-built house at '+q.slice(0,2));if(lane(a,b))bad.push('sleeve sign over the lanes at '+q.slice(0,2));if(q[4]<4.5)bad.push('sleeve sign lower than 4.5 m at '+q.slice(0,2));});
 return bad;}
const bad=[];let sum=0;['ground','light','strip','rut'].forEach(n=>{const f=path.join(DIR,n+'.webp');if(!fs.existsSync(f))bad.push(n+'.webp missing');else sum+=fs.statSync(f).size;if(!src.includes("'"+n+"'"))bad.push(n+' not used');});
console.log('  '+Math.round(sum/1024)+' KB');if(sum>LIMIT)bad.push('over '+LIMIT/1024+' KB');
const L=get('LAMP'),R=get('RIDGE'),H=get('HEAP'),S=get('SLEEVE');if(!L||!R||!H||!S)bad.push('lists not found in underground.js');else{if(HOUSE.length<18)bad.push('house outlines not found');bad.push(...check(L,R,H,S));
 if(process.argv.includes('--selftest')){const n=[check([[0,60,-1,0]],[],[],[]),check([],[[0,20,0,60,1,.4]],[],[]),check([],[],[[20,30,2,1]],[]),check([],[],[],[[-15,30,0,1,3,2]]),check([],[],[],[[27.01,142.53,1,-1,5.2,5.2]])].filter(x=>x.length).length;if(n!==5)bad.push('selftest: only '+n+' of 5 caught');else console.log('  selftest: 5 of 5 caught');}}
if(bad.length){console.log('check_nightlook: '+bad.length+' problem(s)\n  '+bad.join('\n  '));process.exit(1);}console.log('check_nightlook: ok');
