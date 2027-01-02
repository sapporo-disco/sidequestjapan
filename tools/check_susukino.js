// The buildings on both sides of the Susukino crossing, the tram stop, the police box and the clock (tools/susukino -> dist/underground/susukino, two sheets): all files are there, they stay
// light for a phone, every piece stands on its own lot (nothing out over the road below head height, nothing flying off),
// no sign is mirrored, and the plain blocks that stand in for them while loading have the same outline.
// Usage: node tools/check_susukino.js [--selftest]   Written 2026-12-28, Dai-1 and Dai-3 added 2026-12-29, police box 2026-12-30, north side and second sheet 2026-12-31, three more buildings east of it 2027-01-01.
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const ROOT=path.join(__dirname,'..'),DIR=path.join(ROOT,'dist/underground/susukino'),LIMIT=[800*1024,660*1024];
const src=fs.readFileSync(path.join(ROOT,'dist/underground/underground.js'),'utf8'),SHEET=['atlas.json','atlas2.json'].map(f=>JSON.parse(fs.readFileSync(path.join(__dirname,'susukino',f))));let AT=SHEET[0];
function parse(gz){const b=zlib.gunzipSync(gz),hl=b.readUInt32LE(0),H=JSON.parse(b.slice(4,4+hl)),n=H.nv;let o=4+hl,L=n*3;const P=new Float64Array(n*3),U=new Float64Array(n*2),I=[];
 for(let c=0;c<3;c++){let pr=0;for(let i=0;i<n;i++){const k=c*n+i;pr=(pr+(b[o+k]|b[o+L+k]<<8))<<16>>16;P[i*3+c]=pr/200;}}o+=L*2;L=n*4;
 for(let c=0;c<2;c++)for(let i=0;i<n;i++){const k=c*n+i;U[i*2+c]=(b[o+k]|b[o+L+k]<<8)/65535*AT.size;}o+=L*2+n*8;
 let p=0;for(let i=0;i<H.ni;i++){let v=0,s=0,x;do{x=b[o++];v|=(x&127)<<s;s+=7;}while(x&128);p+=(v>>>1)^-(v&1);I.push(p);}return{H,P,U,I,end:o===b.length};}
// lots: [outline a,b], how far signs and canopies may stand out below 4 m / above it
const LOT={su:[[[28.6,18],[17.6,18],[12.64,24.28],[12.8,47.6],[28.6,47.6]],1.0,2.2],g2:[[[48.9,17.75],[28.95,17.75],[28.95,44.2],[48.9,44.2]],.8,1.9],
 co:[[[-14.6,18.2],[-50,18.2],[-50,18.9],[-119.4,18.9],[-119.4,64.6],[-14.95,64.6]],.9,1.9],
 g3:[[[107.5,17.5],[61,17.5],[61,52.6],[114.4,52.6],[114.4,25.4]],1.1,2.0],
 // tram stop (with its ramps) and the four station stairs
 st:[[[-24.6,-6.4],[-64.55,-6.4],[-64.55,-4.4],[-24.6,-4.4]],.47,.55,[[[-36,-14.75],[-64.5,-14.75],[-64.5,-12.65],[-36,-12.65]],[[-23.7,-29.55],[-37.7,-29.55],[-37.7,-26.45],[-23.7,-26.45]],[[-25.3,5.8],[-38.2,5.8],[-38.2,9.8],[-25.3,9.8]],[[-13.15,-49.55],[-15.25,-49.55],[-15.25,-35.25],[-13.15,-35.25]],[[13.4,-46.6],[11.2,-46.6],[11.2,-35.2],[13.4,-35.2]],[[-26.6,-13.55],[-27.2,-13.55],[-27.2,-12.95],[-26.6,-12.95]]]]};
