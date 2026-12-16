# 3D 区画写真（自動撮影）

撮影 2026/12/16 20:57:00 JST・commit 3d7f8b6

丸の色 = tools/check_world.js が実際の地図データ（PLATEAU・OSM）とズレていると判定した物：赤 道路上、橙 建物が道路にはみ出し、紫 下に実際の建物がない、黄 通りに対して斜め、茶 実際の屋根より高すぎ、緑 公園・広場が道路をふさぐ、水色 広場・校庭が建物の上、ピンク 看板が建物から離れている、青 川が水面の外。
全体で 道路上 2745 件・看板 155 件・川 0 件・はみ出し 4 件・建物なし 25 件・斜め 22 件・高すぎ 41 件・道路ふさぎ 33 件・建物の上の広場 35 件。

3枚目「地図重ね」= 真上の写真に実際の地図を線で重ねたもの：黄 車道の端（道路の幅は種類ごとの仮の幅）、水色 実際の建物の輪郭（実際の屋根の高さに描く）、青 川と水面、緑 公園。3Dの物がこの線から外れていたらズレ。
「差分」= 前回の撮影から変わった所を赤く塗った画像（0.5%以上変わった区画だけ）。真上の写真は上が北。

## 本番 /ja/underground/

### 札幌駅北口・西（x -300, z -1050）ズレ 21

<img src="live_-1050_-300_top.png" width="420"> <img src="live_-1050_-300_map.png" width="420"> <img src="live_-1050_-300_ob.png" width="420"> <img src="live_-1050_-300_top_diff.png" width="420"> <img src="live_-1050_-300_ob_diff.png" width="420">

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

<img src="live_-1050_0_top.png" width="420"> <img src="live_-1050_0_map.png" width="420"> <img src="live_-1050_0_ob.png" width="420"> <img src="live_-1050_0_top_diff.png" width="420"> <img src="live_-1050_0_ob_diff.png" width="420">

- 実際の屋根より高すぎ himawari<landmarks|Box (32,-859)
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
- …ほか

### 札幌駅北口・東（x 300, z -1050）ズレ 39

<img src="live_-1050_300_top.png" width="420"> <img src="live_-1050_300_map.png" width="420"> <img src="live_-1050_300_ob.png" width="420"> <img src="live_-1050_300_top_diff.png" width="420"> <img src="live_-1050_300_ob_diff.png" width="420">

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

<img src="live_-1050_600_top.png" width="420"> <img src="live_-1050_600_map.png" width="420"> <img src="live_-1050_600_ob.png" width="420"> <img src="live_-1050_600_top_diff.png" width="420"> <img src="live_-1050_600_ob_diff.png" width="420">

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

<img src="live_-750_-300_top.png" width="420"> <img src="live_-750_-300_map.png" width="420"> <img src="live_-750_-300_ob.png" width="420"> <img src="live_-750_-300_top_diff.png" width="420"> <img src="live_-750_-300_ob_diff.png" width="420">

- 道路上 signPlane<kinokuniya|Plane (-270.3,-938)
- 道路上 signPlane<sumitomoSite|Plane (-297,-826.4)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (-49,-699)
- 道路上 ekimaeDori<landmarks|Box (-84,-640)
- 道路上 signPlane<wallText|Plane (-88.1,-639.2)
- 広場・校庭が建物の上 ribbon<akarenga| (-338.5,-571.2)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-148.6,-603.8)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-152,-622)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-186.5,-604.9)
- 公園・広場が道路をふさぐ kita3Plaza<landmarks|Box (-186.5,-604.9)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-133.1,-618.9)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-187,-596.6)
- …ほか

### 札幌駅南口・駅前通（x 0, z -750）ズレ 71

<img src="live_-750_0_top.png" width="420"> <img src="live_-750_0_map.png" width="420"> <img src="live_-750_0_ob.png" width="420"> <img src="live_-750_0_top_diff.png" width="420"> <img src="live_-750_0_ob_diff.png" width="420">

- 実際の屋根より高すぎ himawari<landmarks|Box (32,-859)
- 道路上 texPlane<himawari|Plane (17.7,-875.7)
- 実際の屋根より高すぎ tokyu<landmarks|Box (45.8,-866.3)
- 道路上 texPlane<tokyu|Plane (118.7,-895.4)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (68,-694)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (-49,-699)
- 道路上 ekimaeDori<landmarks|Box (-84,-640)
- 道路上 signPlane<wallText|Plane (-88.1,-639.2)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-148.6,-603.8)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-152,-622)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-186.5,-604.9)
- 公園・広場が道路をふさぐ kita3Plaza<landmarks|Box (-186.5,-604.9)
- …ほか

### 札幌駅南口・東（x 300, z -750）ズレ 73

<img src="live_-750_300_top.png" width="420"> <img src="live_-750_300_map.png" width="420"> <img src="live_-750_300_ob.png" width="420"> <img src="live_-750_300_top_diff.png" width="420"> <img src="live_-750_300_ob_diff.png" width="420">

