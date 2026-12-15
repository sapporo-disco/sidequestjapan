# チ・カ・ホ15件 出口階段方向・EV/ES（公式図目視）

## 使った公式図（実際にダウンロードし画像化して目視）
- チカホ全体図（2026年9月版、1ページ）: https://www.sapporo-chikamichi.jp/files/download/52/chikahomap_202609.pdf
- 札幌駅前通十街区MAP（2025年12月1日現在、2ページ。p.1地上MAPに北矢印とEV凡例）: https://www.sapporo-chikamichi.jp/files/download/75/map2025_10gaiku.pdf
- 札幌市 施設平面図（地下広場）資料1-1（1ページ、1/800、北矢印あり）: https://www.city.sapporo.jp/documents/22277/shiryou1-1.pdf — 出口番号の記載が無く、階段記号も判読できる解像度でないため、方向判定には使わなかった。
- 札幌駅前通まちづくり公式「地下広場について」施設概要: 出入口15箇所（うちエレベーター付6箇所、エレベーター単独1箇所）。
- 同公式の交差点広場・憩いの空間レイアウト図面（北3条／北大通東・西）も開いたが、出入口の階段・EV・ESは描かれていなかった。

## 方位の読み方
全体図は左がさっぽろ駅・右が大通駅で北矢印が無い。方位は十街区MAP p.1の北矢印（図の左向き＝北、従って図の上＝東、下＝西）で対応付けた。階段記号（横線3本）があるのは5〜12番のみで、東側（図の上）の5・7・9・11番は東向き、西側（図の下）の6・8・10・12番は西向きに上り切る読み。ただし全体図に上り矢印・踊り場記号は無いので、直線階段記号としての読みであることを各行に明記した。より厳密に矢印必須とする場合はこの8件も空欄に戻すこと。
番号札のみ・直結表示のみの連絡口EV・1・2・3・4・13・14番は階段記号が無く「図で不明」で空欄。以前の推定（チ11北等）は採用していない。11番は階段記号の位置から東と読んだ。

## EV/ES
EVあり: 連絡口（北3西4単独）・1・4・5・8・9・12番。EVなし（図上）: 2・3・6・7・10・11・13・14番。公式概要の「付6＋単独1」と一致。
注意: 4番は十街区MAP p.1にピンクのEV記号があるが、全体図p.1にはEV枠が無い（図同士の不一致）。6箇所目に当たるためEVありとした。
ES: 全体図・十街区MAPともエスカレーターの記号・凡例が一切無いため、全15件「図で不明」。直結ビル内（赤れんがテラス・大通BISSE等）のESは公式図に描かれておらず、有無を図から判定していない。

| id | stair_side | elevator | escalator |
|---|---|---|---|
| chikaho-chikaho00 | （空欄・図で不明） | yes | 図で不明 |
| chikaho-chikaho01 | （空欄・図で不明） | yes | 図で不明 |
| chikaho-chikaho02 | （空欄・図で不明） | no | 図で不明 |
| chikaho-chikaho03 | （空欄・図で不明） | no | 図で不明 |
| chikaho-chikaho04 | （空欄・図で不明） | yes | 図で不明 |
| chikaho-chikaho05 | 東 | yes | 図で不明 |
| chikaho-chikaho06 | 西 | no | 図で不明 |
| chikaho-chikaho07 | 東 | no | 図で不明 |
| chikaho-chikaho08 | 西 | yes | 図で不明 |
| chikaho-chikaho09 | 東 | yes | 図で不明 |
| chikaho-chikaho10 | 西 | no | 図で不明 |
| chikaho-chikaho11 | 東 | no | 図で不明 |
| chikaho-chikaho12 | 西 | yes | 図で不明 |
| chikaho-chikaho13 | （空欄・図で不明） | no | 図で不明 |
| chikaho-chikaho14 | （空欄・図で不明） | no | 図で不明 |

詳細な根拠（記号の位置・URL・ページ）は group-chikaho.json の stair_basis_ja / ev_es_basis_ja に各行記載。
# Side Quest Japan リスト5 — 地下鉄大通駅 35件