// second sheet: the police box, Dai-1, and the north side (Keiai with Karaoke-kan, the clock on its island, beer board corner with 2M, Hokusei and the signs up the street)
const LOT2={kb:[[[57.3,17.6],[49.9,17.6],[49.9,25.9],[57.3,25.9]],.35,.35],g1:[[[40.3,44.2],[28.7,44.2],[28.7,47.7],[13.3,47.7],[13.3,67.4],[40.3,67.4]],.7,1.8],
 ke:[[[-36.9,-33.15],[-24.6,-33.15],[-19.05,-38.8],[-19.05,-56.65],[-36.9,-56.65]],1.4,2.2,[[[-34.1,-90.4],[-18.35,-90.4],[-18.35,-67.3],[-34.1,-67.3]]]],ck:[[[-2.4,-12.8],[1.5,-12.8],[1.5,-9.6],[-2.4,-9.6]],.1,.1],
 ne:[[[17.3,-38.4],[22.9,-33.1],[27.2,-33.1],[27.2,-45.9],[17.3,-45.9]],.9,2.2,[[[17.4,-56.7],[27.1,-56.7],[27.1,-45.9],[17.4,-45.9]],[[28.1,-56.8],[55.6,-56.8],[55.6,-32.75],[28.1,-32.75]],[[17.1,-92.6],[17.6,-92.6],[17.6,-68],[17.1,-68]]]],
 nh:[[[56.25,-56.7],[73.45,-56.7],[73.45,-32.95],[56.25,-32.95]],.6,1.7,[[[73.85,-56.8],[82.4,-56.8],[82.4,-33],[73.85,-33]],[[85.3,-56.4],[117.8,-56.4],[117.8,-33.6],[85.3,-33.6]],[[83.1,-34],[89.4,-34],[89.4,-32.9],[83.1,-32.9]]]]};
function dist(P,a,b){let c=false,d=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[j],q=P[i];if((p[1]>b)!==(q[1]>b)&&a<(q[0]-p[0])*(b-p[1])/(q[1]-p[1])+p[0])c=!c;
  const l=(q[0]-p[0])**2+(q[1]-p[1])**2,t=Math.max(0,Math.min(1,((a-p[0])*(q[0]-p[0])+(b-p[1])*(q[1]-p[1]))/l));d=Math.min(d,Math.hypot(a-p[0]-t*(q[0]-p[0]),b-p[1]-t*(q[1]-p[1])));}return c?0:d;}
function check(D,src,two){AT=SHEET[two?1:0];const bad=[],{H,P,U,I}=D,n=H.nv,LOTS=two?LOT2:LOT;if(!D.end)bad.push((two?'face2':'face')+'.bin.gz does not end where it should');
 if(I.length%3||I.some(k=>!(k>=0&&k<n)))bad.push('bad index');if(I.length/3>47000)bad.push(I.length/3+' triangles: too heavy');
 const SIGN=Object.keys(AT.t).filter(k=>/^(su_|st_|otaru|kirin|ichiban|lawson|izaka|g_|stad|c_|t_|n_|kb_name|kb_led|kb_lint|k_|q_|a_(?!tile|yel)|h_(?!brick|w)|d_(?!g[dn]$|b[tul][dnl]$|yaki))/.test(k)&&k!=='c_lan').map(k=>[k,AT.t[k]]);let seen=new Set();
 for(const k in LOTS){const r=H.parts[k];if(!r){bad.push(k+' missing');continue;}let worst=null,fly=0;
  for(let t=r[0];t<r[0]+r[1];t+=3){const v=[I[t],I[t+1],I[t+2]];
   for(const i of v){const a=P[i*3],y=P[i*3+1],b=P[i*3+2];if(y<-.3||y>84)fly++;const lamp=k==='co'&&a>-10.7&&a<-6.3&&b>26&&b<60;if(lamp)continue;const d=Math.min(dist(LOTS[k][0],a,b),...(LOTS[k][3]||[]).map(o=>dist(o,a,b))),m=y<4?LOTS[k][1]:LOTS[k][2];if(d>m&&(!worst||d>worst[0]))worst=[d,a,y,b];}
   const cu=(U[v[0]*2]+U[v[1]*2]+U[v[2]*2])/3,cv=AT.size-(U[v[0]*2+1]+U[v[1]*2+1]+U[v[2]*2+1])/3,s=SIGN.find(q=>cu>q[1].x&&cu<q[1].x+q[1].w&&cv>q[1].y&&cv<q[1].y+q[1].h);
   if(s){seen.add(s[0]);const e=(q,c)=>U[v[q]*2+c]-U[v[0]*2+c],det=e(1,0)*e(2,1)-e(1,1)*e(2,0);if(det<-1e-6){bad.push('mirrored sign '+s[0]);break;}}}
  if(fly)bad.push(k+': '+fly+' corners below ground or in the sky');if(worst)bad.push(k+': a piece stands '+worst[0].toFixed(1)+' m off its lot at a='+worst[1].toFixed(1)+' y='+worst[2].toFixed(1)+' b='+worst[3].toFixed(1));}
 const un=SIGN.map(q=>q[0]).filter(q=>!seen.has(q)&&!['kb_namen','su_bldn','d_tyn','d_tywn','d_kitn'].includes(q));if(un.length)bad.push('signs drawn but not hung: '+un.join(', '));
 for(const q of ['[[57.3,17.6],[49.9,17.6],[49.9,25.9],[57.3,25.9]],15.5','[[-31.25,-6.4],[-64.55,-6.4],[-64.55,-4.4],[-31.25,-4.4]],3.7','[[-41.7,-14.75],[-64.5,-14.75],[-64.5,-12.65],[-41.7,-12.65]],3.7','[[28.6,18],[17.6,18],[12.64,24.28],[12.8,47.6],[28.6,47.6]],33.2','[[48.9,17.75],[28.95,17.75],[28.95,44.2],[48.9,44.2]],31.4','[[107.5,17.5],[61,17.5],[61,52.6],[114.4,52.6],[114.4,25.4]],31','[[37.4,47.7],[13.3,47.7],[13.3,67.4],[37.4,67.4]],34.4','[[-24.6,-33.15],[-36.9,-33.15],[-36.9,-56.65],[-19.05,-56.65],[-19.05,-38.8]],33.9','[[27.2,-33.1],[22.9,-33.1],[17.3,-38.4],[17.3,-45.9],[27.2,-45.9]],14.1','[[55.6,-32.75],[28.1,-32.75],[28.1,-56.8],[55.6,-56.8]],25.3','[[73.45,-32.95],[56.25,-32.95],[56.25,-56.7],[73.45,-56.7]],35.2','[[82.4,-33],[73.85,-33],[73.85,-56.8],[82.4,-56.8]],38.5','[[117.8,-33.6],[85.3,-33.6],[85.3,-56.4],[117.8,-56.4]],45.4'])if(!src.includes('FACE.block('+q))bad.push('stand-in block differs from the built outline: '+q);
 return bad;}
