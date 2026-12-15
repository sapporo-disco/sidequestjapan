// sapporo-north.js — JR札幌駅 北口の部品（試作ページ /ja/underground-real/ 用）
// 形式: NOTES.md「試作ページ /ja/underground-real/ に部品を足す」
//   (Claude 2026-12-15、claude/project-thread-mf4v8s の NOTES.md)。
//   本体（underground.js・ug-real.js）は触らない。写真は貼らない。
//
// 元データ: muse-data ブランチ data/sapporo_north.json
//   （ローカル ~/workspace/sqj-list4/04-sapporo-north.json と同一内容）。
//   座標は正規化1000x1000の概略で実測ではないため、この部品の配置も
//   相対位置の模式配置。寸法として使った公式数値だけ実寸で置いた:
//     北口駅前広場 総面積約19,500m2 → 195m x 100m の板
//     北口地下歩道 幅員8m（北8条通・北7条線地下）/ 12m（西3・西4丁目線地下）
//       → B1通路の幅を東西区間8m・南北区間12mで描いた
//   それ以外の長さ・高さ・色は模式（実測・公式図面トレースではない）。
//   模式配置のメッシュには userData.schematic=true を付けた。
//
// 座標: underground.js のローカル枠（x=東が+、z=南が+、単位m。
//   x=100 が駅前通中心、N.jr=[100,-919.5]）。北口は駅の北（z が小さい側）。
//   地上は y=0、B1の床は c.DEPTH（-8）。
//
// 置いた物（公式出典で存在が確かめられた物だけ）:
//   - 北口駅前広場（地上）: バスのりば1番=降車専用、2〜5番=路線バス乗降、
//     タクシー乗り場、自転車駐車場（約700台）の区画表示
//       札幌市 https://www.city.sapporo.jp/s082/12414.html
//       札幌市 施設概要 https://www.city.sapporo.jp/kensetsu/stn/doroshiryo/hiroba/01_sapporoekikitaguchi.html
//   - 西コンコース北側 / 東コンコース北側（改札から北口へ向かう通路）と
//     西コンコース北口の北海道さっぽろ「食と観光」情報館の看板
//       札幌市 https://www.city.sapporo.jp/s394/11843.html
//       JR北海道 構内図 https://www.jrhokkaido.co.jp/construction/
//   - 北側連絡通路の閉鎖（2021-10-01閉鎖）: 通れる通路としては描かず、
//     柵と「閉鎖中」の看板だけ置いた。再開時期は未確認なので書いていない
//       JR北海道 https://www.jrhokkaido.co.jp/CM/Info/press/pdf/210901_KO_Sapporo%20St.pdf
//   - 旧パセオ跡地: 2022-09-30営業終了、新商業施設は2028年冬頃開業目指す。
//     店舗区画としては描かず、工事中の囲いと看板だけ置いた
//       https://n6w2-3-4-open.jr-tower.com/
//   - 北口地下歩道（B1）: 通行6:00-24:00の看板
//       札幌市 https://www.city.sapporo.jp/kensetsu/doroiji/documents/shisetsugaiyou.pdf
//       札幌市コールセンター https://www.callcenter.city.sapporo.jp/sapporo/cc/web/knowledge44998.html
//   - 北口地下駐車場（B1）: 収容226台の区画表示（車・出入口位置は描かない）
//       札幌市 https://www.city.sapporo.jp/s082/12418.html
//   - 12番出口 → 札幌エルプラザ（公式確認済みの唯一の出口番号）
//       札幌市 https://www.city.sapporo.jp/s073/200928.html
//   - 札幌第1合同庁舎方面への接続（地下通路が続くことは市FAQで公式確認。
//     出口番号は公式未確認なので番号は書いていない）
//
// 置かなかった物（未確認のため省略。推測で埋めていない）:
//   - 地下歩道 出口1〜11・13番、P1〜P4 の番号・位置・EV/ES
//     （非公式表のみ。12番と第1合同庁舎方面接続を除く）
//   - 4番=東コンコース連絡口 / 7番=西コンコース連絡口（非公式出典のみ）
//   - EV/ES の基数・位置・使用可否（公式図は画像で本文抽出不可、
//     2024年計画資料の現況も未確認）
//   - 北口1階の店舗区画・現テナント境界、QBハウスの正確な区画位置
//   - 団体待合所・鐘の広場の現在位置と呼称
//   - 仮囲いの範囲、バス/タクシー配置の現況（工事影響）
//   - 西/東地下接続通路の2026-12-15時点の通行可否・幅員
//   - 地下鉄さっぽろ駅の出口・EV/ES（南口側。本部品の範囲外）
//   - 11番線ホーム（上階。北側連絡通路閉鎖の要因だが配置詳細は対象外）
(window.UG_PARTS = window.UG_PARTS || []).push({
 id: 'sapporo-north',
 near: [100, -1000], r: 140,
 src: 'https://www.city.sapporo.jp/s082/12414.html',
 build: function (g, c, k) {
  var T = window.THREE, D = c.DEPTH;
  function mat(col, op) { return k.mat(col, op === undefined ? 0.97 : op); }
  function box(w, h, d, x, y, z, col, op) {
    var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(col, op));
    m.position.set(x, y, z); m.renderOrder = 9; m.userData.schematic = true;
    g.add(m); return m;
  }
  function slab(w, d, x, y, z, col, op) { // flat floor plate
    var m = new T.Mesh(new T.PlaneGeometry(w, d), mat(col, op));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z);
    m.renderOrder = 6; m.userData.schematic = true; g.add(m); return m;
  }
  function sign(w, h, x, y, z, ry, main, sub, bg, fg) {
    var tex = k.canvasTex(1024, Math.round(1024 * h / w), function (cv, W, H) {
      cv.fillStyle = bg || '#173a5e'; cv.fillRect(0, 0, W, H);
      cv.fillStyle = fg || '#ffffff'; cv.textAlign = 'center';
      cv.font = '800 ' + Math.round(H * (sub ? 0.42 : 0.55)) + 'px sans-serif';
      cv.fillText(main, W / 2, H * (sub ? 0.48 : 0.68), W * 0.94);
      if (sub) {
        cv.font = '600 ' + Math.round(H * 0.26) + 'px sans-serif';
        cv.fillText(sub, W / 2, H * 0.85, W * 0.94);
      }
    });
    var m = new T.Mesh(new T.PlaneGeometry(w, h),
      k.mat({ map: tex, side: T.FrontSide }, 0.98)); // FrontSide: 裏面の鏡文字を出さない
    m.position.set(x, y, z); m.rotation.y = ry || 0; m.renderOrder = 10;
    m.userData.schematic = true; g.add(m); return m;
  }
  function post(x, z, y0) { box(0.18, 3.2, 0.18, x, y0 + 1.6, z, 0x8a8f94); }

  // ---- 北口駅前広場（地上）195m x 100m = 約19,500m2（札幌市公式）----
  // 中心 (100,-1080)。南辺が駅側、北辺が北7条側という相対配置（模式）。
  slab(195, 100, 100, 0.06, -1080, 0xb9b3a4);            // 広場の板
  slab(195, 3, 100, 0.09, -1031.5, 0x8f968c);            // 南縁の帯（駅側）
  sign(24, 3.2, 100, 5.6, -1029, 0,
    k.T3('JR札幌駅 北口', 'JR札幌站 北口', 'JR Sapporo Station North Exit'),
    k.T3('北口駅前広場（位置は概略）', '北口站前廣場（位置為概略）', 'North Plaza (schematic)'));
  post(86, -1029, 0); post(114, -1029, 0);

  // バスのりば 1番=降車専用、2〜5番=路線バス（札幌市公式）。並びは模式。
  for (var i = 0; i < 5; i++) {
    var bx = 28 + i * 30;
    slab(24, 16, bx, 0.1, -1052, i === 0 ? 0x9aa39b : 0x7d8b96);
    sign(13, 1.9, bx, 3.2, -1043, 0,
      (i + 1) + k.T3('番のりば', '號乘車處', ''),
      i === 0 ? k.T3('降車専用', '僅供下車', 'Alighting only')
              : k.T3('路線バス', '路線巴士', 'Route bus'),
      '#f4f1e8', '#1d3550');
    post(bx - 8, -1043, 0); post(bx + 8, -1043, 0);
  }
  // タクシー乗り場・自転車駐車場（存在と台数は公式、区画位置は模式）
  slab(70, 22, 55, 0.1, -1108, 0xa8a294);
  sign(18, 2.2, 55, 3.4, -1096, 0,
    k.T3('タクシー乗り場', '計程車乘車處', 'Taxi'),
    k.T3('乗降7台・待機40台', '上下車7台・等候40台', '7 bays / 40 waiting'),
    '#f4f1e8', '#1d3550');
  post(42, -1096, 0); post(68, -1096, 0);
  slab(70, 22, 150, 0.1, -1108, 0x93a58e);
  sign(18, 2.2, 150, 3.4, -1096, 0,
    k.T3('自転車駐車場', '自行車停車場', 'Bicycle parking'),
    k.T3('約700台', '約700台', 'about 700'),
    '#f4f1e8', '#1d3550');
  post(137, -1096, 0); post(163, -1096, 0);

  // ---- 西・東コンコース北側（改札から北口へ）----
  // 通路の床だけ。壁・柱・店舗区画は寸法未確認のため描かない。
  slab(26, 78, 30, 0.05, -991, 0xd8c9a8);                 // 西コンコース
  slab(26, 78, 170, 0.05, -991, 0xd8c9a8);                // 東コンコース
  sign(14, 2.2, 30, 4.4, -962, 0,
    k.T3('西コンコース', '西大廳', 'West Concourse'),
    k.T3('北口へ ↑', '往北口 ↑', 'to North Exit'));
  sign(14, 2.2, 170, 4.4, -962, 0,
    k.T3('東コンコース', '東大廳', 'East Concourse'),
    k.T3('北口へ ↑', '往北口 ↑', 'to North Exit'));
  // 北海道さっぽろ「食と観光」情報館（西コンコース北口、札幌市公式）
  box(20, 3.4, 1.2, 30, 1.7, -1018, 0xe6ddc8);
  sign(16, 2, 30, 4.4, -1017.2, 0,
    k.T3('北海道さっぽろ「食と観光」情報館', '北海道札幌「食與觀光」情報館',
         'Hokkaido Sapporo Food & Tourism Info'),
    k.T3('観光案内所 8:30–20:00', '觀光案內所 8:30–20:00', 'Tourist info 8:30-20:00'),
    '#2e5a44', '#ffffff');

  // ---- 北側連絡通路（2021-10-01閉鎖）: 柵と看板だけ、通路は描かない ----
  box(114, 1.6, 0.8, 100, 0.8, -1024, 0x6e6a64);           // 閉鎖の柵（模式）
  for (var px = 48; px <= 152; px += 13) box(0.5, 2.2, 0.5, px, 1.1, -1024, 0x55504a);
  sign(26, 2.8, 100, 4.2, -1023.2, 0,
    k.T3('北側連絡通路 閉鎖中', '北側連絡通道 封閉中', 'North passage closed'),
    k.T3('2021年10月1日から（JR北海道）', '自2021年10月1日起', 'since 1 Oct 2021'),
    '#8c1d18', '#ffffff');

  // ---- 旧パセオ跡地（工事中・未開業）: 囲いと看板だけ、店は描かない ----
  box(96, 3, 32, 100, 1.5, -1000, 0x9aa0a3, 0.9);         // 工事の囲い（模式）
  sign(34, 3, 100, 4.8, -983.4, 0,
    k.T3('旧パセオ跡地 工事中', '舊PASEO原址 施工中', 'Former PASEO site (under construction)'),
    k.T3('新商業施設 2028年冬頃開業目指す', '新商業設施 目標2028年冬開業',
         'New retail facility, aiming winter 2028'),
    '#3c4650', '#ffffff');

  // ---- 北口地下歩道（B1）: 東西区間 幅8m / 南北区間 幅12m（札幌市公式）----
  // 駐車場区画を囲む形は非公式出典のみのため、通路は広場直下の
  // 四辺として模式配置し、形そのものは公式確認済みとは表示しない。
  slab(168, 8, 100, D + 0.05, -1046, 0xcfd4d6);           // 南辺（幅8m）
  slab(168, 8, 100, D + 0.05, -1114, 0xcfd4d6);           // 北辺（幅8m）
  slab(12, 60, 22, D + 0.05, -1080, 0xc3cbce);            // 西辺（幅12m）
  slab(12, 60, 178, D + 0.05, -1080, 0xc3cbce);           // 東辺（幅12m）
  sign(24, 2.6, 100, D + 3.4, -1041.4, 0,
    k.T3('札幌駅北口地下歩道', '札幌站北口地下步道', 'Sapporo Sta. North Underground Walkway'),
    k.T3('通行 6:00–24:00', '通行 6:00–24:00', 'Open 6:00-24:00'));

  // ---- 北口地下駐車場（B1）: 区画表示だけ（車・出入口位置は未確認）----
  slab(132, 52, 100, D + 0.04, -1080, 0x8d9299);
  sign(26, 2.8, 100, D + 3.6, -1053.4, 0,
    k.T3('札幌駅北口地下駐車場', '札幌站北口地下停車場', 'North Underground Parking'),
    k.T3('収容226台', '可停226台', '226 cars'),
    '#f4f1e8', '#1d3550');

  // ---- 出口: 公式確認済みは12番（エルプラザ）と第1合同庁舎方面接続のみ ----
  // 階段・EV・ES の形は未確認のため描かず、案内看板だけ置く。
  sign(22, 2.6, 30, D + 3.4, -1109, 0,
    k.T3('12番出口 札幌エルプラザ', '12號出口 札幌L-Plaza', 'Exit 12 Sapporo L-Plaza'),
    k.T3('北8条西3丁目', '北8條西3丁目', 'Kita 8 Nishi 3'),
    '#14532d', '#ffffff');
  sign(24, 2.6, 168, D + 3.4, -1109, 0,
    k.T3('札幌第1合同庁舎方面', '往札幌第1合同廳舍', 'To Sapporo No.1 Govt Bldg'),
    k.T3('出口番号は未確認', '出口編號未確認', 'exit number unverified'),
    '#14532d', '#ffffff');
 }
});
