#!/usr/bin/env python3
"""One picture sheet for the five buildings round the crossing Minami-5 x Ekimae-dori (Nanko, Kikura, Prince 5.4,
Round One, Mimatsu with Don Quijote).  Everything is drawn here (no photo pixels, no faces, no mascots, no phone
numbers; shop names in plain lettering).  The common surfaces, windows and shop insides and the packing are taken from
tools/susukino/atlas.py.
  python3 tools/minami5/atlas.py  ->  dist/underground/minami5/face.webp, tools/minami5/atlas.json"""
import os, math, random
_H=os.path.dirname(os.path.abspath(__file__)); _S=open(_H+'/../susukino/atlas.py').read().replace('os.path.abspath(__file__)','_H+"/x"')
exec(_S.split('# one bay, one floor of the Susukino Building')[0]); exec('def shelves'+_S.split('def shelves',1)[1].split('# ---- Susukino Building ---')[0])
HERE=_H; OUT=os.path.join(HERE,'../../dist/underground/minami5'); S=2048
for k in ('stone','bronze','fin','beige','tilep','soffit'): T.pop(k,None)
W=(245,244,240)
def glow(im,r,k=1.0):
    """light spreading from the letters"""
    b=im.filter(ImageFilter.GaussianBlur(r)); return Image.fromarray(np.clip(np.asarray(im).astype('f')+np.asarray(b).astype('f')*k,0,255).astype('uint8'))
def rput(im,txt,box,col,font='b',**k):
    """a line of text turned to read downwards (tops of the letters to the right)"""
    x0,y0,x1,y1=box; t=Image.new('RGB',(y1-y0,x1-x0),(0,0,0)); m=Image.new('RGB',t.size,(0,0,0)); put(m,txt,(0,0,t.width,t.height),(255,255,255),font,**k)
    e=k.get('edge'); im.paste(col,(x0,y0),m.convert('L').rotate(-90,expand=True))
def led(d,box,seed,cols,row=9,dens=.62):
    """rows of small lit dots, the look of a lamp board from across the street; not letters"""
    r=random.Random(seed); x0,y0,x1,y1=box; y=y0
    while y<y1-row:
        n=r.randint(3,6); w=(x1-x0)/n; c=r.choice(cols)
        for i in range(n):
            for a in range(3):
                for b in range(4):
                    if r.random()<dens: X=x0+i*w+a*w*.27+1; Y=y+b*row*.2; d.rectangle((X,Y,X+w*.2,Y+row*.15),fill=c)
        y+=row*r.choice((1.15,1.15,1.5))

# ---- Nanko Building ---------------------------------------------------------
def panes(name,seed,night,w=336,h=88):          # long window band, 8 panes, two to a bay (6.74 x 1.75 m)
    r=random.Random(seed); im=Image.new('RGB',(w,h),(56,56,58)); d=ImageDraw.Draw(im); n=8; q=w/n
    for i in range(n):
        x0,x1=round(i*q)+2,round((i+1)*q)-2; c=r.random()
        if night:
            if c<.035: vgrad(im,(236,200,140),(150,112,72),(x0,4,x1,h-4)); d.rectangle((x0,4,x0+8,h-5),fill=(150,118,80))
            elif c<.36: vgrad(im,(92,88,80),(56,53,48),(x0,4,x1,h-4)); [d.line((x,4,x,h-5),fill=(72,69,62)) for x in range(x0+3,x1,5)]
            else: vgrad(im,(20,22,27),(9,10,13),(x0,4,x1,h-4))
        else:
            vgrad(im,(126,142,154),(60,70,80),(x0,4,x1,h-4))
            if c<.30: d.rectangle((x0,4,x1-1,h-5),fill=(168,166,158)); [d.line((x,4,x,h-5),fill=(146,144,137)) for x in range(x0+3,x1,5)]
            elif c<.52: d.rectangle((x0,4,x1-1,int(h*.5)),fill=(172,172,168))
        d.line((x0-2,0,x0-2,h),fill=(70,70,72),width=2 if i%2 else 4)
    d.rectangle((0,0,w,3),fill=(60,60,62)); d.rectangle((0,h-4,w,h),fill=(150,150,148)); T[name]=im
panes('nwd0',1,0); panes('nwd1',2,0); panes('nwn0',3,1); panes('nwn1',4,1)
@tile('nk_span',128,64,(216,212,204))           # pale panel under the windows, two bays wide (3.37 x 1.37 m)
def _(im,d,w,h):
    r=random.Random(4); a=np.asarray(im).astype('f')
    for x in range(w): a[:,x]*=1-.05*r.random()
    im=Image.fromarray(a.astype('uint8')).filter(ImageFilter.GaussianBlur(1.4)); d=ImageDraw.Draw(im)
    for k in range(9): x=r.randint(2,w-6); d.line((x,0,x+r.randint(-1,1),r.randint(12,46)),fill=(200,194,184),width=2)
    d.rectangle((0,0,w,2),fill=(176,172,166)); d.rectangle((0,h-3,w,h),fill=(168,164,158)); return noise(im,2.5,.8,5)
@tile('nk_board',240,72,(24,21,20))
def _(im,d,w,h):
    for y in range(0,h,6): d.line((0,y,w,y),fill=(48,42,38),width=2)
    put(im,'南興ビル',(16,8,w-14,46),(248,206,150),'k','fill',(140,82,40),8); put(im,'NANKO BUILDING',(28,51,w-30,65),(255,184,110),'b')
def kara(im,txt,box,vert=False,ew=12):
    (vput if vert else put)(im,txt,box,(226,30,34),'k',edge=(255,236,232),ew=ew)
