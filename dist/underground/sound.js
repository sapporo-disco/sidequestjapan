// Side Quest Japan - procedural sound for the Sapporo underground 3D map.
// No audio files: everything is generated with WebAudio, and only after
// the visitor taps the button (initial state off, nothing is created
// before that). Underground murmur and footsteps while walking the
// passage, street sound above ground, a short IC beep at the ticket
// gate. State comes from window.__UG_TOUR (phase / arc / camera height);
// with no tour running it stays quiet apart from a faint street bed.
(function(){
'use strict';
if(/[?&]embed=/.test(location.search))return;
var lang=(window.UG_CFG&&window.UG_CFG.lang)||document.documentElement.lang||'ja';
var T={ja:'音',zh:'聲音','zh-cn':'声音',en:'Sound',ko:'소리'};
var btn=document.createElement('button');btn.id='soundBtn';btn.type='button';
btn.textContent='🔇 '+(T[lang]||T.ja);btn.setAttribute('aria-pressed','false');
btn.style.cssText='position:fixed;left:10px;top:144px;z-index:10;color:#efe9df;'+
 'background:rgba(20,24,36,.62);border:1px solid rgba(239,233,223,.4);border-radius:999px;'+
 'padding:7px 12px;font-family:inherit;font-size:12px;cursor:pointer;backdrop-filter:blur(4px)';
document.body.appendChild(btn);

var AC=null,master=null,ugGain=null,stGain=null,on=false,sharedBuf=null;
var prevArc=null,prevGateS=null,prevGateArcs=[],stepAcc=0,carAt=0;
function noiseBuffer(ac){
 var len=ac.sampleRate*2,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);
 var last=0;
 for(var i=0;i<len;i++){var w=Math.random()*2-1;
  last=(last+0.02*w)/1.02; // pinkish
  d[i]=last*3.2;}
 return buf;}
function bed(ac,buf,type,freq,q,gain){
 var src=ac.createBufferSource();src.buffer=buf;src.loop=true;
 var f=ac.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;
 var g=ac.createGain();g.gain.value=0;
 src.connect(f);f.connect(g);g.connect(master);src.start();
 return{g:g,base:gain,f:f};}
function init(){
 var Ctx=window.AudioContext||window.webkitAudioContext;
 if(!Ctx)return false;
 AC=new Ctx();
 var comp=AC.createDynamicsCompressor();
 comp.threshold.value=-24;comp.ratio.value=6;
 master=AC.createGain();master.gain.value=0.16; // quiet overall
 master.connect(comp);comp.connect(AC.destination);
 var buf=sharedBuf=noiseBuffer(AC);
 // underground: low murmur, voices blurred by a bandpass, slow swell
 var ug=bed(AC,buf,'bandpass',520,0.6,0.5);
 var ugLow=bed(AC,buf,'lowpass',180,0.4,0.55);
 ugGain={set:function(v,t){ug.g.gain.setTargetAtTime(ug.base*v,t,0.6);
   ugLow.g.gain.setTargetAtTime(ugLow.base*v,t,0.6);}};
 var lfo=AC.createOscillator();lfo.frequency.value=0.07;
 var lfoG=AC.createGain();lfoG.gain.value=140;
 lfo.connect(lfoG);lfoG.connect(ug.f.frequency);lfo.start();
 // street: brighter air / traffic wash
 var st=bed(AC,buf,'lowpass',1100,0.3,0.34);
 var stHi=bed(AC,buf,'highpass',2400,0.4,0.05);
 stGain={set:function(v,t){st.g.gain.setTargetAtTime(st.base*v,t,0.6);
   stHi.g.gain.setTargetAtTime(stHi.base*v,t,0.6);}};
 return true;}
function burst(freq,q,dur,vol,type){
 if(!AC)return;
 var t=AC.currentTime,src=AC.createBufferSource();
 src.buffer=sharedBuf;
 var f=AC.createBiquadFilter();f.type=type||'bandpass';f.frequency.value=freq;f.Q.value=q;
 var g=AC.createGain();g.gain.setValueAtTime(vol,t);
 g.gain.exponentialRampToValueAtTime(0.001,t+dur);
 src.connect(f);f.connect(g);g.connect(master);
 src.start(t,Math.random());src.stop(t+dur+0.05);}
function footstep(street){
 burst(street?900:620,0.8,0.09,street?0.10:0.16);
 if(!AC)return;
 var t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
 o.type='sine';o.frequency.setValueAtTime(78,t);
 o.frequency.exponentialRampToValueAtTime(52,t+0.09);
 g.gain.setValueAtTime(0.10,t);
 g.gain.exponentialRampToValueAtTime(0.001,t+0.11);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+0.13);}
