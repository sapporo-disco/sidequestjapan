# 3D 区画写真（自動撮影）

撮影 2026/12/17 2:41:02 JST・commit d67a57f

丸の色 = tools/check_world.js が実際の地図データ（PLATEAU・OSM）とズレていると判定した物：赤 道路上、橙 建物が道路にはみ出し、紫 下に実際の建物がない、黄 通りに対して斜め、茶 実際の屋根より高すぎ、緑 公園・広場が道路をふさぐ、水色 広場・校庭が建物の上、ピンク 看板が建物から離れている、青 川が水面の外。
全体で 道路上 2742 件・看板 155 件・川 0 件・はみ出し 4 件・建物なし 24 件・斜め 22 件・高すぎ 13 件・道路ふさぎ 29 件・建物の上の広場 34 件。

3枚目「地図重ね」= 真上の写真に実際の地図を線で重ねたもの：黄 車道の端（道路の幅は種類ごとの仮の幅）、水色 実際の建物の輪郭（実際の屋根の高さに描く）、青 川と水面、緑 公園。3Dの物がこの線から外れていたらズレ。
「差分」= 前回の撮影から変わった所を赤く塗った画像（0.5%以上変わった区画だけ）。真上の写真は上が北。

## 本番 /ja/underground/

### 札幌駅北口・西（x -300, z -1050）ズレ 21

<img src="live_-1050_-300_top.png" width="420"> <img src="live_-1050_-300_map.png" width="420"> <img src="live_-1050_-300_ob.png" width="420">

- 道路上 signPlane<kinokuniya|Plane (-270.3,-938)
- 道路上 signPlane<sumitomoSite|Plane (-297,-826.4)
- 広場・校庭が建物の上 flatRing<northPlaza|Ring (-179.6,-1190.7)
- 公園・広場が道路をふさぐ flatRing<northPlaza|Ring (-179.6,-1190.7)
- 広場・校庭が建物の上 flatRing<northPlaza|Ring (-179.8,-1192.1)
- 公園・広場が道路をふさぐ flatRing<northPlaza|Ring (-179.8,-1192.1)
- 公園・広場が道路をふさぐ flatRing<northPlaza|Ring (-177.9,-1181.8)
- 道路上 northPlaza<landmarks|Box (-55.9,-1187.2)
- 道路上 signPlane<northPlaza|Plane (-57.8,-1219.4)
- 道路上 northPlaza<landmarks|Sphere (-168.8,-1160.1)
- 建物が道路にはみ出し koban<landmarks|Box (-173,-863)
- 道路上 koban<landmarks|Plane (-171.9,-857)
- …ほか

### 札幌駅北口・駅前通（x 0, z -1050）ズレ 28

<img src="live_-1050_0_top.png" width="420"> <img src="live_-1050_0_map.png" width="420"> <img src="live_-1050_0_ob.png" width="420">

- 道路上 texPlane<himawari|Plane (17.7,-875.7)
- 実際の屋根より高すぎ tokyu<landmarks|Box (45.8,-866.3)
- 道路上 texPlane<tokyu|Plane (118.7,-895.4)
- 広場・校庭が建物の上 flatRing<northPlaza|Ring (-179.6,-1190.7)
- 公園・広場が道路をふさぐ flatRing<northPlaza|Ring (-179.6,-1190.7)
- 広場・校庭が建物の上 flatRing<northPlaza|Ring (-179.8,-1192.1)
- 公園・広場が道路をふさぐ flatRing<northPlaza|Ring (-179.8,-1192.1)
- 公園・広場が道路をふさぐ flatRing<northPlaza|Ring (-177.9,-1181.8)
- 広場・校庭が建物の上 flatRing<northPlaza|Ring (-30.3,-1192)
- 公園・広場が道路をふさぐ flatRing<northPlaza|Ring (-30.3,-1192)
- 道路上 northPlaza<landmarks|Box (-55.9,-1187.2)
- 道路上 signPlane<northPlaza|Plane (-57.8,-1219.4)
- …ほか

### 札幌駅北口・東（x 300, z -1050）ズレ 39