@tile('nk_kara',72,384,(10,132,226))
def _(im,d,w,h): rim(d,w,h,(120,206,250),2); kara(im,'カラオケ館',(9,18,w-9,h-14),True,14)
@tile('nk_party',252,184,(14,122,220))
def _(im,d,w,h): rim(d,w,h,(120,200,250),2); kara(im,'カラオケ',(38,14,w-38,66)); kara(im,'&',(108,72,146,112)); kara(im,'パーティー',(18,118,w-16,172))
@tile('nk_neon',256,56,(20,12,14))
def _(im,d,w,h):
    d.rectangle((0,0,w,h),fill=(34,18,20)); put(im,'カラオケ館',(16,7,w-16,h-7),(255,58,58),'k',edge=(255,176,168),ew=9)
    return glow(im,5,.35)
@tile('nk_stone',144,144,(178,140,98))          # split stone, 1.2 x 1.2 m
def _(im,d,w,h):
    r=random.Random(7); y=0
    while y<h:
        q=r.choice((6,8,10,12)); x=-r.randint(0,30)
        while x<w: l=r.randint(16,52); d.rectangle((x,y,x+l-1,y+q-2),fill=sc(r.choice(((196,152,102),(170,126,82),(208,172,124),(150,112,76))),r.uniform(.86,1.1))); d.line((x,y+q-1,x+l,y+q-1),fill=(82,58,40)); x+=l
        y+=q
    return noise(im,6,.7,8)
@tile('nk_list',56,768,(16,11,8))               # orange lamp board, name of the building at the top
def _(im,d,w,h):
    vput(im,'南興ビル',(6,8,w-6,190),(255,132,28),'b'); led(d,(7,204,w-7,h-62),11,[(255,138,30),(255,120,20),(255,160,60)],11)
    for y in (420,600): [put(im,'★',(6+i*16,y,20+i*16,y+14),(255,138,30),'k') for i in range(3)]
    d.rectangle((4,h-56,w-5,h-5),fill=(246,244,238)); put(im,'南興',(9,h-52,w-9,h-30),(20,20,22),'b'); put(im,'ビル',(12,h-28,w-12,h-9),(20,20,22),'b'); return glow(im,2.5,.35)
@tile('nk_list2',56,384,(16,11,8))
def _(im,d,w,h): led(d,(7,8,w-7,h-8),13,[(255,138,30),(255,120,20),(255,160,60)],11); return glow(im,2.5,.35)
@tile('nk_lion',224,76,(22,21,22))
def _(im,d,w,h): put(im,'C L U B',(66,10,w-66,24),(150,146,140),'r'); put(im,'L I O N',(34,28,w-34,62),(196,192,182),'r')
@tile('nk_gold',72,112,(180,130,50))
def _(im,d,w,h):
    r=random.Random(5); n,m=5,8; P=[[((i+(r.uniform(-.28,.28) if 0<i<n else 0))*w/n,(j+(r.uniform(-.28,.28) if 0<j<m else 0))*h/m) for i in range(n+1)] for j in range(m+1)]
    for j in range(m):
        for i in range(n):
            a,b,c,e=P[j][i],P[j][i+1],P[j+1][i+1],P[j+1][i]; g=((a[0]+c[0])/2,(a[1]+c[1])/2)
            for k,(p,q) in enumerate(((a,b),(b,c),(c,e),(e,a))): d.polygon([p,q,g],fill=sc((236,184,92),(1.12,.62,.34,.86)[k]*r.uniform(.8,1.2)))
@tile('nk_ken',224,56,(116,176,52))
def _(im,d,w,h): d.rectangle((58,5,w-20,h-6),fill=(244,244,242)); put(im,'DRUG STORE',(84,8,w-46,20),(214,40,40),'k'); put(im,'ケンコウ堂薬局',(66,22,w-28,h-10),(32,72,160),'k')
@tile('nk_ent',160,72,(228,232,232))
def _(im,d,w,h): put(im,'南興ビル',(34,16,w-34,46),(26,28,30),'k'); put(im,'NANKO BUILDING',(44,50,w-44,58),(50,52,54),'b')
@tile('nk_atel',208,144,(246,240,232))          # beauty salon board, words only
def _(im,d,w,h):
    vgrad(im,(250,246,240),(238,226,216)); r=random.Random(8)
    for i in range(26):
        x,y=r.randint(104,w-6),r.randint(8,h-10); q=r.randint(8,22); d.ellipse((x-q,y-q*.7,x+q,y+q*.7),fill=sc(r.choice(((236,196,190),(244,214,206),(226,170,164),(250,232,224))),1))
    im.paste(im.filter(ImageFilter.GaussianBlur(3))); d=ImageDraw.Draw(im); put(im,'ATELIER',(16,18,98,34),(90,74,70),'t'); put(im,'SAPPORO',(16,40,98,54),(90,74,70),'t'); put(im,'5F',(38,62,76,88),(190,40,50),'t'); put(im,'NANKO BLDG.',(12,98,102,112),(90,74,70),'t'); rim(d,w,h,(206,196,188),2)
@tile('nk_btile',96,96,(92,58,36))
def _(im,d,w,h):
    r=random.Random(9)
    for y in range(0,h,12):
        for x in range(0,w,12): d.rectangle((x,y,x+10,y+10),fill=sc((98,62,38),r.uniform(.7,1.25)))
    return noise(im,4,0,10)
@tile('nk_mural',352,104,(60,50,60))            # the long grey picture on the south wall: keys and arches
def _(im,d,w,h):
    vgrad(im,(76,66,76),(34,28,36)); 
    for i in range(7):
        x=120+i*34; d.rectangle((x,14,x+30,h-8),fill=(112,102,108)); d.pieslice((x+4,22,x+26,60),180,360,fill=(48,40,50)); d.rectangle((x+4,41,x+26,h-8),fill=(48,40,50))
    d.polygon([(0,h),(0,30),(150,h)],fill=(214,206,206))
    for i in range(9): t=i/9; x=t*150; y=30+(h-30)*t; d.line((0+x*.0,y+0,x,h),fill=(120,112,116)); d.polygon([(x,y),(x+9,y+4),(x-14,y+34),(x-22,y+30)],fill=(24,20,26))
    im=noise(im,4,.8,12); rim(ImageDraw.Draw(im),w,h,(168,160,150),3); return im
