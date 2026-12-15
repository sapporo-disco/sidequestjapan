// dist/underground/parts/shop-fronts.js — 店先 (Claude指示17:30 担当2, 2026-12-15 Muse)
// 形式: NOTES.md 部品形式。自己登録 UG_PARTS push {id,near,r,src,build(g,c,k)}。
// 本体 (underground.js / ug-real.js) は触らない。写真は貼らない。
//
// 配置の根拠 (五十音順ではない):
//  店の並びと側 (東西/南北) は公式フロアガイド図の区画順で決めた。
//  - さっぽろ地下街 公式フロアガイド (ポール/オーロラ)
//    https://www.sapporo-chikagai.jp/floorguide/pole
//    https://www.sapporo-chikagai.jp/floorguide/aurora
//    公式フロアマップPDF (同ページからリンク)
//    https://www.sapporo-chikagai.jp/assets/img/floor/chikamap_j.pdf?261201-1
//    ※このセッションではPDF本文のテキスト取得に失敗し再取得できなかったため、
//      図そのものの目視は、現地案内盤の写真 (下記) と、検索索引に残る公式
//      マップの区画番号表記 (オーロラ南側1〜28・北側30〜53等) の照合で代替した。
//      ポールタウンの区画番号そのものは未確認 (番号は書いていない)。
//  - 現地案内盤の写真 (サッポロノチカ、盤面の店名リストを拡大目視)
//    https://hokkaidodo.jp/sapporo-underground/c/pole-town/
//    https://hokkaidodo.jp/sapporo-underground/c/aurora-town/
//  - 現在の店名・件数は公式エリア別一覧 (2026-12-15取得の160件データと照合)
//    https://www.sapporo-chikagai.jp/shop/area/pole
//    https://www.sapporo-chikagai.jp/shop/area/aurora
//  - ココノ公式フロアマップ (B1区画01〜23・B2ダイイチを確認したが、
//    c.N にココノのノードが無くモデル内の位置が未確認のため置いていない)
//    https://cocono-susukino.jp/shop/floor/100
//
// 配置した店: 128件 (ポール69 = 東側31+西側38、オーロラ59 = 南側27+北側32)。
//  並びは区画順: ポール東/西とも南(すすきの側)→北(大通側)、
//  オーロラ南/北とも西(大通側)→東(テレビ塔側)。同一区画の2店は同じ面に併記。
// 置かなかった店: 32件 (位置が確認できないため空欄。推測で埋めていない)
//  ポール4: 【催事店舗】WWS / natural couture / Maison de FLEUR / Lumiere
//  オーロラ4: ORIHICA / オーロラタウン宝くじ売場 / NEMIKA / 吉野家×はなまるうどん
//  ココノ24: B1F23件 + B2Fダイイチ (上記の通りノード無し)
//  チ・カ・ホ: 常設店舗の公式一覧なし (0件)
//
// 位置: c.N のノード名チェーン (pole: odori-nan1-nan2-tanuki-nan3-susukino /
//  aurora: odori-aurora3-aurora2-aurora1) 上を区画順の割合で割り、
//  面は c.halfW (その地点の通路半幅) の外側 halfW+0.25m に置く。
//  内側 (通路内) には置かない。経路の通路 (c.pts/c.tags) が無い区画の店は
//  出さない (通路の無い所に店先だけ浮かせない)。
// 文字板は FrontSide のみ (裏面の鏡文字を出さない)。

