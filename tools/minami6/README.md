# 南6条の駅前通の並びと Nスタービル（2027-01-02 Claude）

Nスタービル（南5西4）、皆招楼・Strawberry Jam（N三協ビルの1階）、ススキノ中央ビル、セントラルビル（南6西3）、味の羊ヶ丘、G4ビル（南6西4）。
作り方は tools/minami5 と同じ（`engine.js` もあちらの物を使う）。ページでは絵1枚・6つの塊・ガラスの計7回で描く。

```
python3 tools/minami6/atlas.py     # 絵（全部自分で描く。写真は使わない）→ face.webp, atlas.json
node tools/minami6/build.js        # 形と光 → face.bin.gz（RAYS=24 で下見、公開前は RAYS=160）
node tools/check_minami6.js --selftest
node tools/minami6/shoot.js dist /tmp/out- i57,i58,i59,i60,i61,i62,i63,i64 both   # アニキの写真と同じ場所・向き
```
- 字: apt の fonts-noto-cjk, fonts-noto-cjk-extra, fonts-lobster。
- 絵を作り直したら build.js もやり直し、`FACE6.V` を上げる。
- 場所: a=すすきの交差点から東へm、b=南へm。ファイルの中だけ b を 205 引いてある（`FACE6.o`）。ページ側は `underground.js` の `FACE6`。
- 地面・街灯・柵・冬の街路樹は `SNW`（tools/nightlook）。冬の道の範囲を b 216 → 264 に延ばした。れんが敷きは `SNW.frag` の中（南5条と南6条の歩道）、柵は `SNW.RAIL`、木は `SNW.TREE`。
- ラウンドワンの南側（階段の出っ張り、階ごとの窓、角の縦看板）は tools/minami5 の `south()`。

## 根拠
- 夜: アニキの写真 2027-01-01（IMG_2857〜2864）。寸法は写真と PLATEAU の外形から。
- 昼と場所: Googleストリートビュー 2025年8月・2024年8月・2015年2月。G4ビルと味の羊ヶ丘は西4、皆招楼と Strawberry Jam は N三協ビルの1階の前。
## 推測
- 全部の建物の裏・屋上・店の中、夜にどの窓がつくか。セントラルビルの1階の店の並びと南側。街灯と木の、写真に写っていない所の場所。
- 大きな広告は顔や字を入れず、色と光だけ。テナントの小さい字は読めない印。Strawberry Jam の壁の飾りは省いた。
