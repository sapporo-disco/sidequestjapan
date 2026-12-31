// ug-real.js — realism trial for the underground passages.
// Loaded ONLY by the test page /ja/underground-real/ (window.UG_REAL).
// The live page never loads this file. underground.js calls these hooks:
//   UG_REAL.tex(st,c)          -> {floor,wall} textures for a passage style
//   UG_REAL.corridor(grp,c)    -> extra meshes after a route's passage is built
//   UG_REAL.fog(fog,fade)      -> fog colour while walking underground
//   UG_REAL.stairDir(dest,np,EXITS) -> real stair direction of the exit (data only)
//   UG_REAL.onTurn(dest,dir,s) -> "turn left/right at the top" in the card
//   UG_REAL.hotelEntrance(grp,c) -> (Muse) realistic hotel entrance
//   UG_REAL.bldMat(m,isRoof) / bldTick(env) / sunPos(p,h) -> city look (facades, haze, low sun, ground shadows)
// No photos are pasted anywhere (owner's rule): everything is drawn.
(function(){
'use strict';
var qp=new URLSearchParams(location.search);
if(qp.get('real')==='0')return; // ?real=0 shows the live look on the same page
var R=window.UG_REAL={};
var LANG=(window.UG_CFG&&window.UG_CFG.lang)||'ja';
function T3(ja,zh,en){return LANG==='ja'?ja:(LANG==='en'?en:zh);}
function rng(seed){var s=(seed>>>0)%2147483647||7;return function(){s=s*16807%2147483647;return (s-1)/2147483646;};}
function hexRgb(h){h=h.replace('#','');return [parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)];}
function rgb(c,k){return 'rgb('+c.map(function(v){return Math.max(0,Math.min(255,Math.round(v*k)));}).join(',')+')';}
function mix(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}

// ---------------------------------------------------------------- textures
// Polished stone floor: 6x6 tiles per texture (~1.2 m each on the floor),
// each tile its own tone, fine granite grain, thin grout, a soft sheen.
function stoneFloor(st,canvasTex){
 var A=hexRgb(st.floorA),B=hexRgb(st.floorB),r=rng(st.floorA.length*991+st.wall.charCodeAt(2));
 return canvasTex(768,768,function(g){
  var n=6,sz=768/n;
  for(var i=0;i<n;i++)for(var j=0;j<n;j++){
   var t=((i+j)%2?0.65:0.25)+r()*0.25,k=0.95+r()*0.09;
   g.fillStyle=rgb(mix(A,B,t),k);g.fillRect(i*sz,j*sz,sz,sz);
   // faint veins
   g.strokeStyle='rgba(255,255,255,0.06)';g.lineWidth=1.5;
   for(var v=0;v<2;v++){g.beginPath();var x=i*sz+r()*sz,y=j*sz;g.moveTo(x,y);
    for(var s=0;s<5;s++){x+=(r()-0.5)*40;y+=sz/5;g.lineTo(x,y);}g.stroke();}
   // edge light/shadow: slight bevel so each tile reads
   g.fillStyle='rgba(255,255,255,0.10)';g.fillRect(i*sz,j*sz,sz,2);g.fillRect(i*sz,j*sz,2,sz);
   g.fillStyle='rgba(0,0,0,0.10)';g.fillRect(i*sz,j*sz+sz-3,sz,3);g.fillRect(i*sz+sz-3,j*sz,3,sz);}
  // granite grain
  for(var q=0;q<9000;q++){var d=r();
   g.fillStyle=d<0.45?'rgba(40,34,28,0.16)':(d<0.8?'rgba(255,255,255,0.16)':'rgba(120,100,80,0.14)');
   var s2=r()<0.85?1:2;g.fillRect(r()*768,r()*768,s2,s2);}
  // grout
  g.fillStyle='rgba(70,60,48,0.45)';
  for(var m=0;m<=n;m++){g.fillRect(m*sz-1,0,2,768);g.fillRect(0,m*sz-1,768,2);}
 });}
// darken the wall where it meets the floor and the ceiling (contact shadow)
function aoWall(tex){
 var cv=tex.image,g=cv.getContext('2d'),h=cv.height,w=cv.width;
 var gb=g.createLinearGradient(0,h,0,h*0.72);
 gb.addColorStop(0,'rgba(20,16,12,0.42)');gb.addColorStop(1,'rgba(20,16,12,0)');
 g.fillStyle=gb;g.fillRect(0,h*0.72,w,h*0.28);
 var gt=g.createLinearGradient(0,0,0,h*0.2);
 gt.addColorStop(0,'rgba(20,16,12,0.30)');gt.addColorStop(1,'rgba(20,16,12,0)');
 g.fillStyle=gt;g.fillRect(0,0,w,h*0.2);
 tex.needsUpdate=true;return tex;}
// Chi-ka-ho main hall (owner's 2nd reference video): dark charcoal ceiling
// with a regular grid of round downlights, light grey stone floor.
function chikahoCeil(canvasTex){
 return canvasTex(512,512,function(g){
  g.fillStyle='#34363b';g.fillRect(0,0,512,512);
  for(var x=0;x<512;x+=16){g.fillStyle='rgba(0,0,0,0.22)';g.fillRect(x,0,2,512);
   g.fillStyle='rgba(255,255,255,0.05)';g.fillRect(x+2,0,1,512);}
  g.fillStyle='rgba(0,0,0,0.35)';for(var y=0;y<512;y+=128)g.fillRect(0,y,512,3);
  for(var i=0;i<4;i++)for(var j=0;j<4;j++){var cx=64+i*128,cy=64+j*128;
   var rg=g.createRadialGradient(cx,cy,0,cx,cy,30);
   rg.addColorStop(0,'#fffdf6');rg.addColorStop(0.28,'#fff3dc');
   rg.addColorStop(0.5,'rgba(255,236,200,0.35)');rg.addColorStop(1,'rgba(255,236,200,0)');
   g.fillStyle=rg;g.fillRect(cx-30,cy-30,60,60);
   g.fillStyle='#fffef9';g.beginPath();g.arc(cx,cy,8,0,6.283);g.fill();}});}
// Shopfront base panels: the plain brown band under each window gets wood
// grain in its own tone (texture only: the colour, size and place of the
// band stay as underground.js draws them).
function shopGrain(tex,st){
 var cv=tex.image,g=cv.getContext('2d'),r=rng(st.wall.charCodeAt(1)*131+7);
 for(var b=0;b<4;b++){var x0=256*b+14,y0=196,w=228,h=44;
  g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();
  for(var k=0;k<22;k++){var y=y0+2+r()*(h-4),a=0.05+r()*0.09,amp=0.6+r()*1.8,f=0.02+r()*0.05,ph=r()*6.28;
   g.strokeStyle=k%3?'rgba(40,24,10,'+a+')':'rgba(255,226,180,'+(a*0.7)+')';g.lineWidth=0.8+r()*1.4;
   g.beginPath();for(var x=x0;x<=x0+w;x+=6){var yy=y+Math.sin(x*f+ph)*amp;if(x===x0)g.moveTo(x,yy);else g.lineTo(x,yy);}g.stroke();}
  // a knot or two, and board joints every ~1/3
  for(var n=0;n<2;n++){var kx=x0+20+r()*(w-40),ky=y0+8+r()*(h-16);
   g.strokeStyle='rgba(40,24,10,0.14)';g.lineWidth=1;
   for(var q=1;q<4;q++){g.beginPath();g.ellipse(kx,ky,q*4.5,q*1.6,0,0,6.283);g.stroke();}}
  g.fillStyle='rgba(30,18,8,0.30)';[76,152].forEach(function(dx){g.fillRect(x0+dx,y0,1.5,h);});
  g.fillStyle='rgba(255,236,200,0.16)';g.fillRect(x0,y0,w,1.5);
  g.restore();}
 tex.needsUpdate=true;}
R.tex=function(st,c){
 var fs=st;
 if(st.chikaho&&!st.stn){fs={};for(var k in st)fs[k]=st[k];fs.floorA='#bdbab3';fs.floorB='#aeaaa2';}
 var out={floor:stoneFloor(fs,c.canvasTex)};
 if(st.chikaho&&!st.stn)out.ceil=chikahoCeil(c.canvasTex);
 if(c.shopWallTex){var wt=c.shopWallTex(st);if(st.shop&&!st.pole&&!st.stn&&!st.chikaho)shopGrain(wt,st);out.wall=aoWall(wt);}
 return out;};

// ---------------------------------------------------------------- fog
// Indoors the distance fades into a warm, bright haze (the lit passage
// going on), not into the night-blue of the street.
var WARM=null;
R.fog=function(fog,fade){
 if(!window.THREE||fade<=0)return;
 if(!WARM)WARM=new THREE.Color(0xcfc4ae);
 fog.color.lerp(WARM,Math.min(1,fade));};

// ---------------------------------------------------------------- corridor
var LINE_INFO={'#2e9e5e':{l:'N',ja:'南北線',zh:'南北線',en:'Namboku Line'},
 '#e8862e':{l:'T',ja:'東西線',zh:'東西線',en:'Tozai Line'},
 '#3a7bd5':{l:'H',ja:'東豊線',zh:'東豐線',en:'Toho Line'}};
var PEOPLE=null;
function peopleTex(canvasTex){
 // winter coats, scarves, bags, a few tourists with suitcases
 var coats=['#2b3442','#3a3a3e','#8a6a48','#6e2f34','#4a5640','#1e2024','#5a6a80','#b8b0a2'];
 var r=rng(4242),list=[];
 for(var k=0;k<8;k++)list.push(canvasTex(128,256,function(g){
  g.clearRect(0,0,128,256);var c=hexRgb(coats[k]),cx=64;
  var suit=k%4===1,pack=k%4===3,longc=k%2===0;
  // legs
  g.fillStyle='#1c1d22';g.fillRect(cx-20,170,15,78);g.fillRect(cx+5,170,15,78);
  g.fillStyle='#111';g.fillRect(cx-22,240,19,10);g.fillRect(cx+4,240,19,10);
  // coat
  var cg=g.createLinearGradient(cx-34,0,cx+34,0);
  cg.addColorStop(0,rgb(c,0.72));cg.addColorStop(0.45,rgb(c,1.08));cg.addColorStop(1,rgb(c,0.62));
  g.fillStyle=cg;g.beginPath();
  if(g.roundRect)g.roundRect(cx-30,56,60,longc?150:118,[22,22,8,8]);else g.rect(cx-30,56,60,longc?150:118);
  g.fill();
  // scarf
  g.fillStyle=['#c8553a','#e8d8b8','#2e6e8e','#8a3a5a'][k%4];g.fillRect(cx-18,56,36,12);
  // head, hair / knit hat
  g.fillStyle='#d8b89a';g.beginPath();g.arc(cx,36,16,0,7);g.fill();
  g.fillStyle=k%3===0?['#c8553a','#e8e2d6','#2e3a4e'][k%3]:'#2a2018';
  g.beginPath();g.arc(cx,31,17,Math.PI,0);g.fill();g.fillRect(cx-17,28,34,6);
  if(pack){g.fillStyle='#2a2e34';g.fillRect(cx+22,64,14,62);}
  if(suit){g.fillStyle='#8a929c';g.fillRect(cx+30,176,26,64);g.fillStyle='#5a626c';g.fillRect(cx+30,176,26,4);
   g.fillRect(cx+40,150,4,26);g.fillStyle='#222';g.fillRect(cx+32,240,5,6);g.fillRect(cx+49,240,5,6);}
  else{g.fillStyle='#3a2e24';g.fillRect(cx+26,120,10,40);}
 }));
 return list;}
function lineSignTex(canvasTex,stName,lines){
 return canvasTex(1024,224,function(g){
  g.fillStyle='#12161d';g.fillRect(0,0,1024,224);
  g.fillStyle='#2c323c';g.fillRect(0,0,1024,8);g.fillRect(0,216,1024,8);
  var x=52;
  lines.forEach(function(c){var li=LINE_INFO[c]||{l:'',ja:'',zh:'',en:''};
   g.fillStyle=c;g.beginPath();g.arc(x+46,112,46,0,7);g.fill();
   g.fillStyle='#fff';g.beginPath();g.arc(x+46,112,32,0,7);g.fill();
   g.fillStyle=c;g.font='900 46px sans-serif';g.textAlign='center';g.fillText(li.l,x+46,128);
   x+=110;});
  g.textAlign='left';g.fillStyle='#ffffff';g.font='800 64px sans-serif';
  g.fillText(T3('地下鉄 ','地鐵 ','Subway ')+stName,x+18,100);
  g.font='600 34px sans-serif';g.fillStyle='#c9d2dc';
  g.fillText(lines.map(function(c){var li=LINE_INFO[c]||{};return T3(li.ja,li.zh,li.en);}).join(' · '),x+20,160);
 });}
function glowTex(canvasTex,kind){
 // kind 'sheen': across-the-floor reflections; 'ao': dark edges;
 // 'cove': light washing down the top of a wall
 return canvasTex(kind==='sheen'?128:16,256,function(g,w,h){
  g.clearRect(0,0,w,h);
  if(kind==='ao'){
   var a=g.createLinearGradient(0,0,0,h);
   a.addColorStop(0,'rgba(18,14,10,0.55)');a.addColorStop(0.07,'rgba(18,14,10,0.16)');
   a.addColorStop(0.16,'rgba(18,14,10,0)');a.addColorStop(0.84,'rgba(18,14,10,0)');
   a.addColorStop(0.93,'rgba(18,14,10,0.16)');a.addColorStop(1,'rgba(18,14,10,0.55)');
   g.fillStyle=a;g.fillRect(0,0,w,h);return;}
  if(kind==='cove'){
   var c=g.createLinearGradient(0,0,0,h);
   c.addColorStop(0,'rgba(255,236,200,0.95)');c.addColorStop(0.06,'rgba(255,236,200,0.55)');
   c.addColorStop(0.35,'rgba(255,236,200,0)');c.addColorStop(1,'rgba(255,236,200,0)');
   g.fillStyle=c;g.fillRect(0,0,w,h);return;}
  // sheen: warm glow mirrored from the lit walls at both edges, and
  // soft lanes of reflected ceiling light, broken into pools along the walk
  [[0,0.22],[1,0.22]].forEach(function(e){var y=e[0]*h;
   var s=g.createLinearGradient(0,y,0,e[0]?h-h*e[1]:h*e[1]);
   s.addColorStop(0,'rgba(255,226,180,0.55)');s.addColorStop(1,'rgba(255,226,180,0)');
   g.fillStyle=s;g.fillRect(0,e[0]?h-h*e[1]:0,w,h*e[1]);});
  [0.32,0.5,0.68].forEach(function(f){
   for(var u=0;u<2;u++){var cx=w*(0.25+u*0.5),cy=h*f;
    var rg=g.createRadialGradient(cx,cy,0,cx,cy,w*0.45);
    rg.addColorStop(0,'rgba(255,246,226,0.55)');rg.addColorStop(1,'rgba(255,246,226,0)');
    g.save();g.translate(cx,cy);g.scale(1.6,0.35);g.translate(-cx,-cy);
    g.fillStyle=rg;g.beginPath();g.arc(cx,cy,w*0.45,0,7);g.fill();g.restore();}});
 });}
// many small boxes/planes -> one mesh per material (keeps draw calls low on phones)
function Bucket(){this.m=[];}
Bucket.prototype.add=function(mat,geo,x,y,z,rx,ry,rz){var o=new THREE.Object3D();o.position.set(x,y,z);
 o.rotation.set(rx||0,ry||0,rz||0);o.updateMatrix();var g=geo.index?geo.toNonIndexed():geo;g.applyMatrix4(o.matrix);
 var e=null;for(var i=0;i<this.m.length;i++)if(this.m[i].mat===mat)e=this.m[i];
 if(!e){e={mat:mat,p:[],u:[],c:[]};this.m.push(e);}
 var pa=g.attributes.position.array,ua=g.attributes.uv?g.attributes.uv.array:null;
 g.computeVertexNormals();var na=g.attributes.normal.array;
 for(var k=0;k<pa.length;k++)e.p.push(pa[k]);
 for(var k3=0;k3<na.length;k3+=3){var sh=0.74+0.26*Math.abs(na[k3]*0.42+na[k3+1]*0.55+na[k3+2]*0.72);e.c.push(sh,sh,sh);}
 for(var k2=0;k2<pa.length/3*2;k2++)e.u.push(ua?ua[k2]:0);};
Bucket.prototype.meshes=function(order){return this.m.map(function(e){var g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(e.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(e.u,2));
 if(e.mat.vertexColors)g.setAttribute('color',new THREE.Float32BufferAttribute(e.c,3));
 var m=new THREE.Mesh(g,e.mat);m.renderOrder=order;return m;});};
function mkMat(c,opts,base){var m=new THREE.MeshBasicMaterial(Object.assign({depthWrite:false,side:THREE.DoubleSide},opts));
 return c.cMat(m,base);}

// ---------------------------------------------------------------- floor reflection
// Polished floors mirror the ceiling: for each floor point the shader
// follows the reflected view ray up to the ceiling and reads the real
// ceiling texture there (blurred by the floor's roughness, stronger at a
// glancing angle). The twin light strips of the passages are added the
// same way. Only drawn at walking height; nothing here is a photo.
var GLOSS={chikaho:1.0,sapporoConc:0.85,pole:0.9,apia:0.8,aurora:0.55,gallery500:0.7,busConc:0.7,tohoConc:0.7,odoriSta:0.5,nishi2:0.75,namboku:0.5};
function reflectFloor(c,rp,rw,tag,st,ceilMesh,D){
 var THREE=window.THREE,cmap=ceilMesh.material.map;if(!cmap||!THREE.ShaderChunk)return null;
 var n=rp.length,pos=[],uv=[],fr=[],ex=[],idx=[];
 for(var i=0;i<n;i++){
  var p=rp[i],q=rp[Math.min(i+1,n-1)],o=rp[Math.max(i-1,0)];
  var dx=q[0]-o[0],dz=q[1]-o[1],ln=Math.hypot(dx,dz)||1,nx=-dz/ln,nz=dx/ln,tx=dx/ln,tz=dz/ln;
  var seg=ln/Math.max(1,Math.min(i+1,n-1)-Math.max(i-1,0)),w=rw[i],fw=w*2+0.6,cw=w*2+1.6;
  var hcp=ceilMesh.geometry.attributes.position.array,h=(hcp[i*6+1]||D+4)-(D+0.19);
  [1,-1].forEach(function(sd){
   pos.push(p[0]+nx*fw/2*sd,D+0.19,p[1]+nz*fw/2*sd);
   uv.push(i*0.45,0.5+sd*fw/2/cw);
   fr.push(tx,tz,0.45/seg,1/cw);
   ex.push(h,w,sd*fw/2);});
  if(i>0){var v=(i-1)*2;idx.push(v,v+1,v+2,v+1,v+3,v+2);}}
 var g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.setAttribute('rfFr',new THREE.Float32BufferAttribute(fr,4));
 g.setAttribute('rfEx',new THREE.Float32BufferAttribute(ex,3));
 g.setIndex(idx);
 var m=mkMat(c,{map:cmap,transparent:true},0.5);
 var U={rfCam:{value:new THREE.Vector3()},rfRep:{value:new THREE.Vector2(cmap.repeat.x||1,cmap.repeat.y||1)},
  rfGloss:{value:(GLOSS[tag]||0.7)*(+qp.get('rf')||1)},rfStrip:{value:st.chikaho?0:1},rfWall:{value:new THREE.Color(st.wall)}};
 m.onBeforeCompile=function(sh){
  for(var k in U)sh.uniforms[k]=U[k];
  sh.vertexShader='attribute vec4 rfFr;attribute vec3 rfEx;varying vec4 vFr;varying vec3 vEx;varying vec3 vL;varying vec2 vC;\n'+
   sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFr=rfFr;vEx=rfEx;vL=position;vC=uv;');
  sh.fragmentShader='uniform vec3 rfCam;uniform vec2 rfRep;uniform float rfGloss;uniform float rfStrip;uniform vec3 rfWall;varying vec4 vFr;varying vec3 vEx;varying vec3 vL;varying vec2 vC;\n'+
   sh.fragmentShader.replace('#include <map_fragment>',[
   ' float eh=rfCam.y-vL.y;',
   ' vec2 tv=normalize(vFr.xy),nv=vec2(-tv.y,tv.x);',
   ' vec2 fv=vL.xz-rfCam.xz;float dist=length(vec3(fv,eh));',
   ' vec2 d=fv*(vEx.x/max(eh,0.35));',
   ' float da=dot(d,tv),dc=dot(d,nv);',
   ' vec2 ruv=(vC+vec2(da*vFr.z,dc*vFr.w))*rfRep;',
   ' float rough=1.2+2.2*(1.0-rfGloss)+min(2.5,dist*0.06);',
   ' vec3 cc=texture2D(map,ruv,rough).rgb;',
   ' float lat=vEx.z+dc;',
   ' float sp=rfStrip*smoothstep(0.75,0.2,abs(abs(lat)-0.42*vEx.y));',
   ' vec3 hi=max(cc-0.6,0.0)*1.8+vec3(1.0,0.95,0.84)*sp;',
   ' float wl=smoothstep(vEx.y+0.1,vEx.y+0.6,abs(lat));',
   ' vec3 refl=mix(cc+hi,rfWall,wl);',
   ' float cs=clamp(eh/max(dist,0.01),0.0,1.0);float fres=0.05+0.95*pow(1.0-cs,5.0);',
   ' float k=rfGloss*mix(0.07,0.5,fres)*(1.0-smoothstep(3.0,9.0,eh))*(1.0-smoothstep(45.0,90.0,dist));',
   ' float edge=smoothstep(0.0,0.6,vEx.y+0.3-abs(vEx.z));',
   ' diffuseColor=vec4(min(refl,vec3(1.0)),diffuseColor.a*2.0*clamp(k*edge,0.0,0.85));'+(qp.get('rf')==='99'?' diffuseColor=vec4(1.0,0.0,1.0,1.0);':'')].join('\n'));};
 m.customProgramCacheKey=function(){return 'ugrReflect';};
 var mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;
 var tmp=new THREE.Vector3();
 mesh.onBeforeRender=function(r,sc,cam){tmp.copy(cam.position);mesh.worldToLocal(tmp);U.rfCam.value.copy(tmp);};
 return mesh;}
// ---------------------------------------------------------------- gate rooms
// The ticket-gate halls were flat colours. Their colours stay exactly as
// they are (they come from the station data); a near-white detail map is
// laid over them: floor tiles with grout, ceiling panels, wall panels with
// a skirting, brushed steel on the gate bodies and rails. UVs are laid in
// metres so a tile is the same size everywhere.
function detailTex(canvasTex,kind){
 var r=rng(kind.length*7919+kind.charCodeAt(0));
 return canvasTex(512,512,function(g,W,H){
  function px(v){v=Math.max(0,Math.min(255,Math.round(v*255)));return 'rgb('+v+','+v+','+v+')';}
  if(kind==='floor'){var n=4,sz=W/n; // 4x4 tiles of 0.6 m
   for(var i=0;i<n;i++)for(var j=0;j<n;j++){g.fillStyle=px(0.9+r()*0.1);g.fillRect(i*sz,j*sz,sz,sz);
    g.fillStyle='rgba(255,255,255,0.10)';g.fillRect(i*sz,j*sz,sz,3);g.fillStyle='rgba(0,0,0,0.10)';g.fillRect(i*sz,j*sz+sz-3,sz,3);}
   for(var q=0;q<7000;q++){g.fillStyle=r()<0.5?'rgba(0,0,0,0.10)':'rgba(255,255,255,0.10)';g.fillRect(r()*W,r()*H,1.5,1.5);}
   g.fillStyle=px(0.55);for(var m=0;m<=n;m++){g.fillRect(m*sz-1.5,0,3,H);g.fillRect(0,m*sz-1.5,W,3);}}
  else if(kind==='ceil'){var n2=4,s2=W/n2;g.fillStyle=px(0.95);g.fillRect(0,0,W,H);
   for(var i2=0;i2<n2;i2++)for(var j2=0;j2<n2;j2++){g.fillStyle=px(0.9+r()*0.08);g.fillRect(i2*s2+3,j2*s2+3,s2-6,s2-6);
    for(var h=0;h<40;h++){g.fillStyle='rgba(0,0,0,0.06)';g.beginPath();g.arc(i2*s2+8+r()*(s2-16),j2*s2+8+r()*(s2-16),1.2,0,6.3);g.fill();}}
   g.fillStyle=px(0.6);for(var m2=0;m2<=n2;m2++){g.fillRect(m2*s2-2,0,4,H);g.fillRect(0,m2*s2-2,W,4);}}
  else if(kind==='wall'){ // 4 panels of 1.2 m across, 4.8 m tall; skirting at the floor
   var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,px(0.86));gr.addColorStop(0.5,px(0.97));gr.addColorStop(1,px(0.9));
   g.fillStyle=gr;g.fillRect(0,0,W,H);
   for(var k=0;k<4;k++){g.fillStyle='rgba(0,0,0,0.35)';g.fillRect(k*W/4,0,3,H);g.fillStyle='rgba(255,255,255,0.18)';g.fillRect(k*W/4+3,0,2,H);}
   g.fillStyle=px(0.45);g.fillRect(0,H-H*0.03,W,H*0.03); // 0.15 m skirting (v=0 is the floor: bottom of the canvas)
   g.fillStyle='rgba(0,0,0,0.25)';g.fillRect(0,H*0.5,W,2);}
  else{ // brushed steel: fine streaks along u, light from above, a soft highlight band
   var base=kind==='top'?0.85:0.9;g.fillStyle=px(base);g.fillRect(0,0,W,H);
   for(var l=0;l<900;l++){var y=r()*H,b=r();g.fillStyle=b<0.5?'rgba(0,0,0,'+(0.04+r()*0.06)+')':'rgba(255,255,255,'+(0.05+r()*0.08)+')';
    g.fillRect(r()*W*0.5-W*0.2,y,W*(0.4+r()*0.8),1);}
   var gl=g.createLinearGradient(0,0,0,H);gl.addColorStop(0,'rgba(255,255,255,0.22)');gl.addColorStop(0.3,'rgba(255,255,255,0.05)');
   gl.addColorStop(0.36,'rgba(255,255,255,0.16)');gl.addColorStop(0.45,'rgba(255,255,255,0)');gl.addColorStop(1,'rgba(0,0,0,0.22)');
   g.fillStyle=gl;g.fillRect(0,0,W,H);}
 });}
