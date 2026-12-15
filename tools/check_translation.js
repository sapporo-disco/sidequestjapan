// Cheap checks for Muse's Korean / Simplified Chinese drafts (Claude, 2026-12-15).
// Claude does not translate: this only flags lines worth a human look.
//
// Input: a JSON array, one entry per translated text:
//   {"map":"onsen","id":"<card id>","field":"note","src":"<繁中 or 日本語の元>",
//    "srcLang":"zh-tw"|"ja","ko":"...","zhcn":"..."}
// (ko or zhcn may be missing when that language is not drafted yet)
//
//   node tools/check_translation.js tools/translation_draft.json [--json]
// Exit 0 when nothing is flagged, 1 otherwise.
const fs=require('fs');
const file=process.argv[2];
if(!file){console.error('usage: node tools/check_translation.js <draft.json> [--json]');process.exit(2);}
const rows=JSON.parse(fs.readFileSync(file,'utf8'));
const KANA=/[぀-ヿㇰ-ㇿ]/;            // hiragana / katakana left in
const HANGUL=/[가-힯]/;
// characters that only appear in Traditional Chinese (common ones)
const TRADSET=new Set([...'這個為們說區車號從樓館會過點體際線鐵歷營廳灣臺門開關間電話時對還邊進與鐘樂見無數價錢買賣飯麵雞魚鳥櫃廣園藝劃單變類標題頁網溫畫記憶舊']);
function nums(s){return (String(s||'').match(/\d+(?:[.,:]\d+)*/g)||[]).map(x=>x.replace(/,/g,''));}
function urls(s){return String(s||'').match(/https?:\/\/\S+/g)||[];}
const out=[];
function flag(r,lang,why,txt){out.push({map:r.map,id:r.id,field:r.field,lang,why,src:r.src,txt});}
for(const r of rows){
 const src=String(r.src||'');
 for(const lang of ['ko','zhcn']){
  if(!(lang in r))continue;
  const t=String(r[lang]||'');
  if(!t.trim()){flag(r,lang,'空',t);continue;}
  // numbers (prices, times, exit numbers, years, minutes) must all survive
  const ns=nums(src),nt=nums(t);
  const miss=ns.filter(n=>!nt.includes(n));
  if(miss.length)flag(r,lang,'数字が消えた/変わった: '+miss.join(' '),t);
  const extra=nt.filter(n=>!ns.includes(n));
  if(extra.length)flag(r,lang,'元に無い数字: '+extra.join(' '),t);
  // links must be unchanged
  const us=urls(src).filter(u=>!t.includes(u));
  if(us.length)flag(r,lang,'URLが変わった',t);
  // kana left behind (Japanese not translated)
  if(KANA.test(t)&&!/[A-Za-z]/.test(t.match(KANA)[0]))flag(r,lang,'かな/カナが残っている',t);
  if(lang==='ko'&&src.length>3&&!HANGUL.test(t)&&!/^[\x00-\x7f\s]*$/.test(t))flag(r,lang,'ハングルが無い（未訳？）',t);
  if(lang==='zhcn'){const tr=[...t].filter(c=>TRADSET.has(c));if(tr.length)flag(r,lang,'繁体字が残っている: '+[...new Set(tr)].join(''),t);
   if(t===src&&/[一-鿿]/.test(src)&&[...src].some(c=>TRADSET.has(c)))flag(r,lang,'元の繁中のまま',t);}
  if(lang==='ko'&&t===src&&src.length>2)flag(r,lang,'元のまま（未訳）',t);
  // length outliers against the source (by characters)
  if(src.length>=12){const k=t.length/src.length,lo=lang==='ko'?0.6:0.6,hi=lang==='ko'?3.2:1.8;
   if(k<lo||k>hi)flag(r,lang,'長さが不自然: 元'+src.length+'字→'+t.length+'字',t);}
  // the same Japanese place/exit code in both: 〜番出口 / 号出口 / Exit N
  const ex=(src.match(/(\d+)\s*(?:番出口|號出口|号出口)/g)||[]).map(x=>x.match(/\d+/)[0]);
  for(const e of ex)if(!t.includes(e))flag(r,lang,'出口番号 '+e+' が無い',t);
 }
}
if(process.argv.includes('--json'))console.log(JSON.stringify(out,null,1));
else{
 const by={};for(const o of out){by[o.why.split(':')[0]]=(by[o.why.split(':')[0]]||0)+1;}
 console.log('check_translation: '+rows.length+' entries, '+out.length+' flagged');
 Object.keys(by).forEach(k=>console.log('  '+k+': '+by[k]));
 out.slice(0,400).forEach(o=>console.log(['['+o.lang+']',o.map,o.id,o.field,o.why,'| 元:',o.src.slice(0,60),'| 訳:',o.txt.slice(0,60)].join(' ')));
}
process.exit(out.length?1:0);
