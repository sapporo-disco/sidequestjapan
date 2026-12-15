# Side Quest Japan リスト5分担（すすきの／バスセンター前／北1条／西2丁目）要約

対象25件（地下鉄すすきの駅5件＋地下鉄バスセンター前駅11件＝連絡口＋1〜10番＋北1条公共地下歩道8件＋西2丁目地下歩道1件）。元データ `~/workspace/sqj-fix1630/01-exits.json` の該当idと全件一致を確認（欠落・余分なし）。

**豊水すすきの駅は元データに無い。** 全169件のsegmentにも「豊水」を含む行にも該当なし（検索結果0件）。公式図自体は開いて目視した（下記）が、出力行は作っていない。

## 目視した公式図（ダウンロードして画像化）

- 札幌市交通局 すすきの駅構内図 p.1: https://www.city.sapporo.jp/documents/23641/n08sususkino20240202.pdf
- 札幌市交通局 バスセンター前駅構内図 p.1: https://www.city.sapporo.jp/documents/23641/basusenntaekikounaizu.pdf
- 札幌市交通局 豊水すすきの駅構内図 p.1: https://www.city.sapporo.jp/documents/23641/h09hosuisusukino.pdf
- 札幌市交通局 避難経路図: すすきの（2ページ）https://www.city.sapporo.jp/documents/57736/8susukino_2_1.pdf ／バスセンター前 https://www.city.sapporo.jp/documents/57736/10basusenntamae_1.pdf ／豊水すすきの https://www.city.sapporo.jp/documents/57736/9housuisusukino_1.pdf
  - 避難経路図は立体図で、すすきのは出口3・4、バスセンター前は出口6・7・9のみ明示。全出口の階段方向・EV/ES判定には使わず、構内図を主根拠にした。
- 国土交通省「各駐車場の概要」北一条地下駐車場 概略配置図 p.3（地下1階平面図＝公共地下歩道、方位記号あり）: https://www.mlit.go.jp/road/sisaku/parking/ope_mente/pdf3/1-2.pdf
- 北海道開発局 北一条地下駐車場 避難確保計画・浸水防止計画 p.13（資料3避難経路図、地下1階平面図）も目視したが、矢印は避難方向で階段上り切り方向は確定できなかった: https://www.hkd.mlit.go.jp/sp/douro_keikaku/ojk3ss0000003a5c-att/ojk3ss0000003jfa.pdf
- 西2丁目地下歩道: 札幌市公式資料PDF（検索で発見）は2026-12-15時点で公式URLが「ご指定のページは見つかりませんでした」となり図を目視できなかった。大通駅構内図 https://www.city.sapporo.jp/documents/23641/oodooriekikounaizu355.pdf p.1 も目視したが、西2丁目地下歩道1番出口自体の階段は描かれていない。よって階段・EV・ESとも「図で不明」。

## 方位の読み方（重要）

駅構内図2枚とも方位記号がないため、図中の地名表記で方位を固定してから階段内の白矢印を読んだ。各行の `stair_basis_ja` に明記した。

- すすきの: 図左=ポールタウン（北）、図上=南4条西3丁目、図下=南4条西4丁目 → 図左=北・図上=東・図下=西。
- バスセンター前: 図左=大通駅方面、図上=大通東・北1条東、図下=南1条東 → 図上=北・図右=東・図下=南・図左=西。
- 北1条: 図自体に方位記号（N=図上）あり。

## 結果一覧

| id | stair_side | EV | ES |
|---|---|---|---|
| susukino-sta-susukino-station01 | 北 | no | no |
| susukino-sta-susukino-station02 | 西 | no | no |
| susukino-sta-susukino-station03 | 西 | no | no |
| susukino-sta-susukino-station04 | 西 | yes | yes |
| susukino-sta-susukino-station05 | 西 | yes | no |
| bus-center-sta-bus-center-mae-station00（連絡口） | 図で不明 | no | yes |
| bus-center-sta-bus-center-mae-station01 | 南 | no | no |
| bus-center-sta-bus-center-mae-station02 | 北 | no | yes |
| bus-center-sta-bus-center-mae-station03 | 西 | no | no |
| bus-center-sta-bus-center-mae-station04 | 東 | no | no |
| bus-center-sta-bus-center-mae-station05 | 南 | no | no |
| bus-center-sta-bus-center-mae-station06 | 西 | no | no |
| bus-center-sta-bus-center-mae-station07 | 西 | yes | no |
| bus-center-sta-bus-center-mae-station08 | 北 | yes | no |
| bus-center-sta-bus-center-mae-station09 | 西 | yes | no |
| bus-center-sta-bus-center-mae-station10 | 東 | no | no |
| kita1jo-kita1jo-underground-walkway01〜08 | 全て図で不明 | 3番のみyes、他no | 全てno |
| nishi2-nishi2chome-underground-walkway01 | 図で不明 | 図で不明 | 図で不明 |

集計: 北3・東2・南2・西8・図で不明10（バスセンター連絡口1＋北1条8＋西2丁目1）。

## 注意点

- すすきの5番: 元データはEV=noだが、構内図では5番階段の図上側にEV記号とバリアフリールート破線があり、図判定はEV=yesとした。矢印自体は図になく、踏面線と開口位置で西と判定（根拠文に明記）。
- バスセンター前5番はUターンして南、9番は折れて西、10番は折れて東。出口の位置する側と上り切り方向が違うので注意。
- バスセンター連絡口は階段矢印が左右2本あり、地上側の向きは図で確定できず空欄。
- 北1条8件は出口位置・階段記号・EV記号（3番付近のみ）は読めるが、上り方向矢印と地上側開口が図にないため全件空欄。推定で埋めていない。
- `stair_side` 空欄の行は `stair_basis_ja` 冒頭に「図で不明」と明記した。
- GitHub/Notionには書いていない。作業用にダウンロード・画像化したPDF/PNGは `~/workspace/sqj-list5/work/` にある。