元データ: `~/workspace/sqj-fix1630/01-exits.json` の segment_id=`odori-sta` 35件（1〜37番のうち欠番あり＋EV専用1件、14/14Bは1行）。
出力: `group-odori.json`（35行）。

## 結論

- 階段を上り切った時の方角（stair_side）: **確認 0件 / 図で不明 35件**（全件空欄）
- エレベーター（elevator）: **yes 確認 3件**（8番、14/14B番、18番）/ 空欄 32件
- エスカレーター（escalator）: **yes 確認 0件** / 空欄 35件

## なぜ方角が全件「図で不明」か（目視した事実）

札幌市交通局公式の大通駅構内図と避難経路図3点（東西線・南北線・東豊線）をダウンロードし、画像化して目視した。

- 構内図は B1〜B4 を斜め上から見た**立体模式図（アイソメ図）**1ページ。凡例1にエスカレーター／エレベーター記号、凡例2に黄色い「出口」アイコンがあるが、**北矢印・方位記号は図のどこにもない**。投影方向がどの方位かも図内に表示がない。
- 一部の出口（2・4・5・6・12・13・17・20・23・26・27・31・33・34・36・37番）には階段の絵自体は描かれているが、方位の基準が図に無いため「上り切った時に北/東/南/西のどれを向くか」は図だけでは確定できない。街区・住所・路線の地理知識からの推測は禁止条件のため行っていない。
- 残りの出口は黄色い出口番号アイコンのみで、地上への階段の向きを示す絵自体が描かれていない（ビル接続・地下街接続の出口を含む）。
- 避難経路図3点も立体模式図で方位記号なし。描かれているのは各路線の避難用出口の一部のみ（東西線: 2・17・18・19番、南北線: 5・6・9・10・12・13番ほか、東豊線: 31・32・33番）で、全出口の階段方向は載っていない。
- 「EV専用」の行は、公式図にその番号表記自体がないため対応付けできず空欄。

## EV/ES の判定基準

- elevator=yes は、構内図p.1 B1で出口番号の直近に凡例のエレベーター記号＋「地上」表示がある場合のみ（8番直下、14番左と14B番右、18番左）。
- 30番直下に「地上 B3 東豊線」のEV記号、32番下・37番上に「地上」のEV記号はあるが、どの出口番号に属するか図に明示がないため、30・31・32・37番とEV専用は空欄とした。
- escalator は、どの出口番号の直近にもエスカレーター記号がなかった（図中のES記号は改札内・階間移動用のみ）。ただし模式図に記号が無いことは「無い」ことの証明にならないため、no とはせず全件空欄。
- 同じ理由で elevator も yes 以外は no とせず空欄。

## 使用した公式図URL一覧（札幌市交通局）

- 駅構内図 大通（1ページ）: https://www.city.sapporo.jp/documents/23641/oodooriekikounaizu355.pdf
  - 一覧ページ: https://www.city.sapporo.jp/st/s110/23641.html
  - 図中に「3番出入口閉鎖 7/9〜」「※4番・9番出入口 5/8〜閉鎖中」の赤字注記あり。
- 避難経路図 東西線大通（1ページ）: https://www.city.sapporo.jp/documents/57736/9touzaisennoodoori_1.pdf
- 避難経路図 南北線大通（2ページ、視点違いの2図）: https://www.city.sapporo.jp/documents/57736/7nannbokusennoodoori_1.pdf
- 避難経路図 東豊線大通（2ページ）: https://www.city.sapporo.jp/documents/57736/8touhousennoodoori_1.pdf
  - 一覧ページ: https://www.city.sapporo.jp/st/s110/57736.html
- 参考に確認したが大通駅分が無かったもの: エレベーター・エスカレーター・階段案内図 https://www.city.sapporo.jp/st/s110/23581.html （掲載は麻生・真駒内・新さっぽろ・宮の沢・栄町・福住のみ）

## 補足

- 方角を確定するには、方位付き平面図（消防・建築確認系の平面図等）か現地確認が別途必要。公式の一般公開図だけでは35件とも確定できなかった、というのが今回の確認結果。
# Side Quest Japan リスト5：ポールタウン＋オーロラタウン（28件）

