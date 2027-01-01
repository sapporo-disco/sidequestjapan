# すすきのの冬の道と夜の質感（2027-01-01 Claude、v238）

アニキ「澄川マップと比べたら安っぽい」への直し。澄川のやり方（先に計算して焼く）だけ使い、澄川のコードは入れていない。

- **地面**（`SNW`）: わだちの雪・濡れた車線・店の前の濡れた舗装・縁石の雪の列と雪山。看板と街灯の光、足元の影、道ぞいの店の映り込みは先に計算した絵4枚から読む。
- **空**: 夜にすすきのの近くにいる時だけ、街明かりを受けた曇り空と、青みを抜いた空気（`SNW.night` が 0〜1。遠い・高い・昼は 0 で前のまま）。
- **測量データの箱のビル**（`susF`、南1条〜中島公園）: 1棟ごとの壁・窓・店先・シャッター・看板の箱。字は読めない印（本当の店名を調べていないため）。昼も同じ絵。
- **街灯・縦看板**: `SNW.LAMP`、`SNW.SLEEVE`。
- 隠れて見えないビルを塗らないため、深さだけ先に描く（`SNW.depth`）。
- `?snw=0` で前の地面と空（箱のビルの絵は新しいまま）。

## 焼き直し（ビルや看板を変えたら）約3分
```
npm install --prefix DIR puppeteer-core @sparticuz/chromium ; export NODE_PATH=DIR/node_modules   # numpy scipy Pillow も要る
node tools/nightlook/capture.js dist CAP          # 地図そのものから、店の並び6枚と上から1枚
python3 tools/nightlook/bake.py CAP               # ground.webp light.webp strip.webp
python3 tools/nightlook/tile.py                   # わだちの絵 rut.webp（変えた時だけ）
node tools/check_nightlook.js --selftest
node tools/nightlook/shoot.js dist /tmp/out- xn,st,s5w,p-pr 20.5,13   # 同じ目線で撮る
```
- 焼いたら `SNW.V` を上げる。
- 縦看板の場所を選び直す時は `capture.js dist CAP2 snw=0` → `sleeves.py CAP2` の結果を `SNW.SLEEVE` へ。**箱のビルを本物に作り直したら、その壁の縦看板と前の街灯を外す**（check_nightlook が家の中の物を見つける）。
- v240 で恵愛・時計塔・アサヒの角・北星・交番の夜を入れて焼き直した。v241 でココノ・グリーンビルの写真合わせと東の3棟を入れて、また焼き直した。

## 根拠と推測
- 根拠: アニキの写真 2026-12-31（雪の色・わだち・濡れた車線・横断歩道・雪山・街灯の形・空の暗さ）。
- 推測: 車線と雪山と街灯の場所、箱のビルの壁・窓・店先・看板、南5条の街灯。電停の線路は雪の下（写真で見えないため描いていない）。
- iPhone の実機では見ていない。
## 重さ（同じ目線、前→後）
描く回数 923→927、三角 67.8万→74.1万、読み込み +約320KB、GPUの絵 +約18MB。