- 実際の屋根より高すぎ tokyu<landmarks|Box (45.8,-866.3)
- 道路上 texPlane<tokyu|Plane (118.7,-895.4)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (68,-694)
- 道路上 winterTree<soseiRiver|Cylinder (258.3,-999.1)
- 道路上 winterTree<soseiRiver|Cylinder (284.3,-999.1)
- 道路上 winterTree<soseiRiver|Cylinder (261.4,-981.9)
- 道路上 winterTree<soseiRiver|Cylinder (287.4,-981.9)
- 道路上 winterTree<soseiRiver|Cylinder (264.5,-964.7)
- 道路上 winterTree<soseiRiver|Cylinder (290.5,-964.7)
- 道路上 winterTree<soseiRiver|Cylinder (267.6,-947.5)
- 道路上 winterTree<soseiRiver|Cylinder (293.6,-947.5)
- 道路上 winterTree<soseiRiver|Cylinder (268,-945)
- …ほか

### 札幌駅南口・創成川東（x 600, z -750）ズレ 19

<img src="live_-750_600_top.png" width="420"> <img src="live_-750_600_map.png" width="420"> <img src="live_-750_600_ob.png" width="420"> <img src="live_-750_600_top_diff.png" width="420"> <img src="live_-750_600_ob_diff.png" width="420">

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

### 北2条〜北1条・西（x -300, z -450）ズレ 43

<img src="live_-450_-300_top.png" width="420"> <img src="live_-450_-300_map.png" width="420"> <img src="live_-450_-300_ob.png" width="420"> <img src="live_-450_-300_top_diff.png" width="420"> <img src="live_-450_-300_ob_diff.png" width="420">

- 実際の屋根より高すぎ hotelBlock<landmarks|Box (-49,-699)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (-350,-339)
- 実際の屋根より高すぎ linkTower<landmarks|Box (-242.1,-394.2)
- 道路上 ekimaeDori<landmarks|Box (-84,-640)
- 道路上 signPlane<wallText|Plane (-88.1,-639.2)
- 広場・校庭が建物の上 ribbon<akarenga| (-338.5,-571.2)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-148.6,-603.8)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-152,-622)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-186.5,-604.9)
- 公園・広場が道路をふさぐ kita3Plaza<landmarks|Box (-186.5,-604.9)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-133.1,-618.9)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-187,-596.6)
- …ほか

### 北2条〜北1条・駅前通（x 0, z -450）ズレ 78

<img src="live_-450_0_top.png" width="420"> <img src="live_-450_0_map.png" width="420"> <img src="live_-450_0_ob.png" width="420"> <img src="live_-450_0_top_diff.png" width="420"> <img src="live_-450_0_ob_diff.png" width="420">

- 実際の屋根より高すぎ hotelBlock<landmarks|Box (68,-694)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (-49,-699)
- 実際の屋根より高すぎ linkTower<landmarks|Box (-242.1,-394.2)
- 道路上 ekimaeDori<landmarks|Box (-84,-640)
- 道路上 signPlane<wallText|Plane (-88.1,-639.2)
- 道路上 soseiSquare<landmarks|Sphere (224,-419)
- 道路上 clockTower<landmarks|Box (157.6,-404.2)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-148.6,-603.8)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-152,-622)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-186.5,-604.9)
- 公園・広場が道路をふさぐ kita3Plaza<landmarks|Box (-186.5,-604.9)
- 広場・校庭が建物の上 kita3Plaza<landmarks|Box (-133.1,-618.9)
- …ほか

### 北2条〜北1条・東（x 300, z -450）ズレ 142

<img src="live_-450_300_top.png" width="420"> <img src="live_-450_300_map.png" width="420"> <img src="live_-450_300_ob.png" width="420"> <img src="live_-450_300_top_diff.png" width="420"> <img src="live_-450_300_ob_diff.png" width="420">

- 実際の屋根より高すぎ hotelBlock<landmarks|Box (68,-694)
- 建物が道路にはみ出し busTerminal<landmarks|Box (502,-272.4)
- 道路上 soseiSquare<landmarks|Sphere (224,-419)
- 道路上 soseiSquare<landmarks|Sphere (356,-419)
- 道路上 clockTower<landmarks|Box (157.6,-404.2)
- 道路上 winterTree<soseiRiver|Cylinder (312,-707.9)
- 道路上 winterTree<soseiRiver|Cylinder (338,-707.9)
- 道路上 winterTree<soseiRiver|Cylinder (316.2,-685.1)
- 道路上 winterTree<soseiRiver|Cylinder (342.2,-685.1)
- 道路上 winterTree<soseiRiver|Cylinder (320.4,-662.3)
- 道路上 winterTree<soseiRiver|Cylinder (346.4,-662.3)
- 道路上 winterTree<soseiRiver|Cylinder (321,-659)
- …ほか

