#!/usr/bin/env python3
"""data/05〜14 のCSVを検査する（Claude指示22:10 項目13）。

使い方: python3 tools/check_muse_csv.py [dataフォルダ]
既定は data/ 。NGが1件でもあれば終了コード1。

見る事:
  1. 出典URLの無い行（出典URL列があるCSVのみ。空欄はNG）
  2. 方角が北・南・東・西・空欄以外の行（方角列があるCSVのみ）
  3. 写真欄が空なのに「確定」の行（判定/確定列に確定・合格とあり写真欄が空）
"""
import csv, glob, os, sys

DIRS = {'北', '南', '東', '西', ''}
PHOTO_COLS = ['写真ファイル', '入口写真ファイル', 'ファイル名', '写真']
CONFIRM_COLS = ['判定', '確定', '状態']

def main(argv):
    folder = argv[1] if len(argv) > 1 else 'data'
    files = sorted(glob.glob(os.path.join(folder, '*.csv')))
    ng = []
    total = 0
    for path in files:
        rows = list(csv.DictReader(open(path, encoding='utf-8-sig')))
        total += len(rows)
        for i, r in enumerate(rows, start=2):
            tag = f'{os.path.basename(path)} {i}行目'
            # 実質欄（区間・出口等の名前とnote以外）が全部空の行は空欄行として除外
            substance = [v for k, v in r.items()
                         if k not in ('出典URL', 'ページ', '原文', 'note', '区間', '出口', '項目')
                         and (v or '').strip()]
            if '出典URL' in r and substance and not (r.get('出典URL') or '').strip():
                ng.append(f'{tag}: 出典URLが空')
            if '方角' in r and (r.get('方角') or '').strip() not in DIRS and (r.get('方角') or '').strip() != '閉鎖':
                ng.append(f'{tag}: 方角「{r.get("方角")}」は北・南・東・西・空欄以外')
            photo = ''
            for c in PHOTO_COLS:
                if c in r:
                    photo = (r.get(c) or '').strip()
                    break
            for c in CONFIRM_COLS:
                v = (r.get(c) or '').strip() if c in r else ''
                if v in ('確定', '合格') and not photo:
                    ng.append(f'{tag}: 写真欄が空なのに「{v}」')
    for m in ng:
        print('NG  ', m)
    print(f'{len(files)}ファイル {total}行 NG {len(ng)}件')
    return 1 if ng else 0

if __name__ == '__main__':
    sys.exit(main(sys.argv))
