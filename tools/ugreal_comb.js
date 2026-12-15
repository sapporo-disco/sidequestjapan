// Builds one file = ug-real.js + underground.js for the headless scene
// (tools/scene_headless.js, opts.file), so checks can run the trial page
// /ja/underground-real/. Area JSON files are served from dist/ by a small
// XMLHttpRequest stand-in. Usage: const f=require('./ugreal_comb')();
const fs=require('fs'),path=require('path');
module.exports=function(out){
 const ROOT=path.join(__dirname,'..');
 const areas={};
 const dir=path.join(ROOT,'dist/underground/areas');
 fs.readdirSync(dir).filter(f=>f.endsWith('.json')).forEach(f=>{areas['/underground/areas/'+f]=fs.readFileSync(path.join(dir,f),'utf8');});
 const stub='window.XMLHttpRequest=function(){var u="";this.open=function(m,x){u=String(x).split("?")[0];};'+
  'this.send=function(){var A='+JSON.stringify(areas)+';if(A[u]){this.status=200;this.responseText=A[u];}else{this.status=404;this.responseText="";}};};\n';
 // add-on parts: every dist/underground/parts/*.js, put before the page
 // code (they only register into window.UG_PARTS, which ug-real reads when a
 // route is built). module.exports.off = lines before underground.js.
 // Each must also be a <script> in the trial page, or the page would differ.
 const pdir=path.join(ROOT,'dist/underground/parts');
 const parts=fs.existsSync(pdir)?fs.readdirSync(pdir).filter(f=>f.endsWith('.js')).sort():[];
 const html=fs.readFileSync(path.join(ROOT,'dist/ja/underground-real/index.html'),'utf8');
 const miss=parts.filter(f=>html.indexOf('/underground/parts/'+f)<0);
 if(miss.length)throw new Error('parts not loaded by /ja/underground-real/index.html: '+miss.join(', '));
 const psrc=parts.map(f=>'\n'+fs.readFileSync(path.join(pdir,f),'utf8')).join('');
 const src=stub+psrc+'\n'+fs.readFileSync(path.join(ROOT,'dist/underground/ug-real.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(ROOT,'dist/underground/underground.js'),'utf8');
 const f=out||path.join(require('os').tmpdir(),'ugreal_comb.js');
 module.exports.off=(stub+psrc+'\n'+fs.readFileSync(path.join(ROOT,'dist/underground/ug-real.js'),'utf8')+'\n').split('\n').length-1;
 fs.writeFileSync(f,src);return f;};
