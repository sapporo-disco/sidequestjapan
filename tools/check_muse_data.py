"""Museのmuse-dataブランチ(data/)をrepoのデータと突き合わせる。使い方: python3 tools/check_muse_data.py [dataフォルダ]"""
import csv,json,re,sys,collections
UG=open('dist/underground/underground.js',encoding='utf8').read()
keys=set(re.findall(r"\[-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?,'([A-Za-z0-9_぀-鿿]+)','[a-zA-Z0-9]+'\]",UG))
def _ns(name):
  i=UG.index('var '+name+'=[');j=UG.index('];',i);return set(re.findall(r"\{n:(\d+)",UG[i:j]))
SETS={'EXITS':keys,'CHIKAHO_EXITS':_ns('CHIKAHO_EXITS'),'STN_EXITS':_ns('STN_EXITS')}
dests=set(re.findall(r"\{id:'([A-Za-z0-9_]+)'",UG))
KANA=re.compile(r'[぀-ヿ]');HANG=re.compile(r'[가-힯]')
TRAD=set('這個為們說區車號從樓館會過點體際線鐵歷營廳灣臺門開關間電話時對還邊進與鐘樂見無數價錢買賣飯麵雞魚鳥櫃廣園藝劃單變類標題頁網溫畫記憶舊')
import subprocess
D=(sys.argv[1].rstrip('/')+'/') if len(sys.argv)>1 else None
def op(n):
  if D: return open(D+n,encoding='utf-8-sig')
  import io;return io.StringIO(subprocess.check_output(['git','show','origin/muse-data:data/'+n]).decode('utf-8-sig'))
out=[]
# exits
ex=list(csv.DictReader(op('01-exits.csv')))
bad=collections.Counter();rows=collections.defaultdict(list)
ids=collections.Counter(r['id'] for r in ex)
for r in ex:
 i=r['id']
 if ids[i]>1:bad['id重複']+=1;rows['id重複'].append(i)
 if not re.search(r'https?://',r['source_urls']):bad['出典URLなし']+=1;rows['出典URLなし'].append(i)
 for part in filter(None,[q.strip() for q in r['repo_key'].split('/')]):
  a,_,k=part.partition(' ')
  if k not in SETS.get(a,set()):bad['repo_keyがrepoに無い']+=1;rows['repo_keyがrepoに無い'].append(i+':'+part)
 if KANA.search(r['name_ko']) or not HANG.search(r['name_ko']):bad['韓国語名に未訳']+=1;rows['韓国語名に未訳'].append(i)
 if KANA.search(r['landmark_zh_cn']+r['landmark_zh_tw']):bad['中国語の目印にカナ']+=1;rows['中国語の目印にカナ'].append(i)
 if TRAD&set(r['name_zh_cn']+r['landmark_zh_cn']+r['address_block_zh_cn']):bad['簡体字に繁体字']+=1;rows['簡体字に繁体字'].append(i)
 if '推定' in r['stair_note_ja'] or r['stair_side'] in ('','unconfirmed'):bad['階段の向き=推定/未確認']+=1
print('== 01-exits: %d行'%len(ex));[print('  %s: %d'%kv) for kv in bad.items()]
for k in ['id重複','出典URLなし','repo_keyがrepoに無い']:
 if rows[k]:print('   ',k,rows[k][:12])
for n in ['chikaho11','chikaho12','odori-station02','odori-station36']:
 for r in ex:
  if r['id'].endswith(n):print('   既知との照合',r['id'],r['stair_side'],r['stair_note_ja'][:40])
# hotels
ho=list(csv.DictReader(op('02-hotels.csv')))
hb=collections.Counter();hr=collections.defaultdict(list)
for r in ho:
 i=r['id']
 if i not in dests:hb['idがrepoに無い']+=1;hr['idがrepoに無い'].append(i)
 if not re.search(r'https?://',r['公式URL']):hb['公式URLなし']+=1;hr['公式URLなし'].append(i)
 k=r['出口キー']
 if k and k!='直結' and k not in keys:hb['出口キーがrepoに無い']+=1;hr['出口キーがrepoに無い'].append(i+':'+k)
 if '要修正' in r['公式確認状態']:hb['公式と食い違い']+=1;hr['公式と食い違い'].append(i)
 if r['地上に出て左右'] in ('','未確認'):hb['左右が未確認']+=1
missing=sorted(d for d in dests if d not in {r['id'] for r in ho})
print('== 02-hotels: %d行 (repo DESTS %d)'%(len(ho),len(dests)));[print('  %s: %d'%kv) for kv in hb.items()]
for k in hr:print('   ',k,hr[k][:15])
print('   repoにあってデータに無い:',missing[:15])
st=[r for r in ho if r['id']=='stream'];print('   既知との照合 stream:',[(r['出口キー'],r['最寄出口(repo exJa)']) for r in st])
# gates
ga=list(csv.DictReader(op('04-gates.csv')))
print('== 04-gates: %d行, 公式URLなし %d, 台数確認済 %d'%(len(ga),sum(1 for r in ga if 'http' not in r['公式構内図URL']),sum(1 for r in ga if r['改札機台数'] and '未確認' not in r['改札機台数'])))
# translation draft rows in backtranslation md
tr=[l for l in op('03-backtranslation.md') if '要修正' in l and l.startswith('|')]
print('== 03 要修正: %d行'%len(tr))
