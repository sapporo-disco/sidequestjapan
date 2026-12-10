// Side Quest Japan - Sapporo from the sky (PLATEAU + OSM)
// Shared by /sky/ (zh-Hant) and /ja/sky/ (ja). Config via window.SKY_CFG.
(function(){
'use strict';
var CFG = window.SKY_CFG || {};
var PLACES = CFG.places || [];
var L = CFG.labels || {};
var S = CFG.strings || {};
var qp = new URLSearchParams(location.search);

var scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x2a3049, 1600, 5200);
var camera = new THREE.PerspectiveCamera(46, innerWidth/innerHeight, 1, 9000);
var renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(qp.get('lite')?1:Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = !(new URLSearchParams(location.search).get('shadow')==='0');
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('scene').appendChild(renderer.domElement);

var hemi = new THREE.HemisphereLight(0x9db1d4, 0x333a48, 1.0); scene.add(hemi);
var sun = new THREE.DirectionalLight(0xff9a5c, 0.7);
sun.position.set(-900, 500, 500); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left=-1900; sun.shadow.camera.right=1900;
sun.shadow.camera.top=1500; sun.shadow.camera.bottom=-1500;
sun.shadow.camera.near=100; sun.shadow.camera.far=4500; sun.shadow.bias=-0.0006;
scene.add(sun); scene.add(sun.target);
var fill = new THREE.DirectionalLight(0xbfd0ee, 0.3);
fill.position.set(700,900,-600); scene.add(fill);

var skyUni={top:{value:new THREE.Color(0x1c2745)},mid:{value:new THREE.Color(0x3d4470)},low:{value:new THREE.Color(0xc96f4a)}};
var skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyUni,
 vertexShader:'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
 fragmentShader:'uniform vec3 top; uniform vec3 mid; uniform vec3 low; varying vec3 vP;'+
  ' void main(){ float h=normalize(vP).y;'+
  ' vec3 c = h>0.16 ? mix(mid,top,smoothstep(0.16,0.62,h)) : mix(low,mid,smoothstep(-0.05,0.16,h));'+
  ' gl_FragColor=vec4(c,1.0); }'});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(4200,24,12),skyMat));

function mixHex(a,b,t){
  var ca=new THREE.Color(a), cb=new THREE.Color(b);
  return ca.lerp(cb,Math.max(0,Math.min(1,t)));
}
function softTexture(inner){
  var c=document.createElement('canvas'); c.width=c.height=64;
  var g=c.getContext('2d');
  var gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,inner||'rgba(255,255,255,1)');
  gr.addColorStop(0.55,'rgba(255,255,255,0.45)');
  gr.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=gr; g.fillRect(0,0,64,64);
  return new THREE.CanvasTexture(c);
}
var softTex=softTexture();

// ---------- materials ----------
var groundMat=new THREE.MeshLambertMaterial({color:0x8d99b4});
var ground=new THREE.Mesh(new THREE.PlaneGeometry(9000,7000),groundMat);
ground.rotation.x=-Math.PI/2; ground.position.set(700,-0.08,0); ground.receiveShadow=true;
scene.add(ground);
var roadMat=new THREE.MeshPhongMaterial({color:0x5a6378,shininess:8,specular:0x223044});
var majorRoadMat=new THREE.MeshPhongMaterial({color:0x767f96,shininess:14,specular:0x33455e});
var greenMat=new THREE.MeshLambertMaterial({color:0xa7b3c4});
var wallMat=new THREE.MeshLambertMaterial({vertexColors:true});
var roofMat=new THREE.MeshLambertMaterial({vertexColors:true});
var markMat=new THREE.MeshBasicMaterial({color:0xf2f0e4,transparent:true,opacity:0.85,depthWrite:false});
var markYellowMat=new THREE.MeshBasicMaterial({color:0xf2c14e,transparent:true,opacity:0.9,depthWrite:false});
var winMat,lampMat,neonMat,carMat,carData=null,beaconMat;
var riverMats=[],bankMat=new THREE.MeshLambertMaterial({color:0x7e8f74});
var floodMat=new THREE.MeshLambertMaterial({color:0x8fa583});
var lawnMat=new THREE.MeshLambertMaterial({color:0x6f945f});
var pathMat=new THREE.MeshLambertMaterial({color:0xcbbfa4});
var lawnStripeMat=new THREE.MeshLambertMaterial({color:0x648a56});
var hedgeMat=new THREE.MeshLambertMaterial({color:0x3d5c3a});
var curbMat=new THREE.MeshLambertMaterial({color:0x9a958a});
var benchMat=new THREE.MeshLambertMaterial({color:0x6e5138});
var snowCapMat=new THREE.MeshLambertMaterial({color:0xf2f6fb,transparent:true,opacity:0.4});
var arcadeRoofMat=new THREE.MeshPhongMaterial({color:0xd8c9a8,transparent:true,opacity:0.55,
  shininess:60,specular:0xffe0b0,side:THREE.DoubleSide,depthWrite:false});
var arcadeGlowMat=new THREE.MeshBasicMaterial({color:0xffc98a,transparent:true,opacity:0.0,
  blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
var treeCanopyMat=new THREE.MeshLambertMaterial({color:0xffffff});
var trunkMat=new THREE.MeshLambertMaterial({color:0x5a4632});
var bridgeMat=new THREE.MeshLambertMaterial({color:0x8a8f98});
var railMat=new THREE.LineBasicMaterial({color:0xd8dde6,transparent:true,opacity:0.8});
var fountainWaterMat=new THREE.MeshPhongMaterial({color:0x5f93b5,shininess:90,specular:0xcfe8ff});
var sprayMat=new THREE.PointsMaterial({color:0xdff2ff,size:1.7,transparent:true,opacity:0.75,
  map:softTex,depthWrite:false});
var wetGlowMat=new THREE.PointsMaterial({color:0xffc98a,size:9,transparent:true,opacity:0,
  map:softTex,blending:THREE.AdditiveBlending,depthWrite:false});

// ---------- geometry helpers ----------
function ribbonGeo(pts,width,y,uvScale){
  var pos=[],uv=[],idx=[],dist=0;
  for(var i=0;i<pts.length;i++){
    var p=pts[i];
    var q=pts[Math.min(i+1,pts.length-1)], o=pts[Math.max(i-1,0)];
    var dx=q[0]-o[0],dz=q[1]-o[1],ln=Math.hypot(dx,dz)||1;
    var nx=-dz/ln*width/2,nz=dx/ln*width/2;
    if(i>0)dist+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]);
    pos.push(p[0]+nx,y,p[1]+nz,p[0]-nx,y,p[1]-nz);
    uv.push(0,dist*(uvScale||0.02),1,dist*(uvScale||0.02));
    if(i>0){var v=(i-1)*2;idx.push(v,v+1,v+2,v+1,v+3,v+2);}
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  return g;
}
function xform(x,y,z,rx,ry,rz,sx,sy,sz){
  var m=new THREE.Matrix4();
  m.compose(new THREE.Vector3(x,y,z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),
    new THREE.Vector3(sx===undefined?1:sx,sy===undefined?1:sy,sz===undefined?1:sz));
  return m;
}
function mergeGeos(list){ // [[geometry, matrix], ...] -> one non-indexed geometry
  var pos=[],nor=[];
  list.forEach(function(item){
    var g=item[0].index?item[0].toNonIndexed():item[0].clone();
    if(item[1])g.applyMatrix4(item[1]);
    var pa=g.attributes.position.array,na=g.attributes.normal.array;
    for(var i=0;i<pa.length;i++){pos.push(pa[i]);nor.push(na[i]);}
  });
  var out=new THREE.BufferGeometry();
  out.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  out.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  return out;
}
function chaikin(pts,iters){
  for(var k=0;k<iters;k++){
    var out=[pts[0]];
    for(var i=0;i<pts.length-1;i++){
      var a=pts[i],b=pts[i+1];
      out.push([a[0]*0.75+b[0]*0.25,a[1]*0.75+b[1]*0.25]);
      out.push([a[0]*0.25+b[0]*0.75,a[1]*0.25+b[1]*0.75]);
    }
    out.push(pts[pts.length-1]);pts=out;
  }
  return pts;
}
function flowTexture(){
  var c=document.createElement('canvas');c.width=128;c.height=128;
  var g=c.getContext('2d');
  g.fillStyle='#ffffff';g.fillRect(0,0,128,128);
  for(var i=0;i<70;i++){
    g.strokeStyle='rgba(190,220,240,'+(0.25+Math.random()*0.5)+')';
    g.lineWidth=1+Math.random()*2;
    var x=Math.random()*128,y=Math.random()*128,l=14+Math.random()*36;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-0.5)*6,y+l);g.stroke();
  }
  var t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  return t;
}
var flowTex=flowTexture();

// ---------- load data ----------
Promise.all([
  fetch('/sky/city2.json').then(function(r){return r.json();}),
  fetch('/sky/plateau2.bin').then(function(r){return r.arrayBuffer();})
]).then(function(res){
  buildCity(res[0]);
  buildPlateau(res[1]);
  document.getElementById('loading').style.display='none';
  if(qp.get('pin')){
    var pp=PLACES.filter(function(x){return x.id===qp.get('pin');})[0];
    if(pp)openCard(pp);
  }
  applyEnv();
}).catch(function(e){
  document.getElementById('loading').textContent=(S.loadFail||'Load failed: ')+e;
});

function buildPlateau(buf){
  var dv=new DataView(buf);
  var wv=dv.getUint32(4,true),wi=dv.getUint32(8,true);
  var rv=dv.getUint32(12,true),ri=dv.getUint32(16,true);
  var nw=dv.getUint32(20,true),scale=dv.getFloat32(24,true);
  var off=28;
  function readMesh(nv,ni,mat){
    var q=new Int16Array(buf.slice(off,off+nv*6));off+=nv*6;
    var c=new Uint8Array(buf,off,nv*3);off+=nv*3;
    var idx=new Uint32Array(buf.slice(off,off+ni*4));off+=ni*4;
    var pos=new Float32Array(nv*3),col=new Float32Array(nv*3);
    for(var i=0;i<nv*3;i++){pos[i]=q[i]*scale;col[i]=c[i]/255;}
    var g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.BufferAttribute(col,3));
    g.setIndex(new THREE.BufferAttribute(idx,1));
    g.computeVertexNormals();
    var mesh=new THREE.Mesh(g,mat);
    mesh.castShadow=true;mesh.receiveShadow=true;
    scene.add(mesh);
  }
  readMesh(wv,wi,wallMat);
  readMesh(rv,ri,roofMat);
  var q=new Int16Array(buf.slice(off,off+nw*6));off+=nw*6;
  var c=new Uint8Array(buf,off,nw*3);
  var pos=new Float32Array(nw*3),col=new Float32Array(nw*3);
  for(var i=0;i<nw*3;i++){pos[i]=q[i]*scale;col[i]=c[i]/255;}
  var wg=new THREE.BufferGeometry();
  wg.setAttribute('position',new THREE.BufferAttribute(pos,3));
  wg.setAttribute('color',new THREE.BufferAttribute(col,3));
  winMat=new THREE.PointsMaterial({size:1.6,vertexColors:true,transparent:true,opacity:0.85,
    blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true});
  scene.add(new THREE.Points(wg,winMat));
}

// ---------- city ground layer ----------
var toyohiraLine=[], soseiLine=[];
function mergeRiverSegs(segs){
  var pts=[];
  segs.forEach(function(s){s.forEach(function(p){pts.push(p);});});
  pts.sort(function(a,b){return a[1]-b[1];});
  var out=[];
  pts.forEach(function(p){
    if(!out.length||Math.hypot(p[0]-out[out.length-1][0],p[1]-out[out.length-1][1])>18)out.push(p);
  });
  return chaikin(out,2);
}
function riverXAt(line,z){
  if(!line.length)return 1e9;
  var best=line[0],bd=1e18;
  for(var i=0;i<line.length;i++){var d=Math.abs(line[i][1]-z);if(d<bd){bd=d;best=line[i];}}
  return best[0];
}

