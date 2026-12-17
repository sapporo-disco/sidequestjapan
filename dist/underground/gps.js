// Side Quest Japan - GPS current position for the Sapporo underground 3D map.
// Loaded after underground.js on every language page. The position is used
// only in this page (never sent anywhere) and permission is asked only when
// the visitor taps the button. Outside the drawn map the dot is not placed:
// the status says so instead. Underground GPS is weak, so a poor fix is
// shown as an approximate circle, never as an exact spot.
(function(){
'use strict';
if(/[?&]embed=/.test(location.search))return;
var lang=(window.UG_CFG&&window.UG_CFG.lang)||document.documentElement.lang||'ja';
var T={
 ja:{btn:'現在地',locating:'現在地を探しています…',here:'現在地',acc:function(a){return '現在地（±'+a+'m）';},
  rough:function(a){return '位置は目安です（±'+a+'m）。地下ではGPSが届きにくくなります';},
  out:'範囲外（この地図の外にいます）',denied:'位置情報の許可がありません。ブラウザの設定で許可してください',
  fail:'現在地を取得できません。地下ではGPSが届かないことがあります',stale:'現在地の更新が止まっています（地下ではGPSが届きにくくなります）',
  off:'現在地を消しました'},
 zh:{btn:'我的位置',locating:'正在尋找我的位置…',here:'我的位置',acc:function(a){return '我的位置（±'+a+'m）';},
  rough:function(a){return '位置僅供參考（±'+a+'m）。地下GPS訊號較弱';},
  out:'範圍外（你不在這張地圖內）',denied:'沒有位置權限。請在瀏覽器設定中允許',
  fail:'無法取得位置。地下可能收不到GPS',stale:'位置已停止更新（地下GPS訊號較弱）',off:'已隱藏我的位置'},
 'zh-cn':{btn:'我的位置',locating:'正在寻找我的位置…',here:'我的位置',acc:function(a){return '我的位置（±'+a+'m）';},
  rough:function(a){return '位置仅供参考（±'+a+'m）。地下GPS信号较弱';},
  out:'范围外（你不在这张地图内）',denied:'没有位置权限。请在浏览器设置中允许',
  fail:'无法取得位置。地下可能收不到GPS',stale:'位置已停止更新（地下GPS信号较弱）',off:'已隐藏我的位置'},
 en:{btn:'My location',locating:'Finding your location…',here:'You are here',acc:function(a){return 'You are here (±'+a+' m)';},
  rough:function(a){return 'Approximate position (±'+a+' m). GPS is weak underground';},
  out:'Out of range (you are outside this map)',denied:'Location permission is off. Allow it in your browser settings',
  fail:'Could not get your location. GPS may not reach underground',stale:'Location stopped updating (GPS is weak underground)',
  off:'Location hidden'},
 ko:{btn:'내 위치',locating:'내 위치를 찾는 중…',here:'내 위치',acc:function(a){return '내 위치 (±'+a+'m)';},
  rough:function(a){return '대략적인 위치입니다 (±'+a+'m). 지하에서는 GPS가 약합니다';},
  out:'범위 밖 (이 지도 밖에 있습니다)',denied:'위치 권한이 없습니다. 브라우저 설정에서 허용해 주세요',
  fail:'위치를 가져올 수 없습니다. 지하에서는 GPS가 닿지 않을 수 있습니다',stale:'위치 업데이트가 멈췄습니다 (지하에서는 GPS가 약합니다)',
  off:'내 위치를 숨겼습니다'}
};
var S=T[lang]||T.ja;
// same conversion as tools/ground_data.js fromLatLon (origin 43.059,141.352)
var COSLAT=Math.cos(43.059*Math.PI/180);
function fromLatLon(lat,lon){return[(lon-141.352)*111320*COSLAT,(43.059-lat)*111132];}
// drawn-map bounds = the pan bounds in underground.js clampOrbit()
var BOUNDS={x0:-800,x1:1080,z0:-1150,z1:1950};

var btn=document.createElement('button');btn.id='gpsBtn';btn.type='button';
btn.textContent='◎ '+S.btn;btn.setAttribute('aria-pressed','false');
btn.style.cssText='position:fixed;right:10px;top:222px;z-index:10;color:#efe9df;'+
 'background:rgba(20,24,36,.62);border:1px solid rgba(239,233,223,.4);border-radius:999px;'+
 'padding:7px 12px;font-family:inherit;font-size:12px;cursor:pointer;backdrop-filter:blur(4px)';
var status=document.createElement('div');status.id='gpsStatus';status.setAttribute('role','status');
status.style.cssText='display:none;position:fixed;right:10px;top:262px;z-index:10;max-width:min(300px,86vw);'+
 'color:#efe9df;background:rgba(20,24,36,.82);border:1px solid rgba(127,225,192,.55);border-radius:12px;'+
 'padding:8px 12px;font-family:inherit;font-size:12px;line-height:1.6;backdrop-filter:blur(4px);text-align:left';
var dot=document.createElement('div');dot.id='gpsDot';
dot.style.cssText='display:none;position:fixed;left:0;top:0;z-index:6;pointer-events:none;'+
 'width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:#2f7bff;'+
 'border:3px solid #fff;box-shadow:0 0 0 2px rgba(20,24,36,.65),0 2px 8px rgba(0,0,0,.5);box-sizing:border-box';
var ring=document.createElement('div');ring.id='gpsRing';
ring.style.cssText='display:none;position:fixed;left:0;top:0;z-index:5;pointer-events:none;'+
 'border-radius:50%;background:rgba(47,123,255,.16);border:1.5px solid rgba(47,123,255,.55);box-sizing:border-box';
document.body.appendChild(ring);document.body.appendChild(dot);
document.body.appendChild(btn);document.body.appendChild(status);

var watchId=null,fix=null,centerNext=false,state='off';
function setStatus(text,show){status.textContent=text||'';status.style.display=show?'block':'none';}
function setState(s,text){state=s;setStatus(text,true);
 btn.setAttribute('aria-pressed',watchId!=null?'true':'false');
 btn.style.background=watchId!=null?'#14685e':'rgba(20,24,36,.62)';}
function hideDot(){dot.style.display='none';ring.style.display='none';}
function applyFix(lat,lon,acc,when){
 var xz=fromLatLon(lat,lon),x=xz[0],z=xz[1];
 acc=Math.max(1,Math.round(acc||0));
 fix={x:x,z:z,acc:acc,at:when||Date.now()};
 if(x<BOUNDS.x0||x>BOUNDS.x1||z<BOUNDS.z0||z>BOUNDS.z1){
  hideDot();centerNext=false;setState('out',S.out);return;}
 setState(acc>80?'rough':'here',acc>80?S.rough(acc):S.acc(acc));
 if(centerNext&&window.__UG_CAM){window.__UG_CAM({tx:x,tz:z,dist:420});}
 centerNext=false;}
function onPos(p){applyFix(p.coords.latitude,p.coords.longitude,p.coords.accuracy,p.timestamp);}
function onErr(e){
 hideDot();
 if(e&&e.code===1){stop();setState('denied',S.denied);}
 else setState('fail',S.fail);}
function start(){
 if(!navigator.geolocation){setState('fail',S.fail);return;}
 centerNext=true;setState('locating',S.locating);
 watchId=navigator.geolocation.watchPosition(onPos,onErr,
  {enableHighAccuracy:true,maximumAge:5000,timeout:20000});
 btn.setAttribute('aria-pressed','true');btn.style.background='#14685e';}
function stop(){
 if(watchId!=null&&navigator.geolocation)navigator.geolocation.clearWatch(watchId);
 watchId=null;fix=null;centerNext=false;hideDot();}
btn.addEventListener('click',function(){
 if(watchId==null)start();
 else{stop();setState('off',S.off);}});
// project the dot (and its accuracy circle) onto the 3D view each frame;
// the dot itself is a DOM element, so no scene object / points cloud is added
function frame(){
 requestAnimationFrame(frame);
 if(!fix||state==='out'||state==='denied'||state==='fail'||!window.__UG_PROJ){hideDot();return;}
 if(Date.now()-fix.at>45000&&state!=='stale')setState('stale',S.stale);
 var p=window.__UG_PROJ([[fix.x,0,fix.z],[fix.x+fix.acc,0,fix.z]]);
 if(!p[0][2]||p[0][0]<-40||p[0][0]>innerWidth+40||p[0][1]<-40||p[0][1]>innerHeight+40){hideDot();return;}
 dot.style.display='block';
 dot.style.transform='translate('+p[0][0]+'px,'+p[0][1]+'px)';
 dot.style.opacity=state==='stale'?'0.45':'1';
 var r=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]);
 if(r>14){ring.style.display='block';ring.style.width=ring.style.height=(r*2)+'px';
  ring.style.transform='translate('+(p[0][0]-r)+'px,'+(p[0][1]-r)+'px)';}
 else ring.style.display='none';}
requestAnimationFrame(frame);
// headless / manual check hook: __UG_GPS.set(lat,lon,accuracyM) feeds a fix
// through the same path as the browser; __UG_GPS.state() reads it back.
window.__UG_GPS={set:function(lat,lon,acc){if(watchId==null)watchId=-1;centerNext=true;applyFix(lat,lon,acc);},
 state:function(){return{state:state,status:status.textContent,
  dot:dot.style.display,fix:fix?{x:Math.round(fix.x),z:Math.round(fix.z),acc:fix.acc}:null};}};
})();
