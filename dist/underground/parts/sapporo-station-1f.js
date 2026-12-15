// sapporo-station-1f.js — JR札幌駅1階 東コンコースの部品（試作ページ用）
// 形式: NOTES.md「試作ページ /ja/underground-real/ に部品を足す」
// (Claude 2026-12-15)。本体（underground.js・ug-real.js）は触らない。
// 写真は貼らない。位置は c.N.jr から取り、通路（c.halfW の内側）には
// 何も置かない。文字板は FrontSide のみ（裏面の鏡文字を出さない）。
//
// 作り直しの理由（Claude指示17:30、E不合格）:
// 旧版は元データ（正規化1000x1000の模式図）の座標をそのまま使い、
// UG_PARTS もオブジェクト形式で、位置も c.N から取っていなかった。
// 本版は公式図で確かめられた相対配置だけを置き、測れない物は
// 置かずに下の「置かなかった物」に明記する。
//
// 根拠（公式出典のみ）:
// [1] JR北海道 2025-05-23「札幌駅リニューアル 2025年度工事の概要」
// （北が上）
// https://www.jrhokkaido.co.jp/CM/Info/press/pdf/20250523_KO_sapporost.pdf
// 東コンコースは改札内・駅務室ブロックの東側を南北に通る。
// その西側（駅務室ブロック東面）に北から「みどりの窓口」
// 「遺失物センター」「券売機」、南端に「有人改札」と
// 「東改札口」。東側に「ロッカー」（破線区画、北寄り）と
// 「待合」（破線区画、南寄り）。
// [2] JR北海道 2024-01-18「新幹線工事に伴う札幌駅東西コンコースへの
// 影響について」1F（北が上）
// https://www.jrhokkaido.co.jp/CM/Info/press/pdf/20240118_KO_turohukuinsyukusyou.pdf
// 西・東コンコースが改札内を挟んで南北に通ること、
// 西改札口・東改札口がその南端にあること。
// [3] JR北海道ほか 2025-12-11 多機能ロッカー「マルチエキューブ」
// 設置場所 JR札幌駅1階東改札口外（2セット36口）
// https://www.jrhokkaido.co.jp/CM/Info/press/pdf/20251211_KO_multiecube.pdf
// [4] JR北海道 2026-05-20「札幌駅リニューアル計画の概要について」
// https://www.jrhokkaido.co.jp/CM/Info/press/pdf/20260520_KO_sapporostation_renewal.pdf
// 2026年9月頃 東コンコースの有人改札・券売機・改札機を移転、
// みどりの窓口を一時移転（予定）。移転後の正確な位置は
// この資料では分からないため、看板にその旨を書き、
// カウンター・改札機の形そのものは置いていない。
//
// 置いた物（[1]の相対順序だけ。寸法・間隔は実測ではない模式配置で、
// メッシュには userData.schematic=true、看板にも「位置は概略」明記）:
// - 東コンコースの床板（南北の通路。[2]。北端は sapporo-north 部品の
// 東コンコース北側の床板の南端に接する位置、南端は本体
// buildJrConcourse の南口ホールと同じ高さ・南端付近）
// - ロッカー看板＋ロッカー筐体2基（[1]東側北寄り、[3]2セット36口。
// 筐体の幅・高さは未実測のため模式。扉の格子は口数を数えられる
// 形になるので描いていない）
// - 東みどりの窓口看板（[1]西側、券売機より北。カウンターは置かない）
// - 券売機看板（[1]西側、みどりの窓口より南。機械は置かない）
// - 東改札口看板＋床の黄色帯（[1][2]南端。改札機の台数・列は
// 未確認のため機械は置かない。帯の幅も模式）
// - 待合の床区画＋看板（[1]東側南寄りの破線区画。家具は置かない）
// - 東コンコース題字看板（南端、南から読める向き）
//
// 置かなかった物（未確認・重複回避のため省略。推測で埋めていない）:
// - 西コンコース・西改札口・西みどりの窓口・妙夢・南口ホール・
// アピアへのエスカレーター/階段: 本体 underground.js の
// buildJrConcourse に既にあるため重複させない。
// - 北口広場・西/東コンコース北側・食と観光情報館・北側連絡通路
// 閉鎖・旧パセオ跡地・北口地下歩道/駐車場: sapporo-north 部品に
// 既にあるため重複させない（東コンコース床板はその南の続きのみ）。
// - 改札機の台数・列、みどりの窓口/券売機のカウンター・機械の形と
// 正確な位置: 2026年9月頃の移転（[4]）後の配置が公式図で
// 確かめられていないため置かない（看板のみ、移転中と明記）。
// - 遺失物センター: 2025年11月下旬頃に北側へ移転（[1]）した後の
// 区画の正確な位置・形が確かめられないため置かない。
// - 東コンコース内のエスカレーター/階段（[1]に記号あり）:
// 2024年度冬頃から一時使用停止（[2]）の後の現況が確かめられ
// ないため形は置かない。
// - 駅務室ブロック・店舗区画・壁・柱・工事仮囲い: 境界・高さ・
// 現況が測れないため置かない。店名も描かない。
// - 改札内（ホームへの階段・トイレ・待合等）: 本部品の範囲外。
// - コインロッカーの正確な口数・配置: 工事期間中で口数に変更が
// 生じる（JR北海道ロッカー一覧）と明記されているため、
// [3]の2セット36口以外は書かない。
//
// 座標: ローカル枠 x=東+ / z=南+、単位m。1階の床は y=0
// （地下の床 c.DEPTH=-8 ではない）。基準は c.N.jr のみで、
// ソースの絶対座標は使わない。東コンコース中心は jr の東70m
// （sapporo-north の東コンコース北側床板と中心を合わせた相対位置）。
// 全メッシュが jr から東へ57m以上離れており、ルート通路
// （halfW は概ね10m以下）の内側には入らない。
(window.UG_PARTS = window.UG_PARTS || []).push({
id: 'sapporo-station-1f',
near: 'jr', r: 120,
src: 'https://www.jrhokkaido.co.jp/CM/Info/press/pdf/20250523_KO_sapporost.pdf',
build: function (g, c, k) {
var T = window.THREE, jr = c.N.jr;
var EX = jr[0] + 70; // 東コンコース中心（相対位置・模式）
var EZ = jr[1]; // 南北の基準（相対位置・模式）
function mat(col, op) { return k.mat(col, op === undefined? 0.97: op);}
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
// 文字板は FrontSide のみ。ry=0 は南向き、+PI/2 は東向き、-PI/2 は西向き。
function sign(w, h, x, y, z, ry, main, sub, bg, fg) {
var tex = k.canvasTex(1024, Math.round(1024 * h / w), function (cv, W, H) {
cv.fillStyle = bg || '#173a5e'; cv.fillRect(0, 0, W, H);
cv.fillStyle = fg || '#ffffff'; cv.textAlign = 'center';
cv.font = '800 ' + Math.round(H * (sub? 0.42: 0.55)) + 'px sans-serif';
cv.fillText(main, W / 2, H * (sub? 0.48: 0.68), W * 0.94);
if (sub) {
cv.font = '600 ' + Math.round(H * 0.26) + 'px sans-serif';
cv.fillText(sub, W / 2, H * 0.85, W * 0.94);
}
});
var m = new T.Mesh(new T.PlaneGeometry(w, h),
k.mat({ map: tex, side: T.FrontSide}, 0.98));
m.position.set(x, y, z); m.rotation.y = ry || 0; m.renderOrder = 10;
m.userData.schematic = true; g.add(m); return m;
}
function post(x, z) { box(0.18, 3.2, 0.18, x, 1.6, z, 0x8a8f94);}
// 東西を向く看板（幅は z 方向）の支柱2本
function postsEW(x, z, half) { post(x, z - half); post(x, z + half);}
// 南を向く看板（幅は x 方向）の支柱2本
function postsS(x, z, half) { post(x - half, z); post(x + half, z);}

// ---- 東コンコース床板（南北の通路。北は sapporo-north の続き）----
slab(26, 84, EX, 0.05, EZ + 10, 0xd8c9a8);
slab(26, 1.2, EX, 0.08, EZ - 31.4, 0xb8a888); // 北端の境（模式）

// ---- ロッカー（東側・北寄り。[1]破線区画、[3]2セット36口）----
// 筐体2基は模式寸法。扉格子は描かない（口数を数えられる形にしない）。
box(0.8, 2.0, 3.6, EX + 11.5, 1.0, EZ - 22, 0xdfe3e6);
box(0.8, 2.0, 3.6, EX + 11.5, 1.0, EZ - 17.8, 0xd3d9de);
sign(11, 1.9, EX + 10.6, 3.1, EZ - 19.9, -Math.PI / 2,
k.T3('ロッカー', '置物櫃', 'Lockers'),
k.T3('マルチエキューブ 2セット36口（2025年12月）・位置は概略',
'Multi E-Cube 2組36格（2025年12月）・位置為概略',
'Multi E-Cube, 2 sets / 36 boxes (Dec 2025), schematic'),
'#f4f1e8', '#1d3550');
postsEW(EX + 10.9, EZ - 19.9, 4.6);

// ---- 東みどりの窓口（西側・券売機より北。[1]。カウンターは置かない）----
sign(12, 2.0, EX - 11.5, 3.2, EZ - 4, Math.PI / 2,
k.T3('東みどりの窓口', '東綠色窗口', 'East Midori-no-Madoguchi'),
k.T3('工事で一時移転中・正確な位置は未確認',
'施工暫時遷移中・正確位置未確認',
'temporarily relocated, exact spot unverified'),
'#1a6b3a', '#ffffff');
postsEW(EX - 11.8, EZ - 4, 5);

// ---- 券売機（西側・みどりの窓口より南。[1]。機械は置かない）----
sign(10, 1.9, EX - 11.5, 3.1, EZ + 10, Math.PI / 2,
k.T3('券売機', '售票機', 'Ticket machines'),
k.T3('工事で移転中・正確な位置は未確認',
'施工遷移中・正確位置未確認',
'relocating, exact spot unverified'),
'#f4f1e8', '#1d3550');
postsEW(EX - 11.8, EZ + 10, 4.2);

// ---- 東改札口（南端。[1][2]。改札機は置かず、床帯と看板のみ）----
slab(15, 0.5, EX - 4.5, 0.09, EZ + 25, 0xf2c41c); // 改札線の目印（模式）
sign(13, 2.1, EX - 4.5, 3.4, EZ + 24.2, 0,
k.T3('東改札口', '東剪票口', 'East Gates'),
k.T3('JR線・工事で改札機を移転中（位置は概略）',
'JR線・施工遷移剪票機中（位置為概略）',
'JR Line, gates relocating (schematic)'),
'#f2d21b', '#1d1d1d');
postsS(EX - 4.5, EZ + 24.5, 5.5);

// ---- 待合（東側・南寄り。[1]破線区画。家具は置かない）----
slab(10, 9, EX + 7, 0.07, EZ + 36, 0xc9bfa5);
sign(8, 1.7, EX + 11.5, 2.9, EZ + 36, -Math.PI / 2,
k.T3('待合', '候車區', 'Waiting area'),
k.T3('位置は概略', '位置為概略', 'schematic'),
'#f4f1e8', '#1d3550');
postsEW(EX + 11.8, EZ + 36, 3.2);

// ---- 題字（南端、南から読める向き）----
sign(16, 2.4, EX, 4.6, EZ + 49, 0,
k.T3('JR札幌駅 東コンコース', 'JR札幌站 東大廳', 'JR Sapporo Station East Concourse'),
k.T3('1階・位置は概略（公式平面図の相対配置）',
'1樓・位置為概略（官方平面圖相對配置）',
'1F, schematic from official plan'));
postsS(EX, EZ + 49.3, 6.5);
}
});