R.gateMats=function(M,canvasTex,DEPTH){
 R._gm={M:M,D:DEPTH,unit:{floor:2.4,ceil:2.4,wall:4.8}};
 ['floor','ceil','wall','body','top','rail'].forEach(function(k){var m=M[k];if(!m)return;
  var t=detailTex(canvasTex,k==='rail'?'body':k);m.map=t;
  // the detail map darkens a little: lift the colour so the average stays put
  if(m.color)m.color.multiplyScalar(k==='floor'?1.06:(k==='ceil'?1.05:1.08));
  m.needsUpdate=true;});};
// lay the UVs of the gate-hall floor, ceiling and walls in metres
function gateUV(grp){var G=R._gm;if(!G)return;var THREE=window.THREE;
 var mats={},v=new THREE.Vector3(),nrm=new THREE.Vector3(),nm=new THREE.Matrix3();
 ['floor','ceil','wall'].forEach(function(k){if(G.M[k])mats[G.M[k].uuid]=k;});
 grp.updateMatrixWorld(true);
 grp.traverse(function(o){if(!o.isMesh||!o.material||!mats[o.material.uuid])return;
  var k=mats[o.material.uuid],u=G.unit[k],g=o.geometry,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;
  if(!P||!N||!U||g.userData.ugrUV)return;
  g.userData.ugrUV=1;nm.getNormalMatrix(o.matrixWorld);
  for(var i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);nrm.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();
   var ax=Math.abs(nrm.x),ay=Math.abs(nrm.y),az=Math.abs(nrm.z),a,b;
   if(ay>=ax&&ay>=az){a=v.x;b=v.z;}else if(ax>=az){a=v.z;b=v.y-G.D;}else{a=v.x;b=v.y-G.D;}
   U.setXY(i,a/u,b/u);}
  U.needsUpdate=true;});}
// The Susukino concourse hall (buildGates) has full-length side walls:
// a walk to an exit on its west or east side (exits 2, 4, 5) went
// through them. Open the wall where the walk crosses it or runs along it.
function hallDoor(grp,pts){
 var body=R._gm&&R._gm.M&&R._gm.M.body,THREE=window.THREE;if(!body||!pts)return;
 var tr=[pts];if(R.exitPlan&&R.exitPlan.legs)tr.push(R.exitPlan.legs);
 grp.children.forEach(function(G){
  if(!G.isGroup||!G.children.some(function(m){return m.material===body;}))return;
  var ox=G.position.x,oz=G.position.z;
  G.children.slice().forEach(function(m){
   if(!m.isMesh||!m.geometry||m.geometry.type!=='PlaneGeometry')return;
   if(Math.abs(Math.abs(m.rotation.y)-Math.PI/2)>0.01||Math.abs(Math.abs(m.position.x)-17)>0.3)return;
   var P=m.geometry.parameters,z0=m.position.z-P.width/2,z1=m.position.z+P.width/2,wx=m.position.x,gaps=[];
   tr.forEach(function(t){for(var i=1;i<t.length;i++){
    var A=[t[i-1][0]-ox,t[i-1][1]-oz],B=[t[i][0]-ox,t[i][1]-oz];
    var L=Math.hypot(B[0]-A[0],B[1]-A[1]),ns=Math.max(1,Math.ceil(L/0.5));
    for(var k=0;k<=ns;k++){var x=A[0]+(B[0]-A[0])*k/ns,z=A[1]+(B[1]-A[1])*k/ns;
     if(Math.abs(x-wx)<3.0&&z>z0-2&&z<z1+2)gaps.push(z);}}});
   if(!gaps.length)return;
   var g0=Math.min.apply(0,gaps)-2.6,g1=Math.max.apply(0,gaps)+2.6;
   G.remove(m);
   [[z0,Math.min(g0,z1)],[Math.max(g1,z0),z1]].forEach(function(r){if(r[1]-r[0]<0.4)return;
    var q=new THREE.Mesh(new THREE.PlaneGeometry(r[1]-r[0],P.height),m.material);
    q.position.set(wx,m.position.y,(r[0]+r[1])/2);q.rotation.copy(m.rotation);q.scale.copy(m.scale);q.renderOrder=m.renderOrder;G.add(q);});});});}
// ---------------------------------------------------------------- parts
// Add-on parts (plazas, shopfronts, station halls...) live one per file in
// dist/underground/parts/*.js and register themselves before this runs:
//   (window.UG_PARTS=window.UG_PARTS||[]).push({id,near:[x,z],r,src,build(g,c,k)})
// A part is built into the route's group only when the route passes within
// r m of near, so it is thrown away with the route. ?parts=0 turns them all
// off, ?part=<id> keeps only one (for checking). How-to: NOTES.md.
function buildParts(grp,c){
 var L=window.UG_PARTS||[],THREE=window.THREE;if(!L.length||qp.get('parts')==='0')return;
 var only=qp.get('part');
 var k={T3:T3,rng:rng,hexRgb:hexRgb,rgb:rgb,mix:mix,LANG:LANG,canvasTex:c.canvasTex,
  mat:function(o,op){if(typeof o==='number'||typeof o==='string')o={color:o};return mkMat(c,o,op===undefined?0.95:op);}};
 L.forEach(function(p){
  if(!p||!p.id||typeof p.build!=='function'||(only&&p.id!==only))return;
  var r=p.r||60;
  var at=typeof p.near==='string'?(c.N||{})[p.near]:p.near;if(typeof p.near==='string'&&!at)return;
  if(at&&!c.pts.some(function(q){return Math.hypot(q[0]-at[0],q[1]-at[1])<r;}))return;
  var g=new THREE.Group();g.name='part:'+p.id;g.userData.part=p.id;grp.add(g);
  try{p.build(g,c,k);}catch(e){grp.remove(g);if(window.console)console.warn('part '+p.id,e);}});}
R.corridor=function(grp,c){
 var THREE=window.THREE,pts=c.pts,tags=c.tags,halfW=c.halfW,ceilYs=c.ceilYs,D=c.DEPTH;
 R._corr={pts:pts,halfW:halfW,ugW:c.ugW};R._net={N:c.N,E:c.EDGES||[],X:c.EXITS||[],ugW:c.ugW};
 try{gateUV(grp);}catch(e){if(window.console)console.warn('gateUV',e);}
 try{hallDoor(grp,pts);}catch(e){if(window.console)console.warn('hallDoor',e);}
 try{R.drawExit(grp,c);}catch(e){if(window.console)console.warn('drawExit',e);}
 try{buildParts(grp,c);}catch(e){if(window.console)console.warn('parts',e);}
 if(!PEOPLE)PEOPLE=peopleTex(c.canvasTex);
 var sheenT=glowTex(c.canvasTex,'sheen'),aoT=glowTex(c.canvasTex,'ao'),coveT=glowTex(c.canvasTex,'cove');
 var sheenM=mkMat(c,{map:sheenT,transparent:true,blending:THREE.AdditiveBlending},0.42);
 var aoM=mkMat(c,{map:aoT,transparent:true},0.9);
 var coveM=mkMat(c,{map:coveT,transparent:true,blending:THREE.AdditiveBlending},0.5);
 var poleEdgeM=mkMat(c,{map:c.canvasTex(16,256,function(g,w,h){g.clearRect(0,0,w,h);
  g.fillStyle='#5a4a38';g.fillRect(0,0,w,h*0.05);g.fillRect(0,h*0.95,w,h*0.05);
  g.fillStyle='#8a7355';g.fillRect(0,h*0.05,w,h*0.012);g.fillRect(0,h*0.938,w,h*0.012);}),transparent:true},0.97);
 var finMats={},shadowM=mkMat(c,{map:c.canvasTex(64,64,function(g){
  var rg=g.createRadialGradient(32,32,0,32,32,32);rg.addColorStop(0,'rgba(10,8,6,0.55)');rg.addColorStop(1,'rgba(10,8,6,0)');
  g.fillStyle=rg;g.fillRect(0,0,64,64);}),transparent:true},0.8);
 var peopleM=PEOPLE.map(function(t){return mkMat(c,{map:t,transparent:true,alphaTest:0.05},0.95);});
 var rodM=mkMat(c,{color:0x6e6a64},0.95);
 // runs of one passage style, as buildCorridor makes them
 var runs=[],cur=null;
 for(var i=0;i<pts.length;i++){if(!cur||cur.tag!==tags[i]){cur={tag:tags[i],idx:[]};runs.push(cur);}cur.idx.push(i);}
 for(var r1=1;r1<runs.length;r1++)runs[r1].idx.unshift(runs[r1-1].idx[runs[r1-1].idx.length-1]);
 // the floor meshes of the runs, in order: overlays go right after them
 var floors=grp.children.filter(function(o){
  if(!o.isMesh||o.renderOrder!==8||!o.geometry||!o.geometry.attributes.position)return false;
  var p=o.geometry.attributes.position.array;return p.length>=6&&Math.abs(p[1]-(D+0.15))<0.01;});
 // the ceiling of each run is added right after its floor (buildCorridor)
 var ceils=floors.map(function(f){var o=grp.children[grp.children.indexOf(f)+1];return o&&o.isMesh&&o.material&&o.material.map?o:null;});
 var fi=0,rnd=rng(pts.length*131+Math.round(pts[0][0]));
 runs.forEach(function(run){
  var idx=run.idx;if(idx.length<2)return;
  var st=c.SEG_STYLE[run.tag]||c.SEG_STYLE.chikaho;
  var rp=idx.map(function(i){return pts[i];}),rw=idx.map(function(i){return halfW[i];});
  var floor=floors[fi++];
  function afterFloor(m){
   if(floor){var k=grp.children.indexOf(floor);m.parent=grp;grp.children.splice(k+1,0,m);}
   else grp.add(m);}
  // floor: contact shadow at the walls, then reflections on top
  var ao=c.offsetRibbon(rp,0,rw.map(function(w){return w*2+0.6;}),D+0.17,aoM,0.5);ao.renderOrder=8;
  var sh=c.offsetRibbon(rp,0,rw.map(function(w){return w*2+0.6;}),D+0.18,sheenM,0.9);sh.renderOrder=8;
  afterFloor(sh);afterFloor(ao);
  // polished floor: the ceiling and its lights mirrored, seen from where you stand
  var cm=ceils[fi-1];if(cm)try{var rf=reflectFloor(c,rp,rw,run.tag,st,cm,D);if(rf){rf.renderOrder=8;afterFloor(rf);}}catch(e){if(window.console)console.warn('reflect',e);}
  if(st.pole){var pe=c.offsetRibbon(rp,0,rw.map(function(w){return w*2+0.6;}),D+0.165,poleEdgeM,0.5);
   pe.renderOrder=8;afterFloor(pe);}
  // cove light washing down the top of both walls (skipping gate openings)
  [-1,1].forEach(function(side){
   var ch=[],off=[],cy=[];
   function flush(){if(ch.length>1){var wv=R.wallMesh(ch,D,coveM);wv.renderOrder=8;grp.add(wv);}ch=[];off=[];cy=[];}
   R.wallSamples(idx,pts,halfW,ceilYs,side,0.18).forEach(function(w){var p=w.p,o=w.off,gate=false;
    if(side>0)c.GATES.forEach(function(gt){var gp=c.N[gt.node];
     if(Math.hypot(p[0]-gp[0],p[1]-gp[1])<30&&p[0]+o>gp[0]+2)gate=true;});
    if(!gate&&(w.gap||R.wallGap(p,side,run.tag,o,w.pa,w.pb)))gate=true;
    if(gate){flush();return;}
    ch.push({p:p,off:o,cy:w.cy-0.02,pa:w.pa,pb:w.pb});});
   flush();});
  // per bay: wall fins (depth), people, subway line signs
  var wallC=hexRgb(st.wall);
  if(!finMats[run.tag])finMats[run.tag]=mkMat(c,{color:new THREE.Color(rgb(wallC,0.95)),vertexColors:true},0.96);
  var finM=finMats[run.tag],solid=new Bucket(),flat=new Bucket();
  for(var j=1;j<idx.length-1;j++){
   var gi=idx[j],a=pts[idx[j-1]],b=pts[idx[j+1]];
   var dx=b[0]-a[0],dz=b[1]-a[1],ln=Math.hypot(dx,dz)||1,nx=-dz/ln,nz=dx/ln,tx=dx/ln,tz=dz/ln;
   var px=pts[gi][0],pz=pts[gi][1],ang=Math.atan2(dx,dz),hw=halfW[gi],ch2=ceilYs[gi]-D;
   var chk=!!st.chikaho;
   // shallow fins between shop/panel bays: the wall gets real depth
   [-1,1].forEach(function(side){
    var nearGate=false;c.GATES.forEach(function(gt){var gp=c.N[gt.node];if(Math.hypot(px-gp[0],pz-gp[1])<34)nearGate=true;});
    if(nearGate&&side>0)return;
    [-2.75,2.75].forEach(function(al){
     var o=side*(hw+0.3-0.21);
     if(R.wallGap([px+tx*al,pz+tz*al],side,run.tag,o,a,b))return; // exit opening
     solid.add(finM,new THREE.BoxGeometry(0.55,ch2,0.42),px+nx*o+tx*al,D+ch2/2,pz+nz*o+tz*al,0,ang,0);});});
   // people: one or two per bay, at the sides, never on the walking line
   var np=rnd()<0.55?2:1;
   for(var q=0;q<np;q++){
    var sd=rnd()<0.5?-1:1,lo=chk?2.6:1.9,hi=chk?Math.min(8.2,hw-1.4):Math.max(lo+0.2,hw-1.5);
    var o2=sd*(lo+rnd()*(hi-lo)),al2=(rnd()-0.5)*9,hgt=1.55+rnd()*0.3;
    var pm=peopleM[Math.floor(rnd()*peopleM.length)];
    var x=px+nx*o2+tx*al2,z=pz+nz*o2+tz*al2;
    if(R.inExit&&R.inExit([x,z]))continue; // not on the way to the stairs
    solid.add(pm,new THREE.PlaneGeometry(hgt*0.5,hgt),x,D+0.15+hgt/2,z,0,ang+(rnd()<0.5?Math.PI:0),0);
    flat.add(shadowM,new THREE.PlaneGeometry(0.9,0.9),x,D+0.19,z,-Math.PI/2,0,0);}
   // hanging sign with the subway lines of the nearest station
   if(j%4===3){
    var best=null,bd=1e9;c.GATES.forEach(function(gt){var gp=c.N[gt.node],d=Math.hypot(px-gp[0],pz-gp[1]);if(d<bd){bd=d;best=gt;}});
    if(best&&bd<320){
     var nm=(c.CFG.strings&&c.CFG.strings[best.key])||c.CFG[best.key]||best.key;
     nm=String(nm).replace(/^地下鉄/,'');
     var sw=chk?6.4:Math.min(5.2,hw*1.5),shh=sw*224/1024,sy=D+(chk?3.7:3.35);
     var tex=lineSignTex(c.canvasTex,nm,best.lines);
     [0,Math.PI].forEach(function(rr){
      var sg=new THREE.Mesh(new THREE.PlaneGeometry(sw,shh),mkMat(c,{map:tex,side:THREE.FrontSide},0.97));
      sg.material.depthTest=true;sg.position.set(px+tx*0.03*(rr?1:-1),sy,pz+tz*0.03*(rr?1:-1));sg.rotation.y=ang+rr;sg.renderOrder=10;grp.add(sg);});
     [-sw*0.38,sw*0.38].forEach(function(o3){var rh=Math.max(0.3,ceilYs[gi]-(sy+shh/2));
      var rod=new THREE.Mesh(new THREE.BoxGeometry(0.06,rh,0.06),rodM);
      rod.position.set(px+nx*o3,sy+shh/2+rh/2,pz+nz*o3);rod.renderOrder=9;grp.add(rod);});}}
  }
  solid.meshes(9).forEach(function(m){grp.add(m);});
  flat.meshes(8).forEach(function(m){afterFloor(m);});
 });
};

// ---------------------------------------------------------------- exits
// Which way the exit stairs run (the way you face at the top), in the
// street grid: N = towards Sapporo Station along Ekimae-dori, E = towards
// the Sosei River. Only exits checked against real data go here: an exit
// that is not listed keeps today's behaviour (no turn shown), never a guess.
// Filled from OpenStreetMap steps / the city's station maps (see NOTES).
// stair facing per exit from areas/exits.json (read from official station
// maps). No entry = no data = the live behaviour (no left/right hint).
R.EXIT_FACE={};
try{var xh=new XMLHttpRequest();xh.open('GET','/underground/areas/exits.json?v=2',false);xh.send();
 if(xh.status===200)JSON.parse(xh.responseText).exits.forEach(function(e){R.EXIT_FACE[e.code]=e.climb;});}catch(e){}
var D=Math.SQRT1_2;
var GRID={N:[0,-1],S:[0,1],E:[1,0],W:[-1,0],NE:[D,-D],NW:[-D,-D],SE:[D,D],SW:[-D,D]};
R.stairDir=function(dest,np,EXITS){
 var best=null,bd=1e9;
 (EXITS||[]).forEach(function(ex){var d=Math.hypot(ex[0]-np[0],ex[1]-np[1]);if(d<bd){bd=d;best=ex;}});
 if(!best||bd>6)return null;
 var f=R.EXIT_FACE[best[2]]||(qp.get('stairTest')&&GRID[qp.get('stairTest')]?qp.get('stairTest'):null);
 if(!f||!GRID[f])return null;
 return{code:best[2],d:GRID[f]};};
var TURN_TXT={left:T3('上がったら左へ','上地面後往左','At the top, turn left'),
 right:T3('上がったら右へ','上地面後往右','At the top, turn right'),
 up:T3('上がったらまっすぐ','上地面後直走','At the top, go straight on'),
 back:T3('上がったら振り返って進む','上地面後回頭走','At the top, turn around')};
R.onTurn=function(dest,dir,s){
 window.__UGR_TURN={dest:dest.id,code:s&&s.code,dir:dir,dbg:s&&s.dbg&&s.dbg.map(function(v){return Math.round(v*100)/100;}),path:s&&s.dbgPath,frac:s&&s.frac,dpos:dest.pos};
 R._turnDir=dir;
 var tx=TURN_TXT[dir];if(!tx)return;
 var big=document.querySelector('.lab.bigexit');
 if(big&&big.textContent.indexOf(tx)<0)big.textContent=big.textContent+' → '+tx;
 var sp=document.querySelector('#routeInfo .ri-head span');
 if(sp&&sp.textContent.indexOf(tx)<0){var add=document.createElement('span');
  add.textContent='（'+tx+'）';add.style.cssText='color:#ffd76a';sp.appendChild(add);}};

// ---------------------------------------------------------------- hotel entrance (Muse, Claude指示 14:08)
// Realistic entrance on the building front (+z face, z=D/2) for ordinary
// street hotels on the trial page. Everything drawn, no photos.
// c: {W,D,H,look,name,mat,solid,parts}. Parts go to grp and c.parts.
function basicMat(opts,base){var m=new THREE.MeshBasicMaterial(Object.assign({transparent:true,opacity:0},opts));
 m.userData.baseOpacity=base===undefined?1:base;return m;}
