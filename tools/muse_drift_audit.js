// muse_drift_audit.js — ズレ点検ツール (Claude指示 16:55/16:59/17:10, 2026-12-16)
//
// 使い方:
//   node tools/muse_drift_audit.js [--out data-muse/drift_audit] [--stamp YYYYMMDD-HHMM]
//   node tools/muse_drift_audit.js --selftest   (今日の8件の回帰テストだけ回す)
//
// 何をするか:
//   3Dコード (dist/underground/underground.js) を tools/scene_headless.js で
//   ヘッドレス実行し、全物体 (中心・大きさ・向き・種類・作った関数) を取り出す。
//   判定はコードだけで行い、正解は PLATEAU (dist/underground/buildings3.bin.gz) +
//   OSM (dist/sky/city2.json の roads/buildings/water/rivers/green) +
//   補完建物 (dist/underground/fill_buildings.json)。読み込みは tools/ground_data.js。
//   写真や目では判定しない。位置は直さない (見つけるだけ)。
//
// 判定 (種類):
//   道路の上           物体の面 (回転した四角) を格子で測り、車道 (中心線±幅/2、
//                      縁から0.8m内側) に入る割合と最大の深さ。木は幹の中心で測る。
//                      公園の芝生のような面の物は割合5%超・深さ2m超でNG、
//                      その他は割合30%超でNG。看板は面の割合40%超でNG。
//   建物から離れた看板 看板の中心が、描かれた建物 (高さの合う立体) から3m超離れ、
//                      かつ実物の建物 (PLATEAU/OSM/補完) の面からも離れている、
//                      または実物の屋根より3m超上に浮いている物。
//   川が水面の外       川のリボン中心線の点が、OSM水面・川線 (幅5m) から8m超外。
//   建物が実物とずれる 大きな立体の面が車道に入り、実物の建物の上に無い物。
//                      実物の上に無く車道にも入らない物は「要確認」に分ける
//                      (新しい建物は正解データに無い事があるため、NGにしない)。
//   角度が違う         大きな立体の長い辺の向きが街路格子 (0.184rad) から20度超。
//   無地の箱           台帳ブロック (userData.lm) の外壁に窓・看板の面が
//                      壁面積の30%未満しか無い物 (ラーメン横丁型)。
//
// 出力: <out>/YYYYMMDD-HHMM.json と .md。1件ずつ
//   {区画,x,z,種類,物の名前,ずれの大きさm,根拠,赤丸}
//   区画は screenshots/survey/index.json があればその区画中心で付け、
//   無ければ座標の格子名。赤丸は index.json の items に近い物。
//   件数はすべて出力配列から数える (報告とファイルが食い違わないように)。
//
// 回帰テスト (--selftest、通常実行でも最後に回す):
//   今日 (2026-12-16) アニキが見つけた8件について、今の画面で検出される物は
//   そのまま、既に直っている物は「ずれた状態」を再現した合成入力
//   (記録にある旧位置への移動など。合成である事を明記) を同じ判定関数に通し、
//   8件全部が検出できる事を確かめる。合成入力の検出は現在の検出件数には入れない。
//
// 終了コード: 現在の検出が1件でもあれば1、無ければ0。回帰テストが
//   8/8でなければ2 (ツールが足りない)。
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const gd=require('./ground_data');
const {load}=require('./scene_headless');
const args=process.argv.slice(2);
const argVal=(k,d)=>{const i=args.indexOf(k);return i>=0?args[i+1]:d;};
const OUTDIR=path.resolve(ROOT,argVal('--out','data-muse/drift_audit'));
const stamp=argVal('--stamp',(()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');
 return d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes());})());
const SELFTEST_ONLY=args.includes('--selftest');