## 確認した図

- さっぽろ地下街公式フロアマップPDF（日本語版、2026年11月末更新と図中に明記）1ページ（A3）をダウンロードし、200/400dpiで画像化して全体・部分拡大を目視した。
- URL: https://www.sapporo-chikagai.jp/assets/img/floor/chikamap_j.pdf?261201-1 （公式フロアガイド https://www.sapporo-chikagai.jp/floorguide/pole および /floorguide/aurora からリンクされるPDF。検索結果の ?260331-1= 版と同一ファイルであることをMD5で確認）
- EVについては公式FAQ https://www.sapporo-chikagai.jp/qa 「地上へ出るエレベーターはありますか／あいにく地下街内にはございません。隣接する施設をご利用ください」も確認した。
- 図には出口番号・出口名の表示が一切ない。建物名・街区表示と階段記号の位置関係だけで対応が一意に言える物だけ向きを入れ、他は空欄＋「図で不明」とした。推定では埋めていない。

## 図の読み方（目視で確認した記号）

- 方位：ポールタウン図の方位記号はNが図の左向き。すなわち図の左＝北、右＝南、上＝東（西3側）、下＝西（西4側）。オーロラタウン図も同じ回転で、上＝東（西1側）、下＝西（西3側）、左＝北、右＝南。
- 階段記号：灰色の通路から横方向（南北）に伸びる薄灰色の縦縞ハッチが階段の飛行部として描かれている（例：モユク、アルシュ、ザノット、ナナイロ、PARCO）。通路側が地下側、ハッチの伸びる先が地上側と読める物だけ、伸びる方向を「上り切った時に向いている方角」とした。
- EV/ES記号：凡例にエレベーター／エスカレーターの青アイコンあり。ポールタウン図内のEVアイコンはモユクサッポロ通路のみ、ESアイコンはモユク通路と狸小路4通路のみ。オーロラタウン図内のESアイコンはオーロラスクエア付近とバスセンター前駅B1⇔B2通路のみで、EVアイコンは隣接ビル・駅・地下駐車場側にのみ描かれている。

## 結果（28件）

| id | 出口名（元データ） | stair_side | elevator | escalator |
|---|---|---|---|---|
| aurora-aurora-town01 | オーロラタウン 大通公園3丁目 西 | （空欄・図で不明） | no | no |
| aurora-aurora-town02 | オーロラタウン 大通公園3丁目 中央 | （空欄・図で不明） | no | no |
| aurora-aurora-town03 | オーロラタウン 新千歳空港行きバス乗り場 | （空欄・図で不明） | no | no |
| aurora-aurora-town04 | オーロラタウン 旧北海道新聞社ビル | （空欄・図で不明） | no | no |
| aurora-aurora-town05 | オーロラタウン 大通郵便局 | （空欄・図で不明） | no | no |
| aurora-aurora-town06 | オーロラタウン 大通公園2丁目 西 | （空欄・図で不明） | no | no |
| aurora-aurora-town07 | オーロラタウン 大通公園2丁目 中央 | （空欄・図で不明） | no | no |
| aurora-aurora-town08 | オーロラタウン 大通公園2丁目 東 | （空欄・図で不明） | no | no |
| aurora-aurora-town09 | オーロラタウン 札幌市役所 | （空欄・図で不明） | no | no |
| aurora-aurora-town10 | オーロラタウン ハルニレ・札幌花時計 | （空欄・図で不明） | no | unconfirmed |
| aurora-aurora-town11 | オーロラタウン 大通公園1丁目 | （空欄・図で不明） | no | unconfirmed |
| aurora-aurora-town12 | オーロラタウン 大通西1丁目駐輪場 | （空欄・図で不明） | no | unconfirmed |
| aurora-aurora-town13 | オーロラタウン さっぽろテレビ塔 | （空欄・図で不明） | no | unconfirmed |
| pole-pole-town01 | ポールタウン 南1条西4丁目 | 北 | no | no |
| pole-pole-town02 | ポールタウン 4丁目プラザ 北 | 南 | no | no |
| pole-pole-town03 | ポールタウン 南1条西3丁目・パルコ | 南 | no | no |
| pole-pole-town04 | ポールタウン 4丁目プラザ 南 | （空欄・図で不明） | no | no |
| pole-pole-town05 | ポールタウン 南2条西4丁目・ピヴォ | （空欄・図で不明） | no | no |
| pole-pole-town06 | ポールタウン 北海道信用金庫ビル | （空欄・図で不明） | no | no |
| pole-pole-town07 | ポールタウン 札幌ナナイロ | 北 | no | no |
| pole-pole-town08 | ポールタウン 南2条西3丁目 | （空欄・図で不明） | no | no |
| pole-pole-town09 | ポールタウン 狸小路4丁目 | （空欄・図で不明） | no | yes |
| pole-pole-town10 | ポールタウン モユクサッポロ | 北 | yes | yes |
| pole-pole-town11 | ポールタウン アルシュ | 南 | no | no |
| pole-pole-town12 | ポールタウン ザ ノット札幌 | 南 | no | no |
| pole-pole-town13 | ポールタウン ウインズ札幌 | （空欄・図で不明） | no | no |
| pole-pole-town14 | ポールタウン 南3条西4丁目 | （空欄・図で不明） | no | no |
| pole-pole-town15 | ポールタウン 南3条西3丁目 | 北 | no | no |

