// The five buildings round Minami-5 x Ekimae-dori (tools/minami5 -> dist/underground/minami5): Nanko, Kikura, Prince 5.4,
// Round One, Mimatsu with Don Quijote. All files are there and light for a phone, no corner has run over the 16-bit range,
// every piece stands on its own lot, no sign is mirrored, the plain stand-in blocks have the same outline, and the old
// drawings of the same buildings have not come back.
// Usage: node tools/check_minami5.js [--selftest]   Written 2026-12-31.
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const ROOT=path.join(__dirname,'..'),DIR=path.join(ROOT,'dist/underground/minami5'),LIMIT=800*1024;
const src=fs.readFileSync(path.join(ROOT,'dist/underground/underground.js'),'utf8'),AT=JSON.parse(fs.readFileSync(path.join(__dirname,'minami5/atlas.json')));
function parse(gz){const b=zlib.gunzipSync(gz),hl=b.readUInt32LE(0),H=JSON.parse(b.slice(4,4+hl)),n=H.nv;let o=4+hl,L=n*3;const P=new Float64Array(n*3),U=new Float64Array(n*2),I=[];
 for(let c=0;c<3;c++){let pr=0;for(let i=0;i<n;i++){const k=c*n+i;pr=(pr+(b[o+k]|b[o+L+k]<<8))<<16>>16;P[i*3+c]=pr/200+(c===2?H.ob:0);}}o+=L*2;L=n*4;
 for(let c=0;c<2;c++)for(let i=0;i<n;i++){const k=c*n+i;U[i*2+c]=(b[o+k]|b[o+L+k]<<8)/65535*AT.size;}o+=L*2+n*8;
 let p=0;for(let i=0;i<H.ni;i++){let v=0,s=0,x;do{x=b[o++];v|=(x&127)<<s;s+=7;}while(x&128);p+=(v>>>1)^-(v&1);I.push(p);}return{H,P,U,I,end:o===b.length};}
// outline a,b; how far things may stand out below 4 m / above it; height of the stand-in block; more ground of its own
const LOT={nanko:[[[-14.1,93.8],[-34.8,93.7],[-34.9,100.8],[-36.2,100.9],[-36.2,120.7],[-17.9,120.8],[-14.1,117.4]],1.95,1.95,29.7],
 kikura:[[[-14.3,79.3],[-36.7,79.4],[-36.6,90],[-35.7,90.1],[-35.7,93.6],[-14.2,93.5]],.8,1.3,22.3],
 prince:[[[-15.8,142.2],[-24.1,142.2],[-24.2,173.8],[-12.8,173.8],[-12.7,145.7]],1.35,1.65,27.9],
 round1:[[[46.3,142.6],[18.5,142.5],[13.5,149.8],[13.3,183.7],[36.7,183.9],[36.8,164.8],[46.2,164.9]],1.45,1.8,44],
 mimatsu:[[[37.3,78.5],[20.3,78.5],[20.3,85.9],[13.3,86],[13.3,99.7],[18.8,99.7],[18.7,100.6],[37.3,100.6]],1.2,1.9,32,[[20.3,78.6],[13.25,78.6],[13.25,86],[20.3,86]]]};
function dist(P,a,b){let c=false,d=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[j],q=P[i];if((p[1]>b)!==(q[1]>b)&&a<(q[0]-p[0])*(b-p[1])/(q[1]-p[1])+p[0])c=!c;
  const l=(q[0]-p[0])**2+(q[1]-p[1])**2,t=Math.max(0,Math.min(1,((a-p[0])*(q[0]-p[0])+(b-p[1])*(q[1]-p[1]))/l));d=Math.min(d,Math.hypot(a-p[0]-t*(q[0]-p[0]),b-p[1]-t*(q[1]-p[1])));}return c?0:d;}
