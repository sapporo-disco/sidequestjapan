// Builds the real 3D scene of underground.js in Node, without a GPU:
// the real three.js (dist/walk/three.min.js) runs in a vm, only the
// WebGL renderer and the 2D canvas are stubs, and fetch() reads the
// local data files (city2.json, fill_buildings.json, buildings3.bin.gz).
// Used by tools/check_overlap.js. Written 2026-12-11 (Claude).
//   const {load}=require('./scene_headless'); const r=await load('ja');
//   r.scene, r.THREE, r.F (inHotelPerm, inHandGround, inSusuFoot, roadClearance,
//   DESTS, FACILITY_LABELS, HOTEL_PERM, LANDMARK_HOTEL, ui()), r.stationCut(x,z)
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
function canvasStub(){
 const ctx2d=new Proxy({},{get(t,p){
  if(p==='measureText')return()=>({width:10});
  if(p==='createLinearGradient'||p==='createRadialGradient'||p==='createConicGradient'||p==='createPattern')return()=>({addColorStop(){}});
  if(p==='getImageData')return(x,y,w,h)=>({data:new Uint8ClampedArray(Math.max(1,w*h*4)),width:w,height:h});
  if(p in t)return t[p];return function(){};},set(t,p,v){t[p]=v;return true;}});
 return{width:300,height:150,style:{},getContext(){return ctx2d;},addEventListener(){},toDataURL(){return '';},
  setAttribute(){},getBoundingClientRect(){return{left:0,top:0,width:390,height:844};}};}
function el(tag){
 if(tag==='canvas')return canvasStub();
 const e={tagName:tag,children:[],style:{},dataset:{},className:'',_text:'',
  classList:{_s:new Set(),add(c){this._s.add(c)},remove(c){this._s.delete(c)},toggle(c,f){const on=f===undefined?!this._s.has(c):!!f;on?this._s.add(c):this._s.delete(c);return on},contains(c){return this._s.has(c)}},
  appendChild(c){this.children.push(c);return c},insertBefore(c){this.children.unshift(c);return c},removeChild(){},
  remove(){},addEventListener(){},removeEventListener(){},setAttribute(){},getAttribute(){return null},setPointerCapture(){},contains(){return false},
  querySelector(){return null},querySelectorAll(){return[]},getBoundingClientRect(){return{left:0,top:0,width:390,height:844}},
  get textContent(){return this._text+this.children.map(c=>c.textContent||'').join('')},
  set textContent(v){this._text=String(v);this.children=[]},
  set innerHTML(v){this._text='';this.children=[]},get innerHTML(){return ''},
  getContext(){return canvasStub().getContext()},get firstChild(){return this.children[0]}};
 return e;}