function buildCity(city){
  toyohiraLine=mergeRiverSegs(city.rivers.toyohira);
  soseiLine=mergeRiverSegs(city.rivers.sosei);

  // ---- roads (base + major overlay) ----
  var rp=[],ri=[],rv2=0, mp=[],mi=[],mv=0, carSegs=[], lampPts=[];
  var markW=[],markY=[]; // lane marking quads {p:[...]}
  function quad(arr,a,b,off0,off1,y){
    var dx=b[0]-a[0],dz=b[1]-a[1],ln=Math.hypot(dx,dz)||1;
    var nx=-dz/ln,nz=dx/ln;
    arr.push(a[0]+nx*off0,y,a[1]+nz*off0, a[0]+nx*off1,y,a[1]+nz*off1,
             b[0]+nx*off0,y,b[1]+nz*off0, b[0]+nx*off1,y,b[1]+nz*off1);
  }
  function quadIdx(arr,base){arr.push(base,base+1,base+2,base+1,base+3,base+2);}
  var markWI=[],markYI=[];
  function addMark(arr,idxArr,a,b,off,w2,y){
    var base=arr.length/3;
    quad(arr,a,b,off-w2/2,off+w2/2,y);quadIdx(idxArr,base);
  }
  function addDash(arr,idxArr,a,b,off,w2,y,dash,gap){
    var dx=b[0]-a[0],dz=b[1]-a[1],ln=Math.hypot(dx,dz);
    if(ln<4)return;
    var ux=dx/ln,uz=dz/ln;
    for(var d=0;d<ln;d+=dash+gap){
      var e=Math.min(d+dash,ln);
      addMark(arr,idxArr,[a[0]+ux*d,a[1]+uz*d],[a[0]+ux*e,a[1]+uz*e],off,w2,y);
    }
  }
  city.roads.forEach(function(rd){
    var hw=rd.w/2;
    for(var i=0;i<rd.p.length-1;i++){
      var a=rd.p[i],b=rd.p[i+1];
      var ln=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(ln<1)continue;
      quad(rp,a,b,hw,-hw,0.02);quadIdx(ri,rv2);rv2+=4;
      if(rd.w>=13){
        quad(mp,a,b,hw+1.4,-hw-1.4,0.035);quadIdx(mi,mv);mv+=4;
        if(ln>36)carSegs.push({a:a,b:b,len:ln,w:rd.w,lanes:rd.l||Math.max(2,Math.round(rd.w/3.6))});
      }
      // lane markings
      if(rd.w>=10.5&&!rd.b){
        var y=0.075;
        addMark(markW,markWI,a,b,hw-0.45,0.28,y);
        addMark(markW,markWI,a,b,-hw+0.45,0.28,y);
        var lanes=rd.l||Math.max(2,Math.round(rd.w/3.6));
        if(!rd.o){
          if(rd.w>=15)addMark(markY,markYI,a,b,0,0.32,y);
          else addDash(markW,markWI,a,b,0,0.3,y,3,4.5);
        }
        for(var li=1;li<lanes;li++){
          var off=-hw+rd.w*li/lanes;
          if(Math.abs(off)<0.8)continue;
          addDash(markW,markWI,a,b,off,0.24,y,2.6,4.2);
        }
      } else if(rd.w>=8&&!rd.b){
        addDash(markW,markWI,a,b,0,0.26,0.07,2.6,4.5);
      }
      // street lamps along major roads
      if(rd.w>=13){
        var steps=Math.floor(ln/46);
        for(var si=0;si<=steps;si++){
          var t=steps?si/steps:0.5;
          var dx2=b[0]-a[0],dz2=b[1]-a[1],nx2=-dz2/ln,nz2=dx2/ln;
          var side=(si%2?1:-1)*(hw+1.2);
          lampPts.push(a[0]+dx2*t+nx2*side,6.2,a[1]+dz2*t+nz2*side);
        }
      }
    }
  });
  function meshFrom(pos,idx,mat,y){
    var g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setIndex(idx);g.computeVertexNormals();
    var m=new THREE.Mesh(g,mat);m.receiveShadow=true;scene.add(m);return m;
  }
  meshFrom(rp,ri,roadMat);
  meshFrom(mp,mi,majorRoadMat);

  // ---- crosswalks at major intersections ----
  var majors=[];
  city.roads.forEach(function(rd){
    if(rd.w<13.5)return;
    for(var i=0;i<rd.p.length-1;i++)majors.push({a:rd.p[i],b:rd.p[i+1],w:rd.w});
  });
  var hash={};
  majors.forEach(function(s,si){
    var minx=Math.min(s.a[0],s.b[0]),maxx=Math.max(s.a[0],s.b[0]);
    var minz=Math.min(s.a[1],s.b[1]),maxz=Math.max(s.a[1],s.b[1]);
    for(var gx=Math.floor(minx/90);gx<=Math.floor(maxx/90);gx++)
      for(var gz=Math.floor(minz/90);gz<=Math.floor(maxz/90);gz++){
        var k=gx+','+gz;(hash[k]=hash[k]||[]).push(si);
      }
  });
  var seen={},crossCount=0;
  function segIntersect(s,t){
    var d1x=s.b[0]-s.a[0],d1z=s.b[1]-s.a[1],d2x=t.b[0]-t.a[0],d2z=t.b[1]-t.a[1];
    var den=d1x*d2z-d1z*d2x;
    if(Math.abs(den)<1e-6)return null;
    var u=((t.a[0]-s.a[0])*d2z-(t.a[1]-s.a[1])*d2x)/den;
    var v=((t.a[0]-s.a[0])*d1z-(t.a[1]-s.a[1])*d1x)/den;
    if(u<0.02||u>0.98||v<0.02||v>0.98)return null;
    var ang=Math.abs(Math.atan2(d1z,d1x)-Math.atan2(d2z,d2x))%Math.PI;
    if(ang<0.5||ang>Math.PI-0.5)return null;
    return [s.a[0]+d1x*u,s.a[1]+d1z*u];
  }
  function crosswalk(cx,cz,dirx,dirz,width){
    // zebra band across a road running along (dirx,dirz)
    var nx=-dirz,nz=dirx;
    for(var o=-width/2+0.8;o<width/2-0.6;o+=1.7){
      var a=[cx+nx*o-dirx*1.7,cz+nz*o-dirz*1.7];
      var b=[cx+nx*o+dirx*1.7,cz+nz*o+dirz*1.7];
      var base=markW.length/3;
      quad(markW,a,b,0.45,-0.45,0.08);quadIdx(markWI,base);
    }
  }
  Object.keys(hash).forEach(function(k){
    var list=hash[k];
    for(var i=0;i<list.length&&crossCount<260;i++)for(var j=i+1;j<list.length;j++){
      var s=majors[list[i]],t=majors[list[j]];
      var p=segIntersect(s,t);if(!p)continue;
      var key=Math.round(p[0]/28)+','+Math.round(p[1]/28);
      if(seen[key])continue;seen[key]=1;crossCount++;
      [[s,t],[t,s]].forEach(function(pair){
        var rd=pair[0],other=pair[1];
        var dx=rd.b[0]-rd.a[0],dz=rd.b[1]-rd.a[1],ln=Math.hypot(dx,dz)||1;
        var ux=dx/ln,uz=dz/ln,off=other.w/2+3.2;
        crosswalk(p[0]+ux*off,p[1]+uz*off,ux,uz,rd.w-1.6);
        crosswalk(p[0]-ux*off,p[1]-uz*off,ux,uz,rd.w-1.6);
      });
    }
  });
  meshFrom(markW,markWI,markMat);
  meshFrom(markY,markYI,markYellowMat);

  // ---- cars ----
  var NCAR=520,carPos=new Float32Array(NCAR*3),carCol=new Float32Array(NCAR*3);
  carData=[];
  for(var ci=0;ci<NCAR;ci++){
    var seg=carSegs[Math.floor(Math.random()*carSegs.length)];
    var dir=Math.random()<0.5?1:-1;
    var laneMax=Math.max(1.8,seg.w/2-2.2);
    carData.push({seg:seg,t:Math.random(),dir:dir,
      sp:(8+Math.random()*11)/seg.len,
      lane:dir*(1.9+Math.random()*(laneMax-1.9))});
    if(dir>0){carCol[ci*3]=1;carCol[ci*3+1]=0.93;carCol[ci*3+2]=0.78;}
    else{carCol[ci*3]=1;carCol[ci*3+1]=0.25;carCol[ci*3+2]=0.18;}
  }
  var cg=new THREE.BufferGeometry();
  cg.setAttribute('position',new THREE.BufferAttribute(carPos,3));
  cg.setAttribute('color',new THREE.BufferAttribute(carCol,3));
  carMat=new THREE.PointsMaterial({size:2.7,vertexColors:true,transparent:true,opacity:0.9,
    map:softTex,blending:THREE.AdditiveBlending,depthWrite:false});
  window.__carGeo=cg;
  scene.add(new THREE.Points(cg,carMat));

  // ---- street lamps + wet reflection glow ----
  var lg=new THREE.BufferGeometry();
  lg.setAttribute('position',new THREE.Float32BufferAttribute(lampPts,3));
  lampMat=new THREE.PointsMaterial({color:0xffb45e,size:3.6,transparent:true,opacity:0.85,
    map:softTex,blending:THREE.AdditiveBlending,depthWrite:false});
  scene.add(new THREE.Points(lg,lampMat));
  var wetPts=[];
  for(var wi2=0;wi2<lampPts.length;wi2+=3)wetPts.push(lampPts[wi2],0.35,lampPts[wi2+2]);
  var wg2=new THREE.BufferGeometry();
  wg2.setAttribute('position',new THREE.Float32BufferAttribute(wetPts,3));
  scene.add(new THREE.Points(wg2,wetGlowMat));

  // ---- green areas ----
  var gp=[],gi=[],gv=0;
  city.green.forEach(function(poly){
    var flat=[];poly.forEach(function(p){flat.push(p[0],p[1]);});
    var tris=earcut(flat);
    poly.forEach(function(p){gp.push(p[0],0.045,p[1]);});
    tris.forEach(function(t){gi.push(gv+t);});
    gv+=poly.length;
  });
  meshFrom(gp,gi,greenMat);

  buildRivers(city);
  buildBridges(city);
  buildOdori();
  buildTanukikoji(city);
  buildNeon(city);
  buildTower();
  buildTrees(city);
}

// ---------- rivers ----------
var flowPoints=[];
function makeRiver(line,waterW,bankW,y,flowCount){
  var bank=new THREE.Mesh(ribbonGeo(line,bankW,y-0.02,0.01),bankMat);
  bank.receiveShadow=true;scene.add(bank);
  var mat=new THREE.MeshPhongMaterial({color:0x3d6a8a,shininess:110,specular:0xbfe0f2,
    map:flowTex,transparent:true,opacity:0.94});
  riverMats.push(mat);
  var water=new THREE.Mesh(ribbonGeo(line,waterW,y,0.012),mat);
  scene.add(water);
  // flow sparkle points drifting downstream (south -> north = -z)
  var pos=new Float32Array(flowCount*3),meta=[];
  for(var i=0;i<flowCount;i++){
    var idx=Math.floor(Math.random()*line.length);
    meta.push({i:idx,off:(Math.random()-0.5)*waterW*0.8,sp:14+Math.random()*20});
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  var pts=new THREE.Points(g,new THREE.PointsMaterial({color:0xbfe0f2,size:2.4,
    map:softTex,transparent:true,opacity:0.7,blending:THREE.AdditiveBlending,depthWrite:false}));
  scene.add(pts);
  flowPoints.push({line:line,geo:g,meta:meta,y:y+0.5});
}
function buildRivers(city){
  // Toyohira: wide river + floodplain + east-bank green (no east city)
  var flood=new THREE.Mesh(ribbonGeo(toyohiraLine,340,0.03,0.008),floodMat);
  flood.receiveShadow=true;scene.add(flood);
  var eastLine=toyohiraLine.map(function(p){return [p[0]+330,p[1]];});
  var east=new THREE.Mesh(ribbonGeo(eastLine,420,0.015,0.008),
    new THREE.MeshLambertMaterial({color:0x93a789}));
  east.receiveShadow=true;scene.add(east);
  window.__eastBankMat=east.material;
  makeRiver(toyohiraLine,185,240,0.10,260);
  // Sosei: narrow canal with concrete banks and lamps
  makeRiver(soseiLine,15,27,0.09,110);
  var lampP=[];
  for(var i=0;i<soseiLine.length;i+=3){
    var p=soseiLine[i];
    lampP.push(p[0]-15,5.4,p[1],p[0]+15,5.4,p[1]);
  }
  var lg=new THREE.BufferGeometry();
  lg.setAttribute('position',new THREE.Float32BufferAttribute(lampP,3));
  window.__soseiLampMat=new THREE.PointsMaterial({color:0xffd9a0,size:3.2,transparent:true,
    opacity:0.85,map:softTex,blending:THREE.AdditiveBlending,depthWrite:false});
  scene.add(new THREE.Points(lg,window.__soseiLampMat));
  // promenade paths both sides of Sosei
  [-11.5,11.5].forEach(function(off){
    var line=soseiLine.map(function(p){return [p[0]+off,p[1]];});
    var path=new THREE.Mesh(ribbonGeo(line,3.4,0.07,0.02),pathMat);
    scene.add(path);
  });
}

// ---------- bridges ----------
function buildBridges(city){
  var deckPos=[],deckIdx=[],dv=0,railPts=[],pierGeo=new THREE.CylinderGeometry(1.6,2.0,9,7);
  var piers=[];
  city.roads.forEach(function(rd){
    if(!rd.b)return;
    for(var i=0;i<rd.p.length-1;i++){
      var a=rd.p[i],b=rd.p[i+1];
      var ln=Math.hypot(b[0]-a[0],b[1]-a[1]);if(ln<2)continue;
      var dx=b[0]-a[0],dz=b[1]-a[1],nx=-dz/ln,nz=dx/ln,hw=rd.w/2;
      var y=5.2;
      deckPos.push(a[0]+nx*hw,y,a[1]+nz*hw, a[0]-nx*hw,y,a[1]-nz*hw,
                   b[0]+nx*hw,y,b[1]+nz*hw, b[0]-nx*hw,y,b[1]-nz*hw);
      deckIdx.push(dv,dv+1,dv+2,dv+1,dv+3,dv+2);dv+=4;
      // rails
      [hw,-hw].forEach(function(off){
        railPts.push(a[0]+nx*off,y+1.15,a[1]+nz*off,b[0]+nx*off,y+1.15,b[1]+nz*off);
        railPts.push(a[0]+nx*off,y+0.55,a[1]+nz*off,b[0]+nx*off,y+0.55,b[1]+nz*off);
      });
      var steps=Math.floor(ln/42);
      for(var si=1;si<steps;si++){
        var t=si/steps;
        piers.push([a[0]+dx*t,a[1]+dz*t]);
      }
      // lane line on deck
      if(rd.w>=11){
        var base=window.__deckMarkBase||0;
      }
    }
  });
  if(dv){
    var g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(deckPos,3));
    g.setIndex(deckIdx);g.computeVertexNormals();
    var deck=new THREE.Mesh(g,new THREE.MeshPhongMaterial({color:0x6d7484,shininess:20,
      specular:0x44546a,side:THREE.DoubleSide}));
    deck.castShadow=true;scene.add(deck);
    window.__deckMat=deck.material;
    var rg=new THREE.BufferGeometry();
    rg.setAttribute('position',new THREE.Float32BufferAttribute(railPts,3));
    scene.add(new THREE.LineSegments(rg,railMat));
    var pierMesh=new THREE.InstancedMesh(pierGeo,bridgeMat,Math.max(1,piers.length));
    var m4=new THREE.Matrix4();
    piers.forEach(function(p,i){
      m4.makeTranslation(p[0],0.6,p[1]);
      pierMesh.setMatrixAt(i,m4);
    });
    pierMesh.count=piers.length;
    scene.add(pierMesh);
  }
}