<img src="live_-1050_300_top.png" width="420"> <img src="live_-1050_300_map.png" width="420"> <img src="live_-1050_300_ob.png" width="420">

- 実際の屋根より高すぎ tokyu<landmarks|Box (45.8,-866.3)
- 道路上 texPlane<tokyu|Plane (118.7,-895.4)
- 道路上 winterTree<soseiRiver|Cylinder (246,-1068)
- 道路上 winterTree<soseiRiver|Cylinder (272,-1068)
- 道路上 winterTree<soseiRiver|Cylinder (249.1,-1050.8)
- 道路上 winterTree<soseiRiver|Cylinder (275.1,-1050.8)
- 道路上 winterTree<soseiRiver|Cylinder (252.2,-1033.6)
- 道路上 winterTree<soseiRiver|Cylinder (278.2,-1033.6)
- 道路上 winterTree<soseiRiver|Cylinder (255.2,-1016.3)
- 道路上 winterTree<soseiRiver|Cylinder (281.2,-1016.3)
- 道路上 winterTree<soseiRiver|Cylinder (258.3,-999.1)
- 道路上 winterTree<soseiRiver|Cylinder (284.3,-999.1)
- …ほか

### 札幌駅北口・創成川東（x 600, z -1050）ズレ 9

<img src="live_-1050_600_top.png" width="420"> <img src="live_-1050_600_map.png" width="420"> <img src="live_-1050_600_ob.png" width="420">

- 道路上 winterTree|Cylinder (569,-877)
- 道路上 winterTree|Cylinder (555,-953)
- 道路上 winterTree|Cylinder (573,-929)
- 道路上 winterTree|Icosahedron (598,-793.2)
- 道路上 winterTree|Icosahedron (418.9,-980.3)
- 道路上 winterTree|Icosahedron (562.3,-911.9)
- 道路上 winterTree|Icosahedron (554.9,-953.5)
- 道路上 winterTree|Icosahedron (572.4,-928.7)
- 道路上 winterTree|Icosahedron (553.4,-1032.2)
- 道路上 winterTree|Icosahedron (711.8,-807.7)
- 道路上 winterTree|Icosahedron (664.1,-1045.2)
- 看板が建物から離れている signPlane<drugstoreSigns|Plane (550,-1153.9)

### 札幌駅南口・西（x -300, z -750）ズレ 52

<img src="live_-750_-300_top.png" width="420"> <img src="live_-750_-300_map.png" width="420"> <img src="live_-750_-300_ob.png" width="420">

- 道路上 signPlane<kinokuniya|Plane (-270.3,-938)
- 道路上 signPlane<sumitomoSite|Plane (-297,-826.4)
- 道路上 ekimaeDori<landmarks|Box (-84,-640)
- 道路上 signPlane<wallText|Plane (-88.1,-639.2)
- 広場・校庭が建物の上 ribbon<akarenga| (-338.5,-571.2)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-148.6,-603.8)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-152,-622)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-186.5,-604.9)
- 公園・広場が道路をふさぐ kita3Plaza<landmarks|Box (-186.5,-604.9)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-133.1,-618.9)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-187,-596.6)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-166.8,-600.4)
- …ほか

### 札幌駅南口・駅前通（x 0, z -750）ズレ 68

<img src="live_-750_0_top.png" width="420"> <img src="live_-750_0_map.png" width="420"> <img src="live_-750_0_ob.png" width="420">

- 道路上 texPlane<himawari|Plane (17.7,-875.7)
- 実際の屋根より高すぎ tokyu<landmarks|Box (45.8,-866.3)
- 道路上 texPlane<tokyu|Plane (118.7,-895.4)
- 道路上 ekimaeDori<landmarks|Box (-84,-640)
- 道路上 signPlane<wallText|Plane (-88.1,-639.2)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-148.6,-603.8)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-152,-622)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-186.5,-604.9)
- 公園・広場が道路をふさぐ kita3Plaza<landmarks|Box (-186.5,-604.9)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-133.1,-618.9)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-187,-596.6)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-166.8,-600.4)
- …ほか

### 札幌駅南口・東（x 300, z -750）ズレ 73

