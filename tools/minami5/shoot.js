// node tools/minami5/shoot.js DIST PREFIX name,... [day|night|both] [URLQ]
// Fixed cameras round the crossing of Minami-5 and Ekimae-dori. The p-* views stand where アニキ took the
// photos of 2026-12-31 (position, tilt and lens worked out from the survey corners in the photo).
// SITE=https://sidequestjapan.com fetches every file from the live site into DIST (an empty folder) and shows that.
// Needs puppeteer-core and @sparticuz/chromium (npm install --prefix DIR, then NODE_PATH=DIR/node_modules).
const http=require('http'),fs=require('fs'),path=require('path'),puppeteer=require('puppeteer-core');
let C=require('@sparticuz/chromium');C=C.default||C;
const [,,DIST,PRE,LIST,HW,Q]=process.argv;
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
// a (east), y, b (south) of the crossing Minami-4 x Ekimae-dori; yaw from north to east, pitch, lens (px for a 2000 px high picture); w,h
const P={nk:[6.26,1.61,122.95,-68.65,9.07,1013],kk:[5.09,1.6,87.73,-82.34,19.89,1395],pr:[4.48,1.67,124.76,223.41,15.57,1426],r1:[8.48,1.64,117.36,156.31,19.14,1016],dk:[5.8,1.6,91.75,88.11,23.07,807]};
const L={ // from a,y,b to a,y,b, fov (landscape)
 top:[40,95,60,-2,8,135,46],top2:[-60,80,190,0,10,128,46],north:[2,14,60,0,12,140,60],south:[1,10,205,0,12,135,60],cross:[3,2.2,118,-14,12,146,75],cross2:[-3,2.2,142,12,14,96,75],east:[60,6,131,0,12,131,55],west:[-70,6,131,0,12,131,55],
 kkn:[-2,1.8,70,-15,14,84,75],nks:[-30,2,134,-24,14,121,80],prw:[2,2,158,-13,14,158,85],r1w:[-6,2,168,13.5,18,166,85],r1n:[32,2,128,32,18,142.5,85],nke:[6,1.8,106,-14,9,106,75],dkf:[3,1.7,92,13.3,5,92.5,70],foot:[-6,1.7,133,-15,4,143,70],face1:[4,20,-60,0,18,30,60],kksh:[-4,1.7,86,-14.3,4,86,75]};
const views={};for(const k in P){const p=P[k],y=p[3]*Math.PI/180,t=p[4]*Math.PI/180;views['p-'+k]={v:[p[0],p[1],p[2],p[0]+50*Math.sin(y)*Math.cos(t),p[1]+50*Math.sin(t),p[2]-50*Math.cos(y)*Math.cos(t),2*Math.atan(1000/p[5])*180/Math.PI],s:[750,1000]};}
for(const k in L)views[k]={v:L[k],s:[1200,800]};
(async()=>{
 const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);const live=process.env.SITE&&process.env.SITE+q.url;if(p.endsWith('/'))p+='index.html';const f=path.join(DIST,p);if(live&&!fs.existsSync(f)&&!p.includes('..')){fs.mkdirSync(path.dirname(f),{recursive:true});require('child_process').spawnSync('curl',['-sfL','--retry','3','-o',f,live]);}if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const b=await puppeteer.launch({executablePath:await C.executablePath(),args:[...C.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],headless:'shell',protocolTimeout:600000});
 const pg=await b.newPage();await pg.setViewport({width:750,height:1000,deviceScaleFactor:1});
 pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>{if(m.type()==='error'||/THREE/.test(m.text()))console.log('CON',m.text().slice(0,900));});
 // drawings and triangles per frame, counted at the door of WebGL
 await pg.evaluateOnNewDocument(()=>{window.__D=[0,0];const G=window.WebGL2RenderingContext&&WebGL2RenderingContext.prototype;if(!G)return;const a=G.drawElements,b=G.drawArrays;G.drawElements=function(m,n){window.__D[0]++;if(m===4)window.__D[1]+=n/3;return a.apply(this,arguments);};G.drawArrays=function(m,f,n){window.__D[0]++;if(m===4)window.__D[1]+=n/3;return b.apply(this,arguments);};});
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/ja/underground/?tour=0&tx=132&tz=512&dist=300&fxTime=13'+(Q&&Q!=='-'?'&'+Q:''),{waitUntil:'domcontentloaded',timeout:120000});
 await new Promise(r=>setTimeout(r,12000));
 await pg.addStyleTag({content:'body *{visibility:hidden!important}canvas{visibility:visible!important}'});
 await pg.evaluate(()=>{const X=window.__UG_CAMX(),c=X.camera,L=Object.getPrototypeOf(c).lookAt;window.__n=0;const S=Math.sin(.184),K=Math.cos(.184),w=(a,y,b)=>[110.5+K*a+S*b,y,380.5-S*a+K*b];
  c.lookAt=function(x,y,z){if(!window.__V)return L.call(c,x,y,z);const v=window.__V,p=w(v[0],v[1],v[2]),t=w(v[3],v[4],v[5]);c.position.set(p[0],p[1],p[2]);if(c.fov!==v[6]){c.fov=v[6];c.updateProjectionMatrix();}L.call(c,t[0],t[1],t[2]);window.__n++;window.__E=(window.__E||0)+1;if(window.__n===1){window.__E0=window.__E;window.__D0=window.__D.slice();}};});
 let sz='';
 for(const n of LIST.split(','))for(const [t,h] of [['day',13],['night',20.5]]){if(HW&&HW!=='both'&&HW!==t)continue;const o=views[n],t0=Date.now();
  if(sz!==o.s.join()){sz=o.s.join();await pg.setViewport({width:o.s[0],height:o.s[1],deviceScaleFactor:1});await new Promise(r=>setTimeout(r,500));}
  await pg.evaluate((v,h)=>{window.__V=v;window.__FX.setTime(h);window.__n=0;},o.v,h);
  if(!global.warm){global.warm=1;await pg.waitForFunction('window.__n>=2',{timeout:120000,polling:200});await new Promise(r=>setTimeout(r,+(process.env.WAIT||6000)));await pg.evaluate(()=>{window.__n=0;});}
  await pg.waitForFunction('window.__n>=2',{timeout:120000,polling:200});
  await pg.screenshot({path:PRE+n+'-'+t+'.png'});
  const inf=await pg.evaluate(()=>{const r=window.__D,n=window.__E-window.__E0;return n>0?'drawings '+Math.round((r[0]-window.__D0[0])/n)+' triangles '+Math.round((r[1]-window.__D0[1])/n):'';});console.log(n,t,Date.now()-t0,inf||'');}
 if(process.env.EV)console.log('EV',JSON.stringify(await pg.evaluate(process.env.EV)));
 await b.close();srv.close();})().catch(e=>{console.log(e);process.exit(1)});
