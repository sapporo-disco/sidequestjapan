// dist/underground/parts/shop-fronts.js — Side Quest Japan 試作ページ部品 (list6, 2026-12-15)
// Part format: load after THREE, then
//   window.UG_PARTS['shop-fronts'].build(grp, c)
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
// Side Quest Japan - Task D: shop fronts (160) along the underground passages.
// Standalone part for dist/underground/underground.js (the file the task
// called ug-real.js does not exist in the repo; underground.js is the real
// one). Conventions copied from underground.js:
//   * local frame: the pre-ugApply() frame of N / EDGES (x east m, z south m,
//     DEPTH=-8). The returned Group is in that frame: add it to UGS, or run
//     ugApply(group) before scene.add(group). Do NOT rotate it by 0.184
//     yourself, ugApply/UGS already does that.
//   * signTexture(): 512x96 canvas, scale(0.5,0.5), 700 sans-serif, shrink
//     font until the text fits, THREE.CanvasTexture, anisotropy=4, cached.
//   * sign planes: MeshBasicMaterial({map,transparent,depthWrite:false}),
//     renderOrder=9. Bodies: MeshLambertMaterial, renderOrder=7.
//   * passage band is 17 m wide (ribbon(pts,17,DEPTH,...), edge 21 m), so
//     shop faces sit at +/-9.5 m from the centreline by default.
// No photos, no textures from outside: shape + colour + canvas sign text.
// Sign text is the shop name exactly as listed (Japanese / romaji as-is,
// reading in parentheses kept, no 5-language translation).
//
// ORDER WARNING: within each zone the shops are in the OFFICIAL LIST ORDER
// (Sapporo Chikagai area lists are gojuon order; Cocono is floor-guide
// listing order). That is NOT the geographic order along the passage - the
// official floor guides are map graphics and the sequence could not be
// confirmed from text. Only the zone direction is geographic (Aurora
// west->east, Pole north->south). Do not present the placement as the real
// neighbouring-shop order. See shops-160.json meta.orderNote.
//
// Usage (browser, after THREE is loaded):
//   var fronts = SQJ_SHOP_FRONTS.build(THREE, {depth: DEPTH});
//   UGS.add(fronts);            // inside underground.js
//   // or: scene.add(ugApply(fronts));
// Options: depth (-8), zones (['aurora','pole','cocono']), passages
//   ({zoneId:[[x,z],...]} override centreline), faceOffset (9.5),
//   height (3.4), maxFrontage (9), signTexture (host signTexture(text,bg,fg)
//   to reuse the host cache), signs (true; false = bodies only).
// computePlacements(opts) is pure (no THREE / no DOM) and returns the
// placement list, for checking counts/order outside the browser.
(function (root) {
'use strict';

var DATA = {"meta": {"title": "Side Quest Japan 店先160件（オーロラ63 / ポール73 / ココノ24 / チ・カ・ホ0）", "source": "sqj-abcde/notion.txt リスト2-4（取得日 2026-12-15）", "sourceUrls": ["https://www.sapporo-chikagai.jp/shop/area/aurora", "https://www.sapporo-chikagai.jp/floorguide/aurora", "https://www.sapporo-chikagai.jp/shop/area/pole", "https://www.sapporo-chikagai.jp/floorguide/pole?activemap=no109", "https://cocono-susukino.jp/shop/floor/100", "https://www.sapporo-chikamichi.jp/"], "orderBasis": "official-list-order", "geographicOrderConfirmed": false, "orderNote": "各区画内の並びは公式エリア別一覧の掲載順（さっぽろ地下街は五十音順、ココノは公式フロアガイド掲載順）であり、通路沿いの地理的順番ではない。公式フロアガイドは地図表示のためテキスト取得では並び順を確定できなかった。区画自体の順序のみ方向順（オーロラ西→東、ポール北→南）。", "signText": "店名そのまま（読み仮名・英字含む公式表記）。5か国語訳は付けない。", "counts": {"chikaho": 0, "aurora": 63, "pole": 73, "cocono": 24, "total": 160}, "notes": ["ATM・宝くじ・催事店舗（ポール36番 WWS）を含む公式掲載件数", "チ・カ・ホ本体は常設店舗の公式一覧なし（0件）"]}, "zones": [{"id": "chikaho", "name": "チ・カ・ホ", "direction": "北→南", "shops": []}, {"id": "aurora", "name": "オーロラタウン", "direction": "西→東", "extent": "大通西1〜3丁目・延長約312m", "shops": [{"index": 1, "name": "ILC（アイエルシー）"}, {"index": 2, "name": "as know as de base（アズ ノゥ アズ ドゥ バズ）"}, {"index": 3, "name": "Alphabet's alphabet（アルファベッツアルファベット）"}, {"index": 4, "name": "AMPHI / une nana cool（アンフィ / ウンナナクール）"}, {"index": 5, "name": "ヴィ・ド・フランス"}, {"index": 6, "name": "auショップオーロラ"}, {"index": 7, "name": "OSMOSIS（オズモーシス）"}, {"index": 8, "name": "おにぎりのありんこ オーロラタウン店"}, {"index": 9, "name": "OFUON／MK MICHEL KLEIN（オフオン／エムケーミッシェルクラン）"}, {"index": 10, "name": "ORIHICAさっぽろ地下街オーロラタウン店"}, {"index": 11, "name": "オーロラタウン宝くじ売場"}, {"index": 12, "name": "菓子 ろんど"}, {"index": 13, "name": "CAFÉ de CRIÉ（カフェ・ド・クリエ） 札幌オーロラタウン店"}, {"index": 14, "name": "粥餐庁（かゆさんちん）"}, {"index": 15, "name": "咖喱＆カレーパン 天馬"}, {"index": 16, "name": "きたキッチン"}, {"index": 17, "name": "キャトル・セゾン"}, {"index": 18, "name": "QBハウス"}, {"index": 19, "name": "Quark（クォーク）"}, {"index": 20, "name": "GRAPEFRUIT MOON（グレープフルーツムーン）"}, {"index": 21, "name": "Kent Ave.（ケントアヴェニュー）"}, {"index": 22, "name": "コクミン ドラッグ"}, {"index": 23, "name": "コクミン 札幌オーロラ店"}, {"index": 24, "name": "コミュニケーションスペース（札幌商工会議所）"}, {"index": 25, "name": "札幌革職人館"}, {"index": 26, "name": "札幌わしたショップ"}, {"index": 27, "name": "SHOO・LA・RUE（シューラルー）"}, {"index": 28, "name": "gigot（ジゴ）"}, {"index": 29, "name": "Jalan Sriwijaya/G.H.BASS/Paraboot札幌店"}, {"index": 30, "name": "JUPITER（ジュピター）札幌オーロラタウン店"}, {"index": 31, "name": "STONE MARKET（ストーンマーケット） 札幌オーロラタウン店"}, {"index": 32, "name": "3COINS OOOPS!（スリーコインズ ウープス）"}, {"index": 33, "name": "そばとお酒 八雲"}, {"index": 34, "name": "TULLY'S COFFEE ＆TEA（タリーズコーヒー アンドティー）"}, {"index": 35, "name": "tutuanna（チュチュアンナ）"}, {"index": 36, "name": "tumugu（つむぐ）工房"}, {"index": 37, "name": "Té chichi / Lugnoncure（テチチ / ルノンキュール)"}, {"index": 38, "name": "とんかつ新宿さぼてんデリカ"}, {"index": 39, "name": "Dr.stretch（ドクターストレッチ）"}, {"index": 40, "name": "NATURAL BEAUTY BASIC（ナチュラルビューティーベーシック）"}, {"index": 41, "name": "Nature（ナチュール）"}, {"index": 42, "name": "NEMIKA 札幌店"}, {"index": 43, "name": "農家の息子"}, {"index": 44, "name": "パウダーパレット オーロラタウン店"}, {"index": 45, "name": "富士メガネ オーロラタウン店"}, {"index": 46, "name": "flatand due（フラッタンド ドゥーエ）"}, {"index": 47, "name": "ヘルシー ネイルサロン マリアール"}, {"index": 48, "name": "b.c.ミネットｂｙワコール（ベーセーミネット）"}, {"index": 49, "name": "ほけんの窓口 札幌大通店"}, {"index": 50, "name": "北海道銀行ATMコーナー"}, {"index": 51, "name": "POLA THE BEAUTY（ポーラザビューティー） オーロラタウン店"}, {"index": 52, "name": "マクドナルド オーロラタウン店"}, {"index": 53, "name": "三菱ＵＦＪ銀行 ＡＴＭコーナー"}, {"index": 54, "name": "MUJIcom（ムジコム）さっぽろ地下街オーロラタウン"}, {"index": 55, "name": "UCC CAFE PLAZA"}, {"index": 56, "name": "洋麺屋五右衛門"}, {"index": 57, "name": "吉野家×はなまるうどん 札幌オーロラタウン店"}, {"index": 58, "name": "Raffine（ラフィネ）札幌地下街オーロラタウン店"}, {"index": 59, "name": "REGAL SHOES（リーガルシューズ）"}, {"index": 60, "name": "LUPICIA（ルピシア）"}, {"index": 61, "name": "ローソン 札幌オーロラタウン店"}, {"index": 62, "name": "私の部屋"}, {"index": 63, "name": "ワールドカレンシーショップ 札幌店"}]}, {"id": "pole", "name": "ポールタウン", "direction": "北→南", "extent": "大通→すすきの・延長約400m", "shops": [{"index": 1, "name": "アシックスウォーキング"}, {"index": 2, "name": "Atsugi（アツギ）"}, {"index": 3, "name": "atelier haruka（アトリエはるか）"}, {"index": 4, "name": "an-zu（アンズ）"}, {"index": 5, "name": "＆Candy.r（アンドキャンディアール）"}, {"index": 6, "name": "urnis/C（アーニスシー）"}, {"index": 7, "name": "VIBRAND Sparkl（ヴァイブランドスパークル）"}, {"index": 8, "name": "ヴァンクールMAKI"}, {"index": 9, "name": "HTBコーナー"}, {"index": 10, "name": "果汁工房果琳"}, {"index": 11, "name": "cassetto Plus（カセットプラス）"}, {"index": 12, "name": "可否茶館"}, {"index": 13, "name": "CAFE工房 MISUZU"}, {"index": 14, "name": "カフェ・バザール"}, {"index": 15, "name": "GALA（ガーラ）"}, {"index": 16, "name": "KINOTOYA BAKE（キノトヤ ベイク）ポールタウン店"}, {"index": 17, "name": "きものやまと"}, {"index": 18, "name": "牛たん焼き仙台辺見 札幌ポールタウン店"}, {"index": 19, "name": "クィールサックスバーさっぽろ地下街店"}, {"index": 20, "name": "靴下屋なかの"}, {"index": 21, "name": "クリスピー・クリーム・ドーナツ"}, {"index": 22, "name": "COSMETICS SHIMOZUMA（コスメチック シモヅマ）"}, {"index": 23, "name": "COMME CA ISM(コムサイズム)"}, {"index": 24, "name": "SAPPOROギフトショップ ようこそ"}, {"index": 25, "name": "SATELLITE（サテライト）"}, {"index": 26, "name": "SM2 ehkä söpö（サマンサモスモスエヘカソポ）"}, {"index": 27, "name": "サーティワンアイスクリーム 札幌ポールタウン店"}, {"index": 28, "name": "シューズショップIWAI"}, {"index": 29, "name": "ジュアン"}, {"index": 30, "name": "JUPITER（ジュピター）札幌ポールタウン店"}, {"index": 31, "name": "すき家"}, {"index": 32, "name": "STONE MARKET（ストーンマーケット） 札幌ポールタウン店"}, {"index": 33, "name": "3COINS（スリーコインズ）"}, {"index": 34, "name": "生活の木"}, {"index": 35, "name": "セブン銀行ATM"}, {"index": 36, "name": "【催事店舗】WWS（ダブリューダブリューエス）"}, {"index": 37, "name": "CHARLES & KEITH（チャールズ＆キース）"}, {"index": 38, "name": "てもみん札幌地下街ポールタウン店"}, {"index": 39, "name": "富澤商店 札幌ポールタウン店"}, {"index": 40, "name": "とんかつ和幸"}, {"index": 41, "name": "TOKYO SHIRTS（東京シャツ）"}, {"index": 42, "name": "Dr.Martens（ドクターマーチン）SAPPORO"}, {"index": 43, "name": "DREAM DOLCE札幌ポールタウン店"}, {"index": 44, "name": "NATURAL KITCHEN and select（ナチュラルキッチン アンドセレクト）"}, {"index": 45, "name": "natural couture（ナチュラルクチュール）"}, {"index": 46, "name": "ハッシュパピー"}, {"index": 47, "name": "Heartdance（ハートダンス）"}, {"index": 48, "name": "HABA（ハーバー）"}, {"index": 49, "name": "Bánh mì Saigon Fresh（バインミーサイゴンフレッシュ）ポールタウン店"}, {"index": 50, "name": "FONTAINE COUTURE（フォンテーヌクチュール）"}, {"index": 51, "name": "FUJIMEGANE KIDS COLLECTION（フジメガネ キッズコレクション）"}, {"index": 52, "name": "BRADELIS New York（ブラデリスニューヨーク）"}, {"index": 53, "name": "PRONTO（プロント）"}, {"index": 54, "name": "ペンギンベーカリーCoco（ココ）"}, {"index": 55, "name": "北海道銀行ATMコーナー"}, {"index": 56, "name": "ポールタウン宝くじ売場"}, {"index": 57, "name": "Marché de Bleuet plus（マルシェドブルーエプリュス）"}, {"index": 58, "name": "Mark工房 byUNIFORUM"}, {"index": 59, "name": "MISTER MINIT（ミスターミニット）"}, {"index": 60, "name": "Maison de FLEUR（メゾンドフルール）"}, {"index": 61, "name": "楽天モバイル"}, {"index": 62, "name": "Raffine（ラフィネ）札幌地下街ポールタウン店"}, {"index": 63, "name": "Laline（ラリン）"}, {"index": 64, "name": "リサイクル着物 和ものや傳（でん）"}, {"index": 65, "name": "LUDIC PARK PALEMO STORE（ルディックパークパレモストア）"}, {"index": 66, "name": "Lumiere（ルミエル）"}, {"index": 67, "name": "ルーハシモト ポールタウン店"}, {"index": 68, "name": "L'OCCITANE（ロクシタン） さっぽろポールタウン店"}, {"index": 69, "name": "ROSHIE（ロシエ）"}, {"index": 70, "name": "ROPÉ PICNIC（ロペピクニック）"}, {"index": 71, "name": "ローソン 札幌ポールタウン店"}, {"index": 72, "name": "WACOAL minette（ワコールミネット）"}, {"index": 73, "name": "one after another NICE CLAUP（ワンアフターアナザー ナイスクラップ）"}]}, {"id": "cocono", "name": "ココノ ススキノ地下", "direction": "すすきの駅接続", "shops": [{"index": 1, "name": "スターバックスコーヒー", "floor": "B1F"}, {"index": 2, "name": "北海道四季マルシェ", "floor": "B1F"}, {"index": 3, "name": "ワインの円山屋", "floor": "B1F"}, {"index": 4, "name": "The Smoke Shop", "floor": "B1F"}, {"index": 5, "name": "根本酒店", "floor": "B1F"}, {"index": 6, "name": "すすきのえーるSTAND", "floor": "B1F"}, {"index": 7, "name": "エルムの山麓", "floor": "B1F"}, {"index": 8, "name": "SHIN MART", "floor": "B1F"}, {"index": 9, "name": "米粉のバウムクーヘン ring ring", "floor": "B1F"}, {"index": 10, "name": "DONGURI", "floor": "B1F"}, {"index": 11, "name": "青山フラワーマーケット", "floor": "B1F"}, {"index": 12, "name": "Fruitscake Factory", "floor": "B1F"}, {"index": 13, "name": "小樽なると屋", "floor": "B1F"}, {"index": 14, "name": "大地ノ青果店 buon appetito", "floor": "B1F"}, {"index": 15, "name": "お菜屋 ふく亭", "floor": "B1F"}, {"index": 16, "name": "回転寿司 根室花まる", "floor": "B1F"}, {"index": 17, "name": "Patisserie Frères", "floor": "B1F"}, {"index": 18, "name": "The TEA", "floor": "B1F"}, {"index": 19, "name": "SUN MILK JAPAN", "floor": "B1F"}, {"index": 20, "name": "PERFECT BEER KITCHEN パーフェクトビアキッチン", "floor": "B1F"}, {"index": 21, "name": "鰻の成瀬", "floor": "B1F"}, {"index": 22, "name": "TANUKIの星", "floor": "B1F"}, {"index": 23, "name": "魚のネムロふくはら", "floor": "B1F"}, {"index": 24, "name": "ダイイチ（スーパーマーケット）", "floor": "B2F"}]}]};

// Default centrelines in the underground.js local frame, from its N nodes
// after ugRemap(): odori [100,-176.5], aurora3 [221,-173.9],
// aurora2 [320,-173.9], aurora1 [413.5,-173.8]; nan1 [100,-5.5],
// nan2 [100,123.5], tanuki [100,188.5], nan3 [100,252.5],
// susukino [104,369.5]. Cocono has no node in underground.js: its segment
// is a schematic placeholder south-east of the susukino node - override it
// via opts.passages.cocono once the real B1 outline is drawn. B2F (1 shop)
// is placed on the same segment one floor deeper (depth-5).
var PASSAGES = {
  aurora: [[100, -176.5], [221, -173.9], [320, -173.9], [413.5, -173.8]],
  pole: [[100, -176.5], [100, -5.5], [100, 123.5], [100, 188.5], [100, 252.5], [104, 369.5]],
  cocono: [[104, 369.5], [150, 388], [192, 402]]
};
// Zone accents: SEG_COLOR in underground.js (aurora / pole); cocono has no
// segment colour there, so a neutral gold is used.
var ZONE_ACCENT = { aurora: 0xf09a2e, pole: 0x35b56a, cocono: 0xc8a45c, chikaho: 0x19b8a6 };
// Muted shop-body palette (deterministic per name, no brand colours claimed).
var BODY_COLORS = [0xd8cfc0, 0xc9d2d8, 0xe3d5c8, 0xcfd8cc, 0xdccfd4, 0xd3d8e2, 0xe6e0d4, 0xcac2b4];

function hashName(s) {
  var h = 0;
  for (var i = 0; i < s.length; i++) h = ((h * 31) + s.charCodeAt(i)) >>> 0;
  return h;
}

// Point + tangent at arc length s along a polyline.
function pointAt(pts, lens, total, s) {
  s = Math.max(0, Math.min(total, s));
  var i = 1;
  while (i < lens.length - 1 && lens[i] < s) i++;
  var segLen = lens[i] - lens[i - 1] || 1;
  var f = (s - lens[i - 1]) / segLen;
  var a = pts[i - 1], b = pts[i];
  var dx = b[0] - a[0], dz = b[1] - a[1], ln = Math.hypot(dx, dz) || 1;
  return { x: a[0] + dx * f, z: a[1] + dz * f, tx: dx / ln, tz: dz / ln };
}

// Pure placement: shops alternate sides along their zone centreline, in
// official-list order, evenly spaced. Returns one record per shop.
function computePlacements(opts) {
  opts = opts || {};
  var depth = opts.depth === undefined ? -8 : opts.depth;
  var faceOffset = opts.faceOffset === undefined ? 9.5 : opts.faceOffset;
  var maxFrontage = opts.maxFrontage === undefined ? 9 : opts.maxFrontage;
  var passages = Object.assign({}, PASSAGES, opts.passages || {});
  var wanted = opts.zones || ['aurora', 'pole', 'cocono'];
  var out = [];
  DATA.zones.forEach(function (zone) {
    if (wanted.indexOf(zone.id) < 0 || !zone.shops.length) return;
    var pts = passages[zone.id];
    if (!pts || pts.length < 2) return;
    var lens = [0];
    for (var i = 1; i < pts.length; i++) {
      lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    var total = lens[lens.length - 1];
    // B1F shops share the passage; a B2F shop gets the same segment deeper.
    var floors = {};
    zone.shops.forEach(function (s) { (floors[s.floor || 'B1F'] = floors[s.floor || 'B1F'] || []).push(s); });
    Object.keys(floors).forEach(function (floor) {
      var shops = floors[floor];
      var perSide = Math.ceil(shops.length / 2);
      var pitch = total / perSide;
      var frontage = Math.min(maxFrontage, pitch * 0.92);
      shops.forEach(function (shop, k) {
        var side = (k % 2 === 0) ? 1 : -1;              // alternate sides
        var slot = Math.floor(k / 2);
        var s = (slot + 0.5) * pitch;                   // arc length along passage
        var p = pointAt(pts, lens, total, s);
        var nx = -p.tz * side, nz = p.tx * side;        // normal toward this side
        out.push({
          zone: zone.id, zoneName: zone.name, index: shop.index, name: shop.name,
          floor: floor, side: side, arc: s,
          // centre of the shop face, on the passage wall line
          faceX: p.x + nx * faceOffset, faceZ: p.z + nz * faceOffset,
          // facing back into the passage (sign plane rotation.y)
          rotY: Math.atan2(-nx, -nz),
          frontage: frontage,
          y: depth + (floor === 'B2F' ? -5 : 0),
          orderBasis: 'official-list-order',
          geographicOrderConfirmed: false
        });
      });
    });
  });
  return out;
}

// Same recipe as signTexture() in underground.js, plus a thin zone-accent
// bar along the bottom. Cached by text+colours.
var signTexCache = {};
function makeSignTexture(THREE, text, bg, fg, accentCss) {
  var key = text + '|' + bg + '|' + fg + '|' + accentCss;
  if (signTexCache[key]) return signTexCache[key];
  var cv = document.createElement('canvas'); cv.width = 512; cv.height = 96;
  var g = cv.getContext('2d'); g.scale(0.5, 0.5);
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 192);
  g.fillStyle = accentCss; g.fillRect(0, 172, 1024, 20);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  var fs = 92; g.font = '700 ' + fs + 'px sans-serif';
  while (g.measureText(text).width > 950 && fs > 20) { fs -= 4; g.font = '700 ' + fs + 'px sans-serif'; }
  g.fillText(text, 512, 88);
  var tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4;
  signTexCache[key] = tex;
  return tex;
}

function build(THREE, opts) {
  opts = opts || {};
  var height = opts.height === undefined ? 3.4 : opts.height;
  var bodyDepth = 3.5; // was 6: backs poked 15.5m from passage centre
  var placements = computePlacements(opts);
  var group = new THREE.Group();
  group.name = 'sqj-shop-fronts';
  group.userData = {
    shopFronts: true, count: placements.length,
    orderBasis: 'official-list-order', geographicOrderConfirmed: false
  };
  var unitBox = new THREE.BoxGeometry(1, 1, 1);
  var unitPlane = new THREE.PlaneGeometry(1, 1);
  var bodyMats = BODY_COLORS.map(function (c) {
    // emissive lift: plain Lambert sides went near-black under the
    // host hemi+sun rig (checked in headless render, list6)
    return new THREE.MeshLambertMaterial({ color: c, transparent: true,
      opacity: 0.96, emissive: c, emissiveIntensity: 0.38 });
  });
  var glassMat = new THREE.MeshBasicMaterial({
    color: 0x9fc4d8, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide
  });
  var trimMats = {};
  Object.keys(ZONE_ACCENT).forEach(function (z) {
    trimMats[z] = new THREE.MeshBasicMaterial({ color: ZONE_ACCENT[z], transparent: true, opacity: 0.9 });
  });

  placements.forEach(function (p) {
    var shop = new THREE.Group();
    shop.name = p.zone + '-' + p.index;
    shop.userData = {
      shopFront: true, zone: p.zone, index: p.index, name: p.name, floor: p.floor,
      orderBasis: p.orderBasis, geographicOrderConfirmed: false
    };
    // Local axes of the shop group: +z faces the passage, x runs along it.
    shop.position.set(p.faceX, p.y, p.faceZ);
    shop.rotation.y = p.rotY;

    var body = new THREE.Mesh(unitBox, bodyMats[hashName(p.name) % bodyMats.length]);
    body.scale.set(p.frontage, height, bodyDepth);
    body.position.set(0, height / 2, -bodyDepth / 2);
    body.renderOrder = 7;
    shop.add(body);

    var glass = new THREE.Mesh(unitPlane, glassMat);
    glass.scale.set(p.frontage * 0.92, height * 0.52, 1);
    glass.position.set(0, height * 0.34, 0.06);
    glass.renderOrder = 8;
    shop.add(glass);

    var trim = new THREE.Mesh(unitBox, trimMats[p.zone] || trimMats.cocono);
    trim.scale.set(p.frontage, 0.18, 0.16);
    trim.position.set(0, height - 0.09, 0.04);
    trim.renderOrder = 8;
    shop.add(trim);

    if (opts.signs !== false) {
      var tex = opts.signTexture
        ? opts.signTexture(p.name, '#f4efe4', '#1c2733')
        : makeSignTexture(THREE, p.name, '#f4efe4', '#1c2733',
            '#' + (ZONE_ACCENT[p.zone] || ZONE_ACCENT.cocono).toString(16).padStart(6, '0'));
      var sign = new THREE.Mesh(unitPlane, new THREE.MeshBasicMaterial({
        map: tex, transparent: true, depthWrite: false, side: THREE.FrontSide
      }));
      var signH = Math.min(0.95, p.frontage * 96 / 512 * 1.6);
      sign.scale.set(p.frontage * 0.96, signH, 1);
      sign.position.set(0, height - signH / 2 - 0.22, 0.08);
      sign.renderOrder = 9;
      shop.add(sign);
    }
    group.add(shop);
  });
  return group;
}

var api = {
  data: DATA,
  passages: PASSAGES,
  zoneAccent: ZONE_ACCENT,
  computePlacements: computePlacements,
  build: build
};
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.SQJ_SHOP_FRONTS = api;
})(typeof window !== 'undefined' ? window : this);

// ---- UG_PARTS registration (list6 wrapper) ----
if (typeof window !== 'undefined') {
  window.UG_PARTS = window.UG_PARTS || {};
  window.UG_PARTS['shop-fronts'] = { id: 'shop-fronts', title: '店先160件（オーロラ63/ポール73/ココノ24）',
    build: function (grp, c) { c = c || {};
      var g = window.SQJ_SHOP_FRONTS.build(window.THREE, {
        depth: (c.floorY !== undefined ? c.floorY : -8),
        zones: c.zones, passages: c.passages, faceOffset: c.faceOffset,
        signTexture: c.signTexture });
      grp.add(g); return g; } };
}