// ---------- Odori Park ----------
var ODORI_TH=0.184; // 10.54deg; park axis direction in xz is -10.54deg from +x
function odoriRot(x,z){ // rotate point about pivot (0,-176) by ODORI_TH (three.js rotation.y sense)
  var c=Math.cos(ODORI_TH),sn=Math.sin(ODORI_TH),dx=x,dz=z+176;
  return [dx*c+dz*sn, -dx*sn+dz*c-176];
}
var fountainSpray=null,fountainPos=null;
function buildOdori(){
  var group=new THREE.Group();
  var z0=-134,z1=-202,zc=(z0+z1)/2,depth=z0-z1; // real park width 68m, centerline across=-165
  var benchPts=[],lampPolePts=[],lampGlowPts=[],flowerPts=[],flowerCols=[];
  var flowerPalette=[[0.92,0.45,0.55],[0.98,0.85,0.4],[0.95,0.95,0.92],[0.75,0.4,0.75],[0.95,0.55,0.3]];
  // 12 real blocks (Nishi 1-12) between cross streets; boundaries measured
  // from OSM roads crossing the park axis (along-coords; local x = along-32).
  // East of 300 is the TV tower block, west of -1253 is the archives (Nishi 13).
  var bounds=[300,167,38,-91,-221,-350,-479,-608,-737,-872,-995,-1124,-1253];
  for(var bi2=0;bi2<12;bi2++){
    var bx=bounds[bi2+1]-32,bx2=bounds[bi2]-32;
    var w=(bx2-bx)-24,cx=(bx+bx2)/2;
    var lawn=new THREE.Mesh(new THREE.BoxGeometry(w,0.7,depth-14),lawnMat);
    lawn.position.set(cx,0.35,zc);lawn.receiveShadow=true;group.add(lawn);
    // mowing stripes (bands along the park axis)
    var bands=6,bandD=(depth-14)/bands;
    for(var bi=0;bi<bands;bi+=2){
      var stripe=new THREE.Mesh(new THREE.BoxGeometry(w,0.76,bandD),lawnStripeMat);
      stripe.position.set(cx,0.38,zc-(depth-14)/2+bandD*(bi+0.5));
      stripe.receiveShadow=true;group.add(stripe);
    }
    // curb frame around the block
    [[w+1.2,1.1,cx,zc-(depth-14)/2],[w+1.2,1.1,cx,zc+(depth-14)/2]].forEach(function(c){
      var curb=new THREE.Mesh(new THREE.BoxGeometry(c[0],0.95,c[1]),curbMat);
      curb.position.set(c[2],0.47,c[3]);group.add(curb);
    });
    [-1,1].forEach(function(side){
      var curb2=new THREE.Mesh(new THREE.BoxGeometry(1.1,0.95,depth-14),curbMat);
      curb2.position.set(cx+side*w/2,0.47,zc);group.add(curb2);
    });
    // cross path + center path, with pale edge lines
    var path=new THREE.Mesh(new THREE.BoxGeometry(w,0.84,7.5),pathMat);
    path.position.set(cx,0.42,zc);path.receiveShadow=true;group.add(path);
    var path2=new THREE.Mesh(new THREE.BoxGeometry(6.5,0.84,depth-14),pathMat);
    path2.position.set(cx,0.42,zc);path2.receiveShadow=true;group.add(path2);
    [-4.1,4.1].forEach(function(off){
      var edge=new THREE.Mesh(new THREE.BoxGeometry(w,0.88,0.55),curbMat);
      edge.position.set(cx,0.44,zc+off);group.add(edge);
    });
    // hedges along both long edges (gap at the cross path)
    [-1,1].forEach(function(side){
      [-1,1].forEach(function(half){
        var hedge=new THREE.Mesh(new THREE.BoxGeometry(w/2-7,1.25,1.7),hedgeMat);
        hedge.position.set(cx+half*(w/4+1.5),0.95,zc+side*(depth/2-11));
        hedge.castShadow=true;group.add(hedge);
      });
    });
    // flower beds with dotted blooms
    [-21,21].forEach(function(off){
      var bed=new THREE.Mesh(new THREE.BoxGeometry(w-18,0.9,4.5),window.__flowerMat||
        (window.__flowerMat=new THREE.MeshLambertMaterial({color:0xc45a72})));
      bed.position.set(cx,0.45,zc+off);group.add(bed);
      var bedEdge=new THREE.Mesh(new THREE.BoxGeometry(w-16,0.6,5.6),curbMat);
      bedEdge.position.set(cx,0.3,zc+off);group.add(bedEdge);
      for(var fi=0;fi<46;fi++){
        flowerPts.push(cx+(Math.random()-0.5)*(w-22),1.15+Math.random()*0.35,
          zc+off+(Math.random()-0.5)*3.6);
        var fc=flowerPalette[Math.floor(Math.random()*flowerPalette.length)];
        flowerCols.push(fc[0],fc[1],fc[2]);
      }
    });
    // benches facing the center path + lamps along it
    for(var bo=-42;bo<=42;bo+=28){
      benchPts.push([cx+bo,zc-6.2,0]);benchPts.push([cx+bo+12,zc+6.2,Math.PI]);
    }
    [-44,0,44].forEach(function(lo){
      lampPolePts.push([cx+lo,zc-5.6]);lampPolePts.push([cx+lo+19,zc+5.6]);
      lampGlowPts.push(cx+lo,5.9,zc-5.6,cx+lo+19,5.9,zc+5.6);
    });
  }
  // benches (instanced, seat + back + legs merged)
  var benchGeo=mergeGeos([
    [new THREE.BoxGeometry(3.4,0.22,1.05),xform(0,0.95,0)],
    [new THREE.BoxGeometry(3.4,0.9,0.18),xform(0,1.55,-0.5,-0.18,0,0)],
    [new THREE.BoxGeometry(0.22,0.95,0.9),xform(-1.45,0.47,0)],
    [new THREE.BoxGeometry(0.22,0.95,0.9),xform(1.45,0.47,0)]
  ]);
  var benchMesh=new THREE.InstancedMesh(benchGeo,benchMat,benchPts.length);
  benchPts.forEach(function(bp,i){
    benchMesh.setMatrixAt(i,xform(bp[0],0.45,bp[1],0,bp[2],0));
  });
  benchMesh.castShadow=true;group.add(benchMesh);
  // park lamps: poles + warm glow
  var poleGeo=mergeGeos([
    [new THREE.CylinderGeometry(0.14,0.2,5.6,6),xform(0,2.8,0)],
    [new THREE.SphereGeometry(0.55,8,6),xform(0,5.9,0)]
  ]);
  var poleMesh=new THREE.InstancedMesh(poleGeo,
    new THREE.MeshLambertMaterial({color:0x3c4148}),lampPolePts.length);
  lampPolePts.forEach(function(lp,i){
    poleMesh.setMatrixAt(i,xform(lp[0],0.4,lp[1]));
  });
  group.add(poleMesh);
  var plg=new THREE.BufferGeometry();
  plg.setAttribute('position',new THREE.Float32BufferAttribute(lampGlowPts,3));
  window.__parkLampMat=new THREE.PointsMaterial({color:0xffc98a,size:7,transparent:true,
    opacity:0.8,map:softTex,blending:THREE.AdditiveBlending,depthWrite:false});
  group.add(new THREE.Points(plg,window.__parkLampMat));
  // flower blooms
  var fpg=new THREE.BufferGeometry();
  fpg.setAttribute('position',new THREE.Float32BufferAttribute(flowerPts,3));
  fpg.setAttribute('color',new THREE.Float32BufferAttribute(flowerCols,3));
  window.__flowerPtsMat=new THREE.PointsMaterial({size:1.9,vertexColors:true,transparent:true,
    opacity:0.95,map:softTex,depthWrite:false});
  group.add(new THREE.Points(fpg,window.__flowerPtsMat));
  // fountain (3-chome area): plaza, two-tier basin, falling sheet
  var fx=-58,fz=zc; // Nishi 3-chome fountain, block center
  var plaza=new THREE.Mesh(new THREE.CylinderGeometry(17.5,17.5,0.55,28),pathMat);
  plaza.position.set(fx,0.5,fz);plaza.receiveShadow=true;group.add(plaza);
  var plazaRing=new THREE.Mesh(new THREE.TorusGeometry(17.5,0.45,6,36),curbMat);
  plazaRing.rotation.x=Math.PI/2;plazaRing.position.set(fx,0.75,fz);group.add(plazaRing);
  var stoneMat=new THREE.MeshLambertMaterial({color:0xb8b0a0});
  var basin=new THREE.Mesh(new THREE.CylinderGeometry(12.1,13.2,1.7,28),stoneMat); // pool dia 24.2m
  basin.position.set(fx,1.15,fz);basin.castShadow=true;group.add(basin);
  var rim=new THREE.Mesh(new THREE.TorusGeometry(12.1,0.55,7,32),stoneMat);
  rim.rotation.x=Math.PI/2;rim.position.set(fx,2.0,fz);group.add(rim);
  var fwater=new THREE.Mesh(new THREE.CylinderGeometry(11.4,11.4,0.5,28),fountainWaterMat);
  fwater.position.set(fx,1.85,fz);group.add(fwater);
  var pillar=new THREE.Mesh(new THREE.CylinderGeometry(0.9,1.7,6.2,10),stoneMat);
  pillar.position.set(fx,4.6,fz);pillar.castShadow=true;group.add(pillar);
  var bowl=new THREE.Mesh(new THREE.CylinderGeometry(4.6,2.4,1.1,20),stoneMat);
  bowl.position.set(fx,7.6,fz);bowl.castShadow=true;group.add(bowl);
  var bowlWater=new THREE.Mesh(new THREE.CylinderGeometry(4.2,4.2,0.35,20),fountainWaterMat);
  bowlWater.position.set(fx,8.15,fz);group.add(bowlWater);
  var finial=new THREE.Mesh(new THREE.SphereGeometry(0.95,10,8),stoneMat);
  finial.position.set(fx,9.3,fz);group.add(finial);
  var sheet=new THREE.Mesh(new THREE.CylinderGeometry(4.4,11.4,5.4,28,1,true),
    window.__fountainSheetMat=new THREE.MeshBasicMaterial({color:0xcfe9ff,transparent:true,
      opacity:0.25,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  sheet.position.set(fx,5.2,fz);group.add(sheet);
  // rim lights around the basin
  var rimPts=[];
  for(var ri=0;ri<14;ri++){
    var ra=ri/14*Math.PI*2;
    rimPts.push(fx+Math.cos(ra)*14.6,1.6,fz+Math.sin(ra)*14.6);
  }
  var rlg=new THREE.BufferGeometry();
  rlg.setAttribute('position',new THREE.Float32BufferAttribute(rimPts,3));
  window.__fountainLampMat=new THREE.PointsMaterial({color:0xbfe4ff,size:5,transparent:true,
    opacity:0.7,map:softTex,blending:THREE.AdditiveBlending,depthWrite:false});
  group.add(new THREE.Points(rlg,window.__fountainLampMat));
  var N=340;fountainPos=new Float32Array(N*3);
  fountainSpray={n:N,meta:[],cx:fx,cz:fz};
  for(var i=0;i<N;i++){
    fountainSpray.meta.push({a:Math.random()*Math.PI*2,r:3+Math.random()*8.5,
      ph:Math.random(),sp:0.55+Math.random()*0.5});
  }
  var fg=new THREE.BufferGeometry();
  fg.setAttribute('position',new THREE.Float32BufferAttribute(fountainPos,3));
  fountainSpray.geo=fg;
  group.add(new THREE.Points(fg,sprayMat));
  // snow festival sculptures (visible when snow cover high)
  window.__snowBlocks=new THREE.Group();
  var snowMat=new THREE.MeshLambertMaterial({color:0xf4f7fb});
  var snowLightPts=[];
  for(var sbi=0;sbi<12;sbi++){
    if(sbi===2)continue; // keep Nishi 3 fountain clear
    var sx=(bounds[sbi+1]+bounds[sbi])/2-32-58;
    for(var k=0;k<3;k++){
      var bw=10+Math.random()*16,bh=3.5+Math.random()*6.5,bd=8+Math.random()*10;
      var px=sx+20+k*38,pz=zc+(k-1)*19;
      var platform=new THREE.Mesh(new THREE.BoxGeometry(bw+4,0.9,bd+4),snowMat);
      platform.position.set(px,0.95,pz);window.__snowBlocks.add(platform);
      var block=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),snowMat);
      block.position.set(px,bh/2+1.4,pz);block.rotation.y=(Math.random()-0.5)*0.14;
      block.castShadow=true;window.__snowBlocks.add(block);
      var cap=new THREE.Mesh(new THREE.BoxGeometry(bw*0.55,bh*0.45,bd*0.6),snowMat);
      cap.position.set(px+(Math.random()-0.5)*3,bh+1.4+bh*0.22,pz);
      cap.rotation.y=(Math.random()-0.5)*0.3;cap.castShadow=true;
      window.__snowBlocks.add(cap);
      snowLightPts.push(px-bw/2-2.5,2.2,pz+bd/2+2.5,px+bw/2+2.5,2.2,pz+bd/2+2.5);
    }
  }
  var slg=new THREE.BufferGeometry();
  slg.setAttribute('position',new THREE.Float32BufferAttribute(snowLightPts,3));
  window.__snowLightMat=new THREE.PointsMaterial({color:0xffd9a0,size:6,transparent:true,
    opacity:0.7,map:softTex,blending:THREE.AdditiveBlending,depthWrite:false});
  window.__snowBlocks.add(new THREE.Points(slg,window.__snowLightMat));
  group.add(window.__snowBlocks);
  // Nishi 12 rose garden: canal 82m x 2.1m along the axis + rose beds
  var canal=new THREE.Mesh(new THREE.BoxGeometry(82,0.5,2.4),fountainWaterMat);
  canal.position.set(-1220,0.75,zc);group.add(canal);
  [-13,13].forEach(function(off){
    var rose=new THREE.Mesh(new THREE.BoxGeometry(88,0.95,9),
      new THREE.MeshLambertMaterial({color:0xb84a62}));
    rose.position.set(-1220,0.55,zc+off);group.add(rose);
  });
  // Sapporo City Archives (former court, Nishi 13) closing the west end:
  // pale stone block with dark hipped roof, just west of the park
  var archMat=new THREE.MeshLambertMaterial({color:0xcbbfa4});
  var arch=new THREE.Mesh(new THREE.BoxGeometry(64,17,34),archMat);
  arch.position.set(-1362,8.5,zc);arch.castShadow=true;group.add(arch);
  var archRoof=new THREE.Mesh(new THREE.CylinderGeometry(0.1,26,9,4),
    new THREE.MeshLambertMaterial({color:0x4a4f55}));
  archRoof.rotation.y=Math.PI/4;archRoof.scale.set(1.55,1,0.82);
  archRoof.position.set(-1362,21.5,zc);archRoof.castShadow=true;group.add(archRoof);
  var archTower=new THREE.Mesh(new THREE.BoxGeometry(11,25,11),archMat);
  archTower.position.set(-1362,12.5,zc);archTower.castShadow=true;group.add(archTower);
  var archCap=new THREE.Mesh(new THREE.ConeGeometry(8.6,7,4),
    new THREE.MeshLambertMaterial({color:0x3d434a}));
  archCap.rotation.y=Math.PI/4;archCap.position.set(-1362,28.5,zc);group.add(archCap);
  // Real Odori axis is tilted -10.6deg from due east (measured from OSM park
  // polygon / pedestrian paths in city2.json: west end (-1260,65) to east
  // end (380,-240)). Rotate the strip onto that axis about pivot (0,-176).
  group.rotation.y=ODORI_TH;
  group.position.set(32.2,0,-3.0);
  scene.add(group);
}

// ---------- Tanukikoji arcade ----------
function buildTanukikoji(city){
  var segs=[
    [[-178,240],[-58,217]],[[-43,214],[60,195]],
    [[89,189],[196,170]],[[210,167],[330,145]]
  ];
  var roofPos=[],roofIdx=[],rv3=0;
  var signPos=[],signCol=[],signIdx=[],sv=0;
  var palette=[[1,.25,.55],[.2,.85,1],[1,.75,.2],[.55,.4,1],[.3,1,.6],[1,.45,.15],[1,.9,.5]];
  var lanternPts=[];
  segs.forEach(function(seg){
    var a=seg[0],b=seg[1];
    var dx=b[0]-a[0],dz=b[1]-a[1],ln=Math.hypot(dx,dz);
    var nx=-dz/ln,nz=dx/ln;
    var steps=Math.ceil(ln/10);
    var arc=[[-7.5,10.5],[-5,13.2],[0,14.6],[5,13.2],[7.5,10.5]];
    var rowStart=rv3;
    for(var i=0;i<=steps;i++){
      var t=i/steps,cx=a[0]+dx*t,cz=a[1]+dz*t;
      arc.forEach(function(ap){
        roofPos.push(cx+nx*ap[0],ap[1],cz+nz*ap[0]);
      });
      if(i>0){
        var base=rowStart+(i-1)*arc.length;
        for(var k=0;k<arc.length-1;k++){
          roofIdx.push(base+k,base+k+1,base+arc.length+k);
          roofIdx.push(base+k+1,base+arc.length+k+1,base+arc.length+k);
        }
      }
      rv3+=arc.length;
      if(i%2===0)lanternPts.push(cx,9.2,cz);
    }
    // glowing shop signs along both sides
    for(var d=6;d<ln-4;d+=7+Math.random()*6){
      var t2=d/ln,cx2=a[0]+dx*t2,cz2=a[1]+dz*t2;
      [-1,1].forEach(function(side){
        if(Math.random()<0.25)return;
        var ox=nx*side*7.6,oz=nz*side*7.6;
        var ux=dx/ln*3.4,uz=dz/ln*3.4;
        var h0=2.6,h1=5.2+Math.random()*3.2;
        signPos.push(cx2+ox-ux,h0,cz2+oz-uz, cx2+ox+ux,h0,cz2+oz+uz,
                     cx2+ox+ux,h1,cz2+oz+uz, cx2+ox-ux,h1,cz2+oz-uz);
        var nc=palette[Math.floor(Math.random()*palette.length)];
        for(var k2=0;k2<4;k2++)signCol.push(nc[0],nc[1],nc[2]);
        signIdx.push(sv,sv+1,sv+2,sv,sv+2,sv+3);sv+=4;
      });
    }
    // warm light strip on the arcade floor
    var strip=new THREE.Mesh(ribbonGeo([a,b],13,0.16,0.02),arcadeGlowMat);
    scene.add(strip);
  });
  var rg=new THREE.BufferGeometry();
  rg.setAttribute('position',new THREE.Float32BufferAttribute(roofPos,3));
  rg.setIndex(roofIdx);rg.computeVertexNormals();
  var roof=new THREE.Mesh(rg,arcadeRoofMat);
  roof.castShadow=true;scene.add(roof);
  var sg=new THREE.BufferGeometry();
  sg.setAttribute('position',new THREE.Float32BufferAttribute(signPos,3));
  sg.setAttribute('color',new THREE.Float32BufferAttribute(signCol,3));
  sg.setIndex(signIdx);
  window.__arcadeSignMat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,
    opacity:0.9,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false});
  scene.add(new THREE.Mesh(sg,window.__arcadeSignMat));
  var lg=new THREE.BufferGeometry();
  lg.setAttribute('position',new THREE.Float32BufferAttribute(lanternPts,3));
  window.__lanternMat=new THREE.PointsMaterial({color:0xffd9a0,size:3.4,transparent:true,
    opacity:0.9,map:softTex,blending:THREE.AdditiveBlending,depthWrite:false});
  scene.add(new THREE.Points(lg,window.__lanternMat));
}

