# 02-hotels 出口キー不一致21件＋dormy 修正一覧

- 入力: `~/workspace/sqj-hard5/02-hotels.csv`（142行）
- repo確認: `~/workspace/sidequestjapan-repo/dist/underground/underground.js` の `EXITS` / `DESTS` / `bindSapporoExits` を grep・精読
- 出力: `~/workspace/sqj-fix1630/02-hotels.csv`（全142行、列構成は入力と同一。変更は下記22行のみ）
- GitHub / Notion は触っていない。repo 本体も変更していない。

## 判定の考え方

repo `EXITS` に実在するコードは次の通り（`underground.js` の初期配列＋SP/BC追加分）:

`C1 C2 C3 C4 C5 C6 C7 C8 C9 C11 C12 C13 C14 / O2 O5 O30 O36 / park2 park3 parco plaza4 tanuki3 tanuki4 moyuk / S1 S2 S3 S4 S5 / SP13 SP21 SP22 SP23 SP24 / BC1–BC10`

入力CSVで「出口キーが空欄でも直結でもなく、上記に無い」行はちょうど21件だった。
21件すべて、公式出典で出口名・徒歩分を確認できた（うち3件は旧CSVで公式未確認だったが、公式FAQ／公式ニュースで新たに確認。後述）。
つまり不一致の本体は「出口が実在しない」ことではなく「repo EXITSにその出口の座標・キーが未登録」なことである。
よって修正は、存在しないrepoキーを名乗らせないよう **出口キー（repo_key）を空欄化**し、公式出口名・公式徒歩・公式URLは維持（または公式根拠で更新）する形にした。
新しいキー（例: 豊水6→H6）を勝手に発明していない。repo側で出口座標を追加する際にキーを決めるのが正しい順序で、それまでは左右・距離は未確定として未確認事項に明記した。
`bindSapporoExits` は exJa の「○○駅N番出口」を EXITS の SP/BC/S/O/C コードに照合する作りなので、未登録出口は現在そもそも束縛されず node フォールバックになっている。空欄化は現行挙動と矛盾しない。

## 21件（旧→新）