function gateBeep(){
 if(!AC)return;
 var t=AC.currentTime;
 [988,1319].forEach(function(fr,i){
  var o=AC.createOscillator(),g=AC.createGain();
  o.type='sine';o.frequency.value=fr;
  var s=t+i*0.09;
  g.gain.setValueAtTime(0.0001,s);
  g.gain.exponentialRampToValueAtTime(0.12,s+0.015);
  g.gain.exponentialRampToValueAtTime(0.0001,s+0.11);
  o.connect(g);g.connect(master);o.start(s);o.stop(s+0.13);});}
function carPass(){
 // a car going by: filtered noise swelling and falling, street only
 if(!AC)return;
 var t=AC.currentTime,src=AC.createBufferSource();
 src.buffer=sharedBuf;src.loop=true;
 var f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=0.7;
 f.frequency.setValueAtTime(300,t);
 f.frequency.linearRampToValueAtTime(750,t+1.1);
 f.frequency.linearRampToValueAtTime(260,t+2.4);
 var g=AC.createGain();g.gain.setValueAtTime(0.0001,t);
 g.gain.exponentialRampToValueAtTime(0.20,t+1.1);
 g.gain.exponentialRampToValueAtTime(0.0001,t+2.4);
 src.connect(f);f.connect(g);g.connect(master);
 src.start(t,Math.random());src.stop(t+2.5);}
function frame(){
 requestAnimationFrame(frame);
 if(!on||!AC)return;
 var tour=window.__UG_TOUR?window.__UG_TOUR():null;
 var t=AC.currentTime;
 var underground=false,street=false,walking=false;
 if(tour){
  var camY=tour.cam[1];
  underground=(tour.phase==='approach'||tour.phase==='follow')||
   (tour.phase==='exit'&&camY<-0.5);
  street=!underground&&(tour.phase==='exit'||tour.phase==='surface'||
   tour.phase==='arrival'||tour.phase==='overview');
  walking=(tour.phase==='approach'||tour.phase==='follow'||tour.phase==='exit');
  // footsteps from distance actually walked (about one per 1.6 m of arc;
  // the tour arc runs faster than a real walk, so this reads as pace)
  if(prevArc!==null&&walking){
   var dArc=tour.arc-prevArc;
   if(dArc>0&&dArc<5){stepAcc+=dArc;
    if(stepAcc>1.6){stepAcc=0;footstep(street);}}}
  prevArc=tour.arc;
  // ticket gate: the walk-through crossing, and gate lines on the route
  if(tour.gateS!==undefined&&tour.gateS!==null){
   if(prevGateS!==null&&prevGateS<0&&tour.gateS>=0)gateBeep();
   prevGateS=tour.gateS;}
  (tour.gateArcs||[]).forEach(function(ga,i){
   if(prevGateArcs[i]!==undefined&&prevGateArcs[i]<ga&&tour.arc>=ga&&
      tour.phase==='follow')gateBeep();
   prevGateArcs[i]=tour.arc;});
 }else{prevArc=null;prevGateS=null;prevGateArcs=[];}
 ugGain.set(underground?1:0,t);
 stGain.set(street?1:(tour?0:0.35),t);
 if(street&&t>carAt){carAt=t+4+Math.random()*7;carPass();}}
requestAnimationFrame(frame);
btn.addEventListener('click',function(){
 if(!on){
  if(!AC&&!init())return;
  if(AC.state==='suspended')AC.resume();
  on=true;prevArc=null;prevGateS=null;prevGateArcs=[];carAt=0;
 }else{
  on=false;
  if(AC){var t=AC.currentTime;ugGain.set(0,t);stGain.set(0,t);}
 }
 btn.setAttribute('aria-pressed',on?'true':'false');
 btn.textContent=(on?'🔊 ':'🔇 ')+(T[lang]||T.ja);
 btn.style.background=on?'#14685e':'rgba(20,24,36,.62)';});
// headless / manual check hook
window.__UG_SOUND={state:function(){return{on:on,ctx:AC?AC.state:null,
 btn:btn.textContent};}};
})();