// ---------- neon (Susukino / Tanukikoji buildings) ----------
function buildNeon(city){
  var neonPos=[],neonCol=[],neonIdx=[],nv=0;
  var palette=[[1,.25,.55],[.2,.85,1],[1,.75,.2],[.55,.4,1],[.3,1,.6],[1,.45,.15],[1,.35,.35]];
  city.buildings.forEach(function(b){
    var pts=b.p,h=b.h;
    if(pts.length>1&&pts[0][0]===pts[pts.length-1][0]&&pts[0][1]===pts[pts.length-1][1])pts=pts.slice(0,-1);
    if(pts.length<3||h>140)return;
    var cx=0,cz=0;pts.forEach(function(p){cx+=p[0];cz+=p[1];});cx/=pts.length;cz/=pts.length;
    var dSus=Math.hypot(cx-146,cz-409),dTan=Math.hypot(cx-122,cz-188);
    if((dSus<260||dTan<170)&&h>9&&Math.random()<0.75){
      var nSign=1+Math.floor(Math.random()*3);
      for(var si=0;si<nSign;si++){
        var ei=Math.floor(Math.random()*pts.length);
        var ea=pts[ei],eb=pts[(ei+1)%pts.length];
        var edx=eb[0]-ea[0],edz=eb[1]-ea[1],elen=Math.hypot(edx,edz)||1;
        var enx=-edz/elen,enz=edx/elen;
        if((cx-ea[0])*enx+(cz-ea[1])*enz>0){enx=-enx;enz=-enz;}
        var tt=0.2+Math.random()*0.6,sx=ea[0]+edx*tt+enx*0.9,sz=ea[1]+edz*tt+enz*0.9;
        var sw=1.8+Math.random()*2.2,sh=4+Math.random()*(h-5);
        var ux=edx/elen*sw/2,uz=edz/elen*sw/2;
        neonPos.push(sx-ux,2.5,sz-uz,sx+ux,2.5,sz+uz,sx+ux,2.5+sh,sz+uz,sx-ux,2.5+sh,sz-uz);
        var nc=palette[Math.floor(Math.random()*palette.length)];
        for(var nk=0;nk<4;nk++)neonCol.push(nc[0],nc[1],nc[2]);
        neonIdx.push(nv,nv+1,nv+2,nv,nv+2,nv+3);nv+=4;
      }
    }
  });
  var ng=new THREE.BufferGeometry();
  ng.setAttribute('position',new THREE.Float32BufferAttribute(neonPos,3));
  ng.setAttribute('color',new THREE.Float32BufferAttribute(neonCol,3));
  ng.setIndex(neonIdx);
  neonMat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0.9,
    side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false});
  scene.add(new THREE.Mesh(ng,neonMat));
  // big Susukino sign board (generic, no brand)
  var c=document.createElement('canvas');c.width=256;c.height=384;
  var g=c.getContext('2d');
  g.fillStyle='#101828';g.fillRect(0,0,256,384);
  g.strokeStyle='#ffd23e';g.lineWidth=10;g.strokeRect(12,12,232,360);
  g.fillStyle='#ffe9a8';g.font='bold 92px "Noto Serif JP",serif';
  g.textAlign='center';
  'すすきの'.split('').forEach(function(ch,i){g.fillText(ch,128,118+i*92);});
  var signTex=new THREE.CanvasTexture(c);
  window.__susukinoSignMat=new THREE.MeshBasicMaterial({map:signTex,transparent:true,opacity:0.95,side:THREE.DoubleSide});
  var board=new THREE.Mesh(new THREE.PlaneGeometry(15,22.5),window.__susukinoSignMat);
  board.position.set(104,30,386);board.rotation.y=-0.65;
  scene.add(board);
  // NIKKA sign: the landmark neon at the Susukino crossing (user asked for
  // the real name). Dark board, lit lettering, crown mark, bulb border.
  var nc2=document.createElement('canvas');nc2.width=640;nc2.height=320;
  var ng2=nc2.getContext('2d');
  ng2.fillStyle='#0a1428';ng2.fillRect(0,0,640,320);
  ng2.strokeStyle='#ffd23e';ng2.lineWidth=8;ng2.strokeRect(14,14,612,292);
  ng2.fillStyle='#ffd23e';
  for(var bx2=36;bx2<620;bx2+=36){ng2.beginPath();ng2.arc(bx2,30,6,0,7);ng2.fill();
    ng2.beginPath();ng2.arc(bx2,290,6,0,7);ng2.fill();}
  // crown above the lettering
  ng2.beginPath();
  ng2.moveTo(268,86);ng2.lineTo(288,52);ng2.lineTo(308,78);ng2.lineTo(320,46);
  ng2.lineTo(332,78);ng2.lineTo(352,52);ng2.lineTo(372,86);ng2.closePath();ng2.fill();
  ng2.textAlign='center';
  ng2.fillStyle='#fff3d0';ng2.font='bold 118px Georgia,serif';
  ng2.fillText('NIKKA',320,208);
  ng2.fillStyle='#ffd23e';ng2.font='bold 44px Georgia,serif';
  ng2.fillText('W H I S K Y',320,268);
  var nikkaTex=new THREE.CanvasTexture(nc2);
  window.__nikkaSignMat=new THREE.MeshBasicMaterial({map:nikkaTex,transparent:true,opacity:1,side:THREE.DoubleSide});
  var nikka=new THREE.Mesh(new THREE.PlaneGeometry(34,17),window.__nikkaSignMat);
  nikka.position.set(122,44,348);nikka.rotation.y=0.25;
  scene.add(nikka);
  var nikkaBack=new THREE.Mesh(new THREE.BoxGeometry(34.6,17.6,1.2),
    new THREE.MeshLambertMaterial({color:0x1a2030}));
  nikkaBack.position.set(122.3,44,347.2);nikkaBack.rotation.y=0.25;
  scene.add(nikkaBack);
  // Norbesa rooftop ferris wheel (nORIA, Minami 3 Nishi 5): lit ring with
  // cabins on a rooftop, turning slowly
  var ferris=new THREE.Group();
  var fbase=new THREE.Mesh(new THREE.BoxGeometry(46,30,40),
    new THREE.MeshLambertMaterial({color:0x6a5a52}));
  fbase.position.y=15;fbase.castShadow=true;ferris.add(fbase);
  var wheel=new THREE.Group();wheel.position.y=56;
  var rimMat=new THREE.MeshBasicMaterial({color:0xffd9ec});
  window.__ferrisMat=rimMat;
  var rim1=new THREE.Mesh(new THREE.TorusGeometry(22.5,0.55,6,48),rimMat);
  wheel.add(rim1);
  var rim2=new THREE.Mesh(new THREE.TorusGeometry(15,0.35,6,40),
    new THREE.MeshBasicMaterial({color:0x9fd8ff}));
  window.__ferrisMat2=rim2.material;wheel.add(rim2);
  var spokePts=[];
  for(var fi2=0;fi2<12;fi2++){
    var fa=fi2/12*Math.PI*2;
    spokePts.push(0,0,0,Math.cos(fa)*22.5,Math.sin(fa)*22.5,0);
  }
  var spokeGeo=new THREE.BufferGeometry();
  spokeGeo.setAttribute('position',new THREE.Float32BufferAttribute(spokePts,3));
  wheel.add(new THREE.LineSegments(spokeGeo,
    new THREE.LineBasicMaterial({color:0xffe9f4,transparent:true,opacity:0.8})));
  var cabinCols=[0xff5a7a,0xffd23e,0x4ad2ff,0x7dff9a,0xc49aff,0xff9a4a];
  for(var ci=0;ci<16;ci++){
    var ca=ci/16*Math.PI*2;
    var cabin=new THREE.Mesh(new THREE.BoxGeometry(3.4,3.6,3.4),
      new THREE.MeshBasicMaterial({color:cabinCols[ci%cabinCols.length]}));
    cabin.position.set(Math.cos(ca)*22.5,Math.sin(ca)*22.5,0);
    wheel.add(cabin);
  }
  ferris.add(wheel);window.__ferrisWheel=wheel;
  [-1,1].forEach(function(sd){
    var leg=new THREE.Mesh(new THREE.CylinderGeometry(0.7,0.9,30,6),
      new THREE.MeshLambertMaterial({color:0x8a8f98}));
    leg.position.set(sd*9,42,0);leg.rotation.z=sd*0.32;ferris.add(leg);
  });
  ferris.position.set(-156,0,340);ferris.rotation.y=0.184;
  scene.add(ferris);

}

