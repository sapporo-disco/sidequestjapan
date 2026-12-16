// survey_3d.js — Claude と Muse が 3D 画面を「見る」ための自動撮影。
// GitHub Actions (.github/workflows/survey.yml) が push のたびに実行する。
// 本番 /ja/underground/ と試作 /ja/underground-real/ を、札幌駅〜すすきの〜
// 中島公園の区画ごとに「真上」と「斜め」から撮る（昼の明るさ、UIは隠す）。
// tools/check_world.js --json が出した screenshots/survey/drift.json の点
// （道路の上の物・建物から離れた看板）に赤丸を描く。
// 前回の写真と比べて変わった所を赤く塗った差分画像も作る。
// 結果: screenshots/survey/README.md（GitHub で開くと一覧表になる）
// 依存: puppeteer-core, pngjs（ワークフローが /tmp に入れる）
const http=require('http'),fs=require('fs'),path=require('path');
const puppeteer=require('puppeteer-core');const {PNG}=require('pngjs');
const ROOT=path.join(__dirname,'..'),DIST=path.join(ROOT,'dist');
const OUT=path.join(ROOT,process.env.SURVEY_OUT||'screenshots/survey');
const SZ=+(process.env.SURVEY_SIZE||600);
const ROWS=[[-1050,'札幌駅北口'],[-750,'札幌駅南口'],[-450,'北2条〜北1条'],[-150,'大通'],[150,'狸小路'],
 [450,'すすきの'],[750,'すすきの南'],[1050,'中島公園北'],[1350,'中島公園'],[1650,'中島公園南']];
const COLS=[[-300,'西'],[0,'駅前通'],[300,'東'],[600,'創成川東']];
const PAGES=(process.env.SURVEY_PAGES||'live').split(',').map(k=>({live:{key:'live',url:'/ja/underground/',label:'本番'},trial:{key:'trial',url:'/ja/underground-real/',label:'試作'}})[k]).filter(Boolean);
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.bin':'application/octet-stream','.woff2':'font/woff2','.webp':'image/webp','.ktx2':'application/octet-stream'};
function serve(){return new Promise(res=>{const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(DIST,p);
 if(!f.startsWith(DIST)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
 r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});srv.listen(0,'127.0.0.1',()=>res(srv));});}
