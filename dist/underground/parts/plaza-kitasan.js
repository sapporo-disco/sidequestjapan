// dist/underground/parts/plaza-kitasan.js — Side Quest Japan 試作ページ部品 (list6, 2026-12-15)
// Part format: load after THREE, then
//   window.UG_PARTS['plaza-kitasan'].build(grp, c)
// grp is a THREE.Group the part adds itself to; c is optional context
// (cx/cz/floorY/rotY/cMat/canvasTex/L3 as documented in the body below).
// This file does NOT auto-integrate into the trial page and does not
// touch underground.js / ug-real.js; the host decides if/when to call it.
// NOTE: Claude's 17:08 note said the part format was written in NOTES.md
// ("試作ページ /ja/underground-real/ に部品を足す"), but that section was
// not present in NOTES.md on main (f6de68a) or muse-build (034e098) when
// checked 2026-12-15 17:2x JST, so this self-registering UG_PARTS shape
// is Muse's proposal. If Claude's format differs, only this header/footer
// wrapper needs changing; the build body is unchanged in shape.
// Render-checked headless at 390x844 and 1280x800 (list6); real iPhone
// not checked. Fixes from that render are marked (list6) inline.
// plaza-kitasan.js — チ・カ・ホ北3条交差点広場「キタサン HIROBA」部品
// Side Quest Japan 地下3D試作（ug-real）用。写真は貼らず形と色だけ。
//
// 使い方（既存 underground.js の部品と同じ作法）:
//   buildPlazaKitasan(grp, c);
//   grp : THREE.Group（通路グループ）
//   c   : 任意の文脈。省略可。
//     c.cx, c.cz   広場中心の世界座標（既定 100, -500）
//     c.floorY     床の高さ（既定 DEPTH。無ければ -8）
//     c.rotY       広場全体の向き（既定 0。+x=東, +z=南, 通路は南北）
//     c.cMat       underground.js の cMat(mat, baseOpacity)。あれば使う
//     c.canvasTex  underground.js の canvasTex(w,h,draw)。あれば使う
//     c.L3         多言語文字列 L3(ja, zh)。あれば使う
//   cMat が無い環境では通常の不透明マテリアルで描く（単体確認用）。
//
// 資料（notion.txt 2026-12-15 15:58 / 16:06 報告）:
//   - 交差点広場は北大通・北2条・北3条の3か所、北3条は「キタサン HIROBA」
//   - 標準幅20m = 中央歩行12m + 両側憩いの空間4m×2（公式パンフレット）
//   - 東側に大型ビジョンと当日の催し案内、さっぽろえきバスnaviタッチパネル
//   - 床: 中央=白色タイル、両脇=グレー色タイル（公式パンフレット）
//     ※写真記事の記述（中央=濃い灰色、憩い側=薄茶）とは食い違う。公式を採用し、
//       境界の弧だけ写真記事から借りた。要現地・写真確認（README参照）
//   - 天井: ルーバー（羽板）式。交差点部は天窓（スルーホール）で採光
//   - 白い丸柱、丸テーブル・黒い椅子・閉じた白パラソル・大きなテラコッタ鉢、
//     黄色い点字ブロック（憩い空間の代表写真。北3条広場そのものの近景とは
//     断定されていない）
// 未確認（推測で寸法を決めた所）: 大型ビジョンの実寸・下端高さ・向き、
//   天井高（二次情報2.5〜2.8mは公式未確認のため既存模型の4.6mに合わせた）、
//   柱の本数・位置、催し案内板とバスnaviの正確な配置。
function buildPlazaKitasan(grp, c) {
 c = c || {};
 var T = (typeof THREE !== 'undefined') ? THREE : c.THREE;
 var cMat = c.cMat || (typeof cMat !== 'undefined' ? cMat : null);
 var canvasTex = c.canvasTex ||
   (typeof canvasTex !== 'undefined' ? canvasTex : function (w, h, draw) {
     var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
     draw(cv.getContext('2d'), w, h);
     var t = new T.CanvasTexture(cv);
     t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
   });
 var L3 = c.L3 || (typeof L3 !== 'undefined' ? L3 : function (ja) { return ja; });
 var floorY = (c.floorY !== undefined) ? c.floorY :
   ((typeof DEPTH !== 'undefined') ? DEPTH : -8);
 var g = new T.Group();
 g.position.set(c.cx !== undefined ? c.cx : 100, floorY,
   c.cz !== undefined ? c.cz : -500);
 g.rotation.y = c.rotY || 0;
 grp.add(g);

 function M(color, op, add) {
   var m = new T.MeshBasicMaterial({ color: color, depthWrite: false,
     transparent: (op !== undefined && op < 0.9),
     opacity: (op === undefined ? 1 : op),
     side: T.DoubleSide,
     blending: add ? T.AdditiveBlending : T.NormalBlending });
   return cMat ? cMat(m, op === undefined ? 0.96 : op) : m;
 }
 function TM(tex, op) {
   // FrontSide only: a DoubleSide sign plane shows mirrored text from
   // behind and (depthWrite:false) paints over the correct face.
   var m = new T.MeshBasicMaterial({ map: tex, depthWrite: false,
     transparent: true, side: T.FrontSide });
   return cMat ? cMat(m, op === undefined ? 0.97 : op) : m;
 }
 function box(w, h, d, x, y, z, mat, ord) {
   var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
   m.position.set(x, y, z); m.renderOrder = ord || 9; g.add(m); return m;
 }
 function cyl(r, h, x, y, z, mat, seg) {
   var m = new T.Mesh(new T.CylinderGeometry(r, r, h, seg || 14), mat);
   m.position.set(x, y, z); m.renderOrder = 9; g.add(m); return m;
 }
 function plane(w, h, x, y, z, mat, ord) {
   var m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
   m.position.set(x, y, z); m.renderOrder = ord || 10; g.add(m); return m;
 }
 function flat(w, d, x, y, z, mat, ord) { // 床に寝かせた板
   var m = plane(w, d, x, y, z, mat, ord || 8);
   m.rotation.x = -Math.PI / 2; return m;
 }

 var CEIL = 4.6; // 既存模型の通路天井高（buildCorridor ceilY=DEPTH+4.6）

 // ---- 床: 中央12m白タイル + 両脇4mグレータイル（公式パンフレット）----
 var floorTex = canvasTex(512, 512, function (q) {
   q.fillStyle = '#8f8d88'; q.fillRect(0, 0, 512, 512);      // 両脇グレー
   q.fillStyle = '#ece9e0';                                  // 中央白
   q.beginPath();                                            // 境界は弧（写真記事）
   q.moveTo(102, 0); q.quadraticCurveTo(76, 256, 102, 512);
   q.lineTo(410, 512); q.quadraticCurveTo(436, 256, 410, 0);
   q.closePath(); q.fill();
   q.strokeStyle = 'rgba(110,105,95,0.35)'; q.lineWidth = 2;
   for (var k = 0; k <= 10; k++) {
     q.beginPath(); q.moveTo(k * 51.2, 0); q.lineTo(k * 51.2, 512); q.stroke();
     q.beginPath(); q.moveTo(0, k * 51.2); q.lineTo(512, k * 51.2); q.stroke();
   }
 });
 flat(20, 30, 0, 0.2, 0, TM(floorTex, 0.94));
 // 黄色い点字ブロック（中央歩行空間の両縁）
 var tactile = M(0xe8c832, 0.95);
 [-5.4, 5.4].forEach(function (x) { flat(0.4, 30, x, 0.24, 0, tactile); });

 // ---- 天井: ルーバー（羽板）の列 + 交差点部の天窓 ----
 var louver = M(0xd9d2c2, 0.92), louverDark = M(0xb9b0a0, 0.92);
 box(20, 0.1, 30, 0, CEIL + 0.22, 0, M(0x4a4d52, 0.94), 7); // slab behind louver gaps
 for (var i = 0; i < 15; i++) {
   var z = -14 + i * 2;
   if (Math.abs(z) < 5) continue; // 天窓の開口部
   box(20, 0.12, 1.1, 0, CEIL, z, i % 2 ? louverDark : louver, 8);
 }
 // 天窓（スルーホール）: 明るい面 + 落ちる光の池
 var sky = plane(7, 9, 0, CEIL + 0.05, 0, TM(canvasTex(128, 160, function (q) {
   var gr = q.createLinearGradient(0, 0, 0, 160);
   gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#dfeaf2');
   q.fillStyle = gr; q.fillRect(0, 0, 128, 160);
   q.fillStyle = 'rgba(150,160,170,0.55)';
   for (var v = 8; v < 160; v += 16) q.fillRect(0, v, 128, 3);
 }), 0.98), 10);
 sky.rotation.x = Math.PI / 2;
 var poolMat = TM(canvasTex(64, 64, function (q) {
   var rg = q.createRadialGradient(32, 32, 0, 32, 32, 32);
   rg.addColorStop(0, 'rgba(240,248,255,0.85)');
   rg.addColorStop(1, 'rgba(240,248,255,0)');
   q.fillStyle = rg; q.fillRect(0, 0, 64, 64);
 }), 0.2);
 poolMat.blending = T.AdditiveBlending;
 flat(11, 15, 0, 0.26, 0, poolMat);
 // 黒縁の丸いダウンライト列（写真記事）+ 床の光の池
 var rim = M(0x2a2c30, 0.95), bulb = M(0xfff2d8, 0.95, true);
 [-7.5, 7.5].forEach(function (x) {
   for (var j = 0; j < 5; j++) {
     var zz = -12 + j * 6;
     cyl(0.22, 0.08, x, CEIL - 0.08, zz, rim, 16);
     cyl(0.15, 0.09, x, CEIL - 0.1, zz, bulb, 16);
     flat(3.6, 3.6, x, 0.25, zz, poolMat);
   }
 });

 // ---- 白い丸柱（憩い空間との境。位置は模式）----
 var column = M(0xf2efe8, 0.96), colBase = M(0x4a4d52, 0.95);
 [-6.2, 6.2].forEach(function (x) {
   [-11, 0, 11].forEach(function (z) {
     cyl(0.45, CEIL, x, CEIL / 2, z, column, 18);
     cyl(0.58, 0.35, x, 0.18, z, colBase, 18);
   });
 });

 // ---- 東側: 大型ビジョン + 催し案内 + バスnavi（実寸未確認・模式寸法）----
 var frame = M(0x1a1d22, 0.96);
 box(0.35, 3.9, 7.4, 9.8, 2.15, 0, frame);                    // ビジョン筐体
 var vision = plane(6.8, 3.3, 9.6, 2.3, 0, TM(canvasTex(512, 256, function (q) {
   var gr = q.createLinearGradient(0, 0, 512, 256);
   gr.addColorStop(0, '#7fd0ff'); gr.addColorStop(0.55, '#2e6e9e');
   gr.addColorStop(1, '#1d3a5a'); q.fillStyle = gr; q.fillRect(0, 0, 512, 256);
   q.fillStyle = 'rgba(255,255,255,0.85)';
   q.font = '800 54px sans-serif'; q.textAlign = 'center';
   q.fillText(L3('キタサン HIROBA', '北三 HIROBA'), 256, 118);
   q.font = '600 30px sans-serif'; q.fillStyle = 'rgba(255,255,255,0.65)';
   q.fillText(L3('本日の催し', '今日活動'), 256, 172);
   q.fillRect(156, 196, 200, 8);
 }), 0.98), 11);
 vision.rotation.y = -Math.PI / 2; // 西向き（通路側へ）
 // 催し案内板（ビジョン脇の立て看板）
 var board = plane(1.5, 2.1, 9.3, 1.25, 5.6, TM(canvasTex(192, 256, function (q) {
   q.fillStyle = '#f6f4ee'; q.fillRect(0, 0, 192, 256);
   q.fillStyle = '#2f6f9e'; q.fillRect(0, 0, 192, 44);
   q.fillStyle = '#ffffff'; q.font = '800 28px sans-serif'; q.textAlign = 'center';
   q.fillText(L3('催し案内', '活動資訊'), 96, 32);
   q.fillStyle = '#8a94a2';
   for (var r = 0; r < 6; r++) q.fillRect(20, 66 + r * 30, 152 - (r % 3) * 34, 12);
 }), 0.97), 11);
 board.rotation.y = -Math.PI / 2;
 box(0.06, 2.1, 1.5, 9.38, 1.25, 5.6, frame); // board back (was see-through)
 box(0.08, 2.2, 0.08, 9.45, 1.1, 4.95, frame);
 box(0.08, 2.2, 0.08, 9.45, 1.1, 6.25, frame);
 // さっぽろえきバスnavi タッチパネル（斜め画面のキオスク）
 var kiosk = M(0x3c4652, 0.96);
 box(0.55, 1.05, 0.8, 8.6, 0.53, -5.8, kiosk);
 var touch = plane(0.66, 0.5, 8.32, 1.18, -5.8, TM(canvasTex(192, 144, function (q) {
   q.fillStyle = '#eaf3fa'; q.fillRect(0, 0, 192, 144);
   q.fillStyle = '#2f6f9e'; q.fillRect(0, 0, 192, 34);
   q.fillStyle = '#ffffff'; q.font = '800 22px sans-serif'; q.textAlign = 'center';
   q.fillText(L3('バスnavi', '巴士navi'), 96, 25);
   q.fillStyle = '#b8c8d8';
   for (var r = 0; r < 3; r++) q.fillRect(16, 50 + r * 30, 160, 18);
 }), 0.97), 11);
 touch.rotation.y = -Math.PI / 2; touch.rotation.x = 0; touch.rotation.z = 0;
 touch.rotateX(-0.5); // 上を向く斜め画面

 // ---- 憩いの空間: 丸テーブル・黒い椅子・閉じた白パラソル・テラコッタ鉢 ----
 var wood = M(0xb08a5e, 0.95), black = M(0x26282c, 0.95),
     white = M(0xf4f2ec, 0.95), terra = M(0xb06a48, 0.95),
     green = M(0x4e7a4a, 0.95);
 function cafeSet(x, z) { // +0.2: sit on the floor plate, not sunk in it
   cyl(0.55, 0.06, x, 0.98, z, white, 18);                    // 丸テーブル天板
   cyl(0.05, 0.78, x, 0.59, z, black, 8);
   cyl(0.04, 2.5, x, 1.45, z, wood, 8);                       // パラソルの柄
   var umb = new T.Mesh(new T.ConeGeometry(0.34, 1.7, 12), white);
   umb.position.set(x, 2.15, z); umb.renderOrder = 9; g.add(umb); // 閉じた傘
   [[-0.95, 0], [0.95, 0], [0, -0.95], [0, 0.95]].forEach(function (o) {
     box(0.46, 0.06, 0.46, x + o[0], 0.66, z + o[1], black);  // 黒い椅子の座面
     box(0.46, 0.5, 0.06, x + o[0] * 1.28, 0.92, z + o[1] * 1.28, black);
     cyl(0.03, 0.46, x + o[0], 0.43, z + o[1], black, 6);
   });
 }
 cafeSet(-8.2, -8); cafeSet(-8.2, 3); cafeSet(8.2, 9.5);
 function planter(x, z) {
   cyl(0.62, 0.85, x, 0.63, z, terra, 16);                    // テラコッタ鉢
   var bush = new T.Mesh(new T.SphereGeometry(0.62, 12, 9), green);
   bush.scale.y = 0.75; bush.position.set(x, 1.35, z);
   bush.renderOrder = 9; g.add(bush);
 }
 planter(-8.4, -13); planter(-8.4, 8.5); planter(8.4, -11.5); planter(8.4, 13.5);
 // 西側の壁面植栽 + 赤茶レンガ（代表写真。配置は模式）
 box(0.25, 3.4, 9, -9.85, 1.9, -2, M(0x9a5a44, 0.94), 8);
 box(0.18, 2.6, 7.6, -9.68, 1.9, -2, green, 9);
 // ベンチ（憩い空間の縁）
 [-7.6, 7.6].forEach(function (x) {
   [-13.5, 13.5].forEach(function (z) {
     box(0.7, 0.45, 3.4, x, 0.45, z, wood);
   });
 });

 // ---- 吊り看板「キタサン HIROBA」（両面）----
 var nameTex = canvasTex(1024, 256, function (q) {
   q.fillStyle = '#f6f4ee'; q.fillRect(0, 0, 1024, 256);
   q.fillStyle = '#2f6f9e'; q.fillRect(0, 0, 1024, 18);
   q.fillStyle = '#1d2a3a'; q.textAlign = 'center';
   q.font = '800 96px sans-serif'; q.fillText('キタサン HIROBA', 512, 128);
   q.font = '700 52px sans-serif'; q.fillStyle = '#4a5a6a';
   q.fillText(L3('北3条交差点広場', '北3條交叉口廣場'), 512, 212);
 });
 [0, Math.PI].forEach(function (r) {
   var sg = plane(7.2, 1.8, 0, 3.6, r ? 0.06 : -0.06, TM(nameTex, 0.97), 11);
   sg.rotation.y = r;
 });
 box(0.06, 0.35, 0.06, -2.9, 4.45, 0, frame);
 box(0.06, 0.35, 0.06, 2.9, 4.45, 0, frame);

 return g;
}
if (typeof module !== 'undefined' && module.exports) {
 module.exports = { buildPlazaKitasan: buildPlazaKitasan };
}

// ---- UG_PARTS registration (list6 wrapper) ----
if (typeof window !== 'undefined') {
  window.UG_PARTS = window.UG_PARTS || {};
  window.UG_PARTS['plaza-kitasan'] = { id: 'plaza-kitasan', title: 'チ・カ・ホ北3条 キタサン HIROBA',
    build: function (grp, c) { return buildPlazaKitasan(grp, c || {}); } };
}
