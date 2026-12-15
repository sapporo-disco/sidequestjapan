// snowfest-odori.js — さっぽろ雪まつり 大通会場 部品（2026年配置）
// Side Quest Japan 試作ページ /ja/underground-real/ 用。実写写真は貼らず、
// 雪の塊の簡単な形と色と canvas 文字だけ。キャラクターの姿は再現しない。
//
// 使い方（既存部品 ~/workspace/sqj-abcde/C/ と同じ作法）:
//   buildSnowfestOdori(grp, c);
//   grp : THREE.Group
//   c   : 任意の文脈。省略可。
//     c.data       配置データ（既定 SNOWFEST_ODORI_2026）。
//                  2027年はこの配列だけ差し替えればよい（下の形式参照）。
//     c.onlyChome  丁目番号かその配列。指定した丁目だけ作る。
//     c.cx, c.cz   公園座標系の原点の世界座標（既定 0, -164.5 =
//                  underground.js whiteIllumination / munichMarket と同じ
//                  大通公園の枠。丁目中心は W1 x=299 から西へ129m間隔）。
//     c.floorY     地面の高さ（既定 0。地上部品なので DEPTH は使わない）
//     c.rotY       全体の向き（既定 GRID_ROT。無ければ 0.184）
//     c.labels     false で丁目・雪像名の看板を出さない
//     c.cMat / c.canvasTex / c.L3  underground.js の同名関数。あれば使う
//   戻り値は作ったサブグループ。userData.snowfest に使ったデータを入れる。
//
// 配置の根拠（2026年・第76回、2026-02-04〜02-11）:
//   公式 大通会場 https://www.snowfes.com/sites/odori/
//   （2026-12-15確認。ページ冒頭に「下記の情報は2026年開催内容」と明記。
//     丁目ごとの広場名・大/中/小雪像の題名・市民雪像80基・国際雪像
//     コンクール10チームはここから。丁目別マップ画像 map-Nchome_2026.webp
//     も同ページ内）
//   大雪像の寸法は各発表から:
//     4丁目 STV「祈り～縄文からのメッセージ～」幅20×奥行18×高さ13m
//     5丁目 道新「栄冠に輝くサラブレッド」幅16×奥行14.5×高さ11m（台座含む）
//       https://jra.jp/news/202601/013102.html
//     7丁目 HBC「北海道大学 古河講堂」幅26×奥行17×高さ13m
//     8丁目 HTB「会津 鶴ヶ城」幅21×奥行21×高さ15m
//       （4/7/8丁目寸法: https://www.risvel.com/news/7852 ）
//     10丁目 UHB「帰ってきた白銀のスター・ウォーズ雪像」幅20×奥行15×高さ13m
//       https://av.watch.impress.co.jp/docs/news/2083296.html
//   大通会場に氷像の展示は公式一覧に無い（氷像はすすきの会場）。よって
//   本部品は雪像のみ。3丁目西のスケートリンクだけ氷の面として置く。
// 未確認（推測で決めた所）:
//   - 丁目の中での正確な東西・南北位置と向き。公式マップ画像の文字情報
//     からは読み取れなかったため、大雪像は丁目中央やや西（dx=-20）、
//     中・小雪像は東寄り、市民雪像は南北2列、という模式配置にした。
//     実位置が分かったら data の dx/dz だけ直すこと。
//   - 中雪像・小雪像・市民雪像の実寸（模式: 中 幅8×高さ5m、小 幅4×高さ3m、
//     市民 幅2.5×高さ2m前後）。題名は代表作だけ看板に出し、残りは塊の数で示す。
//   - ライトアップ色は付けていない（昼の白い雪像として描く）。

