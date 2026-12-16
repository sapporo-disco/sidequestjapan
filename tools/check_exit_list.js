// Exit list check: every exit a hotel / spot names in its directions, and
// every exit drawn in the Sapporo Namboku concourse (STN_EXITS), must be in
// EXITS, the list the route uses. Otherwise the walk surfaces somewhere else
// and the card disagrees with the hotel (exit 10 / Solaria, 2026-12-16:
// drawn, never listed). Usage: node tools/check_exit_list.js
// Known gaps live in tools/exit_list_known.json and may only get shorter:
// a gap that is fixed must be taken off; a new gap fails the check.
// Written 2026-12-16 (Claude).
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../dist/underground/underground.js'),'utf8');
const known=JSON.parse(fs.readFileSync(path.join(__dirname,'exit_list_known.json'),'utf8')).gaps;
const ex=src.slice(src.indexOf('var EXITS=['),src.indexOf('var STN_EXITS'));
const codes=new Set([...ex.matchAll(/\[\s*-?[\d.]+\s*,\s*-?[\d.]+\s*,\s*'([^']+)'/g)].map(m=>m[1]));
const gaps=[];
// 1) exits named by hotels / spots (same patterns as bindSapporoExits and the S/O picker)
const PAT=[[/(?<!豊水)さっぽろ駅(\d+)番出口/g,'SP'],[/(?<!豊水)すすきの駅(\d+)番出口/g,'S'],[/大通駅(\d+)番出口/g,'O'],
 [/チ・カ・ホ(\d+)番/g,'C'],[/バスセンター前駅(\d+)番出口/g,'BC']];
for(const m of src.matchAll(/\{id:'(\w+)'[^\n]*?exJa:'([^']*)'/g))
 for(const [re,pre] of PAT)for(const n of m[2].matchAll(re))
  if(!codes.has(pre+n[1]))gaps.push({code:pre+n[1],who:m[1],why:'named by '+m[1]+': '+m[2]});
// 2) exits drawn in the Namboku concourse
const st=src.slice(src.indexOf('var STN_EXITS=['),src.indexOf('];',src.indexOf('var STN_EXITS=[')));
for(const m of st.matchAll(/\{n:(\d+)[^}]*\}/g)){if(/closed:1/.test(m[0]))continue;
 if(!codes.has('SP'+m[1]))gaps.push({code:'SP'+m[1],who:'STN_EXITS',why:'drawn in the concourse, not routable'});}
const key=g=>g.code+' '+g.who;const knownSet=new Set(known.map(key));
const nw=gaps.filter(g=>!knownSet.has(key(g)));
const fixed=known.filter(k=>!gaps.some(g=>key(g)===key(k)));
console.log('exit list: '+codes.size+' routable exits, '+gaps.length+' gaps ('+nw.length+' new, '+(gaps.length-nw.length)+' known)');
nw.forEach(g=>console.log('NEW GAP '+g.code+'  '+g.why));
if(fixed.length){console.log('fixed, take off tools/exit_list_known.json:');fixed.forEach(k=>console.log('  '+key(k)));}
process.exit(nw.length||fixed.length?1:0);