// ---------- 正解データ ----------
const city=gd.city(), fill=gd.fill();
const CAR=new Set(['trunk','primary','secondary','tertiary','residential','unclassified']);
const roadSegs=[],roadGrid={};
city.roads.forEach((rd,ri)=>{if(!CAR.has(rd.c))return;const hw=(rd.w||8)/2;
 for(let i=1;i<rd.p.length;i++){const a=rd.p[i-1],b=rd.p[i],si=roadSegs.length;
  roadSegs.push({a,b,hw,ri,c:rd.c});
  for(let gx=Math.floor(Math.min(a[0],b[0])/50)-1;gx<=Math.floor(Math.max(a[0],b[0])/50)+1;gx++)
   for(let gz=Math.floor(Math.min(a[1],b[1])/50)-1;gz<=Math.floor(Math.max(a[1],b[1])/50)+1;gz++)
    (roadGrid[gx+','+gz]=roadGrid[gx+','+gz]||[]).push(si);}});
function distSeg(x,z,a,b){const vx=b[0]-a[0],vz=b[1]-a[1],l2=vx*vx+vz*vz||1;
 const t=Math.max(0,Math.min(1,((x-a[0])*vx+(z-a[1])*vz)/l2));
 return Math.hypot(x-a[0]-vx*t,z-a[1]-vz*t);}
// 車道の縁から何m内側か (<=0 は車道の外)。幅は city2 の決め打ちなので、
// 深さの数字は目安。判定は「中心線をまたぐか・面の割合」を主にする。
function carriage(x,z){let best=-1e9,seg=null;
 for(const i of roadGrid[Math.floor(x/50)+','+Math.floor(z/50)]||[]){
  const s=roadSegs[i],d=s.hw-distSeg(x,z,s.a,s.b);if(d>best){best=d;seg=s;}}
 carriage.seg=seg;return best;}
// 実物の建物: OSM + 補完 (面) と PLATEAU (屋根の三角形と高さ)
const truthPolys=[];
city.buildings.forEach((b,i)=>{if(b.p&&b.p.length>=3)truthPolys.push({p:b.p,h:b.h||0,src:'city2.buildings['+i+']'});});
fill.forEach((b,i)=>{if(b.p&&b.p.length>=3)truthPolys.push({p:b.p,h:b.h||0,src:'fill_buildings['+i+']'});});
const truthGrid={};
truthPolys.forEach((b,bi)=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
 b.p.forEach(q=>{x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);});
 for(let gx=Math.floor(x0/50);gx<=Math.floor(x1/50);gx++)
  for(let gz=Math.floor(z0/50);gz<=Math.floor(z1/50);gz++)
   (truthGrid[gx+','+gz]=truthGrid[gx+','+gz]||[]).push(bi);});
let plateauRoofs=[];
try{plateauRoofs=gd.readPlateau().roofs;}catch(e){console.error('PLATEAUが読めません:',e.message);}
const plateauGrid={};
plateauRoofs.forEach((r,ri)=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
 r.tris.forEach(t=>{for(let q=0;q<6;q+=2){x0=Math.min(x0,t[q]);x1=Math.max(x1,t[q]);z0=Math.min(z0,t[q+1]);z1=Math.max(z1,t[q+1]);}});
 for(let gx=Math.floor(x0/50);gx<=Math.floor(x1/50);gx++)
  for(let gz=Math.floor(z0/50);gz<=Math.floor(z1/50);gz++)
   (plateauGrid[gx+','+gz]=plateauGrid[gx+','+gz]||[]).push(ri);});
function inTri(t,x,z){const d=(t[2]-t[0])*(t[5]-t[1])-(t[4]-t[0])*(t[3]-t[1]);
 if(Math.abs(d)<1e-9)return false;
 const a=((t[2]-x)*(t[5]-z)-(t[4]-x)*(t[3]-z))/d,b=((t[4]-x)*(t[1]-z)-(t[0]-x)*(t[5]-z))/d;
 return a>=-1e-6&&b>=-1e-6&&1-a-b>=-1e-6;}