const bad=[];[['face.bin.gz','face.webp','ground.webp','mirror.webp'],['face2.bin.gz','face2.webp','ground2.webp','mirror2.webp']].forEach((names,i)=>{let sum=0;
names.forEach(n=>{const f=path.join(DIR,n);if(!fs.existsSync(f))bad.push(n+' missing');else sum+=fs.statSync(f).size;if(!src.includes('/underground/susukino/'+n))bad.push(n+' is not used by underground.js');});
console.log('  '+names[0]+' and its pictures: '+Math.round(sum/1024)+' KB');if(sum>LIMIT[i])bad.push(names[0]+': over '+LIMIT[i]/1024+' KB');});
if(!bad.length){const D=parse(fs.readFileSync(path.join(DIR,'face.bin.gz')));bad.push(...check(D,src),...check(parse(fs.readFileSync(path.join(DIR,'face2.bin.gz'))),src,1));AT=SHEET[0];
 if(process.argv.includes('--selftest')){const cp=()=>({H:D.H,P:D.P.slice(),U:D.U.slice(),I:D.I.slice(),end:true}),g=D.H.parts.g2[0];
  const a=cp();a.P[a.I[g]*3+2]-=6;const b=cp();b.P[b.I[g]*3+1]=140;const c=cp();{const T=AT.t.g_sapp;for(let i=0;i<c.U.length;i+=2)if(c.U[i]>T.x&&c.U[i]<T.x+T.w&&AT.size-c.U[i+1]>T.y&&AT.size-c.U[i+1]<T.y+T.h)c.U[i]=2*T.x+T.w-c.U[i];}
  [['over the road',a,/off its lot/],['in the sky',b,/in the sky/],['mirrored',c,/mirrored sign g_sapp/]].forEach(q=>{if(!check(q[1],src).some(m=>q[2].test(m)))bad.push('selftest: '+q[0]+' not caught');});if(!bad.length)console.log('  selftest: 3 of 3 caught');}}
if(bad.length){console.log('check_susukino: '+bad.length+' problem(s)\n  '+bad.join('\n  '));process.exit(1);}
console.log('check_susukino: ok');
