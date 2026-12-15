// plaza-susukino.js — すすきの駅前広場（ポールタウン南端）
// 形式: NOTES.md「試作ページ /ja/underground-real/ に部品を足す」(Claude 2026-12-15 17:30)
//   (window.UG_PARTS=[]).push({id,near,r,src,build(g,c,k)})
// 位置は c.N.susukino から取り、通路の向きは c.pts、壁までの距離は c.halfW
// （ノードに一番近いルート点の値）で決める。c.halfW の内側には何も置かない
// （ゲートのガラス扉を通路を横切って置かない。壁際の面だけにする）。
// 文字板は FrontSide 片面で、通路から読める向きだけ（list6の鏡文字修正を維持）。
//
// 根拠（置いた物だけ。写真記事で確認）:
//   - ポールタウン南端はガラス扉の列、上に赤文字「POLE TOWN」
//   - 黒地に黄文字・黄矢印「地下街ポールタウン Chikagai Pole Town」吊看板
//   - 柱・扉枠はステンレス
//     https://seesapporo.com/sapporo-underground-walkway/
// 置かなかった物（確かめられないため空欄）:
//   - ゲートの幅・扉の枚数、吊看板の正確な位置（壁際配置・寸法は模式。
//     userData.schematic=true。吊看板は通路中央に吊らず壁面に置く）
//   - 床・光天井（通路を覆う面は置かない）、ベンチ、改札機、
//     COCONO方向看板（位置・内装が未確認）
(window.UG_PARTS = window.UG_PARTS || []).push({
 id: 'plaza-susukino',
 near: 'susukino', r: 40,
 src: 'https://seesapporo.com/sapporo-underground-walkway/',
 build: function (g, c, k) {
  var T = window.THREE, D = c.DEPTH, n = c.N.susukino;
  var pts = c.pts || [], bi = 0, bd = 1e18;
  for (var i = 0; i < pts.length; i++) {
    var dx = pts[i][0] - n[0], dz = pts[i][1] - n[1], d2 = dx * dx + dz * dz;
    if (d2 < bd) { bd = d2; bi = i; }
  }
  var pa = pts[Math.max(0, bi - 1)] || [n[0], n[1] - 1];
  var pb = pts[Math.min(pts.length - 1, bi + 1)] || [n[0], n[1] + 1];
  var tx = pb[0] - pa[0], tz = pb[1] - pa[1], tl = Math.hypot(tx, tz) || 1;
  tx /= tl; tz /= tl;
  var hw = Array.isArray(c.halfW) ? c.halfW[bi] : c.halfW;
  if (!(hw > 0)) hw = 4;                       // ポールタウン公共通路8mの半分
  // side=+1 東側の壁、-1 西側の壁。どちらも面は通路側へ向ける
  function frame(side) {
    var nx = tz * side, nz = -tx * side;
    if ((side > 0) !== (nx > 0)) { nx = -nx; nz = -nz; }
    return { nx: nx, nz: nz, ry: Math.atan2(-nx, -nz) };
  }
  function place(m, f, along, out, y) {
    m.position.set(n[0] + tx * along + f.nx * (hw + out), y,
                   n[1] + tz * along + f.nz * (hw + out));
    m.rotation.y = f.ry; m.userData.schematic = true; g.add(m); return m;
  }
  function box(f, w, h, dep, along, y, col, op) {
    var m = new T.Mesh(new T.BoxGeometry(w, h, dep), k.mat(col, op === undefined ? 0.97 : op));
    m.renderOrder = 9; return place(m, f, along, dep / 2 + 0.12, y);
  }
  function sign(f, w, h, along, y, tex, out) {
    var m = new T.Mesh(new T.PlaneGeometry(w, h),
      k.mat({ map: tex, side: T.FrontSide }, 0.98)); // 片面のみ（鏡文字防止）
    m.renderOrder = 11; return place(m, f, along, out === undefined ? 0.34 : out, y);
  }

  var east = frame(1), west = frame(-1);
  // 東側の壁: ガラス扉の面（ステンレス枠）＋上の赤文字 POLE TOWN 帯
  box(east, 7.2, 3.3, 0.18, 0, D + 1.65, 0x3a4046);          // ガラスの奥
  sign(east, 7.0, 3.2, 0, D + 1.6, k.canvasTex(512, 256, function (q, W, H) {
    q.fillStyle = 'rgba(214,230,236,0.55)'; q.fillRect(0, 0, W, H);
    var gr = q.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, 'rgba(255,255,255,0.5)');
    gr.addColorStop(0.5, 'rgba(255,255,255,0.05)');
    gr.addColorStop(1, 'rgba(255,244,214,0.35)');
    q.fillStyle = gr; q.fillRect(0, 0, W, H);
    q.fillStyle = 'rgba(110,116,122,0.95)';                  // ステンレス扉枠
    for (var m = 0; m <= 6; m++) q.fillRect(m * 85 - 3, 0, 7, H);
    q.fillRect(0, 0, W, 8); q.fillRect(0, H - 10, W, 10);
  }), 0.24);
  box(east, 7.2, 0.95, 0.18, 0, D + 3.75, 0xe6dcc6);
  sign(east, 7.0, 0.85, 0, D + 3.75, k.canvasTex(1024, 128, function (q, W, H) {
    q.fillStyle = '#f7f3ea'; q.fillRect(0, 0, W, H);
    q.fillStyle = '#c0272d'; q.font = '800 84px sans-serif';
    q.textAlign = 'center'; q.fillText('POLE TOWN', W / 2, 92);
  }), 0.24);
  // 西側の壁: 黒地に黄文字・黄矢印の案内板（吊看板の文面。位置は模式）
  box(west, 6.6, 1.1, 0.18, 0, D + 3.2, 0x14161a);
  sign(west, 6.4, 1.0, 0, D + 3.2, k.canvasTex(1024, 160, function (q, W, H) {
    q.fillStyle = '#14161a'; q.fillRect(0, 0, W, H);
    q.fillStyle = '#f2c832'; q.textAlign = 'center';
    q.font = '800 58px sans-serif';
    q.fillText(k.T3('地下街ポールタウン', '地下街POLE TOWN', 'Pole Town'), W / 2, 70, W * 0.8);
    q.font = '600 40px sans-serif';
    q.fillText('Chikagai Pole Town', W / 2, 128);
    var ax = 90;                                             // 黄矢印（上向き）
    q.beginPath();
    q.moveTo(ax, 34); q.lineTo(ax + 30, 76); q.lineTo(ax + 12, 76);
    q.lineTo(ax + 12, 126); q.lineTo(ax - 12, 126); q.lineTo(ax - 12, 76);
    q.lineTo(ax - 30, 76); q.closePath(); q.fill();
  }), 0.24);
 }
});