@tile('nk_rel',256,48,(216,214,210))
def _(im,d,w,h): put(im,'カラオケ館',(40,4,w-40,32),(62,58,56),'b'); put(im,'JAPAN COUNTRY SPIRIT SINCE 1990',(16,36,w-16,45),(80,76,74),'t')

# ---- Kikura Building --------------------------------------------------------
@tile('kk_pan',96,144,(214,213,214))            # pale panels, 2.04 x 3.2 m
def _(im,d,w,h):
    r=random.Random(14); a=np.asarray(im).astype('f')
    for x in range(w): a[:,x]*=1-.045*r.random()
    im=Image.fromarray(a.astype('uint8')).filter(ImageFilter.GaussianBlur(1.2)); d=ImageDraw.Draw(im); d.line((0,2,w,2),fill=(150,148,150),width=2); [d.line((x,0,x,h),fill=(184,182,184)) for x in (0,24,48,72)]
    for k in range(10): x=r.randint(2,w-4); d.line((x,3,x,r.randint(20,80)),fill=(196,193,192),width=2)
    return noise(im,2.5,.8,15)
@tile('kk_ad',400,144,(222,232,238))            # champagne board, own drawing of a bottle
def _(im,d,w,h):
    vgrad(im,(226,234,240),(206,220,228)); r=random.Random(15)
    for i in range(60): x,y=r.randint(0,120),r.randint(0,h); q=r.randint(6,20); d.ellipse((x-q,y-q*.7,x+q,y+q*.7),fill=r.choice(((240,214,214),(236,226,220),(222,232,226),(248,240,236))))
    im.paste(im.filter(ImageFilter.GaussianBlur(4)))
    b=Image.new('RGBA',(320,110),(0,0,0,0)); e=ImageDraw.Draw(b); e.polygon([(0,42),(96,42),(150,10),(306,10),(318,22),(318,88),(306,100),(150,100),(96,68),(0,68)],fill=(236,166,60,255)); e.rectangle((0,40,84,70),fill=(38,34,36,255)); e.rectangle((92,42,116,68),fill=(38,34,36,255))
    e.rectangle((186,20,282,90),fill=(34,30,38,255)); e.line((150,18,306,18),fill=(255,214,130,255),width=5); t=Image.new('RGB',(90,66),(34,30,38)); put(t,'CHAMPAGNE',(8,10,82,20),(220,150,190),'t'); put(t,'ROSE',(24,30,66,50),(230,160,200),'t'); b.paste(t,(189,22))
    b=b.rotate(-20,Image.BICUBIC,expand=True); im.paste(b,(66,-34),b); put(im,'CHAMPAGNE',(272,8,w-14,20),(60,58,66),'t'); put(im,'HATHYR',(278,24,w-16,46),(40,38,46),'t'); put(im,'ROSE',(312,50,w-46,60),(196,70,110),'t'); put(im,'エレガントな',(30,74,126,90),(70,72,80),'t'); put(im,'アロマの香り',(56,96,168,114),(70,72,80),'t'); put(im,'お酒は20歳になってから',(150,130,250,139),(80,82,90),'r'); rim(ImageDraw.Draw(im),w,h,(150,120,140),2)
@tile('kk_sleeve',72,320,(246,247,248))
def _(im,d,w,h):
    vput(im,'菊良ビル',(12,8,w-12,108),(24,60,46),'b')
    for i in range(9):
        y=116+i*22; d.line((0,y,w,y),fill=(196,200,200)); d.rectangle((4,y+6,13,y+15),fill=(30,130,80))
        if i==6: put(im,'ほっ貝亭',(18,y+5,w-5,y+18),(30,30,32),'b')
        else: d.rectangle((20,y+9,w-8-(i*7)%16,y+13),fill=(138,142,144))
def paper(name,w,h,parts,frame=(196,140,60)):
    im=Image.new('RGB',(w,h),(248,222,160)); vgrad(im,(255,238,190),(244,206,130)); d=ImageDraw.Draw(im); 
    for t,b,f in parts: put(im,t,b,(34,24,18),f)
    rim(d,w,h,frame,2); T[name]=im