function chrome(){for(const c of [process.env.CHROME_PATH,'/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium-browser','/usr/bin/chromium'].filter(Boolean))if(fs.existsSync(c))return c;throw new Error('no chrome');}
function diffPng(oldBuf,newBuf){try{const a=PNG.sync.read(oldBuf),b=PNG.sync.read(newBuf);if(a.width!==b.width||a.height!==b.height)return null;
 const o=new PNG({width:b.width,height:b.height});let ch=0;
 for(let i=0;i<b.data.length;i+=4){const d=Math.abs(a.data[i]-b.data[i])+Math.abs(a.data[i+1]-b.data[i+1])+Math.abs(a.data[i+2]-b.data[i+2]);
  const g=(b.data[i]+b.data[i+1]+b.data[i+2])/3*0.45;if(d>60){ch++;o.data[i]=255;o.data[i+1]=30;o.data[i+2]=30;}else{o.data[i]=o.data[i+1]=o.data[i+2]=g;}o.data[i+3]=255;}
 return {pct:ch/(b.width*b.height)*100,png:PNG.sync.write(o)};}catch(e){return null;}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 fs.mkdirSync(OUT,{recursive:true});
 const drift=fs.existsSync(path.join(OUT,'drift.json'))?JSON.parse(fs.readFileSync(path.join(OUT,'drift.json'))):{pts:[],roadN:'?',signN:'?'};
 const srv=await serve(),base=`http://127.0.0.1:${srv.address().port}`;
 const browser=await puppeteer.launch({executablePath:chrome(),headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--ignore-gpu-blocklist','--mute-audio',`--window-size=${SZ},${SZ}`]});
 const results=[],T0=Date.now();
 try{for(const pg of PAGES){
  const tab=await browser.newPage();await tab.setViewport({width:SZ,height:SZ,deviceScaleFactor:1});
  tab.on('pageerror',e=>console.log('  pageerror:',String(e).slice(0,160)));
  await tab.goto(`${base}${pg.url}?survey=1&fxTime=13&tx=0&tz=-400&pol=0.03&dist=520&az=0.184`,{waitUntil:'networkidle2',timeout:120000}).catch(e=>console.log('  goto:',e.message.slice(0,100)));
  await tab.waitForFunction(()=>!!window.__UG_CAM&&!!document.querySelector('canvas'),{timeout:120000});
  await sleep(20000);
  await tab.addStyleTag({content:'body *{visibility:hidden!important} canvas,#svO,#svO *{visibility:visible!important}'});
  for(const [z,rn] of ROWS)for(const [x,cn] of COLS)for(const view of [{k:'top',pol:0.03,dist:430,az:0.184},{k:'ob',pol:0.95,dist:520,az:0.184}]){
   const name=`${pg.key}_${z}_${x}_${view.k}.png`;
   await tab.evaluate((c)=>window.__UG_CAM(c),{tx:x,tz:z,pol:view.pol,dist:view.dist,az:view.az});
   await sleep(+(process.env.SURVEY_WAIT||1500));
   const seen=new Set(),near=drift.pts.filter(p=>{if(Math.abs(p.x-x)>=260||Math.abs(p.z-z)>=260)return false;const k=p.kind+Math.round(p.x/6)+','+Math.round(p.z/6);if(seen.has(k))return false;seen.add(k);return true;});
   const n=await tab.evaluate((pts,SZ)=>{const old=document.getElementById('svO');if(old)old.remove();
    const pr=window.__UG_PROJ(pts.map(p=>[p.x,p.y,p.z]));const d=document.createElement('div');d.id='svO';
    d.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:99999';let k=0;
    pr.forEach((q,i)=>{if(!q[2]||q[0]<0||q[1]<0||q[0]>SZ||q[1]>SZ)return;k++;const e=document.createElement('div');
     const sign=pts[i].kind==='sign',riv=pts[i].kind==='river';e.style.cssText=`position:absolute;left:${q[0]-11}px;top:${q[1]-11}px;width:22px;height:22px;border-radius:50%;border:3px solid ${sign?'#ff00d4':riv?'#1a8cff':'#ff1a1a'};box-sizing:border-box`;d.appendChild(e);});
    document.body.appendChild(d);return k;},near,SZ);
   await sleep(150);
   const buf=await tab.screenshot({type:'png'});
   const fp=path.join(OUT,name);let diff=null;
   if(fs.existsSync(fp)){diff=diffPng(fs.readFileSync(fp),buf);if(diff&&diff.pct>0.5)fs.writeFileSync(fp.replace('.png','_diff.png'),diff.png);else if(fs.existsSync(fp.replace('.png','_diff.png')))fs.unlinkSync(fp.replace('.png','_diff.png'));}
   fs.writeFileSync(fp,buf);
   results.push({page:pg.key,label:pg.label,z,x,rn,cn,view:view.k,name,circles:n,diffPct:diff?+diff.pct.toFixed(1):null,items:near.slice(0,12).map(p=>`${p.kind==='sign'?'看板':p.kind==='river'?'川（水面の外）':'道路上'} ${p.maker} (${p.x},${p.z})`)});
   console.log(name,'circles',n,'diff',diff?diff.pct.toFixed(1)+'%':'-',((Date.now()-T0)/1000|0)+'s');writeIndex();}
  await tab.close();}}
 finally{await browser.close();srv.close();}
function writeIndex(){
 const now=new Date().toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'});
 let md=`# 3D 区画写真（自動撮影）\n\n撮影 ${now} JST・commit ${(process.env.GITHUB_SHA||'').slice(0,7)}\n\n`+
  `赤丸 = 道路の上にある物、ピンク丸 = 建物から4m以上離れた看板、青丸 = 実際の水面から8m以上外れた川（tools/check_world.js の判定。全体で 道路上 ${drift.roadN} 件・看板 ${drift.signN} 件・川 ${drift.riverN||0} 件）。\n`+
  `「差分」= 前回の撮影から変わった所を赤く塗った画像（0.5%以上変わった区画だけ）。真上の写真は上が北。\n\n`;
 for(const pg of PAGES){md+=`## ${pg.label} ${pg.url}\n\n`;
  for(const [z,rn] of ROWS)for(const [x,cn] of COLS){const t=results.find(r=>r.page===pg.key&&r.z===z&&r.x===x&&r.view==='top'),o=results.find(r=>r.page===pg.key&&r.z===z&&r.x===x&&r.view==='ob');if(!t)continue;
   md+=`### ${rn}・${cn}（x ${x}, z ${z}）赤丸 ${t.circles}\n\n<img src="${t.name}" width="420">${o?` <img src="${o.name}" width="420">`:""}`;
   [t,o].forEach(r=>{if(r&&r.diffPct!=null&&r.diffPct>0.5)md+=` <img src="${r.name.replace('.png','_diff.png')}" width="420">`;});
   md+='\n\n';if(t.items.length)md+=t.items.map(s=>'- '+s).join('\n')+(t.circles>12?`\n- …ほか`:'')+'\n\n';}}
 fs.writeFileSync(path.join(OUT,'README.md'),md);fs.writeFileSync(path.join(OUT,'index.json'),JSON.stringify(results,null,0));
 }
 writeIndex();console.log('done',results.length,'shots');
})().catch(e=>{console.error('FAILED',e);process.exit(1);});
