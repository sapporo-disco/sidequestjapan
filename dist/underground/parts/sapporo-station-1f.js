// dist/underground/parts/sapporo-station-1f.js — Side Quest Japan 試作ページ部品 (list6, 2026-12-15)
// Part format: load after THREE, then
//   window.UG_PARTS['sapporo-station-1f'].build(grp, c)
// grp is a THREE.Group the part adds itself to; c is optional context
// (cx/cz/floorY/rotY/cMat/canvasTex/L3 as documented in the body below).
// This file does NOT auto-integrate into the trial page and does not
// touch underground.js / ug-real.js; the host decides if/when to call it.
// NOTE: Claude's 17:08 note said the part format was written in NOTES.md
// ("試作ページ /ja/underground-real/ に部品を足す"), but that section was
// not present in NOTES.md on main (f6de68a) or muse-build (034e098) when
// checked 2026-12-15 17:2x JST, so this self-registering UG_PARTS shape
// is Muse's proposal. If Claude's format differs, only this header/footer
// wrapper needs changing; the build body is unchanged in shape.
// Render-checked headless at 390x844 and 1280x800 (list6); real iPhone
// not checked. Fixes from that render are marked (list6) inline.
// Side Quest Japan - JR Sapporo Station 1F part (Task E, 2026-12-15)
// Source data: ~/workspace/sqj-hard5/05-sapporo-station-1f.json/.md
//   (normalized schematic 1000x1000, x west->east, y north->south;
//    NOT surveyed, NOT traced from an official plan)
// Conventions follow dist/underground/underground.js (the file the task
// called ug-real.js; no file of that name exists in the repo):
//   plain script, global THREE, var/function style, MeshBasicMaterial
//   with depthWrite:false, renderOrder 6..10, canvas-drawn signs,
//   DEPTH=-8 for the B1 floor, gate machines silver + dark-green band,
//   yellow gate signs, green midori-no-madoguchi signs.
// No photos are used; every texture here is drawn on a canvas.
//
// Placement policy (see README.md): only items whose existence and
// rough zone are confirmed are built. Exact spots inside a zone are
// schematic and flagged userData.schematic=true. Unconfirmed items
// (central/east Apia entrances, shops, paid-area stairs to platforms,
// walls/columns) are omitted and listed in SAPPORO_1F_OMITTED.
//
// Usage (host page, after THREE is loaded):
//   var part=buildSapporoStation1F({scale:0.18});   // metres per norm unit
//   part.group.position.set(...); part.group.rotation.y=GRID_ROT;
//   scene.add(part.group);
//   // part.labels: [[x,y,z,text],...] in the group's local frame,
//   // for the host label system (FACILITY_LABELS style).
// Options: THREE, scale, floorY (default 0), depth (default -8),
//          signTexture(text,bg,fg)->texture (host override, optional).

var SAPPORO_1F_ZONES={ // copied from 05-sapporo-station-1f.json (bbox_norm)
 westConcourse:{x:270,y:60,w:130,h:760,confidence:'medium'},
 eastConcourse:{x:640,y:60,w:120,h:760,confidence:'medium'},
 westGate:{x:300,y:300,w:100,h:90,confidence:'medium'},
 eastGate:{x:650,y:300,w:100,h:90,confidence:'medium'},
 stationShopsWest:{x:180,y:300,w:90,h:180,confidence:'low'}, // midori etc. aggregated, spot unconfirmed
 stationShopsEast:{x:760,y:300,w:110,h:180,confidence:'low'},
 apiaEntranceWest:{x:330,y:800,w:80,h:90,confidence:'low'}  // count/spot/direction unconfirmed in source
};
var SAPPORO_1F_OMITTED=[
 {id:'apia_entrance_center',reason:'confidence low; count, exact spot and direction unconfirmed in source'},
 {id:'apia_entrance_east',reason:'confidence low; Apia connection range unconfirmed in source'},
 {id:'paid_concourse_platform_stairs',reason:'confidence low; stair positions unconfirmed in source'},
 {id:'retail_blocks_and_tenants',reason:'unit boundaries and current tenants unconfirmed; shop names are not drawn'},
 {id:'walls_columns_hoarding',reason:'dimensions, walls, columns and Shinkansen-works hoarding unconfirmed'},
 {id:'myomu',reason:'already modelled in underground.js buildJrConcourse; not duplicated here'},
 {id:'coin_locker_exact_spots',reason:'zone only (west/east concourse + inside gates, JR Hokkaido locker list via underground.js find data); exact banks unconfirmed'},
 {id:'midori_exact_counters',reason:'west/east side only (04-gates.csv); exact counter position unconfirmed in source'}
];

