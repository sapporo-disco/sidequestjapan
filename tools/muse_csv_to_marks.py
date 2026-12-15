#!/usr/bin/env python3
"""MuseのCSV（08 改札・10 直結ビル入口・12 EV/トイレ/ロッカー・13 目印）のうち、
点検に合格した「確定」の行を、試作ページの目印の形（marks-candidate.json）にする。2026-12-15 Claude。

使い方:
  python3 tools/muse_csv_to_marks.py data/            → data/marks-candidate.json
  python3 tools/muse_csv_to_marks.py data/ -o 出力.json
入るのは: 判定=確定、その行に NG が無い、x と z がある行だけ。
入らなかった行は理由つきで一覧に出す。試作ページに入れるかどうかは Claude が確かめてから決める。
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check_muse_csv as C

KIND = {'08-gates.csv': 'gate', '10-building-links.csv': 'building', '12-facilities.csv': 'facility', '13-landmarks.csv': 'landmark'}
LABEL = {'08-gates.csv': lambda r: r['改札名'], '10-building-links.csv': lambda r: (r['建物'] + ' ' + r['入口の名前']).strip(),
         '12-facilities.csv': lambda r: r['種類'], '13-landmarks.csv': lambda r: r['名前']}


def main(folder, out):
    marks, skipped = [], []
    for fname, kind in KIND.items():
        p = os.path.join(folder, fname)
        if not os.path.exists(p):
            continue
        ng, warn = [], []
        body = C.check_file(p, ng, warn, folder)
        bad = {m.split(' ')[0] for m in ng}  # "file:N行"
        for ln, r in body:
            key = f'{fname}:{ln}行'
            if r.get('判定') != '確定':
                continue
            if key in bad or any(m.startswith(fname + ': ') for m in ng):
                skipped.append(f'{key} {r.get("id","")}: NG がある'); continue
            if not (r.get('x') and r.get('z')):
                skipped.append(f'{key} {r.get("id","")}: x,z が無い（位置ピッカーで取る）'); continue
            m = {'id': fname[:2] + '-' + r['id'], 'kind': kind, 'label': LABEL[fname](r),
                 'x': float(r['x']), 'z': float(r['z']), 'node': r.get('node', ''),
                 'src': r['出典URL'], 'evidence': r['証拠'], 'photo': r['写真']}
            if kind == 'facility':
                m['type'] = r['種類']
            if kind == 'landmark':
                m['type'] = r['種類']
            if kind == 'gate':
                m['line'] = r['路線']; m['station'] = r['駅']
            if kind == 'building':
                m['open'] = r['開く時刻']; m['close'] = r['閉まる時刻']
            marks.append(m)
    with open(out, 'w', encoding='utf-8') as f:
        json.dump({'note': 'muse_csv_to_marks.py が作った候補。Claudeが確かめるまで試作ページには入れない', 'marks': marks}, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print(f'{out}: 目印の候補 {len(marks)}件')
    for s in skipped:
        print('入らない', s)


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        print(__doc__); sys.exit(2)
    folder = a[0]
    out = a[a.index('-o') + 1] if '-o' in a else os.path.join(folder, 'marks-candidate.json')
    main(folder, out)
