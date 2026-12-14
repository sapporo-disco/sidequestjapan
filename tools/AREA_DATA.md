# 地下・駅のエリアデータ形式（試作 → 札幌駅全体・1階・北口へ広げる前提）

アニキの方針（2026-12-14）: チ・カ・ホ → 出口・直結施設・改札 → 札幌駅の地下全体 → 札幌駅1階全体 → 北口。
後から足すのは「データファイルを1つ増やすだけ」にする。エリア固有の値を underground.js に手で書かない。

## 置き場所
- `dist/underground/areas/<area>.json` 1エリア1ファイル（例 chikaho.json, sapporo-sta-b1.json, sapporo-sta-1f.json, sapporo-north.json）
- `tools/check_areas.js` で形式・出典・重なりを検査（check_all に追加予定）

## 座標
- すべて **緯度経度**（WGS84, 小数6桁）で書く。画面の座標系（ローカル/ワールド, 回転 0.184）には読み込み時に変換する。
  → 北口や1階を足しても座標系の手直しが要らない。
- 高さは `level`（階）と `z`（その階の床からの m）。B1=-1, 1F=0, B2=-2。階の床の高さは `floors` に1回だけ書く。

## 中身（全項目に `src` = 出典。公式図のファイル名とページ、または「未確認」）
```json
{
  "area": "chikaho",
  "floors": [{"level": -1, "floorY": -8, "ceil": 4.6}],
  "passages": [
    {"id": "chikaho-main", "level": -1, "style": "chikaho",
     "line": [[43.0662,141.3508],[43.0605,141.3518]],
     "width": [20,20],           // 各点の全幅 m（狭い・広いを点ごとに）
     "src": "十街区MAP p1"}
  ],
  "exits": [
    {"code": "C9", "num": "9", "level": -1, "kind": "stairs|escalator|elevator",
     "bottom": [43.0,141.0], "top": [43.0,141.0],   // 階段の下と上 → 向きはここから計算
     "corner": "北1条西3丁目 北西角", "toward": "時計台・市役所",
     "src": "十街区MAP p1 / OSM way 123"}
  ],
  "gates": [
    {"station": "odori", "name": "南北線 中央改札", "level": -1,
     "at": [43.0,141.0], "facing": [43.0,141.0], "count": 6,
     "wide": 1, "fareAdjust": true, "src": "大通駅構内図 2026"}
  ],
  "facilities": [
    {"name": "ミレド", "bldg": "大同生命札幌ビル", "level": -1,
     "door": [43.0,141.0], "via": "チ・カ・ホ 1番", "src": "公式フロアガイド B1"}
  ],
  "landmarks": [
    {"name": "待ち合わせの目印（実名）", "kind": "pillar|plaza|signage", "level": -1,
     "at": [43.0,141.0], "size": [2,2,4.6], "src": "公式/報道 URL"}
  ]
}
```

## ルール
- `src` が無い要素は描かない。「未確認」の要素は描かずに一覧に出す。
- 写真は貼らない（色・形・配置の資料としてだけ使う）。
- 出口の「上で左右どちら」は `bottom→top` の向きと、地上の行き先の向きから計算する（手で left/right を書かない）。
