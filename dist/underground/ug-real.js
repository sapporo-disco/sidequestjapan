// ug-real.js — realism trial for the underground passages.
// Loaded ONLY by the test page /ja/underground-real/ (window.UG_REAL).
// The live page never loads this file. underground.js calls these hooks:
//   UG_REAL.tex(st,c)          -> {floor,wall} textures for a passage style
//   UG_REAL.corridor(grp,c)    -> extra meshes after a route's passage is built
//   UG_REAL.fog(fog,fade)      -> fog colour while walking underground
//   UG_REAL.stairDir(dest,np,EXITS) -> real stair direction of the exit (data only)
//   UG_REAL.onTurn(dest,dir,s) -> "turn left/right at the top" in the card
//   UG_REAL.hotelEntrance(grp,c) -> (Muse) realistic hotel entrance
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
R.tex=function(st,c){
 var fs=st;
 if(st.chikaho&&!st.stn){fs={};for(var k in st)fs[k]=st[k];fs.floorA='#bdbab3';fs.floorB='#aeaaa2';}
 var out={floor:stoneFloor(fs,c.canvasTex)};
 if(st.chikaho&&!st.stn)out.ceil=chikahoCeil(c.canvasTex);
 if(c.shopWallTex)out.wall=aoWall(c.shopWallTex(st));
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

R.corridor=function(grp,c){
 var THREE=window.THREE,pts=c.pts,tags=c.tags,halfW=c.halfW,ceilYs=c.ceilYs,D=c.DEPTH;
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
  if(st.pole){var pe=c.offsetRibbon(rp,0,rw.map(function(w){return w*2+0.6;}),D+0.165,poleEdgeM,0.5);
   pe.renderOrder=8;afterFloor(pe);}
  // cove light washing down the top of both walls (skipping gate openings)
  [-1,1].forEach(function(side){
   var ch=[],off=[],cy=[];
   function flush(){if(ch.length>1){var wv=c.wallRibbon(ch,off,D,cy,coveM);wv.renderOrder=8;grp.add(wv);}ch=[];off=[];cy=[];}
   for(var wi=0;wi<idx.length;wi++){var p=pts[idx[wi]],o=side*(halfW[idx[wi]]+0.18),gate=false;
    if(side>0)c.GATES.forEach(function(gt){var gp=c.N[gt.node];
     if(Math.hypot(p[0]-gp[0],p[1]-gp[1])<30&&p[0]+o>gp[0]+2)gate=true;});
    if(gate){flush();continue;}
    ch.push(p);off.push(o);cy.push(ceilYs[idx[wi]]-0.02);}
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
     solid.add(finM,new THREE.BoxGeometry(0.55,ch2,0.42),px+nx*o+tx*al,D+ch2/2,pz+nz*o+tz*al,0,ang,0);});});
   // people: one or two per bay, at the sides, never on the walking line
   var np=rnd()<0.55?2:1;
   for(var q=0;q<np;q++){
    var sd=rnd()<0.5?-1:1,lo=chk?2.6:1.9,hi=chk?Math.min(8.2,hw-1.4):Math.max(lo+0.2,hw-1.5);
    var o2=sd*(lo+rnd()*(hi-lo)),al2=(rnd()-0.5)*9,hgt=1.55+rnd()*0.3;
    var pm=peopleM[Math.floor(rnd()*peopleM.length)];
    var x=px+nx*o2+tx*al2,z=pz+nz*o2+tz*al2;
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
try{var xh=new XMLHttpRequest();xh.open('GET','/underground/areas/exits.json?v=1',false);xh.send();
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
function nameBandTex(name,bg){
 var cv=document.createElement('canvas');cv.width=1024;cv.height=96;
 var g=cv.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,1024,96);
 g.fillStyle='rgba(255,255,255,0.16)';g.fillRect(0,0,1024,3);
 g.fillStyle='#f5eedd';g.textAlign='center';g.textBaseline='middle';
 var fs=52;g.font='600 '+fs+'px sans-serif';
 while(g.measureText(name).width>940&&fs>20){fs-=3;g.font='600 '+fs+'px sans-serif';}
 g.fillText(name,512,52);
 return new THREE.CanvasTexture(cv);}
function poolTex(){
 var cv=document.createElement('canvas');cv.width=256;cv.height=256;
 var g=cv.getContext('2d');
 var rg=g.createRadialGradient(128,128,8,128,128,128);
 rg.addColorStop(0,'rgba(255,214,150,0.85)');rg.addColorStop(0.6,'rgba(255,196,120,0.35)');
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
 var band=c.mat(nameBandTex(c.name||'',accent));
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
  [edge,edge,edge,edge,c.mat(nameBandTex('HOTEL',accent)),edge]);
 plaque.position.set(ew/2+0.45,2.7,face+0.52);add(plaque,10);
 // steps (two) + threshold
 box(ew+2.2,0.18,1.0,c.solid(0x9aa0a6),0,0.09,face+1.55,8);
 box(ew+1.6,0.36,0.85,c.solid(0xa8adb2),0,0.18,face+0.95,8);
 // warm light pool on the ground in front of the doors
 var pool=new THREE.Mesh(new THREE.PlaneGeometry(cw+2.5,5.6),
  basicMat({map:poolTex(),depthWrite:false,blending:THREE.AdditiveBlending},0.75));
 pool.rotation.x=-Math.PI/2;pool.position.set(0,0.56,face+2.3);add(pool,8);
 // planters flanking the doors
 [-1,1].forEach(function(s){
  box(1.7,0.62,0.7,c.solid(0x555b61),s*(ew/2+1.55),0.31,face+1.15,9);
  box(1.55,0.5,0.58,c.solid(0x3f5a3c),s*(ew/2+1.55),0.82,face+1.15,9);});
};
})();