// 実物の建物の上か。返り値 {inside, h, src, dist}
function truthAt(x,z){
 let best={inside:false,h:0,src:null,dist:1e9};
 const cx=Math.floor(x/50),cz=Math.floor(z/50);
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
  for(const bi of truthGrid[(cx+dx)+','+(cz+dz)]||[]){const b=truthPolys[bi];
   if(gd.inPoly(b.p,x,z)){if(!best.inside||b.h>best.h)best={inside:true,h:b.h,src:b.src,dist:0};}
   else if(!best.inside){const d=gd.distPoly(b.p,x,z);if(d<best.dist)best={inside:false,h:b.h,src:b.src,dist:d};}}
  for(const ri of plateauGrid[(cx+dx)+','+(cz+dz)]||[]){const r=plateauRoofs[ri];
   if(r.tris.some(t=>inTri(t,x,z))){if(!best.inside||r.h>best.h)best={inside:true,h:r.h,src:'PLATEAU屋根['+ri+']',dist:0};}}}
 return best;}
// 水面・川線までの距離 (川線は幅5mとして引く)
const waterPolys=city.water||[];
const riverLines=[];
Object.values(city.rivers||{}).forEach(r=>{(Array.isArray(r[0][0])?r:[r]).forEach(pl=>riverLines.push(pl));});
function waterDist(x,z){
 for(const p of waterPolys)if(gd.inPoly(p,x,z))return 0;
 let best=1e9;
 for(const p of waterPolys)best=Math.min(best,gd.distPoly(p,x,z));
 for(const pl of riverLines)for(let i=1;i<pl.length;i++)
  best=Math.min(best,distSeg(x,z,pl[i-1],pl[i])-5);
 return Math.max(0,best);}

// ---------- 物体の取り出し ----------
const HELPERS=/^(batchAdd|lmBox|lmBoxMesh|texBox|faceBox|lBox|box|bx|part|M|mat|signPlane|texPlane|Object\.<anonymous>|Array\.forEach|forEach|new)$/;
function makerOf(st){if(!st)return '?';const names=[];
 String(st).split('\n').forEach(l=>{const m=l.match(/at (?:new )?([\w$.<>]+) \(.*underground\.js:\d+/);
  if(m&&!HELPERS.test(m[1]))names.push(m[1].replace(/^.*\./,''));});
 return names.slice(0,3).join('<')||'(top)';}
function helperOf(st){const m=String(st||'').match(/at (?:new )?([\w$.]+) \(.*underground\.js/);return m?m[1]:'?';}
async function extract(){
 const r=await load('ja',{stacks:true});const {scene,THREE}=r;
 scene.updateMatrixWorld(true);
 const objs=[],v=new THREE.Vector3(),m4=new THREE.Matrix4();
 function visit(o,mw,st){
  const g=o.geometry;if(!g)return;if(!g.boundingBox)g.computeBoundingBox();
  const bb=g.boundingBox,corners=[];
  for(const x of [bb.min.x,bb.max.x])for(const z of [bb.min.z,bb.max.z]){
   v.set(x,bb.min.y,z).applyMatrix4(mw);corners.push([+v.x.toFixed(1),+v.z.toFixed(1)]);}
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;
  for(const x of [bb.min.x,bb.max.x])for(const y of [bb.min.y,bb.max.y])for(const z of [bb.min.z,bb.max.z]){
   v.set(x,y,z).applyMatrix4(mw);
   x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);
   z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);}
  const mats=[].concat(o.material),mc=mats[0]&&mats[0].color;
  const rec={cx:+((x0+x1)/2).toFixed(1),cz:+((z0+z1)/2).toFixed(1),
   x0:+x0.toFixed(1),x1:+x1.toFixed(1),z0:+z0.toFixed(1),z1:+z1.toFixed(1),
   y0:+y0.toFixed(2),y1:+y1.toFixed(2),w:+(x1-x0).toFixed(1),d:+(z1-z0).toFixed(1),
   h:+(y1-y0).toFixed(2),corners,maker:makerOf(st),helper:helperOf(st),
   geo:g.type,lm:o.userData.lm||null,
   color:mc?'#'+mc.getHexString():null,map:mats.some(m=>!!(m&&m.map))};
  if(g.type==='BufferGeometry'&&g.attributes&&g.attributes.position&&/ribbon|strip/.test(rec.maker+rec.helper)){
   const P=g.attributes.position,C=[],w2=new THREE.Vector3();
   for(let i=0;i+1<P.count;i+=2){
    v.fromBufferAttribute(P,i).applyMatrix4(mw);
    w2.fromBufferAttribute(P,i+1).applyMatrix4(mw);
    C.push([+((v.x+w2.x)/2).toFixed(1),+((v.z+w2.z)/2).toFixed(1)]);}
   if(C.length>3)rec.line=C;}
  objs.push(rec);}
 (function walk(o){if(!o.visible)return;o.children.forEach(walk);if(!o.isMesh)return;
  const mt=[].concat(o.material)[0];if(mt&&mt.type==='ShaderMaterial')return;
  if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);
   m4.premultiply(o.matrixWorld);visit(o,m4,o.userData.stList&&o.userData.stList[i]);}}
  else visit(o,o.matrixWorld,o.userData.st);})(scene);
 return objs;}