function load(lang,opts){
 opts=opts||{};
 let src=fs.readFileSync(opts.file||process.env.UG_FILE||path.join(ROOT,'dist/underground/underground.js'),'utf8');
 const anchor='var scene=new THREE.Scene();';
 if(src.indexOf(anchor)<0)throw new Error('scene anchor not found');
 src=src.replace(anchor,anchor+'window.__G=function(){return{tour:tour,camera:camera,target:target,orbit:orbit};};window.__SCENE=scene;window.__F={inHotelPerm:inHotelPerm,inHandGround:inHandGround,inSusuFoot:inSusuFoot,'+
  'roadClearance:function(x,z){return roadClearance(x,z);},DESTS:DESTS,FACILITY_LABELS:FACILITY_LABELS,HOTEL_PERM:HOTEL_PERM,LANDMARK_HOTEL:LANDMARK_HOTEL,HAND_GROUND:HAND_GROUND,HOTEL_FOOT:typeof HOTEL_FOOT==="undefined"?null:HOTEL_FOOT,'+
  'STREET:function(){return typeof STREET===\'undefined\'?null:STREET;},'+
  'ui:function(){return{labels:labels,orbit:orbit,target:target,camera:camera,updateLabels:updateLabels,labelTextW:typeof labelTextW===\'function\'?labelTextW:null,STARTS:STARTS,N:N,ugW:ugW,AZ0:AZ0};}};');
 { // what each sign says, for the checks
  const k='m.rotation.y=r;m.renderOrder=9;scene.add(m);';if(src.indexOf(k)>0)src=src.replace(k,k+'m.userData.text=text;');}
 const byId={};
 const document={getElementById(id){return byId[id]||(byId[id]=el('div'))},createElement:el,
  createElementNS:(ns,t)=>el(t),createTextNode(t){return{textContent:String(t)}},querySelector(){return null},
  querySelectorAll(){return[]},addEventListener(){},body:el('body'),documentElement:el('html')};
 const timers=[],rafs=[];
 const files={'/sky/city2.json':'dist/sky/city2.json','/underground/street_fit.json':'dist/underground/street_fit.json','/underground/fill_buildings.json':'dist/underground/fill_buildings.json',
  '/underground/buildings3.bin.gz':'dist/underground/buildings3.bin.gz','/sky/plateau2.bin':'dist/sky/plateau2.bin'};
 const ctx={document,console,Math,Date,JSON,Object,Array,String,Number,Boolean,Error,TypeError,
  Uint8Array,Uint8ClampedArray,Uint16Array,Uint32Array,Int8Array,Int16Array,Int32Array,Float32Array,Float64Array,ArrayBuffer,DataView,
  Set,Map,WeakMap,WeakSet,RegExp,Promise,parseFloat,parseInt,isNaN,isFinite,Symbol,Proxy,Reflect,
  Response,DecompressionStream,TextDecoder,URLSearchParams,
  innerWidth:1200,innerHeight:844,devicePixelRatio:1,navigator:{userAgent:'node'},
  location:{search:opts.search||'',pathname:'/ja/underground/',href:'https://sidequestjapan.com/ja/underground/'},
  matchMedia(){return{matches:false,addEventListener(){},addListener(){}}},
  performance:{now:()=>opts.drive?ctx.__now:Date.now()},localStorage:{getItem(){return null},setItem(){}},
  requestAnimationFrame(f){rafs.push(f);return rafs.length},cancelAnimationFrame(){},
  setTimeout(f){timers.push(f);return timers.length},clearTimeout(){},setInterval(){return 0},clearInterval(){},
  addEventListener(){},removeEventListener(){},
  fetch(u){const k=String(u).split('?')[0];const f=files[k];
   if(!f)return Promise.reject(new Error('offline '+u));
   return Promise.resolve(new Response(fs.readFileSync(path.join(ROOT,f))));}};
 ctx.window=ctx;ctx.self=ctx;ctx.globalThis=ctx;ctx.__now=0;
 ctx.window.UG_CFG={lang:lang||'ja',strings:{},destNames:{}};
 // the real strings / hotel names of the page (label sizes depend on them)
 try{const h=fs.readFileSync(path.join(ROOT,lang==='zh'?'dist/underground/index.html':'dist/ja/underground/index.html'),'utf8');
  const m=h.match(/window\.UG_CFG=(\{[\s\S]*?\});<\/script>/);if(m)ctx.window.UG_CFG=JSON.parse(m[1]);}catch(e){}
 vm.createContext(ctx);
 vm.runInContext(fs.readFileSync(path.join(ROOT,'dist/walk/three.min.js'),'utf8'),ctx,{filename:'three.min.js'});
 const T=ctx.THREE;
 const Fake=function(){this.domElement=canvasStub();this.info={render:{}};this.shadowMap={};this.capabilities={};};
 ['setPixelRatio','setSize','render','setClearColor','dispose','compile','setAnimationLoop'].forEach(m=>Fake.prototype[m]=function(){});
 Fake.prototype.getPixelRatio=function(){return 1;};
 T.WebGLRenderer=Fake;
 if(opts.stacks){ // remember where each mesh / batched box was made
  const OM=T.Mesh;
  class M extends OM{constructor(a,b){super(a,b);this.userData.st=new Error().stack;}}
  T.Mesh=M;
  const OI=T.InstancedMesh;
  if(OI){class I extends OI{constructor(a,b,c){super(a,b,c);this.userData.st=null;}}T.InstancedMesh=I;}
  const a1='bt.list.push(_bm.clone());}';
  if(src.indexOf(a1)<0)throw new Error('batchAdd anchor not found');
  src=src.replace(a1,'bt.list.push(_bm.clone());(bt.st=bt.st||[]).push(new Error().stack);}');
  const a2='im.instanceMatrix.needsUpdate=true;';
  if(src.indexOf(a2)<0)throw new Error('flush anchor not found');
  src=src.replace(a2,a2+'im.userData.stList=bt.st;');}
 vm.runInContext(src,ctx,{filename:'underground.js'});
 return (async()=>{
  for(let round=0;round<60;round++){
   await new Promise(r=>setTimeout(r,5));
   const t=timers.splice(0);t.forEach(f=>{try{f()}catch(e){}});
   if(opts.drive&&round>=3)continue; // keep the animate loop alive for step()
   const r=rafs.splice(0);if(round<3)r.forEach(f=>{try{f(performance.now())}catch(e){}});}
  // where the page's shader leaves the survey's station out (STN_CUT): the baked station stands there
  const stationCut=(x,z)=>{const p=x-110.5,q=z-380.5,a=.98312*p-.18296*q,s=.18296*p+.98312*q;return a>-118&&a<250&&s<(a>120?-1356:-1329)&&s>(a>140?-1421:-1413);};
  if(!/stq\.x>-118\.0&&stq\.x<250\.0&&stq\.y<\(stq\.x>120\.0\?-1356\.0:-1329\.0\)&&stq\.y>\(stq\.x>140\.0\?-1421\.0:-1413\.0\)/.test(src))if(!opts.file&&!process.env.UG_FILE)throw new Error('STN_CUT in underground.js changed: update stationCut here');
  ctx.__SCENE.updateMatrixWorld(true);
  // opts.drive: step(dt) advances the page clock by dt seconds and runs
  // one animation frame, so a check can watch the real tour camera
  const step=dt=>{ctx.__now+=dt*1000;const r=rafs.splice(0);r.forEach(f=>f(ctx.__now));};
  return{scene:ctx.__SCENE,THREE:T,F:ctx.__F,stationCut,ctx,step};})();}
module.exports={load};
if(require.main===module)load('ja').then(r=>{let n=0;r.scene.traverse(()=>n++);console.log('objects',n);});