集計：stair_side確定8件（北4：pole01・07・10・15／南4：pole02・03・11・12）、空欄20件。elevator yes1件（pole10モユク）、no27件。escalator yes2件（pole09狸小路4・pole10モユク）、no22件、unconfirmed4件（aurora10〜13）。

## 空欄にした主な理由（詳細はJSONのstair_basis_ja）

- オーロラタウン13件すべて：図に出口名がなく、北側（大通公園側）の階段記号が出口数より少なく対応が一意でない。市役所・大通郵便局は建物表示はあるがその位置に階段ハッチがない。旧北海道新聞社ビルは図の建物表示（桂和大通ビル51／明治安田生命札幌大通ビル）と一致せず同一視できない。
- pole04（4プラ南）・pole05（ピヴォ）・pole06（北海道信用金庫ビル）・pole08（南2西3）：対応する階段ハッチが図にない、または建物表示が一致しない（ピヴォは図では札幌ナナイロ表示のみ）。
- pole09（狸小路4）：ESアイコンはあるが階段ハッチなし。
- pole13（ウインズ札幌）・pole14（南3西4）：西側南3に通路2箇所（ポールコーナー＝ハッチなし、店舗36・37下＝北向きハッチ）あるが、ウインズの表示が図になく対応を一意に決められない。
- pole02は図の建物表記が「札幌4丁目プレイス」で元データの「4丁目プラザ」と異なる。街区（南1西4）・位置（北側の通路）から対応付けたが、名称差はJSON根拠に明記した。名称一致を厳密に要求する場合は空欄化を検討。

## 出力

- group-pole-aurora.json：28件配列。各行 {id, stair_side, stair_basis_ja, stair_source_url, stair_page, elevator, escalator, ev_es_basis_ja}。stair_pageは全件1（PDFは1ページ）。stair_side空欄の行はstair_basis_ja冒頭が「図で不明」。
- GitHub/Notionには書いていない。
# Side Quest Japan リスト5 分担要約（さっぽろ駅・アピア・北口地下歩道）

対象66件（地下鉄さっぽろ駅22件＋アピア31件＋札幌駅北口地下歩道13件）について、公式図をダウンロードして画像化し目視した。推定・街区・住所からの推測は行っていない。図で判断できないものは空欄とし、根拠欄に「図で不明」と明記した。

## 結果

| 区分 | 件数 | 階段の向き確認できた | 図で不明（空欄） |
|---|---:|---:|---:|
| 地下鉄さっぽろ駅 | 22 | 11 | 11 |
| アピア | 31 | 0 | 31 |
| 札幌駅北口地下歩道 | 13 | 0 | 13 |
| 合計 | 66 | 11 | 55 |

確認できた11件（全て地下鉄さっぽろ駅、札幌市交通局構内図p.1の階段踏面線と方位記号による）:
- north: 2番、13番、20番
- west: 8番、15B番、17番、19番
- east: 15番、21番、23番
- south: 22番

