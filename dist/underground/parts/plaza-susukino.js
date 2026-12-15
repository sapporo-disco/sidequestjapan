// dist/underground/parts/plaza-susukino.js — Side Quest Japan 試作ページ部品 (list6, 2026-12-15)
// Part format: load after THREE, then
//   window.UG_PARTS['plaza-susukino'].build(grp, c)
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
// plaza-susukino.js — すすきの駅前広場（ポールタウン南端ゲート）部品
// Side Quest Japan 地下3D試作（ug-real）用。写真は貼らず形と色だけ。
//
// 使い方（既存 underground.js の部品と同じ作法）:
//   buildPlazaSusukino(grp, c);
//   grp : THREE.Group（通路グループ）
//   c   : 任意の文脈。省略可。
//     c.cx, c.cz   ゲート中心の世界座標（既定 104, 366 = すすきのノード）
//     c.floorY     床の高さ（既定 DEPTH。無ければ -8）
//     c.rotY       全体の向き（既定 0。+x=東, +z=南。ゲートは南北通路を横切り、
//                  ガラス扉の南がすすきの駅前、北がポールタウン）
//     c.cMat / c.canvasTex / c.L3  underground.js の同名関数。あれば使う
//   cMat が無い環境では通常の不透明マテリアルで描く（単体確認用）。
//
// 資料（notion.txt 2026-12-15 15:58 報告）:
//   - ポールタウン南端はガラス扉の列、上に赤文字「POLE TOWN」、
//     黒地に黄文字・黄矢印「地下街ポールタウン Chikagai Pole Town」吊看板
//     ※既存 underground.js buildPoleTown は橙文字の帯。報告は赤文字。
//       ここでは報告どおり赤にし、食い違いをREADMEに残した
//   - 天井は白い格子状の光天井、床は淡いピンクベージュに黄色い点字ブロック、
//     柱・扉枠はステンレス
//   - 駅直結施設 COCONO SUSUKINO: 1階に屋内型交通待合広場、B1/B2と
//     すすきの駅接続部に待合スペース。ただし交通待合広場の天井形・床模様・
//     柱色は未確認で「写真確認なしに作らない」と報告にあるため、
//     COCONO側は方向看板と待合ベンチの模式だけに留めた
//   - すすきの駅改札は全てB1、南側に共通メイン改札1か所、北側に東西各1か所
//     （方向別改札、ポールタウン側）
// 未確認（推測で決めた所）: ゲートの幅・扉の枚数、吊看板の正確な位置、
//   光天井の格子の寸法、駅前広場の広さ、改札機の台数・正確な位置。
function buildPlazaSusukino(grp, c) {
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
 g.position.set(c.cx !== undefined ? c.cx : 104, floorY,
   c.cz !== undefined ? c.cz : 366);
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
 function flat(w, d, x, y, z, mat, ord) {
   var m = plane(w, d, x, y, z, mat, ord || 8);
   m.rotation.x = -Math.PI / 2; return m;
 }
 var CEIL = 4.6; // 既存模型の通路天井高
 var steel = M(0xb8bcc2, 0.97), steelDk = M(0x7e848c, 0.97);

 // ---- 床: 淡いピンクベージュ + 黄色い点字ブロック ----
 flat(20, 26, 0, 0.2, 0, TM(canvasTex(256, 256, function (q) {
   q.fillStyle = '#e8d5c4'; q.fillRect(0, 0, 256, 256);
   q.strokeStyle = 'rgba(160,130,110,0.4)'; q.lineWidth = 2;
   for (var k = 0; k <= 8; k++) {
     q.beginPath(); q.moveTo(k * 32, 0); q.lineTo(k * 32, 256); q.stroke();
     q.beginPath(); q.moveTo(0, k * 32); q.lineTo(256, k * 32); q.stroke();
   }
 }), 0.94));
 var tactile = M(0xe8c832, 0.95);
 flat(0.4, 26, 0, 0.24, 0, tactile);                 // 中央の誘導
 flat(8, 0.4, 0, 0.24, 3.4, tactile);                // ゲート前の横断警告帯（模式）

 // ---- 天井: 白い格子状の光天井 ----
 var ceilTex = canvasTex(256, 256, function (q) {
   q.fillStyle = '#f6f2e8'; q.fillRect(0, 0, 256, 256);
   q.fillStyle = '#d8d2c4';
   for (var k = 0; k <= 4; k++) {
     q.fillRect(k * 64 - 3, 0, 6, 256);
     q.fillRect(0, k * 64 - 3, 256, 6);
   }
   q.fillStyle = 'rgba(255,246,220,0.55)';
   for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) {
     q.fillRect(i * 64 + 8, j * 64 + 8, 48, 48);
   }
 });
 ceilTex.wrapS = ceilTex.wrapT = T.RepeatWrapping;
 ceilTex.repeat.set(4, 5);
 var ceil = plane(20, 26, 0, CEIL, 0, TM(ceilTex, 0.94), 8);
 ceil.rotation.x = Math.PI / 2;

 // ---- ステンレス柱（両脇）----
 [-7.5, 7.5].forEach(function (x) {
   [-9, -3, 3, 9].forEach(function (z) {
     cyl(0.42, CEIL, x, CEIL / 2, z, steel, 18);
     cyl(0.55, 0.3, x, 0.15, z, steelDk, 18);
   });
 });

 // ---- ポールタウン南端ゲート: ガラス扉の列 + 赤文字 POLE TOWN ----
 var GATE_W = 13, doorH = 3.2;
 var glassTex = canvasTex(512, 256, function (q) {
   q.fillStyle = 'rgba(214,230,236,0.5)'; q.fillRect(0, 0, 512, 256);
   var gr = q.createLinearGradient(0, 0, 512, 256);
   gr.addColorStop(0, 'rgba(255,255,255,0.5)');
   gr.addColorStop(0.5, 'rgba(255,255,255,0.05)');
   gr.addColorStop(1, 'rgba(255,244,214,0.35)');
   q.fillStyle = gr; q.fillRect(0, 0, 512, 256);
   q.fillStyle = 'rgba(110,116,122,0.95)';            // ステンレス扉枠
   for (var m = 0; m <= 6; m++) q.fillRect(m * 85 - 3, 0, 7, 256);
   q.fillRect(0, 0, 512, 8); q.fillRect(0, 246, 512, 10);
   for (var hnd = 0; hnd < 3; hnd++) {                // 取っ手
     q.fillRect(118 + hnd * 170, 108, 7, 46);
     q.fillRect(148 + hnd * 170, 108, 7, 46);
   }
 });
 plane(GATE_W, doorH, 0, doorH / 2, 0.03, TM(glassTex, 0.9), 10);
 plane(GATE_W, doorH, 0, doorH / 2, -0.03, TM(glassTex, 0.9), 10)
   .rotation.y = Math.PI; // north face (was mirrored/invisible)
 // ゲート両端の柱
 [-1, 1].forEach(function (sd) {
   box(0.55, CEIL, 0.55, sd * (GATE_W / 2 + 0.3), CEIL / 2, 0, steel);
 });
 // 赤文字「POLE TOWN」帯（扉の上。報告どおり赤。既存模型は橙）
 var bandTex = canvasTex(1024, 128, function (q) {
   q.fillStyle = '#f7f3ea'; q.fillRect(0, 0, 1024, 128);
   q.fillStyle = '#c0272d'; q.font = '800 84px sans-serif';
   q.textAlign = 'center'; q.fillText('POLE TOWN', 512, 92);
 });
 plane(GATE_W, 1.15, 0, doorH + 0.62, -0.06, TM(bandTex, 0.97), 11)
   .rotation.y = Math.PI;                              // 駅前（南）から読める向き
 plane(GATE_W, 1.15, 0, doorH + 0.62, 0.06, TM(bandTex, 0.97), 11);
 box(GATE_W, 1.25, 0.12, 0, doorH + 0.62, 0, M(0xe6dcc6, 0.96), 9);

 // ---- 吊看板: 黒地に黄文字・黄矢印「地下街ポールタウン Chikagai Pole Town」----
 function hangTex(arrowLeft) {
   return canvasTex(1024, 160, function (q) {
     q.fillStyle = '#14161a'; q.fillRect(0, 0, 1024, 160);
     q.fillStyle = '#f2c832'; q.textAlign = 'center';
     q.font = '800 58px sans-serif';
     q.fillText(L3('地下街ポールタウン', '地下街POLE TOWN'), 512, 70);
     q.font = '600 40px sans-serif';
     q.fillText('Chikagai Pole Town', 512, 128);
     // 黄矢印（ポールタウン＝北向き。南側の面では上矢印、北側では下向き表示）
     var ax = arrowLeft ? 90 : 934;
     q.beginPath();
     q.moveTo(ax, 34); q.lineTo(ax + 30, 76); q.lineTo(ax + 12, 76);
     q.lineTo(ax + 12, 126); q.lineTo(ax - 12, 126); q.lineTo(ax - 12, 76);
     q.lineTo(ax - 30, 76); q.closePath(); q.fill();
   });
 }
 var hangZ = 9.0; // ゲート南側（駅前広場側）に吊る（正確な位置は未確認。
 // z=5.2 では南から見て POLE TOWN 帯と重なって帯が隠れたため南へ）
 plane(6.4, 1.0, 0, 3.55, hangZ - 0.05, TM(hangTex(false), 0.97), 11)
   .rotation.y = Math.PI;
 plane(6.4, 1.0, 0, 3.55, hangZ + 0.05, TM(hangTex(true), 0.97), 11);
 box(0.06, 0.6, 0.06, -2.6, 4.3, hangZ, steelDk);
 box(0.06, 0.6, 0.06, 2.6, 4.3, hangZ, steelDk);
 // 逆向き（すすきの駅方面）の吊看板をポールタウン側にも
 var stTex = canvasTex(1024, 160, function (q) {
   q.fillStyle = '#14161a'; q.fillRect(0, 0, 1024, 160);
   q.fillStyle = '#2e9e5e'; q.fillRect(0, 0, 1024, 12);
   q.fillStyle = '#ffffff'; q.textAlign = 'center';
   q.font = '800 58px sans-serif';
   q.fillText(L3('すすきの駅', '薄野站'), 512, 72);
   q.font = '600 38px sans-serif'; q.fillStyle = '#bcd2e6';
   q.fillText(L3('南北線 のりば・改札', '南北線 月台・剪票口'), 512, 128);
 });
 plane(6.4, 1.0, 0, 3.55, -5.15, TM(stTex, 0.97), 11);
 plane(6.4, 1.0, 0, 3.55, -5.25, TM(stTex, 0.97), 11)
   .rotation.y = Math.PI; // north face (was mirrored from the north)
 box(0.06, 0.6, 0.06, -2.6, 4.3, -5.2, steelDk);
 box(0.06, 0.6, 0.06, 2.6, 4.3, -5.2, steelDk);

 // ---- 駅前広場側（南）: 待合ベンチ + COCONO方向看板（模式）----
 var wood = M(0xb08a5e, 0.95);
 [[-5.5, 8.5], [5.5, 8.5], [-5.5, 11], [5.5, 11]].forEach(function (p) {
   box(3.6, 0.45, 0.75, p[0], 0.45, p[1], wood);
   box(3.6, 0.5, 0.08, p[0], 0.85, p[1] + 0.36, wood);
 });
 var cocono = plane(4.6, 0.85, 8.6, 2.9, 6.5, TM(canvasTex(768, 144,
   function (q) {
     q.fillStyle = '#26282c'; q.fillRect(0, 0, 768, 144);
     q.fillStyle = '#f4ecd8'; q.font = '700 52px sans-serif';
     q.textAlign = 'center';
     q.fillText('COCONO SUSUKINO →', 384, 62);
     q.font = '600 34px sans-serif'; q.fillStyle = '#b8c6d8';
     q.fillText(L3('交通待合広場・待合スペース', '交通等候廣場・等候空間'),
       384, 114);
   }), 0.97), 11);
 cocono.rotation.y = -Math.PI / 2;
 var coconoBack = plane(4.6, 0.85, 8.66, 2.9, 6.5, TM(canvasTex(768, 144,
   function (q) {
     q.fillStyle = '#26282c'; q.fillRect(0, 0, 768, 144);
     q.fillStyle = '#f4ecd8'; q.font = '700 52px sans-serif';
     q.textAlign = 'center';
     q.fillText('← COCONO SUSUKINO', 384, 62);
   }), 0.97), 11);
 coconoBack.rotation.y = Math.PI / 2; // east face (was invisible)
 box(0.08, 2.9, 0.08, 8.72, 1.45, 4.6, steelDk);
 box(0.08, 2.9, 0.08, 8.72, 1.45, 8.4, steelDk);

 // ---- 改札の模式（南側メイン改札。台数・正確な位置は未確認）----
 var gateBody = M(0x9aa2ac, 0.96), gateTop = M(0x2e9e5e, 0.96);
 for (var i = 0; i < 4; i++) {
   var gx = -3.3 + i * 2.2;
   box(0.35, 1.0, 1.9, gx, 0.5, 12.6, gateBody);
   box(0.37, 0.1, 1.9, gx, 1.04, 12.6, gateTop);
   var lamp = cyl(0.09, 0.06, gx, 1.13, 11.85, M(0x7ae0a0, 0.95, true), 10);
   lamp.rotation.x = Math.PI / 2;
 }

 return g;
}
if (typeof module !== 'undefined' && module.exports) {
 module.exports = { buildPlazaSusukino: buildPlazaSusukino };
}

// ---- UG_PARTS registration (list6 wrapper) ----
if (typeof window !== 'undefined') {
  window.UG_PARTS = window.UG_PARTS || {};
  window.UG_PARTS['plaza-susukino'] = { id: 'plaza-susukino', title: 'すすきの駅前広場 POLE TOWNゲート',
    build: function (grp, c) { return buildPlazaSusukino(grp, c || {}); } };
}
