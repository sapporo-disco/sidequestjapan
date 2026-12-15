#!/usr/bin/env python3
"""出口の写真の表（index.csv）を検査する。

使い方:
  python3 tools/check_exit_photos.py <index.csv> [--prev <前のindex.csv>]

index.csv と同じフォルダに写真（xxx.jpg か xxx.jpg.b64）がある前提。
NG が1件でもあれば終了コード1。WARN は人の目で確かめる所。

見る事:
  1. 列がそろっているか、同じ出口が2回出ていないか
  2. 写真ファイルがあるか（.jpg か .jpg.b64）
  3. 方角が 北・南・東・西（と北東などの8方位）・閉鎖・空欄 のどれかか
  4. 閉鎖中の出口（areas/exits.json の closed）に方角が入っていないか
  5. ビル一体型なのに方角が入っていないか（ビル一体型は「開口の向き」へ）
  6. 方角とカメラの向きが同じでないか（開口がカメラ側なら逆になるはず）
  7. 開口の向きと方角が食い違っていないか
  8. 確定済み（areas/exits.json の exits）と食い違っていないか
  9. --prev を付けると、前の表から方角が変わった出口の一覧
"""
import csv, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
EXITS_JSON = os.path.join(HERE, '..', 'dist', 'underground', 'areas', 'exits.json')
COLS = ['ファイル名', '出口', '方角', '開口の向き', 'カメラの向き', '目印', '出典URL', '写真URL']
DIRS = ['北', '南', '東', '西', '北東', '北西', '南東', '南西']
OPP = {'北': '南', '南': '北', '東': '西', '西': '東',
       '北東': '南西', '南西': '北東', '北西': '南東', '南東': '北西'}
EN = {'N': '北', 'S': '南', 'E': '東', 'W': '西', 'NE': '北東', 'NW': '北西', 'SE': '南東', 'SW': '南西'}

# 出口の名前 → 出口データのコード
# 地下街・通路の名前を先に見る（「オーロラタウン9番 大通公園2丁目出口」は大通駅ではない）
PREFIX = [('オーロラ', 'AT'), ('ポールタウン', 'PT'), ('アピア', 'AP'), ('チ・カ・ホ', 'C'),
          ('チカホ', 'C'), ('北口地下歩道', 'KN'), ('北1条', 'K1'), ('西2丁目', 'N2'),
          ('バスセンター', 'BC'), ('豊水すすきの', 'HS'), ('大通', 'O'), ('さっぽろ', 'SP'),
          ('すすきの', 'S')]


def code_of(name):
    m = re.search(r'([A-Za-z]?-?\d+[A-Za-z]?)\s*番', name) or re.search(r'(\d+[A-Za-z]?)', name)
    if not m:
        return None
    num = m.group(1).replace('-', '').upper()
    num = re.sub(r'^S(?=\d)', '', num) if 'アピア' in name else num
    for key, pre in PREFIX:
        if key in name:
            return pre + num
    return None


def cam_dir(s):
    """「北向き（南から撮影）」→ 北。「東寄り」→ 東。読めなければ None。"""
    s = (s or '').strip()
    if not s:
        return None
    s = re.sub(r'（.*?）|\(.*?\)', '', s)
    for d in sorted(DIRS, key=len, reverse=True):
        if s.startswith(d):
            return d
    return None


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    path = argv[1]
    prev = argv[argv.index('--prev') + 1] if '--prev' in argv else None
    folder = os.path.dirname(os.path.abspath(path))
    ex = json.load(open(EXITS_JSON, encoding='utf-8'))
    confirmed = {e['code']: EN.get(e['climb'], e['climb']) for e in ex['exits']}
    closed = set()
    for c in ex.get('closed', []):
        pre = dict(PREFIX).get(c['station'].replace('駅', ''), None)
        for n in c['nums']:
            if pre:
                closed.add(pre + n)

    ng, warn = [], []
    rows = list(csv.DictReader(open(path, encoding='utf-8-sig')))
    if not rows:
        print('NG 表が空')
        return 1
    miss = [c for c in COLS if c not in rows[0]]
    if miss:
        ng.append('列が足りない: ' + '・'.join(miss))
    seen = {}
    for i, r in enumerate(rows, start=2):
        name = (r.get('出口') or '').strip()
        tag = f'{i}行目 {name}'
        code = code_of(name)
        f = (r.get('ファイル名') or '').strip()
        d = (r.get('方角') or '').strip()
        op = (r.get('開口の向き') or '').strip()
        cam = cam_dir(r.get('カメラの向き'))
        bld = (r.get('ビル一体型') or '').strip()

        if f and not (os.path.exists(os.path.join(folder, f)) or os.path.exists(os.path.join(folder, f + '.b64'))):
            ng.append(f'{tag}: 写真ファイルが無い（{f}）')
        if not f:
            warn.append(f'{tag}: ファイル名が空')
        key = (name, f)
        if key in seen:
            ng.append(f'{tag}: {seen[key]}行目と同じ行が2回')
        seen[key] = i

        if d and d not in DIRS and d != '閉鎖':
            ng.append(f'{tag}: 方角「{d}」は使えない（北・南・東・西・閉鎖・空欄のどれか。確認待ちは空欄にして目印欄に書く）')
            continue
        if code in closed and d not in ('', '閉鎖'):
            ng.append(f'{tag}: 閉鎖中の出口に方角「{d}」が入っている')
        if bld and bld not in ('0', 'no', 'いいえ') and d in DIRS:
            ng.append(f'{tag}: ビル一体型なのに方角が入っている（開口の向き欄へ）')
        if d in DIRS and cam and d == cam:
            warn.append(f'{tag}: 方角とカメラの向きが同じ「{d}」。開口がカメラ側なら方角は「{OPP[cam]}」のはず')
        if d in DIRS and op in DIRS and op != d:
            warn.append(f'{tag}: 開口の向き「{op}」と方角「{d}」が違う')
        if d in DIRS and not cam and not (r.get('目印') or '').strip():
            warn.append(f'{tag}: 方角「{d}」の根拠（カメラの向きか目印）が空')
        if code in confirmed and d in DIRS and confirmed[code] != d:
            ng.append(f'{tag}: 確定済みの「{confirmed[code]}」（exits.json {code}）と違う')

    if prev:
        old = {}
        for r in csv.DictReader(open(prev, encoding='utf-8-sig')):
            old[(r.get('出口') or '').strip()] = (r.get('方角') or '').strip()
        for r in rows:
            n = (r.get('出口') or '').strip()
            a, b = old.get(n), (r.get('方角') or '').strip()
            if a is not None and a != b:
                warn.append(f'前と違う: {n}「{a or "空欄"}」→「{b or "空欄"}」')

    filled = sum(1 for r in rows if (r.get('方角') or '').strip() in DIRS)
    for m in ng:
        print('NG  ', m)
    for m in warn:
        print('WARN', m)
    print(f'{len(rows)}行（方角あり{filled}） NG {len(ng)}件 WARN {len(warn)}件')
    return 1 if ng else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