paper('kk_h1',160,48,[('海鮮の味覚',(20,12,140,36),'s')]); paper('kk_h2',184,48,[('ほっ貝亭',(18,5,166,43),'s')]); paper('kk_h3',160,48,[('北海道の食材',(10,13,112,35),'s'),('2F',(122,12,150,36),'k')])
@tile('kk_hv',64,160,(250,240,206))
def _(im,d,w,h): rim(d,w,h,(22,20,20),5); vput(im,'ほっ貝亭',(12,12,w-12,h-10),(24,20,18),'s')
@tile('kk_yama',240,80,(222,28,26))
def _(im,d,w,h): put(im,'味噌ラーメン',(40,8,w-40,38),(255,224,60),'k',edge=(120,10,10),ew=10); put(im,'山岡家',(62,40,w-62,74),(255,255,255),'k',edge=(120,10,10),ew=8); rim(d,w,h,(250,120,96),2)
@tile('kk_yamav',48,256,(246,244,240))
def _(im,d,w,h): vput(im,'味噌ラーメン専門店',(7,8,w-7,h-8),(208,30,30),'k')
@tile('kk_shoji',256,112,(250,220,160))         # lit lattice doors of the ramen shop with food pictures
def _(im,d,w,h):
    vgrad(im,(255,234,184),(240,190,112)); [d.line((x,0,x,h),fill=(110,66,34),width=2) for x in range(0,w,7)]; [d.line((0,y,w,y),fill=(110,66,34),width=3) for y in (2,h//2,h-3)]
    for x0,c,w0 in ((8,(250,214,80),50),(150,(232,112,30),88)):
        d.rectangle((x0,40,x0+w0,h-8),fill=c)
        if w0<60:
            for j in range(3):
                for i in range(2): d.ellipse((x0+5+i*22,46+j*18,x0+23+i*22,60+j*18),fill=(214,130,56)); d.ellipse((x0+9+i*22,49+j*18,x0+17+i*22,56+j*18),fill=(250,226,150))
        else: d.ellipse((x0+22,52,x0+84,100),fill=(250,244,232)); d.ellipse((x0+28,56,x0+78,94),fill=(206,122,48)); d.arc((x0+33,60,x0+73,88),190,350,fill=(255,226,140),width=4); d.ellipse((x0+38,64,x0+56,78),fill=(140,72,44)); d.ellipse((x0+56,70,x0+70,82),fill=(90,150,70)); put(im,'味噌',(x0+4,46,x0+26,62),W,'k'); put(im,'炙り',(x0+4,78,x0+24,94),(255,236,90),'k')
@tile('kk_in',192,96,(110,70,36))               # izakaya upstairs seen through the glass
def _(im,d,w,h):
    vgrad(im,(96,66,40),(50,34,24)); [d.ellipse((x-4,14+(x*7)%9,x+4,22+(x*7)%9),fill=(255,214,130)) for x in range(8,w,15)]; d.rectangle((0,34,w,38),fill=(160,110,56)); [d.rectangle((x,40,x+16,66),fill=(124,84,46)) for x in range(4,w,24)]; d.rectangle((0,70,w,h),fill=(34,24,18)); [d.rectangle((x,60,x+9,74),fill=(200,150,84)) for x in range(10,w,33)]; return glow(im,3,.3)

# ---- Prince 5.4 -------------------------------------------------------------
@tile('pr_gold',96,96,(222,170,84))             # gilt mesh, 0.8 x 0.8 m
def _(im,d,w,h):
    for y in range(0,h,12):
        for x in range(-12,w,12): X=x+(y//12%2)*6; d.polygon([(X+6,y),(X+12,y+6),(X+6,y+12),(X,y+6)],fill=(236,188,104)); d.line((X,y+6,X+6,y+12,X+12,y+6),fill=(170,120,52),width=2); d.line((X,y+6,X+6,y),fill=(252,216,144),width=1)
@tile('pr_txt',80,512,(0,0,0))
def _(im,d,w,h):
    s='PRINCE 5.4'; y=4; u=[c for c in s]
    for c in u:
        a={' ':18,'.':18,'I':40}.get(c,58)
        if c!=' ':
            if c=='.': d.rectangle((14,y+4,25,y+14),fill=(255,255,255))
            else: rput(im,c,(13,y+4,w-13,y+a-4),(255,255,255),'s',fit='fill')
        y+=a-2
@tile('pr_joy',272,832,(206,34,32))
def _(im,d,w,h):
    r=random.Random(2); vgrad(im,(214,40,36),(196,28,28)); d.rectangle((0,110,w,300),fill=(214,236,246)); d.rectangle((0,628,w,744),fill=(244,246,248))
    for y in (22,756): put(im,'JOYSOUND',(14,y,w-14,y+58),(255,255,255),'k')
    put(im,'No.',(20,186,146,282),(255,255,255),'k',edge=(20,48,130),ew=16,shear=.12); put(im,'1',(172,124,240,292),(255,214,30),'k','fill',(20,48,130),16); put(im,'曲数',(106,150,178,186),(255,214,30),'k',edge=(20,48,130),ew=16)
    d.ellipse((24,124,92,176),fill=(226,46,44)); put(im,'♪',(40,128,78,172),(255,255,255),'k')
    for i,t in enumerate(('ココロの','ボリューム','あげて','いこう。')): put(im,t,(18+(i%2)*14,316+i*76,w-20-((i+1)%2)*10 if i!=2 else w-70,316+i*76+68),(255,255,255),'s',shear=.06)
    d.rectangle((0,628,w,660),fill=(30,60,150)); put(im,'カラオケのご用命はコチラまで!',(12,633,w-12,655),(255,255,255),'b'); put(im,'株式会社エクシング',(24,676,w-24,702),(40,44,50),'b'); put(im,'すすきの支店',(70,710,w-70,732),(40,44,50),'b')
@tile('pr_dark',96,64,(66,60,60))
def _(im,d,w,h): im=noise(im,5,1.2,20); d=ImageDraw.Draw(im); [d.line((x,0,x,h),fill=(82,76,75)) for x in range(0,w,48)]; return im
@tile('pr_bld',352,48,(62,57,57))
def _(im,d,w,h): put(im,'PRINCE5.4BLD',(10,6,w-10,h-6),(255,255,255),'t','fill'); return glow(im,4,.5)
@tile('pr_rel',64,64,(118,98,76))               # bronze relief of the upright ribs: a row of discs
def _(im,d,w,h):
    vgrad(im,(140,118,92),(98,80,62)); d.ellipse((5,5,w-6,h-6),fill=(120,100,78),outline=(70,56,42),width=3); d.arc((5,5,w-6,h-6),150,330,fill=(196,170,132),width=4); d.pieslice((14,14,w-15,h-15),200,20,fill=(152,130,102)); d.line((0,h-1,w,h-1),fill=(66,52,40),width=2); return noise(im,5,.8,22)
@tile('pr_wall',128,128,(184,174,168))          # weathered grey render
def _(im,d,w,h): im=noise(noise(im,7,10,23),4,.8,24); d=ImageDraw.Draw(im); r=random.Random(3); [d.line((x,0,x,r.randint(40,128)),fill=(170,159,152),width=2) for x in [r.randint(0,w) for _ in range(8)]]; return im.filter(ImageFilter.GaussianBlur(.6))
@tile('pr_miyo',128,44,(206,26,34))
def _(im,d,w,h): d.rectangle((3,3,w-4,h-4),outline=(250,220,210)); put(im,'みよしの',(14,8,w-14,h-9),W,'b')
@tile('pr_guide',224,44,(214,240,236))
def _(im,d,w,h): put(im,'すすきの無料案内所',(10,7,w-10,h-7),(24,60,70),'b')
@tile('pr_drug',240,56,(212,30,34))
def _(im,d,w,h): put(im,'薬局',(90,6,w-20,h-6),W,'k'); d.ellipse((24,10,60,46),fill=W); d.rectangle((38,15,46,41),fill=(212,30,34)); d.rectangle((29,24,55,32),fill=(212,30,34))
@tile('pr_neon',160,72,(40,10,6))               # the orange tube light over the bar at the south end
def _(im,d,w,h):
    r=random.Random(5); rim(d,w,h,(255,120,30),3)
    for k in range(5): d.arc((14+k*26,14,46+k*26,56),r.randint(0,120),r.randint(200,340),fill=r.choice(((255,150,40),(255,90,40),(255,200,80))),width=5); d.line((20+k*28,20+(k%2)*22,40+k*28,34-(k%2)*8),fill=(255,170,60),width=4)
    return glow(im,5,.8)
@tile('pr_hall',176,96,(210,196,176))           # entrance hall: wood doors, notice board
def _(im,d,w,h):
    vgrad(im,(240,226,204),(168,150,130)); d.rectangle((0,0,w,8),fill=(255,248,226)); d.rectangle((14,26,64,74),fill=(248,248,246)); r=random.Random(6)
    for i in range(12): x,y=18+(i%4)*11,30+(i//4)*14; d.rectangle((x,y,x+8,y+10),fill=r.choice(((220,60,60),(60,150,110),(60,110,190),(240,190,60),(90,80,80))))
    for x in (80,104,130,150): d.rectangle((x,18,x+20,h-4),fill=(96,74,56),outline=(60,48,40),width=2); d.rectangle((x+4,24,x+16,h-20),fill=(170,150,124))

# ---- Round One --------------------------------------------------------------
@tile('r1_plank',160,40,(255,255,255))          # one metal sheet, 5.6 x 1.03 m
def _(im,d,w,h): im=noise(im,2,1.4,30); d=ImageDraw.Draw(im); im2=np.asarray(im).astype('f'); im2*=np.linspace(1.0,.93,h)[:,None,None]; im=Image.fromarray(im2.astype('uint8')); d=ImageDraw.Draw(im); d.rectangle((0,h-2,w,h),fill=(120,120,122)); d.line((0,0,w,0),fill=(255,255,255)); d.line((0,0,0,h),fill=(176,176,178)); return im
@tile('r1_round',256,576,(200,26,40))
def _(im,d,w,h):
    vgrad(im,(214,34,48),(188,20,36)); rput(im,'R   UND1',(28,18,162,h-18),W,'k',fit='fill'); 
    d=ImageDraw.Draw(im); d.ellipse((24,92,166,232),outline=W,width=26); put(im,'①',(74,140,116,184),W,'k'); rput(im,'SPORTS ENTERTAINMENT',(184,34,218,h-30),W,'k'); rim(d,w,h,(236,110,116),2)
def rays(im,d,c0,c1,cx,cy,n=36):
    for i in range(n): a=2*math.pi*i/n; b=2*math.pi*(i+.5)/n; q=900; d.polygon([(cx,cy),(cx+q*math.cos(a),cy+q*math.sin(a)),(cx+q*math.cos(b),cy+q*math.sin(b))],fill=c1)
@tile('r1_crane',288,320,(240,134,24))
def _(im,d,w,h):
    rays(im,d,0,(248,156,40),w/2,h*.6); put(im,'ギガ',(18,66,92,104),(70,160,240),'k',edge=(20,30,60),ew=16,shear=.1); d.ellipse((104,22,184,72),fill=(196,40,44),outline=W,width=4); put(im,'ROUND1',(114,38,174,56),W,'k')
    put(im,'クレーン',(20,96,w-16,164),(255,220,30),'k','fill',(24,30,34),18); put(im,'ゲーム',(56,166,w-34,226),(255,220,30),'k','fill',(24,30,34),18); put(im,'スタジアム',(18,232,w-14,296),(110,214,50),'k','fill',(16,40,30),18)
@tile('r1_crane2',480,192,(240,134,24))
def _(im,d,w,h):
    rays(im,d,0,(248,156,40),w/2,h*.5); put(im,'ギガ',(24,26,96,58),(70,160,240),'k',edge=(20,30,60),ew=16); d.ellipse((108,8,176,46),fill=(196,40,44),outline=W,width=4)
    put(im,'クレーンゲーム',(28,54,w-40,108),(255,220,30),'k','fill',(24,30,34),18); put(im,'スタジアム',(270,110,w-24,146),(110,214,50),'k','fill',(16,40,30),18)
    for i,(t,c) in enumerate((('ROUND1',(200,30,42)),('BOWLING',(214,60,50)),('KARAOKE',(200,40,120)),('AMUSEMENT',(170,60,160)),('DARTS',(90,70,180)),('BILLIARDS',(40,110,190)),('PINGPONG',(30,150,130)))): x=i*w/7; d.rectangle((x,158,x+w/7-2,h),fill=c); put(im,t,(int(x+4),168,int(x+w/7-6),183),W,'k')
@tile('r1_dam',224,560,(240,246,250))           # karaoke maker's board: words, a microphone, light; no person
def _(im,d,w,h):
    vgrad(im,(120,190,236),(236,246,214),(0,98,w,420)); r=random.Random(12)
    for i in range(34): x,y=r.randint(0,w),r.randint(110,410); q=r.randint(8,34); d.ellipse((x-q,y-q,x+q,y+q),fill=r.choice(((170,220,240),(214,238,190),(250,240,180),(150,206,236))))
    im.paste(im.crop((0,98,w,420)).filter(ImageFilter.GaussianBlur(9)),(0,98)); d=ImageDraw.Draw(im)
    m=Image.new('RGBA',(110,250),(0,0,0,0)); e=ImageDraw.Draw(m); e.polygon([(38,84),(72,84),(66,244),(44,244)],fill=(222,48,104,255)); e.rectangle((34,74,76,92),fill=(236,236,240,255)); e.ellipse((20,0,90,82),fill=(150,154,162,255)); [e.line((24,y,86,y),fill=(96,100,108,255)) for y in range(8,80,7)]; [e.line((x,6,x,78),fill=(96,100,108,255)) for x in range(28,86,7)]; m=m.rotate(24,Image.BICUBIC,expand=True); im.paste(m,(24,122),m)
    d.rectangle((0,0,w,98),fill=(246,248,250)); 
    for i,(c,k) in enumerate((('W',(230,70,60)),('A',(240,160,40)),('O',(70,170,90)),('!',(70,110,220)))): put(im,c,(16+i*48,12,60+i*48,50),k,'k')
    put(im,'LIVE DAM',(26,60,w-26,86),(40,42,48),'k'); put(im,'一緒に',(12,308,132,352),(16,48,128),'k',edge=(255,255,255),ew=16); put(im,'歌おう',(76,360,w-10,414),(16,48,128),'k',edge=(255,255,255),ew=16)
    d.rectangle((0,420,w,h),fill=(246,246,244)); d.rectangle((18,438,56,476),fill=(206,36,40)); put(im,'DK',(23,447,51,467),W,'k'); put(im,'第一興商',(66,440,w-16,474),(30,32,36),'k'); put(im,'カラオケに関するご用命は',(26,492,w-26,506),(60,62,68),'b'); put(im,'株式会社 北海道第一興商',(22,520,w-22,536),(60,62,68),'b')
@tile('r1_ten',320,80,(30,28,32))
def _(im,d,w,h):
    d.rectangle((4,4,58,h-5),fill=(214,40,50)); put(im,'ROUND1',(8,32,54,46),W,'k'); vgrad(im,(60,40,140),(24,60,120),(62,4,162,h-4)); d.ellipse((88,14,138,62),fill=(230,190,60)); put(im,'UTAGE',(70,30,156,48),W,'k',edge=(60,30,120),ew=12); d.rectangle((166,4,266,h-5),fill=(250,216,24)); put(im,'マツモト',(174,12,258,36),(24,24,30),'k'); put(im,'キヨシ',(186,42,256,68),(24,24,30),'k'); d.rectangle((270,4,w-5,h-5),fill=(244,234,220)); d.ellipse((280,20,308,50),fill=(200,90,50))
@tile('r1_park',256,96,(204,34,38))
def _(im,d,w,h): d.rectangle((8,8,74,h-9),outline=W,width=4); put(im,'P',(20,14,62,64),W,'k'); put(im,'24h',(18,68,64,84),W,'k'); put(im,'PARKING',(88,14,w-12,46),W,'k'); put(im,'ラウンドワン駐車場',(88,58,w-12,78),W,'b')
@tile('r1_gar',160,72,(60,20,22))               # inside of the car park: red doors, dim light
def _(im,d,w,h): vgrad(im,(74,70,68),(40,36,36)); d.rectangle((16,14,w-16,h-14),fill=(150,24,30)); [d.line((x,14,x,h-14),fill=(96,14,18),width=2) for x in range(16,w,26)]; d.rectangle((0,0,w,5),fill=(230,232,226)); [d.rectangle((x,26,x+9,38),fill=(240,236,226)) for x in (26,60,112)]
@tile('r1_arc',288,112,(250,200,220))           # game floor: rows of lit crane games
def _(im,d,w,h):
    r=random.Random(16); vgrad(im,(255,246,244),(250,206,216)); [d.rectangle((x,2,x+22,8),fill=(255,255,255)) for x in range(4,w,34)]
    for x in range(2,w,24): c=r.choice(((255,90,150),(90,190,255),(255,214,60),(150,110,250),(110,230,170))); d.rectangle((x,34,x+20,h-6),fill=c); d.rectangle((x+3,46,x+17,78),fill=(255,250,250)); [d.ellipse((x+3+q*5,68,x+9+q*5,76),fill=r.choice(((250,120,120),(120,160,250),(250,210,90),(240,240,250)))) for q in range(3)]; d.rectangle((x+3,37,x+17,43),fill=W)
    d.rectangle((0,18,w,28),fill=(208,32,44)); put(im,'ROUND1',(14,19,70,27),W,'k'); put(im,'ROUND1',(160,19,216,27),W,'k')
@tile('vend',160,88,(220,226,230))              # five drink machines
def _(im,d,w,h):
    r=random.Random(18)
    for i,c in enumerate(((204,34,40),(204,34,40),(236,238,240),(236,238,240),(40,90,180))):
        x=i*32; d.rectangle((x,0,x+30,h),fill=c); d.rectangle((x+3,8,x+27,50),fill=(250,252,255))
        for a in range(3): [d.rectangle((x+5+b*5,11+a*13,x+8+b*5,20+a*13),fill=r.choice(((220,60,50),(50,140,80),(240,190,60),(60,110,200),(120,70,40)))) for b in range(4)]
        d.rectangle((x+5,66,x+25,76),fill=(40,42,46))

# ---- Mimatsu Building with Don Quijote --------------------------------------
@tile('dk_slab',160,128,(138,137,138))          # grey stone slabs, 4 x 3.2 m, with the pale line at each floor
def _(im,d,w,h):
    r=random.Random(19)
    for j in range(3):
        for i in range(4): d.rectangle((i*40,10+j*40,i*40+39,10+j*40+39),fill=sc((136,135,137),r.uniform(.93,1.05)))
    im=noise(im,4,.7,20); d=ImageDraw.Draw(im)
    for j in range(3): d.line((0,10+j*40,w,10+j*40),fill=(102,101,103))
    for i in range(4): d.line((i*40,10,i*40,h),fill=(102,101,103))
    d.rectangle((0,0,w,10),fill=(206,206,204)); d.line((0,11,w,11),fill=(92,92,94)); return im
@tile('dk_white',128,64,(214,206,200))
def _(im,d,w,h): im=noise(im,3,1.2,21); d=ImageDraw.Draw(im); [d.line((0,y,w,y),fill=(178,170,164)) for y in (0,32)]; [d.line((x,(k%2)*32,x,(k%2)*32+32),fill=(178,170,164)) for k,x in enumerate((0,32,64,96))]; return im
@tile('dk_sign',512,108,(12,11,13))
def _(im,d,w,h):
    d.rectangle((8,8,w-9,h-9),outline=(255,60,56),width=4); put(im,'驚安の殿堂',(30,32,192,74),(255,250,248),'k',edge=(200,30,34),ew=12); put(im,'ドン.キホーテ',(202,22,w-24,86),(255,222,0),'k','fill',(255,222,0),9); return glow(im,4,.28)
@tile('dk_wel',416,344,(30,14,80))              # round board: night over the town, stars, the word
def _(im,d,w,h):
    vgrad(im,(58,20,116),(34,18,112)); r=random.Random(22)
    x=0
    while x<w: q=r.randint(12,34); y=h-r.randint(34,92); d.rectangle((x,y,x+q,h),fill=(52,58,170)); [d.rectangle((x+3+a*6,y+5+b*8,x+5+a*6,y+8+b*8),fill=(150,170,250)) for a in range(max(1,q//7)) for b in range(8) if r.random()<.4]; x+=q+1
    im.paste(im.filter(ImageFilter.GaussianBlur(1))); d=ImageDraw.Draw(im)
    def star(x,y,q,c=(255,226,60)): d.polygon([(x,y-q),(x+q*.24,y-q*.24),(x+q*.8,y),(x+q*.24,y+q*.24),(x,y+q),(x-q*.24,y+q*.24),(x-q*.8,y),(x-q*.24,y-q*.24)],fill=c)
    for q in ((112,60,20),(160,34,10),(318,150,12),(366,142,22),(330,250,15),(382,262,11),(60,140,9),(222,48,8)): star(*q)
    for cx,cy,R,c in ((96,132,54,(190,210,255)),(318,82,46,(236,170,236)),(210,96,40,(255,214,150))):   # fireworks, faint; the page lights them up in turn
        for k in range(26): a=2*math.pi*k/26; [d.ellipse((cx+R*t*math.cos(a)-1.6,cy+R*t*math.sin(a)-1.6,cx+R*t*math.cos(a)+1.6,cy+R*t*math.sin(a)+1.6),fill=sc(c,.35+.4*t)) for t in (.35,.55,.75,.95)]
    m=Image.new('L',(900,200)); f=ImageFont.truetype(FONT['s'],96); q=ImageDraw.Draw(m); q.text((0,0),'Welcome!',font=f,fill=255,stroke_width=3); bb=m.getbbox(); m=m.crop(bb); m=m.transform((m.width+34,m.height),Image.AFFINE,(1,.26,-30,0,1,0),Image.BICUBIC).resize((330,88)); m=m.rotate(3,Image.BICUBIC,expand=True)
    x0,y0=(w-m.width)//2,188; o=m.filter(ImageFilter.MaxFilter(9)); im.paste((108,44,10),(x0,y0),o); g=Image.new('RGB',m.size); vgrad(g,(255,240,90),(250,160,20)); im.paste(g,(x0,y0),m)
    return im
def burst(name,seed,cols):
    im=Image.new('RGB',(120,120)); d=ImageDraw.Draw(im); r=random.Random(seed); n=30
    for k in range(n):
        a=2*math.pi*k/n+r.uniform(-.05,.05); c=r.choice(cols)
        for t in np.linspace(.18,1,9): x,y=60+54*t*math.cos(a),60+54*t*math.sin(a)+4*t*t; q=.7+1.5*t; d.ellipse((x-q,y-q,x+q,y+q),fill=sc(c,.4+.6*t))
    d.ellipse((55,55,65,65),fill=(255,255,255)); T[name]=glow(im,3,.9)
burst('dk_fw0',1,((170,200,255),(230,240,255),(120,160,255))); burst('dk_fw1',2,((255,150,230),(255,210,250),(190,120,255))); burst('dk_fw2',3,((255,214,120),(255,240,200),(255,160,80)))
@tile('dk_row',416,48,(30,28,30))
def _(im,d,w,h):
    X=[(0,142,(214,44,50)),(145,190,(40,120,200)),(193,234,(250,220,50)),(237,276,(240,190,40)),(279,346,(250,248,240)),(349,415,(208,36,44))]
    for a,b,c in X: d.rectangle((a+1,3,b,h-4),fill=c)
    put(im,'免税',(8,8,52,26),W,'k'); put(im,'Tax Free',(58,8,136,28),W,'b'); put(im,'WELCOME',(40,32,104,41),W,'b'); put(im,'Free Wi-Fi',(150,8,186,18),W,'b'); [d.arc((157+k*4,22+k*4,179-k*4,46-k*4),210,330,fill=W,width=2) for k in range(3)]
    put(im,'薬',(198,8,230,38),(30,110,60),'k'); put(im,'タバコ',(241,9,273,24),(200,30,30),'k'); put(im,'おドろきが',(284,7,342,19),(24,24,26),'k'); put(im,'いっぱい!',(286,25,340,39),(24,24,26),'k'); put(im,'アプリ',(362,15,404,33),W,'k')
@tile('dk_in',416,168,(120,70,230))             # doors and inside of the shop: red frames, violet tubes, posters
def _(im,d,w,h):
    r=random.Random(23); vgrad(im,(150,90,250),(104,50,210)); vgrad(im,(255,240,230),(250,196,190),(130,0,290,h)); [d.rectangle((x,4,x+30,9),fill=(255,255,255)) for x in range(134,280,40)]
    shelves(im,d,(134,60,286,h),GD,24,13,(246,214,206)); d=ImageDraw.Draw(im)
    def card(x,y,w0,h0,bg,t,c=W,f='k'): d.rectangle((x,y,x+w0,y+h0),fill=bg); put(im,t,(x+3,y+3,x+w0-3,y+h0-3),c,f)
    card(10,14,50,32,(250,216,40),'薬',(30,110,60)); card(68,14,50,32,(206,34,60),'免税'); card(10,52,50,30,(206,34,60),'免税'); card(68,52,50,30,(70,40,160),'Tax Free')
    card(294,14,52,32,(250,216,40),'薬',(30,110,60)); card(356,14,48,32,(60,40,150),'SALE'); card(182,12,52,30,(206,34,60),'タバコ',(255,226,60)); card(242,14,42,26,(250,248,240),'円',(200,30,40)); card(132,12,42,30,(250,240,230),'OPEN',(200,30,40))
    for x,c in ((12,(250,214,60)),(70,(250,214,60)),(296,(250,214,60)),(358,(130,80,220))): d.rectangle((x,90,x+44,140),fill=c); d.ellipse((x+8,97,x+36,131),outline=(222,40,46),width=7)
    for i in range(16): x,y=r.randint(130,276),r.randint(46,140); d.rectangle((x,y,x+r.randint(7,13),y+r.randint(6,12)),fill=r.choice(((255,255,250),(250,220,60),(230,50,60),(255,190,210),(90,170,230))))
    for x in (0,62,126,178,238,288,350,410): d.rectangle((x,0,x+5,h),fill=(214,24,36))
    d.rectangle((0,0,w,6),fill=(214,24,36)); d.rectangle((0,h-8,w,h),fill=(190,20,30)); return im
@tile('dk_gacha',192,112,(210,210,206))         # capsule toy machines, two rows of pale boxes with a dark window
def _(im,d,w,h):
    r=random.Random(25)
    for j in range(2):
        for i in range(6):
            x,y=i*32,j*56; d.rectangle((x+1,y+1,x+30,y+54),fill=(222,222,218),outline=(120,120,120)); d.rectangle((x+4,y+4,x+27,y+27),fill=(58,56,60)); d.rectangle((x+7,y+7,x+24,y+20),fill=sc(r.choice(((196,170,176),(170,180,196),(206,190,150),(176,168,196),(170,190,180))),r.uniform(.8,1.1))); d.ellipse((x+9,y+30,x+21,y+42),fill=(246,246,244),outline=(70,70,72),width=2); d.rectangle((x+8,y+45,x+23,y+52),fill=(50,50,54))
@tile('dk_mim',240,40,(236,234,228))
def _(im,d,w,h): put(im,'美松ビル',(84,7,156,h-7),(30,120,76),'k'); [d.rectangle((a,18,b,21),fill=(30,120,76)) for a,b in ((10,74),(166,230))]
@tile('dk_hall',160,96,(226,196,130))
def _(im,d,w,h): vgrad(im,(250,226,166),(196,158,96)); [d.rectangle((x,4,x+18,8),fill=(255,252,232)) for x in range(8,w,34)]; [d.line((x,0,x,h),fill=(150,122,80),width=3) for x in (0,52,108,157)]; d.rectangle((0,46,w,50),fill=(40,130,90)); d.rectangle((0,h-10,w,h),fill=(150,118,78))
@tile('dk_list',56,640,(244,246,244))           # tenants' board by the entrance: white plates; names left out
def _(im,d,w,h):
    r=random.Random(26)
    for i in range(16):
        y=i*40; d.line((0,y,w,y),fill=(120,126,122),width=2); c=r.choice(((60,64,66),(60,64,66),(40,90,60),(120,40,50))); a=r.randint(0,2)
        for k in range(1 if a else 2):   # strokes the size of letters, unreadable on purpose
            x=8
            while x<w-12: q=r.randint(3,8); d.rectangle((x,y+(12 if a else 8)+k*15,x+q-2,y+(26 if a else 17)+k*15),outline=c); d.line((x,y+(19 if a else 12)+k*15,x+q-2,y+(19 if a else 12)+k*15),fill=c); x+=q+1
@tile('dk_keiwa',56,320,(30,32,34))
def _(im,d,w,h): vput(im,'第23桂和',(8,10,w-8,h-10),(236,255,246),'b')
for n in ('strip','stripn'): T.pop(n,None)
@tile('r1_sleeve',56,328,(246,246,244))        # plates of the sleeve sign at the south corner: plain shop names
def _(im,d,w,h):
    d.ellipse((9,8,47,46),outline=(40,70,190),width=7); d.ellipse((20,19,36,35),fill=(250,200,30))
    d.rectangle((4,54,w-5,112),fill=(250,214,20)); put(im,'マツモト',(8,58,w-8,80),(30,40,130),'k'); put(im,'キヨシ',(10,84,w-10,108),(30,40,130),'k')
    d.rectangle((4,118,w-5,174),fill=(224,40,44)); vput(im,'免税',(14,122,w-14,170),(250,250,250),'k')
    d.rectangle((4,180,w-5,238),fill=(28,60,170)); put(im,'UTAGE',(8,198,w-8,220),(250,250,250),'k'); d.rectangle((4,244,w-5,300),fill=(236,240,246)); rim(d,w,h,(90,92,98),2)

exec(_S.split('# ---- pack ---')[1].split('\n',1)[1].replace('range(4000)','range(500)').replace("'kb_brick')","'kb_brick','nk_span','nk_stone','kk_pan','pr_gold','pr_wall','pr_rel','r1_plank','dk_slab','dk_white','nk_btile','nwd0','nwd1','nwn0','nwn1','pr_dark')"))