### 北2条〜北1条・創成川東（x 600, z -450）ズレ 18

<img src="live_-450_600_top.png" width="420"> <img src="live_-450_600_map.png" width="420"> <img src="live_-450_600_ob.png" width="420"> <img src="live_-450_600_top_diff.png" width="420"> <img src="live_-450_600_ob_diff.png" width="420">

- 建物が道路にはみ出し busTerminal<landmarks|Box (502,-272.4)
- 道路上 soseiSquare<landmarks|Sphere (356,-419)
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
- …ほか

### 大通・西（x -300, z -150）ズレ 19

<img src="live_-150_-300_top.png" width="420"> <img src="live_-150_-300_map.png" width="420"> <img src="live_-150_-300_ob.png" width="420"> <img src="live_-150_-300_top_diff.png" width="420"> <img src="live_-150_-300_ob_diff.png" width="420">

- 実際の屋根より高すぎ hotelBlock<landmarks|Box (-350,-339)
- 実際の屋根より高すぎ linkTower<landmarks|Box (-242.1,-394.2)
- 道路上 winterTree|Cylinder (-243,-63)
- 道路上 winterTree|Cylinder (-265,-255)
- 道路上 winterTree|Cylinder (-281,-266)
- 道路上 winterTree|Cylinder (-276,-239)
- 道路上 winterTree|Cylinder (-274,-230)
- 道路上 winterTree|Cylinder (-238,-110)
- 道路上 winterTree|Cylinder (-377,-87)
- 道路上 winterTree|Cylinder (-381,-108)
- 道路上 winterTree|Icosahedron (-243.1,-62.9)
- 道路上 winterTree|Icosahedron (-456,-395.4)
- …ほか

### 大通・駅前通（x 0, z -150）ズレ 76

<img src="live_-150_0_top.png" width="420"> <img src="live_-150_0_map.png" width="420"> <img src="live_-150_0_ob.png" width="420"> <img src="live_-150_0_top_diff.png" width="420"> <img src="live_-150_0_ob_diff.png" width="420">

- 実際の屋根より高すぎ maruiImai<landmarks|Box (222.3,-80.9)
- 道路上 texPlane<fourPla|Plane (8.7,15.1)
- 実際の屋根より高すぎ linkTower<landmarks|Box (-242.1,-394.2)
- 道路上 ekimaeDori<landmarks|Box (16,-120)
- 道路上 signPlane<wallText|Plane (11.9,-119.2)
- 道路上 clockTower<landmarks|Box (157.6,-404.2)
- 道路上 winterTree|Cylinder (-243,-63)
- 道路上 winterTree|Cylinder (116,-329)
- 道路上 winterTree|Cylinder (90,-394)
- 道路上 winterTree|Cylinder (35,-358)
- 道路上 winterTree|Cylinder (-238,-110)
- 道路上 winterTree|Icosahedron (-243.1,-62.9)
- …ほか

### 大通・東（x 300, z -150）ズレ 210

<img src="live_-150_300_top.png" width="420"> <img src="live_-150_300_map.png" width="420"> <img src="live_-150_300_ob.png" width="420"> <img src="live_-150_300_top_diff.png" width="420"> <img src="live_-150_300_ob_diff.png" width="420">

- 実際の屋根より高すぎ maruiImai<landmarks|Box (222.3,-80.9)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (346,94)
- 建物が道路にはみ出し busTerminal<landmarks|Box (502,-272.4)
- 道路上 clockTower<landmarks|Box (157.6,-404.2)
- 道路上 winterTree<soseiRiver|Cylinder (368.5,-407.6)
- 道路上 winterTree<soseiRiver|Cylinder (394.5,-407.6)
- 道路上 winterTree<soseiRiver|Cylinder (370.3,-397.8)
- 道路上 winterTree<soseiRiver|Cylinder (396.3,-397.8)
- 道路上 winterTree<soseiRiver|Cylinder (372.1,-388)
- 道路上 winterTree<soseiRiver|Cylinder (398.1,-388)
- 道路上 winterTree<soseiRiver|Cylinder (373.9,-378.2)
- 道路上 winterTree<soseiRiver|Cylinder (399.9,-378.2)
- …ほか

### 大通・創成川東（x 600, z -150）ズレ 184

<img src="live_-150_600_top.png" width="420"> <img src="live_-150_600_map.png" width="420"> <img src="live_-150_600_ob.png" width="420"> <img src="live_-150_600_top_diff.png" width="420"> <img src="live_-150_600_ob_diff.png" width="420">