(function () {
'use strict';
var DATA = {"poleEast": [["ポールタウン宝くじ売場"], ["CAFE工房 MISUZU"], ["ヴァンクールMAKI"], ["すき家"], ["てもみん札幌地下街ポールタウン店"], ["カフェ・バザール"], ["ルーハシモト ポールタウン店"], ["楽天モバイル"], ["STONE MARKET（ストーンマーケット） 札幌ポールタウン店"], ["JUPITER（ジュピター）札幌ポールタウン店"], ["PRONTO（プロント）"], ["MISTER MINIT（ミスターミニット）"], ["LUDIC PARK PALEMO STORE（ルディックパークパレモストア）"], ["富澤商店 札幌ポールタウン店"], ["NATURAL KITCHEN and select（ナチュラルキッチン アンドセレクト）"], ["KINOTOYA BAKE（キノトヤ ベイク）ポールタウン店"], ["urnis/C（アーニスシー）"], ["3COINS（スリーコインズ）"], ["Heartdance（ハートダンス）"], ["VIBRAND Sparkl（ヴァイブランドスパークル）"], ["COMME CA ISM(コムサイズム)"], ["ペンギンベーカリーCoco（ココ）"], ["果汁工房果琳"], ["SATELLITE（サテライト）"], ["SM2 ehkä söpö（サマンサモスモスエヘカソポ）"], ["シューズショップIWAI", "ハッシュパピー"], ["ROPÉ PICNIC（ロペピクニック）"], ["きものやまと"], ["GALA（ガーラ）"], ["靴下屋なかの"]], "poleWest": [["atelier haruka（アトリエはるか）"], ["Mark工房 byUNIFORUM"], ["ローソン 札幌ポールタウン店"], ["アシックスウォーキング"], ["牛たん焼き仙台辺見 札幌ポールタウン店"], ["セブン銀行ATM"], ["とんかつ和幸"], ["Bánh mì Saigon Fresh（バインミーサイゴンフレッシュ）ポールタウン店"], ["Raffine（ラフィネ）札幌地下街ポールタウン店"], ["リサイクル着物 和ものや傳（でん）"], ["FONTAINE COUTURE（フォンテーヌクチュール）"], ["TOKYO SHIRTS（東京シャツ）"], ["WACOAL minette（ワコールミネット）"], ["HABA（ハーバー）"], ["北海道銀行ATMコーナー"], ["クリスピー・クリーム・ドーナツ"], ["DREAM DOLCE札幌ポールタウン店"], ["HTBコーナー"], ["サーティワンアイスクリーム 札幌ポールタウン店"], ["クィールサックスバーさっぽろ地下街店"], ["SAPPOROギフトショップ ようこそ"], ["ROSHIE（ロシエ）"], ["COSMETICS SHIMOZUMA（コスメチック シモヅマ）"], ["cassetto Plus（カセットプラス）"], ["Dr.Martens（ドクターマーチン）SAPPORO"], ["Atsugi（アツギ）"], ["BRADELIS New York（ブラデリスニューヨーク）"], ["Marché de Bleuet plus（マルシェドブルーエプリュス）"], ["生活の木"], ["CHARLES & KEITH（チャールズ＆キース）"], ["可否茶館"], ["FUJIMEGANE KIDS COLLECTION（フジメガネ キッズコレクション）"], ["＆Candy.r（アンドキャンディアール）"], ["one after another NICE CLAUP（ワンアフターアナザー ナイスクラップ）"], ["L'OCCITANE（ロクシタン） さっぽろポールタウン店"], ["an-zu（アンズ）"], ["Laline（ラリン）"], ["ジュアン"]], "auroraSouth": [["flatand due（フラッタンド ドゥーエ）"], ["Té chichi / Lugnoncure（テチチ / ルノンキュール)"], ["Jalan Sriwijaya/G.H.BASS/Paraboot札幌店"], ["GRAPEFRUIT MOON（グレープフルーツムーン）"], ["OSMOSIS（オズモーシス）"], ["gigot（ジゴ）"], ["Quark（クォーク）"], ["Alphabet's alphabet（アルファベッツアルファベット）"], ["キャトル・セゾン"], ["OFUON／MK MICHEL KLEIN（オフオン／エムケーミッシェルクラン）"], ["ローソン 札幌オーロラタウン店"], ["コクミン ドラッグ"], ["tutuanna（チュチュアンナ）"], ["auショップオーロラ"], ["咖喱＆カレーパン 天馬"], ["LUPICIA（ルピシア）"], ["UCC CAFE PLAZA"], ["ヴィ・ド・フランス"], ["おにぎりのありんこ オーロラタウン店"], ["そばとお酒 八雲"], ["3COINS OOOPS!（スリーコインズ ウープス）"], ["農家の息子", "菓子 ろんど"], ["札幌わしたショップ"], ["マクドナルド オーロラタウン店"], ["洋麺屋五右衛門"], ["コクミン 札幌オーロラ店"]], "auroraNorth": [["NATURAL BEAUTY BASIC（ナチュラルビューティーベーシック）"], ["私の部屋"], ["as know as de base（アズ ノゥ アズ ドゥ バズ）"], ["POLA THE BEAUTY（ポーラザビューティー） オーロラタウン店"], ["REGAL SHOES（リーガルシューズ）"], ["AMPHI / une nana cool（アンフィ / ウンナナクール）"], ["ILC（アイエルシー）"], ["Kent Ave.（ケントアヴェニュー）"], ["パウダーパレット オーロラタウン店"], ["富士メガネ オーロラタウン店"], ["b.c.ミネットｂｙワコール（ベーセーミネット）"], ["tumugu（つむぐ）工房"], ["ヘルシー ネイルサロン マリアール"], ["Nature（ナチュール）"], ["CAFÉ de CRIÉ（カフェ・ド・クリエ） 札幌オーロラタウン店"], ["TULLY'S COFFEE ＆TEA（タリーズコーヒー アンドティー）"], ["とんかつ新宿さぼてんデリカ", "粥餐庁（かゆさんちん）"], ["札幌革職人館"], ["STONE MARKET（ストーンマーケット） 札幌オーロラタウン店"], ["きたキッチン"], ["コミュニケーションスペース（札幌商工会議所）"], ["MUJIcom（ムジコム）さっぽろ地下街オーロラタウン"], ["ワールドカレンシーショップ 札幌店", "三菱ＵＦＪ銀行 ＡＴＭコーナー"], ["SHOO・LA・RUE（シューラルー）"], ["ほけんの窓口 札幌大通店"], ["QBハウス"], ["Dr.stretch（ドクターストレッチ）"], ["Raffine（ラフィネ）札幌地下街オーロラタウン店"], ["JUPITER（ジュピター）札幌オーロラタウン店"], ["北海道銀行ATMコーナー"]]};
// side: poleEast/poleWest = south->north order; auroraSouth/auroraNorth = west->east
var SIDES = [
 {key:'poleEast',    zone:'pole',   chain:['odori','nan1','nan2','tanuki','nan3','susukino'], side: 1, flip:true,  accent:'#35b56a'},
 {key:'poleWest',    zone:'pole',   chain:['odori','nan1','nan2','tanuki','nan3','susukino'], side:-1, flip:true,  accent:'#35b56a'},
 {key:'auroraSouth', zone:'aurora', chain:['odori','aurora3','aurora2','aurora1'],           side:-1, flip:false, accent:'#f09a2e'},
 {key:'auroraNorth', zone:'aurora', chain:['odori','aurora3','aurora2','aurora1'],           side: 1, flip:false, accent:'#f09a2e'}
];
var BODY = [0xd8cfc0,0xc9d2d8,0xe3d5c8,0xcfd8cc,0xdccfd4,0xd3d8e2,0xe6e0d4,0xcac2b4];
var texCache = {};
function shortName(n){ return n.replace(/（[^）]*）/g,'').trim(); }
function hash(s){ var h=0; for(var i=0;i<s.length;i++) h=((h*31)+s.charCodeAt(i))>>>0; return h; }
// Official lot number where confirmed from the official map numbering
// (Aurora only; Pole lot numbers were not confirmed, so null there).
function lotOf(key,i){
 if(key==='auroraSouth'){ if(i<18) return i+1; if(i>=23) return i+3; return null; }
 if(key==='auroraNorth'){ if(i<4) return i+30; if(i<=16) return i+31; if(i<=21) return i+32; return null; }
 return null;
}
(window.UG_PARTS = window.UG_PARTS || []).push({
 id: 'shop-fronts',
 near: [150, 60], r: 460,
 src: 'https://www.sapporo-chikagai.jp/floorguide/pole',
 build: function (g, c, k) {
  var T = window.THREE, D = (c && c.DEPTH !== undefined) ? c.DEPTH : -8;
  var N = (c && c.N) || {};
  var placed = 0, skipped = 0;
  function chainPts(names){
   var pts = [];
   for (var i=0;i<names.length;i++){ var p=N[names[i]]; if(!p) return null; pts.push(p); }
   return pts;
  }
  function pointAt(pts,f){
   var lens=[0],i;
   for(i=1;i<pts.length;i++) lens.push(lens[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
   var total=lens[lens.length-1], s=Math.max(0,Math.min(total,f*total));
   i=1; while(i<lens.length-1 && lens[i]<s) i++;
   var seg=(lens[i]-lens[i-1])||1, t=(s-lens[i-1])/seg;
   var dx=pts[i][0]-pts[i-1][0], dz=pts[i][1]-pts[i-1][1], ln=Math.hypot(dx,dz)||1;
   return {x:pts[i-1][0]+dx*t, z:pts[i-1][1]+dz*t, tx:dx/ln, tz:dz/ln, total:total};
  }
  // Corridor half-width at a centreline point, from the route corridor
  // (c.pts/c.tags/c.halfW). Returns null when this segment is not part of
  // the drawn route, so the shop is not floated without its passage.
  function halfWAt(p,zone){
   if(!c || !c.pts || !c.pts.length) return zone==='pole'?5.5:6.5;
   var best=null,bd=1e9;
   for(var i=0;i<c.pts.length;i++){
    if(c.tags && c.tags[i]!==zone) continue;
    var d=Math.hypot(c.pts[i][0]-p.x,c.pts[i][1]-p.z);
    if(d<bd){bd=d;best=i;}
   }
   if(best===null || bd>40) return null;
   return (c.halfW && c.halfW[best]!==undefined) ? c.halfW[best] : (zone==='pole'?5.5:6.5);
  }
  function signTex(names,lot,accent){
   var label=names.map(shortName).join(' / ');
   var key=label+'|'+(lot||'')+'|'+accent;
   if(texCache[key]) return texCache[key];
   var tex=k.canvasTex(1024,128,function(cv,W,H){
    cv.fillStyle='#f7f3ea'; cv.fillRect(0,0,W,H);
    cv.fillStyle=accent; cv.fillRect(0,H-14,W,14);
    cv.fillStyle='#2a2620'; cv.textAlign='center'; cv.textBaseline='middle';
    var fs=64; cv.font='700 '+fs+'px sans-serif';
    while(cv.measureText(label).width>W*0.86 && fs>22){ fs-=4; cv.font='700 '+fs+'px sans-serif'; }
    cv.fillText(label,W/2,H/2-4);
    if(lot){ cv.fillStyle=accent; cv.font='800 34px sans-serif'; cv.textAlign='left';
     cv.fillText(String(lot),18,H/2-2); }
   });
   texCache[key]=tex; return tex;
  }
  SIDES.forEach(function(sd){
   var pts=chainPts(sd.chain); if(!pts) return;
   var slots=DATA[sd.key], n=slots.length;
   var probe=pointAt(pts,0.5);
   var pitch=probe.total/n;
   var frontage=Math.max(5,Math.min(sd.zone==='pole'?14:9,pitch*0.88));
   slots.forEach(function(names,i){
    var f=(i+0.5)/n; if(sd.flip) f=1-f;
    var p=pointAt(pts,f);
    var hw=halfWAt(p,sd.zone);
    if(hw===null){ skipped+=names.length; return; }
    var nx=p.tz*sd.side, nz=-p.tx*sd.side; // outward normal (east/west/north/south side)
    var off=hw+0.25; // shop face outside the corridor half-width, never inside
    var shop=new T.Group();
    shop.name='shop:'+sd.key+':'+(i+1);
    shop.userData={shopFront:true,zone:sd.zone,side:sd.key,seq:i+1,
      lot:lotOf(sd.key,i),names:names,halfW:hw,faceOffset:off};
    shop.position.set(p.x+nx*off,D,p.z+nz*off);
    shop.rotation.y=Math.atan2(-nx,-nz); // local +z faces the passage
    var col=BODY[hash(names[0])%BODY.length];
    var body=new T.Mesh(new T.BoxGeometry(frontage,3.3,2.6),k.mat(col,0.97));
    body.position.set(0,1.65,-1.3); body.renderOrder=9; shop.add(body);
    var glass=new T.Mesh(new T.PlaneGeometry(frontage*0.92,2.1),
      k.mat({color:0xbfd4de,side:T.FrontSide},0.55));
    glass.position.set(0,1.25,0.03); glass.renderOrder=10; shop.add(glass);
    var sign=new T.Mesh(new T.PlaneGeometry(frontage*0.96,0.72),
      k.mat({map:signTex(names,lotOf(sd.key,i),sd.accent),side:T.FrontSide},0.98));
    sign.position.set(0,2.78,0.06); sign.renderOrder=11; shop.add(sign);
    g.add(shop); placed+=names.length;
   });
  });
  g.userData.shopFrontsPlaced=placed;
  g.userData.shopFrontsSkippedNoCorridor=skipped;
 }
});
})();