// ---------- 面の測り方 ----------
function rectPoly(a){const c=a.corners;return [c[0],c[2],c[3],c[1]];}
function samples(a,n){
 n=n||10;const c=a.corners,pts=[];
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const fx=(i+.5)/n,fz=(j+.5)/n;
  pts.push([c[0][0]+fx*(c[2][0]-c[0][0])+fz*(c[1][0]-c[0][0]),
            c[0][1]+fx*(c[2][1]-c[0][1])+fz*(c[1][1]-c[0][1])]);}
 return pts;}
function roadStats(a){
 const pts=samples(a);let on=0,mx=-1e9,seg=null;
 for(const [x,z] of pts){const d=carriage(x,z);if(d>mx){mx=d;seg=carriage.seg;}if(d>0.8)on++;}
 return {frac:on/pts.length,depth:mx,seg};}
function truthFrac(a){
 const pts=samples(a);let inside=0;
 for(const [x,z] of pts)if(truthAt(x,z).inside)inside++;
 return inside/pts.length;}
function pointPolyDist(poly,x,z){
 if(gd.inPoly(poly,x,z))return 0;
 let m=1e9;for(let i=0;i<poly.length;i++)m=Math.min(m,distSeg(x,z,poly[i-1<0?poly.length-1:i-1],poly[i]));
 return m;}
function shift(a,dx,dz){
 const b=JSON.parse(JSON.stringify(a));
 b.cx+=dx;b.cz+=dz;b.x0+=dx;b.x1+=dx;b.z0+=dz;b.z1+=dz;
 b.corners=b.corners.map(c=>[c[0]+dx,c[1]+dz]);
 if(b.line)b.line=b.line.map(c=>[c[0]+dx,c[1]+dz]);
 return b;}

// ---------- 区画 ----------
let survey=null;
try{survey=JSON.parse(fs.readFileSync(path.join(ROOT,'screenshots/survey/index.json'),'utf8'));}catch(e){}
const shots=Array.isArray(survey)?survey:(survey&&survey.shots)||[];
function district(x,z){
 if(shots.length){
  let best=null,bd=1e9;
  for(const s of shots){if(s.view&&s.view!=='top')continue;
   const d=Math.hypot(x-s.x,z-s.z);if(d<bd){bd=d;best=s;}}
  if(best&&bd<=212)return {name:(best.rn||'')+(best.cn?'・'+best.cn:'')+' ('+best.x+','+best.z+')',
   photo:best.name||best.file||null};}
 return {name:'格子 '+Math.floor(x/300)+','+Math.floor(z/300),photo:null};}
const redPts=[];
shots.forEach(s=>{(s.items||[]).forEach(it=>{
 if(typeof it==='string'){const m=it.match(/\((-?[\d.]+),(-?[\d.]+)\)/);
  if(m)redPts.push([+m[1],+m[2]]);}
 else if(it&&typeof it.x==='number')redPts.push([it.x,it.z]);});});
function hasRedCircle(x,z){
 return redPts.some(p=>Math.hypot(x-p[0],z-p[1])<15);}

