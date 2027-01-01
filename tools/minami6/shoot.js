// node tools/minami6/shoot.js DIST PREFIX name,... [day|night|both] [URLQ]
// i57 ... i64: where アニキ stood for the photos of 2027-01-01 (IMG_2857 ... 2864), worked out from the survey corners in them
// [a, b, yaw, pitch, roll (radians), lens px of a 2000 px high picture, eye height]. The others are free views.
// Needs puppeteer-core and @sparticuz/chromium (npm install --prefix DIR, then NODE_PATH=DIR/node_modules).
const http=require('http'),fs=require('fs'),path=require('path'),puppeteer=require('puppeteer-core');
let C=require('@sparticuz/chromium');C=C.default||C;
const [,,DIST,PRE,LIST,HW,Q]=process.argv;
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
// a (east), y, b (south) of the crossing Minami-4 x Ekimae-dori; yaw from north to east, pitch, lens (px for a 2000 px high picture); w,h
const PO={"59":[5.8517,196.1468,1.8435,0.2448,0.0135,1301.1865,2.0222],"60":[4.3539,197.2738,2.1556,0.3636,-0.0288,847.6668,1.7674],"62":[3.9629,194.7578,2.7209,0.2745,-0.0752,1417.1008,1.6404],"63":[1.1673,204.8,-0.0829,0.1727,-0.0292,1562.2168,1.4802],"57":[9.6058,192.5005,-1.0699,0.1939,0.0585,1433.9308,1.9988],"61":[1.45,199.12,-2.2332,0.3877,0.027,1219,1.3],"58":[1.71,192.79,-0.9616,0.3705,0.054,1388,1.7],"64":[1.0,198.87,0.6568,0.5068,0.049,1236,1.6]};
const L={m6n:[3,1.7,205,-1,9,150,75],e6:[2,2,203,20,8,222,75],w6:[4,2,232,-16,10,214,75],top6:[0,90,300,0,0,215,55],ns:[6,1.8,196,-16,14,172,80],r1s:[2,1.8,198,18,16,182,80]};
const views={};for(const k in L)views[k]={v:L[k],s:[1200,800]};
for(const k in PO){const p=PO[k],y=p[2],t=p[3];views['i'+k]={v:[p[0],p[6],p[1],p[0]+50*Math.sin(y)*Math.cos(t),p[6]+50*Math.sin(t),p[1]-50*Math.cos(y)*Math.cos(t),2*Math.atan(1000/p[5])*180/Math.PI,p[4]],s:[750,1000]};}
(async()=>{
 const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(DIST,p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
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
  c.lookAt=function(x,y,z){if(!window.__V)return L.call(c,x,y,z);const v=window.__V,p=w(v[0],v[1],v[2]),t=w(v[3],v[4],v[5]);c.position.set(p[0],p[1],p[2]);if(c.fov!==v[6]){c.fov=v[6];c.updateProjectionMatrix();}L.call(c,t[0],t[1],t[2]);if(v[7])c.rotateZ(v[7]);window.__n++;window.__E=(window.__E||0)+1;if(window.__n===1){window.__E0=window.__E;window.__D0=window.__D.slice();}};});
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