// ---------- TV tower ----------
function buildTower(){
  var tower=new THREE.Group();
  var legPts=[],baseR=17,topR=4.5,deckY=90,topY=147;
  for(var li=0;li<4;li++){
    var ang=li*Math.PI/2+Math.PI/4;
    var bx=Math.cos(ang)*baseR,bz=Math.sin(ang)*baseR;
    var tx=Math.cos(ang)*topR,tz=Math.sin(ang)*topR;
    legPts.push(bx,0,bz,tx,deckY,tz);
    for(var seg2=0;seg2<7;seg2++){
      var f0=seg2/7,f1=(seg2+1)/7;
      var r0=baseR+(topR-baseR)*f0,r1=baseR+(topR-baseR)*f1;
      var a0=ang,a1=ang+Math.PI/2;
      legPts.push(Math.cos(a0)*r0,deckY*f0,Math.sin(a0)*r0,
                  Math.cos(a1)*r1,deckY*f1,Math.sin(a1)*r1);
      legPts.push(Math.cos(a0)*r0,deckY*f0,Math.sin(a0)*r0,
                  Math.cos(a1)*r0,deckY*f0,Math.sin(a1)*r0);
    }
  }
  var legGeo=new THREE.BufferGeometry();
  legGeo.setAttribute('position',new THREE.Float32BufferAttribute(legPts,3));
  window.__towerLineMat=new THREE.LineBasicMaterial({color:0xc23b2a,transparent:true,opacity:0.95});
  tower.add(new THREE.LineSegments(legGeo,window.__towerLineMat));
  // second, offset lattice pass so the legs read as structure, not hairlines
  var leg2=new THREE.LineSegments(legGeo,window.__towerLineMat);
  leg2.position.set(0.55,0,0.55);tower.add(leg2);
  var deck=new THREE.Mesh(new THREE.CylinderGeometry(11,13,10,8),
    new THREE.MeshLambertMaterial({color:0xa83a2c}));
  deck.position.y=deckY+5;tower.add(deck);
  var deckWin=new THREE.Mesh(new THREE.CylinderGeometry(11.3,11.3,4,8),
    new THREE.MeshBasicMaterial({color:0xffd9a0}));
  deckWin.position.y=deckY+6;tower.add(deckWin);
  window.__deckWinMat=deckWin.material;
  var spire=new THREE.Mesh(new THREE.CylinderGeometry(0.7,2.2,topY-deckY-10,6),
    new THREE.MeshLambertMaterial({color:0xc23b2a}));
  spire.position.y=(deckY+10+topY)/2;tower.add(spire);
  // base plaza, entrance block and uplight cones
  var tplaza=new THREE.Mesh(new THREE.CylinderGeometry(31,31,0.6,28),pathMat);
  tplaza.position.y=0.3;tplaza.receiveShadow=true;tower.add(tplaza);
  var tring=new THREE.Mesh(new THREE.TorusGeometry(31,0.5,6,40),curbMat);
  tring.rotation.x=Math.PI/2;tring.position.y=0.6;tower.add(tring);
  var entrance=new THREE.Mesh(new THREE.BoxGeometry(20,7,15),
    new THREE.MeshLambertMaterial({color:0x8a7a68}));
  entrance.position.set(0,3.5,4);entrance.castShadow=true;tower.add(entrance);
  var entWin=new THREE.Mesh(new THREE.BoxGeometry(18,2.6,0.4),
    new THREE.MeshBasicMaterial({color:0xffd9a0}));
  entWin.position.set(0,3.6,11.7);tower.add(entWin);
  window.__towerEntWinMat=entWin.material;
  window.__towerGlowMat=new THREE.MeshBasicMaterial({color:0xff7a3c,transparent:true,
    opacity:0.3,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  for(var ui=0;ui<4;ui++){
    var ua=ui*Math.PI/2+Math.PI/4;
    var cone=new THREE.Mesh(new THREE.CylinderGeometry(3.2,8.5,52,12,1,true),
      window.__towerGlowMat);
    cone.position.set(Math.cos(ua)*15,26,Math.sin(ua)*15);
    cone.rotation.z=Math.cos(ua)*0.16;cone.rotation.x=-Math.sin(ua)*0.16;
    tower.add(cone);
  }
  var deckGlowGeo=new THREE.BufferGeometry();
  deckGlowGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,deckY+6,0],3));
  window.__towerDeckGlowMat=new THREE.PointsMaterial({color:0xffc98a,size:64,transparent:true,
    opacity:0.35,map:softTex,blending:THREE.AdditiveBlending,depthWrite:false});
  tower.add(new THREE.Points(deckGlowGeo,window.__towerDeckGlowMat));
  tower.position.set(358,0,-236);
  scene.add(tower);
  var bcGeo=new THREE.BufferGeometry();
  bcGeo.setAttribute('position',new THREE.Float32BufferAttribute([358,topY+2,-236],3));
  beaconMat=new THREE.PointsMaterial({color:0xff4030,size:6,transparent:true,opacity:0.9,
    map:softTex,blending:THREE.AdditiveBlending,depthWrite:false});
  scene.add(new THREE.Points(bcGeo,beaconMat));
}

// ---------- trees ----------
var treeMesh=null,treeBaseColors=[],treeGroups=[];
function buildTrees(city){
  var pts=[]; // [x, z, scale, type]  type: 0 broadleaf, 1 conifer, 2 poplar
  function pickType(odori){
    var r=Math.random();
    if(odori)return r<0.62?0:(r<0.84?1:2);
    return r<0.72?0:(r<0.92?1:2);
  }
  // Odori Park rows
  for(var x=-1250;x<=240;x+=17){
    if(x>-105&&x<-5)continue; // keep Nishi 3 fountain plaza clear
    var t1=odoriRot(x+32+(Math.random()-0.5)*5,-144+(Math.random()-0.5)*6);
    var t2=odoriRot(x+40+(Math.random()-0.5)*5,-192+(Math.random()-0.5)*6);
    pts.push([t1[0],t1[1],1.2,pickType(true)]);
    pts.push([t2[0],t2[1],1.2,pickType(true)]);
    if(Math.random()<0.55){var t3=odoriRot(x+32+(Math.random()-0.5)*8,-168+(Math.random()-0.5)*20);
      pts.push([t3[0],t3[1],1.0,pickType(true)]);}
  }
  // Toyohira west levee + floodplain
  for(var i=0;i<toyohiraLine.length;i+=2){
    var p=toyohiraLine[i];
    if(Math.random()<0.8)pts.push([p[0]-135+(Math.random()-0.5)*36,p[1]+(Math.random()-0.5)*20,1.05,pickType(false)]);
    if(Math.random()<0.5)pts.push([p[0]-105+(Math.random()-0.5)*24,p[1]+(Math.random()-0.5)*20,0.9,pickType(false)]);
  }
  // Sosei banks
  for(var j=0;j<soseiLine.length;j+=4){
    var q=soseiLine[j];
    pts.push([q[0]-19,q[1],0.85,pickType(false)]);pts.push([q[0]+19,q[1]+8,0.85,pickType(false)]);
  }
  // scatter in green polygons (not Odori strip, handled above)
  city.green.forEach(function(poly){
    var xs=poly.map(function(p){return p[0];}),zs=poly.map(function(p){return p[1];});
    var minx=Math.min.apply(null,xs),maxx=Math.max.apply(null,xs);
    var minz=Math.min.apply(null,zs),maxz=Math.max.apply(null,zs);
    var area=(maxx-minx)*(maxz-minz);
    if(area<2500||area>900000)return;
    var n=Math.min(46,Math.floor(area/2600));
    for(var k=0;k<n;k++){
      var px=minx+Math.random()*(maxx-minx),pz=minz+Math.random()*(maxz-minz);
      if(pz>-300&&pz<120&&px>-1280&&px<400&&Math.abs(pz-(-176-0.186*px))<80)continue;
      var inside=false;
      for(var a=0,b=poly.length-1;a<poly.length;b=a++){
        var xi=poly[a][0],zi=poly[a][1],xj=poly[b][0],zj=poly[b][1];
        if(((zi>pz)!==(zj>pz))&&(px<(xj-xi)*(pz-zi)/(zj-zi)+xi))inside=!inside;
      }
      if(inside)pts.push([px,pz,0.9+Math.random()*0.45,pickType(false)]);
    }
  });
  // canopy shapes: clustered blobs / stacked cones / tall poplar,
  // built at real height so instances only scale + rotate
  function blob(r,x,y,z,sx,sy,sz,detail){
    return [new THREE.IcosahedronGeometry(r,detail||0),xform(x,y,z,0,Math.random()*3,0,sx,sy,sz)];
  }
  var canopyGeos=[
    mergeGeos([ // broadleaf: main crown + side/top lobes
      blob(4.5,0,9.2,0,1.18,0.95,1.05,1),
      blob(3.1,-2.9,7.6,0.9,1.1,0.9,1),
      blob(3.0,2.9,7.9,-0.8,1.05,0.92,1.1),
      blob(2.8,0.4,12.0,0.3,1,0.95,1),
      blob(2.5,-0.6,8.0,2.9,1,0.85,1),
      blob(2.4,0.9,8.3,-2.9,1,0.85,1)
    ]),
    mergeGeos([ // conifer: three stacked cones
      [new THREE.ConeGeometry(3.6,6.4,8),xform(0,6.8,0)],
      [new THREE.ConeGeometry(2.7,5.6,8),xform(0,10.0,0)],
      [new THREE.ConeGeometry(1.75,4.6,8),xform(0,13.0,0)]
    ]),
    mergeGeos([ // poplar: tall narrow crown
      blob(3.7,0,10.2,0,0.58,1.85,0.58,1),
      blob(2.4,0,15.4,0,0.5,1.5,0.5)
    ])
  ];
  // trunk with branches
  var trunkGeo=mergeGeos([
    [new THREE.CylinderGeometry(0.34,0.55,5.6,6),xform(0,2.8,0)],
    [new THREE.CylinderGeometry(0.13,0.26,3.8,5),xform(1.15,6.2,0.3,0.25,0,-0.62)],
    [new THREE.CylinderGeometry(0.13,0.26,3.6,5),xform(-1.1,6.4,-0.3,-0.2,0,0.6)],
    [new THREE.CylinderGeometry(0.11,0.22,3.2,5),xform(0.2,6.6,1.05,0.62,0,0.1)],
    [new THREE.CylinderGeometry(0.11,0.22,3.0,5),xform(-0.2,6.8,-1.0,-0.6,0,-0.08)]
  ]);
  var trunkMesh=new THREE.InstancedMesh(trunkGeo,trunkMat,pts.length);
  var byType=[[],[],[]];
  pts.forEach(function(p,i){byType[p[3]].push(i);});
  treeGroups=canopyGeos.map(function(geo,type){
    var idxs=byType[type];
    var mesh=new THREE.InstancedMesh(geo,treeCanopyMat,idxs.length);
    var cap=new THREE.InstancedMesh(geo,snowCapMat,idxs.length);
    mesh.castShadow=true;
    scene.add(mesh);scene.add(cap);
    return {mesh:mesh,cap:cap,idxs:idxs,shades:[]};
  });
  pts.forEach(function(p,i){
    var s=p[2]*(0.82+Math.random()*0.5);
    var sx=s*(0.86+Math.random()*0.38),sy=s*(0.9+Math.random()*0.45),sz=s*(0.86+Math.random()*0.38);
    var ry=Math.random()*Math.PI*2,tilt=(Math.random()-0.5)*0.05;
    trunkMesh.setMatrixAt(i,xform(p[0],0,p[1],tilt,ry,tilt,sx,sy,sz));
    var grp=treeGroups[p[3]],slot=grp.idxs.indexOf(i);
    grp.mesh.setMatrixAt(slot,xform(p[0],0,p[1],tilt,ry,tilt,sx,sy,sz));
    grp.cap.setMatrixAt(slot,xform(p[0],0.85*sy,p[1],tilt,ry,tilt,sx*0.93,sy*0.9,sz*0.93));
    grp.mesh.setColorAt(slot,new THREE.Color(0x4a6b46));
    grp.shades.push(0.78+Math.random()*0.44);
  });
  scene.add(trunkMesh);
  treeMesh=treeGroups[0].mesh; // legacy handle
  window.__treeCount=pts.length;
}

// ---------- retro pins ----------
function pinTexture(){
  var c=document.createElement('canvas');c.width=c.height=128;
  var g=c.getContext('2d');
  g.beginPath();g.arc(64,64,54,0,Math.PI*2);
  g.fillStyle='#9a3b25';g.fill();
  g.lineWidth=6;g.strokeStyle='#efe9df';g.stroke();
  g.fillStyle='#efe9df';g.font='bold 58px '+(CFG.pinFont||'"Noto Serif TC",serif');
  g.textAlign='center';g.textBaseline='middle';
  g.fillText(CFG.pinGlyph||'懐',64,68);
  return new THREE.CanvasTexture(c);
}
var pinTex=pinTexture();
var pinSprites=PLACES.map(function(p){
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:pinTex,transparent:true}));
  sp.scale.set(26,26,1);
  sp.position.set(p.x,p.y||34,p.z);
  sp.userData.baseY=p.y||34;
  sp.userData.place=p;
  scene.add(sp);
  return sp;
});

