#!/usr/bin/env python3
"""index.csv の「判定」列が「合格」の行だけを exits.json の exits と同じ形で出力する。
使い方: python3 tools/csv_to_exits.py refs/exit-photos/index.csv
"""
import csv, json, re, sys

PREFIX = [('オーロラ', 'AT'), ('ポールタウン', 'PT'), ('アピア', 'AP'), ('チ・カ・ホ', 'C'),
          ('チカホ', 'C'), ('北口地下歩道', 'KN'), ('北1条', 'K1'), ('西2丁目', 'N2'),
          ('バスセンター', 'BC'), ('豊水すすきの', 'HS'), ('大通', 'O'), ('さっぽろ', 'SP'),
          ('すすきの', 'S')]
EN = {'北': 'N', '南': 'S', '東': 'E', '西': 'W',
      '北東': 'NE', '北西': 'NW', '南東': 'SE', '南西': 'SW'}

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

def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    exits = []
    for r in csv.DictReader(open(argv[1], encoding='utf-8-sig')):
        if (r.get('判定') or '').strip() != '合格':
            continue
        name = (r.get('出口') or '').strip()
        d = (r.get('方角') or '').strip()
        code = code_of(name)
        if not code or d not in EN:
            print(f"WARN 合格だが出力できない: {name} 方角={d}", file=sys.stderr)
            continue
        src = '／'.join(x for x in [(r.get('目印') or '').strip(),
                                     (r.get('出典URL') or '').strip(),
                                     (r.get('写真URL') or '').strip()] if x)
        exits.append({'code': code, 'climb': EN[d], 'src': f"{name}：{src}"})
    print(json.dumps({'exits': exits}, ensure_ascii=False, indent=1))
    return 0

if __name__ == '__main__':
    sys.exit(main(sys.argv))
