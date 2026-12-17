// The tour camera must never come up through a ceiling (owner 2026-12-17:
// 「天井を突き破る」「階段を知らんのか？」). For every frame from 30 m
// before the stair foot until the street, while the camera is below the
// street (y < 0): (1) no passage ceiling (ugCeil) may lie under the
// camera; (2) once the camera is above passage-ceiling height, something
// drawn must roof it within 12 m (stair ceiling / shaft cover), else it is
// floating in an opening cut in the ceiling.
// Usage: node tools/check_ceiling.js [start:dest ...]  LIVE=1: live page.
// Written 2026-12-17 (Claude).
const {load}=require('./scene_headless');
const comb=require('./ugreal_comb');
const DEFAULT=('odori:nikko odori:forza odori:richEkimae odori:cross odori:grand odori:kokoEkimae odori:resol '+
 'odori:sosei odori:stream odori:tokurei odori:apa odori:ana odori:rb odori:sangran odori:knot odori:newbudget '+
 'odori:soseiSquare odori:odoripark odori:busTerminal odori:kokoSusukino odori:hashimoto odori:richmond '+
 'sapporo:apa susukino:resol sapporo:tokurei sapporo:gracery').split(' ');
const DEPTH=-8,CEIL=DEPTH+4.6;
function vis(m){for(let o=m;o;o=o.parent)if(!o.visible)return false;const mat=Array.isArray(m.material)?m.material[0]:m.material;
 return !!mat&&mat.visible!==false&&mat.colorWrite!==false&&(!mat.transparent||mat.opacity>=0.25);}
async function run(file,rt){
 const[s,d]=rt.split(':');
 const r=await load('ja',{file:process.env.LIVE?undefined:file,search:'?from='+s+'&to='+d,drive:true});
 const G=()=>r.ctx.__G(),cam=G().camera,T=r.THREE;if(!G().tour)return'no tour';
 const t0=G().tour,foot=t0.path[Math.max(0,t0.path.length-1)];
 let near=null,bad={under:0,open:0},first='';
 const down=new T.Raycaster(),up=new T.Raycaster();up.far=12;
 for(let f=0;f<2400;f++){r.step(1/30);const t=G().tour;if(!t)break;
  if(t.phase==="arrival"||t.phase==="overview")break;
  if((t.arc||0)<t.underLen-30)continue;
  const p=cam.position;if(p.y>=0||p.y<DEPTH)continue;
  if(!near||f%60===0){near=[];r.scene.updateMatrixWorld(true);const c=t.path[t.path.length-1];
   const box=new T.Box3();r.scene.traverse(m=>{if(!m.isMesh||!m.geometry||!m.geometry.attributes.position)return;
    if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
    if(box.max.y<DEPTH||box.min.y>14)return;
    const tp=t.path;let ok=false;for(let i=0;i<tp.length&&!ok;i++){const q=tp[i];if(q.x>box.min.x-40&&q.x<box.max.x+40&&q.z>box.min.z-40&&q.z<box.max.z+40)ok=true;}
    if(ok)near.push(m);});}
  r.scene.updateMatrixWorld(true);
  down.set(p.clone(),new T.Vector3(0,-1,0));down.far=p.y-DEPTH;
  const dh=down.intersectObjects(near.filter(m=>m.userData.ugCeil),false).filter(h=>h.point.y<p.y-0.2);
  if(dh.length){bad.under++;if(!first)first='camera above a passage ceiling at y '+p.y.toFixed(1)+' ('+p.x.toFixed(0)+','+p.z.toFixed(0)+')';}
  else if(p.y>CEIL-0.3){up.set(p.clone(),new T.Vector3(0,1,0));
   const uh=up.intersectObjects(near.filter(vis),false);
   if(!uh.length){bad.open++;if(!first)first='nothing over the camera at y '+p.y.toFixed(1)+' ('+p.x.toFixed(0)+','+p.z.toFixed(0)+')';}}}
 return bad.under+bad.open?('NG '+bad.under+' frames over a ceiling, '+bad.open+' frames open above; first: '+first):'ok';}
(async()=>{const file=comb();let routes=process.argv.slice(2);if(!routes.length)routes=DEFAULT;let fail=0;
 for(const rt of routes){let res;try{res=await run(file,rt);}catch(e){res='NG error '+e.message;}
  if(/^NG/.test(res))fail++;console.log(rt,res);}
 console.log('check_ceiling'+(process.env.LIVE?' (live page)':' (trial page)')+': '+(fail?fail+' route(s) NG':'ok ('+routes.length+' routes)'));
 process.exit(fail?1:0);})();