function lobbyTex(name){
 var cv=document.createElement('canvas');cv.width=1024;cv.height=384;
 var g=cv.getContext('2d');
 var gr=g.createLinearGradient(0,0,0,384);
 gr.addColorStop(0,'#f7e3bd');gr.addColorStop(0.55,'#eec27f');gr.addColorStop(1,'#c99a5e');
 g.fillStyle=gr;g.fillRect(0,0,1024,384);
 // ceiling light row
 for(var i=0;i<7;i++){var x=90+i*140;
  var rg=g.createRadialGradient(x,52,2,x,52,70);
  rg.addColorStop(0,'rgba(255,246,220,0.95)');rg.addColorStop(1,'rgba(255,246,220,0)');
  g.fillStyle=rg;g.fillRect(x-70,0,140,140);
  g.fillStyle='#fff6dc';g.beginPath();g.arc(x,52,7,0,7);g.fill();}
 // back wall panels + warm wood band
 g.fillStyle='rgba(146,102,58,0.55)';g.fillRect(0,120,1024,10);
 for(var p=0;p<8;p++){g.fillStyle='rgba(120,82,44,0.28)';g.fillRect(p*128+62,120,4,180);}
 // front desk silhouette + counter light
 g.fillStyle='#5d4126';g.fillRect(300,268,424,86);
 g.fillStyle='#8a6238';g.fillRect(288,256,448,16);
 g.fillStyle='rgba(255,230,180,0.85)';g.fillRect(300,272,424,5);
 // side sofas / plant silhouettes
 g.fillStyle='rgba(70,48,28,0.8)';
 g.fillRect(60,292,150,62);g.fillRect(814,292,150,62);
 g.fillStyle='rgba(52,84,52,0.85)';
 [120,904].forEach(function(x){for(var l=0;l<9;l++){g.save();g.translate(x,300);
  g.rotate(-0.9+l*0.22);g.fillRect(-4,-86,8,86);g.restore();}});
 // floor sheen
 var fg=g.createLinearGradient(0,330,0,384);
 fg.addColorStop(0,'rgba(255,240,210,0)');fg.addColorStop(1,'rgba(255,240,210,0.5)');
 g.fillStyle=fg;g.fillRect(0,330,1024,54);
 var t=new THREE.CanvasTexture(cv);return t;}
function nameBandTex(name,bg,w,h){
 // canvas aspect matches the fascia (w x h metres) so glyphs never stretch
 var cv=document.createElement('canvas');
 cv.height=160;cv.width=Math.max(96,Math.min(2048,Math.round(160*(w||10)/(h||0.9))));
 var g=cv.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,cv.width,160);
 g.fillStyle='rgba(255,255,255,0.16)';g.fillRect(0,0,cv.width,4);
 g.fillStyle='#f5eedd';g.textAlign='center';g.textBaseline='middle';
 if(cv.width<cv.height){ // tall plaque: stack letters, keep ratio
  var fs2=Math.min(cv.width*0.62,140/Math.max(1,name.length));
  g.font='600 '+fs2+'px sans-serif';
  for(var i=0;i<name.length;i++)
   g.fillText(name[i],cv.width/2,160*(i+0.5)/name.length);
 }else{
  var fs=92;g.font='600 '+fs+'px sans-serif';
  while(g.measureText(name).width>cv.width*0.94&&fs>18){fs-=3;g.font='600 '+fs+'px sans-serif';}
  g.fillText(name,cv.width/2,84);
 }
 var t=new THREE.CanvasTexture(cv);t.anisotropy=4;return t;}
function poolTex(){
 var cv=document.createElement('canvas');cv.width=256;cv.height=256;
 var g=cv.getContext('2d');
 var rg=g.createRadialGradient(128,128,8,128,128,128);
 rg.addColorStop(0,'rgba(255,220,165,1)');rg.addColorStop(0.55,'rgba(255,200,125,0.55)');
 rg.addColorStop(1,'rgba(255,196,120,0)');
 g.fillStyle=rg;g.fillRect(0,0,256,256);
 return new THREE.CanvasTexture(cv);}
R.hotelEntrance=function(grp,c){
 var W=c.W,D=c.D,look=c.look||{},face=D/2;
 var ew=Math.max(8,Math.min(W*0.62,18));       // entrance width
 var eh=4.6;                                   // glass height
 var accent=look.accent||'#2c3440';
 function add(mesh,order){mesh.renderOrder=order||9;grp.add(mesh);c.parts.push(mesh);return mesh;}
 function box(w,h,d,mat,x,y,z,order){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);return add(m,order);}
 // warm lobby behind the glass
 var lobby=new THREE.Mesh(new THREE.PlaneGeometry(ew,eh),
  basicMat({map:lobbyTex(c.name)},0.98));
 lobby.position.set(0,eh/2+0.35,face+0.07);add(lobby,9);
 // stone surround: side pillars + header
 var stone=c.solid(0xb9ac97);
 box(0.9,eh+0.9,0.55,stone,-ew/2-0.45,(eh+0.9)/2,face+0.18);
 box(0.9,eh+0.9,0.55,stone, ew/2+0.45,(eh+0.9)/2,face+0.18);
 box(ew+1.8,0.75,0.55,stone,0,eh+0.72,face+0.18);
 // glass doors: pale glass, mullions, rails, centre handles
 var glass=new THREE.Mesh(new THREE.PlaneGeometry(ew,eh),
  basicMat({color:0xcfe4ee,depthWrite:false},0.26));
 glass.position.set(0,eh/2+0.35,face+0.3);add(glass,11);
 var metal=c.solid(0x3a4149);
 var n=Math.max(4,Math.round(ew/1.9));
 for(var i=0;i<=n;i++)box(0.09,eh,0.09,metal,-ew/2+ew*i/n,eh/2+0.35,face+0.32,10);
 box(ew,0.1,0.09,metal,0,eh+0.32,face+0.32,10);          // head rail
 box(ew,0.14,0.09,metal,0,0.42,face+0.32,10);            // sill rail
 box(ew,0.07,0.07,metal,0,1.55,face+0.32,10);            // waist rail
 [-0.32,0.32].forEach(function(x){                        // door handles
  box(0.07,1.15,0.07,c.solid(0xc8ccd2),x,1.75,face+0.45,10);});
 // canopy: thin slab, name band on the fascia, downlights underneath
 var cw=ew+2.6,cd=3.8,cy=5.7;
 var band=c.mat(nameBandTex(c.name||'',accent,cw,0.9));
 var edge=c.solid(accent);
 var canopy=new THREE.Mesh(new THREE.BoxGeometry(cw,0.9,cd),
  [edge,edge,c.solid(0x4a5058),c.solid(0x8f8a80),band,edge]);
 canopy.position.set(0,cy,face+cd/2-0.15);add(canopy,10);
 var lampM=basicMat({color:0xffe9bd},1);
 var nl=Math.max(3,Math.round(cw/2.4));
 for(var j=0;j<nl;j++){
  var lamp=new THREE.Mesh(new THREE.CircleGeometry(0.17,16),lampM);
  lamp.rotation.x=Math.PI/2;
  lamp.position.set(-cw/2+cw*(j+0.5)/nl,cy-0.46,face+cd-0.85);add(lamp,11);}
 // entrance sign: small lit plaque on the right pillar
 var plaque=new THREE.Mesh(new THREE.BoxGeometry(0.62,2.3,0.14),
  [edge,edge,edge,edge,c.mat(nameBandTex('HOTEL',accent,0.62,2.3)),edge]);
 plaque.position.set(ew/2+0.45,2.7,face+0.52);add(plaque,10);
 // steps (two) + threshold
 box(ew+2.2,0.18,1.0,c.solid(0x9aa0a6),0,0.09,face+1.55,8);
 box(ew+1.6,0.36,0.85,c.solid(0xa8adb2),0,0.18,face+0.95,8);
 // warm light pool on the ground in front of the doors
 var pool=new THREE.Mesh(new THREE.PlaneGeometry(cw+3.5,6.8),
  basicMat({map:poolTex(),depthWrite:false,blending:THREE.AdditiveBlending},0.95));
 pool.rotation.x=-Math.PI/2;pool.position.set(0,0.56,face+2.3);add(pool,8);
 // planters flanking the doors
 [-1,1].forEach(function(s){
  box(1.7,0.62,0.7,c.solid(0x555b61),s*(ew/2+1.55),0.31,face+1.15,9);
  box(1.55,0.5,0.58,c.solid(0x3f5a3c),s*(ew/2+1.55),0.82,face+1.15,9);});
};
// ---------------------------------------------------------------- exit stairs
// Owner 2026-12-14: the walk must leave the passage through the exit,
// under its number sign, and climb real stairs to the street, then turn
// left or right under the exit roof; no lift straight up, nothing
// through walls. One shared part for every exit: the stair direction
// comes from areas/exits.json where it was checked against the official
// maps; where it was not, the stairs follow the passage and no turn is
// shown. The street exit point itself is never moved by more than a
// few metres (only when the stairs would stand on the walk).
var STEP_R=0.17,STEP_T=0.27,LAND=1.8;
function v2(a,b,k){return [a[0]+b[0]*k,a[1]+b[1]*k];}
function dot2(a,b){return a[0]*b[0]+a[1]*b[1];}
function sub2(a,b){return [a[0]-b[0],a[1]-b[1]];}
R.exitPlan=null;
// A spur that turns back to an exit behind the walker (the route goes
// to a node and returns): the passage walls would fold over the walk.
// The walk stops at the turn instead and the exit is reached by its own
// side passage from there.
R.trimSpur=function(dense,tags,E){
 R._trimmed=false;
 if(!E||!dense||dense.length<4)return null;
 var last=dense[dense.length-1];if(Math.hypot(last[0]-E[0],last[1]-E[1])>3)return null;
 var acc=0;
 for(var j=dense.length-2;j>=1&&acc<130;j--){
  var a=sub2(dense[j],dense[j-1]),b=sub2(dense[j+1],dense[j]),la=Math.hypot(a[0],a[1]),lb=Math.hypot(b[0],b[1]);
  acc+=lb;
  if(la>0.5&&lb>0.5&&dot2(a,b)/(la*lb)<-0.5){R._trimmed=true;
   return{dense:dense.slice(0,j+1),tags:tags.slice(0,j+1)};}}
 return null;};
// the red route band on the floor follows the walk into the side passage
R.bandWalk=function(walk){
 var P=R.exitPlan;if(!P||!walk||walk.length<2)return walk;
 var bi=-1,bd=1e9,acc=0;
 for(var i=walk.length-1;i>0&&acc<260;i--){var r=segD(P.C,walk[i-1],walk[i]);acc+=Math.hypot(walk[i][0]-walk[i-1][0],walk[i][1]-walk[i-1][1]);
  if(r.d<bd-0.01){bd=r.d;bi=i;}}
 if(bi<0||bd>1.5)return walk;
 var out=walk.slice(0,bi);
 P.legs.forEach(function(q){var l=out[out.length-1];if(!l||Math.hypot(q[0]-l[0],q[1]-l[1])>0.3)out.push(q);});
 return out;};
// Ticket gate lines drawn in the passages (buildGates in underground.js,
// local frame = node + offset): a walk that only goes along the
// underground must not pass through them (2026-12-15: Odori → STREAM
// walked through the Susukino main gate, アニキ 「stream すすきの改札
// 通ってたぞ笑」). Rows as [A,B] with a little margin past the end boxes.
R.gateRows=function(N){
 var out=[];if(!N||!N.susukino)return out;var p=N.susukino;
 [[-6.75,29,6.75,29],[14.6,-2.75,14.6,4.75],[-14.6,-2.75,-14.6,4.75]].forEach(function(r){
  out.push([[p[0]+r[0],p[1]+r[1]],[p[0]+r[2],p[1]+r[3]]]);});
 return out;};
function segX(a,b,c,d){function s(p,q,r){return (q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);}
 return s(a,b,c)*s(a,b,d)<0&&s(c,d,a)*s(c,d,b)<0;}
R.crossesGate=function(pts,rows){
 for(var i=1;i<pts.length;i++)for(var j=0;j<rows.length;j++)if(segX(pts[i-1],pts[i],rows[j][0],rows[j][1]))return true;
 return false;};
// Susukino exit 5 (COCONO SUSUKINO): on the official station map
// (station_susukino.pdf, 札幌市交通局) its passage leaves the concourse on
// the west side before the main gate line and its stairs rise west
// (areas/exits.json), on the 南4条西4丁目 side like exits 2 and 4. The
// model had it on the street centre behind the main gate, so every walk
// to it went through the gate. Put its top on the exit 2/4 line, south
// of the gate line, where it was (36 m south of the station centre).
R.exitsFix=function(EXITS,N){
 if(!N||!N.susukino)return;var p=N.susukino,s4=null,s5=null;
 EXITS.forEach(function(ex){if(ex[2]==='S4')s4=ex;if(ex[2]==='S5')s5=ex;});
 if(!s5)return;var wx=s4?s4[0]:p[0]-38;
 s5[0]=wx;s5[1]=p[1]+36;R._s5={ex:s5,p:p};};
// the walk to exit 5 keeps to the west side of the concourse, clear of
// the column and the end of the main gate line, then heads west along
// the exit 5 passage (the stairs branch off it to the south-west)
R.reroute=function(path,pts,keys,dest){
 var X=R._s5;if(!X||!dest||path[path.length-1]!=='susukino')return null;
 var e=dest._exit?[dest._exit.x,dest._exit.z]:dest._spExit;
 if(!e||Math.hypot(e[0]-X.ex[0],e[1]-X.ex[1])>1)return null;
 var p=X.p,k=keys[keys.length-1]||'chikaho';
 return{pts:pts.concat([[p[0],p[1]+20],[p[0]-8,p[1]+24]]),keys:keys.concat([k,k])};};
R.planExit=function(dest,dense,E,EXITS,DEPTH,S,opt){
 R.exitPlan=null;R._x=null;if(opt&&opt.ugW)R._ugW=opt.ugW;if(opt&&opt.bh)R._bh=opt.bh;
 R._area=null;if(opt&&opt.ugW&&opt.tags&&dense)R._area={p:dense.map(opt.ugW),t:opt.tags.slice()};
 if(!dense||dense.length<2||!E)return;
 var last=dense[dense.length-1];
 if(Math.hypot(last[0]-E[0],last[1]-E[1])>(R._trimmed?130:16))return;
 // last direction of the walk (skip repeated end points, or it is zero
 // and the stairs have no direction: the arrow rose straight up)
 var ai=dense.length-2;while(ai>0&&Math.hypot(last[0]-dense[ai][0],last[1]-dense[ai][1])<0.5)ai--;
 var a=dense[ai],w=sub2(last,a),wl=Math.hypot(w[0],w[1])||1;w=[w[0]/wl,w[1]/wl];
 var sd=R.stairDir(dest,E,EXITS),d=(opt&&opt.dOverride)?opt.dOverride.slice():(sd?sd.d.slice():w.slice()),dl=Math.hypot(d[0],d[1])||1;d=[d[0]/dl,d[1]/dl];
 var n=[-d[1],d[0]];
 // two flights with a landing (8 m is too high for one flight)
 var rise=-DEPTH,nSt=Math.round(rise/STEP_R),n1=Math.floor(nSt/2),n2=nSt-n1,rs=rise/nSt;
 var run=(n1+n2)*STEP_T+LAND;
 // the walk near the end, plus the passage carrying on past the exit
 var tail=[],acc=0;
 for(var i=dense.length-1;i>0&&acc<140;i--){tail.unshift(i);acc+=Math.hypot(dense[i][0]-dense[i-1][0],dense[i][1]-dense[i-1][1]);}
 tail.unshift(Math.max(0,tail[0]-1));
 function project(P){ // nearest point on the walk tail or its 40 m extension
  var best=null;
  for(var j=1;j<tail.length;j++){var A=dense[tail[j-1]],B=dense[tail[j]],ab=sub2(B,A),L2=dot2(ab,ab)||1;
   var t=Math.max(0,Math.min(1,dot2(sub2(P,A),ab)/L2)),q=v2(A,ab,t),dd=Math.hypot(P[0]-q[0],P[1]-q[1]);
   if(!best||dd<best.dd)best={dd:dd,q:q,k:tail[j-1],ext:false};}
  var t2=Math.max(0,Math.min(40,dot2(sub2(P,last),w))),q2=v2(last,w,t2),d2=Math.hypot(P[0]-q2[0],P[1]-q2[1]);
  if(t2>0.5&&d2<best.dd-0.01)best={dd:d2,q:q2,k:dense.length-1,ext:true};
  return best;}
 function blocked(T,F,walkPts){ // does the walk pass under the stairs?
  for(var j=1;j<walkPts.length;j++){var A=walkPts[j-1],B=walkPts[j],L=Math.hypot(B[0]-A[0],B[1]-A[1]),ns=Math.ceil(L/0.5);
   for(var k=0;k<=ns;k++){var q=v2(A,sub2(B,A),k/ns),r=sub2(q,F),u=dot2(r,d),v=dot2(r,n);
    if(u>0.6&&u<run+0.3&&Math.abs(v)<2.0)return true;}}
  return false;}
 // side passage with square corners: across to the stair line, then
 // straight into the foot (walk back first if the way in overshoots it)
 function legsFor(C,P0,F){
  var a=dot2(sub2(C,P0),d),out=[C];
  if(Math.hypot(C[0]-P0[0],C[1]-P0[1])<0.4)return [C,F];
  if(a<=0.3){var K=v2(P0,d,Math.min(0,a));if(Math.hypot(K[0]-C[0],K[1]-C[1])>0.4)out.push(K);}
  else{out.push(v2(C,d,-a-1.5));out.push(v2(P0,d,-1.5));}
  [P0,F].forEach(function(q){var l=out[out.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])>0.3)out.push(q);});
  return out;}
 // the passage as a band (walk tail + the 66 m it carries on past the
 // end), with its rough half width: the stairs must stand outside it,
 // past the first 2 m of the foot, or they would rise through its ceiling
 var band=[];
 if(opt&&opt.hw){
  for(var bj=1;bj<tail.length;bj++){var A0=dense[tail[bj-1]],B0=dense[tail[bj]];
   band.push([A0,B0,opt.hw(A0,opt.tags&&opt.tags[tail[bj-1]]),opt.hw(B0,opt.tags&&opt.tags[tail[bj]])]);}
  var eh=opt.hw(last,opt.tags&&opt.tags[dense.length-1]);band.push([last,v2(last,w,66),eh,eh]);}
 function clear(F){
  for(var u=2;u<=run;u+=0.5)for(var vv=-2.15;vv<=2.16;vv+=1.075){var q=v2(v2(F,d,u),n,vv);
   for(var bi=0;bi<band.length;bi++){var r=segD(q,band[bi][0],band[bi][1]);
    if(r.d<band[bi][2]+(band[bi][3]-band[bi][2])*r.t+0.3)return false;}}
  return true;}
 var pick=null,cands=[],pick0=null,pickIn=null;
 var gRows=R.gateRows(opt&&opt.N);
 // a street exit (its own point is not in a building) must not be moved
 // sideways into one: S4 was shifted 12 m into COCONO and the climb came
 // up through its wall (2026-12-14). Keep that only if nothing else fits.
 var streetE=!!(opt&&opt.bh&&!(opt.bh(E)>0));
 function topFree(T){if(!streetE)return true;
  for(var u=2.6;u>=-6.1;u-=2.15)for(var vv=-1.6;vv<=1.61;vv+=1.6)if(opt.bh(v2(v2(T,d,u),n,vv))>0)return false;
  return true;}
 [0,4,-4,6,-6,8,-8,10,-10,12,-12,14,-14,16,-16,19,-19,22,-22].forEach(function(sh){[0,3,6].forEach(function(tt){cands.push([sh,tt,Math.abs(sh)+tt*3]);});});
 cands.sort(function(x,y){return x[2]-y[2];});
 cands.some(function(cd){var sh=cd[0];
  var T=v2(v2(E,n,sh),d,cd[1]),F=v2(T,d,-run),P0=v2(F,d,-5.2),pr=project(P0);
  if(!clear(F)){if(!pick0)pick0=cd;return false;}
  // the way in already reaches the foot: no little detour behind it
  var fr=project(F);if(fr.dd<1.2){P0=fr.q;pr=fr;}
  // the way in runs on past the stair line: leave it where it crosses
  // that line instead of walking on and then back (2026-12-15, exit 5)
  if(!(fr.dd<1.2)&&dot2(sub2(pr.q,P0),d)>0.3){
   for(var cj=tail.length-1;cj>=1;cj--){var CA=dense[tail[cj-1]],CB=dense[tail[cj]],ua=dot2(sub2(CA,P0),d),ub=dot2(sub2(CB,P0),d);
    if(ua<=0&&ub>0){var cf=-ua/(ub-ua||1);pr={q:v2(CA,sub2(CB,CA),cf),k:tail[cj-1],ext:false,dd:0};break;}}}
  var walk=tail.slice(0,tail.indexOf(pr.k)+1).map(function(ix){return dense[ix];}).concat(pr.ext?[last,pr.q]:[pr.q]);
  var lg=legsFor(pr.q,P0,F);
  walk=walk.concat(lg.slice(1));
  if(gRows.length&&R.crossesGate(walk,gRows))return false;
  if(!blocked(T,F,walk)){var pk={T:T,F:F,P0:P0,C:pr.q,k:pr.k,ext:pr.ext,shift:sh,along:cd[1],legs:lg};
   if(!topFree(T)){if(!pickIn)pickIn=pk;return false;}
   pick=pk;return true;}
  return false;});
 if(!pick&&pickIn)pick=pickIn;
 var fallback=!pick;
 if(!pick){var T0=E,F0=v2(E,d,-run),P00=v2(F0,d,-5.2),p0=project(P00);pick={T:T0,F:F0,P0:P00,C:p0.q,k:p0.k,ext:p0.ext,shift:0,legs:legsFor(p0.q,P00,F0)};}
 var code=null,bd=6;
 (EXITS||[]).forEach(function(ex){var dd=Math.hypot(ex[0]-E[0],ex[1]-E[1]);if(dd<bd){bd=dd;code=ex[2];}});
 var num=code&&/(\d+)$/.exec(code);
 R.exitPlan={legs:pick.legs,E:E,T:pick.T,F:pick.F,P0:pick.P0,C:pick.C,k:pick.k,ext:pick.ext,shift:pick.shift,
  fromEnd:dense.length-1-pick.k,d:d,n:n,run:run,n1:n1,n2:n2,rs:rs,DEPTH:DEPTH,confirmed:!!sd,
  code:code,num:num?num[1]:'',name:code&&S&&S[code]?String(S[code]):'',O:v2(pick.T,d,2.6),fallback:fallback};
 // the climb: foot, landing start/end, top (local, with height)
 var P=R.exitPlan,u1=n1*STEP_T,u2=u1+LAND;
 P.climb=[[P.F[0],DEPTH,P.F[1]],[v2(P.F,d,u1)[0],DEPTH+n1*rs,v2(P.F,d,u1)[1]],
  [v2(P.F,d,u2)[0],DEPTH+n1*rs,v2(P.F,d,u2)[1]],[P.T[0],0,P.T[1]]];
 // facing not confirmed: the stairs only follow the walk, and may then
 // come up inside a building. Try the other three ways and keep the
 // one whose top stands on the street (still marked unconfirmed).
 if(!sd&&opt&&opt.bh&&!opt.dOverride){
  var score=function(Q){var c=0;[[0,0],[0,2.05],[0,-2.05],[-3.6,0],[2.6,0],[-run,0],[-run/2,0]].forEach(function(o){
   var q=v2(v2(Q.T,Q.d,o[0]),Q.n,o[1]);if(opt.bh(q)>0)c++;});return c;};
  var best=P,bs=score(P);
  if(bs>0){[[-d[0],-d[1]],[n[0],n[1]],[-n[0],-n[1]]].forEach(function(dd){if(bs===0)return;
   var o2=Object.assign({},opt,{dOverride:dd});R.planExit(dest,dense,E,EXITS,DEPTH,S,o2);
   var Q=R.exitPlan;if(Q&&!Q.fallback){var sc=score(Q);if(sc===0){best=Q;bs=sc;}}});}
  R.exitPlan=best;R.exitPlan.streetBlocked=bs;}
};
function inRect(q,A,dir,len,half,pad){var r=sub2(q,A),u=dot2(r,dir),v=dot2(r,[-dir[1],dir[0]]);
 return u>-(pad||0)&&u<len+(pad||0)&&Math.abs(v)<half;}
