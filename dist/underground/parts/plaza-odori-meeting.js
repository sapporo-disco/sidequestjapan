// plaza-odori-meeting.js — 大通 三越前広場「HILOSHI」
// 形式: NOTES.md「試作ページ /ja/underground-real/ に部品を足す」(Claude 2026-12-15 17:30)
//   (window.UG_PARTS=[]).push({id,near,r,src,build(g,c,k)})
// 位置は c.N.nan1 から取り、通路の向きは c.pts、壁までの距離は c.halfW
// （ノードに一番近いルート点の値）で決める。c.halfW の内側には何も置かない。
// HILOSHI は通路中央の塊にせず、壁際の薄いパネルにする。
// 文字板は FrontSide 片面で、通路から読める向きだけ（list6の鏡文字修正を維持）。
//
// 根拠（置いた物だけ）:
//   - 黄色い大型ビジョン「HILOSHI」。南1条西3丁目、ポールタウン入口と
//     札幌三越地下2階出口の広場が交差する場所。2017年更新後は
//     縦2m×横3.5m LED、黄色基調、7パネルのHILOSHIロゴ
//     https://ja.wikipedia.org/wiki/HILOSHI
// 置かなかった物（確かめられないため空欄）:
//   - 「待ち合わせ」の文字、鳥の絵・形（根拠のない文字・形は書かない）
//   - 塔全体の高さ・画面下端の高さ・画面の向き（未確認。壁際パネルの
//     高さと7文字帯の上下位置は模式。userData.schematic=true）
//   - アナログ時計（撤去済み）、旧写真の柱・壁・MITSUKOSHI帯（現行未確認）
//   - オーロラタウン「小鳥の広場」ケージ（大通駅側入口からの距離・
//     通路のどちら側か未確認のため置かない。鳥の形も置かない）
(window.UG_PARTS = window.UG_PARTS || []).push({
 id: 'plaza-odori-meeting',
 near: 'nan1', r: 40,
 src: 'https://ja.wikipedia.org/wiki/HILOSHI',
 build: function (g, c, k) {
  var T = window.THREE, D = c.DEPTH, n = c.N.nan1;
  var pts = c.pts || [], bi = 0, bd = 1e18;
  for (var i = 0; i < pts.length; i++) {
    var dx = pts[i][0] - n[0], dz = pts[i][1] - n[1], d2 = dx * dx + dz * dz;
    if (d2 < bd) { bd = d2; bi = i; }
  }
  var pa = pts[Math.max(0, bi - 1)] || [n[0], n[1] - 1];
  var pb = pts[Math.min(pts.length - 1, bi + 1)] || [n[0], n[1] + 1];
  var tx = pb[0] - pa[0], tz = pb[1] - pa[1], tl = Math.hypot(tx, tz) || 1;
  tx /= tl; tz /= tl;
  var nx = tz, nz = -tx;
  if (nx < 0) { nx = -nx; nz = -nz; }          // 東側の壁際（三越側）
  var hw = Array.isArray(c.halfW) ? c.halfW[bi] : c.halfW;
  if (!(hw > 0)) hw = 4;                       // ポールタウン公共通路8mの半分
  var ry = Math.atan2(-nx, -nz);
  function place(m, along, out, y) {
    m.position.set(n[0] + tx * along + nx * (hw + out), y,
                   n[1] + tz * along + nz * (hw + out));
    m.rotation.y = ry; m.userData.schematic = true; g.add(m); return m;
  }
  function box(w, h, dep, along, y, col) {
    var m = new T.Mesh(new T.BoxGeometry(w, h, dep), k.mat(col, 0.97));
    m.renderOrder = 9; return place(m, along, dep / 2 + 0.12, y);
  }
  function sign(w, h, along, y, tex) {
    var m = new T.Mesh(new T.PlaneGeometry(w, h),
      k.mat({ map: tex, side: T.FrontSide }, 0.98)); // 片面のみ（鏡文字防止）
    m.renderOrder = 11; return place(m, along, 0.34, y);
  }

  // 黄色い枠（壁際の薄いパネル。塔の塊にはしない）
  box(3.9, 3.0, 0.35, 0, D + 2.35, 0xf2c230);
  // LED画面 縦2m×横3.5m（2017年更新後の実寸）。画面の文字は書かない
  sign(3.5, 2.0, 0, D + 2.7, k.canvasTex(512, 292, function (q, W, H) {
    var gr = q.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, '#ffe27a'); gr.addColorStop(1, '#f2a81e');
    q.fillStyle = gr; q.fillRect(0, 0, W, H);
  }));
  // HILOSHI 7文字パネル（上下位置は未確認のため画面下の帯として模式）
  sign(3.5, 0.5, 0, D + 1.25, k.canvasTex(1024, 146, function (q, W, H) {
    q.fillStyle = '#f2c230'; q.fillRect(0, 0, W, H);
    var word = 'HILOSHI';
    q.textAlign = 'center'; q.font = '800 100px sans-serif';
    for (var i = 0; i < 7; i++) {
      var x = 82 + i * 143;
      q.fillStyle = '#ffffff'; q.fillRect(x - 62, 12, 124, H - 24);
      q.fillStyle = '#d97c1e'; q.fillText(word[i], x, H - 34);
    }
  }));
 }
});
