# Task D 店先160件（Side Quest Japan）

地下通路沿いに店先（筐体＋ガラス面＋看板）を並べる3D部品。写真は使わず、形と色と
Canvas看板文字だけで作る。看板の文字は店名そのまま（読み仮名・英字含む公式表記、
5か国語訳なし）。

## ファイル

- `shop-fronts.js` — 部品本体。店名データ160件を内蔵（`SQJ_SHOP_FRONTS.data`）。
- `shops-160.json` — 同じデータの分離版（内蔵版と完全一致を検証済み）。

## データの出所と件数

`~/workspace/sqj-abcde/notion.txt` の「リスト2-4 チ・カ・ホ〜ポールタウン／
オーロラタウン〜すすきの方面通路沿い店名」（取得日 2026-12-15）から機械抽出した。
手写しはしていない。

| 区画 | 件数 | 方向 |
|---|---|---|
| チ・カ・ホ本体 | 0（常設店舗の公式一覧なし） | 北→南 |
| オーロラタウン | 63 | 西→東（大通西1〜3丁目、延長約312m） |
| ポールタウン | 73（催事1件含む） | 北→南（大通→すすきの、延長約400m） |
| ココノ ススキノ地下 | 24（B1F 23＋B2F 1） | すすきの駅接続 |
| 合計 | 160（ATM・宝くじ・催事含む公式掲載件数） | |

出典URLは `shops-160.json` の `meta.sourceUrls` に入っている
（さっぽろ地下街公式エリア別一覧／フロアガイド、ココノ公式、チ・カ・ホ公式）。

## ⚠ 並び順は地理的順番ではない（順番未確認）

各区画内の並びは**公式一覧の掲載順**である。さっぽろ地下街のエリア別一覧は
五十音順で、通路沿いの地理的順番ではない。公式フロアガイドは地図表示のため、
テキスト取得では店舗の並び順を確定できなかった（ココノも公式フロアガイド掲載順で
地理的順番は未確認）。地理的に正しいのは区画の方向（オーロラ西→東、ポール北→南）
だけで、隣り合う店が実際に隣同士とは限らない。この部品の配置を「実際の並び」と
表示・説明しないこと。データ・配置レコード・各店グループの `userData` にも
`orderBasis: 'official-list-order'` / `geographicOrderConfirmed: false` を持たせてある。
フロアガイド地図から実順が取れたら、JSONの `shops` 配列を並べ替えるだけで反映できる。

## 座標系・作法（underground.js 準拠）

課題文の `dist/underground/ug-real.js` はリポジトリに存在せず、実体は
`~/workspace/sidequestjapan-repo/dist/underground/underground.js` だった。そちらの
作法に合わせた。

- 返る `THREE.Group` は underground.js の**ローカル座標系**（`ugApply()` 前、
  `N`/`EDGES` と同じ系、x=東m・z=南m、`DEPTH=-8`）。組み込みは
  `UGS.add(fronts)`、または `scene.add(ugApply(fronts))`。0.184rad の回転は
  `ugApply`/`UGS` 側で掛かるので、部品側では回さない。
- 既定の通路中心線は underground.js のノード（`ugRemap` 後）から取った:
  オーロラ odori→aurora3→aurora2→aurora1、ポール odori→nan1→nan2→tanuki→
  nan3→susukino。**ココノだけは underground.js にノードが無い**ため、
  susukino ノード南東への仮セグメント（模式配置）。実形状が描かれたら
  `opts.passages.cocono` で差し替える。B2Fの1件（ダイイチ）は同じセグメント上に
  1フロア深く（`depth-5`）置く。
- 通路帯は underground.js で幅17m（縁21m）なので、店の面は既定で中心線から
  ±9.5m。店は区画内で両側に交互配置し、間口は最大9m（`maxFrontage`）。
- 看板テクスチャは underground.js の `signTexture()` と同じ作り方
  （512×96 Canvas、`scale(0.5,0.5)`、700 sans-serif、収まるまで縮小、
  `CanvasTexture`、anisotropy=4、キャッシュ付き）＋下端に区画色の帯。
  区画色は `SEG_COLOR`（オーロラ `0xf09a2e`／ポール `0x35b56a`。ココノは
  対応色が無いので金 `0xc8a45c`）。
- 看板面は `MeshBasicMaterial({map, transparent, depthWrite:false})`・
  `renderOrder=9`、筐体は `MeshLambertMaterial`・`renderOrder=7`
  （underground.js の signPlane / lmBoxMesh と同じ）。
- 筐体色は店名ハッシュで決まる落ち着いた8色のパレット。ブランドカラーの
  主張はしていない。

## 使い方

```html
<script src="shop-fronts.js"></script>
<script>
  var fronts = SQJ_SHOP_FRONTS.build(THREE, { depth: DEPTH });
  UGS.add(fronts); // underground.js 内。外からなら scene.add(ugApply(fronts))
</script>
```

オプション: `depth`（既定 -8）、`zones`（既定 `['aurora','pole','cocono']`）、
`passages`（区画ごとの中心線差し替え）、`faceOffset`（9.5）、`height`（3.4）、
`maxFrontage`（9）、`signTexture`（ホスト側 `signTexture(text,bg,fg)` を渡すと
そのキャッシュを共用）、`signs:false`（筐体のみ）。

`SQJ_SHOP_FRONTS.computePlacements(opts)` は THREE/DOM 不要の純関数で、
配置レコード160件（区画・番号・店名・階・側・面の位置・向き・順番の根拠）を返す。
Node からは `require('./shop-fronts.js')` でも読める。

## 検証（実施済み）

- `node --check shop-fronts.js` … OK
- 内蔵データと `shops-160.json` の完全一致、件数 0/63/73/24=160、
  区画内の配置順＝公式一覧順、看板文字160件すべて店名そのまま、
  両側交互配置、B2Fは `y=-13`（depth-5）、THREEスタブで `build()` が
  160グループ×4メッシュ（筐体・ガラス・帯・看板）を生成 … すべて確認済み。
- ブラウザ実機での見た目確認は未実施（組み込み側で要確認。特に看板の可読性と、
  通路帯・駅ボックスとの重なり）。
