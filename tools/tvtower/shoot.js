// node tools/tvtower/shoot.js DIST PRE W H DPR URLQ name,... [day|night] : fixed cameras round the TV Tower, for before / after pictures.
// Needs puppeteer-core and @sparticuz/chromium (npm install --prefix DIR, then NODE_PATH=DIR/node_modules).
const http=require('http'),fs=require('fs'),path=require('path'),puppeteer=require('puppeteer-core');
let C=require('@sparticuz/chromium');C=C.default||C;
const [,,DIST,PRE,W,H,D,Q,LIST,HW]=process.argv;
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
// a,b,y in the tower's own frame; look at; fov
const V={far:[-420,60,60,0,0,60,24],front:[-148,0,2.2,0,0,64,60],west:[-108,2,3,0,0,30,52],foot:[-34,26,2,2,-2,22,70],se:[29,52,2.6,0,0,20,50],top:[-40,46,96,0,0,86,42],house:[-38,34,20,0,0,23,46],clock:[-24,14,52,0,0,66,46],north:[60,-430,330,0,0,60,34],over:[90,130,170,0,0,55,40],deckn:[-30,30,70,0,0,88,40],plan:[-30,1,110,-14,0,0,40],foot2:[-44,-6,1.8,0,-2,24,70],foot3:[-30,-40,3,0,-6,16,62],foot4:[46,-30,3,0,-4,18,60],k1:[-2,-46,2.2,-9.5,-27,3.6,50],k2:[-27,-42,3.2,-9,-26,3.4,40],k3:[6,-43,3.2,-10,-26,3.4,42],k4:[-24,-50,14,-6,-20,6,50],k5:[-60,-75,28,0,0,45,60],k6:[-46,-74,9,-3,-10,33,62],k8:[-21.1,-39.5,3.87,-14.1,-32.37,5.38,90],k9:[5.55,-39.65,4.1,8.6,-27,4.7,68],k10:[-30,-38,4.0,-9,-34.5,5.6,60],k11:[26,-42,18,8,-20,8,55],own:[67.2,67.2,3.7,60.13,60.13,8.257,68.3],k7:[-13,-41,3.4,-9.3,-27,4.2,52],city:[-900,120,240,0,0,60,20]};
(async()=>{
 const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(DIST,p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const b=await puppeteer.launch({executablePath:await C.executablePath(),args:[...C.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],headless:'shell',protocolTimeout:600000});
 const pg=await b.newPage();await pg.setViewport({width:+W,height:+H,deviceScaleFactor:+D});
 pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>{if(m.type()==='error'||/THREE/.test(m.text()))console.log('CON',m.text().slice(0,600));});
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/ja/underground/?tour=0&tx=358&tz=-230&dist=300&fxTime=13'+(Q&&Q!=='-'?'&'+Q:''),{waitUntil:'domcontentloaded',timeout:120000});
 await new Promise(r=>setTimeout(r,11000));
 await pg.addStyleTag({content:'body *{visibility:hidden!important}canvas{visibility:visible!important}canvas.x{}'});
 await pg.evaluate(()=>{const X=window.__UG_CAMX(),c=X.camera,L=Object.getPrototypeOf(c).lookAt;window.__n=0;const S=Math.sin(.184),K=Math.cos(.184),w=(a,y,b)=>[360.9+K*a+S*b,y,-234.1-S*a+K*b];
  c.lookAt=function(x,y,z){if(!window.__V)return L.call(c,x,y,z);const v=window.__V,p=w(v[0],v[2],v[1]),t=w(v[3],v[5],v[4]);c.position.set(p[0],p[1],p[2]);if(c.fov!==v[6]){c.fov=v[6];c.updateProjectionMatrix();}L.call(c,t[0],t[1],t[2]);window.__n++;};});
 if(process.env.EV)console.log('EV',JSON.stringify(await pg.evaluate(process.env.EV)));
 if(process.env.ISO)await pg.evaluate(()=>{window.__UG_SCENE().children.forEach(o=>{if(o.name!=='tvtower'&&!o.isLight&&!(o.geometry&&o.material&&o.material.uniforms&&o.material.uniforms.top))o.visible=false;});});
 for(const n of LIST.split(',')){for(const [t,h] of [['day',13],['night',20.5]]){if(HW&&HW!==t)continue;const t0=Date.now();
  await pg.evaluate((v,h)=>{window.__V=v;window.__FX.setTime(h);window.__n=0;},V[n],h);
  await pg.waitForFunction('window.__n>=3',{timeout:120000,polling:200});
  await pg.screenshot({path:PRE+n+'-'+t+'.png'});console.log(n,t,Date.now()-t0);}}
 console.log(JSON.stringify(await pg.evaluate(()=>{const r=[];window.__UG_SCENE().traverse(o=>{if(o.userData&&o.userData.tvt)r.push([o.name,o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count,o.geometry.attributes.position.count])});return r;})));
 await b.close();srv.close();})().catch(e=>{console.log(e);process.exit(1)});
