# JR札幌駅 西改札（光を焼き込んだ模型）

地下街3Dの最初の「改札を通る」場面のうち、JR西改札だけをBlenderで作り、光と影を2枚の絵に焼き込んで
`dist/underground/westgate/` に置いている（v228〜）。ページは光の計算をせず、絵を貼るだけなので軽い。

- `build.py`：形・材質・照明を作り、Cycles で焼き込み、`westgate.bin`（頂点・UV・三角形）と `meta.json`（看板の位置）を書く。
  実行：`pip install bpy pillow`（Blender 5.3 の bpy）→ `python build.py OUT 2048 64`（4コアで約15分）。
  `VIEW=1` を付けると焼かずに正面・後ろの2枚を Cycles で描いて形を確かめられる。
- `post.py OUT OUT`：焼いた絵（AgXで色を整えたPNG）をJPEGにする。
- できた `westgate-a.jpg`（壁・天井・改札機）`westgate-f.jpg`（床）`westgate.bin` と `meta.json`→`westgate.json` を `dist/underground/westgate/` へ。
- 座標はページの改札場面（buildGateScene）と同じ：改札の列が z=0、外（コンコース）が +z、歩く人の右が -x、床が y=0。
- 看板の文字・発車標・店の窓は焼かずにページ側でくっきり描く（underground.js の buildWestGateBaked）。扉・ランプ・ICの光る所も動くのでページ側。
- 根拠：アニキの西改札の写真（2026-12-11）、Museの看板・発車標の報告（作業メモ 2026-12-20、発車標の並びはアニキの写真の順）。
  実写写真は貼っていない。発車標の列車と時刻は見本（実際の時刻表ではない）。
- `?wg=0` で前の描き方（焼き込みなし）、`?introT=2&gateCam=-6.5`（手前から）`gateCam=4.5`（外から振り返る）で撮影用に止められる。
