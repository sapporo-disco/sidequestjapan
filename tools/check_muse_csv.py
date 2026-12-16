#!/usr/bin/env python3
"""MuseのCSV（data/05〜14）の点検。2026-12-15 Claude。

使い方:
  python3 tools/check_muse_csv.py data/            data/ の 05〜14 を全部点検
  python3 tools/check_muse_csv.py data/08-gates.csv 1つだけ点検
  python3 tools/check_muse_csv.py --init data/     ひな形（見出し行だけのCSV）を無い物だけ作る

NG（直すまで報告しない）:
  列名が決まり（tools/muse_csv_schema.json）と違う / id が空・重複 / 同じ中身の行が2つ /
  出典URLが無い・http で始まらない / 判定が「確定」「候補」空欄以外 /
  「確定」なのに写真か証拠が空 / 方角・通路の側が 北・南・東・西・空欄以外 /
  数の列に数以外 / 時刻が 7:30 や 23:00 の形でない / 種類が決まりの一覧に無い /
  node が地下の図に無い / x と z の片方だけ / 決まりに無い 05〜14 のファイル名
WARN（見て直す）:
  列の並びが違う / 近い出口が地図に無い番号 / x,z が node から 400m 以上離れている /
  写真ファイルが見つからない
終了コードは NG があれば 1。
"""
import csv, json, os, re, sys, math

HERE = os.path.dirname(os.path.abspath(__file__))
SCHEMA = json.load(open(os.path.join(HERE, 'muse_csv_schema.json'), encoding='utf-8'))
PLAN_PATH = os.path.join(HERE, '..', 'dist', 'ja', 'node-pick', 'plan.json')
EXITS_JSON = os.path.join(HERE, '..', 'dist', 'underground', 'areas', 'exits.json')
PLAN = json.load(open(PLAN_PATH, encoding='utf-8'))
NODES = PLAN['nodes']
EXIT_CODES = {e[2] for e in PLAN['exits']}
try:
    _ej = json.load(open(EXITS_JSON, encoding='utf-8'))
    EXIT_CODES |= {e['code'] for e in _ej.get('exits', [])}
except Exception:
    pass

DIR_COLS = {'方角', '通路の側'}
NUM_COLS = {'幅m', '天井高m', '段数', '踊り場の数', '並び順', '順番', '距離m', 'x', 'z'}
TIME_COLS = {'開く時刻', '閉まる時刻'}
DIRS = {'北', '南', '東', '西', ''}
TIME_RE = re.compile(r'^([01]?\d|2[0-9]):[0-5]\d$')
URL_RE = re.compile(r'^https?://\S+$')
NAME_RE = re.compile(r'^(0[5-9]|1[0-4])-.+\.csv$')


def columns(fname):
    return SCHEMA['files'][fname] + SCHEMA['common_end']


def read_rows(path):
    with open(path, encoding='utf-8-sig', newline='') as f:
        r = csv.reader(f)
        rows = [row for row in r]
    if not rows:
        return [], []
    head = [h.strip() for h in rows[0]]
    body = []
    for i, row in enumerate(rows[1:], start=2):
        if not any(c.strip() for c in row):
            continue
        row = row + [''] * (len(head) - len(row))
        body.append((i, {h: row[k].strip() for k, h in enumerate(head)}))
    return head, body


