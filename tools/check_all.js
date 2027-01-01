// Runs every pre-publish check in order and stops at the first failure.
// Usage: node tools/check_all.js   (exit code 1 if any check finds something)
// check_ground (buildings on roads), check_underground (exits vs roads),
// check_gates (2026-12-25: the baked ticket-gate rooms have all their files, stay light, and are skipped by the wall-cutting tools),
// check_station (2026-12-25: the baked Sapporo Station has all its files, fits together, stays light),
// check_susukino (2026-12-28: the three buildings at the Susukino crossing are all there, light, on their lots, no mirrored sign; --selftest),
// check_minami5 (2026-12-31: the five buildings round Minami-5 x Ekimae-dori, the same way; --selftest),
// check_minami6 (2027-01-02: Ekimae-dori at Minami-6 and the N Star Building, the same way; --selftest),
// check_nightlook (2027-01-01: the winter street at Susukino: pictures there and light, lamps, snow and sleeve signs off the lanes and out of the houses; --selftest),
// check_tvtower (2026-12-31: the TV Tower stands on its surveyed feet, 144 m, clock on four sides, light; --selftest),
// check_overlap (doubles, roads, labels, roofs, shells ...),
// check_attach (roof / wall pieces off, turned or floating on their building),
// test_attach_helpers (BLD / wallSign / roofBox ... still put pieces right),
// check_tour_walls (trial page: walker and tour camera never go through a wall),
// check_tour_gates (trial page: an underground walk never passes a ticket gate line),
// check_tour_screen (trial page: the real camera, frame by frame, never sees the
// arrow through anything drawn on screen; run again with LIVE=1 for the live page),
// check_ug_plan (position picker plan.json still matches underground.js),
// check_plateau_ug (2026-12-23: passage walls stay inside the PLATEAU underground mall outline; --selftest: the old drift is caught),
// check_exit_list (every exit a hotel names, or the concourse draws, is routable).
// check_world (nothing NEW against PLATEAU/OSM: on roads, signs off buildings, river off the water, buildings over road edges /
//   off real footprints / turned off their street / above the real roof, parks across roads, yards over buildings;
//   nothing moved that is not declared in world_moves_ok.json),
// check_signs (2026-12-26: no sign or picture sheet hangs in the air without a wall, posts or a roof; --selftest),
// check_road (2026-12-26: nothing sticks out into a street as it is drawn -- bodies, canopies, signs, huts, fences,
//   tree trunks, the river park at the crossings, and the city's own buildings; --selftest),
// check_remnant (2026-12-27: a hand-made building that is too wide or beside its place takes the neighbour's roof away: bare lot, lone wall,
//   a house stuck half in it; --selftest), check_dests (every destination stands at its own building and its sign can be seen),
// check_world --selftest and check_underground --selftest (deliberately misplaced samples of every kind must all be caught),
// check_ceiling LIVE (2026-12-17: the tour camera never comes up through or over a passage ceiling; the exit climb is a stairway with a stair ceiling).
// check_camera (2026-12-16: every Points cloud tagged userData.pointsOk, nothing floats; pinch zoom never puts the camera inside a building or makes it jump).
// world_regress (the drift cases found on the live map must be caught on the old live code).
// --no-screen: skip check_tour_screen (both pages). For Muse's environment, where the
// frame-by-frame screen check does not finish. GitHub Actions (deploy.yml) still runs the
// full list before every publish, so a failing screen check still stops the site update.
const cp=require('child_process'),path=require('path');
const NOSCREEN=process.argv.includes('--no-screen');
let bad=0;
for(const t of ['check_gates','check_station','check_susukino --selftest','check_minami5 --selftest','check_minami6 --selftest','check_nightlook --selftest','check_tvtower --selftest','check_ground','check_underground','check_overlap','check_attach','test_attach_helpers','check_tour_walls','check_tour_gates','check_tour_screen','check_tour_screen LIVE','check_ceiling LIVE','check_ug_plan','check_plateau_ug','check_plateau_ug --selftest','check_exit_list','check_world','check_camera','check_world --selftest','check_signs','check_road','check_road --selftest','check_lost','check_lost --selftest','check_remnant','check_remnant --selftest','check_dests','check_signs --selftest','check_underground --selftest','world_regress']){
 const [name,arg]=t.split(' '),live=arg==='LIVE';
 if(NOSCREEN&&(name==='check_tour_screen'||name==='check_ceiling')){console.log('== '+t+' (skipped: --no-screen)');continue;}
 console.log('== '+t);
 const r=cp.spawnSync('node',[path.join(__dirname,name+'.js')].concat(arg&&!live?[arg]:[]),{stdio:'inherit',env:live?Object.assign({},process.env,{LIVE:'1'}):process.env});
 if(r.status!==0){console.log('!! '+t+' failed ('+r.status+')');bad++;}}
console.log(bad?bad+' check(s) failed: do not publish':NOSCREEN?'all checks clean except tour screen (skipped with --no-screen; GitHub Actions runs it before publish)':'all checks clean');
process.exit(bad?1:0);