// wall sample points along a run: the passage points, plus 1 m steps on
// a stretch where an exit opens the wall partway (shared by the walls
// in underground.js and the cove light here)
R.wallSamples=function(idx,pts,halfW,ceilYs,side,add){
 var ws=[];
 for(var wi=0;wi<idx.length;wi++){
  // neighbours along the whole passage (not only this run), so the wall
  // turns a corner the same way where two styles meet
  ws.push({p:pts[idx[wi]],off:side*(halfW[idx[wi]]+add),cy:ceilYs[idx[wi]],pa:pts[Math.max(0,idx[wi]-1)],pb:pts[Math.min(pts.length-1,idx[wi]+1)],pi:idx[wi]});
  if(!R.exitPlan||wi>=idx.length-1)continue;
  var q0=pts[idx[wi]],q1=pts[idx[wi+1]],sn=Math.ceil(Math.hypot(q1[0]-q0[0],q1[1]-q0[1]));
  if(sn<2)continue;
  var o0=side*(halfW[idx[wi]]+add),o1=side*(halfW[idx[wi+1]]+add),hit=false,sub=[];
  for(var k=1;k<sn;k++){var f=k/sn,q=[q0[0]+(q1[0]-q0[0])*f,q0[1]+(q1[1]-q0[1])*f],o=o0+(o1-o0)*f;
   sub.push({p:q,off:o,cy:ceilYs[idx[wi]]+(ceilYs[idx[wi+1]]-ceilYs[idx[wi]])*f,pa:q0,pb:q1,pi:idx[wi]});
   if(R.wallGap(q,side,'',o,q0,q1))hit=true;}
  if(hit)ws=ws.concat(sub);}
 // wide passages: on the inside of a bend the wall points can fold back
 // over each other and the wall then cuts across the passage. Drop the
 // samples whose wall runs backward until none is left.
 function wp(i){return R.wallPt(ws[i]);}
 // where the walk passes the same place twice (there and back on two
 // close parallel passages) the two passages are one space: no wall of
 // one may stand inside the other
 var arc=[0];for(var ai=1;ai<pts.length;ai++)arc.push(arc[ai-1]+Math.hypot(pts[ai][0]-pts[ai-1][0],pts[ai][1]-pts[ai-1][1]));
 ws.forEach(function(w){var W=R.wallPt(w),a0=arc[w.pi];
  for(var j=1;j<pts.length;j++){if(Math.abs(arc[j]-a0)<45&&Math.abs(arc[j-1]-a0)<45)continue;
   var r=segD(W,pts[j-1],pts[j]);if(r.d<halfW[j-1]+(halfW[j]-halfW[j-1])*r.t-0.2){w.gap=true;return;}}});
 for(var it=0;it<60&&ws.length>2;it++){var drop=-1;
  for(var j=1;j<ws.length;j++){var a=wp(j-1),b=wp(j),ca=ws[j-1].p,cb=ws[j].p;
   if((b[0]-a[0])*(cb[0]-ca[0])+(b[1]-a[1])*(cb[1]-ca[1])<=0){drop=(j===ws.length-1)?j-1:j;break;}}
  if(drop<0)break;
  if(drop===0)drop=1;
  ws.splice(drop,1);}
 return ws;};
R.wallPt=function(w){var dx=w.pb[0]-w.pa[0],dz=w.pb[1]-w.pa[1],ln=Math.hypot(dx,dz)||1;
 return[w.p[0]-dz/ln*w.off,w.p[1]+dx/ln*w.off];};
// a wall from samples, each placed with its own passage neighbours
R.wallMesh=function(ch,y0,mat){var pos=[],idx=[],uv=[],u=0;
 for(var i=0;i<ch.length;i++){var W=R.wallPt(ch[i]);
  if(i>0){var V=R.wallPt(ch[i-1]);u+=Math.hypot(W[0]-V[0],W[1]-V[1])/2.2;}
  pos.push(W[0],y0,W[1],W[0],ch[i].cy,W[1]);uv.push(u,0,u,1);
  if(i>0){var v=(i-1)*2;idx.push(v,v+1,v+2,v+1,v+3,v+2);}}
 var g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 var m=new THREE.Mesh(g,mat);m.userData.wall=1;return m;};
R.inExit=function(q){var P=R.exitPlan;if(!P)return false;
 if(inRect(q,P.F,P.d,P.run,2.6,3))return true;
 for(var i=1;i<P.legs.length;i++){var A=P.legs[i-1],cp=sub2(P.legs[i],A),cl=Math.hypot(cp[0],cp[1]);
  if(cl>0.3&&inRect(q,A,[cp[0]/cl,cp[1]/cl],cl,2.6,1))return true;}
 return false;};
R.wallGap=function(p,side,tag,off,pa,pb){
 var P=R.exitPlan;if(!P||!pa||!pb)return false;
 var dx=pb[0]-pa[0],dz=pb[1]-pa[1],ln=Math.hypot(dx,dz)||1,W=[p[0]+(-dz/ln)*off,p[1]+(dx/ln)*off];
 // the south part of the Susukino concourse hall (main gate side): the
 // walk to exit 5 turns there, and its passage walls stood across the
 // hall in front of the gate (the hall has walls of its own)
 var S5=R._s5;if(S5&&P.code==='S5'){var hx=W[0]-S5.p[0],hz=W[1]-S5.p[1];if(hz>16&&hz<36.5&&Math.abs(hx)<16.5)return true;}
 if(inRect(W,P.F,P.d,P.run,2.3,0.6))return true;
 for(var i=1;i<P.legs.length;i++){var A=P.legs[i-1],cp=sub2(P.legs[i],A),cl=Math.hypot(cp[0],cp[1]);
  if(cl>0.3&&inRect(W,A,[cp[0]/cl,cp[1]/cl],cl,2.5,2.5))return true;}
 return false;};
function quadGeo(a,b,c,d2){var g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute([].concat(a,b,c,a,c,d2),3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));return g;}
function exitSignTex(canvasTex,num,name,en){
 return canvasTex(1024,192,function(g){
  g.fillStyle='#16181c';g.fillRect(0,0,1024,192);
  g.fillStyle='#f2c230';g.fillRect(0,0,1024,8);
  g.textAlign='left';g.fillStyle='#f2c230';g.font='800 54px sans-serif';g.fillText('出口',26,90);
  g.font='600 26px sans-serif';g.fillText('Exit',30,132);
  g.fillStyle='#ffffff';g.font='800 128px sans-serif';g.fillText(String(num||''),150,146);
  var x0=num&&String(num).length>1?330:260;
  g.font='800 48px sans-serif';g.fillText(name||'',x0,92,1000-x0);
  if(en){g.font='600 28px sans-serif';g.fillStyle='#c8ccd2';g.fillText(en,x0+2,140,1000-x0);}});}
// drawn inside the corridor hook: the side passage, the stair shaft with
// two flights, rails and lights, the number sign over the way in, and
// the roofed exit on the street
// low street furniture standing where the exit comes up (the raised
// Odori Park lawn blocks, snow banks): taken away while this route is
// shown, so the stairs do not rise into a lawn block. Put back after.
R._cleared=[];
R.unclear=function(){R._cleared.forEach(function(e){e.m.setMatrixAt(e.i,e.mat);e.m.instanceMatrix.needsUpdate=true;});R._cleared=[];};
R.clearStreet=function(pts){
 var sc=window.__SCENE,THREE=window.THREE;if(!sc||!pts.length)return;sc.updateMatrixWorld(true);
 var im=new THREE.Matrix4(),wm=new THREE.Matrix4(),b=new THREE.Box3(),z0=new THREE.Matrix4().makeScale(0,0,0),v=new THREE.Vector3();
 var x0=1e9,x1=-1e9,z0_=1e9,z1=-1e9;pts.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0_=Math.min(z0_,p[1]);z1=Math.max(z1,p[1]);});
 sc.traverse(function(m){if(!m.isInstancedMesh||!m.geometry||!m.visible)return;
  if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
  for(var i=0;i<m.count;i++){m.getMatrixAt(i,im);wm.multiplyMatrices(m.matrixWorld,im);b.copy(m.geometry.boundingBox).applyMatrix4(wm);
   if(b.max.y>4||b.min.y<-0.6||b.max.y-b.min.y>3)continue;
   if(b.max.x<x0||b.min.x>x1||b.max.z<z0_||b.min.z>z1)continue;
   var hit=false;for(var k=0;k<pts.length&&!hit;k++){v.set(pts[k][0],(b.min.y+b.max.y)/2,pts[k][1]);hit=b.containsPoint(v);}
   if(hit){R._cleared.push({m:m,i:i,mat:im.clone()});m.setMatrixAt(i,z0);m.instanceMatrix.needsUpdate=true;}}});};
R.drawExit=function(grp,c){
 R.unclear();
 var P=R.exitPlan;if(!P)return;
 if(R._ugW){var gw=R._ugW,cp=[];[-3.6,-1,1.3,2.6,4.2].forEach(function(u){[-2.4,0,2.4].forEach(function(vv){cp.push(gw(v2(v2(P.T,P.d,u),P.n,vv)));});});
  R.clearStreet(cp);}
 var D=P.DEPTH,d=P.d,n=P.n,ang=Math.atan2(d[0],d[1]);
 var wallM=mkMat(c,{color:0xe9e6df},0.97),floorM=mkMat(c,{color:0xc9c3b6},0.97),ceilM=mkMat(c,{color:0xf1efe9},0.95);
 var stepM=mkMat(c,{color:0xbfb9ad},0.98),noseM=mkMat(c,{color:0x4e4a44},0.98),railM=mkMat(c,{color:0xc9ced3},0.98);
 var lightM=mkMat(c,{color:0xfff1d6,blending:THREE.AdditiveBlending},0.55),soffitM=mkMat(c,{color:0xd9d5cc},0.96);
 function add(m,o){m.renderOrder=o;grp.add(m);return m;}
 // side passage from the main passage to the stair foot (only where it
 // runs outside the main passage: inside it the floor is already there)
 var leg=P.legs,cp=sub2(leg[1],leg[0]),cl=Math.hypot(cp[0],cp[1]);
 if(leg.length>2||cl>0.5){
  var lp=[];for(var li=1;li<leg.length;li++){var A=leg[li-1],B=leg[li],L=Math.hypot(B[0]-A[0],B[1]-A[1]),ns=Math.max(1,Math.ceil(L/2));
   for(var s2=(li===1?0:1);s2<=ns;s2++)lp.push(v2(A,sub2(B,A),s2/ns));}
  if(lp.length>1){
   add(c.offsetRibbon(lp,0,4.6,D+0.15,floorM,0.4),7.6);
   add(c.offsetRibbon(lp,0,4.6,D+3.4,ceilM,0.4),7.6);
   add(c.offsetRibbon(lp,0,0.5,D+3.36,lightM,0.4),9);
   [-1,1].forEach(function(sd){
    var ch=[];function fl(){if(ch.length>1)add(R.wallMesh(ch,D,wallM),7.7);ch=[];}
    lp.forEach(function(q,qi){var a2=lp[Math.max(0,qi-1)],b2=lp[Math.min(lp.length-1,qi+1)];
     // mitred corner: the wall keeps 2.3 m from the walk round the bend
     var u1=sub2(q,a2),u2=sub2(b2,q),l1=Math.hypot(u1[0],u1[1]),l2=Math.hypot(u2[0],u2[1]),mf=1;
     if(l1>0.01&&l2>0.01){var cs=dot2(u1,u2)/(l1*l2);mf=1/Math.max(0.5,Math.sqrt((1+cs)/2));}
     var smp={p:q,off:sd*2.3*mf,cy:D+3.4,pa:a2,pb:b2},Wp=R.wallPt(smp);
     if(R._inCorr&&R._inCorr(Wp,c,0.2)){fl();return;}ch.push(smp);});fl();});}}
 // the stairs: two flights and a landing, as straight treads
 var solid=new Bucket(),cl2=P.climb,W2=3.4;
 function flight(A,B,nS){var dd=sub2([B[0],B[2]],[A[0],A[2]]),L=Math.hypot(dd[0],dd[1]);
  for(var i=0;i<nS;i++){var u=(i+0.5)*L/nS,y=A[1]+(i+1)*(B[1]-A[1])/nS;
   solid.add(stepM,new THREE.BoxGeometry(W2,0.12,L/nS),A[0]+d[0]*u,y-0.06,A[2]+d[1]*u,0,ang,0);
   solid.add(stepM,new THREE.BoxGeometry(W2,(B[1]-A[1])/nS,0.04),A[0]+d[0]*(i*L/nS),y-(B[1]-A[1])/nS/2,A[2]+d[1]*(i*L/nS),0,ang,0);
   solid.add(noseM,new THREE.BoxGeometry(W2,0.03,0.06),A[0]+d[0]*(i*L/nS+0.03),y+0.005,A[2]+d[1]*(i*L/nS+0.03),0,ang,0);}}
 flight(cl2[0],cl2[1],P.n1);
 solid.add(stepM,new THREE.BoxGeometry(W2,0.12,LAND),(cl2[1][0]+cl2[2][0])/2,cl2[1][1]-0.06,(cl2[1][2]+cl2[2][2])/2,0,ang,0);
 flight(cl2[2],cl2[3],P.n2);
 // floor in front of the foot
 solid.add(floorM,new THREE.BoxGeometry(W2+1.2,0.05,2.8),P.F[0]-d[0]*1.4,D+0.16,P.F[1]-d[1]*1.4,0,ang,0);
 // shaft: side walls from the treads to a sloped ceiling 3.1 m above them,
 // soffit, a light strip down the middle, handrails both sides
 function at(u){ // height of the tread line at distance u from the foot
  var u1=P.n1*STEP_T,u2=u1+LAND;
  if(u<=0)return D;if(u<u1)return D+P.n1*P.rs*u/u1;if(u<u2)return D+P.n1*P.rs;
  return Math.min(0,D+P.n1*P.rs+P.n2*P.rs*(u-u2)/(P.run-u2));}
 // walls in front of the foot only when the way in arrives straight on
 var lgA=P.legs[P.legs.length-2],lgV=lgA?sub2(P.F,lgA):null,lgL=lgV?Math.hypot(lgV[0],lgV[1]):0;
 var straightIn=lgL<0.3||dot2(lgV,d)/lgL>0.95;
 var us=straightIn?[-2.8,0]:[0];for(var uu=0.5;uu<P.run;uu+=0.5)us.push(uu);us.push(P.run);
 function pt(u,v,y){var q=v2(v2(P.F,d,u),n,v);return [q[0],y,q[1]];}
 [-1,1].forEach(function(sd){var v=sd*(W2/2+0.15);
  for(var i=1;i<us.length;i++){var a=us[i-1],b=us[i];
   var inC=a<0&&R._inCorr&&R._inCorr([pt(a,v,0)[0],pt(a,v,0)[2]],c,-0.4)&&R._inCorr([pt(b,v,0)[0],pt(b,v,0)[2]],c,-0.4);
   if(!inC)add(new THREE.Mesh(quadGeo(pt(a,v,at(a)-0.3),pt(b,v,at(b)-0.3),pt(b,v,Math.min(at(b)+3.1,2.9)),pt(a,v,Math.min(at(a)+3.1,2.9))),wallM),7.8).userData.wall=1;
   // handrail at 0.85 m, stainless
   var ya=at(a)+0.85,yb=at(b)+0.85,pa=pt(a,sd*(W2/2-0.05),ya),pb=pt(b,sd*(W2/2-0.05),yb);
   var rl=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,Math.hypot(pb[0]-pa[0],pb[1]-pa[1],pb[2]-pa[2]),6),railM);
   rl.position.set((pa[0]+pb[0])/2,(pa[1]+pb[1])/2,(pa[2]+pb[2])/2);
   rl.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(pb[0]-pa[0],pb[1]-pa[1],pb[2]-pa[2]).normalize());
   add(rl,9.2);}});
 for(var j=1;j<us.length;j++){var a3=us[j-1],b3=us[j];
  if(at(b3)+3.1<=0.05){
   add(new THREE.Mesh(quadGeo(pt(a3,-W2/2-0.15,at(a3)+3.1),pt(b3,-W2/2-0.15,at(b3)+3.1),pt(b3,W2/2+0.15,at(b3)+3.1),pt(a3,W2/2+0.15,at(a3)+3.1)),ceilM),7.8);
   add(new THREE.Mesh(quadGeo(pt(a3,-0.25,at(a3)+3.05),pt(b3,-0.25,at(b3)+3.05),pt(b3,0.25,at(b3)+3.05),pt(a3,0.25,at(a3)+3.05)),lightM),9);}
  // underside of the flights (seen from the passage beside them)
  add(new THREE.Mesh(quadGeo(pt(a3,-W2/2,at(a3)-0.3),pt(b3,-W2/2,at(b3)-0.3),pt(b3,W2/2,at(b3)-0.3),pt(a3,W2/2,at(a3)-0.3)),soffitM),7.7);}
 solid.meshes(9).forEach(function(m){grp.add(m);});
 // number sign hung over the way in (and over the stair foot)
 var stx=exitSignTex(c.canvasTex,P.num,P.name,P.num?'Exit '+P.num:'');
 function sign(q,dir,wd){var a2=Math.atan2(dir[0],dir[1]);
  [0,Math.PI].forEach(function(rr){var sg=new THREE.Mesh(new THREE.PlaneGeometry(wd,wd*192/1024),mkMat(c,{map:stx,side:THREE.FrontSide},0.99));
   sg.position.set(q[0]-dir[0]*0.02*(rr?-1:1),D+2.75,q[1]-dir[1]*0.02*(rr?-1:1));sg.rotation.y=a2+Math.PI+rr;sg.renderOrder=11;sg.material.depthTest=true;grp.add(sg);});}
 if(leg.length>2&&cl>0.5)sign(v2(leg[0],[cp[0]/cl,cp[1]/cl],1.2),[cp[0]/cl,cp[1]/cl],3.6);
 sign(v2(P.F,d,-0.8),d,3.2);
 // the exit on the street: roof over the top flight and the landing in
 // front of it, glass sides, solid back, number on the front fascia.
 // Plain materials (not the fading passage ones): it stays on the street.
 var M=function(col,op){var m=new THREE.MeshBasicMaterial({color:col,transparent:op<1,opacity:op,side:THREE.DoubleSide});return m;};
 var roofM=M(0x55595e,1),frameM=M(0x8b9096,1),glassM=M(0xa9c6d6,0.35),backM=M(0xd9d6cf,1);
 var Lh=6.2,cx=v2(P.T,d,2.6-Lh/2),hw2=W2/2+0.35;
 function hb(w,h,dd,x,y,z,m){var b=new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),m);b.position.set(x,y,z);b.rotation.y=ang;b.renderOrder=6;b.userData.exitBox=1;grp.add(b);return b;}
 hb(hw2*2+0.3,0.22,Lh+0.3,cx[0],2.85,cx[1],roofM);
 var bk=v2(P.T,d,2.6-Lh);hb(hw2*2,2.75,0.18,bk[0],1.37,bk[1],backM);
 [-1,1].forEach(function(sd){var sq=v2(cx,n,sd*hw2);hb(0.06,2.6,Lh,sq[0],1.3,sq[1],glassM);
  [2.6-0.1,2.6-Lh+0.1].forEach(function(u){var pq=v2(v2(P.T,d,u),n,sd*hw2);hb(0.14,2.75,0.14,pq[0],1.37,pq[1],frameM);});});
 // number on the fascia, readable from the street and from the stairs
 // (two one-sided faces: a double-sided one reads mirrored from inside)
 [[2.63,0],[2.57,Math.PI]].forEach(function(f){var fq=v2(P.T,d,f[0]),fs=new THREE.Mesh(new THREE.PlaneGeometry(hw2*2,hw2*2*192/1024),
  new THREE.MeshBasicMaterial({map:stx,side:THREE.FrontSide}));
  fs.position.set(fq[0],2.62,fq[1]);fs.rotation.y=ang+f[1];fs.renderOrder=6;grp.add(fs);});
};
// the street walk from the exit must go round the exit (roof, glass
// sides and the stair opening behind it), never over it: step out from
// under the roof, turn to the side the route goes, walk past the side,
// then carry on. R._xSide is that first turn (left/right).
R.aroundExit=function(surf0,ugW,O0,bh){
 R._xSide=null;R._shelterIn=null;var P=R.exitPlan;if(!P||!R._x||!surf0||surf0.length<2)return surf0;
 // the walk goes from the exit (O0) to surf[1]: surf[0] is only the
 // road point the street search started from
 var surf=[O0||surf0[0]].concat(surf0.slice(1));
 var Fw=ugW(P.F),Tw=ugW(P.T),run=Math.hypot(Tw[0]-Fw[0],Tw[1]-Fw[1])||1,dw=[(Tw[0]-Fw[0])/run,(Tw[1]-Fw[1])/run];
 var n1=ugW(v2(P.F,P.n,1)),nl=Math.hypot(n1[0]-Fw[0],n1[1]-Fw[1])||1,nw=[(n1[0]-Fw[0])/nl,(n1[1]-Fw[1])/nl];
 var half=2.05+0.6,uFront=run+2.6+0.6,off=half+0.9;
 function uv(q){var r=[q[0]-Fw[0],q[1]-Fw[1]];return[dot2(r,dw),dot2(r,nw)];}
 function inside(q){var a=uv(q);return a[0]>-1.2&&a[0]<uFront&&Math.abs(a[1])<half;}
 R._shelterIn=function(x,z){var a=uv([x,z]);return a[0]>-1.2&&a[0]<run+2.6&&Math.abs(a[1])<2.05;};
 function hits(A,B){var L=Math.hypot(B[0]-A[0],B[1]-A[1]),ns=Math.max(1,Math.ceil(L/0.4));
  for(var k=1;k<ns;k++)if(inside(v2(A,sub2(B,A),k/ns)))return true;return false;}
 var O=surf[0],acc=0,cross=false,far=null;
 for(var j=1;j<surf.length&&acc<80;j++){acc+=Math.hypot(surf[j][0]-surf[j-1][0],surf[j][1]-surf[j-1][1]);
  if(hits(surf[j-1],surf[j])||inside(surf[j]))cross=true;
  if(!far&&Math.hypot(surf[j][0]-O[0],surf[j][1]-O[1])>15)far=surf[j];}
 if(!cross)return surf0;
 var tg=far||surf[surf.length-1],s=uv(tg)[1]>=0?1:-1;
 // go round on the side the route goes, unless a building stands there
 // and the other side is open (the side step must stay on the street)
 function blockedSide(sg){if(!bh)return 0;var n=0,A=v2(v2(O,dw,1.2),nw,sg*off),B=v2(v2(Fw,dw,-2.0),nw,sg*off);
  for(var k=0;k<=6;k++){var q=v2(A,sub2(B,A),k/6);if(bh(q[0],q[1])>0)n++;}return n;}
 var b0=blockedSide(s),b1=blockedSide(-s);if(b0>b1)s=-s;
 R._xBlocked=[b0,b1];
 var A1=v2(O,dw,1.2),S=v2(A1,nw,s*off),out=[O,A1,S];
 function joinFrom(last){for(var j=1;j<surf.length;j++){if(inside(surf[j])||hits(last,surf[j]))continue;
  // and the rest of the route from there stays off the exit
  var ok=true;for(var k=j+1;k<surf.length&&k<j+6;k++)if(hits(surf[k-1],surf[k])){ok=false;break;}
  if(ok)return j;}return -1;}
 var j0=joinFrom(S);
 if(j0<0){var Bk=v2(v2(Fw,dw,-2.0),nw,s*off);out.push(Bk);j0=joinFrom(Bk);}
 if(j0<0)return surf0;
 // turn at the top: crossY>0 is a left turn (x east, z south)
 var v2x=nw[0]*s,v2z=nw[1]*s;R._xSide=(dw[1]*v2x-dw[0]*v2z)>0?'left':'right';
 if(R._xGaze){R._xGaze.dw=dw;R._xGaze.side=[nw[0]*s,nw[1]*s];var tq=v2(A1,nw,s*8);R._xGaze.turn=[tq[0],1.6,tq[1]];}
 return out.concat(surf.slice(j0));};
