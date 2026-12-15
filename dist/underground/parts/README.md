# dist/underground/parts/ — 試作ページ部品 (list6, 2026-12-15 Muse)

C 広場3・D 店先160・E 札幌駅1階を、旧 `muse-build/plazas|shop-fronts|sapporo-station-1f/`
からこの形へ移し、実描画で見つけた崩れを直したもの。本体JS
（underground.js / ug-real.js / 試作ページHTML）は触っていない。
旧フォルダは残してある（この部品が正。旧は消してよい）。

## 広場3つの作り直し（Claude指示17:30、2026-12-15 Muse担当1）

plaza-kitasan / plaza-odori-meeting / plaza-susukino を NOTES.md の形式
`(window.UG_PARTS=[]).push({id,near,r,src,build(g,c,k)})` に作り直し、
試作ページ index.html に script 3行を追加した。位置は c.N.k3 / c.N.nan1 /
c.N.susukino、壁までの距離は c.halfW（ノード最寄りルート点）で決め、
halfW の内側には何も置いていない（単体ハーネスで min|x-中心| が
halfW+0.12 以上を確認）。文字板は FrontSide 片面で通路から読める向き
（list6の鏡文字修正を維持）。根拠のない物は置いていない:
「待ち合わせ」文字・鳥の形・小鳥ケージ（距離/側が未確認）・HILOSHIの
通路中央の塊・床/天井/家具/ベンチ/改札機/COCONO看板は削除。
残した物と出典は各ファイル冒頭コメント参照。

## 形式（要Claude確認）

Claude指示17:08は「部品の作り方をNOTES.mdに書いた（試作ページ
/ja/underground-real/ に部品を足す）」だったが、2026-12-15 17:2xに
main（f6de68a）と muse-build（034e098）の NOTES.md を確認した範囲では
その節は無かった。なので各ファイルは自己登録型にした:

```html
<script src="/underground/parts/plaza-kitasan.js"></script>
<script>UG_PARTS['plaza-kitasan'].build(grp, {cx:100, cz:-500, floorY:-8});</script>
```

- `UG_PARTS[id] = {id, title, build(grp, c)}`。grp は THREE.Group、
  c は任意（cx/cz/floorY/rotY/cMat/canvasTex/L3、店先は zones/passages/
  faceOffset/signTexture、駅1階は scale/depth/signTexture）。
- 読み込むだけでは画面に出ない。組み込む側が呼ぶ。
- Claudeの形式が別なら、各ファイル冒頭・末尾の wrapper だけ差し替えればよい。
  従来のグローバル関数（buildPlazaKitasan 等 / SQJ_SHOP_FRONTS /
  buildSapporoStation1F）もそのまま残してあるので、雪まつり部品
  （snowfest-odori.js、buildSnowfestOdori 形式）と同じ呼び方もできる。

| ファイル | id | 中身 |
|---|---|---|
| plaza-kitasan.js | plaza-kitasan | チ・カ・ホ北3条 キタサン HIROBA（17:30形式・東壁際のみ） |
| plaza-odori-meeting.js | plaza-odori-meeting | 大通 HILOSHI壁際パネル（17:30形式。小鳥ケージ・鳥・待ち合わせ文字なし） |
| plaza-susukino.js | plaza-susukino | すすきの駅前 POLE TOWN（17:30形式・壁際の面のみ、通路を横切らない） |
| shop-fronts.js | shop-fronts | 店先160（オーロラ63/ポール73/ココノ24、順番は公式一覧順で地理順未確認） |
| sapporo-station-1f.js | sapporo-station-1f | JR札幌駅1階（概略配置、未確認物は省略列挙） |

## 実描画で見つけて直した崩れ（list6）

headless Chrome（swiftshader）で単体ハーネス描画、390x844 と 1280x800、
目線2方向＋俯瞰。実機iPhoneは未確認（390px幅で代替）。
プレビュー muse-build.sidequestjapan.pages.dev/ja/underground-real/ は
部品未統合のため、部品そのものはプレビューでは見えない（要統合）。

1. **看板の鏡文字（全C・E）**: 文字板が DoubleSide で、裏面の鏡文字が
   depthWrite:false のため正しい面の上に描かれていた（キタサン吊看板を
   南から、MITSUKOSHI、POLE TOWN帯を北から、HILOSHI画面、駅看板）。
   → 文字板は FrontSide のみにし、両面必要な物は表裏2枚にした
   （すすきの駅吊看板・ガラス扉・COCONO看板に裏面を追加）。
2. **ガラスが不透明（C小鳥ケージ・すすきの扉等）**: opacity指定が
   transparent:false で無効だった。→ 低opacity材は transparent:true。
   ケージ内の鳥・鳥小屋が見えるようになった。
3. キタサン: 吊看板 9x2.25m が天井4.6mを突き抜けていた → 7.2x1.8m。
   ルーバーの隙間から黒い虚空が見えた → 背後に天井スラブ。
   床の光の池が白飛び → 弱く小さく。カフェ家具・鉢が床板(y+0.2)に
   0.2m沈んでいた → 持ち上げ。催し案内板の裏が透けていた → 裏板。
4. 大通: HILOSHI塔の笠木が天井を0.04m超え → 下げた。
   小鳥の案内板の柱が看板に届いていなかった → 伸ばした。
5. すすきの: 吊看板(z=5.2)が南から見て POLE TOWN 帯を隠していた
   → z=9.0 へ。光天井テクスチャの repeat がホスト canvasTex 依存
   だった → wrap を明示。
6. 店先: 筐体の Lambert 側面が本体の照明（hemi+sun）でほぼ黒だった
   → emissive で持ち上げ。筐体奥行き6mで通路中心から15.5mまで
   突き出していた → 3.5m。区画色トリムの張り出しを縮小。
7. 札幌駅1階: コンコース2本の間と南側が虚空で、エスカレーター下端の
   乗り場が浮いていた → 改札内床・南ホール床（模式・schematic表示）を
   追加（エスカレーターの穴は切り欠き）。改札・みどりの窓口・
   エスカレーター看板が支柱なしで浮いていた → 支柱追加。

## 残る崩れ・未確認（直していない）

- 実機iPhone未確認。試作ページ本体への統合も未実施（本体JS不変のため）。
  統合時は cMat（depthTest:false のフェード材）経由で壁越しに見える
  可能性を要確認。単体描画では cMat 無しで確認した。
- キタサン北側・大通南壁の向こう等、部品の外は虚空（通路本体と
  合わせて初めて閉じる）。床板は y+0.2 前提で、本体床と重なる場合は
  ±0.02 調整が要る（旧README通り）。
- 店先: 店同士の隙間（ポールタウンは間口9m・ピッチ約14.8m）の向こうは
  虚空。本体の通路壁が後ろに来る前提。並び順は地理順未確認のまま。
  ココノ区画は模式セグメント、B2F 1件は床なしで1フロア下。
- 札幌駅1階: 全座標が概略。エスカレーターは暗い穴へ降りる形で、
  B1側の床・壁はこの部品に無い。改札機の台数・ロッカー位置等は
  未確認の模式のまま（ファイル内 SAPPORO_1F_OMITTED 参照）。
- 各部品の寸法・色の未確認点は各ファイル冒頭コメントと旧README
  （muse-build/plazas/README.md 等）に残してある。
