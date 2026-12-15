// plaza-kitasan.js — チ・カ・ホ北3条交差点広場「キタサン HIROBA」
// 形式: NOTES.md「試作ページ /ja/underground-real/ に部品を足す」(Claude 2026-12-15 17:30)
//   (window.UG_PARTS=[]).push({id,near,r,src,build(g,c,k)})
// 位置は c.N.k3 から取り、通路の向きは c.pts、壁までの距離は c.halfW
// （ノードに一番近いルート点の値）で決める。壁付け物は halfW-0.06・厚さ0.1m以下
// （Claude 18:58。旧 halfW+ は壁の中に隠れて映らなかった）。
// 文字板は FrontSide 片面で、通路から読める向きだけ（list6の鏡文字修正を維持）。
//
// 根拠（置いた物だけ）:
//   - 北3条交差点広場の愛称「キタサン HIROBA」、中央歩行12m＋両側憩い4m×2、
//     東側に大型ビジョンと当日の催し案内、さっぽろえきバスnaviタッチパネル
//     公式パンフレット https://sapporo-chikamichi.jp/files/download/55/Chikaho_pamphlet_202202.pdf
//     札幌市FAQ https://www.callcenter.city.sapporo.jp/sapporo/cc/web/knowledge264417.html
// 置かなかった物（確かめられないため空欄）:
//   - 大型ビジョンの実寸・下端高さ（模式寸法。userData.schematic=true）
//   - 床・天井・柱・家具・植栽（憩い空間の代表写真で、北3条広場そのものの
//     近景と断定されていない。通路中央・床面を覆う物も置かない）
//   - 催し案内板の文面（存在だけ確認。板面は無地の行だけ）
(window.UG_PARTS = window.UG_PARTS || []).push({
 id: 'plaza-kitasan',
 near: 'k3', r: 40,
 src: 'https://sapporo-chikamichi.jp/files/download/55/Chikaho_pamphlet_202202.pdf',
 build: function (g, c, k) {
  var T = window.THREE, D = c.DEPTH, n = c.N.k3;
  // 通路の向きと半幅: ノードに一番近いルート点から
  var pts = c.pts || [], bi = 0, bd = 1e18;
  for (var i = 0; i < pts.length; i++) {
    var dx = pts[i][0] - n[0], dz = pts[i][1] - n[1], d2 = dx * dx + dz * dz;
    if (d2 < bd) { bd = d2; bi = i; }
  }
  var pa = pts[Math.max(0, bi - 1)] || [n[0], n[1] - 1];
  var pb = pts[Math.min(pts.length - 1, bi + 1)] || [n[0], n[1] + 1];
  var tx = pb[0] - pa[0], tz = pb[1] - pa[1], tl = Math.hypot(tx, tz) || 1;
  tx /= tl; tz /= tl;
  var nx = tz, nz = -tx;                       // 法線（南向き通路では東）
  if (nx < 0) { nx = -nx; nz = -nz; }          // 東側の壁（大型ビジョンは東側）
  var hw = Array.isArray(c.halfW) ? c.halfW[bi] : c.halfW;
  if (!(hw > 0)) hw = 6;                       // 中央歩行12mの半分（公式）
  var ry = Math.atan2(-nx, -nz);               // 面を通路側へ向ける
  function place(m, along, out, y) {
    // Claude 18:58: 壁に付ける看板・画面は halfW-0.06（壁面の内側）に置く。
    // out は使わない（旧 halfW+0.12〜0.34 は壁の中に隠れて映らなかった）。
    m.position.set(n[0] + tx * along + nx * (hw - 0.06 + (out || 0)), y,
                   n[1] + tz * along + nz * (hw - 0.06 + (out || 0)));
    m.rotation.y = ry; m.userData.schematic = true; g.add(m); return m;
  }
  function box(w, h, dep, along, y, col, op) {
    var m = new T.Mesh(new T.BoxGeometry(w, h, dep), k.mat(col, op === undefined ? 0.97 : op));
    m.renderOrder = 9; return place(m, along, 0, y);
  }
  function sign(w, h, along, y, tex, out) {
    var m = new T.Mesh(new T.PlaneGeometry(w, h),
      k.mat({ map: tex, side: T.FrontSide }, 0.98)); // 片面のみ（鏡文字防止）
    m.renderOrder = 11; return place(m, along, out === undefined ? -0.055 : out, y);
  }

  // 東側: 大型ビジョン（実寸未確認・模式寸法。文字は広場名だけ）
  box(7.4, 3.9, 0.1, 0, D + 2.15, 0x1a1d22);
  sign(6.8, 3.3, 0, D + 2.3, k.canvasTex(512, 256, function (q, W, H) {
    var gr = q.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, '#7fd0ff'); gr.addColorStop(0.55, '#2e6e9e');
    gr.addColorStop(1, '#1d3a5a'); q.fillStyle = gr; q.fillRect(0, 0, W, H);
    q.fillStyle = 'rgba(255,255,255,0.92)'; q.textAlign = 'center';
    q.font = '800 54px sans-serif';
    q.fillText(k.T3('キタサン HIROBA', '北三 HIROBA', 'KITASAN HIROBA'), W / 2, H * 0.55, W * 0.94);
  }), -0.055);
  // 催し案内板（存在のみ確認。文面は書かない）
  box(1.6, 2.2, 0.1, 5.6, D + 1.25, 0x1a1d22);
  sign(1.5, 2.1, 5.6, D + 1.25, k.canvasTex(192, 256, function (q, W, H) {
    q.fillStyle = '#f6f4ee'; q.fillRect(0, 0, W, H);
    q.fillStyle = '#2f6f9e'; q.fillRect(0, 0, W, 44);
    q.fillStyle = '#8a94a2';
    for (var r = 0; r < 6; r++) q.fillRect(20, 66 + r * 30, 152 - (r % 3) * 34, 12);
  }), -0.055);
  // さっぽろえきバスnavi タッチパネル（壁際のキオスク。寸法は模式）
  box(0.85, 1.15, 0.1, -5.8, D + 0.58, 0x3c4652);
  sign(0.7, 0.52, -5.8, D + 1.32, k.canvasTex(256, 192, function (q, W, H) {
    q.fillStyle = '#eaf3fa'; q.fillRect(0, 0, W, H);
    q.fillStyle = '#2f6f9e'; q.fillRect(0, 0, W, 48);
    q.fillStyle = '#ffffff'; q.textAlign = 'center';
    q.font = '800 30px sans-serif';
    q.fillText(k.T3('バスnavi', '巴士navi', 'Bus navi'), W / 2, 34, W * 0.94);
    q.fillStyle = '#b8c8d8';
    for (var r = 0; r < 3; r++) q.fillRect(20, 68 + r * 36, W - 40, 22);
  }), -0.055);
 }
});
