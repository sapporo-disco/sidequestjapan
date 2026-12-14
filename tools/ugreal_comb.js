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
 const src=stub+fs.readFileSync(path.join(ROOT,'dist/underground/ug-real.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(ROOT,'dist/underground/underground.js'),'utf8');
 const f=out||path.join(require('os').tmpdir(),'ugreal_comb.js');
 fs.writeFileSync(f,src);return f;};