// ---- 配置データ（2027年はここを差し替える）----
// chome: 西N丁目 / plaza: 広場名 / items: その丁目の雪像など
// item: kind 'large'|'medium'|'small'|'citizen'|'rink'|'intl'
//       motif 'dogu'|'horse'|'hall'|'castle'|'walker'|'mound'（形の型）
//       title 看板に出す題名（省略可） / w,d,h 実寸m（模式含む）
//       dx,dz 丁目中心からのずれm（+x=東、+z=南） / n citizen/intl の基数
var SNOWFEST_ODORI_2026 = [
 { chome: 1, plaza: 'J:COMひろば', items: [
   { kind: 'medium', motif: 'mound', title: '特急「スペーシア X」', w: 10, d: 4, h: 4, dx: 18, dz: 0 },
   { kind: 'medium', motif: 'mound', title: 'まめフェス', w: 8, d: 5, h: 5, dx: -16, dz: 0 } ] },
 { chome: 2, plaza: '市民の広場', items: [
   { kind: 'citizen', title: '市民雪像', n: 14, dx: 0, dz: 0 } ] },
 { chome: 3, plaza: 'サッポロスマイルひろば', items: [
   { kind: 'rink', title: 'スマイルリンクさっぽろ', w: 44, d: 24, h: 0.4, dx: -16, dz: 0 },
   { kind: 'small', motif: 'mound', title: 'GX脱炭素エリア', w: 6, d: 6, h: 3, dx: 34, dz: 0 } ] },
 { chome: 4, plaza: 'STV広場', items: [
   { kind: 'large', motif: 'dogu', title: '祈り～縄文からのメッセージ～', w: 20, d: 18, h: 13, dx: -20, dz: 0 },
   { kind: 'medium', motif: 'mound', title: '中雪像×2・小雪像', w: 8, d: 6, h: 5, dx: 20, dz: -10 },
   { kind: 'medium', motif: 'mound', w: 8, d: 6, h: 5, dx: 36, dz: 8 } ] },
 { chome: 5, plaza: '道新 雪の広場', items: [
   { kind: 'large', motif: 'horse', title: '栄冠に輝くサラブレッド', w: 16, d: 14.5, h: 11, dx: -20, dz: 0 },
   { kind: 'small', motif: 'mound', title: '小雪像×2', w: 4, d: 4, h: 3, dx: 22, dz: -8 },
   { kind: 'small', motif: 'mound', w: 4, d: 4, h: 3, dx: 36, dz: 8 } ] },
 { chome: 6, plaza: '雪のアート広場', items: [
   { kind: 'medium', motif: 'mound', title: '中雪像×3', w: 8, d: 6, h: 5, dx: -28, dz: 0 },
   { kind: 'medium', motif: 'mound', w: 8, d: 6, h: 5, dx: -4, dz: -8 },
   { kind: 'medium', motif: 'mound', w: 8, d: 6, h: 5, dx: 20, dz: 6 },
   { kind: 'small', motif: 'mound', title: '小雪像・雪像彫刻', w: 4, d: 4, h: 3, dx: 40, dz: -6 } ] },
 { chome: 7, plaza: 'HBC広場', items: [
   { kind: 'large', motif: 'hall', title: '北海道大学 古河講堂', w: 26, d: 17, h: 13, dx: -20, dz: 0 },
   { kind: 'medium', motif: 'mound', title: '中雪像×6・小雪像×3', w: 8, d: 6, h: 5, dx: 18, dz: -12 },
   { kind: 'medium', motif: 'mound', w: 8, d: 6, h: 5, dx: 34, dz: 2 },
   { kind: 'small', motif: 'mound', w: 4, d: 4, h: 3, dx: 20, dz: 14 } ] },
 { chome: 8, plaza: '雪のHTB広場', items: [
   { kind: 'large', motif: 'castle', title: '会津 鶴ヶ城', w: 21, d: 21, h: 15, dx: -20, dz: 0 },
   { kind: 'medium', motif: 'mound', title: '中雪像', w: 8, d: 6, h: 5, dx: 24, dz: 0 } ] },
 { chome: 9, plaza: '市民の広場', items: [
   { kind: 'medium', motif: 'mound', title: '北海道スイーツパーティー', w: 9, d: 7, h: 5, dx: -30, dz: 0 },
   { kind: 'citizen', title: '市民雪像', n: 12, dx: 14, dz: 0 } ] },
 { chome: 10, plaza: 'UHBファミリーランド', items: [
   { kind: 'large', motif: 'walker', title: '帰ってきた白銀のスター・ウォーズ雪像', w: 20, d: 15, h: 13, dx: -20, dz: 0 },
   { kind: 'medium', motif: 'mound', title: '中雪像×3・小雪像', w: 8, d: 6, h: 5, dx: 20, dz: -10 },
   { kind: 'medium', motif: 'mound', w: 8, d: 6, h: 5, dx: 36, dz: 8 } ] },
 { chome: 11, plaza: '国際広場', items: [
   { kind: 'intl', title: '国際雪像コンクール', n: 10, dx: -18, dz: 0 },
   { kind: 'medium', motif: 'mound', title: '中雪像×6・小雪像×3', w: 8, d: 6, h: 5, dx: 34, dz: -8 },
   { kind: 'small', motif: 'mound', w: 4, d: 4, h: 3, dx: 36, dz: 10 } ] }
];