// ---------- 判定 ----------
function audit(objs){
 const findings=[],review=[];
 const push=(kind,a,dist,basis,name)=>{
  const d=district(a.cx,a.cz);
  findings.push({区画:d.name,写真:d.photo,x:a.cx,z:a.cz,種類:kind,
   物の名前:name||(a.lm||a.maker),ずれの大きさm:+dist.toFixed(1),
   根拠:basis,赤丸:hasRedCircle(a.cx,a.cz)});};
 // 描かれた立体 (看板の相手)
 const solids=objs.filter(a=>a.h>5&&a.w*a.d>40&&a.helper!=='signPlane'&&a.helper!=='texPlane'&&a.y1>5&&a.w<500&&a.d<500);
 const solidGrid={};
 solids.forEach((a,i)=>{
  for(let gx=Math.floor(a.x0/50);gx<=Math.floor(a.x1/50);gx++)
   for(let gz=Math.floor(a.z0/50);gz<=Math.floor(a.z1/50);gz++)
    (solidGrid[gx+','+gz]=solidGrid[gx+','+gz]||[]).push(i);});
 function drawnDist(a){
  const yc=(a.y0+a.y1)/2;let best=1e9,who=null;
  const cx=Math.floor(a.cx/50),cz=Math.floor(a.cz/50);
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)
   for(const i of solidGrid[(cx+dx)+','+(cz+dz)]||[]){const s=solids[i];
    if(yc<s.y0-1||yc>s.y1+1.5)continue;
    const d=pointPolyDist(rectPoly(s),a.cx,a.cz);
    if(d<best){best=d;who=s.maker;}}
  return {dist:best,who};}
 const seenSign=new Set();
 for(const a of objs){
  if(a.y1<0.6||a.y0<-1.5)continue;               // 地下・地面そのもの
  if((a.w>600||a.d>600)&&!a.line)continue;         // 地面・空などの大物 (川のリボンは除く)
  if(/Tram|train/i.test(a.maker))continue;        // 路面電車・列車は道路の上が正しい
  const isSign=a.helper==='signPlane'||a.helper==='texPlane';
  const isTree=/winterTree/.test(a.maker)&&a.geo==='CylinderGeometry';
  const isRiver=!!a.line&&/river|River/.test(a.maker);
  // 川
  if(isRiver&&/^#(1e4258|356a86|2a8fc8|5b8fd6)/.test(a.color||'')){
   let off=0,mx=0,worst=null;
   for(const [x,z] of a.line){const d=waterDist(x,z);if(d>8){off++;if(d>mx){mx=d;worst=[x,z];}}}
   if(off)push('川が水面の外',{cx:worst[0],cz:worst[1]},mx,
    'city2 water/rivers から最大'+mx.toFixed(1)+'m外 ('+off+'/'+a.line.length+'点)',a.maker);
   continue;}
  if(isRiver)continue; // 護岸・遊歩道は水面の外が正しい
  // 木の幹
  if(isTree){
   const d=carriage(a.cx,a.cz);
   if(d>0.8)push('道路の上',a,d,'幹が車道の縁から'+d.toFixed(1)+'m内側 (city2.roads['+(carriage.seg?carriage.seg.ri:'?')+'])',a.maker+' の木');
   continue;}
  if(/winterTree/.test(a.maker))continue; // 枝葉は幹で判定済み
  // 看板
  if(isSign){
   const key=[a.maker,Math.round(a.cx),Math.round(a.cz),Math.round(a.w),Math.round(a.y0)].join('|');
   if(seenSign.has(key))continue;seenSign.add(key);   // 両面の重複を1件に
   const dd=drawnDist(a),tt=truthAt(a.cx,a.cz),yc=(a.y0+a.y1)/2;
   const truthOff=tt.inside?(yc>tt.h+3?yc-tt.h:0):tt.dist;
   if(dd.dist>3&&truthOff>3)
    push('建物から離れた看板',a,Math.min(dd.dist,truthOff),
     '描かれた建物から'+(dd.dist>900?'相手なし':dd.dist.toFixed(1)+'m')+
     '、実物 ('+(tt.src||'なし')+') から'+truthOff.toFixed(1)+'m',a.maker+' の看板');
   const rs=roadStats(a);
   if(rs.frac>=0.4&&rs.depth>2)
    push('道路の上',a,rs.depth,'看板の面の'+Math.round(rs.frac*100)+'%が車道上、最大の深さ'+rs.depth.toFixed(1)+'m',a.maker+' の看板');
   continue;}
  // 面の物・立体
  const area=a.w*a.d;
  if(area<4)continue;
  const rs=roadStats(a);
  const flat=a.h<3&&a.y1<4;
  if(flat&&area>200){
   // 川の護岸・遊歩道と駅前通の中央分離帯、地面の面 (ShapeGeometry) は
   // 車道と重なって描かれるのが正しいので、面の判定から外す
   if(/River/.test(a.maker)||/^ekimaeDori/.test(a.maker)||a.geo==='ShapeGeometry')continue;
   if(rs.frac>0.05&&rs.depth>2)
    push('道路の上',a,rs.depth,'面の'+Math.round(rs.frac*100)+'%が車道上、最大の深さ'+rs.depth.toFixed(1)+'m (city2.roads['+(rs.seg?rs.seg.ri:'?')+'])',
     a.color==='#a9c2ae'?a.maker+' 芝生':a.maker);
   continue;}
  if(a.h>5&&area>200){
   const tf=truthFrac(a);
   if(rs.frac>=0.3&&rs.depth>2)
    push('道路の上',a,rs.depth,'面の'+Math.round(rs.frac*100)+'%が車道上、最大の深さ'+rs.depth.toFixed(1)+'m、実物の建物の上は'+Math.round(tf*100)+'%',a.lm||a.maker);
   else if(tf<0.2&&rs.frac>0.05&&rs.depth>2)
    push('建物が実物とずれる',a,rs.depth,'実物の建物の上は'+Math.round(tf*100)+'%、車道上は'+Math.round(rs.frac*100)+'%',a.lm||a.maker);
   else if(tf<0.2){
    const d=district(a.cx,a.cz);
    review.push({区画:d.name,写真:d.photo,x:a.cx,z:a.cz,種類:'要確認 (実物の建物の上に無い)',
     物の名前:a.lm||a.maker,ずれの大きさm:0,
     根拠:'実物の建物の上は'+Math.round(tf*100)+'%、車道上は'+Math.round(rs.frac*100)+'% (新しい建物は正解データに無い事がある)',
     赤丸:hasRedCircle(a.cx,a.cz)});}
   // 角度: 長い辺の向き
   const c=a.corners;
   const e1=[c[2][0]-c[0][0],c[2][1]-c[0][1]],e2=[c[1][0]-c[0][0],c[1][1]-c[0][1]];
   const e=Math.hypot(...e1)>=Math.hypot(...e2)?e1:e2;
   if(Math.hypot(...e)>30){
    let ang=Math.atan2(-e[1],e[0]); // three.js rotation.y 相当
    let diff=Math.abs(((ang-0.184)%(Math.PI/2)+Math.PI*1.5)%(Math.PI/2)-Math.PI/4);
    diff=Math.PI/4-diff; // 格子からのずれ 0..45度
    if(diff>20*Math.PI/180)
     push('角度が違う',a,diff*180/Math.PI,'長い辺が街路格子から'+(diff*180/Math.PI).toFixed(1)+'度',a.lm||a.maker);}
  }
 }
 // 無地の箱 (台帳ブロック)
 const planes=objs.filter(a=>(a.helper==='signPlane'||a.helper==='texPlane')&&a.map);
 for(const b of objs.filter(a=>a.lm&&a.geo==='ExtrudeGeometry')){
  const wall=2*(b.w+b.d)*b.h;if(!wall)continue;
  let cov=0;
  for(const p of planes)
   if(p.cx>b.x0-4&&p.cx<b.x1+4&&p.cz>b.z0-4&&p.cz<b.z1+4&&p.y1>2)
    cov+=Math.max(p.w,p.d)*(p.y1-p.y0);
  const ratio=cov/wall;
  if(ratio<0.3)
   push('無地の箱',b,(0.3-ratio)*100,'外壁の窓・看板の面は壁面積の'+Math.round(ratio*100)+'% (30%未満)',b.lm);
 }
 // 同じ物がNGと要確認の両方に出ないようにする
 const ngKeys=new Set(findings.map(f=>f.物の名前+'|'+f.x+'|'+f.z));
 return {findings,review:review.filter(f=>!ngKeys.has(f.物の名前+'|'+f.x+'|'+f.z))};
}