- 実際の屋根より高すぎ hotelBlock<landmarks|Box (346,94)
- 建物が道路にはみ出し busTerminal<landmarks|Box (502,-272.4)
- 道路上 winterTree<soseiRiver|Cylinder (368.5,-407.6)
- 道路上 winterTree<soseiRiver|Cylinder (394.5,-407.6)
- 道路上 winterTree<soseiRiver|Cylinder (370.3,-397.8)
- 道路上 winterTree<soseiRiver|Cylinder (396.3,-397.8)
- 道路上 winterTree<soseiRiver|Cylinder (372.1,-388)
- 道路上 winterTree<soseiRiver|Cylinder (398.1,-388)
- 道路上 winterTree<soseiRiver|Cylinder (373.9,-378.2)
- 道路上 winterTree<soseiRiver|Cylinder (399.9,-378.2)
- 道路上 winterTree<soseiRiver|Cylinder (375.7,-368.4)
- 道路上 winterTree<soseiRiver|Cylinder (401.7,-368.4)
- …ほか

### 狸小路・西（x -300, z 150）ズレ 4

<img src="live_150_-300_top.png" width="420"> <img src="live_150_-300_map.png" width="420"> <img src="live_150_-300_ob.png" width="420"> <img src="live_150_-300_top_diff.png" width="420"> <img src="live_150_-300_ob_diff.png" width="420">

- 実際の屋根より高すぎ hotelBlock<landmarks|Box (-399,250)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (-501,328)
- 道路上 winterTree|Cylinder (-243,-63)
- 道路上 winterTree|Cylinder (-377,-87)
- 道路上 winterTree|Cylinder (-381,-108)
- 道路上 winterTree|Icosahedron (-243.1,-62.9)
- 道路上 winterTree|Icosahedron (-129.5,399.1)
- 道路上 winterTree|Icosahedron (-127.5,398.8)
- 道路上 winterTree|Icosahedron (-86.9,4.6)
- 道路上 winterTree|Icosahedron (-381.1,-108.7)
- 道路上 doginSite<landmarks|Box (-99,-49)
- 道路上 doginSite<landmarks|Box (-51,-49)

### 狸小路・駅前通（x 0, z 150）ズレ 55

<img src="live_150_0_top.png" width="420"> <img src="live_150_0_map.png" width="420"> <img src="live_150_0_ob.png" width="420"> <img src="live_150_0_top_diff.png" width="420"> <img src="live_150_0_ob_diff.png" width="420">

- 下に実際の建物がない nikkaSign<landmarks|Box (131.7,394.8)
- 広場・校庭が建物の上 cocono<landmarks|Plane (47.3,407.7)
- 公園・広場が道路をふさぐ susukinoNorth<landmarks|Plane (86.3,337.7)
- 公園・広場が道路をふさぐ susukinoNorth<landmarks|Plane (133,344.3)
- 公園・広場が道路をふさぐ susukinoNorth<landmarks|Plane (118.4,330.2)
- 道路上 clockPole<susukinoNorth|Box (119.7,345.6)
- 実際の屋根より高すぎ maruiImai<landmarks|Box (222.3,-80.9)
- 道路上 signPlane<touristFacilities|Plane (25,398)
- 道路上 texPlane<fourPla|Plane (8.7,15.1)
- 道路上 ekimaeDori<landmarks|Box (66,180)
- 道路上 signPlane<wallText|Plane (61.9,180.8)
- 道路上 ekimaeDori<landmarks|Box (30,330)
- …ほか

### 狸小路・東（x 300, z 150）ズレ 82

<img src="live_150_300_top.png" width="420"> <img src="live_150_300_map.png" width="420"> <img src="live_150_300_ob.png" width="420"> <img src="live_150_300_top_diff.png" width="420"> <img src="live_150_300_ob_diff.png" width="420">

- 下に実際の建物がない nikkaSign<landmarks|Box (131.7,394.8)
- 広場・校庭が建物の上 cocono<landmarks|Plane (47.3,407.7)
- 公園・広場が道路をふさぐ susukinoNorth<landmarks|Plane (86.3,337.7)
- 公園・広場が道路をふさぐ susukinoNorth<landmarks|Plane (133,344.3)
- 公園・広場が道路をふさぐ susukinoNorth<landmarks|Plane (118.4,330.2)
- 道路上 clockPole<susukinoNorth|Box (119.7,345.6)
- 実際の屋根より高すぎ maruiImai<landmarks|Box (222.3,-80.9)
- 道路上 signPlane<nijoMarket|Plane (554.1,170.4)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (279,388)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (269,200)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (346,94)
- 道路上 ekimaeDori<landmarks|Box (66,180)
- …ほか

### 狸小路・創成川東（x 600, z 150）ズレ 180

<img src="live_150_600_top.png" width="420"> <img src="live_150_600_map.png" width="420"> <img src="live_150_600_ob.png" width="420"> <img src="live_150_600_top_diff.png" width="420"> <img src="live_150_600_ob_diff.png" width="420">

