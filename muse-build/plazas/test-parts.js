// test-parts.js — 広場部品3点の単体検証（Node）
// リポ内の three.min.js (r128) を読み、canvas を最小スタブして部品を組み立て、
// メッシュ数・バウンディングボックス・NaN・renderOrder を数える。
// 実描画（WebGL）はしない。見た目の確認は試作ページ側で行うこと。
//   node test-parts.js
'use strict';
const path = require('path');

// --- canvas スタブ（2D描画は記録だけして捨てる）---
function fakeCtx() {
  const grad = { addColorStop() {} };
  return new Proxy({}, {
    get(t, k) {
      if (k === 'createLinearGradient' || k === 'createRadialGradient')
        return () => grad;
      if (k === 'measureText') return () => ({ width: 100 });
      if (typeof t[k] !== 'undefined') return t[k];
      return () => {};
    },
    set(t, k, v) { t[k] = v; return true; }
  });
}
global.document = {
  createElement(tag) {
    if (tag !== 'canvas') throw new Error('stub: ' + tag);
    return { width: 0, height: 0, getContext: () => fakeCtx() };
  }
};

global.THREE = require(path.join(__dirname,
  '../../sidequestjapan-repo/dist/walk/three.min.js'));
const THREE = global.THREE;

// underground.js と同じ作法の文脈（cMat / canvasTex / L3 / DEPTH）
const corridorMats = [];
const c = {
  DEPTH: -8,
  cMat(mat, base) {
    mat.transparent = true; mat.opacity = 0; mat.depthTest = false;
    mat.userData.baseOpacity = base; corridorMats.push(mat); return mat;
  },
  canvasTex(w, h, draw) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  },
  L3(ja) { return ja; }
};

const parts = [
  ['plaza-kitasan', 'buildPlazaKitasan', {}],
  ['plaza-odori-meeting', 'buildPlazaOdoriMeeting', {}],
  ['plaza-odori-meeting (hiloshi only)', 'buildPlazaOdoriMeeting',
    { only: 'hiloshi' }, 'plaza-odori-meeting'],
  ['plaza-odori-meeting (kotori only)', 'buildPlazaOdoriMeeting',
    { only: 'kotori' }, 'plaza-odori-meeting'],
  ['plaza-susukino', 'buildPlazaSusukino', {}]
];

let fail = 0;
for (const [label, fn, extra, file] of parts) {
  const mod = require(path.join(__dirname, (file || label) + '.js'));
  for (const withCtx of [true, false]) {
    const grp = new THREE.Group();
    const ctx = withCtx ? Object.assign({}, c, extra)
      : Object.assign({ floorY: -8 }, extra);
    const g = mod[fn](grp, ctx);
    grp.updateMatrixWorld(true);
    let meshes = 0, nan = 0, noOrder = 0, texMats = 0;
    const bb = new THREE.Box3();
    grp.traverse(o => {
      if (!o.isMesh) return;
      meshes++;
      if (!o.renderOrder) noOrder++;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      if (mats.some(m => m && m.map)) texMats++;
      const p = o.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        if (!isFinite(p.getX(i) + p.getY(i) + p.getZ(i))) nan++;
      }
      bb.expandByObject(o);
    });
    const size = bb.getSize(new THREE.Vector3());
    const ok = meshes > 10 && nan === 0 && g && g.isGroup &&
      size.x > 1 && size.y > 1 && size.z > 1;
    if (!ok) fail++;
    console.log(
      (ok ? 'OK  ' : 'NG  ') + label + (withCtx ? ' [c付き]' : ' [c無し]') +
      ' meshes=' + meshes + ' texMats=' + texMats + ' nan=' + nan +
      ' noRenderOrder=' + noOrder +
      ' bbox=' + [size.x, size.y, size.z].map(v => v.toFixed(1)).join('x') + 'm' +
      ' yRange=' + bb.min.y.toFixed(1) + '..' + bb.max.y.toFixed(1));
  }
}
console.log('corridorMats registered (cMat経由):', corridorMats.length);
if (fail) { console.error('FAIL:', fail); process.exit(1); }
console.log('ALL OK');
