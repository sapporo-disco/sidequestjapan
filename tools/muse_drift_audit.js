// muse_drift_audit.js — ズレ点検ツール（Claude指示 16:55＋補足 16:59）
//
// 目的: アニキが見つける前に、3D地図のズレを機械で全部見つける。
// 判定はコードで行い、PLATEAU/OSM 由来の dist/sky/city2.json
// （roads / buildings / water / rivers / green）を正解とする。
// 写真や目では判定しない。位置は直さない（見つけるだけ）。
//
// 使い方:
//   node tools/muse_drift_audit.js [--survey screenshots/survey]
//        [--city dist/sky/city2.json] [--out data-muse/drift_audit]
//        [--stamp YYYYMMDD-HHMM]
//   入力: <survey>/index.json（区画写真 live_{z}_{x}_top.png の中心と
//         赤丸 items）、<survey>/drift.json（pts: x,z,kind,maker[,d,line]）
//         写真1枚＝区画中心から±150m、600px、真上・上が北。
//   座標: 原点 北緯43.059 東経141.352、x＝東へm、z＝南へm。
//   出力: <out>/YYYYMMDD-HHMM.json と同じ名前の .md
//         json 1件 = {区画, x, z, 種類, 物の名前, ずれの大きさm, 根拠, 赤丸}
//         種類 = 道路の上／建物から離れた看板／角度が違う／
//                建物が実物とずれる／川が水面の外
//         md = 区画ごとに写真の名前と、赤丸が付いていないのに
//              ずれている物の一覧＋今日の8件の検出可否。
//   終了コード: 検出があれば 1、無ければ 0、入力不足は 2。
//
// 判定のしかた（drift.json の pts を city2 で再計算して裏取りする）:
//   道路の上            kind=road の点が、歩行者系を除く道路の
//                       車道（中心線±幅/2、幅は4〜30mに丸める）の中。
//                       ずれ = 車道の縁から内側への深さm。
//   建物から離れた看板  kind=sign の点。ずれ = drift.json の d
//                       （描いた建物の面までの距離、check_world 計測）。
//                       d が無い点は city2 buildings までの距離で判定。
//                       しきい値 4m 超（check_world と同じ）。
//   川が水面の外        kind=river の点が city2 water 面からも
//                       rivers 線（±5m）からも 8m 超離れている。
//   建物が実物とずれる  建物らしい maker の点が車道上で、かつ
//                       city2 buildings の輪郭から 15m 超離れている。
//   角度が違う          同じ maker の点群（8点以上、広がり50m超）の
//                       主軸が街路格子（0.184 rad）と 20度超違う。
// 入力に無い物（drift.json に点が無い物）は検出できない。その場合は
// md の「今日の8件」に、見つからない理由と足りない入力を書く。
// Written 2026-12-16 (Muse). 既存 tools/check_alignment.js の
// 幾何の考え方（車道の深さ・建物までの距離）を流用した。
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
function opt(name, def) { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; }
const SURVEY = path.resolve(ROOT, opt('--survey', 'screenshots/survey'));
const CITY = path.resolve(ROOT, opt('--city', 'dist/sky/city2.json'));
const OUT = path.resolve(ROOT, opt('--out', 'data-muse/drift_audit'));
function stampNow() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
}
const STAMP = opt('--stamp', stampNow());
for (const f of [path.join(SURVEY, 'index.json'), path.join(SURVEY, 'drift.json'), CITY]) {
  if (!fs.existsSync(f)) { console.error('入力がありません: ' + f); process.exit(2); }
}
const index = JSON.parse(fs.readFileSync(path.join(SURVEY, 'index.json'), 'utf8'));
const drift = JSON.parse(fs.readFileSync(path.join(SURVEY, 'drift.json'), 'utf8'));
const city = JSON.parse(fs.readFileSync(CITY, 'utf8'));
// ---------- geometry ----------
const CELL = 50, gk = (x, z) => Math.floor(x / CELL) + ',' + Math.floor(z / CELL);
function segDist(x, z, a, b) {
  const vx = b[0] - a[0], vz = b[1] - a[1], l2 = vx * vx + vz * vz || 1;
  const t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / l2));
  return { d: Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t), ang: Math.atan2(vz, vx) };
}
function inPoly(p, x, z) {
  let ins = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[i], b = p[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins;
  }
  return ins;
}
function polyDist(p, x, z) {
  if (inPoly(p, x, z)) return 0;
  let best = 1e9;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) best = Math.min(best, segDist(x, z, p[j], p[i]).d);
  return best;
}
// roads grid
const SKIP_ROAD = /^(pedestrian|footway|service|path|steps|cycleway|track|living_street)$/;
const roadSegs = [], rg = {};
(city.roads || []).forEach((r, ri) => {
  if (SKIP_ROAD.test(r.c || '')) return;
  const hw = Math.max(4, Math.min(30, r.w || 8)) / 2;
  for (let i = 1; i < r.p.length; i++) {
    const a = r.p[i - 1], b = r.p[i], si = roadSegs.length;
    roadSegs.push({ a, b, hw, ri, c: r.c || '', w: r.w || 8, n: r.n || '' });
    for (let gx = Math.floor(Math.min(a[0], b[0]) / CELL) - 1; gx <= Math.floor(Math.max(a[0], b[0]) / CELL) + 1; gx++)
      for (let gz = Math.floor(Math.min(a[1], b[1]) / CELL) - 1; gz <= Math.floor(Math.max(a[1], b[1]) / CELL) + 1; gz++)
        (rg[gx + ',' + gz] = rg[gx + ',' + gz] || []).push(si);
  }
});
function nearestRoad(x, z) {
  let best = null;
  for (let ring = 0; ring <= 3; ring++) {
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), seen = new Set();
    for (let gx = cx - ring; gx <= cx + ring; gx++) for (let gz = cz - ring; gz <= cz + ring; gz++)
      for (const si of rg[gx + ',' + gz] || []) {
        if (seen.has(si)) continue; seen.add(si);
        const s = roadSegs[si], r = segDist(x, z, s.a, s.b);
        if (!best || r.d < best.d) best = { d: r.d, ang: r.ang, seg: s, depth: s.hw - r.d };
      }
    if (best && best.d <= ring * CELL) break;
  }
  return best;
}
// buildings / water grids
function polyGrid(polys) {
  const g = {};
  polys.forEach((p, i) => {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    p.forEach(q => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); });
    for (let gx = Math.floor(x0 / CELL); gx <= Math.floor(x1 / CELL); gx++)
      for (let gz = Math.floor(z0 / CELL); gz <= Math.floor(z1 / CELL); gz++)
        (g[gx + ',' + gz] = g[gx + ',' + gz] || []).push(i);
  });
  return g;
}
const buildingPolys = (city.buildings || []).map(b => b.p).filter(p => p && p.length >= 3);
const bg = polyGrid(buildingPolys);
const polyBox = new WeakMap();
function bbox(p) {
  let b = polyBox.get(p);
  if (!b) { b = [1e9, -1e9, 1e9, -1e9]; p.forEach(q => {
    b[0] = Math.min(b[0], q[0]); b[1] = Math.max(b[1], q[0]);
    b[2] = Math.min(b[2], q[1]); b[3] = Math.max(b[3], q[1]); }); polyBox.set(p, b); }
  return b;
}
function nearestPoly(polys, grid, x, z) {
  let best = { d: 1e9, i: -1 };
  for (let ring = 0; ring <= 4; ring++) {
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), seen = new Set();
    for (let gx = cx - ring; gx <= cx + ring; gx++) for (let gz = cz - ring; gz <= cz + ring; gz++)
      for (const i of grid[gx + ',' + gz] || []) {
        if (seen.has(i)) continue; seen.add(i);
        const d = polyDist(polys[i], x, z);
        if (d < best.d) best = { d, i };
      }
    if (best.d <= ring * CELL) break;
  }
  if (best.i < 0 || best.d > 4 * CELL) {
    // 近くに輪郭が無い場所（新築・公園など）は全輪郭を bbox で枝刈りして探す
    polys.forEach((p, i) => {
      const b = bbox(p);
      const dx = Math.max(b[0] - x, 0, x - b[1]), dz = Math.max(b[2] - z, 0, z - b[3]);
      if (Math.hypot(dx, dz) >= best.d) return;
      const d = polyDist(p, x, z);
      if (d < best.d) best = { d, i };
    });
  }
  return best;
}
const waterPolys = (city.water || []).filter(p => p && p.length >= 3);
const wg = polyGrid(waterPolys);
const riverLines = [];
Object.entries(city.rivers || {}).forEach(([name, list]) => {
  (Array.isArray(list[0][0]) ? list : [list]).forEach((pl, i) => riverLines.push({ name, i, pl }));
});
function waterDist(x, z) {
  const area = nearestPoly(waterPolys, wg, x, z);
  let line = { d: 1e9, name: '', i: -1 };
  for (const rl of riverLines) for (let i = 1; i < rl.pl.length; i++) {
    const d = segDist(x, z, rl.pl[i - 1], rl.pl[i]).d;
    if (d < line.d) line = { d, name: rl.name, i: rl.i };
  }
  const lineD = Math.max(0, line.d - 5); // 川線の半幅ぶんを引く（check_world と同じ）
  return area.d <= lineD
    ? { d: area.d, basis: 'city2 water[' + area.i + ']' }
    : { d: lineD, basis: 'city2 rivers.' + line.name + '[' + line.i + ']（線から' + line.d.toFixed(1) + 'm、半幅5mを引いた）' };
}
// ---------- 区画 (survey blocks) ----------
const topBlocks = index.filter(e => e.view === 'top');
const circlePts = []; // 赤丸 items の座標
for (const e of topBlocks) for (const it of e.items || []) {
  const m = String(it).match(/\((-?[\d.]+),(-?[\d.]+)\)/);
  if (m) circlePts.push({ x: +m[1], z: +m[2], photo: e.name });
}
function blockOf(x, z) {
  let best = null;
  for (const e of topBlocks) {
    const d = Math.max(Math.abs(x - e.x), Math.abs(z - e.z));
    if (!best || d < best.d) best = { d, e };
  }
  if (best && best.d <= 150) return { name: best.e.name, label: (best.e.rn || '') + ' ' + (best.e.cn || ''), inIndex: true };
  // index.json に無い区画は survey の格子（中心は300m間隔）で名前を作る
  const cz = Math.round((z + 150) / 300) * 300 - 150, cx = Math.round(x / 300) * 300;
  return { name: 'live_' + cz + '_' + cx + '_top.png', label: '（index.jsonに無い区画）', inIndex: false };
}
function hasCircle(x, z) {
  return circlePts.some(c => Math.hypot(c.x - x, c.z - z) <= 15);
}
// ---------- classify drift pts ----------
const findings = [];
const seenPt = new Set();
const BUILDING_MAKER = /landmarks\|Box|builtBlocks|hotel|Hotel|building|Building|block|Block/;
for (const pt of drift.pts || []) {
  const key = pt.kind + '|' + pt.maker + '|' + pt.x + '|' + pt.z;
  if (seenPt.has(key)) continue; seenPt.add(key);
  const road = nearestRoad(pt.x, pt.z);
  const bld = nearestPoly(buildingPolys, bg, pt.x, pt.z);
  const blk = blockOf(pt.x, pt.z);
  const base = {
    '区画': blk.name, x: pt.x, z: pt.z, '物の名前': pt.maker,
    '赤丸': hasCircle(pt.x, pt.z),
  };
  if (pt.kind === 'sign') {
    const d = (typeof pt.d === 'number') ? pt.d : bld.d;
    if (d > 4) findings.push(Object.assign({}, base, {
      '種類': '建物から離れた看板', 'ずれの大きさm': +d.toFixed(1),
      '根拠': 'drift.json kind=sign' + (typeof pt.d === 'number'
        ? '、d=' + pt.d + 'm（描いた建物の面までの距離）' : '')
        + '、city2 buildings[' + bld.i + '] まで' + bld.d.toFixed(1) + 'm',
    }));
  } else if (pt.kind === 'river') {
    const w = waterDist(pt.x, pt.z);
    if (w.d > 8) findings.push(Object.assign({}, base, {
      '種類': '川が水面の外', 'ずれの大きさm': +w.d.toFixed(1),
      '根拠': 'drift.json kind=river、' + w.basis + ' から' + w.d.toFixed(1) + 'm',
    }));
  } else if (road && road.depth > 0.8) {
    const buildingLike = BUILDING_MAKER.test(pt.maker) && !/tree|Tree/.test(pt.maker);
    if (buildingLike && bld.d > 15) findings.push(Object.assign({}, base, {
      '種類': '建物が実物とずれる', 'ずれの大きさm': +bld.d.toFixed(1),
      '根拠': 'city2 buildings[' + bld.i + '] の輪郭から' + bld.d.toFixed(1)
        + 'm、かつ city2 roads[' + road.seg.ri + ']（' + road.seg.c + '、幅' + road.seg.w
        + 'm）の車道に深さ' + road.depth.toFixed(1) + 'm入っている',
    }));
    else findings.push(Object.assign({}, base, {
      '種類': '道路の上', 'ずれの大きさm': +road.depth.toFixed(1),
      '根拠': 'city2 roads[' + road.seg.ri + ']（' + road.seg.c + '、幅' + road.seg.w
        + 'm）の中心線から' + road.d.toFixed(1) + 'm、車道の縁から深さ' + road.depth.toFixed(1) + 'm',
    }));
  }
}
// ---------- 角度が違う: maker ごとの点群の主軸 vs 近い道路 ----------
const byMaker = {};
for (const pt of drift.pts || []) {
  const k = pt.maker + '@' + Math.round(pt.x / 300) + ',' + Math.round(pt.z / 300);
  (byMaker[k] = byMaker[k] || []).push(pt);
}
for (const [makerKey, pts] of Object.entries(byMaker)) { const maker = makerKey.split('@')[0];
  if (pts.length < 8) continue;
  const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
  const cz = pts.reduce((s, p) => s + p.z, 0) / pts.length;
  let sxx = 0, szz = 0, sxz = 0, ext = 0;
  for (const p of pts) {
    const dx = p.x - cx, dz = p.z - cz;
    sxx += dx * dx; szz += dz * dz; sxz += dx * dz;
    ext = Math.max(ext, Math.hypot(dx, dz));
  }
  if (ext < 25 || ext > 200) continue; // 広がり50m未満・区画をまたぐ点群は向きを決めない
  const ang = 0.5 * Math.atan2(2 * sxz, sxx - szz);
  const road = nearestRoad(cx, cz);
  if (!road) continue;
  // 街路格子（GRID_ROT=0.184 rad、check_alignment と同じ）からの差。
  // 最も近い道路片は交差する横道の事があり、向きの正解にならない。
  let dev = 1e9;
  for (const base of [0.184, -0.184]) {
    let d = Math.abs((ang - base) % (Math.PI / 2));
    if (d > Math.PI / 4) d = Math.PI / 2 - d;
    dev = Math.min(dev, d);
  }
  const devDeg = dev * 180 / Math.PI;
  if (devDeg > 20) {
    const blk = blockOf(cx, cz);
    findings.push({
      '区画': blk.name, x: +cx.toFixed(1), z: +cz.toFixed(1), '種類': '角度が違う',
      '物の名前': maker + '（点群' + pts.length + '点）',
      'ずれの大きさm': +(Math.sin(dev) * ext).toFixed(1),
      '根拠': '点群の主軸と街路格子（0.184 rad）の向きの差' + devDeg.toFixed(1) + '度、広がり半径' + ext.toFixed(0) + 'm、重心に最も近いのは city2 roads[' + road.seg.ri + ']（' + road.seg.c + '）',
      '赤丸': hasCircle(cx, cz),
    });
  }
}
findings.sort((a, b) => a['区画'].localeCompare(b['区画'])
  || a['種類'].localeCompare(b['種類']) || b['ずれの大きさm'] - a['ずれの大きさm']);