// ---------- landmark labels ----------
var LANDMARKS=[
 {name:L.tower||'電視塔',x:358,y:152,z:-236},
 {name:L.odori||'大通公園',x:-424,y:30,z:-97},
 {name:L.station||'札幌站',x:-60,y:38,z:-852},
 {name:L.tanuki||'狸小路',x:122,y:34,z:188},
 {name:L.susukino||'薄野',x:146,y:48,z:409},
 {name:L.clock||'時計台',x:130,y:36,z:-398},
 {name:L.akarenga||'紅磚廳舍',x:-415,y:42,z:-553},
 {name:L.sosei||'創成川',x:500,y:26,z:60},
 {name:L.toyohira||'豊平川',x:1560,y:30,z:-330}
];
var lmEls=LANDMARKS.map(function(lm){
  var d=document.createElement('div');d.className='lm';d.textContent=lm.name;
  document.body.appendChild(d);return d;
});
var lmV=new THREE.Vector3();
function updateLabels(){
  LANDMARKS.forEach(function(lm,i){
    lmV.set(lm.x,lm.y,lm.z).project(camera);
    var el2=lmEls[i];
    if(lmV.z>1||lmV.z<-1||lmV.x<-1.15||lmV.x>1.15||lmV.y<-1.1||lmV.y>1.1){
      el2.style.display='none';return;}
    el2.style.display='block';
    el2.style.left=((lmV.x*0.5+0.5)*innerWidth)+'px';
    el2.style.top=((-lmV.y*0.5+0.5)*innerHeight-18)+'px';
    el2.style.opacity=orbit.dist>2200?0.5:0.95;
  });
}

// ---------- precipitation & clouds ----------
var SNOW_N=6500,snowPos=new Float32Array(SNOW_N*3),snowSeed=new Float32Array(SNOW_N);
for(var si3=0;si3<SNOW_N;si3++){
  snowPos[si3*3]=(Math.random()-0.5)*3400+600;
  snowPos[si3*3+1]=Math.random()*560;
  snowPos[si3*3+2]=(Math.random()-0.5)*2600;
  snowSeed[si3]=Math.random()*100;
}
var snowGeo=new THREE.BufferGeometry();
snowGeo.setAttribute('position',new THREE.BufferAttribute(snowPos,3));
var snowPts=new THREE.Points(snowGeo,new THREE.PointsMaterial({
  color:0xffffff,size:2.7,map:softTex,transparent:true,opacity:0.85,depthWrite:false}));
snowPts.visible=false;scene.add(snowPts);

var RAIN_N=2200,rainPos=new Float32Array(RAIN_N*6),rainDrop=[];
for(var ri3=0;ri3<RAIN_N;ri3++){
  rainDrop.push({x:(Math.random()-0.5)*3200+600,y:Math.random()*520,
    z:(Math.random()-0.5)*2400,sp:230+Math.random()*160});
}
var rainGeo=new THREE.BufferGeometry();
rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
var rainLines=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({
  color:0xaec6dd,transparent:true,opacity:0.42}));
rainLines.visible=false;scene.add(rainLines);

// splash rings on wet ground (points pulsing)
var SPL_N=500,splPos=new Float32Array(SPL_N*3);
for(var spi=0;spi<SPL_N;spi++){
  splPos[spi*3]=(Math.random()-0.5)*2600+500;splPos[spi*3+1]=0.5;
  splPos[spi*3+2]=(Math.random()-0.5)*2000;
}
var splGeo=new THREE.BufferGeometry();
splGeo.setAttribute('position',new THREE.BufferAttribute(splPos,3));
var splashMat=new THREE.PointsMaterial({color:0xcfe2f2,size:2.0,map:softTex,
  transparent:true,opacity:0,depthWrite:false});
scene.add(new THREE.Points(splGeo,splashMat));

// clouds
var cloudSprites=[];
for(var cli=0;cli<46;cli++){
  var cm=new THREE.SpriteMaterial({map:softTex,color:0xffffff,transparent:true,
    opacity:0,depthWrite:false,fog:false});
  var cs=new THREE.Sprite(cm);
  var sc=700+Math.random()*1100;
  cs.scale.set(sc,sc*0.34,1);
  cs.position.set((Math.random()-0.5)*5200+600,640+Math.random()*320,(Math.random()-0.5)*4200);
  scene.add(cs);cloudSprites.push(cs);
}

// ---------- environment: time x weather ----------
var MODES={
  day:{top:0x5b82ab,mid:0x8fabC2,low:0xdcc7a8,fog:0x93a9bd,
    hemiSky:0xbdd2e6,hemiGnd:0x8a7d68,hemiI:0.92,
    sun:0xffe9c8,sunI:0.68,sunPos:[700,1100,400],fill:0xcfe0f0,fillI:0.3,
    wallTint:[1.04,1.01,0.95],win:0.0,lamp:0.0,
    ground:0x8b957e,road:0x64685e,green:0x74926a,roof:0x7d6e5e},
  dusk:{top:0x1c2745,mid:0x3d4470,low:0xb96a4e,fog:0x2a3049,
    hemiSky:0x9db1d4,hemiGnd:0x4a3f3a,hemiI:1.0,
    sun:0xf2a06e,sunI:0.62,sunPos:[-900,420,500],fill:0xbfd0ee,fillI:0.3,
    wallTint:[0.97,0.93,0.93],win:0.85,lamp:0.85,
    ground:0x8d99b4,road:0x5a6378,green:0xa7b3c4,roof:0x6a5f58},
  night:{top:0x050914,mid:0x0d1730,low:0x27324f,fog:0x0a1122,
    hemiSky:0x7d92c2,hemiGnd:0x2a3242,hemiI:1.06,
    sun:0x8fa8d8,sunI:0.3,sunPos:[-500,900,-400],fill:0x6f84b5,fillI:0.18,
    wallTint:[0.84,0.88,1.04],win:1.0,lamp:1.0,
    ground:0x54627e,road:0x3d4763,green:0x62738c,roof:0x4c566e}
};
var SNOW_GROUND={
  day:{ground:0xc3d2e0,road:0x8794a4,green:0xb4c6d4,roof:0xd0dce8},
  dusk:{ground:0x9aa8c0,road:0x66738e,green:0xaebdd2,roof:0xd6e0ee},
  night:{ground:0x6d7d9c,road:0x4c5872,green:0x7d8dab,roof:0xa9badd}
};
var currentMode='dusk'; // effective mode after resolving realtime
var modeSel='auto';     // 'auto' = Sapporo real time, or 'dusk' / 'night' manual
var weather={type:'snow',intensity:0.45,cloud:0.55,wind:3.2,windDir:300,
  temp:null,cover:0.85,wet:0,auto:true,label:''};
var season=(function(){
  var m=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Tokyo'})).getMonth()+1;
  if(qp.get('season'))return qp.get('season');
  if(m===12||m<=2)return 'winter';
  if(m<=5)return 'spring';
  if(m<=8)return 'summer';
  return 'autumn';
})();

// ---------- realtime sun (Sapporo) ----------
function sapporoNow(){
  return new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Tokyo'}));
}
function sunAngles(){
  var now=sapporoNow();
  var start=new Date(now.getFullYear(),0,0);
  var doy=Math.floor((now-start)/86400000);
  var hour=now.getHours()+now.getMinutes()/60+now.getSeconds()/3600;
  if(qp.get('hour')!==null)hour=parseFloat(qp.get('hour'));
  var lat=43.059*Math.PI/180, lng=141.352;
  var decl=-23.44*Math.cos(2*Math.PI/365*(doy+10))*Math.PI/180;
  var B=2*Math.PI/365*(doy-81);
  var eot=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B); // minutes
  var solarHour=hour+(4*(lng-135)+eot)/60;
  var ha=(solarHour-12)*15*Math.PI/180;
  var sinEl=Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(ha);
  var el=Math.asin(Math.max(-1,Math.min(1,sinEl)));
  var cosAz=(Math.sin(decl)-Math.sin(el)*Math.sin(lat))/(Math.cos(el)*Math.cos(lat));
  var az=Math.acos(Math.max(-1,Math.min(1,cosAz))); // from north
  if(ha>0)az=2*Math.PI-az;
  return {elev:el*180/Math.PI,az:az};
}
function lerpPreset(a,b,f){
  var o={},k;
  for(k in a){
    if(Array.isArray(a[k]))o[k]=a[k].map(function(v,i){return v+(b[k][i]-v)*f;});
    else if(typeof a[k]==='number'&&a[k]>255)o[k]=mixHex(a[k],b[k],f).getHex();
    else o[k]=a[k]+(b[k]-a[k])*f;
  }
  return o;
}
function resolveMode(){
  if(modeSel!=='auto'){
    currentMode=modeSel;
    return {m:MODES[modeSel],sg:SNOW_GROUND[modeSel]};
  }
  var sa=sunAngles(),e=sa.elev,m,sg;
  if(e>=14){currentMode='day';m=MODES.day;sg=SNOW_GROUND.day;}
  else if(e>=3){var f=(e-3)/11;currentMode=f>0.45?'day':'dusk';
    m=lerpPreset(MODES.dusk,MODES.day,f);sg=lerpPreset(SNOW_GROUND.dusk,SNOW_GROUND.day,f);}
  else if(e>=-3){currentMode='dusk';m=MODES.dusk;sg=SNOW_GROUND.dusk;}
  else if(e>=-11){var f2=(e+11)/8;currentMode=f2>0.5?'dusk':'night';
    m=lerpPreset(MODES.night,MODES.dusk,f2);sg=lerpPreset(SNOW_GROUND.night,SNOW_GROUND.dusk,f2);}
  else{currentMode='night';m=MODES.night;sg=SNOW_GROUND.night;}
  if(e>-2){ // real sun direction
    var elr=Math.max(e,1.5)*Math.PI/180;
    m=Object.assign({},m);
    m.sunPos=[Math.sin(sa.az)*Math.cos(elr)*1500,
              Math.max(200,Math.sin(elr)*1500),
              -Math.cos(sa.az)*Math.cos(elr)*1500];
    if(e<8)m.sunI=m.sunI*(0.55+e/8*0.45);
  }
  return {m:m,sg:sg};
}