// Exits whose top is inside a building (direct connections such as
// Susukino S1/S2, Sapporo C3/C7): the climb comes up inside the
// building's own box, and the camera saw the arrow through its wall.
// While the eye is inside that box, the box is not drawn (2026-12-14).
R.inBldHide=function(scene,tour,cam,on){
 var THREE=window.THREE,X=R._x;
 if(!on||!X||!tour){if(R._ibList)R._ibList.forEach(function(e){if(e.h)e.m.visible=true;});R._ibList=null;R._ibTour=null;return;}
 if(R._ibTour!==tour){R._ibTour=tour;R._ibList=[];
  var T=R._ugW(X.P.T),box=new THREE.Box3();scene.updateMatrixWorld(true);
  scene.traverse(function(m){if(!m.isMesh||m.isInstancedMesh||!m.geometry)return;
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
   box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
   if(box.min.y<-1||box.min.y>1||box.max.y<4||box.max.x-box.min.x>120||box.max.z-box.min.z>120)return;
   // buildings near the stair top: the climb starts under them
   if(T[0]<box.min.x-15||T[0]>box.max.x+15||T[1]<box.min.z-15||T[1]>box.max.z+15)return;
   R._ibList.push({m:m,b:box.clone().expandByScalar(0.6)});});}
 // only undo what this hid: other code shows and hides buildings too
 // also while the walker is inside it (exit 5 comes up inside COCONO
 // SUSUKINO and the camera behind still stood outside its wall)
 var hd=null,pa=tour.path,L=tour.lens;
 if(pa&&L&&tour.arc!=null){for(var hi=1;hi<pa.length;hi++)if(tour.arc<=L[hi]){var hs=L[hi]-L[hi-1],hf=hs?(tour.arc-L[hi-1])/hs:0;hd=pa[hi-1].clone().lerp(pa[hi],hf);break;}}
 R._ibList.forEach(function(e){var b=e.b,p=cam.position,inb=(p.x>b.min.x&&p.x<b.max.x&&p.z>b.min.z&&p.z<b.max.z&&p.y<b.max.y)||
  (hd&&hd.x>b.min.x&&hd.x<b.max.x&&hd.z>b.min.z&&hd.z<b.max.z&&hd.y>-1.5);
  if(inb&&e.m.visible){e.m.visible=false;e.h=true;}else if(!inb&&e.h){e.m.visible=true;e.h=false;}});};
// is a local point inside the main passage (centre line +/- its width)?
R._inCorr=function(q,c,pad){var pts=c.pts,hw=c.halfW;
 for(var i=1;i<pts.length;i++){var A=pts[i-1],B=pts[i],ab=sub2(B,A),L2=dot2(ab,ab)||1,t=Math.max(0,Math.min(1,dot2(sub2(q,A),ab)/L2));
  var p=v2(A,ab,t);if(Math.hypot(q[0]-p[0],q[1]-p[1])<hw[i-1]+(hw[i]-hw[i-1])*t-(pad||0))return true;}
 return false;};
// the walk out: passage -> side passage -> stair foot -> up -> under the roof
R.exitPath=function(dense,ugW,DEPTH){
 var P=R.exitPlan;R._x=null;R._xGaze=null;if(!P)return null;
 var k=dense.length-1-P.fromEnd;if(k<0)return null;
 var under=[],Y=DEPTH+0.3;
 function W(q,y){var w=ugW(q);under.push([w[0],y,w[1]]);}
 for(var i=0;i<k;i++)W(dense[i],Y);
 W(dense[k],Y);
 P.legs.forEach(function(q,qi){if(qi===0&&Math.hypot(q[0]-dense[k][0],q[1]-dense[k][1])<0.3)return;W(q,Y);});
 var top=[];P.climb.slice(1).forEach(function(q,qi){var w=ugW([q[0],q[2]]);top.push([w[0],qi===2?0.3:q[1]+0.3,w[1]]);});
 var o=ugW(P.O);top.push([o[0],0.3,o[1]]);
 R._x={nClimb:3,P:P};
 // where the eyes go on the way out (see R._gaze): the number over the
 // stair foot, then the top of the stairs with the number over it
 var sgw=ugW(v2(P.F,P.d,-0.8)),tpw=ugW(v2(P.T,P.d,2.57));
 R._xGaze={sign:[sgw[0],P.DEPTH+2.75,sgw[1]],top:[tpw[0],2.2,tpw[1]],turn:null};
 var fw0=ugW(P.F),tw0=ugW(P.T),sdx=tw0[0]-fw0[0],sdz=tw0[1]-fw0[1],sdl=Math.hypot(sdx,sdz)||1;R._xGaze.sd=[sdx/sdl,sdz/sdl];
 return{under:under,top:top,nClimb:3};};

// ---------------------------------------------------------------- tour camera
// The eye camera walks the real walk (not a smoothed copy that cuts the
// corners), and comes closer wherever the line from the eye to the arrow
// would leave the passage (bends, the side passage, the stairs). The
// distance changes by at most 0.8 m per metre walked, so it never jumps.
function segD(q,A,B){var ab=sub2(B,A),L2=dot2(ab,ab)||1,t=Math.max(0,Math.min(1,dot2(sub2(q,A),ab)/L2));
 var p=v2(A,ab,t);return{d:Math.hypot(q[0]-p[0],q[1]-p[1]),t:t};}
function Space(){this.caps=[];this.grid={};}
Space.prototype.cap=function(A,B,ha,hb){var c={A:A,B:B,ha:ha,hb:hb},id=this.caps.length;this.caps.push(c);
 var x0=Math.floor((Math.min(A[0],B[0])-Math.max(ha,hb))/10),x1=Math.floor((Math.max(A[0],B[0])+Math.max(ha,hb))/10);
 var z0=Math.floor((Math.min(A[1],B[1])-Math.max(ha,hb))/10),z1=Math.floor((Math.max(A[1],B[1])+Math.max(ha,hb))/10);
 for(var x=x0;x<=x1;x++)for(var z=z0;z<=z1;z++){var k=x+','+z;(this.grid[k]=this.grid[k]||[]).push(id);}};
// a quad (polygon of 4 corners), for the passage between two wall
// vertices exactly as the wall ribbon draws it
Space.prototype.poly=function(Q){var id=this.caps.length;this.caps.push({Q:Q});
 var xs=Q.map(function(q){return q[0];}),zs=Q.map(function(q){return q[1];});
 for(var x=Math.floor(Math.min.apply(0,xs)/10);x<=Math.floor(Math.max.apply(0,xs)/10);x++)
  for(var z=Math.floor(Math.min.apply(0,zs)/10);z<=Math.floor(Math.max.apply(0,zs)/10);z++){var k=x+','+z;(this.grid[k]=this.grid[k]||[]).push(id);}};
function inPoly(x,z,Q){var c=false;for(var i=0,j=Q.length-1;i<Q.length;j=i++){var a=Q[i],b=Q[j];
 if(((a[1]>z)!==(b[1]>z))&&(x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]))c=!c;}return c;}
Space.prototype.inside=function(x,z){var l=this.grid[Math.floor(x/10)+','+Math.floor(z/10)];if(!l)return false;
 for(var i=0;i<l.length;i++){var c=this.caps[l[i]];
  if(c.Q){if(inPoly(x,z,c.Q))return true;continue;}
  var r=segD([x,z],c.A,c.B);if(r.d<c.ha+(c.hb-c.ha)*r.t)return true;}
 return false;};
// walkable space of the current route, in world coordinates
R.space=function(tour,ugW){
 var sp=new Space(),cc=R._corr,P=R._x&&R._x.P;
 if(cc){ // the passage as its walls draw it (inner corners are cut by
  // the wall ribbon's vertex offset, so capsules would be too wide there)
  var pp=cc.pts,hw=cc.halfW,ed=[];
  for(var i=0;i<pp.length;i++){var q=pp[Math.min(i+1,pp.length-1)],o=pp[Math.max(i-1,0)],dx=q[0]-o[0],dz=q[1]-o[1],ln=Math.hypot(dx,dz)||1,nx=-dz/ln,nz=dx/ln,w=hw[i]-0.15;
   ed.push([ugW([pp[i][0]+nx*w,pp[i][1]+nz*w]),ugW([pp[i][0]-nx*w,pp[i][1]-nz*w])]);}
  for(var i2=1;i2<pp.length;i2++)sp.poly([ed[i2-1][0],ed[i2][0],ed[i2][1],ed[i2-1][1]]);}
 if(P){var C=ugW(P.C),P0=ugW(P.P0),F=ugW(P.F),T=ugW(P.T),O=ugW(P.O);
  for(var li=1;li<P.legs.length;li++)sp.cap(ugW(P.legs[li-1]),ugW(P.legs[li]),1.9,1.9);
  sp.cap(F,T,1.35,1.35);sp.cap(T,O,1.9,1.9);}
 // the walk itself (gate lanes, escalators, halls drawn by other parts)
 var pa=tour.path;
 for(var j=1;j<pa.length;j++)if(pa[j].y<-0.5||pa[j-1].y<-0.5)sp.cap([pa[j-1].x,pa[j-1].z],[pa[j].x,pa[j].z],0.7,0.7);
 return sp;};
function onPath(tour,arc){var L=tour.lens,p=tour.path;if(arc<=0)return p[0].clone();
 for(var i=1;i<p.length;i++)if(arc<=L[i]){var s=L[i]-L[i-1],f=s?(arc-L[i-1])/s:0;return p[i-1].clone().lerp(p[i],f);}
 return p[p.length-1].clone();}
function losOK(sp,a,b){var ns=Math.max(4,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/0.4));
 for(var i=0;i<=ns;i++){var x=a.x+(b.x-a.x)*i/ns,y=a.y+(b.y-a.y)*i/ns,z=a.z+(b.z-a.z)*i/ns;
 if(y<-0.4&&!sp.inside(x,z))return false;}return true;}
R.tourInit=function(tour,ugW,DEPTH){
 R._tour=tour;tour.ugrExit=!!R._x;tour._ugrB=null;
 var sp=R.space(tour,ugW);R._space=sp;
 var end=Math.min(tour.total,tour.exitArc+45),N2=Math.ceil(end)+1,f=new Float32Array(N2);
 var ux=tour.underLen;
 for(var a=0;a<N2;a++){
  // wanted distance: 18 m in the passages, closing to 6 m for the stairs
  var cap=a<ux-34?18:(a<ux-4?18-12*((a-(ux-34))/30):6);
  if(!tour.ugrExit)cap=18;
  var head=onPath(tour,a);head.y+=1.0;var bk=cap,ok=false;
  for(;bk>=2.5;bk-=0.5){var cpos=onPath(tour,a-bk);cpos.y+=1.4;if(losOK(sp,cpos,head)){ok=true;break;}}
  f[a]=ok?bk:2.5;}
 var B=new Float32Array(N2);
 for(var a2=0;a2<N2;a2++){var m=1e9;for(var j=-30;j<=30;j++){var q=a2+j;if(q<0||q>=N2)continue;m=Math.min(m,f[q]+0.8*Math.abs(j));}B[a2]=m;}
 tour._ugrB=B;tour._ugrF=f;
 // (アニキ 2026-12-16 「地上に出てからが早過ぎる」) the street walk to the
 // hotel was 0.11 of the base time (about 2-4 s for 100-300 m). It now
 // takes about 1 s per 9 m, 6-20 s; the other phases keep their seconds.
 if(XFIX&&tour.ph&&tour.ph.length>3){var D=tour.dur,a=tour.ph.map(function(v){return v*D;});
  var want=Math.max(6,Math.min(20,(tour.total-tour.exitArc)/9)),add=Math.max(0,want-(a[2]-a[1]));
  if(add>0){a[2]+=add;a[3]+=add;tour.dur=D+add;tour.ph=a.map(function(v){return v/tour.dur;});}}
 // screenshot tool: ?xs=0..1 freezes the walk between the stair foot
 // (0) and the top of the stairs, out on the street (1)
 if(qp.get('xs')){var k=Math.max(0,Math.min(1,parseFloat(qp.get('xs'))));
  tour.t=tour.dur*(tour.ph[0]+k*(tour.ph[1]-tour.ph[0]));tour.freeze=true;}};
function backAt(tour,arc){var B=tour._ugrB;if(!B)return null;var i=Math.max(0,Math.min(B.length-1,arc)),i0=Math.floor(i),i1=Math.min(B.length-1,i0+1);
 return B[i0]+(B[i1]-B[i0])*(i-i0);}