図で不明の主な理由:
- さっぽろ駅11件: 折り返し複数フライトで最終フライトが一意に読めない（3・4・5・6・10・18番）、斜め方向の階段で四方位に確定できない（9番=北西―南東、16番=南西―北東）、階段記号自体が描かれていない（11番=チ・カ・ホ連絡、24番=エレベーター記号のみ）、略記号のみ（14番）。
- アピア31件: 公式フロアマップ（B1F、2026年9月1日現在）にS-1〜S-24の出口番号表記が一切なく、方位記号もない。壁際の階段記号・エレベーター／エスカレーター記号は無番号で、各出口に対応付けできない。接続先名の矢印表記（アスティ45／ホテルグレイスリー札幌、大丸札幌店、東急百貨店）にも方位・階段記号は付されておらず、大丸は南／東の区別もない。センチュリーロイヤルホテルとエスタは表記自体がない。よってEV/ESも全件空欄。
- 北口地下歩道13件: 札幌市交通事業振興公社の駅周辺図p.1（さっぽろ駅）には「北出口1〜13」のうち4・7を除くラベルと地下歩道の帯状形状、エレベーター記号は描かれているが、階段フライトの記号・踏面線は描かれていないため、階段の向きは全件図で不明。エレベーターは北出口1・3・5・6のラベル直北に記号あり（yes）、2・8・9・10・11・12・13はラベル付近に記号なし（no）、4・7はラベル自体がなく空欄。エスカレーターは同図の凡例にないため全件空欄。札幌市公式の北口地下歩道単独の出口図（階段向きまで描かれたもの）は見つからなかった（札幌市の北口施設概要PDFへの旧リンクは404だった）。

EV/ES（図の記号による）:
- さっぽろ駅: EV yes 6件（2・11・14・15・23・24番）、no 16件。ES yes 4件（16・17・18・21番）、no 18件。noは「構内図の当該出口付近に記号なし」の意味であり、接続ビル内部の設備まで否定するものではない。
- アピア: EV/ESとも全31件空欄（対応付け不可）。
- 北口地下歩道: EV yes 4件、no 7件、空欄2件。ES全13件空欄。

## 使用した公式図URL一覧（全て実際に開き、ダウンロードして画像化・目視）

1. 札幌市交通局 駅構内図 さっぽろ駅（南北線・東豊線、1ページ、方位記号あり）— 階段向き・EV/ESの主根拠
   https://www.city.sapporo.jp/documents/23641/sapporo.pdf
   （掲載ページ: https://www.city.sapporo.jp/st/s110/23641.html ）
2. 札幌市交通局 南北線さっぽろ駅避難経路図（1ページ、立体図・方位記号なし）— 出口3・4・8・9・10の立体形状を確認したが、方位記号がないため四方位判定には使っていない
   https://www.city.sapporo.jp/documents/57736/6nannbokusensapporo_1.pdf
3. 札幌市交通局 東豊線さっぽろ駅避難経路図（1ページ、立体図・方位記号なし）— 出口18・19・20・21の立体形状を確認したが、方位記号がないため四方位判定には使っていない
   https://www.city.sapporo.jp/documents/57736/7touhousensapporo_1.pdf
   （掲載ページ: https://www.city.sapporo.jp/st/s110/57736.html ）
4. アピア公式 フロアマップ B1F（2026年9月1日現在、1ページ、出口番号・方位記号なし）
   https://www.apiadome.com/assets/pdf/apia-floor-map-20260901.pdf
   （掲載ページ: https://www.apiadome.com/ ）
5. 札幌市交通事業振興公社 駅周辺図 さっぽろ駅（eki_map_2026.pdf p.1、北出口ラベルとエレベーター記号あり、階段記号なし）
   https://www.stsp.or.jp/wp-content/uploads/2026/06/eki_map_2026.pdf

## 出力

- group-sapporo.json: 66件全行（id, stair_side, stair_basis_ja, stair_source_url, stair_page, elevator, escalator, ev_es_basis_ja）
- GitHub／Notionには書いていない。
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
