// susukino-13.js — すすきの13か所の外壁・窓・看板 (Claude指示 13:48/13:50/14:54, 2026-12-16 Muse)
// 形式: (window.UG_PARTS=[]).push({id,near,r,src,build(g,c,k)})
// 材料: Museが集めた写真22枚 (data-muse/susukino_4bldg/ photos/signs CSV)。
// 実写写真は貼らず、形と色と文字で描く。
// 14:54変更: ビルの位置・向き・大きさは動かさない。今ある建物 (PLATEAU) の
//   中心・幅・奥行き・高さ・向き (tools/ground_data.js で実データから取得) の
//   まま、その壁面のすぐ外側 (0.15m) に外壁・窓・看板・ネオンの面だけを貼る。
//   本体の箱は作らないので PLATEAU と重ならない (差し替え不要)。
// 写真で分からない面・看板は作っていない。プラザ6.4ビルは外観写真0枚のため
//   何も貼らない (空欄)。
(window.UG_PARTS = window.UG_PARTS || []).push({
 id: 'susukino-13',
 near: [104, 366], r: 900,
 src: 'data-muse/susukino_4bldg/ (photos_a/b.csv, signs_a/b.csv)',
 build: function (g, c, k) {
  var T = window.THREE;
  function mat(col, op) {
    if (k && k.mat) return k.mat(col, op === undefined ? 0.98 : op);
    if (col && col.map) return new T.MeshBasicMaterial({ map: col.map, side: T.FrontSide });
    return new T.MeshBasicMaterial({ color: col });
  }
  function tex(w, h, fn) {
    if (k && k.canvasTex) return k.canvasTex(w, h, fn);
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    fn(cv.getContext('2d'), w, h); return new T.CanvasTexture(cv);
  }
  // facade: wall colour + window pattern + sign boards [{y:0..1 from bottom,h:share,bg,fg,text}]
  function facade(spec) {
    return tex(512, 512, function (q, W, H) {
      q.fillStyle = spec.wall; q.fillRect(0, 0, W, H);
      var floors = spec.floors || 6, fh = H / floors;
      for (var f = 0; f < floors; f++) {
        var y = H - (f + 1) * fh;
        if (spec.win === 'band') { q.fillStyle = spec.winC || '#2e3742'; q.fillRect(14, y + fh * 0.28, W - 28, fh * 0.44); }
        else if (spec.win === 'glass') { q.fillStyle = spec.winC || '#232c36'; q.fillRect(W * 0.22, y + 3, W * 0.56, fh - 6); }
        else if (spec.win === 'deck') { q.fillStyle = spec.winC || '#5a6b7a'; q.fillRect(10, y + fh * 0.35, W - 20, fh * 0.4); q.fillStyle = 'rgba(255,255,255,.75)'; q.fillRect(0, y + fh - 4, W, 4); }
        else if (spec.win === 'grid') {
          q.fillStyle = spec.winC || '#333c46';
          for (var i = 0; i < 6; i++) q.fillRect(26 + i * (W - 52) / 6, y + fh * 0.25, (W - 52) / 6 - 18, fh * 0.5);
        }
      }
      (spec.signs || []).forEach(function (s) {
        var sy = H - (s.y + s.h) * H, sh = s.h * H;
        var sx = (s.x === undefined ? 0.04 : s.x) * W, sw = (s.w === undefined ? 0.92 : s.w) * W;
        q.fillStyle = s.bg; q.fillRect(sx, sy, sw, sh);
        q.fillStyle = s.fg; q.textAlign = 'center'; q.textBaseline = 'middle';
        var fs = Math.min(sh * 0.62, sw / Math.max(4, s.text.length) * 1.7);
        q.font = '800 ' + fs + 'px sans-serif';
        q.fillText(s.text, sx + sw / 2, sy + sh / 2, sw - 8);
      });
    });
  }
  // facade planes on the existing building's faces (position/size unchanged)
  function box(b, faces) {
    var ry = { S: 0, N: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 };
    ['N', 'S', 'E', 'W'].forEach(function (f) {
      if (!faces[f]) return;
      var w = (f === 'N' || f === 'S') ? b.w : b.d;
      var m = new T.Mesh(new T.PlaneGeometry(w, b.h), mat({ map: facade(faces[f]) }));
      var lx = f === 'E' ? b.w / 2 + 0.15 : f === 'W' ? -b.w / 2 - 0.15 : 0;
      var lz = f === 'S' ? b.d / 2 + 0.15 : f === 'N' ? -b.d / 2 - 0.15 : 0;
      var c = Math.cos(b.rot), sn = Math.sin(b.rot);
      m.position.set(b.cx + c * lx + sn * lz, b.h / 2, b.cz - sn * lx + c * lz);
      m.rotation.y = b.rot + ry[f];
      m.renderOrder = 9; m.userData.schematic = true; g.add(m);
    });
  }
  function roofSign(b, w, h, text, bg, fg, face) {
    var ry = b.rot + { S: 0, N: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 }[face || 'N'];
    var m = new T.Mesh(new T.PlaneGeometry(w, h), mat({ map: tex(1024, 192, function (q, W, H) {
      q.fillStyle = bg; q.fillRect(0, 0, W, H); q.fillStyle = fg;
      q.textAlign = 'center'; q.textBaseline = 'middle';
      q.font = '800 ' + Math.min(H * 0.62, W / Math.max(4, text.length) * 1.7) + 'px sans-serif';
      q.fillText(text, W / 2, H / 2, W - 16);
    }) }));
    var off = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] }[face || 'N'];
    m.position.set(b.cx + off[0] * 2, b.h + h / 2, b.cz + off[1] * 2);
    m.rotation.y = ry; m.renderOrder = 11; m.userData.schematic = true; g.add(m);
  }
  function building(b) {
    box(b, b.faces);
    if (b.roofSign) roofSign(b, b.roofSign.w || b.w * 0.8, b.roofSign.h || 3,
      b.roofSign.text, b.roofSign.bg, b.roofSign.fg, b.roofSign.face);
  }

  // 1 第一グリーンビル 9F (green1-northwest-day) 北・西面のみ確認
  building({ cx: 147, cz: 430.2, w: 27.2, d: 23.3, h: 36.9, rot: 0.1913, faces: {
    N: { wall: '#c9c4b8', win: 'band', floors: 9, signs: [
      { y: 0.90, h: 0.08, bg: '#e8ecec', fg: '#1d7a3a', text: 'No.1 Gビル' },
      { y: 0.08, h: 0.10, bg: '#f4f1e8', fg: '#222222', text: 'あじこう' }] },
    W: { wall: '#b7a894', win: 'band', floors: 9, signs: [
      { y: 0.45, h: 0.34, x: 0.55, w: 0.38, bg: '#e8762a', fg: '#ffffff', text: '快活CLUB' },
      { y: 0.08, h: 0.10, bg: '#f4f1e8', fg: '#222222', text: 'あじこう' }] },
    S: { wall: '#b9b4a8', win: 'band', floors: 9 }, E: { wall: '#b9b4a8', win: 'band', floors: 9 } } });
  // 2 第二グリーンビル (green2-north-day) 1F北面セブン-イレブンのみ確認、上層は無地
  building({ cx: 154.4, cz: 403.8, w: 20, d: 26.6, h: 37, rot: 0.1785, faces: {
    N: { wall: '#c4b49c', win: 'grid', floors: 7, signs: [
      { y: 0.10, h: 0.07, bg: '#ffffff', fg: '#1d7a3a', text: '7-ELEVEN' }] },
    S: { wall: '#bcb2a2', win: 'grid', floors: 7 }, E: { wall: '#bcb2a2', win: 'grid', floors: 7 },
    W: { wall: '#bcb2a2', win: 'grid', floors: 7 } } });
  // 3 第三グリーンビル 9F (green3-northeast-day/night) 北面は看板の壁
  building({ cx: 203.1, cz: 398.9, w: 53.4, d: 35.2, h: 36.9, rot: 0.1844, faces: {
    N: { wall: '#8a7a68', win: 'band', floors: 9, signs: [
      { y: 0.86, h: 0.13, bg: '#f7f5ee', fg: '#1c2a5e', text: '★ 北海道はサッポロビール' },
      { y: 0.72, h: 0.12, bg: '#ffffff', fg: '#c0392b', text: 'カラオケまねきねこ' },
      { y: 0.58, h: 0.12, x: 0.04, w: 0.52, bg: '#d22630', fg: '#ffffff', text: '北海道はSeicomart' },
      { y: 0.58, h: 0.12, x: 0.58, w: 0.38, bg: '#f2c230', fg: '#1c2a5e', text: 'プロミス' },
      { y: 0.44, h: 0.11, bg: '#ffffff', fg: '#222222', text: '牛角' },
      { y: 0.30, h: 0.11, bg: '#1d7a3a', fg: '#ffffff', text: 'レイク' },
      { y: 0.02, h: 0.12, bg: '#1c1c1e', fg: '#e8323e', text: 'mister Donut' }] },
    E: { wall: '#4a4d52', win: 'grid', winC: '#5a6e5a', floors: 9, signs: [
      { y: 0.02, h: 0.12, bg: '#1c1c1e', fg: '#e8323e', text: 'mister Donut' }] },
    S: { wall: '#7a6e60', win: 'band', floors: 9 }, W: { wall: '#7a6e60', win: 'band', floors: 9 } } });
  // 4 PRINCE5.4ビル (nichigeki-east-day/night) 東面1Fのみ確認、上層は無地
  building({ cx: 121.3, cz: 539.2, w: 11.5, d: 31.6, h: 34.4, rot: 0.1813, faces: {
    E: { wall: '#9a948c', win: 'grid', floors: 7, signs: [
      { y: 0.02, h: 0.11, x: 0.04, w: 0.44, bg: '#d22630', fg: '#ffffff', text: 'みよしの' },
      { y: 0.02, h: 0.11, x: 0.52, w: 0.44, bg: '#d22630', fg: '#ffffff', text: 'すすきの無料案内所' }] },
    N: { wall: '#948e86', win: 'grid', floors: 7 }, S: { wall: '#948e86', win: 'grid', floors: 7 },
    W: { wall: '#948e86', win: 'grid', floors: 7 } } });
  // 5 東本願寺札幌別院 (higashi-honganji-north-day/gate) 白壁+暗い屋根の色だけ
  building({ cx: -332.3, cz: 968.8, w: 83.4, d: 46.3, h: 13.6, rot: 0.3948, faces: {
    N: { wall: '#e3ded2', win: 'grid', floors: 2 },
    S: { wall: '#d8d2c4', win: 'grid', floors: 2 }, E: { wall: '#d8d2c4', win: 'grid', floors: 2 },
    W: { wall: '#d8d2c4', win: 'grid', floors: 2 } } });
  // 6 ジャスマックプラザホテル (jasmac-north-day/night/entrance) 白・横窓・青文字
  building({ cx: 286.1, cz: 809.9, w: 42.9, d: 104.4, h: 40.7, rot: 0.1916, faces: {
    N: { wall: '#eef0f2', win: 'band', winC: '#7a8894', floors: 11, signs: [
      { y: 0.16, h: 0.07, bg: '#e8ecef', fg: '#2e4a8a', text: 'JASMAC PLAZA' }] },
    S: { wall: '#e2e5e8', win: 'band', winC: '#7a8894', floors: 11 },
    E: { wall: '#eef0f2', win: 'band', winC: '#7a8894', floors: 11, signs: [
      { y: 0.16, h: 0.07, bg: '#3c4248', fg: '#8ab4ff', text: 'JASMAC PLAZA' }] },
    W: { wall: '#e2e5e8', win: 'band', winC: '#7a8894', floors: 11 } } });
  // 7 成田山新栄寺 (narita-shineiji-west-day/gate) 西面の朱と扁額の色だけ
  building({ cx: 244.3, cz: 711, w: 33.5, d: 32.8, h: 17.6, rot: 0.1831, faces: {
    W: { wall: '#f0e6da', win: 'few', floors: 1, signs: [
      { y: 0.55, h: 0.35, bg: '#a81f24', fg: '#ffffff', text: '成田山札幌別院' },
      { y: 0.05, h: 0.45, bg: '#b0272d', fg: '#ffffff', text: '成田山' }] },
    E: { wall: '#e6dccb', win: 'few', floors: 1 }, N: { wall: '#e6dccb', win: 'few', floors: 1 },
    S: { wall: '#e6dccb', win: 'few', floors: 1 } } });
  // 8 松岡ビル 6F (b-松岡ビル-北-昼/夜看板)
  building({ cx: 47.9, cz: 346.3, w: 36.1, d: 24.6, h: 36.4, rot: 0.1845, faces: {
    N: { wall: '#7e8a94', win: 'band', winC: '#2c3844', floors: 6, signs: [
      { y: 0.80, h: 0.12, x: 0.08, w: 0.4, bg: '#1c4a9e', fg: '#ffffff', text: 'Asahi' },
      { y: 0.80, h: 0.12, x: 0.54, w: 0.4, bg: '#f4f1e8', fg: '#222222', text: '羊々亭' },
      { y: 0.62, h: 0.12, bg: '#14161a', fg: '#ffffff', text: 'LOGIC' },
      { y: 0.02, h: 0.13, bg: '#0a8a3a', fg: '#d22630', text: 'サイゼリヤ 2F' }] },
    S: { wall: '#76828c', win: 'band', floors: 6 }, E: { wall: '#76828c', win: 'band', floors: 6 },
    W: { wall: '#76828c', win: 'band', floors: 6 } } });
  // 9 すずらんビル 9F (b-すずらんビル-北-昼/入口昼夜) 中央ガラス+石の両脇
  building({ cx: 16.7, cz: 352.3, w: 27.5, d: 24.6, h: 47.1, rot: 0.1789, faces: {
    N: { wall: '#cfc8ba', win: 'glass', winC: '#1e2832', floors: 9, signs: [
      { y: 0.90, h: 0.08, bg: '#f7f5ee', fg: '#1d9e57', text: 'すずらんビル' },
      { y: 0.02, h: 0.09, bg: '#e8762a', fg: '#ffffff', text: 'Seicomart' }] },
    S: { wall: '#c2baa9', win: 'grid', floors: 9 }, E: { wall: '#c2baa9', win: 'grid', floors: 9 },
    W: { wall: '#c2baa9', win: 'grid', floors: 9 } },
    roofSign: { text: 'すずらんビル', bg: '#f7f5ee', fg: '#1d9e57', face: 'N', h: 2.6 } });
  // 10 ジャンボ1000 (b-ジャンボ1000-北東-昼) 駐車デッキ+角の縦看板
  building({ cx: -175.8, cz: 470.8, w: 52.9, d: 48.1, h: 31.2, rot: 0.1836, faces: {
    N: { wall: '#e8eaec', win: 'deck', floors: 7, signs: [
      { y: 0.35, h: 0.30, x: 0.55, w: 0.34, bg: '#f2c230', fg: '#1c3a7a', text: '1日券 900円' }] },
    E: { wall: '#dde1e4', win: 'deck', floors: 7, signs: [
      { y: 0.08, h: 0.84, x: 0.06, w: 0.30, bg: '#f7f5ee', fg: '#1c4a9e', text: 'P 駐車場ジャンボ1000' }] },
    S: { wall: '#d5d9dc', win: 'deck', floors: 7 }, W: { wall: '#d5d9dc', win: 'deck', floors: 7 } } });
  // 11 ライラックビル 9F (b-ライラックビル-角-昼) 白パネル+小窓+黒ガラス下層+黄1F
  building({ cx: 16.9, cz: 512.7, w: 8.8, d: 15.2, h: 35.3, rot: 0.1793, faces: {
    N: { wall: '#e6e8ea', win: 'grid', winC: '#4a545e', floors: 9, signs: [
      { y: 0.20, h: 0.10, bg: '#14161a', fg: '#ffffff', text: 'ライラックビル' },
      { y: 0.01, h: 0.09, bg: '#f2c230', fg: '#222222', text: 'ライラックビル' }] },
    E: { wall: '#d8dce0', win: 'grid', winC: '#4a545e', floors: 9, signs: [
      { y: 0.01, h: 0.09, bg: '#f2c230', fg: '#222222', text: 'ライラックビル' }] },
    S: { wall: '#ccd0d4', win: 'grid', floors: 9 }, W: { wall: '#ccd0d4', win: 'grid', floors: 9 } } });
  // 12 サンヨービル (b-サンヨービル-正面-夜) 正面下層のみ確認、上層は無地
  building({ cx: 61.1, cz: 547.6, w: 14.2, d: 22.6, h: 32, rot: 0.1826, faces: {
    N: { wall: '#8a7a72', win: 'grid', floors: 7, signs: [
      { y: 0.16, h: 0.15, bg: '#c0272d', fg: '#ffffff', text: 'ジンギスカン ひげのうし' },
      { y: 0.01, h: 0.10, bg: '#ffffff', fg: '#1d7a3a', text: '7-ELEVEN' }] },
    S: { wall: '#7e7068', win: 'grid', floors: 7 }, E: { wall: '#7e7068', win: 'grid', floors: 7 },
    W: { wall: '#7e7068', win: 'grid', floors: 7 } } });
  // 13 プラザ6.4ビル 外観写真0枚: 何も貼らない (空欄)
 }
});