// ---------- 今日の8件 ----------
function eightCases(objs,findings){
 const has=(pred)=>findings.filter(pred);
 const cases=[];
 const defs=[
  {id:1,name:'大通公園が横の道路をふさぐ',
   now:()=>has(f=>f.種類==='道路の上'&&/芝生$/.test(f.物の名前)),
   fixture:()=>{const lawn=objs.filter(a=>a.color==='#a9c2ae'&&a.w>80&&a.y1<2.2)
     .map(a=>shift(a,36,0));return {objs:lawn,note:'旧式 (W1中心299・129m間隔・長さ108m、現行より約36m東) を再現した合成入力'};}},
  {id:2,name:'駅前通の白い木',note:'木の幹が車道上にある検出 (winterTree)。イルミネーションの点そのものは物体として取り出せないため、幹で判定する',
   now:()=>has(f=>f.種類==='道路の上'&&f.物の名前==='winterTree の木'),
   fixture:null},
  {id:3,name:'ラーメン横丁の灰色の箱',
   now:()=>has(f=>f.種類==='無地の箱'&&f.物の名前==='ramenYokocho'),
   fixture:null},
  {id:4,name:'斜めの鴨々川',
   now:()=>has(f=>f.種類==='川が水面の外'&&/kamokamo/i.test(f.物の名前)),
   fixture:()=>{const riv=objs.filter(a=>a.line&&/kamokamo/i.test(a.maker))
     .map(a=>shift(a,35,0));return {objs:riv,note:'旧い手書き線 (実物から最大28m外と記録) を東へ35mずらして再現した合成入力'};}},
  {id:5,name:'インターコンチネンタルが道路にはみ出す',note:'現在の検出は看板2件。建物本体は車道に入っていない',
   now:()=>has(f=>/intercontinental/i.test(f.物の名前)),
   fixture:()=>{const b=objs.filter(a=>/^intercontinental/.test(a.maker)&&a.w>40&&a.helper!=='signPlane')
     .map(a=>shift(a,-70,0));return {objs:b,note:'建物を西へ70mずらして道路にはみ出させた合成入力'};}},
  {id:6,name:'中島公園角のドーム',
   now:()=>has(f=>Math.abs(f.x-353)<15&&Math.abs(f.z-1164)<15),
   fixture:()=>{const d=objs.filter(a=>/^parkHotel/.test(a.maker)&&Math.abs(a.cx-353)<30&&Math.abs(a.cz-1164)<30)
     .map(a=>shift(a,0,-60));return {objs:d,note:'ドームを北へ60mずらして道路側へ出した合成入力'};}},
  {id:7,name:'シアターキノの看板が浮く',
   now:()=>has(f=>/touristFacilities/.test(f.物の名前)&&Math.abs(f.x+190)<10&&Math.abs(f.z-244)<10),
   fixture:null},
  {id:8,name:'資生館小学校の看板が浮く',
   now:()=>has(f=>/shiseikan/.test(f.物の名前)&&f.種類==='建物から離れた看板'),
   fixture:()=>{const s=objs.filter(a=>/^shiseikan/.test(a.maker)&&a.helper==='signPlane')
       .map(a=>shift(a,-60,0))
     .concat(objs.filter(a=>/^shiseikan/.test(a.maker)&&a.h>5&&a.w*a.d>40));
     return {objs:s,note:'看板を西へ60mずらして校舎から離した合成入力'};}},
 ];
 for(const d of defs){
  const now=d.now();
  let fixtureHits=[],note=null;
  if(!now.length&&d.fixture){
   const fx=d.fixture();note=fx.note;
   fixtureHits=audit(fx.objs).findings;}
  cases.push({id:d.id,name:d.name,
   現在:now.length?'検出':'出ない',
   現在の件数:now.length,
   回帰:now.length?'現在の画面で検出':(fixtureHits.length?'合成入力で検出':'検出できない'),
   回帰の件数:fixtureHits.length,注記:note||d.note||null,
   証拠:(now.length?now:fixtureHits).slice(0,3),
   証拠の種類:[...new Set((now.length?now:fixtureHits).map(f=>f.種類))]});
 }
 return cases;
}