- 建物が道路にはみ出し nijoMarket<landmarks|Box (606,170)
- 道路上 nijoMarket<landmarks|Box (606,165)
- 道路上 nijoMarket<landmarks|Sphere (570.9,173.1)
- 道路上 nijoMarket<landmarks|Sphere (629.9,162.1)
- 道路上 nijoMarket<landmarks|Sphere (641.7,159.9)
- 道路上 signPlane<nijoMarket|Plane (554.1,170.4)
- 道路上 signPlane<nijoMarket|Plane (575.7,166.4)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (346,94)
- 道路上 winterTree<soseiRiver|Cylinder (429.5,-94.6)
- 道路上 winterTree<soseiRiver|Cylinder (455.5,-94.6)
- 道路上 winterTree<soseiRiver|Cylinder (430,-92)
- 道路上 winterTree<soseiRiver|Cylinder (456,-92)
- …ほか

### すすきの・西（x -300, z 450）ズレ 7

<img src="live_450_-300_top.png" width="420"> <img src="live_450_-300_map.png" width="420"> <img src="live_450_-300_ob.png" width="420"> <img src="live_450_-300_top_diff.png" width="420"> <img src="live_450_-300_ob_diff.png" width="420">

- 実際の屋根より高すぎ tokyuRei<landmarks|Box (-96.3,439.4)
- 実際の屋根より高すぎ tokyuRei<landmarks|Box (-41.1,441.4)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (-399,250)
- 下に実際の建物がない hotelBlock<landmarks|Box (-232,535)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (-501,328)
- 道路上 winterTree|Icosahedron (-129.5,399.1)
- 道路上 winterTree|Icosahedron (-127.5,398.8)
- 建物が道路にはみ出し tokyuRei<landmarks|Box (-131.7,446)
- 実際の屋根より高すぎ tokyuRei<landmarks|Box (-61.9,433)
- 看板が建物から離れている signPlane<loveFacade|Plane (-331.4,705)
- 看板が建物から離れている signPlane<drugstoreSigns|Plane (-97.5,279.8)
- 看板が建物から離れている signPlane<drugstoreSigns|Plane (-140.8,217.4)

### すすきの・駅前通（x 0, z 450）ズレ 24

<img src="live_450_0_top.png" width="420"> <img src="live_450_0_map.png" width="420"> <img src="live_450_0_ob.png" width="420"> <img src="live_450_0_top_diff.png" width="420"> <img src="live_450_0_ob_diff.png" width="420">

- 下に実際の建物がない nikkaSign<landmarks|Box (131.7,394.8)
- 広場・校庭が建物の上 cocono<landmarks|Plane (47.3,407.7)
- 公園・広場が道路をふさぐ susukinoNorth<landmarks|Plane (86.3,337.7)
- 公園・広場が道路をふさぐ susukinoNorth<landmarks|Plane (133,344.3)
- 公園・広場が道路をふさぐ susukinoNorth<landmarks|Plane (118.4,330.2)
- 道路上 clockPole<susukinoNorth|Box (119.7,345.6)
- 道路上 signPlane<touristFacilities|Plane (25,398)
- 実際の屋根より高すぎ tokyuRei<landmarks|Box (-96.3,439.4)
- 実際の屋根より高すぎ tokyuRei<landmarks|Box (-41.1,441.4)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (96,681)
- 下に実際の建物がない hotelBlock<landmarks|Box (-232,535)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (-7,630)
- …ほか

### すすきの・東（x 300, z 450）ズレ 14

<img src="live_450_300_top.png" width="420"> <img src="live_450_300_map.png" width="420"> <img src="live_450_300_ob.png" width="420"> <img src="live_450_300_top_diff.png" width="420"> <img src="live_450_300_ob_diff.png" width="420">

- 下に実際の建物がない nikkaSign<landmarks|Box (131.7,394.8)
- 広場・校庭が建物の上 cocono<landmarks|Plane (47.3,407.7)
- 公園・広場が道路をふさぐ susukinoNorth<landmarks|Plane (86.3,337.7)
- 公園・広場が道路をふさぐ susukinoNorth<landmarks|Plane (133,344.3)
- 公園・広場が道路をふさぐ susukinoNorth<landmarks|Plane (118.4,330.2)
- 道路上 clockPole<susukinoNorth|Box (119.7,345.6)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (279,388)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (322,450)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (343,571)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (269,200)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (96,681)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (535,651)
- …ほか

### すすきの・創成川東（x 600, z 450）ズレ 69

<img src="live_450_600_top.png" width="420"> <img src="live_450_600_map.png" width="420"> <img src="live_450_600_ob.png" width="420"> <img src="live_450_600_top_diff.png" width="420"> <img src="live_450_600_ob_diff.png" width="420">

