# 難題1 札幌地下全出口データ（5か国語）

生成日: 2026-12-15

## ファイル
- `01-exits.csv`（UTF-8 BOM付き、170行）
- `01-exits.json`（同内容、count付き）

## 範囲（定義）
札幌都心の地下ネットワーク11区間の出口を区間単位で全件収録（170件）。
同じ物理的出口が駅区間と地下街区間の両方に現れる場合がある（例: 大通30番と西2丁目地下歩道1番、アピアS-出口とさっぽろ駅出口）。
地下鉄全駅（都心外の駅）は含まない。repo（sidequestjapan）の地下歩行範囲より広く、北1条公共地下歩道・札幌駅北口地下歩道・アピア全出口も含む。

| 区間 | 件数 | repo収録 |
|---|---|---|
| 地下鉄大通駅 | 36 | 2・5・30・36番のみ |
| アピア | 31 | なし（区間としてのみ） |
| 地下鉄さっぽろ駅 | 22 | 3・4・5・6・8・9・10（STN_EXITS）、13・21・22・23・24（EXITS） |
| チ・カ・ホ | 15 | 1〜14番（連絡口前EVは未収録） |
| ポールタウン | 15 | parco/plaza4/tanuki4/moyuk/tanuki3 の5件に対応（推定含む） |
| オーロラタウン | 13 | park3/park2 の2件に対応（推定） |
| 札幌駅北口地下歩道 | 13 | なし |
| 地下鉄バスセンター前駅 | 11 | 1〜10番（連絡口は未収録） |
| 北1条公共地下歩道 | 8 | なし |
| 地下鉄すすきの駅 | 5 | 1〜5番 |
| 西2丁目地下歩道 | 1 | 大通30番経由 |
| 合計 | 170 | 53件がrepo対応あり |

## 列
id / segment_id / segment_{ja,en,zh_tw,ko,zh_cn} / exit_no / name_{5言語} /
address_block_{5言語}（街区まで。番地は未確認のため入れていない）/
landmark_{5言語}（固有名詞は原文保持、一般語のみ訳。koは固有名詞中心で原文保持）/
elevator_to_street（yes 27件 / no 143件）/ elevator_note_ja /
escalator_to_street（全件 unconfirmed）/ stair_side / stair_note_ja /
closed_status / closed_note_ja / repo_key / in_repo / source_tier / source_urls / notes_ja

## 確認できた事実（公式）
- さっぽろ駅4・5番出口: 2024-08-03始業時から閉鎖（合同ビル・成友ビル閉館）。札幌市交通局 https://www.city.sapporo.jp/st/kouji/susukino-deguchiheisa.html
- 大通駅4・9番出口: 2024-05-08始業時から一時閉鎖（接続ビル建替え）。再開時期は公式ページに記載なし＝未確認。https://www.city.sapporo.jp/st/kouji/sapporo-deguchiheisa.html
- オーロラタウン・ポールタウン: 地下街内に地上へ出るEVなし（隣接施設を利用）。さっぽろ地下街公式QA https://www.sapporo-chikagai.jp/qa
- チ・カ・ホ: 出入口15箇所（EV付6箇所、EV単独1箇所）、通行5:45–24:30。公式 https://www.sapporo-chikamichi.jp/about/
- 駅構内図一覧（公式）: https://www.city.sapporo.jp/st/s110/23641.html
  さっぽろ https://www.city.sapporo.jp/documents/23641/sapporo.pdf /
  大通 https://www.city.sapporo.jp/documents/23641/oodooriekikounaizu355.pdf /
  すすきの https://www.city.sapporo.jp/documents/23641/n08sususkino20240202.pdf /
  バスセンター前 https://www.city.sapporo.jp/documents/23641/basusenntaekikounaizu.pdf
  ※これらPDFは画像主体で本文抽出ができなかったため、出口ごとのES・階段向きは公式図から未確認のまま残した。

## 二次資料（網羅リストの出典）
- サッポロノチカ（hokkaidodo.jp）「11の地下道、合計170箇所」区間別一覧とEV一覧。各行のsource_urlsに個別URLを記載。
  https://hokkaidodo.jp/sapporo-underground/ / https://hokkaidodo.jp/sapporo-underground/elevator/
- repo: `~/workspace/sidequestjapan-repo/dist/underground/underground.js` の EXITS / CHIKAHO_EXITS / STN_EXITS と NOTES.md。
  repo側は公式構内図・チ・カ・ホ全体図から転記された旨がコメントにある。

## 未確認・食い違い（正確優先で残したもの）
1. エスカレーター（地上行き）: 全170件 unconfirmed。公式構内図PDFの図示を目視転記すれば埋められる。
2. 階段の上り方向: 全件未確認。stair_sideは壁側/街区からの推定で、推定である旨をstair_note_jaに明記。
3. チ・カ・ホ4・5番のEV: 二次資料EV一覧にあり、公式総数（EV付6+単独1=7）とも一致するが、repo NOTESは「4・5番出口は閉鎖中なのでEVから外した」とする。さっぽろ駅4・5番閉鎖との混同の可能性が高く、要現地/公式図確認。
4. ポールタウン・モユクのEV: 二次資料は掲載、地下街公式は「地下街内にEVなし」。ビル内EVの可能性。要確認。
5. チ・カ・ホ6番の住所: 二次資料は北2条西6丁目と記載するが駅前通下のため疑わしい（西4丁目のはず）。未確認としてnotesに明記。
6. さっぽろ駅24番の建物名: repo出口板=NX札幌ビル、二次資料=日通札幌ビル。要確認。
7. 大通37番出口: 二次資料のみ。公式構内図での存否未確認。
8. 大通7番・さっぽろ11番: 地上出口ではなくチ・カ・ホ連絡口の可能性。未確認。
9. 閉鎖情報のない出口は `no_closure_info_unconfirmed` とし、「開いている」とは断定していない。
10. 住所は街区（丁目）まで。番地・座標は未収録（repo座標は模式値のため転記しなかった）。
11. バスセンター前1〜10番の街区は二次資料による。repoは街区目安配置で、4番（南1条東3丁目）等は公式図での再確認が望ましい。
