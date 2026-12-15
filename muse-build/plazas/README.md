# C. 目印の広場3つ — 3D部品

Side Quest Japan 地下3D試作ページ（/ja/underground-real/、ug-real）へ入れるための
広場部品。実写写真は使わず、形と色と canvas 文字だけ。

| ファイル | 場所 | 関数 | 目印 |
|---|---|---|---|
| `plaza-kitasan.js` | チ・カ・ホ北3条交差点広場「キタサン HIROBA」 | `buildPlazaKitasan(grp, c)` | 東側の大型ビジョン、催し案内、バスnavi、天窓、ルーバー天井 |
| `plaza-odori-meeting.js` | 大通の待ち合わせ広場 | `buildPlazaOdoriMeeting(grp, c)` | 黄色い HILOSHI 塔（3.5×2m LED・7文字パネル）、小鳥の広場ガラスケージ |
| `plaza-susukino.js` | すすきの駅前広場 | `buildPlazaSusukino(grp, c)` | ガラス扉の列＋赤文字 POLE TOWN、黒地黄文字の吊看板、白い格子光天井 |
| `test-parts.js` | 単体検証（Node） | — | メッシュ数・bbox・NaN・renderOrder |

## 座標と作法（合わせた先）

ローカル repo は古い（git HEAD は v163、NOTES.md は v172 まで）。
`dist/underground/ug-real.js` はローカルに無く、試作ページは v13/v181 まで
公開済みと Notion にある。なので部品の作法は既存 `dist/underground/underground.js`
の地下部品（`buildChikahoPlazas` / `buildPoleTown` / `buildOdoriDome`）に合わせた。
ug-real 側の実作法と食い違う場合は、そちらに合わせて直すこと。

- 関数形：`buildX(grp, c)`。`grp` は THREE.Group、`c` は任意の文脈。
戻り値は作ったサブグループ。
- `c.cx / c.cz` 広場中心の世界座標、`c.floorY` 床の高さ（既定 `DEPTH`=-8）、
`c.rotY` 全体の向き。部品内部は「床 y=0、+x=東、+z=南」のローカル座標。
- `c.cMat / c.canvasTex / c.L3` に underground.js の同名関数を渡すとそれを使う
（cMat 経由なら通路のフェードに乗る）。渡さなければグローバルを探し、
無ければ通常の不透明 MeshBasicMaterial で描く（単体確認用）。
- マテリアルは既存部品と同じ MeshBasicMaterial + `depthWrite:false`、
renderOrder は床8 / 物9 / ガラス10 / 看板11。
- 天井高は既存模型の 4.6m（`buildCorridor` の `ceilY=DEPTH+4.6`）。
- 既定の中心座標は既存ノード表 `N` から：北3条 (100,-500)、
HILOSHI は南1条 (100,65)、すすきの (104,366)。
※北3条の z は `CHIKAHO_PLAZAS` が `ugZ()` で変換する前の値。
組み込む側で変換後の z を `c.cz` に渡すこと。

## 組み込みメモ

- 既存 `buildChikahoPlazas` は北3条を「event」扱いで白テントのブースを描いている。
本部品を入れるなら北3条だけそちらを止めるか、置き換える。
- 既存 `buildPoleTown` は両端ゲートを橙文字 POLE TOWN 帯＋ガラスで描いている。
本部品（すすきの）は南端ゲートと重なる。南端はどちらか一方にすること。
文字色は報告（赤）と既存模型（橙）で食い違う — 下の未確認参照。
- 大通部品は HILOSHI（三越前・ポールタウン入口）と小鳥の広場（オーロラタウン）が
別々の地下街にあるため、実配置では `c.only:'hiloshi'` / `c.only:'kotori'` で
分けて置くのが正しい。両方置く既定は単体確認用の模式配置（ケージは東へ16m）。
- 床板は既存通路の床（y=DEPTH+0.2 付近）と重なる高さに置いてある。
ちらつく場合は組み込み側で ±0.02 調整すること。
- 人物（PERSON_TEX）は入れていない。必要なら既存部品と同じ置き方で足せる。

## 資料の根拠

`~/workspace/sqj-abcde/notion.txt` の
目印の広場の調べ物 と
リスト2-5 床と天井の材料・色。
出典URLは各ファイル冒頭コメントと上記報告にある。

## 未確認（推測で決めた所・要確認）

1. **北3条の床色が資料で食い違う**：公式パンフレットは中央=白・両脇=グレー、
写真記事は中央=濃い灰色・憩い側=薄茶。本部品は公式を採用し境界の弧だけ
写真記事から借りた。現地か写真で確定すること。
2. 北3条：大型ビジョンの実寸・下端高さ・向き（東側にあることだけ確認）、
天井高の公式数値、柱の本数・位置、催し案内板とバスnaviの正確な配置。
丸テーブル等の家具は「憩い空間の代表写真」で、北3条広場そのものの
近景とは断定されていない。
3. HILOSHI：塔の全体の高さ、画面下端の高さ、画面の向き
（ポールタウン側か三越側か）、7文字パネルが画面の上か下か。
画面寸法 3.5×2m と黄色・7パネル・時計撤去は確認済み。
4. 小鳥の広場：ケージの幅・奥行き・高さ、大通駅側入口からの距離、
通路の北側か南側か。レンガ下部・石材上面・緑の縦枠・青い屋根の
鳥小屋・止まり木は写真記事で確認済み。
5. すすきの：POLE TOWN の文字色（報告=赤、既存模型=橙）、ゲート幅・扉枚数、
吊看板の正確な位置、光天井の格子寸法、駅前広場の広さ、改札機の台数・位置。
COCONO 交通待合広場の内装は未確認のため作っていない（方向看板と
ベンチの模式のみ）。
6. ug-real.js 本体の作法（ローカルに無い）。組み込み時に要照合。

## 検証

```
node --check plaza-kitasan.js plaza-odori-meeting.js plaza-susukino.js
node test-parts.js
```

2026-12-15 実施：syntax 全て OK。test-parts は c付き/c無しの両方で
北3条 130 meshes / 20.0×4.7×30.4m、大通 76 / 33.0×4.6×16.0m
（hiloshi のみ 26、kotori のみ 50）、すすきの 54 / 20.0×4.6×26.5m、
NaN 0、renderOrder 欠け 0、ALL OK。
WebGL 実描画と見た目の確認はしていない（試作ページ側で要確認）。
