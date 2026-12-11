// Runs underground.js in Node with a do-nothing THREE and DOM, to catch
// runtime errors and read back the route card text.
const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(process.argv[2],'utf8');
const lang=process.argv[3]||'ja';
function mock(){const f=function(){};const store={};
 return new Proxy(f,{get(t,p){if(p===Symbol.toPrimitive)return()=>0;
   if(p==='then')return undefined; if(p in store)return store[p];
   return store[p]=mock();},
  set(t,p,v){store[p]=v;return true},apply(){return mock()},construct(){return mock()}});}
const THREE=mock();
let texts=[];
function el(tag){const e={tagName:tag,children:[],style:{},dataset:{},className:'',_text:'',
 classList:{_s:new Set(),add(c){this._s.add(c)},remove(c){this._s.delete(c)},toggle(c,f){const on=f===undefined?!this._s.has(c):!!f;on?this._s.add(c):this._s.delete(c);return on},contains(c){return this._s.has(c)}},
 appendChild(c){this.children.push(c);return c},insertBefore(c){this.children.unshift(c);return c},
 remove(){},addEventListener(){},setAttribute(){},setPointerCapture(){},contains(){return false},
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('')},
 set textContent(v){this._text=String(v);this.children=[]},
 set innerHTML(v){this._text='';this.children=[]}, get innerHTML(){return ''},
 getContext(){return new Proxy({},{get(t,p){if(p==='measureText')return()=>({width:10});
   if(p==="createLinearGradient"||p==="createRadialGradient"||p==="createConicGradient")return()=>({addColorStop(){}});return function(){} },set(){return true}})},
 get firstChild(){return this.children[0]}};return e;}
const byId={};
const document={getElementById(id){return byId[id]||(byId[id]=el('div'))},createElement:el,
 createTextNode(t){return{textContent:String(t)}},querySelectorAll(){return[]},addEventListener(){},body:el('body')};
let rafs=[],timers=[];
const errors=[];
const ctx={THREE,document,console,Math,Date,JSON,Object,Array,String,Number,Uint8Array,Uint16Array,Uint32Array,Int16Array,Float32Array,DataView,Set,Map,RegExp,parseFloat,parseInt,isNaN,Symbol,Proxy,
 innerWidth:390,innerHeight:844,devicePixelRatio:3,
 location:{search:process.argv[4]||''},URLSearchParams,performance:{now:()=>Date.now()},
 requestAnimationFrame(f){rafs.push(f)},setTimeout(f){timers.push(f)},addEventListener(){},
 fetch(u){if(String(u).indexOf('city2')<0)return Promise.reject(new Error('offline'));
  var GA=0.184,E=[Math.cos(GA),-Math.sin(GA)],N=[-Math.sin(GA),-Math.cos(GA)],C=[110.5,380.5];
  function line(o,d,len){var p=[];for(var s=-len;s<=len;s+=50)p.push([o[0]+d[0]*s,o[1]+d[1]*s]);return p;}
  var J=[C[0]+N[0]*419,C[1]+N[1]*419];
  var roads=[{p:line(C,E,900),c:'trunk',w:30,l:6},{p:line(C,N,900),c:'primary',w:28,l:4},{p:line(J,E,900),c:'secondary',w:20,l:2}];
  return Promise.resolve({json:function(){return{buildings:[],roads:roads};}});}};
ctx.window=ctx;ctx.window.UG_CFG={lang,strings:{S1:'すすきの1'},destNames:{}};
vm.createContext(ctx);
try{vm.runInContext(src,ctx,{filename:'underground.js'});}catch(e){console.log('LOAD ERROR',e.stack);process.exit(1)}
(async()=>{
 await new Promise(r=>setImmediate(r));
 for(let i=0;i<40&&timers.length;i++){const t=timers;timers=[];t.forEach(f=>{try{f()}catch(e){errors.push(e.stack)}});}
 for(let i=0;i<5;i++){const r=rafs;rafs=[];r.forEach(f=>{try{f()}catch(e){errors.push(e.stack)}});}
 console.log('TRAMS:',ctx.__trams?'':'' ,vm.runInContext('(function(){var TRAMS=__UG_TRAMS();return TRAMS.length+" cars, track m="+(TRAMS[0]?Math.round(TRAMS[0].total):0)+" stops="+(TRAMS[0]?TRAMS[0].stops.map(Math.round).join(","):"")+" pos="+(TRAMS[0]?[Math.round(TRAMS[0].g.position.x),Math.round(TRAMS[0].g.position.z)]:"")})()',ctx));
 console.log('CARD:',byId.routeInfo?byId.routeInfo.textContent:'(none)');
 if(process.env.HOTELS)console.log(vm.runInContext(process.env.HOTELS,ctx));
 if(errors.length)console.log('ERRORS:',errors.slice(0,3).join('\n'));
})();