const SIGN=Object.keys(AT.t).filter(k=>/^(nk_(board|kara|party|neon|list|list2|lion|ken|ent|atel|rel)|kk_(ad|sleeve|h1|h2|h3|hv|yama|yamav)|pr_(joy|bld|miyo|guide|drug)|r1_(round|crane|crane2|dam|ten|park|sleeve)|dk_(sign|wel|row|mim|list|keiwa))$/.test(k)).map(k=>[k,AT.t[k]]);
function check(D,src){const bad=[],{H,P,U,I}=D,n=H.nv;if(!D.end)bad.push('face.bin.gz does not end where it should');
 if(I.length%3||I.some(k=>!(k>=0&&k<n)))bad.push('bad index');if(I.length/3>30000)bad.push(I.length/3+' triangles: too heavy');if(Object.keys(H.parts).length>5)bad.push('more than five drawings');
 const seen=new Set();
 for(const k in LOT){const r=H.parts[k],L=LOT[k];if(!r){bad.push(k+' missing');continue;}let worst=null,fly=0;
  for(let t=r[0];t<r[0]+r[1];t+=3){const v=[I[t],I[t+1],I[t+2]];
   for(const i of v){const a=P[i*3],y=P[i*3+1],b=P[i*3+2];if(y<-.3||y>L[3]+13)fly++;const d=Math.min(dist(L[0],a,b),L[4]?dist(L[4],a,b):1e9);if(d>(y<4?L[1]:L[2])&&(!worst||d>worst[0]))worst=[d,a,y,b];}
   const cu=(U[v[0]*2]+U[v[1]*2]+U[v[2]*2])/3,cv=AT.size-(U[v[0]*2+1]+U[v[1]*2+1]+U[v[2]*2+1])/3,s=SIGN.find(q=>cu>q[1].x&&cu<q[1].x+q[1].w&&cv>q[1].y&&cv<q[1].y+q[1].h);
   if(s){seen.add(s[0]);const e=(q,c)=>U[v[q]*2+c]-U[v[0]*2+c],det=e(1,0)*e(2,1)-e(1,1)*e(2,0);if(det<-1e-6){bad.push('mirrored sign '+s[0]);break;}}}
  if(fly)bad.push(k+': '+fly+' corners below ground or in the sky');if(worst)bad.push(k+': a piece stands '+worst[0].toFixed(1)+' m off its lot at a='+worst[1].toFixed(1)+' y='+worst[2].toFixed(1)+' b='+worst[3].toFixed(1));
  if(!src.includes('FACE.block('+JSON.stringify(L[0])+','+L[3]+','))bad.push(k+': the stand-in block has another outline');}
 const un=SIGN.map(q=>q[0]).filter(q=>!seen.has(q));if(un.length)bad.push('signs drawn but not hung: '+un.join(', '));
 if(!(H.live||[]).some(l=>l[0]===2)||(H.live||[]).filter(l=>l[0]<2).length!==2||(H.live||[]).filter(l=>l[0]===3).length!==3)bad.push('the moving faces (2 screens, letters, 3 fireworks) are not all there');
 ['function roundOne()',"LM('donkiSusukino')",'visionPlane(20,12,'].forEach(t=>{if(src.includes(t))bad.push('old drawing is back: '+t);});
 return bad;}
const names=['face.bin.gz','face.webp','ground.webp'],bad=[];let sum=0;
names.forEach(n=>{const f=path.join(DIR,n);if(!fs.existsSync(f))bad.push(n+' missing');else sum+=fs.statSync(f).size;if(!src.includes("D+'"+n+"'+V"))bad.push(n+' is not used by underground.js');});
console.log('  '+Math.round(sum/1024)+' KB');if(sum>LIMIT)bad.push('over '+LIMIT/1024+' KB');
if(!bad.length){const D=parse(fs.readFileSync(path.join(DIR,'face.bin.gz')));bad.push(...check(D,src));console.log('  '+D.I.length/3+' triangles, '+(Object.keys(D.H.parts).length+3)+' drawings');
 if(process.argv.includes('--selftest')){const cp=()=>({H:D.H,P:D.P.slice(),U:D.U.slice(),I:D.I.slice(),end:true}),g=D.H.parts.prince[0];
  const a=cp();a.P[a.I[g]*3]+=60;const b=cp();b.P[b.I[g]*3+1]=140;const c=cp();{const T=AT.t.nk_party;for(let i=0;i<c.U.length;i+=2)if(c.U[i]>T.x&&c.U[i]<T.x+T.w&&AT.size-c.U[i+1]>T.y&&AT.size-c.U[i+1]<T.y+T.h)c.U[i]=2*T.x+T.w-c.U[i];}
  [['over the road',a,/off its lot/],['in the sky',b,/in the sky/],['mirrored',c,/mirrored sign nk_party/]].forEach(q=>{if(!check(q[1],src).some(m=>q[2].test(m)))bad.push('selftest: '+q[0]+' not caught');});if(!bad.length)console.log('  selftest: 3 of 3 caught');}}
if(bad.length){console.log('check_minami5: '+bad.length+' problem(s)\n  '+bad.join('\n  '));process.exit(1);}
console.log('check_minami5: ok');