| id | 名称 | 旧 出口キー | 新 出口キー | 公式出口（新） | 公式徒歩（新） | 公式確認状態（新） | 出典URL |
|---|---|---|---|---|---|---|---|
| solaria | ソラリア西鉄ホテル札幌 | SP10 | （空欄） | 地下鉄南北線さっぽろ駅 出口8または出口10（公式FAQ） | 徒歩約2分（公式FAQ。公式アクセスページは徒歩2分） | 公式確認済 | https://solaria-sapporo.nnr-h.com/faq |
| kokoOdori | KOKO HOTEL 札幌大通 | O1 | （空欄） | 大通駅1番出口 | 徒歩約4分 | 公式確認済 | https://koko-hotels.com/sapporo_odori |
| tokyuStaySapporo | 東急ステイ札幌 | O34 | （空欄） | 大通駅34番出口 | 徒歩1分 | 公式確認済 | https://www.tokyustay.co.jp/hotel/SP/ |
| royalCanvas | ザ ロイヤルパーク キャンバス 札幌大通公園 | O23 | （空欄） | 大通駅23番出口 | 徒歩約1分 | 公式確認済 | https://www.royalparkhotels.co.jp/canvas/sapporoodoripark/about/access |
| wbfChuo | ホテルWBF札幌中央 | O35 | （空欄） | 大通駅35番出口 | 徒歩2分 | 公式確認済 | https://www.hotelwbf.com/sapporo-chuo/access |
| hashimoto | ホテルハシモト | O34 | （空欄） | 地下街オーロラタウン34番出口 | 徒歩3分 | 公式確認済 | https://www.hotel-hashimoto.com/access |
| regionia | リージョニア by クインテッサ 札幌駅前 | SP3 | （空欄） | さっぽろ駅3番出口 | 徒歩約3分 | 公式確認済 | https://regionia.jp/sapporo/access |
| nakatono | 中殿ホテル | O1 | （空欄） | 大通駅1番出口（昭和ビル） | 徒歩3分 | 公式確認済 | https://www.nakatono-hotel.com/smart/detail.php?pg=access |
| fairfield | フェアフィールド・バイ・マリオット札幌 | 豊水3 | （空欄） | 豊水すすきの駅3番出口 | 徒歩3分 | 公式確認済 | https://www.fairfieldsapporo-fb.com/contact-location |
| ronshan | ホテルロンシャンサッポロ | 豊水5 | （空欄） | 豊水すすきの駅5番出口 | 徒歩3分 | 公式確認済 | https://www.ronshan.com/access |
| androoms | ホテル・アンドルームス札幌すすきの | 豊水6 | （空欄） | 豊水すすきの駅6番出口 | 徒歩約2分 | 公式確認済 | https://www.hotel-androoms.com/asu/access |
| apaSouth | アパホテル〈札幌すすきの駅南〉 | 豊水6 | （空欄） | 豊水すすきの駅6番出口 | 徒歩2分 | 公式確認済（公式ニュース2020-07-06リニューアル時。現在の公式ホテルページ掲載は未確認） | https://www.apahotel.com/news/detail/37628/ |
| smileSouth | スマイルホテル札幌すすきの南 | 豊水6 | （空欄） | 豊水すすきの駅6番出口 | 徒歩約3分 | 公式確認済 | https://smile-hotels.com/hotels/sapporosusukinominami/ |
| jasmac | ジャスマックプラザホテル | 豊水6・7 | （空欄） | 豊水すすきの駅6番/7番出口 | 徒歩4分 | 公式確認済 | https://www.jasmacplaza.jp/access |
| granbellBy | 札幌ホテル by グランベル | SP16 | （空欄） | JR札幌駅北口・さっぽろ駅16番出口 | 徒歩7分 | 公式確認済 | https://www.granbellhotel.jp/sapporoby/ |
| yuen | ONSEN RYOKAN 由縁 札幌 | O1 | （空欄） | 大通駅1番出口 | 徒歩約8分 | 公式確認済 | https://www.uds-hotels.com/yuen/sapporo |
| viewOdori | 札幌ビューホテル 大通公園 | O1 | （空欄） | 大通駅1番出口 | 徒歩5分 | 公式確認済 | https://www.viewhotels.co.jp/sapporo/news/2025/20241213_01.html |
| apaOdoriSouth | アパホテル〈札幌大通駅前南〉 | O1 | （空欄） | 大通駅1番出口 | 徒歩7分 | 公式確認済 | https://www.apahotel.com/hotel/hokkaido-tohoku/hokkaido/sapporo-oodoori-ekimaeminami |
| bougainvillea | ホテルブーゲンビリア札幌 | O1 | （空欄） | 大通駅1番出口 | 徒歩10分 | 公式確認済 | https://hpdsp.jp/bougain-sapporo/access |
| tmarkOdori | Tマークシティホテル札幌大通 | O1 | （空欄） | 大通駅1番出口（公式FAQ「地下鉄大通1番出口」） | 徒歩約7分 | 公式確認済 | https://tmarkcity.com/sapporo-odori/faq/ |
| dansetsu | 暖雪 札幌 | 豊水6 | （空欄） | 豊水すすきの駅6番出口 | 徒歩約4分 | 公式確認済 | http://www.solarehotels.co.jp/topics/uploads/2026/b1cef291b1c0db4d663243a4d5100d31a62658e7.pdf |

### 旧CSVで公式未確認だった3件（新たに公式根拠を確認）