function buildSapporoStation1F(opts){
 opts=opts||{};
 var THREE=opts.THREE||(typeof window!=='undefined'?window.THREE:null)||
           (typeof globalThis!=='undefined'?globalThis.THREE:null);
 if(!THREE)throw new Error('buildSapporoStation1F: THREE not available');
 var SCALE=opts.scale||0.18;              // schematic; calibrate on integration
 var FLOOR=opts.floorY||0;
 var DEPTH=(opts.depth===undefined?-8:opts.depth); // underground.js DEPTH
 var grp=new THREE.Group();grp.name='sapporo-station-1f';
 var labels=[],placed=[];

 // normalized schematic -> local metres. North is -z, south is +z,
 // matching the underground local frame (z grows toward Susukino).
 function X(nx){return (nx-500)*SCALE;}
 function Z(ny){return (ny-500)*SCALE;}
 function M(c,o){return new THREE.MeshBasicMaterial({color:c,transparent:true,
  opacity:(o===undefined?0.95:o),depthWrite:false,side:THREE.DoubleSide});}
 function box(w,h,d,x,y,z,mat,ord,schematic){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);m.renderOrder=ord||8;
  if(schematic)m.userData.schematic=true;
  grp.add(m);return m;}
 function plane(w,h,x,y,z,rx,ry,mat,ord){
  var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
  m.rotation.set(rx||0,ry||0,0);m.position.set(x,y,z);
  m.renderOrder=ord||9;grp.add(m);return m;}
 // canvas sign, same look as buildJrConcourse sign(); skipped headless
 function signPlane(w,h,x,y,z,ry,text,bg,fg){
  var tex=null;
  if(opts.signTexture)tex=opts.signTexture(text,bg,fg);
  else if(typeof document!=='undefined'&&document.createElement){
   var cv=document.createElement('canvas');cv.width=1024;cv.height=144;
   var g=cv.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,1024,144);
   g.fillStyle=fg;g.font='800 64px sans-serif';g.textAlign='center';
   g.textBaseline='middle';g.fillText(text,512,76,980);
   tex=new THREE.CanvasTexture(cv);tex.anisotropy=4;}
  if(!tex)return null;
  // FrontSide: DoubleSide signs read mirrored from behind (list6 render)
  var m=plane(w,h,x,y,z,0,ry,new THREE.MeshBasicMaterial({map:tex,
   transparent:true,depthWrite:false,side:THREE.FrontSide}),10);
  m.userData.schematic=true;return m;}
 function zoneFloor(zone,color,op){
  var w=zone.w*SCALE,d=zone.h*SCALE;
  var m=plane(w,d,X(zone.x+zone.w/2),FLOOR+0.05,Z(zone.y+zone.h/2),
   -Math.PI/2,0,M(color,op),6);
  m.userData.schematic=true;return m;}

 // ---- concourse floors (medium confidence zones; context only) ----
 zoneFloor(SAPPORO_1F_ZONES.westConcourse,0xe0cdb0,0.9);
 zoneFloor(SAPPORO_1F_ZONES.eastConcourse,0xe0cdb0,0.9);
 placed.push('west_concourse_floor','east_concourse_floor');
 // Paid-area floor between the concourses + south hall floor: without
 // these the middle was void and the escalator bottom landing floated
 // over nothing (list6 render). Schematic extent, flagged as such.
 zoneFloor({x:400,y:60,w:240,h:760},0xd6c6ac,0.85);
 // south hall floor in pieces, leaving the escalator pit open
 zoneFloor({x:270,y:760,w:50,h:150},0xe0cdb0,0.9);
 zoneFloor({x:420,y:760,w:340,h:150},0xe0cdb0,0.9);
 zoneFloor({x:320,y:760,w:100,h:30},0xe0cdb0,0.9);
 placed.push('paid_area_floor_schematic','south_hall_floor_schematic');

 // ---- ticket gates (medium confidence bbox; machine count schematic) ----
 // Gate line runs north-south at the paid-area edge of each bbox:
 // west gates on the east edge (paid area is east of the west
 // concourse), east gates on the west edge. Same machine look as
 // buildJrConcourse: silver body 1.55x0.98, dark-green side bands.
 function gates(zone,side,labelJa){
  var gx=X(side>0?zone.x+zone.w:zone.x);       // paid-area edge
  var z0=Z(zone.y),z1=Z(zone.y+zone.h),span=z1-z0;
  var n=8;                                     // schematic count, unconfirmed
  var silver=M(0xc7ccd2),green=M(0x1f5a45),flap=M(0x9fd8c0,0.45);
  for(var k=0;k<n;k++){
   var gz=z0+span*(k+0.5)/n;
   box(1.55,0.98,0.26,gx,FLOOR+0.49,gz,silver,8,true);
   box(1.55,0.14,0.02,gx,FLOOR+0.74,gz-0.14,green,8,true);
   box(1.55,0.14,0.02,gx,FLOOR+0.74,gz+0.14,green,8,true);
   if(k<n-1)box(0.9,0.55,0.03,gx,FLOOR+0.55,gz+span/n/2,flap,8,true);}
  // yellow sign over the line, facing the concourse (away from paid area)
  signPlane(5,0.8,gx-side*0.4,FLOOR+3.2,(z0+z1)/2,
   side>0?-Math.PI/2:Math.PI/2,labelJa+'  JR','#f2d21b','#1d1d1d');
  box(0.08,3.2,0.08,gx-side*0.4,FLOOR+1.6,(z0+z1)/2-2.2,M(0x6d7076),8,true);
  box(0.08,3.2,0.08,gx-side*0.4,FLOOR+1.6,(z0+z1)/2+2.2,M(0x6d7076),8,true);
  labels.push([gx,FLOOR+4.2,(z0+z1)/2,labelJa]);
  placed.push(labelJa);}
 gates(SAPPORO_1F_ZONES.westGate,1,'西改札口');
 gates(SAPPORO_1F_ZONES.eastGate,-1,'東改札口');

 // ---- midori-no-madoguchi (side confirmed, exact counter not) ----
 // Sign board + plain counter at the outer edge of the aggregated
 // station-shops zone. No interior, no invented neighbouring tenants.
 function midori(zone,side,labelJa){
  var gx=X(side>0?zone.x+zone.w:zone.x);       // concourse-facing edge of the zone
  var gz=Z(zone.y+zone.h/2);
  box(0.4,1.1,7,gx-side*0.6,FLOOR+0.55,gz,M(0xe8e2d4),8,true); // counter
  box(0.15,2.6,7.4,gx-side*1.2,FLOOR+1.3,gz,M(0xd8d0bf),7,true); // back panel
  signPlane(6.5,0.8,gx-side*0.25,FLOOR+3.0,gz,
   side>0?Math.PI/2:-Math.PI/2,labelJa,'#1a6b3a','#ffffff');
  box(0.08,3.0,0.08,gx-side*0.25,FLOOR+1.5,gz-2.9,M(0x6d7076),8,true);
  box(0.08,3.0,0.08,gx-side*0.25,FLOOR+1.5,gz+2.9,M(0x6d7076),8,true);
  labels.push([gx,FLOOR+4.0,gz,labelJa]);
  placed.push(labelJa);}
 midori(SAPPORO_1F_ZONES.stationShopsWest,1,'西みどりの窓口');
 midori(SAPPORO_1F_ZONES.stationShopsEast,-1,'東みどりの窓口');

 // ---- coin lockers (zone confirmed, exact banks not) ----
 // One schematic bank against each concourse's outer wall, north of
 // the gates. Locker doors are a canvas grid, not a counted inventory.
 function lockers(zone,side){
  var gx=X(side>0?zone.x+8:zone.x+zone.w-8);
  var gz=Z(zone.y+150);                        // north stretch of concourse
  var bank=box(0.6,1.9,6,gx,FLOOR+0.95,gz,M(0x8b95a2),8,true);
  bank.userData.kind='coin-lockers';
  if(typeof document!=='undefined'&&document.createElement&&!opts.signTexture){
   var cv=document.createElement('canvas');cv.width=512;cv.height=256;
   var g=cv.getContext('2d');g.fillStyle='#aeb6bf';g.fillRect(0,0,512,256);
   g.strokeStyle='rgba(40,46,54,0.8)';g.lineWidth=3;
   for(var r=0;r<3;r++)for(var c=0;c<8;c++)
    g.strokeRect(6+c*63,6+r*82,57,76);
   var tex=new THREE.CanvasTexture(cv);
   plane(6,1.9,gx+side*0.32,FLOOR+0.95,gz,0,
    side>0?Math.PI/2:-Math.PI/2,
    new THREE.MeshBasicMaterial({map:tex,transparent:true,
     depthWrite:false,side:THREE.FrontSide}),9).userData.schematic=true;}
  labels.push([gx,FLOOR+2.8,gz,'コインロッカー']);
  placed.push(side>0?'coin_lockers_west_concourse':'coin_lockers_east_concourse');}
 lockers(SAPPORO_1F_ZONES.westConcourse,1);
 lockers(SAPPORO_1F_ZONES.eastConcourse,-1);

 // ---- escalators + stairs down to B1 (west/South-Exit side only) ----
 // Form follows the confirmed arrangement already in underground.js
 // (owner photos/video): two escalator lanes with a staircase beside
 // them, descending southward from the South Exit hall to Apia B1.
 // The hard5 bbox for this entrance is low confidence, so the whole
 // bank is schematic in position; central/east entrances are omitted.
 (function escalatorBank(){
  var zone=SAPPORO_1F_ZONES.apiaEntranceWest;
  var cx=X(zone.x+zone.w/2);
  var topZ=Z(zone.y+10),botZ=Z(zone.y+zone.h-5);
  var topY=FLOOR,botY=FLOOR+DEPTH;
  var run=Math.hypot(botZ-topZ,botY-topY);
  var ang=Math.atan2(topY-botY,botZ-topZ);
  var midY=(topY+botY)/2,midZ=(topZ+botZ)/2;
  var LANES=[cx-1.35,cx+1.35],STAIR_X=cx+4.05; // down lane, up lane, stairs
  var DIVS=[cx-2.7,cx,cx+2.7,cx+5.4];
  // truss belly + side skirts
  var belly=box(8.1,0.35,run,cx+1.35,midY-0.55,midZ,M(0x55585e),8,true);
  belly.rotation.x=ang;
  DIVS.forEach(function(dx){
   var sk=box(0.18,0.85,run,dx,midY-0.25,midZ,M(0x6d7076),9,true);
   sk.rotation.x=ang;
   var gl=box(0.06,0.82,run-1.5,dx,midY+0.78,midZ,M(0xbfdcea,0.32),9,true);
   gl.rotation.x=ang;
   var hr=box(0.15,0.08,run+1.6,dx,midY+1.24,midZ,M(0x1c1d1f),10,true);
   hr.rotation.x=ang;});
  // steps: flat treads, dark with a yellow front edge (canvas, no photo)
  var stepMat=M(0x45484b,0.98);
  if(typeof document!=='undefined'&&document.createElement){
   var cv=document.createElement('canvas');cv.width=256;cv.height=64;
   var g=cv.getContext('2d');g.fillStyle='#45484b';g.fillRect(0,0,256,64);
   g.fillStyle='rgba(190,195,200,0.35)';
   for(var gx2=14;gx2<242;gx2+=9)g.fillRect(gx2,0,3,64);
   g.fillStyle='#f2c41c';g.fillRect(0,0,9,64);g.fillRect(247,0,9,64);
   g.fillRect(0,56,256,8);
   var tex=new THREE.CanvasTexture(cv);
   tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
   stepMat=new THREE.MeshBasicMaterial({map:tex,transparent:true,
    opacity:0.98,depthWrite:false,side:THREE.DoubleSide});}
  var NST=Math.max(8,Math.round(run/0.53));
  var steps=new THREE.InstancedMesh(
   new THREE.BoxGeometry(2.25,0.27,0.52),stepMat,NST*LANES.length);
  var dummy=new THREE.Object3D(),idx=0;
  LANES.forEach(function(lx){
   for(var i=0;i<NST;i++){
    var f=i/(NST-1);
    dummy.position.set(lx,topY+(botY-topY)*f-0.10,topZ+(botZ-topZ)*f);
    dummy.rotation.set(0,0,0);dummy.updateMatrix();
    steps.setMatrixAt(idx++,dummy.matrix);}});
  steps.renderOrder=9;steps.userData.schematic=true;grp.add(steps);
  // staircase beside the lanes, same descent
  var NQ=Math.max(8,Math.round(-DEPTH/0.2));
  for(var q=0;q<NQ;q++){
   var qf=q/(NQ-1);
   box(2.3,0.24,0.6,STAIR_X,topY+(botY-topY)*qf-0.12,
    topZ+(botZ-topZ)*qf,M(0x5f646a),9,true);}
  // comb plates + yellow caution lines at both landings
  LANES.concat([STAIR_X]).forEach(function(lx){
   plane(2.5,1.7,lx,topY+0.07,topZ-1.15,-Math.PI/2,0,M(0xb5b8bb,0.98),8);
   plane(2.5,1.7,lx,botY+0.07,botZ+1.15,-Math.PI/2,0,M(0xb5b8bb,0.98),8);});
  box(8.6,0.03,0.14,cx+1.35,topY+0.08,topZ-1.95,M(0xf2c41c),8,true);
  box(8.6,0.03,0.14,cx+1.35,botY+0.08,botZ+1.95,M(0xf2c41c),8,true);
  // black sign over the mouth, as in buildJrConcourse
  signPlane(8.8,0.95,cx+1.35,topY+4.15,topZ-2.6,Math.PI,
   '↓ 地下鉄 南北線・東豊線　アピア ↓','#111111','#ffffff');
  box(0.1,4.15,0.1,cx-2.6,topY+2.07,topZ-2.6,M(0x6d7076),8,true);
  box(0.1,4.15,0.1,cx+5.3,topY+2.07,topZ-2.6,M(0x6d7076),8,true);
  labels.push([cx+1.35,topY+5.2,topZ-2.6,'アピアへ（エスカレーター・階段）']);
  placed.push('escalators_west_to_b1','stairs_west_to_b1');
 })();

 return {group:grp,labels:labels,placed:placed,
         omitted:SAPPORO_1F_OMITTED,scale:SCALE,depth:DEPTH};
}

if(typeof module!=='undefined'&&module.exports){
 module.exports={buildSapporoStation1F:buildSapporoStation1F,
  SAPPORO_1F_ZONES:SAPPORO_1F_ZONES,SAPPORO_1F_OMITTED:SAPPORO_1F_OMITTED};}

// ---- UG_PARTS registration (list6 wrapper) ----
if (typeof window !== 'undefined') {
  window.UG_PARTS = window.UG_PARTS || {};
  window.UG_PARTS['sapporo-station-1f'] = { id: 'sapporo-station-1f', title: 'JR札幌駅1階（改札・みどりの窓口・ロッカー・エスカレーター）',
    build: function (grp, c) { c = c || {};
      var part = buildSapporoStation1F({ scale: c.scale,
        floorY: (c.floorY !== undefined ? c.floorY : 0),
        depth: c.depth, signTexture: c.signTexture });
      if (c.cx !== undefined || c.cz !== undefined)
        part.group.position.set(c.cx || 0, 0, c.cz || 0);
      if (c.rotY) part.group.rotation.y = c.rotY;
      grp.add(part.group); return part; } };
}
