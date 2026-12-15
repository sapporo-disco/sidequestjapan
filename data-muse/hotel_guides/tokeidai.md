# HOTEL時計台 (tokeidai) [src: CSV id=tokeidai]

## ja

- 種別: ホテル / エリア: odori [src: CSV id=tokeidai 元データCSVの記録]
- 住所: 北2条西3丁目1-35 [unconfirmed: 住所は元データ記載のみで公式URLとの照合記録が無いため未確認]
- 公式確認状態: 公式確認済 [src: CSV id=tokeidai 元データCSVの記録]

### 地下ルート

1. 地下で次の出口を目指す（サイト側データの最寄出口）: 「チ・カ・ホ3番出入口」 [src: CSV id=tokeidai 元データCSVの記録]
   - 公式アクセス記載の出口: 「地下歩行空間（チ・カ・ホ）3番出口」 [src: http://www.hoteltokeidai.co.jp/%E4%BA%A4%E9%80%9A%E3%83%BB%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9 公式アクセスページ記載の原文引用]
   - 地下通路内の曲がり角・分岐は未確認。現地の案内表示に従うこと。 [unconfirmed: 未確認]
2. この出口から地上へ上がる (チ・カ・ホ（札幌駅前通地下歩行空間） 3番出口) [src: exit-data chikaho-chikaho03]
3. 地上に出た後の左右・方位・地上距離・目印は未確認（公式出典なしのため監査で削除） [unconfirmed: 未確認]
   - 徒歩（公式記載）: 「出口からすぐ30m」 [src: http://www.hoteltokeidai.co.jp/%E4%BA%A4%E9%80%9A%E3%83%BB%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9 公式アクセスページ記載の原文引用]

### スーツケース／エレベーター

- この出口の地上行きエレベーターは公式図上に記号なし（データ上なし） [src: https://www.sapporo-chikamichi.jp/files/download/52/chikahomap_202609.pdf 出口データの公式図確認メモ（原文は監査メモ）]
- 地上行きエスカレーター有無は未確認 [unconfirmed: 未確認]

### 雪の注意

- 雪・凍結の状況と注意は未確認（公式出典なしのため監査で削除） [unconfirmed: 未確認]

### 未確認事項

- データに未確認事項の記載なし（＝全て確認済みという意味ではない） [src: CSV id=tokeidai 元データCSVの記録]

### 出典

- 公式URL: http://www.hoteltokeidai.co.jp/%E4%BA%A4%E9%80%9A%E3%83%BB%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9 [src: CSV id=tokeidai]
- 出口データ出典: https://hokkaidodo.jp/sapporo-underground/s/chikaho03/ ; https://hokkaidodo.jp/sapporo-underground/c/chikaho/; https://www.sapporo-chikamichi.jp/files/download/52/chikahomap_202609.pdf [src: exit-data chikaho-chikaho03]
- 元データ: `~/workspace/sqj-hard5/02-hotels.csv` (id=tokeidai); `~/workspace/sqj-list5/out/01-exits.json` (exit id=chikaho-chikaho03) [src: CSV]

### 監査メモ

- actions: dir_estimate_deleted;bearing_deleted;distance_deleted;landmark_deleted;snow_deleted;site_walk_deleted;address_unconfirmed [src: audit 2026-12-15 list6-2]
- EV/ES根拠（日本語原文）: EVなし（図上）: 全体図p.1で3番札に「EV」枠が無く、十街区MAP p.1でも3番札にピンクのエレベーター記号が無い。EV記号のある出入口は1・4・5・8・9・12番＋北3西4単独で、公式施設概要「付6箇所＋単独1箇所」と一致する。ESは両図ともエスカレーター記号・凡例が無く図で不明（無いとは図から言えない）。 [src: exit-data chikaho-chikaho03]

## en

- Type: Hotel / Area: odori [src: CSV id=tokeidai record in source CSV]
- Address: 北2条西3丁目1-35 [unconfirmed: address is from source data only, with no record of checking against the official URL]
- Official-check status: 公式確認済 [src: CSV id=tokeidai record in source CSV]

### Underground route

1. Head underground to this exit (nearest exit in site data): 「チ・カ・ホ3番出入口」 [src: CSV id=tokeidai record in source CSV]
   - Exit stated on the official access page: 「地下歩行空間（チ・カ・ホ）3番出口」 [src: http://www.hoteltokeidai.co.jp/%E4%BA%A4%E9%80%9A%E3%83%BB%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9 quoted verbatim from the official access page]
   - Turns/branches inside the underground passages are unconfirmed. Follow on-site signs. [unconfirmed: Unconfirmed]
2. Go up to street level at this exit (Chi-Ka-Ho (Sapporo Ekimae-dori Underground Walkway) Exit 3) [src: exit-data chikaho-chikaho03]
3. Left/right, bearing, street distance and landmarks after exiting are unconfirmed (removed in audit: no official source) [unconfirmed: Unconfirmed]
   - Walk (official listing): 「出口からすぐ30m」 [src: http://www.hoteltokeidai.co.jp/%E4%BA%A4%E9%80%9A%E3%83%BB%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9 quoted verbatim from the official access page]

### Suitcase / elevator

- No elevator symbol for this exit on the official diagram (none in data) [src: https://www.sapporo-chikamichi.jp/files/download/52/chikahomap_202609.pdf official-diagram check note in exit data (verbatim in audit memo)]
- Escalator to street level: unconfirmed [unconfirmed: Unconfirmed]

### Snow caution

- Snow/ice conditions and cautions are unconfirmed (removed in audit: no official source) [unconfirmed: Unconfirmed]

### Unconfirmed items

- No unconfirmed items recorded in the data (this does not mean everything is verified) [src: CSV id=tokeidai record in source CSV]

### Sources

- Official URL: http://www.hoteltokeidai.co.jp/%E4%BA%A4%E9%80%9A%E3%83%BB%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9 [src: CSV id=tokeidai]
- Exit-data sources: https://hokkaidodo.jp/sapporo-underground/s/chikaho03/ ; https://hokkaidodo.jp/sapporo-underground/c/chikaho/; https://www.sapporo-chikamichi.jp/files/download/52/chikahomap_202609.pdf [src: exit-data chikaho-chikaho03]
- Source data: `~/workspace/sqj-hard5/02-hotels.csv` (id=tokeidai); `~/workspace/sqj-list5/out/01-exits.json` (exit id=chikaho-chikaho03) [src: CSV]

### Audit memo

- actions: dir_estimate_deleted;bearing_deleted;distance_deleted;landmark_deleted;snow_deleted;site_walk_deleted;address_unconfirmed [src: audit 2026-12-15 list6-2]
- EV/ES根拠（日本語原文）: EVなし（図上）: 全体図p.1で3番札に「EV」枠が無く、十街区MAP p.1でも3番札にピンクのエレベーター記号が無い。EV記号のある出入口は1・4・5・8・9・12番＋北3西4単独で、公式施設概要「付6箇所＋単独1箇所」と一致する。ESは両図ともエスカレーター記号・凡例が無く図で不明（無いとは図から言えない）。 [src: exit-data chikaho-chikaho03]

## zh-tw

- 類別: 飯店 / 區域: odori [src: CSV id=tokeidai 原始資料CSV記錄]
- 地址: 北2条西3丁目1-35 [unconfirmed: 地址僅為原始資料記載，無與官方URL照合的記錄]
- 官方確認狀態: 公式確認済 [src: CSV id=tokeidai 原始資料CSV記錄]

### 地下路線

1. 在地下前往這個出口（網站資料的最寄出口）: 「チ・カ・ホ3番出入口」 [src: CSV id=tokeidai 原始資料CSV記錄]
   - 官方交通頁記載的出口: 「地下歩行空間（チ・カ・ホ）3番出口」 [src: http://www.hoteltokeidai.co.jp/%E4%BA%A4%E9%80%9A%E3%83%BB%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9 官方交通頁記載原文引用]
   - 地下通道內的轉彎・分岔未確認。請依現場指示牌。 [unconfirmed: 未確認]
2. 由這個出口上到地面 (札幌站前大道地下步行街（Chi-Ka-Ho） 3號出口) [src: exit-data chikaho-chikaho03]
3. 上到地面後的左右・方位・地面距離・地標未確認（無官方出處，監査時刪除） [unconfirmed: 未確認]
   - 步行（官方記載）: 「出口からすぐ30m」 [src: http://www.hoteltokeidai.co.jp/%E4%BA%A4%E9%80%9A%E3%83%BB%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9 官方交通頁記載原文引用]

### 行李箱／電梯

- 官方圖上此出口無電梯記號（資料上無） [src: https://www.sapporo-chikamichi.jp/files/download/52/chikahomap_202609.pdf 出口資料的官方圖確認備註（原文見監査備註）]
- 有無通往地面的電扶梯未確認 [unconfirmed: 未確認]

### 雪地注意

- 雪・結冰狀況與注意未確認（無官方出處，監査時刪除） [unconfirmed: 未確認]

### 未確認事項

- 資料中無未確認事項記載（不代表全部已確認） [src: CSV id=tokeidai 原始資料CSV記錄]

### 出處

- 官方URL: http://www.hoteltokeidai.co.jp/%E4%BA%A4%E9%80%9A%E3%83%BB%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9 [src: CSV id=tokeidai]
- 出口資料出處: https://hokkaidodo.jp/sapporo-underground/s/chikaho03/ ; https://hokkaidodo.jp/sapporo-underground/c/chikaho/; https://www.sapporo-chikamichi.jp/files/download/52/chikahomap_202609.pdf [src: exit-data chikaho-chikaho03]
- 原始資料: `~/workspace/sqj-hard5/02-hotels.csv` (id=tokeidai); `~/workspace/sqj-list5/out/01-exits.json` (exit id=chikaho-chikaho03) [src: CSV]

### 監査備註

- actions: dir_estimate_deleted;bearing_deleted;distance_deleted;landmark_deleted;snow_deleted;site_walk_deleted;address_unconfirmed [src: audit 2026-12-15 list6-2]
- EV/ES根拠（日本語原文）: EVなし（図上）: 全体図p.1で3番札に「EV」枠が無く、十街区MAP p.1でも3番札にピンクのエレベーター記号が無い。EV記号のある出入口は1・4・5・8・9・12番＋北3西4単独で、公式施設概要「付6箇所＋単独1箇所」と一致する。ESは両図ともエスカレーター記号・凡例が無く図で不明（無いとは図から言えない）。 [src: exit-data chikaho-chikaho03]

## ko

- 종별: 호텔 / 지역: odori [src: CSV id=tokeidai 원본 데이터 CSV 기록]
- 주소: 北2条西3丁目1-35 [unconfirmed: 주소는 원본 데이터 기재뿐이며 공식 URL과의 대조 기록이 없음]
- 공식 확인 상태: 公式確認済 [src: CSV id=tokeidai 원본 데이터 CSV 기록]

### 지하 경로

1. 지하에서 이 출구를 향한다(사이트 데이터의 최기 출구): 「チ・カ・ホ3番出入口」 [src: CSV id=tokeidai 원본 데이터 CSV 기록]
   - 공식 교통 페이지에 기재된 출구: 「地下歩行空間（チ・カ・ホ）3番出口」 [src: http://www.hoteltokeidai.co.jp/%E4%BA%A4%E9%80%9A%E3%83%BB%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9 공식 교통 페이지 기재 원문 인용]
   - 지하 통로 내의 갈림길·꺾이는 지점은 미확인. 현장 안내 표지를 따를 것. [unconfirmed: 미확인]
2. 이 출구에서 지상으로 올라간다 (치카호(삿포로역앞대로 지하보행공간) 3번 출구) [src: exit-data chikaho-chikaho03]
3. 지상에 올라온 뒤의 좌우·방위·지상 거리·랜드마크는 미확인(공식 출처가 없어 감사에서 삭제) [unconfirmed: 미확인]
   - 도보(공식 기재): 「出口からすぐ30m」 [src: http://www.hoteltokeidai.co.jp/%E4%BA%A4%E9%80%9A%E3%83%BB%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9 공식 교통 페이지 기재 원문 인용]

### 캐리어/엘리베이터

- 공식 도면에 이 출구의 엘리베이터 기호 없음(데이터상 없음) [src: https://www.sapporo-chikamichi.jp/files/download/52/chikahomap_202609.pdf 출구 데이터의 공식 도면 확인 메모(원문은 감사 메모)]
- 지상행 에스컬레이터 유무 미확인 [unconfirmed: 미확인]

### 눈길 주의

- 눈·결빙 상황과 주의는 미확인(공식 출처가 없어 감사에서 삭제) [unconfirmed: 미확인]

### 미확인 사항

- 데이터에 미확인 사항 기재 없음(전부 확인됐다는 뜻은 아님) [src: CSV id=tokeidai 원본 데이터 CSV 기록]

### 출처

- 공식 URL: http://www.hoteltokeidai.co.jp/%E4%BA%A4%E9%80%9A%E3%83%BB%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9 [src: CSV id=tokeidai]
- 출구 데이터 출처: https://hokkaidodo.jp/sapporo-underground/s/chikaho03/ ; https://hokkaidodo.jp/sapporo-underground/c/chikaho/; https://www.sapporo-chikamichi.jp/files/download/52/chikahomap_202609.pdf [src: exit-data chikaho-chikaho03]
- 원본 데이터: `~/workspace/sqj-hard5/02-hotels.csv` (id=tokeidai); `~/workspace/sqj-list5/out/01-exits.json` (exit id=chikaho-chikaho03) [src: CSV]

### 감사 메모

- actions: dir_estimate_deleted;bearing_deleted;distance_deleted;landmark_deleted;snow_deleted;site_walk_deleted;address_unconfirmed [src: audit 2026-12-15 list6-2]
- EV/ES根拠（日本語原文）: EVなし（図上）: 全体図p.1で3番札に「EV」枠が無く、十街区MAP p.1でも3番札にピンクのエレベーター記号が無い。EV記号のある出入口は1・4・5・8・9・12番＋北3西4単独で、公式施設概要「付6箇所＋単独1箇所」と一致する。ESは両図ともエスカレーター記号・凡例が無く図で不明（無いとは図から言えない）。 [src: exit-data chikaho-chikaho03]

## zh-cn

- 类别: 酒店 / 区域: odori [src: CSV id=tokeidai 原始资料CSV记录]
- 地址: 北2条西3丁目1-35 [unconfirmed: 地址仅为原始资料记载，无与官方URL核对的记录]
- 官方确认状态: 公式確認済 [src: CSV id=tokeidai 原始资料CSV记录]

### 地下路线

1. 在地下前往这个出口（网站资料的最寄出口）: 「チ・カ・ホ3番出入口」 [src: CSV id=tokeidai 原始资料CSV记录]
   - 官方交通页记载的出口: 「地下歩行空間（チ・カ・ホ）3番出口」 [src: http://www.hoteltokeidai.co.jp/%E4%BA%A4%E9%80%9A%E3%83%BB%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9 官方交通页记载原文引用]
   - 地下通道内的转弯・分岔未确认。请依现场指示牌。 [unconfirmed: 未确认]
2. 由这个出口上到地面 (札幌站前大道地下步行街（Chi-Ka-Ho） 3号出口) [src: exit-data chikaho-chikaho03]
3. 上到地面后的左右・方位・地面距离・地标未确认（无官方出处，审计时删除） [unconfirmed: 未确认]
   - 步行（官方记载）: 「出口からすぐ30m」 [src: http://www.hoteltokeidai.co.jp/%E4%BA%A4%E9%80%9A%E3%83%BB%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9 官方交通页记载原文引用]

### 行李箱／电梯

- 官方图上此出口无电梯记号（资料上无） [src: https://www.sapporo-chikamichi.jp/files/download/52/chikahomap_202609.pdf 出口资料的官方图确认备注（原文见审计备注）]
- 有无通往地面的自动扶梯未确认 [unconfirmed: 未确认]

### 雪地注意

- 雪・结冰状况与注意未确认（无官方出处，审计时删除） [unconfirmed: 未确认]

### 未确认事项

- 资料中无未确认事项记载（不代表全部已确认） [src: CSV id=tokeidai 原始资料CSV记录]

### 出处

- 官方URL: http://www.hoteltokeidai.co.jp/%E4%BA%A4%E9%80%9A%E3%83%BB%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9 [src: CSV id=tokeidai]
- 出口资料出处: https://hokkaidodo.jp/sapporo-underground/s/chikaho03/ ; https://hokkaidodo.jp/sapporo-underground/c/chikaho/; https://www.sapporo-chikamichi.jp/files/download/52/chikahomap_202609.pdf [src: exit-data chikaho-chikaho03]
- 原始资料: `~/workspace/sqj-hard5/02-hotels.csv` (id=tokeidai); `~/workspace/sqj-list5/out/01-exits.json` (exit id=chikaho-chikaho03) [src: CSV]

### 审计备注

- actions: dir_estimate_deleted;bearing_deleted;distance_deleted;landmark_deleted;snow_deleted;site_walk_deleted;address_unconfirmed [src: audit 2026-12-15 list6-2]
- EV/ES根拠（日本語原文）: EVなし（図上）: 全体図p.1で3番札に「EV」枠が無く、十街区MAP p.1でも3番札にピンクのエレベーター記号が無い。EV記号のある出入口は1・4・5・8・9・12番＋北3西4単独で、公式施設概要「付6箇所＋単独1箇所」と一致する。ESは両図ともエスカレーター記号・凡例が無く図で不明（無いとは図から言えない）。 [src: exit-data chikaho-chikaho03]