// Where the eyes go (the walk and the gaze are separate, as a person
// walks): at the exit, up at the number sign over the stair foot; on the
// stairs, at the top and the number over it; at the top, toward the side
// the walk turns. Every weight is a smooth function of the distance
// walked, so the view eases over and never snaps.
function sm(a,b,x){var t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
function toward(look,p,w){look.x+=(p[0]-look.x)*w;look.y+=(p[1]-look.y)*w;look.z+=(p[2]-look.z)*w;}
var XFIX=qp.get('xfix')!=='0';
R._xGaze=null;
R._gaze=function(tour,arc,look){
 var X=R._xGaze;if(!X||!tour.ugrExit)return;
 var u=tour.underLen,e=tour.exitArc;
 var ws=sm(u-24,u-12,arc)*(1-sm(u-5,u-1,arc));if(ws>0)toward(look,X.sign,0.7*ws);
 // (only up: sideways the view stays on the line of the stairs)
 var wc=sm(u,u+3,arc)*(1-sm(e-3,e,arc));if(wc>0)look.y+=(X.top[1]-look.y)*0.5*wc;
 if(X.turn){var wt=XFIX?sm(e+1.5,e+6,arc)*(1-sm(e+11,e+19,arc)):sm(e-1,e+3,arc)*(1-sm(e+8,e+16,arc));if(wt>0)toward(look,X.turn,0.6*wt);}
 if(arc>u-24&&arc<e+4)tour._ugrFocus=1;};


// ---------------------------------------------------------------- free walk
// Beside the route playback: walk the route's passages yourself (owner
// 2026-12-14, Umeda clip: 「もうオープンワールドになってる」). iPhone: a
// stick where the left thumb lands, drag on the right half to look.
// Desktop: WASD / arrow keys, drag to look, Shift to walk faster. The
// walls hold: a step is taken only while the eye stays inside the walkable
// space of the passage (R.space), sliding along the wall otherwise.
var FW=null;
function fwNearest(tour,x,z){var p=tour.path,L=tour.lens,best=null,bd=1e9;
 for(var i=1;i<p.length;i++){var a=p[i-1],b=p[i];if(a.y>-0.5&&b.y>-0.5)continue;
  var r=segD([x,z],[a.x,a.z],[b.x,b.z]);if(r.d<bd){bd=r.d;best={d:r.d,y:a.y+(b.y-a.y)*r.t,arc:L[i-1]+(L[i]-L[i-1])*r.t};}}
 return best;}
function fwInside(x,z){var sp=R._space;if(!sp)return false;var k=0.32;
 return sp.inside(x,z)&&sp.inside(x+k,z)&&sp.inside(x-k,z)&&sp.inside(x,z+k)&&sp.inside(x,z-k);}
function fwUI(){if(FW&&FW.ui)return FW.ui;
 if(!document.head||!document.body)return null;
 var st=document.createElement('style');
 st.textContent='#ugFree{position:fixed;left:0;right:0;top:96px;bottom:0;z-index:24;touch-action:none;display:none;cursor:grab}'+
 '#ugFree .base{position:absolute;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;background:rgba(255,255,255,.12);box-shadow:0 0 0 2px rgba(255,255,255,.55);display:none}'+
 '#ugFree .knob{position:absolute;left:50%;top:50%;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;background:rgba(255,210,63,.9)}'+
 '#ugFree .hint{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);background:rgba(14,17,23,.78);color:#fff;font-size:11px;border-radius:999px;padding:4px 12px;white-space:nowrap;pointer-events:none}'+
 '#ugFreeBtn{position:fixed;left:10px;z-index:26;background:#ffd23f;color:#111;border:0;border-radius:999px;padding:7px 14px;font-weight:800;font-size:13px;box-shadow:0 2px 8px rgba(0,0,0,.35);display:none}';
 document.head.appendChild(st);
 var ov=document.createElement('div');ov.id='ugFree';
 ov.innerHTML='<div class="base"><div class="knob"></div></div><div class="hint"></div>';
 document.body.appendChild(ov);
 var bt=document.createElement('button');bt.id='ugFreeBtn';document.body.appendChild(bt);
 var ui={ov:ov,base:ov.querySelector('.base'),knob:ov.querySelector('.knob'),hint:ov.querySelector('.hint'),bt:bt};
 bt.addEventListener('click',function(e){e.stopPropagation();if(FW&&FW.on)R.freeStop();else R.freeStart();});
 var stick=null,look=null;
 function pt(e){return{x:e.clientX,y:e.clientY};}
 ov.addEventListener('pointerdown',function(e){ov.setPointerCapture(e.pointerId);var q=pt(e);
  if(e.pointerType!=='mouse'&&q.x<innerWidth*0.5&&!stick){stick={id:e.pointerId,x:q.x,y:q.y};ui.base.style.display='block';
   var r=ov.getBoundingClientRect();ui.base.style.left=(q.x-r.left)+'px';ui.base.style.top=(q.y-r.top)+'px';ui.knob.style.transform='';}
  else look={id:e.pointerId,x:q.x,y:q.y};e.preventDefault();});
 ov.addEventListener('pointermove',function(e){if(!FW)return;var q=pt(e);
  if(stick&&e.pointerId===stick.id){var dx=q.x-stick.x,dy=q.y-stick.y,l=Math.hypot(dx,dy),m=Math.min(l,46);
   if(l>0){dx=dx/l*m;dy=dy/l*m;}ui.knob.style.transform='translate('+dx+'px,'+dy+'px)';FW.sx=dx/46;FW.sy=dy/46;}
  else if(look&&e.pointerId===look.id){FW.yaw-=(q.x-look.x)*0.005;FW.pitch=Math.max(-1.0,Math.min(1.0,FW.pitch-(q.y-look.y)*0.004));look.x=q.x;look.y=q.y;}
  e.preventDefault();});
 function up(e){if(stick&&e.pointerId===stick.id){stick=null;ui.base.style.display='none';if(FW){FW.sx=FW.sy=0;}}
  if(look&&e.pointerId===look.id)look=null;}
 ov.addEventListener('pointerup',up);ov.addEventListener('pointercancel',up);
 addEventListener('keydown',function(e){if(!FW||!FW.on)return;FW.keys[e.code]=1;if(/^(Arrow|Key[WASD])/.test(e.code))e.preventDefault();});
 addEventListener('keyup',function(e){if(FW)FW.keys[e.code]=0;});
 FW=FW||{};FW.ui=ui;return ui;}
R.freeStart=function(at){var tour=R._tour;if(!tour||!tour.path||!R._space)return;FW=FW||{};fwUI();var UI=FW.ui;
 var arc=typeof at==='number'?Math.max(0,Math.min(tour.total,at)):(tour.phase==='follow'||tour.phase==='approach')?(tour.arc||0):Math.max(0,tour.underLen-30);
 var h=onPath(tour,arc),a=onPath(tour,Math.max(0,arc-3)),b=onPath(tour,Math.min(tour.total,arc+3));
 FW.on=true;FW.tour=tour;FW.x=h.x;FW.z=h.z;FW.y=h.y;FW.yaw=Math.atan2(b.x-a.x,b.z-a.z);FW.pitch=0;FW.sx=FW.sy=0;FW.keys={};FW.arc=arc;
 FW.wasFrozen=!!tour.freeze;tour.freeze=true;
 if(tour.phase!=='follow'){tour.t=Math.min(tour.t,tour.dur*0.3);}
 if(UI){UI.ov.style.display='block';UI.bt.textContent=T3('ルート案内に戻る','回到路線導覽','Back to the guide');
 UI.hint.textContent=('ontouchstart' in window)?T3('左でスティック・右で見回す','左側搖桿・右側看四周','Left: stick / right: look'):T3('WASD・矢印で歩く／ドラッグで見回す／Shiftで速く','WASD・方向鍵走路／拖曳看四周','WASD / arrows to walk, drag to look, Shift = faster');
 var pn=document.getElementById('panel');if(pn)pn.style.display='none';}};
R._fwState=function(){return FW;};
R.freeStop=function(){if(!FW||!FW.on)return;FW.on=false;if(FW.ui){FW.ui.ov.style.display='none';FW.ui.base.style.display='none';}
 if(FW.tour&&FW.tour===R._tour)FW.tour.freeze=FW.wasFrozen;
 var pn=document.getElementById('panel');if(pn)pn.style.display='';};
R.freeCam=function(tour,dt){
 var ui=FW&&FW.ui;
 // the button shows while a route is playing underground
 if(ui||tour){var show=!!(tour&&tour.path&&R._space&&(FW&&FW.on||tour.phase==='follow'||tour.phase==='exit'||tour.phase==='surface'||tour.phase==='arrival'));
  var u2=fwUI();if(u2)u2.bt.style.display=show?'block':'none';if(u2&&show){var tl=document.querySelector('#ugHud .tl');var r=tl&&tl.getBoundingClientRect();u2.bt.style.top=((r&&r.bottom>0?r.bottom:180)+8)+'px';
   if(!(FW&&FW.on))u2.bt.textContent=T3('自由に歩く','自由行走','Walk freely');}}
 if(!FW||!FW.on)return null;
 if(FW.tour!==tour){R.freeStop();return null;}
 dt=Math.min(dt||0.016,0.05);
 var k=FW.keys,fwd=-FW.sy,side=FW.sx;
 if(k.KeyW||k.ArrowUp)fwd+=1;if(k.KeyS||k.ArrowDown)fwd-=1;if(k.KeyD)side+=1;if(k.KeyA)side-=1;
 if(k.ArrowLeft)FW.yaw+=1.6*dt;if(k.ArrowRight)FW.yaw-=1.6*dt;
 var m=Math.hypot(fwd,side);if(m>1){fwd/=m;side/=m;}
 var sp=(k.ShiftLeft||k.ShiftRight?3.2:1.6)*dt,sy=Math.sin(FW.yaw),cy=Math.cos(FW.yaw);
 var dx=(sy*fwd-cy*side)*sp,dz=(cy*fwd+sy*side)*sp;
 if(dx||dz){if(fwInside(FW.x+dx,FW.z+dz)||!fwInside(FW.x,FW.z)){FW.x+=dx;FW.z+=dz;}
  else if(fwInside(FW.x+dx,FW.z)){FW.x+=dx;}else if(fwInside(FW.x,FW.z+dz)){FW.z+=dz;}
  FW.walk=(FW.walk||0)+Math.hypot(dx,dz);}
 var nb=fwNearest(tour,FW.x,FW.z);if(nb){FW.y+=(nb.y-FW.y)*Math.min(1,dt*8);FW.arc=nb.arc;}
 var bob=Math.sin((FW.walk||0)*4.2)*0.03;
 var pos=new THREE.Vector3(FW.x,FW.y+1.6+bob,FW.z),cp=Math.cos(FW.pitch);
 var look=new THREE.Vector3(FW.x+sy*cp*10,FW.y+1.6+Math.sin(FW.pitch)*10,FW.z+cy*cp*10);
 return{pos:pos,look:look};};
R.freeAt=function(){return FW&&FW.on?{x:FW.x,y:FW.y,z:FW.z,arc:FW.arc}:null;};
// ---------------------------------------------------------------- mission HUD
// The walk read as a short mission, the way the station walk videos do it
// (owner 2026-12-14: Shinjuku and Umeda clips): the goal top-left with
// the metres left, the floor and the place you are in, a round map that
// turns with you, the "beep" at the ticket gate, which exit and which way
// at the top of the stairs, and an arrival card. Drawn from the route
// itself; nothing here is a photo.
var AREA={
 apia:['アピア','APIA','APIA'],
 sapporoConc:['地下鉄さっぽろ駅','地鐵札幌站','Subway Sapporo Station'],
 chikaho:['チ・カ・ホ','札幌站前大道地下步行空間','Chi-Ka-Ho'],
 odoriSta:['大通駅','大通站','Odori Station'],
 aurora:['オーロラタウン','極光城','Aurora Town'],
 pole:['ポールタウン','北極城','Pole Town'],
 tohoConc:['東豊線さっぽろ駅','東豐線札幌站','Toho Line Sapporo Station'],
 gallery500:['500m美術館','500m美術館','500m Gallery'],
 busConc:['バスセンター前駅','巴士中心前站','Bus Center-mae Station'],
 nishi2:['西2丁目地下歩道','西2丁目地下步道','Nishi 2-chome Underpass']};
function areaName(tag){var a=AREA[tag];if(!a)return null;return{main:T3(a[0],a[1],a[2]),sub:LANG==='en'?'':a[2]};}
var HUD=null;
function hudBuild(){if(HUD)return HUD;
 if(!document.head||!document.body)return null;
 var st=document.createElement('style');
 st.textContent='#ugHud{position:fixed;inset:0;pointer-events:none;z-index:25;font-family:system-ui,-apple-system,"Hiragino Sans",sans-serif;display:none}'+
 '#ugHud .tl{position:absolute;left:10px;top:102px;display:flex;flex-direction:column;gap:6px;align-items:flex-start;max-width:64vw}#ugHud .m{background:rgba(14,17,23,.78);border-left:3px solid #ffd23f;border-radius:6px;padding:5px 10px 6px;color:#fff}'+
 '#ugHud .m .k{font-size:10px;color:#ffd23f;letter-spacing:.04em}#ugHud .m .t{font-size:15px;font-weight:800;line-height:1.25;margin-top:1px}'+
 '#ugHud .m .r{font-size:12px;color:#ffd23f;font-weight:700;margin-top:2px;font-variant-numeric:tabular-nums}'+
 '#ugHud .chip{display:flex;align-items:center;gap:6px;background:rgba(14,17,23,.78);border-radius:5px;padding:3px 9px 3px 3px;color:#fff;font-size:12px;font-weight:700;transition:opacity .4s}'+
 '#ugHud .chip b{background:#ffd23f;color:#111;border-radius:3px;padding:1px 5px;font-size:11px}#ugHud .chip i{font-style:normal;font-weight:500;color:#b9c0cc;font-size:10px;margin-left:2px}'+
 '#ugHud canvas.mm{position:absolute;right:10px;top:222px;width:118px;height:118px;border-radius:10px;box-shadow:0 0 0 1.5px rgba(255,255,255,.6),0 2px 8px rgba(0,0,0,.4);pointer-events:auto;cursor:pointer}'+
 '#ugHud .mmb{position:absolute;right:10px;top:344px;pointer-events:auto;cursor:pointer;background:rgba(14,17,23,.82);color:#fff;font-size:11px;font-weight:700;border-radius:5px;padding:3px 8px;border:1px solid rgba(255,255,255,.35)}'+
 '#ugHud select.go{position:absolute;right:10px;top:372px;pointer-events:auto;max-width:150px;background:rgba(14,17,23,.82);color:#fff;font-size:11px;font-weight:700;border-radius:5px;padding:3px 6px;border:1px solid rgba(255,255,255,.35)}'+
 '#ugMapFull{position:fixed;inset:0;z-index:40;background:rgba(6,8,12,.72);display:none;align-items:center;justify-content:center;font-family:system-ui,-apple-system,"Hiragino Sans",sans-serif}#ugMapFull.on{display:flex}'+
 '#ugMapFull .bx{position:relative;background:#10141c;border-radius:12px;padding:10px;box-shadow:0 6px 30px rgba(0,0,0,.6)}#ugMapFull .hd{color:#fff;font-size:14px;font-weight:800;margin:2px 4px 8px}#ugMapFull .hd i{font-style:normal;color:#b9c0cc;font-weight:500;font-size:11px;margin-left:6px}'+
 '#ugMapFull .ft{display:flex;align-items:center;gap:8px;margin:8px 2px 0;max-width:520px}#ugMapFull .sh{flex:none;background:#ffd23f;color:#111;border:0;border-radius:999px;padding:5px 12px;font-weight:800;font-size:12px;cursor:pointer}#ugMapFull .nt{color:#9aa3b2;font-size:10px;line-height:1.35}'+
 '#ugMapFull .x{position:absolute;right:8px;top:6px;color:#fff;font-size:22px;line-height:1;background:none;border:0;padding:4px 8px;cursor:pointer}#ugMapFull canvas{display:block;border-radius:8px}'+
 '#ugHud .toast{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%) scale(.96);background:rgba(14,17,23,.86);color:#fff;border-radius:999px;padding:8px 18px;font-size:15px;font-weight:800;opacity:0;transition:opacity .25s,transform .25s;white-space:nowrap}'+
 '#ugHud .toast.on{opacity:1;transform:translate(-50%,-50%) scale(1)}#ugHud .toast em{font-style:normal;color:#3ee08a;margin-right:6px}'+
 '#ugHud .clear{position:absolute;left:50%;top:30%;transform:translate(-50%,-50%);text-align:center;color:#fff;opacity:0;transition:opacity .6s;text-shadow:0 2px 10px rgba(0,0,0,.7);width:86vw}'+
 '#ugHud .clear.on{opacity:1}#ugHud .clear .c1{font-size:12px;font-weight:800;color:#3ee08a;letter-spacing:.2em}#ugHud .clear .c2{font-size:22px;font-weight:900;margin-top:4px;line-height:1.3}';
 document.head.appendChild(st);
 var root=document.createElement('div');root.id='ugHud';
 root.innerHTML='<div class="tl"><div class="m"><div class="k"></div><div class="t"></div><div class="r"></div></div><div class="chip"><b></b><span></span></div></div><canvas class="mm" width="236" height="236"></canvas><div class="mmb"></div><div class="toast"></div><div class="clear"><div class="c1"></div><div class="c2"></div></div>';
 var go=document.createElement('select');go.className='go';root.appendChild(go);
 go.addEventListener('change',function(e){e.stopPropagation();var v=parseFloat(go.value);go.selectedIndex=0;if(!isNaN(v)){if(FW&&FW.on)R.freeStop();R.freeStart(v);}});
 document.body.appendChild(root);
 HUD={go:go,root:root,k:root.querySelector('.m .k'),t:root.querySelector('.m .t'),r:root.querySelector('.m .r'),
  chip:root.querySelector('.chip'),fl:root.querySelector('.chip b'),pl:root.querySelector('.chip span'),
  cv:root.querySelector('canvas.mm'),mmb:root.querySelector('.mmb'),toast:root.querySelector('.toast'),clr:root.querySelector('.clear'),
  c1:root.querySelector('.clear .c1'),c2:root.querySelector('.clear .c2'),tour:null,hdg:null,shown:{}};
 HUD.mmb.textContent=T3('全体図','全區圖','Full map');
 function openFull(e){if(e)e.stopPropagation();mapFull(true);}
 HUD.cv.addEventListener('click',openFull);HUD.mmb.addEventListener('click',openFull);
 return HUD;}
function hudToast(H,key,html,ms){if(H.shown[key])return;H.shown[key]=1;H.toast.innerHTML=html;H.toast.classList.add('on');
 clearTimeout(H._tt);H._tt=setTimeout(function(){H.toast.classList.remove('on');},ms||1600);}
function destTitle(d){var n=(window.UG_CFG&&window.UG_CFG.destNames||{})[d.id]||d.name||d.id;return n;}
// ---- station map (構内図): north up, the passages around you with their
// real widths, the exit numbers from the exit list, the floor and north.
// Tap it (or 全体図) for the whole underground on one screen.
function exitNo(code){var m=/^[A-Z]{1,3}(\d+)$/.exec(code||'');return m?m[1]:'';}
function netLines(){var T=R._net;if(!T||!T.N)return [];if(T.L)return T.L;
 T.L=T.E.map(function(e){var a=T.N[e[0]],b=T.N[e[1]];if(!a||!b)return null;return [T.ugW(a),T.ugW(b)];}).filter(Boolean);
 T.XW=T.X.map(function(x){var w=T.ugW([x[0],x[1]]);return {x:w[0],z:w[1],n:exitNo(x[2]),code:x[2]};}).filter(function(x){return x.n;});
 return T.L;}
function drawStation(g,W,Hh,cx,cz,K,ox,oy,tour,head,hdg,big){
 // world (x,z) -> canvas; north (-z) up
 function X(x,z){return [ox+(x-cx)*K,oy+(z-cz)*K];}
 g.fillStyle='#141a23';g.fillRect(0,0,W,Hh);
 var T=R._net,L=netLines();g.lineCap='round';g.lineJoin='round';
 // other passages (data: the passage network), ~9 m wide
 g.strokeStyle=big?'#4a5666':'#3a4452';g.lineWidth=Math.max(big?6:3,9*K);
 L.forEach(function(l){var a=X(l[0][0],l[0][1]),b=X(l[1][0],l[1][1]);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();});
 // this route's passage at its real width
 var C=R._corr;if(C&&C.pts&&C.ugW){g.fillStyle='#4d5868';
  for(var i=1;i<C.pts.length;i++){var a0=C.pts[i-1],b0=C.pts[i],dx=b0[0]-a0[0],dz=b0[1]-a0[1],ln=Math.hypot(dx,dz)||1,nx=-dz/ln,nz=dx/ln;
   var w0=C.halfW[i-1],w1=C.halfW[i];
   var q=[[a0[0]+nx*w0,a0[1]+nz*w0],[b0[0]+nx*w1,b0[1]+nz*w1],[b0[0]-nx*w1,b0[1]-nz*w1],[a0[0]-nx*w0,a0[1]-nz*w0]].map(function(p){var w=C.ugW(p);return X(w[0],w[1]);});
   g.beginPath();g.moveTo(q[0][0],q[0][1]);for(var k=1;k<4;k++)g.lineTo(q[k][0],q[k][1]);g.closePath();g.fill();}}
 // the route: walked grey, ahead yellow
 var p=tour.path,Ls=tour.lens,cut=Math.min(tour.arc||0,tour.total);
 [[0,cut,'rgba(170,178,190,.85)',big?4:5],[cut,tour.total,'#ffd23f',big?5:6]].forEach(function(sg){
  g.strokeStyle=sg[2];g.lineWidth=sg[3];g.beginPath();var st=false;
  var s0=onPath(tour,sg[0]),q0=X(s0.x,s0.z);g.moveTo(q0[0],q0[1]);
  for(var i=0;i<p.length;i++){if(Ls[i]<=sg[0]||Ls[i]>=sg[1])continue;var q=X(p[i].x,p[i].z);g.lineTo(q[0],q[1]);st=true;}
  var e0=onPath(tour,sg[1]),q1=X(e0.x,e0.z);g.lineTo(q1[0],q1[1]);g.stroke();});
 // exit numbers (from the exit list); ours in yellow
 var mine=R.exitPlan&&R.exitPlan.code,fs=big?11:17;
 g.font='bold '+fs+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
 (T&&T.XW||[]).forEach(function(x){var q=X(x.x,x.z);if(q[0]<-10||q[1]<-10||q[0]>W+10||q[1]>Hh+10)return;
  var me=x.code===mine,tw=g.measureText(x.n).width+(big?6:9),th=fs+(big?4:5);
  g.fillStyle=me?'#ffd23f':'#e8ecf2';g.fillRect(q[0]-tw/2,q[1]-th/2,tw,th);
  g.fillStyle=me?'#111':'#1b2a3a';g.fillText(x.n,q[0],q[1]+1);});
 var go=p[p.length-1],gq=X(go.x,go.z);g.fillStyle='#ff4a3a';g.beginPath();g.arc(gq[0],gq[1],big?5:8,0,7);g.fill();
 // you: arrow pointing the way you face
 var yq=X(head.x,head.z),s=big?0.6:1;g.save();g.translate(yq[0],yq[1]);g.rotate(hdg);
 g.fillStyle='rgba(255,210,63,.22)';g.beginPath();g.moveTo(0,0);g.arc(0,0,34*s,-Math.PI/2-0.5,-Math.PI/2+0.5);g.closePath();g.fill();
 g.fillStyle='#fff';g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=2;g.beginPath();g.moveTo(0,-15*s);g.lineTo(10*s,11*s);g.lineTo(0,5*s);g.lineTo(-10*s,11*s);g.closePath();g.fill();g.stroke();g.restore();}
function hudMap(H,tour,head,fl){
 var g=H.cv.getContext('2d'),W=236,K=1.5; // canvas px per metre: about 80 m across
 var fa=R._fwState&&R._fwState(),h;
 if(fa&&fa.on)h=Math.atan2(Math.sin(fa.yaw),-Math.cos(fa.yaw));
 else{var ahead=onPath(tour,Math.min(tour.total,tour.arc+4)),back=onPath(tour,Math.max(0,tour.arc-4));
  var dx=ahead.x-back.x,dz=ahead.z-back.z;h=Math.hypot(dx,dz)>0.5?Math.atan2(dx,-dz):(H.hdg||0);}
 if(H.hdg===null)H.hdg=h;var dh=h-H.hdg;while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;H.hdg+=dh*0.15;
 drawStation(g,W,W,head.x,head.z,K,W/2,W/2,tour,head,H.hdg,false);
 // floor and north
 g.font='bold 18px system-ui,sans-serif';g.textBaseline='alphabetic';g.textAlign='left';
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(6,W-30,(g.measureText(fl||'B1').width)+14,24);g.fillStyle='#ffd23f';g.fillText(fl||'B1',13,W-12);
 g.textAlign='right';g.fillStyle='#fff';g.fillText(T3('北↑','北↑','N↑'),W-9,W-12);
 H.mapTour=tour;H.mapHead=head;H.mapFl=fl;
 if(MF&&MF.on)mapFull(true);}
var MF=null;
// Share the route: the same page opens on the same start and hotel.
function shareRoute(btn){var tour=HUD&&HUD.mapTour,d=tour&&tour.dest;if(!d)return;
 var sb=document.querySelector('[data-start].on'),from=sb&&sb.dataset.start;
 var url=location.origin+location.pathname+'?'+(from?'from='+encodeURIComponent(from)+'&':'')+'to='+encodeURIComponent(d.id);
 var title=T3(destTitle(d)+'への地下ルート','前往 '+destTitle(d)+' 的地下路線','Underground route to '+destTitle(d));
 function done(){var o=btn.textContent;btn.textContent=T3('リンクをコピーしました','已複製連結','Link copied');setTimeout(function(){btn.textContent=o;},1800);}
 if(navigator.share){navigator.share({title:title,url:url}).catch(function(){});return;}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(done,function(){prompt('URL',url);});return;}
 prompt('URL',url);}
function mapFull(on){
 if(!MF){if(!document.body)return;var d=document.createElement('div');d.id='ugMapFull';
  d.innerHTML='<div class="bx"><div class="hd"></div><button class="x" aria-label="close">×</button><canvas></canvas><div class="ft"><button class="sh"></button><span class="nt"></span></div></div>';
  document.body.appendChild(d);MF={d:d,cv:d.querySelector('canvas'),hd:d.querySelector('.hd'),on:false};
  var sh=d.querySelector('.sh');sh.textContent=T3('経路を共有','分享路線','Share this route');
  sh.addEventListener('click',function(e){e.stopPropagation();shareRoute(sh);});
  d.querySelector('.nt').textContent=T3('公式の構内図などをもとにした再現です。現地では駅の案内表示に従ってください。','依官方站內圖等資料重現。現場請依車站指標行走。','Rebuilt from official station maps. On site, follow the station signs.');
  d.addEventListener('click',function(e){if(e.target===d||e.target.className==='x')mapFull(false);});}
 MF.on=on;MF.d.classList.toggle('on',on);if(!on)return;
 var H=HUD,tour=H&&H.mapTour;if(!tour)return;
 var T=R._net;netLines();
 var xs=[],zs=[];(T&&T.L||[]).forEach(function(l){xs.push(l[0][0],l[1][0]);zs.push(l[0][1],l[1][1]);});
 tour.path.forEach(function(q){xs.push(q.x);zs.push(q.z);});
 var x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs),z0=Math.min.apply(null,zs),z1=Math.max.apply(null,zs);
 var vw=Math.min(innerWidth-40,520),vh=Math.min(innerHeight-110,760),K=Math.min(vw/(x1-x0+60),vh/(z1-z0+60));
 var W=Math.round((x1-x0+60)*K),Hh=Math.round((z1-z0+60)*K),dpr=Math.min(2,window.devicePixelRatio||1);
 if(MF.cv.width!==W*dpr||MF.cv.height!==Hh*dpr){MF.cv.width=W*dpr;MF.cv.height=Hh*dpr;MF.cv.style.width=W+'px';MF.cv.style.height=Hh+'px';}
 var g=MF.cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
 drawStation(g,W,Hh,(x0+x1)/2,(z0+z1)/2,K,W/2,Hh/2,tour,H.mapHead,H.hdg||0,true);
 g.font='bold 12px system-ui,sans-serif';g.textAlign='right';g.textBaseline='alphabetic';g.fillStyle='#fff';g.fillText(T3('北↑','北↑','N↑'),W-8,Hh-8);
 MF.hd.innerHTML=T3('全体図','全區圖','Full map')+'<i>'+(H.mapFl||'B1')+' · '+T3('黄色＝これから歩く道　□＝出口番号','黃色＝接下來的路　□＝出口編號','yellow = your way, □ = exit numbers')+'</i>';}
// "Jump to a place" along this route: where each area starts, the exit
// stairs and the top. Picking one starts the free walk there.
function goList(H,tour){var g=H.go;g.innerHTML='';
 function add(lb,arc){var o=document.createElement('option');o.textContent=lb;o.value=arc===null?'':String(Math.round(arc*10)/10);g.appendChild(o);}
 add(T3('地点へ移動','移動到地點','Jump to'),null);
 var A=R._area,U=tour.underLen||tour.total,last=null,n=0;
 if(A)for(var a=0;a<U;a+=4){var h=onPath(tour,a);if(h.y>-1.2)continue;var bd=1e9,tg=null;
  for(var i=0;i<A.p.length;i+=2){var d=Math.hypot(A.p[i][0]-h.x,A.p[i][1]-h.z);if(d<bd){bd=d;tg=A.t[i];}}
  var an=areaName(tg);if(an&&tg!==last){last=tg;add(an.main,a);n++;}}
 if(n===0)add(T3('地下通路','地下通道','Underground'),Math.min(U,6));
 var P=R.exitPlan;
 if(tour.ugrExit&&P){var nm=P.num?T3(P.num+'番出口',P.num+'號出口','Exit '+P.num):T3('出口','出口','Exit');
  add(T3(nm+'の階段',nm+'的樓梯',nm+' stairs'),Math.max(0,tour.underLen-4));
  if(tour.exitArc)add(T3(nm+'を出た所','走出'+nm,'Top of '+nm),tour.exitArc+1);}
 g.style.display=g.options.length>2?'':'none';}