def check_file(path, ng, warn, folder=None):
    fname = os.path.basename(path)
    tag0 = fname
    if fname not in SCHEMA['files']:
        if NAME_RE.match(fname) and not fname.startswith('05-sapporo'):
            ng.append(f'{tag0}: 決まりに無いファイル名（{", ".join(SCHEMA["files"])} のどれか）')
        return []
    want = columns(fname)
    head, body = read_rows(path)
    miss = [c for c in want if c not in head]
    extra = [c for c in head if c not in want]
    if miss:
        ng.append(f'{tag0}: 列が足りない {miss}')
    if extra:
        ng.append(f'{tag0}: 決まりに無い列 {extra}')
    if not miss and not extra and head != want:
        warn.append(f'{tag0}: 列の並びが決まりと違う（--init のひな形に合わせる）')
    if miss:
        return body
    ids, seen = {}, {}
    kinds = SCHEMA['kinds'].get(fname)
    for ln, r in body:
        tag = f'{fname}:{ln}行 {r.get("id","")}'
        if not r['id']:
            ng.append(f'{tag}: id が空')
        elif r['id'] in ids:
            ng.append(f'{tag}: id が {ids[r["id"]]}行と重複')
        else:
            ids[r['id']] = ln
        key = tuple(v for k, v in r.items() if k not in ('id', '備考'))
        if key in seen:
            ng.append(f'{tag}: {seen[key]}行と同じ中身')
        else:
            seen[key] = ln
        urls = [u for u in re.split(r'[\s;、]+', r['出典URL']) if u]
        if not urls:
            ng.append(f'{tag}: 出典URLが無い')
        elif not all(URL_RE.match(u) for u in urls):
            ng.append(f'{tag}: 出典URLが http で始まらない「{r["出典URL"]}」')
        if r['判定'] not in SCHEMA['judge']:
            ng.append(f'{tag}: 判定「{r["判定"]}」は 確定・候補・空欄 のどれか')
        if r['判定'] == '確定':
            if not r['写真']:
                ng.append(f'{tag}: 確定なのに写真が空')
            if not r['証拠']:
                ng.append(f'{tag}: 確定なのに証拠が空（何を見て決めたか1行）')
        for c in DIR_COLS & r.keys():
            if r[c] not in DIRS:
                ng.append(f'{tag}: {c}「{r[c]}」は 北・南・東・西・空欄 のどれか')
        for c in NUM_COLS & r.keys():
            if r[c]:
                try:
                    float(r[c])
                except ValueError:
                    ng.append(f'{tag}: {c}「{r[c]}」が数でない（単位を書かない）')
        for c in TIME_COLS & r.keys():
            if r[c] and not TIME_RE.match(r[c]):
                ng.append(f'{tag}: {c}「{r[c]}」は 7:30 の形（24時以降は 24:30）')
        if kinds is not None and '種類' in r and r['種類'] not in kinds:
            ng.append(f'{tag}: 種類「{r["種類"]}」は {"・".join(kinds)} のどれか')
        if 'node' in r:
            if r['node'] and r['node'] not in NODES:
                ng.append(f'{tag}: node「{r["node"]}」は地下の図に無い（位置ピッカーで取る）')
            if bool(r['x']) != bool(r['z']):
                ng.append(f'{tag}: x と z は両方書くか両方空にする')
            if r['node'] in NODES and r['x'] and r['z']:
                try:
                    n = NODES[r['node']]
                    d = math.hypot(float(r['x']) - n[0], float(r['z']) - n[1])
                    if d > 400:
                        warn.append(f'{tag}: x,z が node {r["node"]} から {d:.0f}m 離れている')
                except ValueError:
                    pass
        if '近い出口' in r and r['近い出口'] and r['近い出口'] not in EXIT_CODES:
            warn.append(f'{tag}: 近い出口「{r["近い出口"]}」は地図に無い番号（例 C13・O2・SP22・S4・BC1）')
        for col in ('写真', '出た所の写真'):
            for p in [p for p in re.split(r'[\s;、]+', r.get(col, '')) if p]:
                if URL_RE.match(p) or folder is None:
                    continue
                if not any(os.path.exists(os.path.join(folder, d, p)) for d in ('', '..', '../refs', 'photos')):
                    warn.append(f'{tag}: 写真「{p}」が見つからない')
    return body


def init(folder):
    os.makedirs(folder, exist_ok=True)
    made = []
    for fname in SCHEMA['files']:
        p = os.path.join(folder, fname)
        if os.path.exists(p):
            continue
        with open(p, 'w', encoding='utf-8', newline='') as f:
            csv.writer(f).writerow(columns(fname))
        made.append(fname)
    print('ひな形を作った:', ', '.join(made) if made else '（全部もうある）')


def run(target):
    ng, warn = [], []
    if os.path.isdir(target):
        files = sorted(f for f in os.listdir(target) if NAME_RE.match(f))
        folder = target
    else:
        files, folder = [os.path.basename(target)], os.path.dirname(target) or '.'
    counts = []
    for f in files:
        body = check_file(os.path.join(folder, f), ng, warn, folder)
        if f in SCHEMA['files']:
            counts.append(f'{f} {len(body)}行（確定{sum(1 for _, r in body if r.get("判定") == "確定")}）')
    missing = [f for f in SCHEMA['files'] if os.path.isdir(target) and f not in files]
    print('点検:', '、'.join(counts) if counts else '対象のCSVが無い')
    if missing:
        print('まだ無い:', '、'.join(missing), '（--init でひな形）')
    for m in ng:
        print('NG  ', m)
    for m in warn:
        print('WARN', m)
    print(f'NG {len(ng)} / WARN {len(warn)}')
    return 1 if ng else 0


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        print(__doc__)
        sys.exit(2)
    if a[0] == '--init':
        init(a[1] if len(a) > 1 else 'data')
        sys.exit(0)
    sys.exit(run(a[0]))
