# PLATEAU 札幌市 地下街モデル（2020, LOD4）の外形

- 出典: PLATEAU 札幌市 2020 地下街 LOD4（3D Tiles, catalog 01100_ubld_lod4）
  https://assets.cms.plateau.reearth.io/assets/9c/85884b-ae29-434e-8f48-02e20fd6397b/01100_sapporo-shi_city_2020_citygml_7_op_ubld_3dtiles_lod4/tileset.json
- 範囲: チ・カ・ホ（北3条〜大通）、大通駅まわり、オーロラタウン（〜テレビ塔）、ポールタウン、すすきの駅コンコース。
  札幌駅地下（アピア・パセオ・改札前）と500m美術館の東は入っていない。
- outline.json: bldg:GroundSurface（地下街の床の外形）を全部合わせ、0.35 m で簡略化した輪の列。
  座標は地下の局所座標（x = 100 + 駅前通から東へのm、z は南へ増える m）。underground.js の ugW() の逆変換。
  最初の輪が外側、残りは中の穴。
- 作り方（2026-12-23 Claude）:
  1. tileset.json と data/*.b3dm（107個）を落とす
  2. `node decode.js <dataフォルダ> tris.json`（npm draco3d が要る。Draco圧縮を解いて世界座標に）
  3. `python3 to_local.py`（shapely）で GroundSurface を合わせて局所座標に、簡略化して outline.json
- 使い道: `node tools/plateau_ug.js` が underground.js の PLATEAU_UG の間に書き込む（手で直さない）。
  地下道の壁はこの外形の外に出ない（buildCorridor の ugPlatClamp）。`node tools/check_plateau_ug.js` が実際のシーンで確かめる。