function applyEnv(){
  var rm=resolveMode(),m=rm.m,w=weather;
  var cloud=w.cloud;
  var grey={day:0x8fa0b0,dusk:0x3c4258,night:0x141c2c}[currentMode];
  skyUni.top.value.copy(mixHex(m.top,grey,cloud*0.75));
  skyUni.mid.value.copy(mixHex(m.mid,grey,cloud*0.7));
  skyUni.low.value.copy(mixHex(m.low,grey,cloud*(w.type==='clear'?0.25:0.65)));
  scene.fog.color.copy(mixHex(m.fog,grey,cloud*0.6));
  var fogFar=5200-cloud*1500-(w.type==='rain'?w.intensity*1700:0)
             -(w.type==='snow'?w.intensity*2100:0);
  scene.fog.near=Math.max(500,fogFar*0.32);
  scene.fog.far=Math.max(1700,fogFar);
  hemi.color.copy(mixHex(m.hemiSky,0x9aa8ba,cloud*0.5));
  hemi.groundColor.setHex(m.hemiGnd);
  hemi.intensity=m.hemiI*(1-cloud*0.22);
  sun.color.setHex(m.sun);
  sun.intensity=m.sunI*(1-cloud*0.78);
  sun.position.set(m.sunPos[0],m.sunPos[1],m.sunPos[2]);
  fill.color.setHex(m.fill);fill.intensity=m.fillI*(1-cloud*0.3)+cloud*0.06;
  var dim=1-cloud*0.14;
  wallMat.color.setRGB(m.wallTint[0]*dim,m.wallTint[1]*dim,m.wallTint[2]*dim);
  if(winMat)winMat.opacity=Math.max(m.win,cloud>0.75&&currentMode==='day'?0.35:0);
  if(lampMat)lampMat.opacity=Math.max(m.lamp,cloud>0.8&&currentMode==='day'?0.5:0);
  if(window.__soseiLampMat)window.__soseiLampMat.opacity=lampMat?lampMat.opacity:0.8;
  if(window.__lanternMat)window.__lanternMat.opacity=currentMode==='day'?0.25:0.95;
  if(neonMat)neonMat.opacity=currentMode==='day'?(cloud>0.7?0.4:0.12):(currentMode==='dusk'?0.85:1.0);
  if(window.__arcadeSignMat)window.__arcadeSignMat.opacity=
    currentMode==='day'?(cloud>0.7?0.55:0.3):0.95;
  arcadeGlowMat.opacity=currentMode==='day'?0.05:(currentMode==='dusk'?0.20:0.30);
  arcadeRoofMat.opacity=currentMode==='day'?0.42:0.58;
  if(window.__susukinoSignMat)window.__susukinoSignMat.opacity=
    currentMode==='day'?0.55:1.0;
  if(window.__nikkaSignMat)window.__nikkaSignMat.opacity=
    currentMode==='day'?0.6:1.0;
  if(window.__ferrisMat)window.__ferrisMat.color.setHex(
    currentMode==='day'?0xd8c8d4:0xffd9ec);
  if(carMat){carMat.opacity=currentMode==='day'?(w.type==='rain'||cloud>0.7?0.6:0.25):0.95;
    carMat.size=w.type==='rain'?3.6:2.7;}
  if(window.__deckWinMat)window.__deckWinMat.color.setHex(currentMode==='day'?0xcfd8e2:0xffd9a0);
  // ground / roads / roofs: snow cover + wetness
  var sg=rm.sg;
  groundMat.color.copy(mixHex(m.ground,sg.ground,w.cover));
  greenMat.color.copy(mixHex(m.green,sg.green,w.cover*0.92));
  roofMat.color.copy(mixHex(m.roof,sg.roof,w.cover));
  var roadCol=mixHex(m.road,sg.road,w.cover*0.8);
  if(w.wet>0)roadCol.lerp(new THREE.Color(0x1e2634),w.wet*0.55);
  roadMat.color.copy(roadCol);
  roadMat.shininess=8+w.wet*90;
  roadMat.specular.copy(mixHex(0x223044,0x9fc2e2,w.wet*0.8));
  var majorCol=mixHex(currentMode==='day'?0x83877c:currentMode==='dusk'?0x707a92:0x454f68,
                       sg.road,w.cover*0.75);
  if(w.wet>0)majorCol.lerp(new THREE.Color(0x232d3e),w.wet*0.55);
  majorRoadMat.color.copy(majorCol);
  majorRoadMat.shininess=14+w.wet*130;
  majorRoadMat.specular.copy(mixHex(0x33455e,0xbcd6f2,w.wet*0.85));
  if(window.__deckMat){
    window.__deckMat.color.copy(mixHex(0x6d7484,0x2a3342,w.wet*0.6));
    window.__deckMat.shininess=20+w.wet*110;
  }
  markMat.opacity=0.88*(1-w.cover*0.82);
  markYellowMat.opacity=0.92*(1-w.cover*0.82);
  wetGlowMat.opacity=w.wet*(currentMode==='day'?0.12:0.5);
  wetGlowMat.size=8+w.wet*7;
  splashMat.opacity=w.type==='rain'?0.25+w.intensity*0.45:0;
  // rivers
  riverMats.forEach(function(rm){
    rm.color.copy(mixHex(currentMode==='day'?0x35719c:currentMode==='dusk'?0x274b68:0x1a3049,
                          0x5d7686,cloud*0.45));
    if(w.cover>0.75&&season==='winter')rm.color.lerp(new THREE.Color(0x9db4c4),0.35);
  });
  bankMat.color.copy(mixHex(currentMode==='day'?0x7e8f74:0x55634f,sg.green,w.cover*0.85));
  floodMat.color.copy(mixHex(currentMode==='day'?0x7f9a72:0x52664f,sg.green,w.cover*0.62));
  if(window.__eastBankMat)window.__eastBankMat.color.copy(
    mixHex(currentMode==='day'?0x93a789:0x64755e,sg.green,w.cover*0.9));
  // Odori lawn / paths / flowers
  var lawnBase={spring:0x74a05e,summer:0x5d9150,autumn:0x8a9455,winter:0x7d8f74}[season];
  var lawnCol=mixHex(currentMode==='day'?lawnBase:
    mixHex(lawnBase,0x2c3a34,currentMode==='night'?0.55:0.3).getHex(),
    sg.green,w.cover*0.94);
  lawnMat.color.copy(lawnCol);
  lawnStripeMat.color.copy(lawnCol).multiplyScalar(0.86);
  hedgeMat.color.copy(mixHex(currentMode==='day'?0x3d5c3a:0x24382a,sg.green,w.cover*0.72));
  curbMat.color.copy(mixHex(currentMode==='day'?0x9a958a:0x6d6a62,sg.ground,w.cover*0.7));
  // trampled-snow paths stay blue-grey against the whiter lawn snow
  pathMat.color.copy(mixHex(currentMode==='day'?0xcbbfa4:0x8d8474,0xaebdd0,w.cover*0.88));
  if(window.__flowerMat){
    var flowerCol={spring:0xe58bb0,summer:0xc45a72,autumn:0xd08a3e,winter:0x9aa8b4}[season];
    window.__flowerMat.color.copy(mixHex(flowerCol,sg.ground,w.cover));
  }
  if(window.__flowerPtsMat)window.__flowerPtsMat.opacity=
    (w.cover>0.5||season==='winter')?0:(currentMode==='night'?0.55:0.95);
  if(window.__parkLampMat)window.__parkLampMat.opacity=
    currentMode==='day'?(cloud>0.8?0.45:0.04):(currentMode==='dusk'?0.9:1);
  if(window.__snowBlocks)window.__snowBlocks.visible=w.cover>0.55;
  if(window.__snowLightMat)window.__snowLightMat.opacity=
    currentMode==='day'?0.05:(currentMode==='dusk'?0.75:1);
  fountainWaterMat.color.setHex(w.cover>0.6?0xbdd2e2:
    currentMode==='day'?0x5f93b5:0x33526e);
  sprayMat.opacity=w.cover>0.6?0:(currentMode==='day'?0.85:0.55);
  if(window.__fountainSheetMat)window.__fountainSheetMat.opacity=
    w.cover>0.6?0:(currentMode==='day'?0.16:(currentMode==='dusk'?0.3:0.42));
  if(window.__fountainLampMat)window.__fountainLampMat.opacity=
    currentMode==='day'?0.08:(currentMode==='dusk'?0.8:1);
  // TV tower illumination
  if(window.__towerLineMat){
    window.__towerLineMat.color.setHex(currentMode==='day'?0xc23b2a:
      currentMode==='dusk'?0xe04a30:0xff5a3c);
  }
  if(window.__towerGlowMat)window.__towerGlowMat.opacity=
    currentMode==='day'?0:(currentMode==='dusk'?0.16:0.3);
  if(window.__towerDeckGlowMat)window.__towerDeckGlowMat.opacity=
    currentMode==='day'?0.04:(currentMode==='dusk'?0.4:0.6);
  if(window.__towerEntWinMat)window.__towerEntWinMat.color.setHex(
    currentMode==='day'?0xcfd8e2:0xffd9a0);
  snowCapMat.opacity=w.cover*(season==='winter'?0.55:0.35);
  // trees seasonal (per canopy type; conifers stay deep green)
  if(treeGroups.length){
    var base={spring:0x5d8a52,summer:0x40663c,autumn:0x9a6a34,winter:0x4c5f52}[season];
    var alt={spring:0xe2a4bc,summer:0x557a44,autumn:0xb85a30,winter:0x8fa4b4}[season];
    var col=new THREE.Color();
    treeGroups.forEach(function(grp,type){
      grp.idxs.forEach(function(gi,slot){
        var useAlt=type!==1&&((season==='spring'&&gi%5===0)||(season==='autumn'&&gi%3!==0));
        var bcol=type===1?(season==='winter'?0x33503e:0x2f5238):(useAlt?alt:base);
        col.copy(mixHex(bcol,0xdfe8f0,w.cover*(season==='winter'?0.4:0.18)));
        var sh=grp.shades[slot]*(currentMode==='night'?0.55:currentMode==='dusk'?0.82:1);
        grp.mesh.setColorAt(slot,col.multiplyScalar(sh));
      });
      if(grp.mesh.instanceColor)grp.mesh.instanceColor.needsUpdate=true;
      grp.cap.visible=snowCapMat.opacity>0.02;
    });
  }
  // precipitation visibility
  snowPts.visible=w.type==='snow'&&w.intensity>0.02;
  if(snowPts.visible){
    snowGeo.setDrawRange(0,Math.floor(SNOW_N*Math.min(1,0.12+w.intensity*0.95)));
    snowPts.material.opacity=0.55+w.intensity*0.4;
    snowPts.material.size=2.2+w.intensity*1.6;
  }
  rainLines.visible=w.type==='rain'&&w.intensity>0.02;
  if(rainLines.visible){
    rainGeo.setDrawRange(0,Math.floor(RAIN_N*Math.min(1,0.15+w.intensity*0.9))*2);
    rainLines.material.opacity=0.22+w.intensity*0.35;
  }
  // clouds
  var cloudCol=currentMode==='day'?mixHex(0xffffff,0x6d7a88,w.type==='rain'?0.75:cloud*0.5):
    currentMode==='dusk'?mixHex(0x8d7f8e,0x333a4e,cloud*0.7):mixHex(0x2c3850,0x10182a,cloud*0.6);
  cloudSprites.forEach(function(cs,i){
    cs.material.color.copy(cloudCol);
    cs.material.opacity=cloud<0.12?0:(0.10+cloud*0.34)*(0.6+((i*37)%10)/16);
    cs.visible=cs.material.opacity>0.01&&!qp.get('lite');
  });
  // UI state
  document.querySelectorAll('#timeSeg button').forEach(function(b){
    b.classList.toggle('on',b.dataset.mode===modeSel);
  });
  document.querySelectorAll('#wxSeg button').forEach(function(b){
    b.classList.toggle('on',b.dataset.wx===(w.auto?'auto':w.type));
  });
  var info=document.getElementById('wxInfo');
  if(info){
    var txt=w.label||'';
    if(modeSel==='auto'&&txt){
      var n=sapporoNow();
      txt+=' '+('0'+n.getHours()).slice(-2)+':'+('0'+n.getMinutes()).slice(-2);
    }
    info.textContent=txt;
  }
}

// ---------- live weather (Open-Meteo, no key) ----------
function codeToType(code){
  if([71,73,75,77,85,86].indexOf(code)>=0)return 'snow';
  if([51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].indexOf(code)>=0)return 'rain';
  if(code===0||code===1)return 'clear';
  return 'cloudy';
}
function wxLabel(type,temp){
  var names={clear:S.wxClear||'Clear',cloudy:S.wxCloudy||'Cloudy',
             rain:S.wxRain||'Rain',snow:S.wxSnow||'Snow'};
  var t=(temp===null||temp===undefined)?'':' '+Math.round(temp)+'°C';
  return (S.wxNow||'Sapporo now: ')+names[type]+t;
}
function fetchWeather(){
  var url='https://api.open-meteo.com/v1/forecast?latitude=43.059&longitude=141.352'+
    '&current=temperature_2m,weather_code,precipitation,rain,snowfall,cloud_cover,'+
    'wind_speed_10m,wind_direction_10m'+
    '&hourly=snowfall,precipitation&past_days=3&forecast_days=1&timezone=Asia%2FTokyo';
  fetch(url).then(function(r){return r.json();}).then(function(d){
    if(!weather.auto)return;
    var c=d.current||{};
    var type=codeToType(c.weather_code);
    var precip=c.precipitation||0,snowfall=c.snowfall||0;
    var intensity=0;
    if(type==='rain')intensity=Math.min(1,0.25+precip*0.55);
    if(type==='snow')intensity=Math.min(1,0.3+snowfall*0.9);
    // snow cover from last 72h snowfall + temperature
    var pastSnow=0;
    if(d.hourly&&d.hourly.snowfall){
      var nowIdx=d.hourly.snowfall.length-24;
      for(var i=Math.max(0,nowIdx-72);i<nowIdx;i++)pastSnow+=d.hourly.snowfall[i]||0;
    }
    var cover=Math.min(1,pastSnow/14);
    if(season==='winter')cover=Math.max(cover,0.55);
    if(c.temperature_2m>6)cover=Math.min(cover,0.15);
    if(type==='snow')cover=Math.max(cover,0.8);
    weather.type=type;weather.intensity=intensity;
    weather.cloud=Math.max(0,Math.min(1,(c.cloud_cover||0)/100));
    if(type==='clear')weather.cloud=Math.min(weather.cloud,0.25);
    weather.wind=(c.wind_speed_10m||7)/3.6; // km/h -> m/s
    weather.windDir=c.wind_direction_10m||300;
    weather.temp=c.temperature_2m;
    weather.cover=cover;
    weather.wet=type==='rain'?Math.min(1,0.45+intensity*0.55):
      (precip>0?0.4:0);
    weather.label=wxLabel(type,c.temperature_2m);
    applyEnv();
  }).catch(function(){
    if(weather.auto){
      weather.label=S.wxFail||'';
      applyEnv();
    }
  });
}
function setManualWeather(type){
  weather.auto=false;weather.type=type;weather.temp=null;
  if(type==='clear'){weather.intensity=0;weather.cloud=0.08;weather.wet=0;
    weather.cover=season==='winter'?0.8:0.05;weather.wind=2.5;}
  if(type==='cloudy'){weather.intensity=0;weather.cloud=0.85;weather.wet=0.15;
    weather.cover=season==='winter'?0.8:0.05;weather.wind=4;}
  if(type==='rain'){weather.intensity=0.65;weather.cloud=0.95;weather.wet=0.9;
    weather.cover=season==='winter'?0.35:0;weather.wind=5.5;}
  if(type==='snow'){weather.intensity=0.7;weather.cloud=0.9;weather.wet=0;
    weather.cover=0.95;weather.wind=4.5;}
  weather.label=wxLabel(type,null)+(S.wxManual||'');
  applyEnv();
}
document.querySelectorAll('#timeSeg button').forEach(function(b){
  b.addEventListener('click',function(){modeSel=b.dataset.mode;applyEnv();});
});
document.querySelectorAll('#wxSeg button').forEach(function(b){
  b.addEventListener('click',function(){
    if(b.dataset.wx==='auto'){weather.auto=true;fetchWeather();}
    else setManualWeather(b.dataset.wx);
  });
});

// ---------- orbit camera ----------
var target=new THREE.Vector3(175,0,-45);
var orbit={az:0.184,pol:0.97,dist:2050,auto:false}; // az=+10.54deg: camera perpendicular to Odori Park axis (-10.54deg from east, measured from OSM data), park runs straight across; no auto-rotate
var targetDist=orbit.dist;
if(qp.get('mode'))modeSel=qp.get('mode');
if(qp.get('weather')){
  if(qp.get('weather')==='auto'){weather.auto=true;}
  else setManualWeather(qp.get('weather'));
}
if(qp.get('cover')!==null)weather.cover=parseFloat(qp.get('cover'));
if(qp.get('intensity')!==null)weather.intensity=parseFloat(qp.get('intensity'));
if(qp.get('cloud')!==null)weather.cloud=parseFloat(qp.get('cloud'));
if(qp.get('wind')!==null)weather.wind=parseFloat(qp.get('wind'));
if(qp.get('az')){orbit.az=parseFloat(qp.get('az'));orbit.auto=false;}
if(qp.get('pol'))orbit.pol=parseFloat(qp.get('pol'));
if(qp.get('dist')){orbit.dist=parseFloat(qp.get('dist'));targetDist=orbit.dist;}
if(qp.get('tx'))target.x=parseFloat(qp.get('tx'));
if(qp.get('tz'))target.z=parseFloat(qp.get('tz'));

