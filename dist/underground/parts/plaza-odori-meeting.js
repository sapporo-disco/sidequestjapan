// dist/underground/parts/plaza-odori-meeting.js — Side Quest Japan 試作ページ部品 (list6, 2026-12-15)
// Part format: load after THREE, then
//   window.UG_PARTS['plaza-odori-meeting'].build(grp, c)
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
// plaza-odori-meeting.js — 大通の待ち合わせ広場 部品
//   (1) 三越前広場「HILOSHI」黄色い大型ビジョン塔（ポールタウン入口）
//   (2) オーロラタウン「小鳥の広場」ガラスケージ
// Side Quest Japan 地下3D試作（ug-real）用。写真は貼らず形と色だけ。
//
// 使い方（既存 underground.js の部品と同じ作法）:
//   buildPlazaOdoriMeeting(grp, c);
//   grp : THREE.Group（通路グループ）
//   c   : 任意の文脈。省略可。
//     c.cx, c.cz   HILOSHI塔の中心の世界座標（既定 100, 65 = 南1条ノード付近）
//     c.floorY     床の高さ（既定 DEPTH。無ければ -8）
//     c.rotY       全体の向き（既定 0。+x=東, +z=南。塔の画面は北向き）
//     c.only       'hiloshi' | 'kotori' で片方だけ作る（実配置が離れているため）
//     c.kotoriDx, c.kotoriDz  小鳥ケージの相対位置（既定 東へ16m。模式）
//     c.cMat / c.canvasTex / c.L3  underground.js の同名関数。あれば使う
//   cMat が無い環境では通常の不透明マテリアルで描く（単体確認用）。
//
// 資料（notion.txt 2026-12-15 15:58 報告）:
//   HILOSHI: 黄色い大型ビジョン塔。南1条西3丁目、ポールタウン入口と
//     札幌三越地下2階出口の広場が交差する場所。2017年更新後は縦2m×横3.5m
//     LED、黄色基調、7パネルのHILOSHIロゴ、ちかぴぃイラスト。
//     アナログ時計は撤去（再現しない）。旧写真: 白タイル柱に腰掛け、
//     床は淡い小タイル、壁は白パネルに細い金属帯、左奥に赤い「MITSUKOSHI」帯。
//     ※旧写真の時計・MITSUBISHI文字は現行ではないため入れていない。
//   小鳥の広場: オーロラタウン、大通駅側入口近く、大きなガラスケージ内の
//     セキセイインコ等。待ち合わせ定番。ケージ下部は赤茶レンガ調、上面は
//     淡い石材、緑の縦枠、青い屋根の小さな鳥小屋、止まり木。通路床は淡い
//     タイルに茶色帯と黄色い点字ブロック。近くにきたキッチン（丸井今井）。
// 未確認（推測で決めた所）: 塔の全体の高さ・画面下端の高さ・画面の向き
//   （ポールタウン側か三越側か）・7文字パネルの上下位置、ケージの
//   幅・奥行き・高さ、大通駅側入口からの距離と通路のどちら側か、
//   2つの目印の正確な相対位置（別々の地下街にある）。
function buildPlazaOdoriMeeting(grp, c) {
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
   c.cz !== undefined ? c.cz : 65);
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
 function box(parent, w, h, d, x, y, z, mat, ord) {
   var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
   m.position.set(x, y, z); m.renderOrder = ord || 9; parent.add(m); return m;
 }
 function cyl(parent, r, h, x, y, z, mat, seg) {
   var m = new T.Mesh(new T.CylinderGeometry(r, r, h, seg || 14), mat);
   m.position.set(x, y, z); m.renderOrder = 9; parent.add(m); return m;
 }
 function plane(parent, w, h, x, y, z, mat, ord) {
   var m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
   m.position.set(x, y, z); m.renderOrder = ord || 10; parent.add(m); return m;
 }
 function flat(parent, w, d, x, y, z, mat, ord) {
   var m = plane(parent, w, d, x, y, z, mat, ord || 8);
   m.rotation.x = -Math.PI / 2; return m;
 }
 var CEIL = 4.6; // 既存模型の通路天井高

 // ================= (1) HILOSHI塔 =================
 if (c.only !== 'kotori') {
   var h = new T.Group(); g.add(h);
   // 床: 淡い小タイル
   flat(h, 18, 16, 0, 0.2, 0, TM(canvasTex(256, 256, function (q) {
     q.fillStyle = '#e6dfd0'; q.fillRect(0, 0, 256, 256);
     q.strokeStyle = 'rgba(140,128,105,0.4)'; q.lineWidth = 2;
     for (var k = 0; k <= 8; k++) {
       q.beginPath(); q.moveTo(k * 32, 0); q.lineTo(k * 32, 256); q.stroke();
       q.beginPath(); q.moveTo(0, k * 32); q.lineTo(256, k * 32); q.stroke();
     }
   }), 0.94));
   flat(h, 0.4, 16, -3.2, 0.24, 0, M(0xe8c832, 0.95)); // 点字ブロック

   var yellow = M(0xf2c230, 0.97), yellowDk = M(0xd9a81e, 0.97);
   // 塔本体（全体の高さは未確認。天井4.6mに収まる模式寸法）
   box(h, 4.4, 0.5, 1.6, 0, 0.25, 0, yellowDk);            // 台座
   box(h, 4.0, 3.9, 1.1, 0, 2.45, 0, yellow);              // 黄色い塔身
   box(h, 4.3, 0.28, 1.35, 0, 4.42, 0, yellowDk);          // 笠木 (top 4.56 < ceil)
   // LED画面 縦2m×横3.5m（2017年更新後の実寸）。北向き（向きは未確認）
   var screenTex = canvasTex(512, 292, function (q) {
     var gr = q.createLinearGradient(0, 0, 512, 292);
     gr.addColorStop(0, '#ffe27a'); gr.addColorStop(1, '#f2a81e');
     q.fillStyle = gr; q.fillRect(0, 0, 512, 292);
     q.fillStyle = '#3a2c10'; q.textAlign = 'center';
     q.font = '800 84px sans-serif';
     q.fillText(L3('待ち合わせ', '集合地點'), 256, 128);
     q.font = '600 40px sans-serif'; q.fillStyle = 'rgba(58,44,16,0.75)';
     q.fillText(L3('ポールタウン入口', 'POLE TOWN入口'), 256, 198);
     // ちかぴぃ風の小さな丸い鳥の印（イラストそのものは描かない）
     q.fillStyle = '#ffffff';
     q.beginPath(); q.arc(256, 248, 24, 0, Math.PI * 2); q.fill();
     q.fillStyle = '#e86a1e';
     q.beginPath(); q.moveTo(276, 244); q.lineTo(294, 250); q.lineTo(276, 256);
     q.closePath(); q.fill();
     q.fillStyle = '#26282c';
     q.beginPath(); q.arc(248, 242, 4, 0, Math.PI * 2); q.fill();
   });
   plane(h, 3.5, 2.0, 0, 2.9, -0.58, TM(screenTex, 0.98), 11)
     .rotation.y = Math.PI;
   plane(h, 3.5, 2.0, 0, 2.9, 0.58, TM(screenTex, 0.98), 11);
   // HILOSHI 7文字パネル（画面の下。上下位置は未確認）
   var logoTex = canvasTex(1024, 128, function (q) {
     q.fillStyle = '#f2c230'; q.fillRect(0, 0, 1024, 128);
     var word = 'HILOSHI';
     q.textAlign = 'center'; q.font = '800 92px sans-serif';
     for (var i = 0; i < 7; i++) {
       var x = 82 + i * 143;
       q.fillStyle = '#ffffff'; q.fillRect(x - 62, 10, 124, 108);
       q.fillStyle = '#d97c1e'; q.fillText(word[i], x, 98);
     }
   });
   plane(h, 3.9, 0.49, 0, 1.55, -0.58, TM(logoTex, 0.98), 11)
     .rotation.y = Math.PI;
   plane(h, 3.9, 0.49, 0, 1.55, 0.58, TM(logoTex, 0.98), 11);
   // 塔の足元の腰掛け
   box(h, 4.6, 0.45, 0.6, 0, 0.45, -1.15, M(0xb08a5e, 0.95));
   box(h, 4.6, 0.45, 0.6, 0, 0.45, 1.15, M(0xb08a5e, 0.95));

   // 白タイル柱 + 腰掛け（旧写真）
   var tileCol = TM(canvasTex(128, 256, function (q) {
     q.fillStyle = '#f0ece2'; q.fillRect(0, 0, 128, 256);
     q.strokeStyle = 'rgba(150,145,130,0.5)'; q.lineWidth = 2;
     for (var k = 0; k <= 4; k++) {
       q.beginPath(); q.moveTo(k * 32, 0); q.lineTo(k * 32, 256); q.stroke();
     }
     for (var j = 0; j <= 8; j++) {
       q.beginPath(); q.moveTo(0, j * 32); q.lineTo(128, j * 32); q.stroke();
     }
   }), 0.96);
   [[-6.5, -4.5], [6.5, -4.5], [-6.5, 4.5], [6.5, 4.5]].forEach(function (p) {
     var col = cyl(h, 0.55, CEIL, p[0], CEIL / 2, p[1], tileCol, 18);
     col.material = tileCol;
     cyl(h, 0.85, 0.45, p[0], 0.45, p[1], M(0xc8a66e, 0.95), 18); // 腰掛け
   });
   // 南側の壁: 白パネル + 細い金属帯 + 赤い MITSUKOSHI 帯（左奥）
   box(h, 18, CEIL, 0.25, 0, CEIL / 2, 7.9, M(0xece7da, 0.94), 8);
   [1.1, 2.2, 3.3].forEach(function (y) {
     box(h, 18, 0.07, 0.06, 0, y, 7.74, M(0x9aa0a8, 0.95), 9);
   });
   var mitsu = plane(h, 7, 0.8, -4.6, 3.75, 7.72, TM(canvasTex(768, 96,
     function (q) {
       q.fillStyle = '#b02a30'; q.fillRect(0, 0, 768, 96);
       q.fillStyle = '#ffffff'; q.font = '700 56px sans-serif';
       q.textAlign = 'center'; q.fillText('MITSUKOSHI', 384, 66);
     }), 0.97), 11);
   mitsu.rotation.y = Math.PI;
   // 三越地下2階出口への開口（暗い口 + 吊り看板）
   box(h, 4.6, 3.1, 0.15, 4.8, 1.55, 7.78, M(0x3a3a3c, 0.95), 8);
   var exitSign = plane(h, 4.2, 0.7, 4.8, 3.55, 7.7, TM(canvasTex(640, 112,
     function (q) {
       q.fillStyle = '#14161a'; q.fillRect(0, 0, 640, 112);
       q.fillStyle = '#ffffff'; q.font = '700 48px sans-serif';
       q.textAlign = 'center';
       q.fillText(L3('札幌三越 地下2階', '札幌三越 地下2樓'), 320, 72);
     }), 0.97), 11);
   exitSign.rotation.y = Math.PI;
 }

 // ================= (2) 小鳥の広場 =================
 if (c.only !== 'hiloshi') {
   var k = new T.Group();
   k.position.set(c.kotoriDx !== undefined ? c.kotoriDx : 16, 0,
     c.kotoriDz !== undefined ? c.kotoriDz : 0);
   g.add(k);
   // 通路床: 淡いタイル + 茶色帯 + 黄色い点字ブロック
   flat(k, 16, 12, 0, 0.2, 0, TM(canvasTex(256, 192, function (q) {
     q.fillStyle = '#e2d9c6'; q.fillRect(0, 0, 256, 192);
     q.fillStyle = '#9a7a58'; q.fillRect(0, 80, 256, 32);   // 茶色帯
     q.strokeStyle = 'rgba(140,128,105,0.4)'; q.lineWidth = 2;
     for (var i = 0; i <= 8; i++) {
       q.beginPath(); q.moveTo(i * 32, 0); q.lineTo(i * 32, 192); q.stroke();
     }
     for (var j = 0; j <= 6; j++) {
       q.beginPath(); q.moveTo(0, j * 32); q.lineTo(256, j * 32); q.stroke();
     }
   }), 0.94));
   flat(k, 16, 0.4, 0, 0.24, 2.6, M(0xe8c832, 0.95));

   // ケージ（寸法は未確認。通路脇の大きなガラスケージとして模式寸法）
   var CW = 7.2, CD = 2.6, CH = 3.1, baseH = 0.85;
   var brick = TM(canvasTex(256, 96, function (q) {
     q.fillStyle = '#9a5a44'; q.fillRect(0, 0, 256, 96);
     q.strokeStyle = 'rgba(70,40,30,0.55)'; q.lineWidth = 3;
     for (var r = 0; r <= 3; r++) {
       q.beginPath(); q.moveTo(0, r * 32); q.lineTo(256, r * 32); q.stroke();
       for (var i = 0; i < 4; i++) {
         var x = i * 64 + (r % 2) * 32;
         q.beginPath(); q.moveTo(x, r * 32); q.lineTo(x, r * 32 + 32); q.stroke();
       }
     }
   }), 0.96);
   box(k, CW, baseH, CD, 0, baseH / 2, -2.2, brick);                    // レンガ下部
   box(k, CW + 0.25, 0.16, CD + 0.25, 0, baseH + 0.08, -2.2,
     M(0xd8d2c4, 0.96));                                                // 淡い石材の上面
   var glassM = M(0xcfe4ee, 0.32);
   box(k, CW, CH - baseH, CD, 0, (CH + baseH) / 2 + 0.1, -2.2, glassM, 10);
   var greenFrame = M(0x3e6e4e, 0.96);
   for (var i = 0; i <= 6; i++) {                                        // 緑の縦枠
     var x = -CW / 2 + i * (CW / 6);
     box(k, 0.09, CH - baseH, 0.09, x, (CH + baseH) / 2 + 0.1,
       -2.2 + CD / 2, greenFrame, 11);
     box(k, 0.09, CH - baseH, 0.09, x, (CH + baseH) / 2 + 0.1,
       -2.2 - CD / 2, greenFrame, 11);
   }
   box(k, CW + 0.15, 0.14, CD + 0.15, 0, CH + 0.17, -2.2,
     M(0xd8d2c4, 0.96));                                                // 上枠（石材）
   // 青い屋根の小さな鳥小屋
   box(k, 0.9, 0.85, 0.8, -2.2, baseH + 0.6, -2.2, M(0xe8e0cc, 0.96));
   var roof = new T.Mesh(new T.ConeGeometry(0.78, 0.55, 4), M(0x2e5e9e, 0.96));
   roof.position.set(-2.2, baseH + 1.3, -2.2); roof.rotation.y = Math.PI / 4;
   roof.renderOrder = 9; k.add(roof);
   box(k, 0.34, 0.42, 0.06, -2.2, baseH + 0.62, -1.78, M(0x3a3a3c, 0.95), 10);
   // 止まり木（横棒2本 + 支柱）
   var perch = M(0x8a6a4a, 0.95);
   [[1.75, -2.7], [2.25, -1.8]].forEach(function (p) {
     var bar = cyl(k, 0.035, 4.6, 0.9, p[0], p[1], perch, 8);
     bar.rotation.z = Math.PI / 2;
     cyl(k, 0.03, p[0] - baseH, -1.2, (p[0] + baseH) / 2, p[1], perch, 6);
     cyl(k, 0.03, p[0] - baseH, 3.0, (p[0] + baseH) / 2, p[1], perch, 6);
   });
   // セキセイインコ（色の塊。黄・緑・青・白）
   var birdCols = [0xf2d84a, 0x7ac74a, 0x5aa8e0, 0xf4f2ec, 0x9ad84a, 0x4a8ad0];
   var birdPos = [[-0.6, 1.75, -2.7], [0.7, 1.75, -2.7], [2.0, 1.75, -2.7],
     [-0.1, 2.25, -1.8], [1.4, 2.25, -1.8], [2.7, 2.25, -1.8]];
   birdPos.forEach(function (p, idx) {
     var body = new T.Mesh(new T.SphereGeometry(0.11, 10, 8),
       M(birdCols[idx % birdCols.length], 0.97));
     body.scale.set(1, 1.25, 1.5);
     body.position.set(p[0], p[1] + 0.16, p[2]); body.renderOrder = 10; k.add(body);
     var head = new T.Mesh(new T.SphereGeometry(0.075, 10, 8),
       M(0xf6e8a0, 0.97));
     head.position.set(p[0], p[1] + 0.34, p[2] + 0.1);
     head.renderOrder = 10; k.add(head);
     var tail = box(k, 0.05, 0.3, 0.02, p[0], p[1] + 0.02, p[2] - 0.16,
       M(birdCols[idx % birdCols.length], 0.97), 10);
     tail.rotation.x = 0.6;
   });
   // ケージ前の腰掛けと案内板「小鳥のひろば」
   box(k, 5.6, 0.45, 0.6, 0, 0.45, 0.35, M(0xb08a5e, 0.95));
   var sign = plane(k, 2.6, 0.65, 4.6, 2.5, -0.9, TM(canvasTex(512, 128,
     function (q) {
       q.fillStyle = '#f6f4ee'; q.fillRect(0, 0, 512, 128);
       q.fillStyle = '#3e6e4e'; q.fillRect(0, 0, 512, 16);
       q.fillStyle = '#1d2a3a'; q.font = '800 58px sans-serif';
       q.textAlign = 'center';
       q.fillText(L3('小鳥のひろば', '小鳥廣場'), 256, 88);
     }), 0.97), 11);
   box(k, 0.07, 2.9, 0.07, 4.6, 1.45, -0.98, M(0x3c4652, 0.96)); // post reaches sign
 }

 return g;
}
if (typeof module !== 'undefined' && module.exports) {
 module.exports = { buildPlazaOdoriMeeting: buildPlazaOdoriMeeting };
}

// ---- UG_PARTS registration (list6 wrapper) ----
if (typeof window !== 'undefined') {
  window.UG_PARTS = window.UG_PARTS || {};
  window.UG_PARTS['plaza-odori-meeting'] = { id: 'plaza-odori-meeting', title: '大通 HILOSHI塔＋小鳥の広場',
    build: function (grp, c) { return buildPlazaOdoriMeeting(grp, c || {}); } };
}