// ---------- 今日の8件（回帰テスト） ----------
const CASES = [
  { name: '大通公園が横の道路をふさぐ', test: f => /odori|park|lawn/i.test(f['物の名前']) && f.z > -320 && f.z < -40,
    missing: 'drift.json の pts に大通公園の芝生箱の点が無い（maker に odori/park/lawn を含む点なし）。芝生箱の位置が入力に要る' },
  { name: '駅前通の白い木', test: f => /tree/i.test(f['物の名前']) && Math.abs(f.x) < 120 && f.z > -1100 && f.z < 600,
    missing: '駅前通付近で道路上の木の点が無い' },
  { name: 'ラーメン横丁の灰色の箱', test: f => /ramen/i.test(f['物の名前']),
    missing: 'drift.json の pts にラーメン横丁の点が無い。無地の箱かどうかは色・窓の情報が入力に無く、位置だけでは判定できない。建物の外壁情報（LOVE_FACADE有無など）が要る' },
  { name: '斜めの鴨々川', test: f => f['種類'] === '川が水面の外' && /kamo|river/i.test(f['物の名前']),
    missing: 'drift.json の riverN=' + (drift.riverN ?? '不明') + ' で川の点が無い（今の入力では川は水面の内側）。ずれた旧線の点が入力に無いと検出できない' },
  { name: 'インターコンチネンタルが道路にはみ出す', test: f => /intercontinental/i.test(f['物の名前']),
    missing: 'drift.json の pts に intercontinental の点が無い' },
  { name: '中島公園角のドーム', test: f => /dome/i.test(f['物の名前']),
    missing: 'drift.json の pts にドームの点が無い（maker に dome を含む点なし）。ドーム単体の位置が入力に要る' },
  { name: 'シアターキノの看板が浮く', test: f => f['種類'] === '建物から離れた看板' && f.x < -150 && f.x > -230 && f.z > 200 && f.z < 290,
    missing: 'シアターキノ付近（南3条西側）の浮いた看板の点が無い' },
  { name: '資生館小学校の看板が浮く', test: f => /shiseikan/i.test(f['物の名前'])
      || (f['種類'] === '建物から離れた看板' && f.x < -320 && f.x > -420 && f.z > 220 && f.z < 330),
    missing: 'drift.json の pts に資生館小学校の看板の点が無い（今の入力では看板は建物の面から4m以内と判定されている）' },
];
const caseResults = CASES.map(c => {
  const hits = findings.filter(c.test);
  return { name: c.name, found: hits.length, example: hits[0] || null, missing: hits.length ? '' : c.missing };
});
// ---------- output ----------
fs.mkdirSync(OUT, { recursive: true });
const jsonPath = path.join(OUT, STAMP + '.json');
const mdPath = path.join(OUT, STAMP + '.md');
fs.writeFileSync(jsonPath, JSON.stringify(findings, null, 1) + '\n');
const byBlock = {};
for (const f of findings) (byBlock[f['区画']] = byBlock[f['区画']] || []).push(f);
const blockLabel = {};
for (const e of topBlocks) blockLabel[e.name] = (e.rn || '') + ' ' + (e.cn || '');
let md = '# ズレ点検 ' + STAMP + '\n\n'
  + '- 入力: ' + path.relative(ROOT, SURVEY) + '/index.json・drift.json（pts '
  + (drift.pts || []).length + '点、roadN=' + drift.roadN + ' signN=' + drift.signN
  + ' riverN=' + drift.riverN + '）、' + path.relative(ROOT, CITY) + '\n'
  + '- 検出: ' + findings.length + '件（赤丸付き '
  + findings.filter(f => f['赤丸']).length + '件、赤丸なし '
  + findings.filter(f => !f['赤丸']).length + '件）\n'
  + '- 判定はコードで city2 と重ねた数字。写真や目では判定していない。位置は直していない。\n\n'
  + '## 今日の8件（回帰テスト）\n\n';
