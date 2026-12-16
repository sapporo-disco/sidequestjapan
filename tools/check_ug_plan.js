// check_all step: the picker's plan.json (dist/ja/node-pick) must match underground.js.
// If it fails: node tools/export_ug_plan.js, then commit plan.json.
process.argv.push('--check');require('./export_ug_plan.js');
