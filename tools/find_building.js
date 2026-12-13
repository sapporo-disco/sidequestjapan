// Find a building in the underground 3D map by name, before touching it.
// Usage: node tools/find_building.js 三越      (Japanese / English name, or registry id)
// Prints: the registry entry (tools/landmarks.json -> LM_BUILT: centre, size,
// height, turn, model), the line to use with the attach helpers (BLD),
// the code lines that draw it, pins / labels near it, and the problems
// tools/check_attach.js already knows for it (tools/attach_known.json).
// Written 2026-12-13 (Claude) so that Muse can work from data, not by eye.
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const q=process.argv.slice(2).join(' ').trim();
if(!q){console.log('usage: node tools/find_building.js <name or id>');process.exit(2);}
const src=fs.readFileSync(path.join(ROOT,'dist/underground/underground.js'),'utf8');
const lines=src.split('\n');
const m=src.match(/var LM_BUILT=(\{[\s\S]*?\});\n/);
const LMB=m?JSON.parse(m[1]):{};
const ql=q.toLowerCase();
const hits=Object.keys(LMB).filter(id=>id.toLowerCase().includes(ql)||String(LMB[id].name).toLowerCase().includes(ql)||String(LMB[id].label||'').toLowerCase().includes(ql));
const known=JSON.parse(fs.readFileSync(path.join(__dirname,'attach_known.json'),'utf8')).known;
const grepLines=(re,max)=>{const out=[];lines.forEach((l,i)=>{if(re.test(l)&&out.length<max)out.push((i+1)+': '+l.trim().slice(0,150));});return out;};
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
if(!hits.length)console.log('台帳（tools/landmarks.json）には「'+q+'」が無い。台帳に1行足して node tools/build_landmarks.js を回すと BLD(\'id\') が使える。');
hits.forEach(id=>{const f=LMB[id];
 console.log('== '+id+'  '+f.name+(f.label?'  ラベル「'+f.label+'」':''));
 console.log('  中心 '+f.cx+','+f.cz+'  幅 '+f.w+'m 奥行 '+f.d+'m 高さ '+f.h+'m  データの向き '+f.rot+'  model '+f.model);
 const rot=f.model==='hand'?0.184:f.rot;
 console.log('  描かれる向き '+rot+(f.model==='hand'?'（手作り模型は faceBox/texBox/lmBox の 0.184）':'（block は輪郭の向き）'));
 console.log("  付属物はこれで置く:  var b=BLD('"+id+"');  wallSign(b,'S',横,高さ,幅,高さ,tex) / roofBox(b,lx,lz,w,h,d,色) / roofSign(...) / bTop(b)");
 const code=grepLines(new RegExp("LM\\('"+esc(id)+"'\\)|LM_BUILT\\['"+esc(id)+"'\\]"),10);
 console.log('  描いているコード:'+(code.length?'':' （LM() を読む模型は無い。block なら台帳から自動で描かれる）'));
 code.forEach(c=>console.log('    '+c));
 const nm=k=>k.split(' | ')[1],kp=k=>k.split(' | ')[3].split(',').map(Number);
 const R=Math.max(f.w,f.d)/2+5,kn=known.filter(k=>{const p=kp(k);return nm(k)===f.name||nm(k)===id||Math.hypot(p[0]-f.cx,p[1]-f.cz)<R;});
 console.log('  既知のずれ（check_attach）: '+kn.length+'件');kn.forEach(k=>console.log('    '+k));});
// text search too (hotels and facilities that are not in the registry)
const nameHits=grepLines(new RegExp(esc(q)),12);
console.log('== コードの中の「'+q+'」（最初の12行）');nameHits.forEach(c=>console.log('  '+c));
const kn2=known.filter(k=>k.toLowerCase().includes(ql)&&!hits.some(id=>{const f=LMB[id],p=k.split(' | ')[3].split(',').map(Number);return Math.hypot(p[0]-f.cx,p[1]-f.cz)<Math.max(f.w,f.d)/2+5;}));
if(kn2.length){console.log('== 既知のずれで名前が合うもの');kn2.forEach(k=>console.log('  '+k));}