for (const c of caseResults) {
  md += '- ' + (c.found ? '検出' : '未検出') + ': ' + c.name
    + (c.found ? '（' + c.found + '件、例: ' + c.example['物の名前'] + ' '
      + c.example.x + ',' + c.example.z + ' ' + c.example['種類'] + ' '
      + c.example['ずれの大きさm'] + 'm）' : ' — ' + c.missing) + '\n';
}
md += '\n## 区画ごと（赤丸が付いていないのにずれている物）\n';
for (const name of Object.keys(byBlock).sort()) {
  const list = byBlock[name].filter(f => !f['赤丸']);
  md += '\n### ' + name + (blockLabel[name] ? '（' + blockLabel[name] + '）' : '（index.jsonに無い区画）')
    + ' — 赤丸なし' + list.length + '件／全' + byBlock[name].length + '件\n\n';
  if (!list.length) { md += '（なし）\n'; continue; }
  for (const f of list)
    md += '- ' + f['種類'] + ' ' + f['物の名前'] + ' (' + f.x + ',' + f.z + ') ずれ'
      + f['ずれの大きさm'] + 'm — ' + f['根拠'] + '\n';
}
fs.writeFileSync(mdPath, md);
const kinds = {};
findings.forEach(f => kinds[f['種類']] = (kinds[f['種類']] || 0) + 1);
console.log('muse_drift_audit: ' + findings.length + '件 ' + JSON.stringify(kinds));
for (const c of caseResults) console.log((c.found ? '検出  ' : '未検出') + ' ' + c.name + (c.found ? ' ' + c.found + '件' : ' — ' + c.missing));
console.log('出力: ' + jsonPath + '\n出力: ' + mdPath);
process.exit(findings.length ? 1 : 0);