R.hud=function(tour){
 var H=hudBuild();if(!H)return;
 var on=!!(tour&&tour.path&&tour.phase!=='overview'&&(tour.phase!=='approach'||tour.atGate));
 if(!on){if(H.root.style.display!=='none'){H.root.style.display='none';H.clr.classList.remove('on');}H.tour=null;return;}
 if(H.tour!==tour){H.tour=tour;H.hdg=null;H.shown={};H.clr.classList.remove('on');H.toast.classList.remove('on');
  var nm=destTitle(tour.dest);
  H.k.textContent=T3('札幌地下ミッション','札幌地下任務','Sapporo Underground Mission');
  H.t.textContent=T3(nm+'へ行け','前往 '+nm,'Get to '+nm);goList(H,tour);}
 // ?freeAt=<node name or metres>: open free walk there (for checking a part
 // in screenshots, e.g. ?from=sapporo&to=stream&freeAt=k3)
 if(qp.get('freeAt')&&!R._freeAtDone&&tour.path&&R._space){R._freeAtDone=1;var fa=qp.get('freeAt'),arc0=parseFloat(fa);
  if(isNaN(arc0)&&R._net&&R._net.N&&R._net.N[fa]&&R._net.ugW){var w=R._net.ugW(R._net.N[fa]),bd=1e9;arc0=0;
   for(var s0=0;s0<tour.total;s0+=2){var q=onPath(tour,s0),d=Math.hypot(q.x-w[0],q.z-w[1]);if(d<bd){bd=d;arc0=s0;}}}
  if(!isNaN(arc0))setTimeout(function(){R.freeStart(Math.max(0,arc0-(parseFloat(qp.get('back'))||12)));},300);}
 H.root.style.display='block';
 var fa=R.freeAt&&R.freeAt(),arc=fa?fa.arc:(tour.arc||0),head=fa?new THREE.Vector3(fa.x,fa.y,fa.z):onPath(tour,arc);
 var left=Math.max(0,Math.round((tour.total-arc)/10)*10);
 H.r.textContent=T3('残り '+left+'m','剩餘 '+left+'m',left+' m to go');
 // floor and place
 var fl,pl,sub='',P=R.exitPlan;
 var onStairs=tour.ugrExit&&arc>tour.underLen-1&&arc<tour.exitArc;
 if(onStairs&&P){fl=T3('階段','樓梯','STAIRS');pl=T3((P.num?P.num+'番出口':P.name||'出口'),(P.num?P.num+'號出口':'出口'),'Exit '+(P.num||''));}
 else if(head.y>-1.2){fl=tour.phase==='approach'||arc<tour.underLen*0.5?'1F':T3('地上','地面','STREET');
  pl=fl==='1F'?T3('JR札幌駅','JR札幌站','JR Sapporo Station'):T3('歩道','人行道','Sidewalk');}
 else{fl='B1';var A=R._area,best=null;
  if(A){var bd=1e9;for(var i=0;i<A.p.length;i+=2){var d=Math.hypot(A.p[i][0]-head.x,A.p[i][1]-head.z);if(d<bd){bd=d;best=A.t[i];}}}
  if(tour.phase==='approach'&&tour.gate){best=null;pl=T3('改札','剪票口','Ticket gates');}
  var an=areaName(best);if(an){pl=an.main;sub=an.sub;}else if(!pl)pl=T3('地下通路','地下通道','Underground');}
 H.fl.textContent=fl;H.pl.innerHTML='';H.pl.textContent=pl;if(sub){var it=document.createElement('i');it.textContent=sub;H.pl.appendChild(it);}
 hudMap(H,tour,head,fl);
 if(qp.get('fullmap')==='1'&&!MF)mapFull(true);
 // (the 「ピッ 読み取り完了」 card at the ticket gate was removed 2026-12-16 at アニキ's request)
 // at the foot of the stairs: which exit, and which way at the top
 if(tour.ugrExit&&P&&arc>tour.underLen-3&&arc<tour.exitArc){
  var tw=TURN_TXT[R._turnDir]||'';
  hudToast(H,'exit',T3((P.num?P.num+'番出口':'出口')+'へ上がる','走上'+(P.num?P.num+'號':'')+'出口','Up exit '+(P.num||''))+(tw?'　<span style="color:#ffd23f">'+tw+'</span>':''),2600);}
 if(tour.phase==='arrival'&&!H.shown.clear){H.shown.clear=1;
  H.c1.textContent=T3('到着','抵達','ARRIVED');H.c2.textContent=destTitle(tour.dest);H.clr.classList.add('on');}};
// The panel at the bottom steps back while the sign or the gate is the
// thing to see (the ticket gate walk-through, and the exit stairs)
R.uiFocus=function(tour){
 try{R.hud(tour);}catch(e){if(window.console)console.warn('hud',e);}
 var on=!!(tour&&((tour.phase==='approach'&&tour.gate&&tour.atGate)||tour._ugrFocus));
 if(tour)tour._ugrFocus=0;
 if(R._uiOn===on)return;R._uiOn=on;
 var el=document.getElementById('panel');if(!el)return;
 el.style.transition='opacity .6s ease';el.style.opacity=on?'0.2':'';};
R.eyeCam=function(tour,arc,backDist,lookUp,tourPoint){
 if(!tour||!tour._ugrB||arc>tour._ugrB.length-1)return null;
 var bk=Math.min(backDist,backAt(tour,arc));
 var pos=onPath(tour,arc-bk);pos.y+=1.4;
 var head=tourPoint(arc),ahead=tourPoint(Math.min(tour.total,arc+9)),look=head.pos.clone();
 look.x+=(ahead.pos.x-head.pos.x)*0.6;look.z+=(ahead.pos.z-head.pos.z)*0.6;
 look.y=head.pos.y+(lookUp===undefined?1.1:lookUp);
 // (アニキ 2026-12-16 「地上に出る前に曲がったりするの直せる？」) from the
 // stair foot until the eye is out on the street, look straight along the
 // stairs: the 9 m look-ahead used to swing the view round the corner
 // at the top while still climbing. The turn comes after, on the street.
 var Xs=R._xGaze;if(XFIX&&tour.ugrExit&&Xs&&Xs.sd){var u0=tour.underLen,e0=tour.exitArc;
  var ws=sm(u0-6,u0-1,arc)*(1-sm(e0+1.5,e0+6,arc));
  if(ws>0){look.x+=(head.pos.x+Xs.sd[0]*5.4-look.x)*ws;look.z+=(head.pos.z+Xs.sd[1]*5.4-look.z)*ws;}}
 R._gaze(tour,arc,look);
 // still under the exit roof: look out of the front (not round the corner
 // into the glass side), already leaning toward the side the walk turns
 if(R._shelterIn&&R._shelterIn(pos.x,pos.z)){look.x=head.pos.x;look.z=head.pos.z;
  var X=R._xGaze;if(X&&X.dw&&X.side){var e=tour.exitArc,wt=XFIX?sm(e+1.5,e+5,arc):sm(e-2.5,e+0.5,arc);
   look.x+=X.dw[0]*6+X.side[0]*3*wt;look.z+=X.dw[1]*6+X.side[1]*3*wt;}}
 return{pos:pos,look:look};};
R.exitCam=function(tour,arc,xe,tourPoint){
 var c=R.eyeCam(tour,arc,6,1.2,tourPoint);if(!c)return null;
 // a small step with each tread while climbing
 if(arc>tour.underLen)c.pos.y+=0.035*Math.abs(Math.sin((arc-tour.underLen)/STEP_T*Math.PI));
 tour.ugrOut=xe>0.72;tour.ugrCamLow=c.pos.y<0.2;
 return{cam:c,corr:1,fov:58};};
R.surfCam=function(tour,arc,tourPoint,obl){
 var k=Math.max(0,Math.min(1,(arc-tour.exitArc-10)/30));k=k*k*(3-2*k);
 var c=R.eyeCam(tour,arc,6,1.2,tourPoint);
 tour.ugrOut=true;
 if(!c){tour.ugrCamLow=false;return null;}
 var cam={pos:c.pos.clone().lerp(obl.pos,k),look:c.look.clone().lerp(obl.look,k)};
 tour.ugrCamLow=cam.pos.y<0.2;
 return{cam:cam,corr:0.6*(1-k),fov:58-6*k};};
// ---------------------------------------------------------------- city look
// (2026-12-15, owner: 「なんであんなリアルに出来ないのか」「両方やれ」)
// Street-level city seen from the air: every building wall gets a facade
// type of its own (glass curtain wall, punched windows, ribbon windows,
// vertical strips) drawn by the shader, glass reflects the sky and the
// sun, distance fades into the real sky colour (aerial haze), the winter
// sun runs low across the south, and buildings throw long shadows on the
// ground. No photos and no image files: everything is computed.
// ?city=0 turns this part off (before/after on the same page).
var CITY_ON=qp.get('city')!=='0';
// Real wall colours of single buildings (Muse research, each row checked by
// Claude against its source photo before it goes in; data-muse/building_colors.csv
// on muse-data). rect = PLATEAU roof outline: centre x,z, half width, half depth,
// angle (rad), from the OpenStreetMap footprint; top = PLATEAU height; win = facade type (0.1 glass, 0.45 punched,
// 0.75 ribbon/balcony, 0.9 vertical strips; set from the photo). Max 48.
// Rows 21-44: Muse's building_colors_2 (2026-12-16), each photo checked by Claude; colours sampled from the
// photo's wall (a blue cast from shade under the sky taken out); rows whose spot, height or photo did not match were left out (創世スクエア too: it is drawn by hand).
// All 20 rows checked against Muse's photos in Notion 2026-12-16 (Claude).
var BLD_REAL=[
 {n:1,name:'シティタワー札幌大通',rect:[626.2,-391.8,15.2,15.1,2.951],top:136,col:0xdbdee5,win:0.75},
 {n:2,name:'クリスタルタワー',rect:[-488.1,123.0,10.3,13.3,1.387],top:68,col:0x114782,win:0.1},
 {n:3,name:'グランドタワー札幌',rect:[644.2,60.5,10.0,12.7,1.4],top:93,col:0xcacec6,win:0.75},
 {n:4,name:'ラフィネタワー札幌南3条',rect:[710.2,38.5,16.1,12.5,-0.183],top:101,col:0xf6f0e3,win:0.75},
 {n:5,name:'北海道警察本部庁舎',rect:[-476.0,-461.4,30.6,18.7,-1.762],top:89,col:0xcdcac5,win:0.9},
 {n:6,name:'クルーザーバレータワーS2',rect:[-531.5,214.2,16.2,12.5,-0.176],top:77,col:0xf1ece6,win:0.75},
 {n:7,name:'ホテルフォルツァ札幌駅前',rect:[72.9,-711.3,9.3,18.0,-1.766],top:70,col:0xc7cede,win:0.9},
 {n:8,name:'AMS TOWER 南6条',rect:[383.1,567.9,9.3,8.8,-1.761],top:64,col:0xe6eaec,win:0.75},
 {n:9,name:'アパタワーズ札幌大通公園',rect:[-596.3,427.7,44.1,35.6,2.956],top:63,col:0xb39d90,win:0.75},
 {n:10,name:'レジデンスタワー大通公園',rect:[-659.1,-114.6,13.5,8.9,1.392],top:64,col:0xf1edea,win:0.75},
 {n:11,name:'桂和大通ビル51',rect:[87.9,-104.1,24.2,8.8,-1.767],top:67,col:0x658bc4,win:0.1},
 {n:12,name:'シティハウス大通西7丁目',rect:[-461.3,11.8,7.5,12.5,1.399],top:55,col:0x3c3e41,win:0.75},
 {n:13,name:'シティハウス札幌大通東',rect:[680.4,-538.3,19.5,15.2,1.388],top:48,col:0x65413a,win:0.75},
 {n:14,name:'パークホームズ札幌大通東',rect:[716.7,-304.2,23.0,17.9,2.959],top:47,col:0xe6e6e6,win:0.75},
 {n:15,name:'エッジウォーターテラス',rect:[730.9,484.8,21.4,17.4,2.221],top:47,col:0xe3e1e2,win:0.75},
 {n:16,name:'シティハウス道庁前',rect:[-579.0,-598.9,12.4,24.3,2.953],top:44,col:0x64777e,win:0.75},
 {n:17,name:'大通シティハウス',rect:[676.6,-140.4,9.7,23.8,1.381],top:46,col:0xd9c8ae,win:0.75},
 {n:18,name:'リビオ札幌大通',rect:[773.3,19.5,15.5,11.4,-0.169],top:47,col:0xc2c4b9,win:0.75},
 {n:19,name:'レジディア南一条',rect:[535.9,-121.7,14.7,10.6,1.379],top:46,col:0x32405a,win:0.75},
 {n:20,name:'シティコート北1条',rect:[482.0,-534.4,13.4,14.0,2.948],top:46,col:0xcfced4,win:0.75},
 {n:21,name:'ファインシティ札幌 ザ・タワー大通公園',rect:[-429.3,114.0,11.5,10.2,2.953],top:99,col:0x394751,win:0.75},
 {n:22,name:'北洋大通センター',rect:[44.4,-266.9,33.5,35.7,1.388],top:97,col:0xdce4e3,win:0.75},
 {n:23,name:'ザ・ライオンズ大通公園タワー',rect:[-793.4,-89.5,16.9,11.5,2.957],top:95,col:0xdbd7cc,win:0.75},
 {n:24,name:'札幌フコク生命越山ビル',rect:[-25.9,-566.4,22.6,20.8,2.967],top:60,col:0xa7a8ae,win:0.45},
 {n:25,name:'D-LIFEPLACE札幌',rect:[-131.8,-692.3,22.2,13.1,2.951],top:58,col:0xabb4b5,win:0.9},
 {n:26,name:'レジディア大通西',rect:[-543.7,-159.5,15.6,12.2,-0.174],top:44,col:0xa9a9a9,win:0.75},
 {n:27,name:'レジディア北二条イースト',rect:[578.7,-599.2,13.5,8.9,2.953],top:46,col:0x8b6c4d,win:0.75},
 {n:28,name:'ラ・クラッセ札幌ステーションプレイス',rect:[587.1,-693.3,10.4,7.1,-0.183],top:47,col:0xbd9779,win:0.45},
 {n:29,name:'ライオンズ大通公園ステーションレジデンス',rect:[-812.8,70.7,10.5,8.2,2.965],top:45,col:0xe8e6e0,win:0.75},
 {n:30,name:'ライオンズ札幌大通グランフォート',rect:[715.0,100.0,8.3,14.0,-1.76],top:47,col:0x9499aa,win:0.75},
 {n:31,name:'ユニーブル大通アルファスクエア',rect:[677.2,-76.9,10.4,10.5,2.962],top:46,col:0x999999,win:0.75},
 {n:32,name:'ブランズ大通公園',rect:[-747.5,-113.1,9.7,18.0,2.959],top:45,col:0xc6c9cb,win:0.75},
 {n:33,name:'ドエル札幌アクシア',rect:[532.4,-646.2,9.2,8.4,1.381],top:46,col:0xeef0f0,win:0.75},
 {n:34,name:'ディークラディア大通',rect:[685.6,-174.6,14.8,6.6,-1.761],top:46,col:0x4a4644,win:0.75},
 {n:35,name:'クレジデンス札幌・南4条',rect:[662.5,171.2,12.7,10.8,-1.755],top:46,col:0xafafaf,win:0.75},
 {n:36,name:'クレアシティ大通公園',rect:[-531.9,-127.8,6.1,9.9,-1.743],top:44,col:0xbbbec0,win:0.75},
 {n:37,name:'クリオ大通ラ・モード',rect:[-512.2,-304.4,13.3,9.2,-0.183],top:45,col:0xa7a7a3,win:0.75},
 {n:38,name:'アルファタワー札幌南4条',rect:[805.9,168.1,14.8,8.6,-0.197],top:47,col:0xdbdddd,win:0.75},
 {n:39,name:'札幌ビオス館',rect:[828.8,321.2,17.3,17.5,1.395],top:43,col:0xd9d6cf,win:0.75},
 {n:40,name:'リビオ札幌時計台通り',rect:[542.0,-465.1,10.9,8.5,-1.746],top:45,col:0xc2c3c3,win:0.75},
 {n:41,name:'ラ・クラッセ札幌大通サウスシティ',rect:[-473.6,446.8,5.2,12.8,-1.725],top:48,col:0xa59897,win:0.75},
 {n:42,name:'ライオンズ札幌中央レガシア',rect:[599.2,-625.8,19.2,9.3,1.39],top:47,col:0xc0b7b9,win:0.75},
 {n:43,name:'ブランズ札幌大通',rect:[476.7,-585.1,12.9,8.6,-1.754],top:46,col:0xc1cbcc,win:0.75},
 {n:44,name:'デュオヒルズ札幌Mid',rect:[629.9,238.4,11.0,9.6,-0.181],top:47,col:0x989195,win:0.75}
];
var CU=null; // uniforms shared by every building material (one update per frame)
function cityUniforms(){
 if(CU)return CU;var V=THREE.Vector3,C=THREE.Color;
 CU={uSun:{value:new V(0.3,0.4,0.8).normalize()},uSunCol:{value:new C(0.8,0.7,0.6)},
  uSkyTop:{value:new C(0x6f9fd8)},uSkyMid:{value:new C(0xa8c4e4)},uSkyLow:{value:new C(0xd8e2ee)},
  uHemiS:{value:new C(0.5,0.55,0.6)},uHemiG:{value:new C(0.2,0.2,0.25)},
  uFogCol:{value:new C(0xa8c4e4)},uNight:{value:0},uHaze:{value:0.75},uHazeD:{value:2300},
  uHG:{value:null},uHGB:{value:new THREE.Vector4(0,0,1,1)},uHOn:{value:0},uPaint:{value:qp.get('paint')==='0'?0:1},uNL:{value:qp.get('nightLit')==='0'?0:1},
  uBR:{value:[]},uBC:{value:[]},uBN:{value:0}};
 // two vec4 per building (uniform room on phones): uBR = centre x,z, half w,d;
 // uBC = top + red, win*100 + green, blue, angle (top/win in the whole part, colour in the fraction)
 for(var bi=0;bi<48;bi++){var e=BLD_REAL[bi],c=new C(e?e.col:0);
  CU.uBR.value.push(e?new THREE.Vector4(e.rect[0],e.rect[1],e.rect[2],e.rect[3]):new THREE.Vector4());
  CU.uBC.value.push(new THREE.Vector4((e?Math.round(e.top):0)+c.r*0.92*0.999,(e?Math.round(e.win*100):0)+c.g*0.92*0.999,c.b*0.92,e?e.rect[4]:0));}
 CU.uBN.value=Math.min(48,BLD_REAL.length);
 return CU;}
