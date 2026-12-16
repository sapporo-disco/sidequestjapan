#!/usr/bin/env python3
"""地下の図の位置を、座標を手で計らずに出す（位置ピッカーのコマンド版）。2026-12-15 Claude。

使い方（どれか1つ）:
  python3 tools/ug_pick.py C13            出口 C13 の位置
  python3 tools/ug_pick.py C13 北 20      出口 C13 から北へ20m
  python3 tools/ug_pick.py odori 東 35    node odori から東へ35m
  python3 tools/ug_pick.py 118,-500       座標そのもの
  python3 tools/ug_pick.py --list         node と出口の一覧
出力: CSVに貼る node,x,z と、一番近い通路上の点までの距離、一番近い出口。
北・南・東・西は札幌の碁盤の目の向き（地図の上が北）。
"""
import json, math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PLAN = json.load(open(os.path.join(HERE, '..', 'dist', 'ja', 'node-pick', 'plan.json'), encoding='utf-8'))
NODES = PLAN['nodes']
EXITS = {e[2]: (e[0], e[1], e[3]) for e in PLAN['exits']}
STEP = {'北': (0, -1), '南': (0, 1), '東': (1, 0), '西': (-1, 0)}


def nearest(x, z):
    """一番近い通路（edge）上の点と、その両端で近い方の node"""
    best = None
    for a, b, seg in PLAN['edges']:
        A, B = NODES[a], NODES[b]
        dx, dz = B[0] - A[0], B[1] - A[1]
        L2 = dx * dx + dz * dz or 1
        t = max(0, min(1, ((x - A[0]) * dx + (z - A[1]) * dz) / L2))
        qx, qz = A[0] + dx * t, A[1] + dz * t
        d = math.hypot(x - qx, z - qz)
        if best is None or d < best[0]:
            node = a if t < 0.5 else b
            best = (d, node, seg, a, b, t * math.sqrt(L2))
    ex = min(EXITS.items(), key=lambda kv: math.hypot(kv[1][0] - x, kv[1][1] - z))
    return best, ex[0], math.hypot(ex[1][0] - x, ex[1][1] - z)


def pick(args):
    base = args[0]
    if base in EXITS:
        x, z = EXITS[base][0], EXITS[base][1]
    elif base in NODES:
        x, z = NODES[base]
    elif ',' in base:
        x, z = (float(v) for v in base.split(','))
    else:
        sys.exit(f'「{base}」は出口番号でも node でも座標でもない（--list で一覧）')
    rest = args[1:]
    while rest:
        if len(rest) < 2 or rest[0] not in STEP:
            sys.exit('向きは 北・南・東・西、その後に m の数（例: 北 20）')
        sx, sz = STEP[rest[0]]
        m = float(rest[1])
        x, z = x + sx * m, z + sz * m
        rest = rest[2:]
    (d, node, seg, a, b, along), ex, exd = nearest(x, z)
    print(f'node,x,z = {node},{x:.1f},{z:.1f}')
    print(f'通路 {a}–{b}（{seg}）から {d:.1f}m 離れている。一番近い出口 {ex}（{exd:.0f}m）')
    if d > 15:
        print('注意: 通路から15m以上離れている。地上か建物の中なら、その旨を備考に書く')


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        print(__doc__)
        sys.exit(2)
    if a[0] == '--list':
        print('node:', ' '.join(NODES))
        print('出口:', ' '.join(sorted(EXITS)))
        sys.exit(0)
    pick(a)