- **solaria（ソラリア西鉄ホテル札幌）**: 旧「公式アクセスに出口番号記載なし／公式未確認」→ 公式FAQに「地下鉄出口は『出口8』または『出口10』をご利用ください」「地下鉄南北線さっぽろ駅より徒歩約2分」。repo exJa「さっぽろ駅10番出口」は公式の選択肢の一つとして妥当。出典: https://solaria-sapporo.nnr-h.com/faq （アクセスページ https://solaria-sapporo.nnr-h.com/access は出口番号なし・徒歩2分）
- **apaSouth（アパホテル〈札幌すすきの駅南〉）**: 旧「公式で確認できず／公式未確認」（二次情報は5番出口）→ アパ公式ニュース（2020-07-06リニューアル、住所一致）に「地下鉄東豊線『豊水すすきの駅』（6番出口）から徒歩2分」。5番説は採らない。ただし現在の公式ホテルページ掲載は確認できておらず、その点はCSV備考・状態欄に未確認と明記した。出典: https://www.apahotel.com/news/detail/37628/
- **tmarkOdori（Tマークシティホテル札幌大通）**: 旧「公式に出口番号記載なし／公式未確認」→ 公式FAQに「地下鉄大通1番出口より徒歩約7分です。1番出口を出て左方向に進み…」。出典: https://tmarkcity.com/sapporo-odori/faq/ （アクセスページは出口番号なし・徒歩約7分）

### その他の特記

- **wbfChuo**: 公式URLの現行サイトは「the b 札幌大通」名義で、住所（南2条西1丁目2-2）と「大通駅35番出口より徒歩2分」は一致。名称変更の有無は本修正の範囲外としてCSV備考に未確定と記した。名称列は変更していない。
- **granbellBy / regionia / tokyuStaySapporo** は公式ページ本文で出口・徒歩を再確認した（16番出口徒歩7分／3番出口徒歩約3分／大通34番出口徒歩1分）。残りも旧CSVの公式URL・公式出口・公式徒歩をそのまま出典として維持した。
- 21件とも左右は「未確認」、距離は「推定（徒歩分×80m）」のまま。repoへ出口座標が入るまで確定させない。

## dormy（ドーミーインPREMIUM札幌）

| 項目 | 旧 | 新 |
|---|---|---|
| 公式出口 | 大通駅狸小路4丁目出口 | 南北線 大通駅 狸小路4丁目出口 |
| 公式徒歩 | 徒歩3分 | **徒歩約6分** |
| 公式確認状態 | 公式と食い違い（要修正） | 公式確認済 |
| 出口キー | tanuki4 | tanuki4（維持。repo EXITSに存在） |
| repo wJa | 狸小路を西へ徒歩約6分 | 変更なし（公式と一致していたのはrepo側） |

- 出典（PREMIUM公式アクセス）: https://dormy-hotels.com/dormyinn/hotels/premium_sapporo/access/ — 「南北線『大通駅』狸小路4丁目出口から徒歩約6分」
- 出典（ANNEX公式アクセス）: https://dormy-hotels.com/dormyinn/hotels/sapporo_ax/access/ — 狸の湯 ドーミーイン札幌ANNEX（南3条西6丁目10-6）も「『大通駅』狸小路4丁目出口から徒歩約6分」
- 混同注意: PREMIUM（南2条西6丁目4-1）とANNEX（南3条西6丁目10-6）は向かい合わせで、**どちらも同出口から徒歩約6分**。旧CSVの「徒歩3分」は、公式ホテル一覧の「大通駅から徒歩3分」という出口無し表記との混同の可能性が高い。出口を明記したアクセス詳細ページを正とした。CSVの地図距離560mとも約6分が整合し、3分は整合しない。
- 公式にポールタウンの明記は無い点は旧備考通り。exJa「ポールタウン狸小路4丁目出口」はrepo表記として維持した。

## 未解決・repo側への申し送り

- 21件の出口（SP3/SP10/SP16、O1/O23/O34/O35、豊水すすきの3/5/6/7番）は公式には実在するが repo EXITS 未登録。3D側で正しく束縛するには、公式駅構内図等で座標を確定して EXITS へ追加し、その時点でキーを付ける必要がある。本CSVでは先回りしてキーを発明していない。
- apaSouth は現在の公式ホテルページ掲載が未確認（公式根拠は2020年の公式ニュース）。営業状態の確認は別途必要。
- wbfChuo の現行公式名義「the b 札幌大通」への名称追随は未実施。