function buildSnowfestOdori(grp, c) {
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
 var data = c.data || SNOWFEST_ODORI_2026;
 var only = (c.onlyChome === undefined) ? null :
   (Array.isArray(c.onlyChome) ? c.onlyChome : [c.onlyChome]);

 var g = new T.Group();
 g.position.set(c.cx !== undefined ? c.cx : 0,
   c.floorY !== undefined ? c.floorY : 0,
   c.cz !== undefined ? c.cz : -164.5);
 g.rotation.y = (c.rotY !== undefined) ? c.rotY :
   ((typeof GRID_ROT !== 'undefined') ? GRID_ROT : 0.184);
 g.userData.snowfest = { data: data };
 grp.add(g);

 // 地上物なので depthWrite は既定で有効（地下部品の false とは違う）。
 // cMat 経由のときは本体側のフェード作法に乗る。
 function M(color, op) {
   var m = new T.MeshBasicMaterial({ color: color, side: T.DoubleSide });
   return cMat ? cMat(m, op === undefined ? 0.98 : op) : m;
 }
 function TM(tex, op) {
   var m = new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide });
   return cMat ? cMat(m, op === undefined ? 0.98 : op) : m;
 }
 var SNOW = M(0xe9f1f9), SNOW_TOP = M(0xffffff), SNOW_SHADE = M(0xaec6dd),
     SNOW_DEEP = M(0x7ea3c4), ICE = M(0xbfe0f2), NAVY = M(0x1d2f47);

 function mesh(parent, geo, mat, x, y, z, ord) {
   var m = new T.Mesh(geo, mat);
   m.position.set(x, y, z); m.renderOrder = ord || 9; parent.add(m); return m;
 }
 function box(parent, w, h, d, x, y, z, mat, ord) {
   return mesh(parent, new T.BoxGeometry(w, h, d), mat, x, y, z, ord);
 }
 function cyl(parent, rTop, rBot, h, x, y, z, mat, seg) {
   return mesh(parent, new T.CylinderGeometry(rTop, rBot, h, seg || 14),
     mat, x, y, z, 9);
 }
 function ball(parent, r, x, y, z, mat, sx, sy, sz) {
   var m = mesh(parent, new T.SphereGeometry(r, 16, 12), mat, x, y, z, 9);
   m.scale.set(sx || 1, sy || 1, sz || 1); return m;
 }
 function cone(parent, r, h, x, y, z, mat, seg) {
   return mesh(parent, new T.ConeGeometry(r, h, seg || 14), mat, x, y, z, 9);
 }
 function plane(parent, w, h, x, y, z, mat, ord) {
   return mesh(parent, new T.PlaneGeometry(w, h), mat, x, y, z, ord || 11);
 }

 // 看板: 南北両面。文字は canvas 描画のみ（写真なし）
 function sign(parent, text, sub, x, y, z, w) {
   if (c.labels === false || !text) return;
   var tex = canvasTex(512, sub ? 160 : 112, function (q, cw, ch) {
     q.fillStyle = '#16324f'; q.fillRect(0, 0, cw, ch);
     q.fillStyle = '#7fc4e8'; q.fillRect(0, 0, cw, 10);
     q.fillStyle = '#ffffff'; q.textAlign = 'center';
     var size = text.length > 14 ? 34 : (text.length > 9 ? 42 : 52);
     q.font = '800 ' + size + 'px sans-serif';
     q.fillText(text, cw / 2, sub ? 72 : 74, cw - 24);
     if (sub) {
       q.font = '600 34px sans-serif'; q.fillStyle = '#bcd9ee';
       q.fillText(sub, cw / 2, 128, cw - 24);
     }
   });
   var h = w * (sub ? 160 : 112) / 512;
   y = Math.max(y, h / 2 + 0.2);
   plane(parent, w, h, x, y, z, TM(tex), 11);
   var back = plane(parent, w, h, x, y, z - 0.06, TM(tex), 11);
   back.rotation.y = Math.PI;
 }

 // 台座＋影の縁（白い地面でも塊の輪郭が読めるように）
 function plinth(parent, w, d) {
   box(parent, w + 2.4, 0.5, d + 2.4, 0, 0.25, 0, SNOW_DEEP, 8);
   box(parent, w + 1.2, 0.7, d + 1.2, 0, 0.65, 0, SNOW_SHADE, 8);
 }

 // 形の型。どれも雪の塊の模式で、実物の細部・キャラクターは再現しない。
 function motif(parent, it) {
   var w = it.w, d = it.d, h = it.h, base = 1.0, H = h - base;
   plinth(parent, w, d);
   if (it.motif === 'dogu') {
     // 中央に鎮座する土偶の模式: すぼまる胴＋丸い頭＋両脇の森の丘
     cyl(parent, w * 0.20, w * 0.34, H * 0.70, 0, base + H * 0.35, 0, SNOW, 18);
     [-1,1].forEach(function(sd){var arm=box(parent,w*0.34,H*0.10,d*0.22,sd*w*0.30,base+H*0.52,0,SNOW_SHADE);arm.rotation.z=sd*0.5;});
     ball(parent, w * 0.135, 0, base + H * 0.79, 0, SNOW_TOP, 1, 0.95, 0.9);
     ball(parent, 0.28, -w * 0.05, base + H * 0.81, d * 0.10, NAVY);
     ball(parent, 0.28, w * 0.05, base + H * 0.81, d * 0.10, NAVY);
     ball(parent, w * 0.30, -w * 0.36, base + H * 0.16, d * 0.12, SNOW_SHADE, 1, 0.55, 0.8);
     ball(parent, w * 0.28, w * 0.37, base + H * 0.14, d * 0.10, SNOW_SHADE, 1, 0.5, 0.8);
     cone(parent, 1.6, H * 0.34, -w * 0.38, base + H * 0.34, -d * 0.22, SNOW_DEEP, 10);
     cone(parent, 1.4, H * 0.30, w * 0.40, base + H * 0.30, -d * 0.20, SNOW_DEEP, 10);
   } else if (it.motif === 'horse') {
     // 馬の模式: 胴・首・頭・4本脚＋背後のポプラ並木
     ball(parent, 1, 0, base + H * 0.62, 0, SNOW, w * 0.34, H * 0.24, d * 0.20);
     var neck = box(parent, w * 0.16, H * 0.52, d * 0.20,
       w * 0.34, base + H * 0.72, 0, SNOW);
     neck.rotation.z = -0.55;
     var head = box(parent, w * 0.30, H * 0.16, d * 0.18,
       w * 0.50, base + H * 0.94, 0, SNOW_TOP);
     head.rotation.z = -0.25;
     [-0.26, 0.26].forEach(function (fx) {
       [-0.14, 0.14].forEach(function (fz) {
         cyl(parent, 0.45, 0.55, H * 0.52, w * fx, base + H * 0.26,
           d * fz, SNOW_SHADE, 10);
       });
     });
     for (var i = 0; i < 5; i++)
       cone(parent, 1.1, H * 0.78, -w * 0.42 + i * w * 0.21,
         base + H * 0.39, -d * 0.36, SNOW_DEEP, 8);
   } else if (it.motif === 'hall') {
     // 講堂の模式: 横長の胴＋マンサード屋根＋中央の小塔
     box(parent, w, H * 0.52, d, 0, base + H * 0.26, 0, SNOW);
     var roof = cyl(parent, w * 0.30, w * 0.52, H * 0.30, 0,
       base + H * 0.67, 0, SNOW_SHADE, 4);
     roof.rotation.y = Math.PI / 4; roof.scale.z = d / w * 1.35;
     box(parent, w * 0.16, H * 0.30, d * 0.42, 0, base + H * 0.80, 0, SNOW_TOP);
     cone(parent, w * 0.13, H * 0.16, 0, base + H * 0.92, 0, SNOW_DEEP, 4)
       .rotation.y = Math.PI / 4;
     for (var j = -3; j <= 3; j++) // 窓の列（影色の小板）
       if (j !== 0) plane(parent, 1.6, H * 0.30, j * w * 0.13,
         base + H * 0.28, d / 2 + 0.06, SNOW_DEEP, 10);
   } else if (it.motif === 'castle') {
     // 城の模式: 石垣の台＋二重の天守＋屋根
     var stone = cyl(parent, w * 0.34, w * 0.48, H * 0.34, 0,
       base + H * 0.17, 0, SNOW_SHADE, 4);
     stone.rotation.y = Math.PI / 4; stone.scale.z = d / w;
     box(parent, w * 0.62, H * 0.26, d * 0.62, 0, base + H * 0.47, 0, SNOW);
     cone(parent, w * 0.50, H * 0.16, 0, base + H * 0.68, 0, SNOW_DEEP, 4)
       .rotation.y = Math.PI / 4;
     box(parent, w * 0.40, H * 0.20, d * 0.40, 0, base + H * 0.80, 0, SNOW_TOP);
     cone(parent, w * 0.34, H * 0.14, 0, base + H * 0.93, 0, SNOW_DEEP, 4)
       .rotation.y = Math.PI / 4;
   } else if (it.motif === 'walker') {
     // 二脚歩行機の模式（人物・キャラクターは作らない）
     [-0.18, 0.18].forEach(function (fx, i) {
       var leg = cyl(parent, 0.8, 1.0, H * 0.62, w * fx,
         base + H * 0.31, (i ? 1 : -1) * d * 0.10, SNOW_SHADE, 10);
       leg.rotation.x = (i ? 1 : -1) * 0.18;
       box(parent, 3.2, 0.8, 4.6, w * fx, base + 0.4,
         (i ? 1 : -1) * d * 0.18, SNOW_DEEP);
     });
     ball(parent, 1, 0, base + H * 0.78, 0, SNOW, w * 0.30, H * 0.22, d * 0.26);
     ball(parent, w * 0.11, w * 0.30, base + H * 0.66, d * 0.16, SNOW_TOP, 1, 0.95, 0.95);
   } else {
     // mound: 中・小雪像の汎用の雪の塊
     ball(parent, 1, 0, base + H * 0.34, 0, SNOW, w * 0.5, H * 0.62, d * 0.5);
     ball(parent, 1, w * 0.16, base + H * 0.72, 0, SNOW_TOP,
       w * 0.24, H * 0.34, d * 0.26);
     box(parent, w * 0.9, H * 0.22, d * 0.9, 0, base + H * 0.11, 0, SNOW_SHADE);
   }
 }

 function citizenRow(parent, it, intl) {
   var n = it.n || 10;
   var flagCols = [0xd84a4a, 0x3a7bd5, 0x35a05a, 0xf2c230, 0x9a6ad8];
   for (var i = 0; i < n; i++) {
     var col = i % Math.ceil(n / 2), row = Math.floor(i / Math.ceil(n / 2));
     var x = (col - (Math.ceil(n / 2) - 1) / 2) * (intl ? 7 : 6.5);
     var z = (row ? 1 : -1) * (intl ? 11 : 15);
     var hgt = intl ? 4.2 : 2.0 + ((i * 37) % 10) / 10 * 1.2; // 決定的なばらつき
     var s = new T.Group(); s.position.set(x, 0, z); parent.add(s);
     plinth(s, intl ? 4.6 : 2.6, intl ? 4.6 : 2.6);
     ball(s, 1, 0, 1 + hgt * 0.30, 0, i % 2 ? SNOW : SNOW_TOP,
       intl ? 2.3 : 1.35, hgt * 0.55, intl ? 2.3 : 1.35);
     if (intl) { // 国際コンクール: 旗の竿だけ色を付ける
       cyl(s, 0.06, 0.06, 5.6, 2.6, 2.8, 0, NAVY, 6);
       box(s, 1.5, 0.9, 0.06, 3.4, 5.1, 0, M(flagCols[i % flagCols.length]));
     }
   }
 }

 data.forEach(function (block) {
   if (only && only.indexOf(block.chome) < 0) return;
   var b = new T.Group();
   // W1 x=299 から西へ129m間隔（underground.js の公園枠と同じ）
   b.position.set(299 - (block.chome - 1) * 129, 0, 0);
   b.userData.snowfestBlock = block;
   g.add(b);

   // 丁目の雪の地面（模式。公園の芝生ブロックの上に薄く重ねる想定）
   box(b, 104, 0.24, 62, 0, 0.12, 0, M(0xe6eef6), 7);
   box(b, 104, 0.28, 3, 0, 0.14, 0, M(0xd3e2ef), 7); // 中央の通路

   (block.items || []).forEach(function (it) {
     var s = new T.Group();
     s.position.set(it.dx || 0, 0.24, it.dz || 0);
     s.userData.snowfestItem = it;
     b.add(s);
     if (it.kind === 'rink') {
       var ice = cyl(s, 1, 1, it.h, 0, it.h / 2, 0, ICE, 36);
       ice.scale.set(it.w / 2, 1, it.d / 2);
       var rim = mesh(s, new T.TorusGeometry(1, 0.035, 8, 48), SNOW_DEEP,
         0, it.h + 0.25, 0, 9);
       rim.rotation.x = Math.PI / 2; rim.scale.set(it.w / 2, it.d / 2, 1);
     } else if (it.kind === 'citizen') {
       citizenRow(s, it, false);
     } else if (it.kind === 'intl') {
       citizenRow(s, it, true);
     } else {
       motif(s, it);
     }
     if (it.title)
       sign(s, L3(it.title, it.title),
         it.kind === 'large' ? L3('大雪像', '大雪像') : null,
         0, 1.7, (it.d ? it.d / 2 + 3.4 : 20),
         it.kind === 'large' ? 17 : 12);
   });

   // 丁目看板（東端・南側）
   cyl(b, 0.12, 0.12, 5.4, 50, 2.7, 24, NAVY, 8);
   sign(b, L3(block.chome + '丁目', block.chome + '丁目'),
     L3(block.plaza, block.plaza), 50, 5.6, 24, 15);
 });

 return g;
}
if (typeof module !== 'undefined' && module.exports) {
 module.exports = { buildSnowfestOdori: buildSnowfestOdori,
   SNOWFEST_ODORI_2026: SNOWFEST_ODORI_2026 };
}