- 実際の屋根より高すぎ hotelBlock<landmarks|Box (343,571)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (535,651)
- 道路上 winterTree<soseiRiver|Cylinder (481.6,200.6)
- 道路上 winterTree<soseiRiver|Cylinder (507.6,200.6)
- 道路上 winterTree<soseiRiver|Cylinder (484.4,216.5)
- 道路上 winterTree<soseiRiver|Cylinder (510.4,216.5)
- 道路上 winterTree<soseiRiver|Cylinder (487.2,232.3)
- 道路上 winterTree<soseiRiver|Cylinder (513.2,232.3)
- 道路上 winterTree<soseiRiver|Cylinder (490,248.1)
- 道路上 winterTree<soseiRiver|Cylinder (516,248.1)
- 道路上 winterTree<soseiRiver|Cylinder (492.8,263.9)
- 道路上 winterTree<soseiRiver|Cylinder (518.8,263.9)
- …ほか

### すすきの南・西（x -300, z 750）ズレ 2

<img src="live_750_-300_top.png" width="420"> <img src="live_750_-300_map.png" width="420"> <img src="live_750_-300_ob.png" width="420"> <img src="live_750_-300_top_diff.png" width="420"> <img src="live_750_-300_ob_diff.png" width="420">

- 下に実際の建物がない hotelBlock<landmarks|Box (-232,535)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (-73,718)
- 道路上 winterTree|Cylinder (-341,761)
- 看板が建物から離れている signPlane<loveFacade|Plane (-331.4,705)
- 看板が建物から離れている signPlane<hotelBlock|Plane (-229.9,546.3)
- 看板が建物から離れている signPlane<hotelBlock|Plane (-217.7,532.3)
- 看板が建物から離れている signPlane<hotelBlock|Plane (-234.1,523.7)

### すすきの南・駅前通（x 0, z 750）ズレ 7

<img src="live_750_0_top.png" width="420"> <img src="live_750_0_map.png" width="420"> <img src="live_750_0_ob.png" width="420"> <img src="live_750_0_top_diff.png" width="420"> <img src="live_750_0_ob_diff.png" width="420">

- 道路上 texPlane<loveFacade|Plane (89,907.7)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (96,681)
- 下に実際の建物がない hotelBlock<landmarks|Box (-232,535)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (-73,718)
- 通りに対して斜め hotelBlock<landmarks|Box (144,990)
- 道路上 signPlane<hotelBlock|Plane (147.5,1008.7)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (18,768)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (-7,630)
- 道路上 board<susukinoDetail|Plane (113.8,511)
- 道路上 board<susukinoDetail|Plane (155.2,508)
- 看板が建物から離れている signPlane<loveFacade|Plane (-35.9,850.6)
- 看板が建物から離れている signPlane<loveFacade|Plane (162.5,919.3)

### すすきの南・東（x 300, z 750）ズレ 8

<img src="live_750_300_top.png" width="420"> <img src="live_750_300_map.png" width="420"> <img src="live_750_300_ob.png" width="420"> <img src="live_750_300_top_diff.png" width="420"> <img src="live_750_300_ob_diff.png" width="420">

- 道路上 texPlane<loveFacade|Plane (89,907.7)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (343,571)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (96,681)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (535,651)
- 通りに対して斜め hotelBlock<landmarks|Box (144,990)
- 道路上 signPlane<hotelBlock|Plane (147.5,1008.7)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (370,922)
- 道路上 board<susukinoDetail|Plane (113.8,511)
- 道路上 board<susukinoDetail|Plane (155.2,508)
- 道路上 winterTree<soseiRiver|Cylinder (534.6,496.7)
- 道路上 winterTree<soseiRiver|Cylinder (537.4,511.5)
- 道路上 winterTree<soseiRiver|Cylinder (540.2,526.4)

### すすきの南・創成川東（x 600, z 750）ズレ 5

<img src="live_750_600_top.png" width="420"> <img src="live_750_600_map.png" width="420"> <img src="live_750_600_ob.png" width="420"> <img src="live_750_600_top_diff.png" width="420"> <img src="live_750_600_ob_diff.png" width="420">

- 実際の屋根より高すぎ hotelBlock<landmarks|Box (343,571)
- 通りに対して斜め hotelBlock<landmarks|Box (563,778)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (535,651)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (370,922)
- 道路上 winterTree<soseiRiver|Cylinder (534.6,496.7)
- 道路上 winterTree<soseiRiver|Cylinder (560.6,496.7)
- 道路上 winterTree<soseiRiver|Cylinder (537.4,511.5)
- 道路上 winterTree<soseiRiver|Cylinder (563.4,511.5)
- 道路上 winterTree<soseiRiver|Cylinder (540.2,526.4)
- 道路上 winterTree<soseiRiver|Cylinder (566.2,526.4)
- 道路上 winterTree<soseiRiver|Cylinder (543,541.2)
- 道路上 winterTree<soseiRiver|Cylinder (569,541.2)

### 中島公園北・西（x -300, z 1050）ズレ 1

<img src="live_1050_-300_top.png" width="420"> <img src="live_1050_-300_map.png" width="420"> <img src="live_1050_-300_ob.png" width="420"> <img src="live_1050_-300_top_diff.png" width="420"> <img src="live_1050_-300_ob_diff.png" width="420">

