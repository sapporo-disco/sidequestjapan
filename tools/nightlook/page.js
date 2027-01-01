// The map in a headless browser, for capture.js and shoot.js. Needs puppeteer-core and @sparticuz/chromium
// (npm install --prefix DIR puppeteer-core @sparticuz/chromium, then NODE_PATH=DIR/node_modules).
const http=require('http'),fs=require('fs'),path=require('path'),puppeteer=require('puppeteer-core');
let C=require('@sparticuz/chromium');C=C.default||C;
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
exports.open=async(dist,w,h,query)=>{
 const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(dist,p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
  r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});
  if(p==='/underground/underground.js'){r.end(fs.readFileSync(f,'utf8').replace('window.__UG_SCENE=function','window.__R=renderer;window.__UG_SCENE=function'));return;}fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const b=await puppeteer.launch({executablePath:await C.executablePath(),args:[...C.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],headless:'shell',protocolTimeout:600000});
 const pg=await b.newPage();await pg.setViewport({width:w,height:h,deviceScaleFactor:1});
 pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>{if(/THREE/.test(m.text()))console.log(m.text().slice(0,900));});
 // drawings and triangles per frame, counted at the door of WebGL
 await pg.evaluateOnNewDocument(()=>{window.__D=[0,0];const G=window.WebGL2RenderingContext&&WebGL2RenderingContext.prototype;if(!G)return;const a=G.drawElements,b=G.drawArrays;G.drawElements=function(m,n){window.__D[0]++;if(m===4)window.__D[1]+=n/3;return a.apply(this,arguments);};G.drawArrays=function(m,f,n){window.__D[0]++;if(m===4)window.__D[1]+=n/3;return b.apply(this,arguments);};});
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/ja/underground/?tour=0&tx=110&tz=400&dist=300&fxTime=20.5'+(query?'&'+query:''),{waitUntil:'domcontentloaded',timeout:120000});
 await pg.waitForFunction('window.__UG_CAMX',{timeout:120000});await new Promise(r=>setTimeout(r,+(process.env.WAIT||12000)));
 await pg.addStyleTag({content:'body *{visibility:hidden!important}canvas{visibility:visible!important}'});
 // __V=[a,y,b, to a,y,b, fov]: a = metres east, b = metres south of the crossing Minami-4 x Ekimae-dori
 await pg.evaluate(()=>{const X=window.__UG_CAMX(),c=X.camera,L=Object.getPrototypeOf(c).lookAt;window.__n=0;const S=Math.sin(.184),K=Math.cos(.184),w=(a,y,b)=>[110.5+K*a+S*b,y,380.5-S*a+K*b];
  c.lookAt=function(x,y,z){if(!window.__V)return L.call(c,x,y,z);const v=window.__V,p=w(v[0],v[1],v[2]),t=w(v[3],v[4],v[5]);c.position.set(p[0],p[1],p[2]);if(c.fov!==v[6]){c.fov=v[6];c.updateProjectionMatrix();}L.call(c,t[0],t[1],t[2]);window.__n++;window.__E=(window.__E||0)+1;if(window.__n===1){window.__E0=window.__E;window.__D0=window.__D.slice();}};});
 const see=async(v,h)=>{await pg.evaluate((v,h)=>{window.__V=v;window.__FX.setTime(h);window.__n=0;},v,h);await pg.waitForFunction('window.__n>=3',{timeout:200000,polling:100});};
 await see([-3,1.6,-34,4,9,20,72],20.5);await new Promise(r=>setTimeout(r,8000));
 return{pg,see,close:async()=>{await b.close();srv.close();}};};