<img src="live_-750_300_top.png" width="420"> <img src="live_-750_300_map.png" width="420"> <img src="live_-750_300_ob.png" width="420">

- 実際の屋根より高すぎ tokyu<landmarks|Box (45.8,-866.3)
- 道路上 texPlane<tokyu|Plane (118.7,-895.4)
- 道路上 winterTree<soseiRiver|Cylinder (258.3,-999.1)
- 道路上 winterTree<soseiRiver|Cylinder (284.3,-999.1)
- 道路上 winterTree<soseiRiver|Cylinder (261.4,-981.9)
- 道路上 winterTree<soseiRiver|Cylinder (287.4,-981.9)
- 道路上 winterTree<soseiRiver|Cylinder (264.5,-964.7)
- 道路上 winterTree<soseiRiver|Cylinder (290.5,-964.7)
- 道路上 winterTree<soseiRiver|Cylinder (267.6,-947.5)
- 道路上 winterTree<soseiRiver|Cylinder (293.6,-947.5)
- 道路上 winterTree<soseiRiver|Cylinder (268,-945)
- 道路上 winterTree<soseiRiver|Cylinder (294,-945)
- …ほか

### 札幌駅南口・創成川東（x 600, z -750）ズレ 19

<img src="live_-750_600_top.png" width="420"> <img src="live_-750_600_map.png" width="420"> <img src="live_-750_600_ob.png" width="420">

- 道路上 winterTree<soseiRiver|Cylinder (342.2,-685.1)
- 道路上 winterTree<soseiRiver|Cylinder (346.4,-662.3)
- 道路上 winterTree<soseiRiver|Cylinder (349.9,-643.9)
- 道路上 winterTree<soseiRiver|Cylinder (352.9,-628.8)
- 道路上 winterTree<soseiRiver|Cylinder (355.8,-613.6)
- 道路上 winterTree<soseiRiver|Cylinder (358.8,-598.5)
- 道路上 winterTree<soseiRiver|Cylinder (361.7,-583.4)
- 道路上 winterTree<soseiRiver|Cylinder (364.6,-568.3)
- 道路上 winterTree<soseiRiver|Cylinder (341.6,-553.2)
- 道路上 winterTree<soseiRiver|Cylinder (367.6,-553.2)
- 道路上 winterTree<soseiRiver|Cylinder (342.6,-548.2)
- 道路上 winterTree<soseiRiver|Cylinder (368.6,-548.2)
- …ほか

### 北2条〜北1条・西（x -300, z -450）ズレ 0

<img src="live_-450_-300_top.png" width="420"> <img src="live_-450_-300_map.png" width="420"> <img src="live_-450_-300_ob.png" width="420"> <img src="live_-450_-300_top_diff.png" width="420">

- 道路上 ekimaeDori<landmarks|Box (-84,-640)
- 道路上 signPlane<wallText|Plane (-88.1,-639.2)
- 広場・校庭が建物の上 ribbon<akarenga| (-338.5,-571.2)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-148.6,-603.8)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-152,-622)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-186.5,-604.9)
- 公園・広場が道路をふさぐ kita3Plaza<landmarks|Box (-186.5,-604.9)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-133.1,-618.9)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-187,-596.6)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-166.8,-600.4)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-146.7,-604.1)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-126.5,-607.9)

### 北2条〜北1条・駅前通（x 0, z -450）ズレ 78

<img src="live_-450_0_top.png" width="420"> <img src="live_-450_0_map.png" width="420"> <img src="live_-450_0_ob.png" width="420">

- 道路上 ekimaeDori<landmarks|Box (-84,-640)
- 道路上 signPlane<wallText|Plane (-88.1,-639.2)
- 道路上 soseiSquare<landmarks|Sphere (224,-419)
- 道路上 clockTower<landmarks|Box (157.6,-404.2)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-148.6,-603.8)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-152,-622)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-186.5,-604.9)
- 公園・広場が道路をふさぐ kita3Plaza<landmarks|Box (-186.5,-604.9)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-133.1,-618.9)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-187,-596.6)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-166.8,-600.4)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-146.7,-604.1)
- …ほか