- 看板が建物から離れている signPlane<drugstoreSigns|Plane (-233,1132.8)

### 中島公園北・駅前通（x 0, z 1050）ズレ 19

<img src="live_1050_0_top.png" width="420"> <img src="live_1050_0_map.png" width="420"> <img src="live_1050_0_ob.png" width="420"> <img src="live_1050_0_top_diff.png" width="420"> <img src="live_1050_0_ob_diff.png" width="420">

- 道路上 texPlane<loveFacade|Plane (89,907.7)
- 通りに対して斜め hotelBlock<landmarks|Box (8,1072)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (8,1072)
- 通りに対して斜め hotelBlock<landmarks|Box (32,1020)
- 通りに対して斜め hotelBlock<landmarks|Box (88,1127)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (88,1127)
- 通りに対して斜め hotelBlock<landmarks|Box (144,990)
- 道路上 signPlane<hotelBlock|Plane (147.5,1008.7)
- 通りに対して斜め hotelBlock<landmarks|Box (65,1177)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (65,1177)
- 下に実際の建物がない hotelBlock<landmarks|Box (-7,1255)
- 通りに対して斜め hotelBlock<landmarks|Box (207,1041)
- …ほか

### 中島公園北・東（x 300, z 1050）ズレ 14

<img src="live_1050_300_top.png" width="420"> <img src="live_1050_300_map.png" width="420"> <img src="live_1050_300_ob.png" width="420"> <img src="live_1050_300_top_diff.png" width="420"> <img src="live_1050_300_ob_diff.png" width="420">

- 道路上 texPlane<loveFacade|Plane (89,907.7)
- 通りに対して斜め parkHotel<landmarks|Box (319,1230)
- 実際の屋根より高すぎ parkHotel<landmarks|Box (319,1230)
- 通りに対して斜め parkHotel<landmarks|Box (317,1276)
- 通りに対して斜め intercontinental<landmarks|Box (428,1232)
- 下に実際の建物がない intercontinental<landmarks|Box (428,1232)
- 通りに対して斜め hotelBlock<landmarks|Box (539,1020)
- 通りに対して斜め hotelBlock<landmarks|Box (407,1047)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (407,1047)
- 通りに対して斜め hotelBlock<landmarks|Box (88,1127)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (88,1127)
- 通りに対して斜め hotelBlock<landmarks|Box (144,990)
- …ほか

### 中島公園北・創成川東（x 600, z 1050）ズレ 2

<img src="live_1050_600_top.png" width="420"> <img src="live_1050_600_map.png" width="420"> <img src="live_1050_600_ob.png" width="420"> <img src="live_1050_600_top_diff.png" width="420"> <img src="live_1050_600_ob_diff.png" width="420">

- 通りに対して斜め intercontinental<landmarks|Box (428,1232)
- 下に実際の建物がない intercontinental<landmarks|Box (428,1232)
- 通りに対して斜め hotelBlock<landmarks|Box (539,1020)
- 通りに対して斜め hotelBlock<landmarks|Box (407,1047)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (407,1047)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (370,922)
- 通りに対して斜め hotelBlock<landmarks|Box (456,1050)
- 看板が建物から離れている signPlane<intercontinental|Plane (428,1209.4)
- 看板が建物から離れている signPlane<intercontinental|Plane (428,1204.4)
- 看板が建物から離れている signPlane<landmarks|Plane (412,1202)

### 中島公園・西（x -300, z 1350）ズレ 0

<img src="live_1350_-300_top.png" width="420"> <img src="live_1350_-300_map.png" width="420"> <img src="live_1350_-300_ob.png" width="420"> <img src="live_1350_-300_top_diff.png" width="420"> <img src="live_1350_-300_ob_diff.png" width="420">

- 看板が建物から離れている signPlane<drugstoreSigns|Plane (-233,1132.8)

### 中島公園・駅前通（x 0, z 1350）ズレ 11

<img src="live_1350_0_top.png" width="420"> <img src="live_1350_0_map.png" width="420"> <img src="live_1350_0_ob.png" width="420"> <img src="live_1350_0_top_diff.png" width="420"> <img src="live_1350_0_ob_diff.png" width="420">

- 通りに対して斜め hotelBlock<landmarks|Box (88,1127)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (88,1127)
- 通りに対して斜め hotelBlock<landmarks|Box (65,1177)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (65,1177)
- 下に実際の建物がない hotelBlock<landmarks|Box (-7,1255)
- 通りに対して斜め hotelBlock<landmarks|Box (23,1175)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (23,1175)
- 実際の屋根より高すぎ nakajimaPark<landmarks|Box (46,1406.6)
- 実際の屋根より高すぎ nakajimaPark<landmarks|Box (46,1415.4)
- 道路上 winterTree<nakajimaDetail|Cylinder (92,1254)
- 広場・校庭が建物の上 nakajimaPark<landmarks|Box (46,1411)
- 看板が建物から離れている signPlane<drugstoreSigns|Plane (-233,1132.8)