var pointers={},pinchDist=0,pinchMid=null,downAt=null,moved=0;
var vel={az:0,pol:0};
var el=renderer.domElement;
function clampOrbit(){
  orbit.pol=Math.max(0.28,Math.min(1.32,orbit.pol));
  targetDist=Math.max(380,Math.min(3400,targetDist));
  target.x=Math.max(-1000,Math.min(2500,target.x));
  target.z=Math.max(-1050,Math.min(1050,target.z));
}
function panBy(dx,dy){
  var scale=orbit.dist*0.0011;
  var sinA=Math.sin(orbit.az),cosA=Math.cos(orbit.az);
  target.x-=(dx*cosA-dy*sinA)*scale;
  target.z+=(dx*sinA+dy*cosA)*scale;
  clampOrbit();
}
el.addEventListener('pointerdown',function(e){
  el.setPointerCapture(e.pointerId);
  pointers[e.pointerId]={x:e.clientX,y:e.clientY};
  orbit.auto=false;vel.az=0;vel.pol=0;
  if(Object.keys(pointers).length===1){downAt={x:e.clientX,y:e.clientY};moved=0;}
  if(Object.keys(pointers).length===2){
    var ps=Object.values(pointers);
    pinchDist=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y);
    pinchMid={x:(ps[0].x+ps[1].x)/2,y:(ps[0].y+ps[1].y)/2};
  }
});
el.addEventListener('pointermove',function(e){
  var p=pointers[e.pointerId];if(!p)return;
  var dx=e.clientX-p.x,dy=e.clientY-p.y;
  p.x=e.clientX;p.y=e.clientY;
  var n=Object.keys(pointers).length;
  if(n===1){
    moved+=Math.abs(dx)+Math.abs(dy);
    if(e.shiftKey||e.buttons===2){panBy(dx,dy);vel.az=vel.pol=0;}
    else{
      orbit.az-=dx*0.0046;orbit.pol-=dy*0.0038;
      vel.az=-dx*0.0046*60;vel.pol=-dy*0.0038*60;
      clampOrbit();
    }
  }else if(n===2){
    var ps=Object.values(pointers);
    var d=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y);
    var mid={x:(ps[0].x+ps[1].x)/2,y:(ps[0].y+ps[1].y)/2};
    if(pinchDist>0)targetDist*=pinchDist/d;
    if(pinchMid)panBy(mid.x-pinchMid.x,mid.y-pinchMid.y);
    pinchDist=d;pinchMid=mid;clampOrbit();moved+=10;
  }
});
function pointerEnd(e){
  var wasTap=downAt&&moved<9&&Object.keys(pointers).length===1;
  delete pointers[e.pointerId];
  if(Object.keys(pointers).length<2){pinchDist=0;pinchMid=null;}
  if(wasTap){vel.az=vel.pol=0;pickPin(e.clientX,e.clientY);}
  downAt=null;
}
el.addEventListener('pointerup',pointerEnd);
el.addEventListener('pointercancel',function(e){
  delete pointers[e.pointerId];downAt=null;pinchDist=0;pinchMid=null;
});
el.addEventListener('contextmenu',function(e){e.preventDefault();});
el.addEventListener('wheel',function(e){
  e.preventDefault();orbit.auto=false;
  targetDist*=Math.exp(e.deltaY*0.0011);clampOrbit();
},{passive:false});

// ---------- pin card ----------
var card=document.getElementById('card');
var cmp=document.getElementById('cmp');
function setCmp(pct){
  pct=Math.max(2,Math.min(98,pct));
  var nowImg=document.getElementById('cardNowImg');
  var handle=document.getElementById('cmpHandle');
  if(nowImg)nowImg.style.clipPath='inset(0 0 0 '+pct+'%)';
  if(handle)handle.style.left=pct+'%';
}
if(cmp){
  var cmpDrag=false;
  function cmpMove(e){
    var r=cmp.getBoundingClientRect();
    setCmp((e.clientX-r.left)/r.width*100);
  }
  cmp.addEventListener('pointerdown',function(e){
    if(!cmp.classList.contains('has-now'))return;
    cmpDrag=true;cmp.setPointerCapture(e.pointerId);cmpMove(e);e.preventDefault();
  });
  cmp.addEventListener('pointermove',function(e){if(cmpDrag)cmpMove(e);});
  cmp.addEventListener('pointerup',function(){cmpDrag=false;});
  cmp.addEventListener('pointercancel',function(){cmpDrag=false;});
}
var helpBtn=document.getElementById('helpBtn'),helpBox=document.getElementById('help');
if(helpBtn&&helpBox)helpBtn.addEventListener('click',function(){
  helpBox.style.display=helpBox.style.display==='block'?'none':'block';
});
document.getElementById('cardClose').addEventListener('click',function(){
  card.classList.remove('open');
});
var pickV=new THREE.Vector3();
function pickPin(cx,cy){
  var best=null,bestD=48;
  pinSprites.forEach(function(sp){
    pickV.copy(sp.position).project(camera);
    if(pickV.z>1)return;
    var sx=(pickV.x*0.5+0.5)*innerWidth,sy=(-pickV.y*0.5+0.5)*innerHeight;
    var d=Math.hypot(sx-cx,sy-cy);
    if(d<bestD){bestD=d;best=sp;}
  });
  if(best)openCard(best.userData.place);
  else card.classList.remove('open');
}
function openCard(p){
    document.getElementById('cardImg').src='/assets/retro/'+p.id+'.webp';
    document.getElementById('cardName').textContent=p.name;
    document.getElementById('cardYear').textContent=p.year;
    var nowImg=document.getElementById('cardNowImg');
    var cap=document.getElementById('cardCap');
    if(p.now&&nowImg){
      nowImg.src='/assets/retro/'+p.id+'-now.webp';
      if(cmp)cmp.classList.add('has-now');
      setCmp(50);
      if(cap){
        cap.innerHTML='';
        var capTxt=document.createElement('div');capTxt.textContent=p.now.cap;
        var cred=document.createElement('div');cred.className='cred';
        cred.textContent=p.now.credit+' ';
        var a=document.createElement('a');a.href=p.now.url;a.target='_blank';a.rel='noopener';
        a.textContent=(S.cmpSrc||'Source')+' →';
        cred.appendChild(a);
        cap.appendChild(capTxt);cap.appendChild(cred);
      }
    }else{
      if(nowImg)nowImg.removeAttribute('src');
      if(cmp)cmp.classList.remove('has-now');
      if(cap)cap.innerHTML='';
    }
    card.classList.add('open');
}

// ---------- animate ----------
var clock=new THREE.Clock();
function windVector(){
  // windDir = direction wind comes FROM (deg). Convert to xz drift.
  var rad=(weather.windDir+180)*Math.PI/180;
  return {x:Math.sin(rad)*weather.wind,z:-Math.cos(rad)*weather.wind};
}
function animate(){
  requestAnimationFrame(animate);
  var dt=Math.min(clock.getDelta(),0.05),t=clock.elapsedTime;
  if(Object.keys(pointers).length===0){
    orbit.az+=vel.az*dt;orbit.pol+=vel.pol*dt;
    var damp=Math.exp(-dt*3.2);
    vel.az*=damp;vel.pol*=damp;
    if(Math.abs(vel.az)<0.001)vel.az=0;
    if(Math.abs(vel.pol)<0.001)vel.pol=0;
    clampOrbit();
  }
  orbit.dist+=(targetDist-orbit.dist)*Math.min(1,dt*7);
  var sp=Math.sin(orbit.pol),cp=Math.cos(orbit.pol);
  camera.position.set(
    target.x+orbit.dist*sp*Math.sin(orbit.az),
    target.y+orbit.dist*cp,
    target.z+orbit.dist*sp*Math.cos(orbit.az));
  camera.lookAt(target);
  sun.target.position.set(target.x,0,target.z);
  var wv=windVector();
  // snow fall
  if(snowPts.visible){
    var arr=snowGeo.attributes.position.array;
    var fall=13+weather.intensity*17;
    for(var i=0;i<SNOW_N;i++){
      arr[i*3+1]-=dt*(fall+(i%5)*3.2);
      arr[i*3]+=dt*(wv.x*2.1+Math.sin(t*0.9+snowSeed[i])*5.5);
      arr[i*3+2]+=dt*(wv.z*2.1+Math.cos(t*0.7+snowSeed[i])*4.5);
      if(arr[i*3+1]<0){arr[i*3+1]=560;
        arr[i*3]=target.x+(Math.random()-0.5)*3000;
        arr[i*3+2]=target.z+(Math.random()-0.5)*2400;}
    }
    snowGeo.attributes.position.needsUpdate=true;
  }
  // rain fall (streaks slanted by wind)
  if(rainLines.visible){
    var rarr=rainGeo.attributes.position.array;
    var slantX=wv.x*0.55,slantZ=wv.z*0.55;
    var drawN=rainGeo.drawRange.count/2;
    for(var r=0;r<RAIN_N;r++){
      var d=rainDrop[r];
      d.y-=dt*d.sp*(0.7+weather.intensity*0.6);
      d.x+=dt*wv.x*7;d.z+=dt*wv.z*7;
      if(d.y<0){d.y=500+Math.random()*60;
        d.x=target.x+(Math.random()-0.5)*3000;
        d.z=target.z+(Math.random()-0.5)*2400;}
      var len=7+weather.intensity*9;
      rarr[r*6]=d.x;rarr[r*6+1]=d.y;rarr[r*6+2]=d.z;
      rarr[r*6+3]=d.x-slantX*len*0.14;rarr[r*6+4]=d.y+len;rarr[r*6+5]=d.z-slantZ*len*0.14;
    }
    rainGeo.attributes.position.needsUpdate=true;
  }
  splashMat.size=1.6+Math.sin(t*9)*0.7;
  // clouds drift
  cloudSprites.forEach(function(cs){
    cs.position.x+=dt*(wv.x*3.2+2.5);
    cs.position.z+=dt*wv.z*3.2;
    if(cs.position.x>3400)cs.position.x=-2400;
    if(cs.position.x<-2600)cs.position.x=3200;
    if(cs.position.z>2600)cs.position.z=-2400;
    if(cs.position.z<-2600)cs.position.z=2400;
  });
  pinSprites.forEach(function(sp2,i){
    sp2.position.y=sp2.userData.baseY+Math.sin(t*1.6+i)*2.2;
  });
  if(carData&&window.__carGeo){
    var cp2=window.__carGeo.attributes.position.array;
    var speedMul=weather.type==='snow'?0.62:weather.type==='rain'?0.8:1;
    carData.forEach(function(car,i){
      car.t+=car.dir*car.sp*dt*speedMul;
      if(car.t>1)car.t-=1;if(car.t<0)car.t+=1;
      var a3=car.seg.a,b3=car.seg.b;
      var dx3=b3[0]-a3[0],dz3=b3[1]-a3[1];
      var nx3=-dz3/car.seg.len,nz3=dx3/car.seg.len;
      cp2[i*3]=a3[0]+dx3*car.t+nx3*car.lane;
      cp2[i*3+1]=1.4;
      cp2[i*3+2]=a3[1]+dz3*car.t+nz3*car.lane;
    });
    window.__carGeo.attributes.position.needsUpdate=true;
  }
  // river flow
  flowTex.offset.y-=dt*0.55;
  flowPoints.forEach(function(fp){
    var arr2=fp.geo.attributes.position.array;
    fp.meta.forEach(function(m,i){
      m.i-=dt*m.sp*0.055;
      if(m.i<0)m.i+=fp.line.length-1;
      var idx=Math.floor(m.i),p=fp.line[idx];
      var q=fp.line[Math.min(idx+1,fp.line.length-1)];
      var dx=q[0]-p[0],dz=q[1]-p[1],ln=Math.hypot(dx,dz)||1;
      arr2[i*3]=p[0]+(-dz/ln)*m.off;
      arr2[i*3+1]=fp.y;
      arr2[i*3+2]=p[1]+(dx/ln)*m.off;
    });
    fp.geo.attributes.position.needsUpdate=true;
  });
  // fountain spray
  if(fountainSpray&&sprayMat.opacity>0){
    fountainSpray.meta.forEach(function(m,i){
      m.ph+=dt*m.sp;if(m.ph>1)m.ph-=1;
      var r=m.r*m.ph;
      fountainPos[i*3]=fountainSpray.cx+Math.cos(m.a)*r;
      fountainPos[i*3+1]=8.4+Math.sin(m.ph*Math.PI)*4.6-m.ph*6.2;
      fountainPos[i*3+2]=fountainSpray.cz+Math.sin(m.a)*r;
    });
    fountainSpray.geo.attributes.position.needsUpdate=true;
  }
  if(beaconMat)beaconMat.opacity=(Math.sin(t*2.6)>0.2)?0.95:0.08;
  if(window.__ferrisWheel)window.__ferrisWheel.rotation.z=t*0.045; // slow turn
  updateLabels();
  renderer.render(scene,camera);
}
applyEnv();
animate();
if(weather.auto)fetchWeather();
setInterval(function(){if(weather.auto)fetchWeather();},10*60*1000);
setInterval(function(){if(modeSel==='auto')applyEnv();},60*1000);
addEventListener('resize',function(){
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
})();
