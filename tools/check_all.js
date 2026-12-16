// Runs every pre-publish check in order and stops at the first failure.
// Usage: node tools/check_all.js   (exit code 1 if any check finds something)
// check_ground (buildings on roads), check_underground (exits vs roads),
// check_overlap (doubles, roads, labels, roofs, shells ...),
// check_attach (roof / wall pieces off, turned or floating on their building),
// test_attach_helpers (BLD / wallSign / roofBox ... still put pieces right),
// check_tour_walls (trial page: walker and tour camera never go through a wall),
// check_tour_gates (trial page: an underground walk never passes a ticket gate line),
// check_tour_screen (trial page: the real camera, frame by frame, never sees the
// arrow through anything drawn on screen; run again with LIVE=1 for the live page),
// check_ug_plan (position picker plan.json still matches underground.js),
// check_exit_list (every exit a hotel names, or the concourse draws, is routable).
// check_world (nothing NEW on roads, no NEW sign away from buildings, nothing moved that is not declared in world_moves_ok.json).
const cp=require('child_process'),path=require('path');
let bad=0;
for(const t of ['check_ground','check_underground','check_overlap','check_attach','test_attach_helpers','check_tour_walls','check_tour_gates','check_tour_screen','check_tour_screen LIVE','check_ug_plan','check_exit_list','check_world']){
 const [name,live]=t.split(' ');
 console.log('== '+t);
 const r=cp.spawnSync('node',[path.join(__dirname,name+'.js')],{stdio:'inherit',env:live?Object.assign({},process.env,{LIVE:'1'}):process.env});
 if(r.status!==0){console.log('!! '+t+' failed ('+r.status+')');bad++;}}
console.log(bad?bad+' check(s) failed: do not publish':'all checks clean');
process.exit(bad?1:0);