var CITY_FRAG=[
 'precision highp float;',
 'uniform float uOpacity;uniform float uRoof;uniform float uDetail;uniform float uFogNear;uniform float uFogFar;uniform vec4 uHotel;uniform vec4 uZones[79];',
 'uniform vec3 uSun;uniform vec3 uSunCol;uniform vec3 uSkyTop;uniform vec3 uSkyMid;uniform vec3 uSkyLow;uniform vec3 uHemiS;uniform vec3 uHemiG;uniform vec3 uFogCol;',
 'uniform float uNight;uniform float uHaze;uniform float uHazeD;uniform sampler2D uHG;uniform vec4 uHGB;uniform float uHOn;uniform float uPaint;uniform float uNL;uniform vec4 uBR[48];uniform vec4 uBC[48];uniform float uBN;',
 'varying vec3 vW;varying vec3 vC;varying float vDepth;',
 'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
 'vec3 sky(vec3 d){float h=d.y;return h>0.16?mix(uSkyMid,uSkyTop,smoothstep(0.16,0.62,h)):mix(uSkyLow*0.85,uSkyMid,smoothstep(-0.25,0.16,h));}',
 // wall colours seen in central Sapporo (a general palette, not the real colour of each building):
 // low = tile/brick/concrete shop & office blocks, mid = office/hotel, high = glass towers
 'vec3 palL(int i){if(i==0)return vec3(0.80,0.72,0.60);if(i==1)return vec3(0.55,0.40,0.30);if(i==2)return vec3(0.42,0.32,0.26);if(i==3)return vec3(0.87,0.83,0.74);',
 ' if(i==4)return vec3(0.64,0.62,0.58);if(i==5)return vec3(0.90,0.90,0.88);if(i==6)return vec3(0.60,0.36,0.27);return vec3(0.72,0.72,0.70);}',
 'vec3 palM(int i){if(i==0)return vec3(0.66,0.67,0.68);if(i==1)return vec3(0.82,0.76,0.66);if(i==2)return vec3(0.89,0.89,0.88);if(i==3)return vec3(0.52,0.42,0.34);',
 ' if(i==4)return vec3(0.55,0.60,0.66);if(i==5)return vec3(0.74,0.66,0.56);return vec3(0.46,0.47,0.50);}',
 'vec3 palH(int i){if(i==0)return vec3(0.30,0.44,0.48);if(i==1)return vec3(0.28,0.31,0.36);if(i==2)return vec3(0.76,0.79,0.82);if(i==3)return vec3(0.88,0.88,0.87);return vec3(0.40,0.52,0.62);}',
 'vec3 glow(vec3 d){float c=max(dot(d,uSun),0.0);return uSunCol*vec3(1.0,0.86,0.66)*(pow(c,5.0)*0.50+pow(c,48.0)*0.9);}',
 'void main(){',
 ' if(uHotel.z>0.5&&vW.y<uHotel.w+2.0&&distance(vW.xz,uHotel.xy)<uHotel.z)discard;',
 ' float plx=0.9831*vW.x-0.1830*(vW.z+176.0);',
 ' float plz=0.1830*vW.x+0.9831*(vW.z+176.0);',
 ' if(plx>-1190.0&&plx<322.0&&abs(plz)<37.0)discard;',
 ' for(int zi=0;zi<79;zi++){vec4 zn=uZones[zi];',
 '  if(vW.y<zn.w+2.0&&distance(vW.xz,zn.xy)<zn.z)discard;}',
 ' vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));',
 ' vec3 V=normalize(cameraPosition-vW);',
 ' if(dot(n,V)<0.0)n=-n;',
 ' vec3 base=clamp((vC-0.55)*1.55+0.60,0.05,1.0);',
 ' vec3 qc=floor(vC*24.0+0.5);float bid=hash(qc.xy*1.731+vec2(qc.z*0.917,qc.x*0.311));',
 ' vec2 hp=vW.xz-(uRoof>0.5?vec2(0.0):normalize(n.xz+vec2(0.0001))*2.5);',   // a point just inside the wall
 ' float hgt=uHOn>0.5?texture2D(uHG,(hp-uHGB.xy)/uHGB.zw).r*255.0:24.0;',  // building height (m) from the street-level height grid
 ' if(hgt<3.0)hgt=24.0;',
 ' float b2=fract(bid*13.37),b3=fract(bid*29.71);',
 ' vec3 paint=hgt<25.0?palL(int(b2*8.0)):(hgt<60.0?palM(int(b2*7.0)):palH(int(b2*5.0)));',
 ' paint*=0.92+0.16*b3;',
 ' base=mix(base,paint,uPaint);',
 ' float ovT=-1.0;',
 ' for(int i=0;i<48;i++){if(float(i)>=uBN)break;vec4 r=uBR[i];vec2 d=vW.xz-r.xy;if(dot(d,d)<(r.z+2.0)*(r.z+2.0)+(r.w+2.0)*(r.w+2.0)){vec4 bc=uBC[i];float ca=cos(bc.w),sa=sin(bc.w);vec2 q=vec2(d.x*ca+d.y*sa,-d.x*sa+d.y*ca);float tp=floor(bc.x);if(abs(q.x)<r.z+1.5&&abs(q.y)<r.w+1.5&&vW.y<tp+3.0){float wn=floor(bc.y);base=mix(base,vec3((bc.x-tp)/0.999,(bc.y-wn)/0.999,bc.z),uPaint);ovT=wn*0.01;}}}',          // one id per building (its colour)
 ' float dif=max(dot(n,uSun),0.0);',
 ' vec3 amb0=mix(uHemiG,uHemiS,n.y*0.5+0.5);',
 ' vec3 amb=amb0*vec3(0.92,0.97,1.08);',
 ' vec3 light=amb*0.70+uHemiS*0.14*(1.0-n.y)+uSunCol*vec3(1.0,0.88,0.72)*dif*1.35;',
 ' vec3 col;vec3 em=vec3(0.0);',
 ' if(uRoof>0.5){',
 '  float rp=hash(floor(vW.xz/7.0));',
 '  vec3 roof=mix(base*0.55,vec3(0.16,0.18,0.22),0.45);',
 '  vec3 snow=mix(vec3(0.84,0.88,0.94),vec3(0.94,0.95,0.98),rp);',
 '  col=mix(roof,snow,0.66);',
 '  if(rp>0.93)col*=0.55;',
 '  col*=light+0.30+0.25*uNight;',
 ' }else{',
 '  vec2 tang=normalize(vec2(-n.z,n.x)+vec2(0.0001));',
 '  float u=dot(vW.xz,tang);',
 '  float plane=dot(vW.xz,normalize(n.xz+vec2(0.0001)));',
 '  float t=(ovT>=0.0&&uPaint>0.5)?ovT:uPaint>0.5?(hgt>=60.0?bid*0.62:(hgt>=25.0?0.12+bid*0.88:0.24+bid*0.76)):bid;',
 '  float floorH=3.3+0.9*fract(bid*7.31);',
 '  float colW=t<0.30?2.6+0.8*fract(bid*3.7):(t<0.65?3.2+1.8*fract(bid*5.3):(t<0.85?1.8:2.4+0.8*fract(bid*9.1)));',
 '  float fy=vW.y/floorH,fx=u/colW;',
 '  vec2 cell=vec2(floor(fx),floor(fy));vec2 f=fract(vec2(fx,fy));',
 '  float px=max(fwidth(fx),fwidth(fy));',
 '  float det=(1.0-smoothstep(0.30,0.75,px))*(1.0-smoothstep(1700.0,3000.0,vDepth))*uDetail;', // far / tiny: average, no shimmer
 '  vec3 wall=base;',
 '  if(t>=0.30&&t<0.65)wall=mix(base,vec3(0.74,0.70,0.64),0.25);',       // tile / concrete
 '  wall*=0.95+0.05*hash(vec2(floor(u/1.2),bid*17.0));',                     // weathering streaks
 '  wall*=0.78+0.22*smoothstep(0.0,12.0,vW.y);',                         // ground dirt / shade
 '  vec3 R=reflect(-V,n);',
 '  float fres=0.06+0.94*pow(1.0-max(dot(n,V),0.0),4.0);',
 '  float spec=pow(max(dot(R,uSun),0.0),70.0);',
 '  vec3 tint=t<0.30?mix(vec3(0.08,0.14,0.17),vec3(0.12,0.18,0.24),fract(bid*11.0)):vec3(0.07,0.09,0.11);',
 '  vec3 glass=tint*(amb*0.9+0.15)+(sky(R)+glow(R))*(0.30+0.70*fres)*(t<0.30?1.0:0.75)*(1.0-0.55*uNight)+uSunCol*spec*1.6;',
 '  float h=hash(cell+vec2(floor(plane*0.37),floor(plane*0.11)));',
 '  float flr=hash(vec2(cell.y*0.71+floor(plane*0.37),bid*31.0));',
 '  float litP=mix(0.02,mix(0.34,flr<0.45?0.85:0.22,uNL),uNight);',
 '  vec3 lit=mix(vec3(1.0,0.80,0.55),vec3(1.0,0.92,0.78),fract(h*7.0))*(0.75+0.4*h);',
 '  vec3 litN=(fract(bid*5.3)<0.55?vec3(1.0,0.78,0.50):vec3(0.86,0.93,1.0))*(0.85+0.3*fract(h*3.1))*1.45;',
 '  lit=mix(lit,litN,uNL*uNight);',
 '  float win,frame;',
 '  if(t<0.30){',                                                         // glass curtain wall
 '   float mul=1.0-(1.0-step(0.04,f.x))*1.0;',
 '   float spand=step(0.80,f.y);',
 '   win=mul*(1.0-spand);frame=1.0-spand;',
 '   wall=mix(mix(vec3(0.20,0.22,0.24),tint*2.2,0.5),base*0.55,0.35*uPaint);',
 '  }else if(t<0.65){',                                                   // punched windows
 '   win=step(0.20,f.x)*step(f.x,0.80)*step(0.30,f.y)*step(f.y,0.86);',
 '   frame=step(0.17,f.x)*step(f.x,0.83)*step(0.26,f.y)*step(f.y,0.90);',
 '  }else if(t<0.85){',                                                   // ribbon windows
 '   win=step(0.06,f.x)*step(0.38,f.y)*step(f.y,0.88);',
 '   frame=step(0.35,f.y)*step(f.y,0.91);',
 '  }else{',                                                              // vertical strips + fins
 '   win=step(0.30,f.x)*step(f.x,0.70)*step(0.10,f.y);',
 '   frame=step(0.26,f.x)*step(f.x,0.74);',
 '  }',
 '  vec3 wc=wall*light;',
 '  wc=mix(wc,vec3(0.07,0.08,0.10)*(amb+0.2),frame*(1.0-win)*0.75);',
 '  if(t>=0.85){float fin=step(0.88,f.x);wc=mix(wc,wall*light*(0.55+0.45*step(0.0,dot(vec3(tang.x,0.0,tang.y),uSun))),fin);}',
 '  vec3 wcol=h<litP?lit:glass;',
 '  vec3 patt=mix(wc,wcol,win);',
 '  float area=t<0.30?0.78:(t<0.65?0.34:(t<0.85?0.47:0.36));',
 '  vec3 avg=mix(wall*light,glass+lit*litP*0.6,area);',
 '  col=mix(avg,patt,det);',
 '  em=(win*det*step(h,litP)*lit+(1.0-det)*lit*litP*area*0.6)*uNL*uNight;',
 '  if(vW.y<4.6){',                                                       // ground-floor shops
 '   float sf=step(0.08,fract(u/6.8))*step(fract(u/6.8),0.92)*step(0.25,vW.y/4.6);',
 '   float sh=hash(vec2(floor(u/6.8),floor(plane*0.37)));',
 '   vec3 shopD=mix(vec3(0.30,0.27,0.22),vec3(0.20,0.24,0.28),step(0.6,sh))+sky(R)*fres*0.5;',
 '   vec3 shopN=sh<0.75?vec3(0.98,0.86,0.66):vec3(0.62,0.72,0.84);',
 '   col=mix(col,mix(shopD,shopN*(1.0+0.5*uNL),uNight),sf*0.9);em+=shopN*sf*uNight*uNL*0.8;}',
 ' }',
 ' vec3 hi=max(col-0.78,0.0);col=min(col,vec3(0.78))+0.22*(1.0-exp(-hi*4.5));',                                             // soft tone curve: bright sun without burning
 ' float hz=(1.0-exp(-max(0.0,vDepth-420.0)/uHazeD))*uHaze;',            // aerial haze into the sky colour
 ' hz*=1.0-0.25*smoothstep(30.0,160.0,vW.y);',
 ' col=mix(col,uFogCol+glow(-V)*(1.0-uNight),hz);',
 ' col=mix(col,uFogCol,smoothstep(uFogNear,uFogFar,vDepth));',
 ' col+=em*(0.35*hz+0.5*smoothstep(uFogNear,uFogFar,vDepth))*(1.0-smoothstep(uFogFar,uFogFar*1.4,vDepth));',
 ' gl_FragColor=vec4(col,uOpacity);',
 '}'].join('\n');
R.bldMat=function(m,isRoof){
 if(!CITY_ON||!m.uniforms)return;var U=cityUniforms();
 for(var k in U)m.uniforms[k]=U[k];
 m.fragmentShader=CITY_FRAG;m.needsUpdate=true;};

// Sapporo in December: sunrise ~7:00, sunset ~16:00, noon height ~24 deg,
// the sun runs from the south-east to the south-west. x = east, z = south.
var SUN_D=null;
function sunDirAt(h){
 if(!SUN_D)SUN_D=new THREE.Vector3();
 var k=Math.max(0,Math.min(1,(h-7)/9));
 var el=Math.max(6,24*Math.sin(Math.PI*k))*Math.PI/180;
 var az=(122+116*k)*Math.PI/180;
 return SUN_D.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));}
R.sunPos=function(p,h){if(!CITY_ON)return;var d=sunDirAt(h);p.set(d.x*1400,d.y*1400,d.z*1400);};

// ground shadows: building footprints swept away from the sun
var SH={mesh:null,cv:null,tex:null,key:'',X0:-1900,Z0:-1800,W:3000,H:3900};
function shadowDraw(blds,d){
 var cw=1024,ch=Math.round(1024*SH.H/SH.W);
 if(!SH.cv){SH.cv=document.createElement('canvas');SH.cv.width=cw;SH.cv.height=ch;}
 var g=SH.cv.getContext('2d'),sx=cw/SH.W,sz=ch/SH.H;
 g.fillStyle='#000';g.fillRect(0,0,cw,ch);g.fillStyle='#fff';
 var hl=Math.hypot(d.x,d.z)||1,tl=d.y/hl; // tan(elevation)
 var ox=-d.x/hl,oz=-d.z/hl;
 function P(x,z){return [(x-SH.X0)*sx,(z-SH.Z0)*sz];}
 blds.forEach(function(b){var poly=b.p;if(!poly||poly.length<3)return;
  var cx=0,cz=0;poly.forEach(function(q){cx+=q[0];cz+=q[1];});cx/=poly.length;cz/=poly.length;
  var plx=0.9831*cx-0.1830*(cz+176),plz=0.1830*cx+0.9831*(cz+176);
  if(plx>-1190&&plx<322&&Math.abs(plz)<42)return;
  var L=Math.min(420,Math.max(4,Math.min(220,b.h||12))/tl),dx=ox*L,dz=oz*L;
  for(var i=0;i<poly.length;i++){var a=poly[i],c=poly[(i+1)%poly.length]; // each swept edge filled on its own (mixed windings would cut holes)
   var p1=P(a[0],a[1]),p2=P(c[0],c[1]),p3=P(c[0]+dx,c[1]+dz),p4=P(a[0]+dx,a[1]+dz);
   g.beginPath();g.moveTo(p1[0],p1[1]);g.lineTo(p2[0],p2[1]);g.lineTo(p3[0],p3[1]);g.lineTo(p4[0],p4[1]);g.closePath();g.fill();}
  [0,1].forEach(function(s){var q0=P(poly[0][0]+dx*s,poly[0][1]+dz*s);g.beginPath();g.moveTo(q0[0],q0[1]);
   for(var j=1;j<poly.length;j++){var q=P(poly[j][0]+dx*s,poly[j][1]+dz*s);g.lineTo(q[0],q[1]);}
   g.closePath();g.fill();});});
 if(!SH.tex){SH.tex=new THREE.CanvasTexture(SH.cv);SH.tex.minFilter=THREE.LinearFilter;}
 SH.tex.needsUpdate=true;}
function shadowMesh(scene){
 if(SH.mesh)return SH.mesh;
 var m=new THREE.Mesh(new THREE.PlaneGeometry(SH.W,SH.H),new THREE.MeshBasicMaterial({
  color:0x1d2a44,alphaMap:SH.tex,transparent:true,opacity:0,depthWrite:false,
  polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
 m.rotation.x=-Math.PI/2;m.position.set(SH.X0+SH.W/2,0.62,SH.Z0+SH.H/2);m.renderOrder=5; // after the asphalt (4): shadows fall on the roads too
 scene.add(m);SH.mesh=m;return m;}

// once per frame, after the time-of-day light is set (underground.js)
// Sapporo Station / JR Tower (hand-made bodies, Lambert): their north and
// shaded faces went almost black, and at night the whole complex was dark.
// Trial: the faces keep their own texture colours in shade (snow bounces
// light), and at night the window cells of the same texture glow while
// the walls stay dim. Box = the station complex, x -280..110, z -1070..-900.
var STN=null;
function stnNightTex(map){var im=map.image;if(!im||!im.getContext)return null;
 // small window bays repeat, so lay 4x4 bays on one canvas and light
 // about 4 in 10 of them (a night office block is never fully lit)
 var N=im.width<256?4:1,w=im.width,h=im.height,cv=document.createElement('canvas');cv.width=w*N;cv.height=h*N;
 var g=cv.getContext('2d'),i,j;for(i=0;i<N;i++)for(j=0;j<N;j++)g.drawImage(im,i*w,j*h);
 var d=g.getImageData(0,0,cv.width,cv.height),a=d.data,mx=0;
 for(i=0;i<a.length;i+=4)mx=Math.max(mx,a[i]*0.3+a[i+1]*0.59+a[i+2]*0.11);
 function lit(x,y){var cx=N>1?Math.floor(x/w):Math.floor(x/22),cy=N>1?Math.floor(y/h):Math.floor(y/40);
  var v=Math.sin(cx*127.1+cy*311.7)*43758.5453;return v-Math.floor(v)<0.42;}
 for(i=0;i<a.length;i+=4){var L=a[i]*0.3+a[i+1]*0.59+a[i+2]*0.11,px=(i/4)%cv.width,py=Math.floor(i/4/cv.width);
  if(L<mx*0.8&&lit(px,py)){a[i]=235;a[i+1]=196;a[i+2]=140;}else{a[i]*=0.2;a[i+1]*=0.2;a[i+2]*=0.23;}}
 g.putImageData(d,0,0);var t=new THREE.CanvasTexture(cv);
 t.wrapS=map.wrapS;t.wrapT=map.wrapT;t.repeat.set(map.repeat.x/N,map.repeat.y/N);t.offset.copy(map.offset);t.anisotropy=4;return t;}
// how much a face is lifted in daylight: only faces away from the (south,
// low December) sun were going dark. Box faces: east, west, roof, bottom,
// south, north.
var STN_LIFT=[0.14,0.14,0,0,0.02,0.3];
function stnLook(scene,night){
 if(qp.get('stn')==='0')return;
 if(!STN){STN=[];scene.traverse(function(o){
  if(!o.isMesh||o.renderOrder!==7||!o.geometry||o.geometry.type!=='BoxGeometry')return;
  var p=o.position;if(p.x<-280||p.x>110||p.z<-1070||p.z>-900)return;
  var arr=Array.isArray(o.material);
  (arr?o.material:[o.material]).forEach(function(m,fi){
   if(!m||!m.isMeshLambertMaterial||m.userData.stn)return;m.userData.stn=1;
   var e={m:m,day:m.map||null,night:m.map?stnNightTex(m.map):null,lift:arr?STN_LIFT[fi]:0.1};
   // JR Tower's glass bands: the photos (south face, day and night) show them near-black navy,
   // not the bright blue of the hand-made texture, so glass-blue bays are darkened and get no lift
   try{var im=e.day&&e.day.image,px=im&&im.getContext&&im.getContext('2d').getImageData(1,1,1,1).data;
    if(px&&px[2]>px[0]+40&&px[0]+px[1]+px[2]<330){m.color.multiplyScalar(0.5);e.lift=0;e.glass=1;}}catch(er){}
   m.emissive=new THREE.Color(0xffffff);m.emissiveMap=e.day;m.needsUpdate=true;STN.push(e);});});}
 for(var i=0;i<STN.length;i++){var e=STN[i],m=e.m;
  if(e.day){var nt=night>0.5&&e.night?e.night:e.day;if(m.emissiveMap!==nt)m.emissiveMap=nt;
   m.emissive.setScalar(nt===e.night?0.75*night:e.glass?0:e.lift*(1-night)+0.05);}
  else m.emissive.copy(m.color).multiplyScalar(e.lift*(1-night)+0.05);}}
// Glowing points (illumination LEDs, street-lamp glow, cars, snow) are
// screen-facing squares sized in metres, so one that passes right by the
// camera at street level fills the screen: at the top of exit 3 the Ekimae-dori
// illumination LEDs turned the whole view white with coloured specks
// (アニキ 2026-12-16 「これ何？」). Each point now has a size cap on screen and
// fades out when it is a few metres from the eye; the illumination LEDs are
// lit only at dusk and night, as the real ones (16:30-22:00).
var PTS_T=0;
function ptsFix(scene,night){
 var now=performance.now();
 if(now-PTS_T>2000){PTS_T=now;scene.traverse(function(o){
  if(!o.isPoints||!o.material||o.material.userData.ptsFix)return;var m=o.material;m.userData.ptsFix=1;
  m.userData.wi=m.blending===THREE.AdditiveBlending&&(m.vertexColors||(m.color&&m.color.getHex()===0x7a4dff));
  m.userData.op=m.opacity;
  // LED bulbs stay small dots (they are bulbs on branches, not balls of light)
  var cap=m.userData.wi?'gl_PointSize*=smoothstep(3.0,16.0,-mvPosition.z);gl_PointSize=min(gl_PointSize,9.0);'
   :'gl_PointSize*=smoothstep(1.5,9.0,-mvPosition.z);gl_PointSize=min(gl_PointSize,36.0);';
  m.onBeforeCompile=function(sh){sh.vertexShader=sh.vertexShader.replace('#include <logdepthbuf_vertex>',cap+'\n#include <logdepthbuf_vertex>');};
  m.needsUpdate=true;if(m.userData.wi)(R._wi=R._wi||[]).push(o);});}
 if(R._wi)for(var i=0;i<R._wi.length;i++){var o=R._wi[i],k=Math.max(0,Math.min(1,(night-0.25)/0.35));
  o.visible=k>0.01;o.material.opacity=o.material.userData.op*k;}}
R.bldTick=function(e){
 if(!CITY_ON||!e)return;var U=cityUniforms(),cf=e.cf||0,h=e.hour;
 var day=Math.max(0,Math.sin((h-6)/12*Math.PI));
 U.uSun.value.copy(e.sun.position).normalize();
 U.uSunCol.value.copy(e.sun.color).multiplyScalar(e.sun.intensity);
 U.uSkyTop.value.copy(e.sky.top.value);U.uSkyMid.value.copy(e.sky.mid.value);U.uSkyLow.value.copy(e.sky.low.value);
 U.uHemiS.value.copy(e.hemi.color).multiplyScalar(e.hemi.intensity);
 U.uHemiG.value.copy(e.hemi.groundColor).multiplyScalar(e.hemi.intensity).lerp(new THREE.Color(0xd8e2ee).multiplyScalar(e.hemi.intensity*0.55),0.5); // snow bounces light up
 U.uFogCol.value.copy(e.fog.color);
 U.uNight.value=Math.max(0,1-day*1.6);
 if(e.scene)stnLook(e.scene,U.uNight.value);if(e.scene&&qp.get('ptsfix')!=='0')ptsFix(e.scene,U.uNight.value);
 U.uHaze.value=(0.55+0.2*day)*(1-cf);U.uHazeD.value=3000-400*day;
 // the rest of the scene hazes in the same distance
 e.fog.near=Math.min(e.fog.near,700+1500*cf);e.fog.far=Math.min(e.fog.far,4800+800*cf);
 // building heights for the wall colours (low / mid / high), from the collision height grid
 if(!U.uHOn.value&&e.hgrid){var G=e.hgrid();if(G){var tx=new THREE.DataTexture(G.g,G.W,G.H,THREE.LuminanceFormat,THREE.UnsignedByteType);
  tx.magFilter=tx.minFilter=THREE.NearestFilter;tx.generateMipmaps=false;tx.flipY=false;tx.needsUpdate=true;
  U.uHG.value=tx;U.uHGB.value.set(G.X0,G.Z0,G.W*G.C,G.H*G.C);U.uHOn.value=1;}}
 // ground shadows
 var blds=e.blds&&e.blds();if(!blds||!blds.length)return;
 var sunOn=e.light?Math.max(0,Math.min(1,(e.sun.intensity-0.15)/0.45)):0;
 var key=(Math.round(h*4)/4)+'|'+blds.length;
 if(sunOn>0&&key!==SH.key){SH.key=key;shadowDraw(blds,sunDirAt(h));if(qp.get('cityLog'))console.error('[city] shadows '+blds.length+' sun '+sunOn.toFixed(2));}
 if(!SH.tex)return;var m=shadowMesh(e.scene),g=e.ground;
 m.visible=!!(g&&g.visible)&&sunOn>0.01;
 m.material.opacity=0.55*sunOn*(1-cf)*Math.min(1,(g?g.material.opacity:0)/0.82);};


// ------------------------------------------------------- turn arrow
// Owner 2026-12-16 (picked B): a filled, thick arrow in see-through red in
// place of the thin gold glyph, and kept under the ceiling: it sat at 42%
// of the screen, over the hanging signs; at eye level the floor is below
// the screen centre, so it now sits at 56%.
R.turnArrowStyle=function(el){
 el.style.top='56%';el.style.fontSize='0';el.style.textShadow='none';el.style.color='transparent';
 el.style.width='min(190px,44vw)';el.style.filter='drop-shadow(0 4px 10px rgba(0,0,0,.35))';};
var ARW_ROT={right:0,down:90,left:180,up:-90};
R.turnArrowSet=function(el,dir){
 if(el._dir===dir)return;el._dir=dir;
 if(!(dir in ARW_ROT)){el.innerHTML='';return;}
 el.innerHTML='<svg viewBox="0 0 200 200" width="100%" style="display:block">'+
  '<g transform="rotate('+ARW_ROT[dir]+' 100 100)">'+
  '<polygon points="8,70 112,70 112,22 194,100 112,178 112,130 8,130" fill="#E24B4A" fill-opacity="0.55"/>'+
  '</g></svg>';};
})();