### 中島公園・東（x 300, z 1350）ズレ 23

<img src="live_1350_300_top.png" width="420"> <img src="live_1350_300_map.png" width="420"> <img src="live_1350_300_ob.png" width="420"> <img src="live_1350_300_top_diff.png" width="420"> <img src="live_1350_300_ob_diff.png" width="420">

- 通りに対して斜め parkHotel<landmarks|Box (319,1230)
- 実際の屋根より高すぎ parkHotel<landmarks|Box (319,1230)
- 通りに対して斜め parkHotel<landmarks|Box (317,1276)
- 通りに対して斜め intercontinental<landmarks|Box (428,1232)
- 下に実際の建物がない intercontinental<landmarks|Box (428,1232)
- 通りに対して斜め hotelBlock<landmarks|Box (88,1127)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (88,1127)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (410,1324)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (470,1392)
- 通りに対して斜め hotelBlock<landmarks|Box (65,1177)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (65,1177)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (427,1445)
- …ほか

### 中島公園・創成川東（x 600, z 1350）ズレ 4

<img src="live_1350_600_top.png" width="420"> <img src="live_1350_600_map.png" width="420"> <img src="live_1350_600_ob.png" width="420"> <img src="live_1350_600_ob_diff.png" width="420">

- 通りに対して斜め intercontinental<landmarks|Box (428,1232)
- 下に実際の建物がない intercontinental<landmarks|Box (428,1232)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (410,1324)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (470,1392)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (427,1445)
- 公園・広場が道路をふさぐ parkHotel<landmarks|Box (353,1342)
- 道路上 parkHotel<landmarks|Box (353,1342)
- 公園・広場が道路をふさぐ parkHotel<landmarks|Box (361,1314)
- 道路上 parkHotel<landmarks|Box (361,1314)
- 公園・広場が道路をふさぐ parkHotel<landmarks|Box (361,1342)
- 道路上 parkHotel<landmarks|Box (361,1342)
- 看板が建物から離れている signPlane<intercontinental|Plane (428,1209.4)

### 中島公園南・西（x -300, z 1650）ズレ 0

<img src="live_1650_-300_top.png" width="420"> <img src="live_1650_-300_map.png" width="420"> <img src="live_1650_-300_ob.png" width="420"> <img src="live_1650_-300_top_diff.png" width="420"> <img src="live_1650_-300_ob_diff.png" width="420">

### 中島公園南・駅前通（x 0, z 1650）ズレ 2

<img src="live_1650_0_top.png" width="420"> <img src="live_1650_0_map.png" width="420"> <img src="live_1650_0_ob.png" width="420"> <img src="live_1650_0_top_diff.png" width="420"> <img src="live_1650_0_ob_diff.png" width="420">

- 実際の屋根より高すぎ nakajimaPark<landmarks|Box (46,1406.6)
- 実際の屋根より高すぎ nakajimaPark<landmarks|Box (46,1415.4)
- 下に実際の建物がない nakajimaPark<landmarks|Box (24,1628)
- 広場・校庭が建物の上 nakajimaPark<landmarks|Box (46,1411)
- 看板が建物から離れている signPlane<nakajimaPark|Plane (17.5,1593.1)
- 看板が建物から離れている signPlane<nakajimaDetail|Plane (73.6,1444.4)

### 中島公園南・東（x 300, z 1650）ズレ 0

<img src="live_1650_300_top.png" width="420"> <img src="live_1650_300_map.png" width="420"> <img src="live_1650_300_ob.png" width="420"> <img src="live_1650_300_top_diff.png" width="420"> <img src="live_1650_300_ob_diff.png" width="420">

- 実際の屋根より高すぎ hotelBlock<landmarks|Box (470,1392)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (427,1445)
- 通りに対して斜め hotelBlock<landmarks|Box (405,1826)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (405,1826)
- 実際の屋根より高すぎ nakajimaPark<landmarks|Box (46,1406.6)
- 実際の屋根より高すぎ nakajimaPark<landmarks|Box (46,1415.4)
- 広場・校庭が建物の上 nakajimaPark<landmarks|Box (46,1411)
- 看板が建物から離れている signPlane<nakajimaDetail|Plane (73.6,1444.4)

### 中島公園南・創成川東（x 600, z 1650）ズレ 0

<img src="live_1650_600_top.png" width="420"> <img src="live_1650_600_map.png" width="420"> <img src="live_1650_600_ob.png" width="420"> <img src="live_1650_600_top_diff.png" width="420"> <img src="live_1650_600_ob_diff.png" width="420">

- 実際の屋根より高すぎ hotelBlock<landmarks|Box (470,1392)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (427,1445)
- 通りに対して斜め hotelBlock<landmarks|Box (405,1826)
- 実際の屋根より高すぎ hotelBlock<landmarks|Box (405,1826)