(async()=>{
 const objs=await extract();
 const {findings,review}=audit(objs);
 const cases=eightCases(objs,findings);
 const ok=cases.filter(c=>c.回帰!=='検出できない').length;
 // 件数はすべて配列から数える
 const byKind={};findings.forEach(f=>byKind[f.種類]=(byKind[f.種類]||0)+1);
 const summary={物体数:objs.length,検出件数:findings.length,要確認件数:review.length,
  種類別:byKind,赤丸付き:findings.filter(f=>f.赤丸).length,
  赤丸なし:findings.filter(f=>!f.赤丸).length,
  回帰テスト:ok+'/8'};
 console.log('物体',summary.物体数,'検出',summary.検出件数,'要確認',summary.要確認件数,
  '種類別',JSON.stringify(byKind),'回帰',summary.回帰テスト);
 cases.forEach(c=>console.log(' ',c.id,c.name,'現在:',c.現在,'('+c.現在の件数+') 回帰:',c.回帰));
 if(!SELFTEST_ONLY){
  fs.mkdirSync(OUTDIR,{recursive:true});
  const out={stamp,summary,今日の8件:cases,findings,review};
  fs.writeFileSync(path.join(OUTDIR,stamp+'.json'),JSON.stringify(out,null,1)+'\n');
  // MD は同じ配列から作る
  const L=[];
  L.push('# ズレ点検 '+stamp,'');
  L.push('- 物体数: '+summary.物体数);
  L.push('- 検出件数: '+summary.検出件数+' (赤丸付き '+summary.赤丸付き+' / 赤丸なし '+summary.赤丸なし+')');
  L.push('- 要確認件数: '+summary.要確認件数);
  Object.entries(byKind).forEach(([k,n])=>L.push('- '+k+': '+n));
  L.push('- 回帰テスト (今日の8件): '+summary.回帰テスト,'');
  L.push('## 今日の8件','');
  cases.forEach(c=>{L.push('- '+c.id+'. '+c.name+': 現在は'+c.現在+' ('+c.現在の件数+'件)、回帰は'+c.回帰+(c.注記?' — '+c.注記:''));});
  L.push('','## 区画ごとの検出 (赤丸なしを先に)','');
  const byDist={};
  findings.forEach(f=>{(byDist[f.区画]=byDist[f.区画]||[]).push(f);});
  Object.keys(byDist).sort().forEach(d=>{
   const list=byDist[d].slice().sort((a,b)=>(a.赤丸?1:0)-(b.赤丸?1:0));
   L.push('### '+d+' ('+list.length+'件'+(list[0].写真?'、写真 '+list[0].写真:'')+')','');
   list.slice(0,200).forEach(f=>L.push('- ['+f.種類+'] '+f.物の名前+' ('+f.x+','+f.z+') ずれ'+f.ずれの大きさm+'m — '+f.根拠+(f.赤丸?' (赤丸付き)':'')));
   if(list.length>200)L.push('- …他 '+(list.length-200)+'件 (JSONに全件)');
   L.push('');});
  L.push('## 要確認 (実物の建物の上に無いが車道にも入らない)','');
  review.slice(0,200).forEach(f=>L.push('- '+f.物の名前+' ('+f.x+','+f.z+') — '+f.根拠));
  if(review.length>200)L.push('- …他 '+(review.length-200)+'件 (JSONに全件)');
  fs.writeFileSync(path.join(OUTDIR,stamp+'.md'),L.join('\n')+'\n');
  console.log('出力:',path.join(OUTDIR,stamp+'.json'),path.join(OUTDIR,stamp+'.md'));
 }
 if(ok<8){console.log('回帰テスト不合格: ツールが足りない');process.exit(2);}
 process.exit(findings.length?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
