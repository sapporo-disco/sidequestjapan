#!/usr/bin/env python3
"""One picture sheet for the five buildings and the police box at the Susukino crossing.
Everything is drawn here from scratch (no photo pixels; shop names are set in
plain lettering, not the brands' own marks).
  python3 tools/susukino/atlas.py  ->  dist/underground/susukino/face.webp, tools/susukino/atlas.json"""
import json, math, os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'../../dist/underground/susukino')
S=2048; F='/usr/share/fonts/opentype/noto/'
FONT={'k':F+'NotoSansCJK-Black.ttc','b':F+'NotoSansCJK-Bold.ttc','m':F+'NotoSansCJK-Medium.ttc','r':F+'NotoSansCJK-Regular.ttc','s':F+'NotoSerifCJK-Black.ttc','t':F+'NotoSerifCJK-SemiBold.ttc'}
random.seed(4); T={}
def tile(name,w,h,bg=(0,0,0)):
    def deco(fn):
        im=Image.new('RGB',(w,h),bg); r=fn(im,ImageDraw.Draw(im),w,h); T[name]=(r or im); return fn
    return deco
_c={}
def glyphs(txt,font,edge=0):
    """tight mask of a line of text, 160 px high"""
    k=(txt,font,edge)
    if k not in _c:
        f=ImageFont.truetype(FONT[font],160); L=ImageFont.Layout.BASIC
        b=f.getbbox(txt,stroke_width=edge); m=Image.new('L',(b[2]-b[0]+4,b[3]-b[1]+4)); ImageDraw.Draw(m).text((2-b[0],2-b[1]),txt,font=f,fill=255,stroke_width=edge); _c[k]=m
    return _c[k]
def put(im,txt,box,col,font='b',fit='in',edge=None,ew=10,shear=0,rot=0):
    """text in box x0,y0,x1,y1; fit in=keep shape, fill=stretch"""
    x0,y0,x1,y1=box; layers=[(edge,ew)] if edge else []; layers.append((col,0)); ref=glyphs(txt,font,ew if edge else 0)
    W,H=x1-x0,y1-y0
    if fit=='in':
        k=min(W/ref.width,H/ref.height)
        if W/ref.width<k*1.0: pass
        w,h=ref.width*k,ref.height*k
    else: w,h=W,H
    for c,e in layers:
        m=glyphs(txt,font,e); kx,ky=w/ref.width,h/ref.height
        mm=m
        if shear: mm=m.transform((int(m.width+abs(shear)*m.height),m.height),Image.AFFINE,(1,shear,-shear*m.height if shear>0 else 0,0,1,0),Image.BICUBIC)
        q=mm.resize((max(1,round(m.width*kx)),max(1,round(m.height*ky))),Image.LANCZOS)
        if rot: q=q.rotate(rot,Image.BICUBIC,expand=True)
        im.paste(c,(round((x0+x1-q.width)/2),round((y0+y1-q.height)/2)),q)
def vput(im,txt,box,col,font='b',**k):
    x0,y0,x1,y1=box; n=len(txt); st=(y1-y0)/n
    for i,c in enumerate(txt):
        if c=='ー' or c=='—': 
            m=glyphs(c,font).rotate(90,expand=True); w=x1-x0; hh=min(st*.8,w*.82); q=m.resize((max(4,round(hh*m.width/m.height)),max(2,round(hh)))); im.paste(col,(round((x0+x1-q.width)/2),round(y0+st*(i+.1))),q); continue
        p=st*.07; put(im,c,(x0,y0+st*i+p,x1,y0+st*(i+1)-p),col,font,**k)
def noise(im,a,blur=0,seed=1,mono=True):
    r=np.random.RandomState(seed); n=r.normal(0,1,(im.height,im.width))
    if blur: n=np.array(Image.fromarray(np.clip(n*40+128,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(blur))).astype('f')-128; n/=n.std()+1e-6
    A=np.asarray(im).astype('f')+n[...,None]*a; return Image.fromarray(np.clip(A,0,255).astype('uint8'))
def sc(c,k): return tuple(int(max(0,min(255,v*k))) for v in c)
def vgrad(im,c0,c1,box=None):
    x0,y0,x1,y1=box or (0,0,im.width,im.height); d=ImageDraw.Draw(im)
    for y in range(y0,y1):
        t=(y-y0)/max(1,y1-y0-1); d.line([(x0,y),(x1-1,y)],fill=tuple(int(a+(b-a)*t) for a,b in zip(c0,c1)))
def rim(d,w,h,c,n=4):
    for i in range(n): d.rectangle((i,i,w-1-i,h-1-i),outline=c)

# ---- plain surfaces ---------------------------------------------------------
@tile('white',16,16,(255,255,255))
def _(im,d,w,h): pass
@tile('stone',160,160,(176,132,114))          # 4 x 4 m of rust-brown stone, 1 x 0.67 m slabs
def _(im,d,w,h):
    for r in range(6):
        for c in range(4):
            k=random.uniform(.90,1.08); y0,y1=round(r*h/6),round((r+1)*h/6); x0=c*40
            d.rectangle((x0,y0,x0+39,y1-1),fill=sc((176,132,114),k)); d.line((x0,y1-1,x0+39,y1-1),fill=(116,84,72)); d.line((x0+39,y0,x0+39,y1),fill=(122,90,78))
    return noise(im,5,.6)
@tile('bronze',128,128,(190,166,144))         # brushed bronze sheet, fine upright ribs
def _(im,d,w,h):
    r=random.Random(3)
    for x in range(w):
        k=.93+.12*r.random(); d.line((x,0,x,h),fill=sc((190,166,144),k))
    d.line((0,0,0,h),fill=(120,100,86)); d.line((w-1,0,w-1,h),fill=(222,200,178)); return noise(im,4,1.2,2)
@tile('fin',32,64,(150,120,98))
def _(im,d,w,h): return noise(im,5,1,5)
@tile('louvre',128,64,(40,34,30))
def _(im,d,w,h):
    for y in range(0,h,8): d.rectangle((0,y,w,y+4),fill=(92,78,68)); d.line((0,y,w,y),fill=(128,110,96)); d.line((0,y+5,w,y+5),fill=(22,18,16))
    return noise(im,4,.7,6)
@tile('brick',128,128,(60,57,58))              # black split brick
def _(im,d,w,h):
    r=random.Random(8)
    for j in range(16):
        for i in range(-1,6):
            x=i*24+(j%2)*12; k=r.uniform(.72,1.22); d.rectangle((x,j*8,x+22,j*8+6),fill=sc((74,70,71),k)); d.line((x,j*8,x+22,j*8),fill=sc((108,103,103),k))
    return noise(im,4,0,9)
@tile('beige',256,192,(196,180,160))           # 8 x 6 m siding: thin joints, a few pale raised bands
def _(im,d,w,h):
    r=random.Random(12)
    for y in range(0,h,16):
        d.rectangle((0,y,w,y+15),fill=sc((196,180,160),r.uniform(.95,1.03))); d.line((0,y,w,y),fill=(160,144,126))
    for y,b in ((22,5),(66,9),(104,4),(148,8)): d.rectangle((0,y,w,y+b),fill=(226,213,195)); d.line((0,y+b+1,w,y+b+1),fill=(140,124,108))
    for x in range(0,w,64): d.line((x,0,x,h),fill=(168,152,134))
    return noise(im,3,.6,13)
@tile('conc',96,96,(200,198,194))
def _(im,d,w,h): return noise(noise(im,6,6,14),4,.6,15)
@tile('roof',128,128,(214,220,227))
def _(im,d,w,h): return noise(noise(im,7,9,16),3,.8,17)
@tile('tilep',96,96,(196,158,146))             # pinkish small tiles (kiosk)
def _(im,d,w,h):
    r=random.Random(5)
    for j in range(8):
        for i in range(-1,5): x=i*24+(j%2)*12; d.rectangle((x,j*12,x+22,j*12+10),fill=sc((196,158,146),r.uniform(.9,1.08)))
    return noise(im,3,0,18)
@tile('shutter',96,96,(206,206,202))
def _(im,d,w,h):
    for y in range(0,h,5): d.line((0,y,w,y),fill=(158,158,156)); d.line((0,y+1,w,y+1),fill=(226,226,222))
@tile('soffit',128,64,(46,40,36))              # underside of the canopy: dark slats and small lamps
def _(im,d,w,h):
    for y in range(0,h,8): d.line((0,y,w,y),fill=(24,21,19)); d.line((0,y+1,w,y+1),fill=(70,60,52))
    for x in (32,96): d.ellipse((x-5,27,x+5,37),fill=(255,236,200))
@tile('ceil',128,64,(150,148,142))             # shop ceiling with light lines
def _(im,d,w,h):
    for x in range(8,w,32): d.rectangle((x,6,x+7,h-7),fill=(255,252,240))
@tile('floor',64,64,(150,144,136))
def _(im,d,w,h):
    d.line((0,0,w,0),fill=(120,115,108)); d.line((0,0,0,h),fill=(120,115,108)); return noise(im,4,2,19)

# ---- windows ----------------------------------------------------------------
GL=(74,88,100)
def win(kind,seed,w=64,h=96):
    r=random.Random(seed); im=Image.new('RGB',(w,h)); d=ImageDraw.Draw(im)
    if kind=='day':
        vgrad(im,(70,84,96),(38,45,52)); c=r.choice([None,'curt','half','curt2'])
        if c=='curt': d.rectangle((4,4,18,h-4),fill=(140,138,132)); d.rectangle((w-19,4,w-5,h-4),fill=(134,132,126))
        if c=='half': d.rectangle((4,4,w-5,h*.42),fill=(150,148,142))
        if c=='curt2': d.rectangle((4,4,w-5,h-4),fill=(116,116,112)); [d.line((x,4,x,h-4),fill=(98,98,95)) for x in range(8,w-4,7)]
    elif kind=='lit':
        c0=r.choice([(255,224,170),(255,212,146),(255,238,206)]); vgrad(im,c0,sc(c0,.62)); c=r.choice(['curt','sheer','lamp'])
        if c!='sheer': d.rectangle((3,3,16,h-4),fill=sc(c0,.58)); d.rectangle((w-17,3,w-4,h-4),fill=sc(c0,.52)); 
        else: [d.line((x,3,x,h-4),fill=sc(c0,.86)) for x in range(5,w,6)]
        if c=='lamp': d.ellipse((25,38,39,52),fill=(255,250,226)); d.line((32,52,32,h-20),fill=(120,84,50))
        d.rectangle((3,h-20,w-4,h-4),fill=sc(c0,.40))
    elif kind=='dim':
        vgrad(im,(92,76,58),(50,42,36)); d.rectangle((6,6,20,h-6),fill=(66,56,46))
    else: vgrad(im,(30,38,52),(12,15,22))
    d.rectangle((0,0,w-1,h-1),outline=(24,24,26),width=3); return im.filter(ImageFilter.GaussianBlur(.4))
for i in range(4): T['wd%d'%i]=win('day',i+1)
for i in range(4): T['wl%d'%i]=win('lit',i+5)
T['wm']=win('dim',1); T['wn']=win('off',1)
# one bay, one floor of the Susukino Building: long six-sided window in a bronze sheet (1.52 x 3.45 m)
def hexbay(kind,seed=0):
    w,h=84,190; im=Image.new('RGB',(w,h),(132,104,84)); d=ImageDraw.Draw(im)
    def hx(m,yt,yb): return [(w/2,yt),(w-18-m,yt+22),(w-18-m,yb-22),(w/2,yb),(18+m,yb-22),(18+m,yt+22)]
    d.polygon(hx(-8,6,h-6),fill=(104,80,64)); d.line(hx(-8,6,h-6)+[hx(-8,6,h-6)[0]],fill=(166,134,110),width=2)
    d.polygon(hx(-1,22,h-26),fill=(58,44,36))
    g=Image.new('RGB',(w,h)); 
    if kind=='day': vgrad(g,(66,74,82),(30,32,36)); 
    elif kind=='lit': vgrad(g,(255,214,150),(214,140,72)); ImageDraw.Draw(g).rectangle((0,int(h*.60),w,h),fill=(170,104,56))
    else: vgrad(g,(24,26,34),(12,12,16))
    if kind=='day' and seed: ImageDraw.Draw(g).rectangle((0,0,w,h*.48),fill=(128,120,108))
    m=Image.new('L',(w,h)); ImageDraw.Draw(m).polygon(hx(4,28,h-32),fill=255); im.paste(g,(0,0),m)
    d.line((w/2,28,w/2,h-32),fill=(48,37,30),width=3); d.line((22,h*.5,w-22,h*.5),fill=(48,37,30),width=3)
    d.line((0,h-3,w,h-3),fill=(84,64,52),width=3); d.line((0,h-6,w,h-6),fill=(158,128,104)); return noise(im,3,.8,21)
T['finn']=Image.fromarray((np.asarray(T['fin'])*.55).astype('uint8'))
T['hxd0']=hexbay('day');T['hxd1']=hexbay('day',1);T['hxl']=hexbay('lit');T['hxn']=hexbay('off')
@tile('curt',128,128)                          # curtain wall 2 x 2 panes, day
def _(im,d,w,h):
    r=random.Random(2)
    for i in range(2):
        for j in range(2):
            k=r.uniform(.85,1.15); vgrad(im,sc((112,130,144),k),sc((66,78,88),k),(i*64,j*64,i*64+64,j*64+64))
            if r.random()<.6: d.rectangle((i*64+6,j*64+40,i*64+58,j*64+58),fill=(96,98,98))
    for v in (0,63,127): d.line((v,0,v,h),fill=(186,190,192),width=3); d.line((0,v,w,v),fill=(150,154,156),width=2)
@tile('curtn',128,128)                         # same, lit inside at night
def _(im,d,w,h):
    vgrad(im,(255,232,190),(196,142,86))
    for j in (0,64): 
        vgrad(im,(255,236,198),(186,132,80),(0,j,w,j+64)); d.line((0,j+8,w,j+8),fill=(255,250,232),width=3)
        for x in range(9,w,22): d.rectangle((x,j+40,x+11,j+60),fill=(118,80,52))
    for v in (0,63,127): d.line((v,0,v,h),fill=(60,50,42),width=3); d.line((0,v,w,v),fill=(60,50,42),width=2)
@tile('backwin',128,128,(150,152,152))         # plain rear wall with windows, 5 x 3.4 m
def _(im,d,w,h):
    for x in (12,72): vgrad(im,(74,88,98),(42,50,58),(x,36,x+44,92)); d.rectangle((x,36,x+44,92),outline=(90,92,92),width=2); d.line((x+22,36,x+22,92),fill=(90,92,92),width=2)
    d.line((0,h-2,w,h-2),fill=(122,124,124),width=2); return noise(im,3,1,31)
@tile('backwinn',128,128,(150,152,152))
def _(im,d,w,h):
    for x,c in ((12,(255,220,160)),(72,(24,28,36))): d.rectangle((x,36,x+44,92),fill=c,outline=(60,60,60),width=2)

# ---- lit insides seen through shop glass ------------------------------------
def shelves(im,d,box,cols,seed,row=14,back=(214,208,196)):
    r=random.Random(seed); x0,y0,x1,y1=box; d.rectangle(box,fill=back)
    y=y0+3
    while y<y1-4:
        x=x0+2
        while x<x1-3:
            w=r.randint(2,7); hh=r.randint(int(row*.45),int(row*.78)); d.rectangle((x,y+row-3-hh,x+w-1,y+row-4),fill=sc(r.choice(cols),r.uniform(.8,1.1))); x+=w+(r.random()<.2)
        d.rectangle((x0,y+row-3,x1,y+row-2),fill=(246,244,238)); y+=row
GD=[(222,54,50),(246,194,44),(56,132,206),(66,158,88),(244,240,230),(236,126,44),(150,76,150),(40,48,60),(244,160,180)]
def shop(name,w,h,cols,seed,sign=None,tint=(255,250,238)):
    """back wall of a shop: lamps above, one long lit shelf, soft and pale so that the real shelves in front stand out"""
    im=Image.new('RGB',(w,h),tint); d=ImageDraw.Draw(im); top=int(h*.24)
    vgrad(im,sc(tint,.97),sc(tint,.88),(0,0,w,top)); d.rectangle((0,top-3,w,top+9),fill=sign or sc(tint,.8))
    shelves(im,d,(0,top+10,w,h),[tuple(int(v*.55+110) for v in c) for c in cols],seed,12,sc(tint,.86))
    for x in range(0,w,w//4): d.rectangle((x,top,x+3,h),fill=sc(tint,.78))
    T[name]=im.filter(ImageFilter.GaussianBlur(.8))
shop('inconv',288,112,GD,1,(236,120,40)); shop('indrug',192,112,GD+[(255,255,255),(250,220,60)],2,(36,92,180)); shop('infood',288,128,[(196,60,40),(240,200,120),(90,140,60),(250,236,206),(120,70,40),(230,150,60)],3,(60,46,36),(255,238,208)); shop('indaiso',256,96,GD+[(236,40,120)],4,(226,36,112))
def gond(name,cols,seed,tint):
    im=Image.new('RGB',(224,72),tint); d=ImageDraw.Draw(im); shelves(im,d,(0,4,223,71),cols,seed,17,sc(tint,.72)); d.rectangle((0,0,223,4),fill=sc(tint,1.05)); T[name]=im
gond('shelfc',GD,11,(236,232,222)); gond('shelff',[(170,64,44),(226,178,96),(96,120,64),(240,222,186),(120,78,48),(206,132,60)],12,(196,168,132))
@tile('indim',160,112,(120,98,76))             # quiet lit shop: pendants, counter, people-free
def _(im,d,w,h):
    vgrad(im,(168,136,100),(104,80,60)); 
    for x in range(14,w,28): d.line((x,0,x,22),fill=(60,46,36)); d.ellipse((x-6,20,x+6,32),fill=(255,236,190))
    d.rectangle((0,int(h*.42),w,int(h*.62)),fill=(74,54,42)); 
    for x in range(6,w,18): d.rectangle((x,int(h*.45),x+11,int(h*.57)),fill=(214,160,96))
    d.rectangle((0,int(h*.72),w,h),fill=(58,44,36)); [d.rectangle((x,int(h*.66),x+12,h-6),fill=(128,92,64)) for x in range(8,w,24)]
@tile('stairs',128,112,(212,206,194))          # stair hall going down beside a corridor
def _(im,d,w,h):
    vgrad(im,(244,238,222),(180,170,154)); d.rectangle((0,0,w,10),fill=(255,252,240))
    d.polygon([(0,h),(0,46),(58,h)],fill=(70,66,62))
    for i in range(9): y=48+i*7; d.line((0,y,int((y-44)*.9),y),fill=(228,222,210),width=2)
    d.rectangle((72,30,118,h-12),fill=(196,186,168),outline=(120,108,94)); d.rectangle((78,36,94,h-14),fill=(110,96,82)); d.rectangle((98,36,113,h-14),fill=(110,96,82)); d.rectangle((80,16,110,26),fill=(250,216,60))
    d.line((56,h,8,36),fill=(156,150,140),width=3)
@tile('atrium',300,344,(20,18,16))             # left glass wall of the corner hall at night: game floor with lamps over a pub, 10.9 x 12.5 m
def _(im,d,w,h):
    r=random.Random(6); F=lambda y:int((18.5-y)/12.5*h)
    vgrad(im,(96,78,38),(150,116,54),(0,0,w,F(14.9)))
    for i in range(46): x=r.randint(-20,w); y=r.randint(0,F(15.9)); d.line((x,y,x+r.randint(20,90),y+r.randint(-5,9)),fill=r.choice([(150,124,66),(44,36,22),(190,160,90),(30,26,18)]),width=r.choice([1,2]))
    for i in range(34): x=r.randint(4,w-6); y=r.randint(F(16.4),F(15.1)); d.rectangle((x,y,x+r.randint(2,9),y+r.randint(2,6)),fill=r.choice([(255,226,140),(226,170,80),(60,44,30),(36,28,22),(250,240,200)]))
    d.rectangle((0,F(14.9),w,F(13.95)),fill=(44,40,36)); d.rectangle((0,F(13.95),w,F(9.7)),fill=(26,22,20))
    for i in range(60): x=r.randint(0,w); y=r.randint(F(12.2),F(9.9)); d.rectangle((x,y,x+r.randint(3,14),y+r.randint(3,10)),fill=r.choice([(52,38,28),(70,50,32),(96,66,40),(40,32,30),(120,84,48)]))
    d.rectangle((0,F(13.75),w,F(12.95)),fill=(12,11,12))
    for t,a,b in (('ALES & STOUTS',18,104),('BRITISH PUB',128,198),('FISH & CHIPS',214,286)): put(im,t,(a,F(13.68),b,F(13.02)),(236,236,232),'t')
    for x in range(22,w,40): y=F(12.3)+r.randint(0,10); d.line((x,F(12.95),x,y),fill=(60,50,40)); d.ellipse((x-7,y-3,x+7,y+6),fill=(255,206,120)); d.ellipse((x-3,y+1,x+3,y+5),fill=(255,246,210))
    d.rectangle((0,F(9.7),w,F(8.9)),fill=(34,31,30)); vgrad(im,(40,35,30),(92,74,48),(0,F(8.9),w,h))
    for i in range(16): x=r.randint(0,w); d.rectangle((x,r.randint(F(8.6),F(7)),x+r.randint(4,22),h),fill=r.choice([(60,48,36),(130,104,66),(44,38,34)]))
@tile('atriumr',420,150,(150,116,70))          # right glass wall: warm wood hall, pale lit columns with ivy, 20 x 8 m
def _(im,d,w,h):
    r=random.Random(16); vgrad(im,(150,112,54),(104,78,42))
    for i in range(30): x=r.randint(0,w); y=r.randint(0,h); d.rectangle((x,y,x+r.randint(10,46),y+r.randint(3,16)),fill=r.choice([(170,128,64),(124,92,46),(94,70,38),(196,152,84)]))
    for y in range(0,h,6): d.line((0,y,w,y),fill=(112,82,42))
    d.rectangle((0,0,w,5),fill=(214,178,104)); d.rectangle((0,int(h*.50),w,int(h*.57)),fill=(40,32,24)); d.polygon([(0,6),(110,20),(110,66),(0,76)],fill=(58,48,32))
    for x in (150,214,290,372):
        vgrad(im,(250,232,176),(214,188,126),(x,5,x+15,h)); d.line((x+15,5,x+15,h),fill=(120,96,56),width=2)
        for yy in range(14,h-10,3):
            if r.random()<.55: a=x+r.randint(-3,5); d.ellipse((a,yy,a+r.randint(3,6),yy+4),fill=r.choice([(86,104,40),(116,128,48),(66,82,34),(140,140,62)]))
    for x in range(20,w,37): d.ellipse((x-2,12,x+2,16),fill=(255,250,210)); d.ellipse((x-1,int(h*.6)+4,x+1,int(h*.6)+6),fill=(255,240,190))
    for x,y in ((30,92),(74,104),(118,96)): d.ellipse((x-9,y-9,x+9,y+9),fill=(246,214,120)); d.ellipse((x-5,y-6,x+5,y+4),fill=(255,248,210))
    for i in range(46): x=r.randint(0,w); y=h-r.randint(4,28); d.rectangle((x,y,x+r.randint(4,12),h),fill=r.choice([(50,38,26),(86,66,40),(36,30,24),(150,118,70)]))
    d.rectangle((0,h-6,w,h),fill=(34,28,22))
@tile('lobby',256,72,(70,46,34))               # hotel lobby floor behind glass: dark wood ceiling, small lamps, seats
def _(im,d,w,h):
    r=random.Random(26); vgrad(im,(112,66,44),(58,40,34))
    for x in range(0,w,8): d.line((x,0,x+6,26),fill=(92,54,36))
    for i in range(26): x=r.randint(3,w-4); y=r.randint(6,34); d.ellipse((x-1,y-1,x+1,y+1),fill=(255,232,180))
    for i in range(18): x=r.randint(0,w); d.rectangle((x,r.randint(44,54),x+r.randint(6,16),h),fill=r.choice([(44,34,32),(84,48,44),(60,50,50),(34,30,32)]))
    d.line((150,46,196,46),fill=(255,214,140),width=2); d.line((160,60,178,20),fill=(250,200,130),width=1)
def poster(name,c0,c1,c2,txt,seed):
    w,h=88,136; im=Image.new('RGB',(w,h)); vgrad(im,c0,c1); d=ImageDraw.Draw(im); r=random.Random(seed)
    d.ellipse((52,20,72,40),fill=(255,250,236))
    for k,q in enumerate((.72,.86,1.0)):
        y=int(h*(.46+.13*k)); d.polygon([(0,h),(0,y+r.randint(0,12)),(22,y-r.randint(4,16)),(44,y+r.randint(0,8)),(66,y-r.randint(2,14)),(w,y+4),(w,h)],fill=sc(c2,q))
    d.rectangle((0,h-30,w,h),fill=(248,246,240)); put(im,txt,(9,h-24,w-9,h-7),(40,40,46),'b'); rim(d,w,h,(248,246,240),3); T[name]=im
poster('post0',(120,170,210),(226,232,236),(70,110,130),'SAPPORO',1); poster('post1',(26,34,84),(120,90,150),(24,40,70),'WINTER',3); poster('post2',(240,130,70),(250,214,150),(150,60,50),'OPEN',5)

# ---- Susukino Building ------------------------------------------------------
@tile('su_name',288,72,(62,50,42))
def _(im,d,w,h): rim(d,w,h,(150,130,112),2); put(im,'すすきのビル',(14,12,w-14,h-12),(62,50,42),'b','fill',(236,230,218),9)
@tile('su_v',64,352,(44,38,34))
def _(im,d,w,h): rim(d,w,h,(210,204,194),3); vput(im,'すすきのビル',(10,14,w-10,h-14),(246,242,232),'b')
@tile('su_stair',168,52,(246,244,238))
def _(im,d,w,h): put(im,'すすきのビル',(8,5,w-8,34),(24,24,26),'b'); d.rectangle((6,38,w-7,46),fill=(28,60,130)); d.rectangle((0,0,w-1,h-1),outline=(60,60,60))
@tile('su_bld',352,64,(48,40,34))
def _(im,d,w,h): put(im,'SUSUKINO BLD.',(20,14,w-20,h-14),(222,208,180),'b',shear=.18)
@tile('su_bldn',352,64,(20,18,18))
def _(im,d,w,h): put(im,'SUSUKINO BLD.',(20,14,w-20,h-14),(48,44,44),'b')
@tile('otaru',44,176,(248,246,240))
def _(im,d,w,h): rim(d,w,h,(40,40,44),2); vput(im,'おたる亭',(8,10,w-8,h-10),(20,20,22),'t')
@tile('kirin',112,216,(212,34,40))
def _(im,d,w,h): put(im,'KIRIN',(12,84,w-10,122),(255,255,255),'k')
@tile('ichiban',320,300,(243,241,238))
def _(im,d,w,h): rim(d,w,h,(206,200,196),3); put(im,'一番搾り',(26,150,w-26,262),(26,24,26),'s'); put(im,'生ビール',(100,60,w-100,104),(212,34,40),'s'); d.line((60,124,w-60,124),fill=(200,170,90),width=3)
@tile('kirinw',448,280,(212,34,40))
def _(im,d,w,h): put(im,'KIRIN',(40,96,w-40,188),(255,255,255),'k')
@tile('lawson',192,40,(28,92,184))
def _(im,d,w,h): d.rectangle((34,4,w-35,h-5),fill=(248,248,246)); put(im,'LAWSON',(44,9,w-44,h-10),(28,92,184),'k')
@tile('lawsonb',160,44,(20,20,22))
def _(im,d,w,h): put(im,'LAWSON',(18,11,w-18,h-11),(255,255,255),'k')
@tile('izaka',224,44,(40,32,28))               # 2F restaurant band, plain trade word
def _(im,d,w,h): put(im,'2F  居酒屋',(20,8,w-20,h-8),(255,206,120),'s')

# ---- Dai-2 Green Building ---------------------------------------------------
W=(245,244,240)
@tile('g_sapp',832,128,(18,18,20))
def _(im,d,w,h):
    rim(d,w,h,(74,74,78),3); put(im,'北の味紀行',(22,62,196,100),(246,246,244),'t'); put(im,'さっぽろっこ',(214,16,600,h-14),(252,252,250),'s')
    d.rectangle((628,16,738,h-18),fill=(222,52,44)); put(im,'炭火焼き',(634,20,732,46),W,'k'); put(im,'掘り炬燵',(634,50,732,76),W,'k'); put(im,'個室',(662,80,704,104),W,'k'); put(im,'2F',(754,34,820,h-34),(240,84,56),'k')
@tile('g_able',336,116,(14,104,62))
def _(im,d,w,h):
    for x in range(0,w,6): d.line((x,0,x,h),fill=(10,88,52),width=2)
    rim(d,w,h,(210,226,214),3); put(im,'エイブル',(52,8,w-70,70),(255,255,255),'k',shear=.2); d.ellipse((12,82,92,106),fill=(230,244,236)); put(im,'仲介手数料',(20,88,84,100),(14,104,62),'b')
    put(im,'家賃の',(104,80,176,108),W,'k'); put(im,'半月分',(182,76,292,110),(255,196,44),'k')
@tile('g_kushi',168,124,(252,250,246))
def _(im,d,w,h):
    rim(d,w,h,(120,30,24),9); [d.ellipse((x-3,y-3,x+3,y+3),fill=(255,206,96)) for x,y in [(5+i*13.1,5) for i in range(13)]+[(5+i*13.1,h-6) for i in range(13)]+[(5,5+i*14.2) for i in range(9)]+[(w-6,5+i*14.2) for i in range(9)]]
    put(im,'昼飲みの聖地',(30,13,w-30,28),(214,120,20),'k'); put(im,'元祖串かつ',(16,31,w-16,58),(18,16,18),'k'); put(im,'恵美須商店',(16,61,w-16,88),(18,16,18),'k')
    d.rectangle((12,92,w-13,h-12),fill=(244,170,190)); d.rectangle((14,91,58,h-12),fill=(214,40,48)); put(im,'当ビル1F',(18,95,54,108),W,'k')
@tile('g_satu',224,124,(30,62,132))
def _(im,d,w,h):
    for x in range(0,w,6): d.line((x,0,x,h),fill=(24,50,110),width=2)
    d.rectangle((66,18,104,46),fill=(236,222,60)); d.rectangle((118,18,156,46),fill=(236,240,246)); put(im,'サツドラ',(34,54,w-34,88),(236,240,246),'k'); put(im,'SAPPORO DRUG STORE',(36,95,w-36,107),(220,228,240),'b')
@tile('g_acqua',368,136,(248,248,250))           # 8F: a plain lit board (names of night clubs are left out)
def _(im,d,w,h):
    vgrad(im,(255,255,255),(236,236,242)); d.polygon([(0,h),(0,h-54),(70,h)],fill=(26,26,30)); d.polygon([(w,0),(w-54,0),(w,42)],fill=(26,26,30))
    [d.ellipse((184+15*math.cos(a)-13,44+15*math.sin(a)-13,184+15*math.cos(a)+13,44+15*math.sin(a)+13),outline=(150,150,160),width=2) for a in [k*math.pi/4 for k in range(8)]]
    d.rectangle((60,88,w-60,96),fill=(26,26,30)); d.rectangle((96,106,w-96,110),fill=(120,120,128)); put(im,'8F',(12,10,46,36),(26,26,30),'t'); rim(d,w,h,(180,180,184),3)
@tile('g_hibiki',368,104,(16,16,19))             # a black board with white brush strokes only
def _(im,d,w,h):
    rim(d,w,h,(190,190,194),3); r=random.Random(61)
    for i in range(7): x=40+i*46; y=30+r.randint(-8,8); d.line((x,y,x+r.randint(26,62),y+r.randint(20,44)),fill=(246,246,248),width=r.choice([4,7,11]))
    d.arc((30,14,150,h-14),30,300,fill=(246,246,248),width=9); d.line((180,h-24,w-30,h-24),fill=(246,246,248),width=5)
@tile('g_city',368,248,(238,234,220))            # 9F: cream board with gold waves
def _(im,d,w,h):
    vgrad(im,(224,220,204),(250,247,236)); rim(d,w,h,(180,178,174),3); put(im,'9F',(16,14,60,46),(30,30,32),'t')
    for k in range(9): d.line([(x,92+k*13+18*math.sin(x/58+k*.35)) for x in range(24,w-22,4)],fill=(196-k*6,160-k*6,96-k*4),width=3)
    d.ellipse((w-104,22,w-48,78),outline=(196,160,96),width=4)
@tile('g_kuro',368,132,(16,16,18))               # black board, moon and stars
def _(im,d,w,h):
    rim(d,w,h,W,4); d.line((w//2,0,w//2,h),fill=W,width=6); d.ellipse((44,26,120,102),fill=(255,226,120)); d.ellipse((68,16,140,88),fill=(16,16,18)); r=random.Random(62)
    for i in range(22): x,y,q=r.randint(w//2+16,w-16),r.randint(14,h-16),r.choice([1,2,3]); d.ellipse((x-q,y-q,x+q,y+q),fill=(255,244,214))
    d.rectangle((118,100,170,106),fill=(255,206,60))
@tile('g_ag',176,132,(206,200,190))
def _(im,d,w,h):
    rim(d,w,h,(40,40,44),4); [d.arc((w/2-30+x-q,54-q,w/2-30+x+q,54+q),0,360,fill=(112,106,102),width=5) for x in (0,60) for q in (10,22,34)]; d.rectangle((44,108,w-44,113),fill=(140,134,128))
@tile('g_onya',176,132,(250,250,248))
def _(im,d,w,h): rim(d,w,h,(40,40,44),4); put(im,'2F',(12,14,44,40),(24,24,24),'t'); put(im,'しゃぶしゃぶ',(54,18,w-20,38),(24,24,24),'t'); put(im,'温野菜',(16,48,w-30,114),(20,20,20),'s'); d.rectangle((w-26,94,w-12,110),fill=(214,60,56))
@tile('g_maru',736,424,(238,238,240))
def _(im,d,w,h):
    d.rectangle((0,0,int(w*.50),h),fill=(196,34,38)); d.polygon([(int(w*.50),0),(int(w*.60),0),(int(w*.50),h)],fill=(196,34,38)); d.polygon([(0,h),(0,int(h*.62)),(int(w*.42),h)],fill=(170,24,30))
    put(im,'マルハン',(int(w*.60),44,w-34,132),(30,30,34),'k'); vput(im,'ジャパニーズ娯楽',(int(w*.78),150,int(w*.84),h-24),(40,40,46),'t'); [d.arc((int(w*.06)-q,int(h*.16)-q,int(w*.40)+q,int(h*1.05)+q),180,360,fill=c,width=16) for q,c in ((0,(255,236,226)),(34,(236,120,110)),(68,(220,76,72)))]; rim(d,w,h,(210,208,204),4)
@tile('g_v',64,352,(30,92,66))
def _(im,d,w,h): rim(d,w,h,W,3); vput(im,'第2グリーンビル',(12,12,w-12,h-12),W,'b')
@tile('g_seven',512,56,(246,244,238))
def _(im,d,w,h):
    for y0,y1,c in ((2,13,(236,126,40)),(18,29,(214,44,44)),(34,45,(24,132,84))): d.rectangle((0,y0,w,y1),fill=c)
    d.rectangle((60,0,236,h),fill=(246,244,238)); put(im,'7-ELEVEN',(70,9,226,h-9),(24,110,74),'k')
@tile('g_happy',320,48,(44,52,112))
def _(im,d,w,h): d.rectangle((14,18,30,32),fill=(232,220,70)); put(im,'HOKKAIDO HAPPY LIFESTYLE',(38,16,w-14,34),(236,238,246),'b')
@tile('g_sapp1',192,48,(34,28,26))
def _(im,d,w,h): put(im,'さっぽろっこ',(14,8,w-14,h-8),(250,240,214),'s')
@tile('stad',704,352)                           # big lit board: a ball park under a summer sky (own drawing)
def _(im,d,w,h):
    vgrad(im,(40,120,214),(150,206,240),(0,0,w,210)); r=random.Random(9)
    c=Image.new('L',(w,h)); cd=ImageDraw.Draw(c)
    for i in range(40): x,y=r.randint(0,w),r.randint(10,120); q=r.randint(10,40); cd.ellipse((x-q*1.6,y-q*.4,x+q*1.6,y+q*.4),fill=90)
    im.paste((255,255,255),(0,0),c.filter(ImageFilter.GaussianBlur(9))); d=ImageDraw.Draw(im)
    d.polygon([(120,158),(352,86),(590,158),(590,186),(352,116),(120,186)],fill=(60,72,84)); d.polygon([(150,186),(352,118),(560,186),(560,214),(150,214)],fill=(150,186,204))
    for x in range(160,560,20): d.line((x,214,x,190-(1-abs(x-355)/205)*60),fill=(70,86,98),width=2)
    d.polygon([(0,176),(120,196),(590,196),(w,170),(w,262),(520,236),(180,236),(0,268)],fill=(66,84,104))
    for i in range(3800):
        x,y=r.randint(0,w),r.randint(182,258); 
        if (y<196+abs(x-352)*-.05): continue
        im.putpixel((min(w-1,x),y),r.choice([(236,236,240),(120,150,190),(40,60,100),(200,90,80),(230,210,120)]))
    d.polygon([(0,268),(180,236),(520,236),(w,262),(w,h),(0,h)],fill=(70,150,64))
    for i in range(0,8): d.polygon([(i*96-60,h),(i*96-12,h),(300+i*18,236),(292+i*18,236)],fill=(82,164,74))
    d.polygon([(352,330),(120,286),(352,250),(584,286)],fill=(186,122,78)); d.polygon([(352,314),(180,286),(352,262),(524,286)],fill=(78,158,70)); d.ellipse((336,281,368,291),fill=(190,128,84))
    put(im,'エスコンフィールド北海道',(40,18,w-40,72),(255,255,255),'k',edge=(24,70,150),ew=12); rim(d,w,h,(240,240,240),4)

# ---- COCONO SUSUKINO --------------------------------------------------------
@tile('c_usen',336,840,(9,9,13))
def _(im,d,w,h):
    rim(d,w,h,(244,246,250),9)
    for y in (.326,.66): d.rectangle((0,int(h*y)-3,w,int(h*y)+1),fill=(9,9,13))
    put(im,'USEN',(int(w*.125),int(h*.238),int(w*.87),int(h*.318)),W,'k','fill'); d.line((int(w*.12),int(h*.3405),int(w*.88),int(h*.3405)),fill=(240,240,244),width=2)
    put(im,'USEN-NEXT GROUP',(int(w*.11),int(h*.353),int(w*.89),int(h*.376)),W,'b','fill')
    put(im,'U',(int(w*.24),int(h*.478),int(w*.74),int(h*.684)),W,'k','fill'); d.line((0,int(h*.66)-1,w,int(h*.66)-1),fill=(9,9,13),width=4)
@tile('c_usenv',240,720,(11,11,15))
def _(im,d,w,h):
    rim(d,w,h,(244,246,250),9); [d.rectangle((0,int(h*y)-3,w,int(h*y)+1),fill=(11,11,15)) for y in (.326,.66)]; vput(im,'お店の未来を創造する。',(92,34,148,440),W,'b')
    for i,t in enumerate(('USEN レジ','USEN PAY','USEN MUSIC')): put(im,t,(34,478+i*74,w-34,478+i*74+34),W,'k'); d.line((40,466+i*74,w-40,466+i*74),fill=(150,150,156),width=1)
LIST=[('TOHO CINEMAS',(255,255,255),'b'),('アインズ&トルペ',(150,196,255),'k'),('ダイイチ',(255,84,70),'k'),('GiGO',(90,160,255),'k')]
@tile('c_listn',384,352,(14,14,18))             # north wall of the corner: black slats, four names in Latin letters (photo 2027-01-02)
def _(im,d,w,h):
    for y in range(0,h,22): d.line((0,y,w,y),fill=(34,34,40),width=3)
    put(im,'TOHO CINEMAS',(66,20,w-56,52),W,'b'); put(im,'AINZ&TULPE',(50,78,w-62,120),(64,74,214),'k',edge=(236,240,255),ew=12)
    put(im,'Daiichi',(132,140,w-96,184),(255,58,48),'k'); put(im,'GiGO',(118,204,w-122,250),(56,152,255),'k')
@tile('c_liste',368,512,(30,29,31))
def _(im,d,w,h):
    for y in range(0,h,20): d.line((0,y,w,y),fill=(56,54,58),width=6)
    put(im,'COCONO SUSUKINO',(20,16,w-20,64),W,'k'); put(im,'- STREAM HOTEL -',(60,92,w-50,124),W,'t')
    for i,(t,c,f) in enumerate(LIST): put(im,t,(26,156+i*86,w-26,156+i*86+60),c,f)
def tenants(name,items,cols,w,h):
    im=Image.new('RGB',(w,h),(30,29,30)); d=ImageDraw.Draw(im); n=len(items); rows=math.ceil(n/cols); cw,chh=w/cols,h/rows
    for i,(t,bg,fg) in enumerate(items):
        x,y=(i%cols)*cw,(i//cols)*chh; d.rectangle((x+4,y+4,x+cw-5,y+chh-5),fill=bg); L=t.split('/') if t else []
        for k,l in enumerate(L): a=(chh-16)/len(L); put(im,l,(round(x+10),round(y+8+a*k+a*.14),round(x+cw-11),round(y+8+a*(k+1)-a*.14)),fg,'k')
    T[name]=im
tenants('c_tenE',[('STAR/BUCKS',(250,252,250),(0,98,65)),('SAKE BEER/根本酒店',(246,238,160),(40,34,18)),('北/KITAMARU',(250,250,248),(30,28,28)),('ラーメン/フード/ホール',(252,252,250),(30,120,70)),('くうや',(252,252,250),(70,34,30)),('LAWSON',(248,250,252),(28,92,184)),('DAISO/THREEPPY',(214,32,100),W),('Zoff',(24,110,206),W),('Beauty/Face',(244,246,246),(120,140,150)),('整体・骨盤/KARADA/factory',(240,116,34),W)],5,480,196)
@tile('c_casino',120,40,(20,20,22))
def _(im,d,w,h): put(im,'CASINO',(6,6,w-6,h-6),(255,232,120),'k',edge=(150,120,40),ew=14)
@tile('c_hub',120,52,(120,122,124))
def _(im,d,w,h): put(im,'HUB',(16,5,w-16,h-5),(255,246,240),'t',edge=(236,70,60),ew=20)
@tile('c_dai',120,56,(196,192,196))
def _(im,d,w,h): put(im,'DAISO',(14,5,w-14,30),(255,50,150),'k'); put(im,'THREEPPY',(16,35,w-16,51),(255,250,226),'k')
@tile('c_eki',144,44,(250,252,252))
def _(im,d,w,h): put(im,'すすきの駅',(12,6,w-34,26),(24,26,30),'k'); put(im,'Susukino Sta.',(14,29,w-40,38),(70,74,80),'b'); d.rectangle((w-27,7,w-8,26),fill=(30,130,90)); put(im,'5',(w-23,9,w-12,24),W,'k')
@tile('in2f',256,72,(30,28,28))                  # second floor at night: dark ceiling with pipes, lit goods below
def _(im,d,w,h):
    r=random.Random(63); vgrad(im,(20,20,22),(64,56,48))
    for i in range(26): x=r.randint(0,w); d.line((x,r.randint(0,14),x+r.randint(10,60),r.randint(0,20)),fill=(74,74,78))
    for i in range(12): x=r.randint(4,w-8); y=r.randint(6,22); d.ellipse((x-2,y-1,x+2,y+1),fill=(255,248,226))
    for x in range(0,w,7):
        for y in range(34,h-6,8):
            if r.random()<.78: d.rectangle((x,y,x+5,y+5),fill=r.choice([(214,170,110),(150,90,60),(220,214,200),(196,64,56),(70,110,150),(110,130,80),(226,190,90),(96,84,76)]))
    for x in (60,150,214): d.rectangle((x,20,x+3,h),fill=(16,16,18))
@tile('c_daiso',160,36,(18,18,20))
def _(im,d,w,h): put(im,'DAISO',(12,5,w-12,h-5),(255,70,150),'k')
# ---- Dai-1 and Dai-3 Green Buildings (2026-12-29) ----------------------------
@tile('tan',96,96,(206,172,138))               # tan tile cladding of the corner stair, 2.4 x 2.4 m
def _(im,d,w,h):
    r=random.Random(21)
    for j in range(4):
        for i in range(2): d.rectangle((i*48,j*24,i*48+46,j*24+22),fill=sc((206,172,138),r.uniform(.965,1.03)))
    for j in range(4): d.line((0,j*24+23,w,j*24+23),fill=(176,142,112))
    for i in range(2): d.line((i*48+47,0,i*48+47,h),fill=(182,148,118))
    return noise(im,3,.6,22)
@tile('granite',64,64,(112,50,40))
def _(im,d,w,h):
    im=noise(noise(im,7,0,23),4,1.4,24); d=ImageDraw.Draw(im); d.line((0,0,w,0),fill=(70,30,26)); d.line((0,0,0,h),fill=(70,30,26)); return im
@tile('ribv',96,64,(74,78,86))                 # upright metal ribs, 2.2 m wide
def _(im,d,w,h):
    for x in range(0,w,12): d.rectangle((x,0,x+5,h),fill=(112,117,126)); d.line((x,0,x,h),fill=(150,155,163)); d.rectangle((x+6,0,x+11,h),fill=(40,43,49))
    return noise(im,3,.8,25)
@tile('gtile',96,96,(70,110,88))               # green tile behind the balconies
def _(im,d,w,h):
    r=random.Random(26)
    for y in range(0,h,8):
        for x in range(0,w,16): d.rectangle((x,y,x+14,y+6),fill=sc((70,112,88),r.uniform(.86,1.12)))
    return noise(im,3,0,27)
@tile('grail',128,64,(56,92,72))               # green pipe railing of the outside stair
def _(im,d,w,h):
    for x in range(0,w,10): d.rectangle((x,0,x+6,h),fill=(126,162,138)); d.line((x+1,0,x+1,h),fill=(178,206,186)); d.rectangle((x+7,0,x+9,h),fill=(40,66,52))
    d.rectangle((0,0,w,7),fill=(150,184,162)); d.rectangle((0,h-9,w,h),fill=(104,138,116)); 
@tile('pan',128,112,(214,206,208))             # pale metal panels, 4 x 3.5 m
def _(im,d,w,h):
    r=random.Random(28)
    for i in range(4): d.rectangle((i*32,0,i*32+31,h),fill=sc((214,206,208),r.uniform(.965,1.02))); d.line((i*32,0,i*32,h),fill=(168,160,164))
    for y in (0,56): d.line((0,y,w,y),fill=(158,150,154))
    return noise(im,3,.8,29)
def strip(name,night):                         # one long window band, 6 x 1.7 m
    im=Image.new('RGB',(192,52),(52,58,64)); d=ImageDraw.Draw(im); r=random.Random(31)
    for i in range(6):
        x=i*32
        if night:
            c=r.choice([(255,226,176),(255,206,140),(18,21,28),(18,21,28),(96,80,62),(150,120,96),(255,232,196)]); vgrad(im,c,sc(c,.66),(x,0,x+31,52))
        else:
            vgrad(im,(94,110,120),(50,58,64),(x,0,x+31,52))
            if r.random()<.5: d.rectangle((x+4,3,x+28,30),fill=(150,152,148))
        d.line((x,0,x,52),fill=(40,42,44),width=3)
    d.line((0,0,192,0),fill=(40,42,44),width=4); d.line((0,51,192,51),fill=(196,194,196),width=3); T[name]=im
strip('strip',0); strip('stripn',1)
@tile('t_beer',704,184,(238,240,243))
def _(im,d,w,h):
    vgrad(im,(246,247,249),(222,226,232)); q=[]
    for i in range(10): a=-math.pi/2+i*math.pi/5; k=56 if i%2==0 else 23; q.append((92+k*math.cos(a),76+k*math.sin(a)))
    d.polygon(q,fill=(240,178,30)); put(im,'SAPPORO',(30,142,154,166),(40,52,96),'t'); put(im,'北海道は',(212,16,452,84),(40,50,92),'k'); put(im,'サッポロビール',(196,92,w-24,168),(40,50,92),'k','fill'); rim(d,w,h,(206,208,212),3)
@tile('t_can',320,176,(244,206,92))            # the can beside it: gold body, plain word (goes once round)
def _(im,d,w,h):
    for x in range(w): k=.92+.12*math.sin(x/w*math.pi*6); d.line((x,0,x,h),fill=sc((246,204,84),k))
    d.rectangle((0,0,w,9),fill=(214,216,220)); d.rectangle((0,h-9,w,h),fill=(200,202,206))
    for x0 in (0,160): d.ellipse((x0+18,26,x0+142,150),fill=(250,246,234)); put(im,'CLASSIC',(x0+28,58,x0+132,88),(190,40,36),'k'); put(im,'BEER',(x0+54,98,x0+106,118),(60,60,70),'b')
@tile('t_mane',448,136,(248,246,246))
def _(im,d,w,h): rim(d,w,h,(210,206,206),3); d.ellipse((26,20,122,116),fill=(250,214,60)); put(im,'招',(46,36,102,100),(196,36,48),'s'); put(im,'カラオケ',(166,12,400,58),(222,44,60),'k',edge=(120,20,36),ew=10); put(im,'まねきねこ',(140,64,432,126),(222,44,60),'k',edge=(120,20,36),ew=10)
@tile('t_koro',150,140,(38,42,74))
def _(im,d,w,h): rim(d,w,h,(200,198,196),3); d.ellipse((48,12,102,66),fill=(244,242,236)); put(im,'炉',(56,20,94,58),(38,42,74),'s'); put(im,'炉端とおでん',(12,76,w-12,98),(246,120,90),'t'); put(im,'KORONAGIRAI',(16,106,w-16,122),(236,234,228),'t')
@tile('t_seico',336,116,(224,62,54))
def _(im,d,w,h): rim(d,w,h,(240,236,232),3); put(im,'北海道は',(70,14,266,56),W,'k'); put(im,'Seicomart',(26,60,310,104),W,'k')
@tile('t_prom',304,180,(250,212,44))
def _(im,d,w,h): rim(d,w,h,(240,238,226),3); put(im,'プロミス',(24,54,w-24,126),(30,60,176),'k')
@tile('t_tori',204,60,(244,170,62))
def _(im,d,w,h): rim(d,w,h,(248,240,226),2); put(im,'鳥貴族',(44,5,w-44,38),(120,50,20),'s'); put(im,'TORIKIZOKU',(34,42,w-34,54),(120,50,20),'b')
@tile('t_ushi',164,60,(240,238,234))
def _(im,d,w,h): d.polygon([(0,h),(0,20),(40,h)],fill=(90,90,92)); put(im,'牛角',(48,6,w-24,42),(24,24,26),'s'); put(im,'地下1階',(44,46,w-40,56),(40,40,42),'b'); rim(d,w,h,(200,198,194),2)
@tile('t_nama',220,72,(244,243,240))
def _(im,d,w,h): rim(d,w,h,(200,198,194),2); put(im,'炭火居酒屋',(42,6,170,28),(26,26,28),'s'); put(im,'生つくね',(10,32,146,66),(20,20,22),'s'); put(im,'炎',(150,10,212,66),(214,58,30),'s')
@tile('t_nico',88,72,(246,244,242))
def _(im,d,w,h): rim(d,w,h,(200,198,194),2); put(im,'5F',(58,5,82,18),(40,40,44),'b'); d.polygon([(28,10),(52,10),(40,26)],fill=(196,40,70)); d.line((40,26,40,36),fill=(196,40,70),width=2); put(im,'nicobar.',(8,38,w-8,56),(50,40,44),'t'); put(im,'飲み放題',(16,59,w-16,68),(196,40,70),'b')
@tile('t_wata',272,72,(206,44,50))
def _(im,d,w,h): rim(d,w,h,(240,236,232),2); put(im,'業務用酒類食品卸販売',(74,6,214,20),W,'b'); put(im,'ワタショウ',(66,24,w-14,64),W,'k'); d.rectangle((10,14,54,58),fill=(244,240,232)); put(im,'酒',(16,18,48,54),(206,44,50),'s')
@tile('t_mash',188,72,(246,245,242))
def _(im,d,w,h): rim(d,w,h,(200,198,194),2); put(im,'北海道',(8,6,84,28),(214,48,44),'s'); put(im,'増毛町',(110,6,182,28),(214,48,44),'s'); d.polygon([(74,34),(92,26),(110,34),(116,44),(100,50),(84,52),(78,44)],fill=(70,160,84)); put(im,'1F',(8,36,40,66),(24,24,26),'k'); put(im,'魚鮮水産',(98,48,182,68),(24,24,26),'s')
@tile('t_nikka',200,44,(48,42,48))
def _(im,d,w,h): rim(d,w,h,(150,60,60),2); put(im,'THE NIKKA BAR',(26,11,150,33),(246,242,234),'t'); put(im,'2F',(160,10,190,34),(232,60,60),'k')
@tile('t_nikka2',224,32,(62,64,70))
def _(im,d,w,h): put(im,'THE NIKKA BAR',(22,5,w-22,h-5),(250,248,242),'s')
@tile('t_leik',208,40,(84,176,72))
def _(im,d,w,h): put(im,'レイク',(58,6,150,h-6),W,'k'); put(im,'B1',(172,10,200,30),W,'b')
@tile('t_hath',112,464,(26,36,84))
def _(im,d,w,h):
    vgrad(im,(18,24,58),(24,50,130)); r=random.Random(33)
    for i in range(300): x,y=int(r.gauss(28,20)),int(r.gauss(270,90)); k=r.choice([1,1,2]); d.ellipse((x-k,y-k,x+k,y+k),fill=r.choice([(250,214,110),(255,244,200),(200,160,70)]))
    put(im,'HATHYR',(8,96,w-8,122),(238,198,120),'t'); put(im,'Cuvée',(34,128,78,144),(244,220,160),'t',shear=.2); put(im,'Capella',(26,148,86,168),(244,220,160),'t',shear=.2)
    d.rounded_rectangle((52,196,74,290),6,fill=(16,22,34)); d.polygon([(52,260),(74,260),(100,320),(100,430),(26,430),(26,320)],fill=(18,30,42)); d.rectangle((50,196,76,232),fill=(60,70,120)); d.rectangle((26,336,100,398),fill=(206,212,222)); put(im,'HATHYR',(32,350,94,364),(40,44,60),'t'); put(im,'CHAMPAGNE',(38,372,88,380),(90,94,110),'b'); rim(d,w,h,(236,236,240),4)
@tile('t_v3',56,340,(240,240,238))
def _(im,d,w,h): rim(d,w,h,(176,178,180),3); vput(im,'第3グリーンビル',(9,12,w-9,h-12),(24,92,80),'b')
@tile('t_misd',224,48,(70,72,78))
def _(im,d,w,h): put(im,'mister Donut',(14,9,w-14,h-9),(236,60,84),'k',edge=(250,240,236),ew=12)
@tile('t_misd2',72,56,(206,44,56))
def _(im,d,w,h): put(im,'mister',(12,8,60,26),W,'k'); put(im,'Donut',(12,30,60,48),W,'k')
@tile('t_matsu1',264,40,(236,230,212))
def _(im,d,w,h): put(im,'マイカリー食堂',(18,9,132,h-9),(34,30,28),'s'); d.ellipse((146,10,166,30),fill=(206,50,56)); put(im,'松のや',(176,7,248,h-7),(34,30,28),'s')
@tile('t_matsu2',176,40,(250,176,42))
def _(im,d,w,h): d.ellipse((42,7,68,33),fill=(214,62,48)); d.ellipse((50,12,66,28),fill=(60,60,150)); put(im,'松屋',(80,5,140,h-5),(46,48,140),'k')
@tile('t_fami',240,36,(248,248,248))
def _(im,d,w,h): d.rectangle((0,0,w,10),fill=(38,158,84)); d.rectangle((0,h-7,w,h),fill=(60,150,214)); put(im,'FamilyMart',(72,12,168,h-8),(40,120,190),'k')
@tile('t_ramen',136,92,(246,244,236))
def _(im,d,w,h): rim(d,w,h,(48,150,84),7); put(im,'さっぽろ名所',(16,12,w-16,34),(214,56,44),'k'); put(im,'新ラーメン横丁',(14,40,w-14,66),(214,56,44),'k'); put(im,'No.3グリーンビル',(28,72,w-28,82),(40,110,70),'b')
@tile('t_mill',176,28,(30,28,28))
def _(im,d,w,h): put(im,'MILLION',(20,5,w-20,h-5),(248,246,240),'k')
@tile('n_teal',168,136,(214,214,214))            # blank white board under floodlights
def _(im,d,w,h):
    vgrad(im,(250,250,248),(172,174,178)); im.paste(noise(im,7,5,71)); d=ImageDraw.Draw(im); [d.ellipse((14+i*28-15,-14,14+i*28+15,22),fill=(255,255,255)) for i in range(6)]; im.paste(im.filter(ImageFilter.GaussianBlur(5))); rim(ImageDraw.Draw(im),w,h,(196,196,198),2)
@tile('n_dark',168,144,(14,14,16))               # black board, thin gold fan
def _(im,d,w,h):
    for k in range(9): a=math.pi*(1.08+k*.105); d.line((w/2,54,w/2+30*math.cos(a),54+30*math.sin(a)),fill=(196,150,70),width=3)
    d.line((w/2-24,60,w/2+24,60),fill=(196,150,70),width=2); [d.arc((20-k*5,78-k*3,w-20+k*5,150+k*3),190,350,fill=(46+k*4,42+k*3,38),width=2) for k in range(6)]; rim(d,w,h,(46,46,50),2)
@tile('n_gold',168,86,(16,13,12))                # black and gold, sparks (no people, no names)
def _(im,d,w,h):
    vgrad(im,(18,14,12),(70,48,20)); r=random.Random(72)
    for i in range(5): d.line([(x,h*.62+14*math.sin(x/26+i*.5)+i*6) for x in range(0,w,3)],fill=(214-i*16,164-i*14,76-i*8),width=3)
    im.paste(im.filter(ImageFilter.GaussianBlur(1.5))); d=ImageDraw.Draw(im)
    for i in range(70): x,y,q=r.randint(3,w-4),r.randint(3,h-20),r.choice([0,0,1,1,2]); d.ellipse((x-q,y-q,x+q,y+q),fill=r.choice([(255,226,150),(255,196,90),(255,246,214)]))
    put(im,'5F',(120,54,158,80),(236,200,120),'k'); rim(d,w,h,(60,48,30),2)
@tile('n_tick',232,10,(10,10,12))                # letters running under the screen, weather corner
def _(im,d,w,h): d.rectangle((0,0,60,h),fill=(40,120,214)); d.ellipse((6,2,14,8),fill=W); d.ellipse((10,1,20,8),fill=W); [d.line((28+i*8,3,28+i*8,7),fill=W) for i in range(3)]; put(im,'広告主募集中　すすきのへようこそ',(80,1,226,9),W,'b')
@tile('n_kai',136,368,(236,112,30))
def _(im,d,w,h):
    d.rectangle((12,8,w-13,92),fill=(34,34,44)); put(im,'快活',(28,14,w-28,52),W,'m'); put(im,'CLUB',(28,58,w-28,86),W,'m')
    for i,(t,c,f) in enumerate((('コミック',None,(38,38,50)),('インターネット',None,(38,38,50)),('カラオケ',(38,80,168),W),('鍵付完全個室',(38,80,168),W),('シャワー完備',(252,226,60),(30,30,34)),('飲食持込OK',(252,226,60),(30,30,34)))):
        y=100+i*34
        if c: d.rectangle((6,y,w-7,y+31),fill=c)
        put(im,t,(14,y+5,w-14,y+26),f,'k')
    put(im,'24h',(16,312,72,340),(255,196,120),'k'); put(im,'OPEN',(78,318,124,338),(255,196,120),'k')
@tile('n_v',40,208,(16,16,18))
def _(im,d,w,h):
    put(im,'快活',(8,4,w-8,14),W,'b'); put(im,'CLUB',(8,15,w-8,23),W,'b'); d.rectangle((3,26,w-4,162),fill=(240,84,30)); vput(im,'コミック・インターネット',(12,28,w-12,160),(24,18,16),'k'); put(im,'9F',(11,164,w-11,176),W,'k'); d.rectangle((4,179,w-5,h-5),fill=(250,250,248)); put(im,'24h',(8,182,w-8,192),(20,20,22),'k'); put(im,'OPEN',(8,194,w-8,202),(20,20,22),'b')
@tile('n_mou1',104,168,(46,30,84))               # violet board with lights only
def _(im,d,w,h):
    vgrad(im,(60,34,110),(150,50,120)); r=random.Random(37)
    for i in range(90): x,y,q=r.randint(4,w-5),r.randint(4,h-5),r.choice([1,1,2,3]); d.ellipse((x-q,y-q,x+q,y+q),fill=r.choice([(255,220,140),(255,170,120),(210,170,255),(255,246,220)]))
    [d.arc((w/2-q,h*.62-q,w/2+q,h*.62+q),200,340,fill=(255,206,110),width=4) for q in (20,32,44)]; rim(d,w,h,(214,40,60),4)
@tile('n_mou2',104,184,(60,24,30))               # red and blue stage light only
def _(im,d,w,h):
    vgrad(im,(150,26,34),(24,28,74)); [d.polygon([(w*k/4,0),(w*k/4+6,0),(w*k/4+44-k*14,h*.72),(w*k/4-6-k*14,h*.72)],fill=c) for k,c in ((0,(220,90,70)),(1,(240,170,90)),(2,(120,110,200)),(3,(90,140,220)),(4,(200,80,130)))]
    im.paste(im.filter(ImageFilter.GaussianBlur(4))); d=ImageDraw.Draw(im); d.ellipse((34,h-46,70,h-10),fill=(222,40,48)); put(im,'3F',(42,h-39,62,h-17),W,'k'); rim(d,w,h,(214,40,60),4)
@tile('n_aji',304,86,(248,248,250))
def _(im,d,w,h):
    c=(110,140,196)
    for y in range(-6,h,13):
        for x in range(-10,128,26):
            for q in (12,8,4): d.arc((x+(y//13%2)*13-q,y-q+12,x+(y//13%2)*13+q,y+q+12),180,360,fill=c)
    d.polygon([(206,h),(234,56),(262,40),(286,52),(304,46),(304,h)],fill=(64,84,170)); [d.arc((214+i*16,60+i%2*6,240+i*16,86),180,320,fill=W,width=3) for i in range(5)]; d.polygon([(272,h),(286,58),(304,50),(304,h)],fill=(206,60,76))
    d.ellipse((32,10,98,76),fill=(206,38,40)); d.ellipse((40,18,90,68),fill=(250,250,250)); put(im,'回転',(47,23,83,42),(200,34,38),'s'); put(im,'寿司',(47,44,83,63),(200,34,38),'s')
    put(im,'札幌元祖のこだわり。',(128,9,226,20),(24,24,28),'t'); put(im,'あじこう',(108,24,236,72),(16,16,20),'s'); put(im,'当ビル1F',(236,12,288,25),(24,24,28),'b')
    [d.polygon(q,fill=(214,172,104)) for q in ([(0,0),(26,0),(0,26)],[(w,0),(w-26,0),(w,26)],[(0,h),(26,h),(0,h-26)],[(w,h),(w-26,h),(w,h-26)])]; rim(d,w,h,(120,120,126),2)
@tile('n_aji2',216,86,(248,248,250))
def _(im,d,w,h):
    c=(110,140,196)
    for y in range(-6,h,13):
        for x in range(-10,w+20,26):
            for q in (12,8,4): d.arc((x+(y//13%2)*13-q,y-q+12,x+(y//13%2)*13+q,y+q+12),180,360,fill=c)
    d.ellipse((78,14,138,74),fill=(250,250,250),outline=(20,20,24),width=9); put(im,'回転',(90,24,126,42),(20,20,24),'s'); put(im,'寿司',(90,44,126,62),(20,20,24),'s'); put(im,'札幌元祖のこだわり。',(70,3,150,12),(24,24,28),'t')
    for x,t in ((26,'おみやげ寿司'),(50,'市場直送'),(152,'美味新鮮'),(176,'一貫入魂')): d.rectangle((x,12,x+16,76),fill=(252,252,252),outline=(200,40,44)); vput(im,t,(x+3,15,x+14,73),(24,24,28),'b')
    [d.polygon(q,fill=(214,172,104)) for q in ([(0,0),(22,0),(0,22)],[(w,0),(w-22,0),(w,22)],[(0,h),(22,h),(0,h-22)],[(w,h),(w-22,h),(w,h-22)])]; rim(d,w,h,(120,120,126),2)
@tile('n_row',416,54,(22,22,24))
def _(im,d,w,h):
    r=random.Random(73); x=0
    def cell(i,c): d.rectangle((i*52+2,2,i*52+49,h-4),fill=c); return i*52
    x=cell(0,(18,18,22)); put(im,'快活',(x+10,10,x+42,24),W,'b'); put(im,'CLUB',(x+9,29,x+43,41),W,'b')
    x=cell(1,(238,108,36)); [put(im,t,(x+7,5+i*9,x+45,12+i*9),(30,24,24) if i<2 else W,'k') for i,t in enumerate(('コミック','インターネット','カラオケ','鍵付完全個室','24h 9F'))]
    x=cell(2,(26,26,30)); d.ellipse((x+14,12,x+38,36),outline=(70,70,76),width=3)
    x=cell(3,(255,120,170)); [d.polygon([(x+26,26),(x+26+23*math.cos(a),26+23*math.sin(a)),(x+26+23*math.cos(a+.2),26+23*math.sin(a+.2))],fill=(255,226,90)) for a in [k*.52 for k in range(12)]]
    x=cell(4,(240,190,40)); [d.line((x+4+i*9,4,x+20+i*7,h-6),fill=(30,20,20),width=4) for i in range(5)]
    x=cell(5,(190,194,200)); [d.line((x+8,12+i*8,x+42,12+i*8),fill=(110,114,122),width=2) for i in range(4)]
    x=cell(6,(24,24,28)); d.rectangle((x+8,8,x+42,12),fill=(90,90,96)); d.rectangle((x+8,30,x+42,40),fill=(60,60,66))
    x=cell(7,(44,160,92)); put(im,'STADIUM',(x+5,16,x+47,28),W,'k'); put(im,'BAR & DARTS',(x+7,32,x+45,38),(220,255,230),'b'); put(im,'4F',(x+7,6,x+17,13),W,'b')
    d.rectangle((0,0,208,h),outline=(60,56,54)); im.paste(im)
@tile('n_aft',304,44,(30,14,16))
def _(im,d,w,h):
    d.rectangle((6,6,w-7,h-7),fill=(255,250,244))
    for i,c in enumerate(((236,50,60),(255,150,190),(255,214,70),(240,90,50),(255,190,210),(250,226,110),(220,60,110),(255,170,80))): d.polygon([(8+i*37,h-8),(28+i*37,7),(44+i*37,7),(26+i*37,h-8)],fill=c)
    [d.ellipse((x-3,y-3,x+3,y+3),fill=(255,70,60) if (k%2) else (255,246,230)) for k,(x,y) in enumerate([(4+i*8.2,3) for i in range(37)]+[(4+i*8.2,h-4) for i in range(37)]+[(3,4+i*7.4) for i in range(6)]+[(w-4,4+i*7.4) for i in range(6)])]
@tile('n_art',256,44,(196,214,220))
def _(im,d,w,h): vgrad(im,(214,230,236),(168,190,200)); put(im,'HI ART',(60,8,w-40,h-8),(90,110,122),'t',edge=(236,246,250),ew=8); rim(d,w,h,(230,236,240),3)
@tile('n_sub',416,28,(14,14,16))
def _(im,d,w,h):
    d.rectangle((0,0,204,h),fill=(236,238,166)); [d.ellipse((12+i*62,5,30+i*62,23),outline=(224,110,170),width=3) for i in range(3)]; [d.rectangle((36+i*62,12,66+i*62,16),fill=(224,150,186)) for i in range(2)]; d.ellipse((180,5,198,23),fill=(20,20,22)); put(im,'4F',(183,9,195,19),W,'b')
    d.ellipse((212,4,232,24),fill=W); put(im,'B1',(215,9,229,19),(20,20,22),'k'); put(im,'しゃぶしゃぶ',(244,11,282,18),W,'t'); put(im,'羊と饂飩',(300,5,350,23),W,'t'); put(im,'一人一鍋',(362,11,390,18),W,'t'); vput(im,'地下一階',(400,3,408,25),W,'b')
@tile('n_g1',240,26,(12,16,16))
def _(im,d,w,h): put(im,'No.1 GREEN BLDG',(6,4,w-6,h-4),(60,236,130),'b')
@tile('n_g1b',240,32,(226,240,238))
def _(im,d,w,h): put(im,'No.1',(16,6,64,h-6),(20,130,140),'k'); put(im,'グリーンビル',(84,5,w-14,h-5),(20,130,140),'k')
@tile('n_menu',56,96,(246,246,244))
def _(im,d,w,h):
    d.rectangle((0,0,w,34),fill=(240,116,34)); d.rectangle((14,3,42,28),fill=(38,38,50)); put(im,'快活',(17,6,39,16),W,'b'); put(im,'CLUB',(17,18,39,26),W,'b')
    for y in range(42,92,6): d.line((6,y,30,y),fill=(120,120,124)); d.line((36,y,50,y),fill=(60,60,64))
@tile('n_lamer',96,104,(44,36,40))
def _(im,d,w,h): vgrad(im,(40,70,150),(20,24,60)); [d.line([(x,30+i*12+5*math.sin(x/9+i)) for x in range(6,w-5,3)],fill=(150,200,250),width=3) for i in range(4)]; put(im,'6F',(36,84,w-36,96),W,'k'); rim(d,w,h,(60,90,190),3)
@tile('n_dream',136,120,(22,22,24))
def _(im,d,w,h):
    vgrad(im,(120,40,90),(230,130,70),(6,6,w-6,h-6)); [d.rectangle((12+i*16,40,22+i*16,h-14),fill=c) for i,c in enumerate([(250,190,90),(200,70,60),(255,220,150),(120,40,60),(240,160,80),(180,70,110),(250,206,130)])]; rim(d,w,h,(60,60,64),3)
@tile('n_led',88,160,(200,80,190))               # tall lit screen at the corner: colours only
def _(im,d,w,h):
    vgrad(im,(250,120,190),(70,90,230)); r=random.Random(74); [d.ellipse((x-q,y-q,x+q,y+q),fill=r.choice([(255,214,240),(140,220,255),(255,170,120),(210,140,255),(255,250,250)])) for x,y,q in [(r.randint(0,w),r.randint(0,h),r.randint(5,20)) for i in range(22)]]; im.paste(im.filter(ImageFilter.GaussianBlur(5))); rim(ImageDraw.Draw(im),w,h,(16,16,18),4)
@tile('n_food',72,150,(252,252,250))             # shabu-shabu on the 2nd floor
def _(im,d,w,h):
    d.rectangle((0,0,w,18),fill=(20,18,18)); put(im,'2F',(28,3,46,15),(236,60,50),'k'); put(im,'しゃぶしゃぶ',(10,23,62,31),(24,24,24),'t'); put(im,'温野菜',(6,34,w-6,56),(20,20,20),'s'); r=random.Random(75)
    d.ellipse((6,66,66,104),fill=(40,34,32)); d.ellipse((11,69,61,98),fill=(236,190,120)); [d.ellipse((x-4,y-3,x+4,y+3),fill=c) for x,y,c in [(18+r.randint(0,36),74+r.randint(0,18),r.choice([(90,170,60),(220,60,60),(250,240,220),(240,140,50)])) for i in range(22)]]
    d.rectangle((0,110,w,h),fill=(24,22,22)); put(im,'羊と饂飩',(8,118,w-8,134),W,'t'); put(im,'B1',(28,138,44,146),W,'b')
@tile('n_aji3',64,150,(252,252,252))
def _(im,d,w,h): put(im,'回転寿司',(6,8,w-6,20),(200,36,40),'s'); vput(im,'あじこう',(16,26,48,118),(16,16,20),'s'); d.ellipse((22,122,42,142),fill=(200,36,40)); rim(d,w,h,(60,60,66),2)
@tile('n_ten',96,150,(240,238,232))
def _(im,d,w,h):
    d.rectangle((0,0,w,18),fill=(24,24,26)); put(im,'管理会社',(12,4,w-12,14),W,'b'); put(im,'テナント募集',(6,28,w-6,44),(150,110,40),'k'); [d.line((10,56+i*9,w-10-(i%3)*12,56+i*9),fill=(120,116,110),width=3) for i in range(6)]; d.rectangle((8,116,w-9,140),fill=(200,40,44)); put(im,'ご相談ください',(12,122,w-12,134),W,'b')
@tile('n_cafe',120,60,(104,68,50))
def _(im,d,w,h):
    r=random.Random(41); [d.rectangle((x,y,x+29,y+14),fill=sc((112,72,52),r.uniform(.7,1.25))) for x in range(0,w,30) for y in range(0,h,15)]; put(im,'cafe',(34,14,86,44),(244,240,232),'t')
# ---- tram stop and station stairs at the crossing ----------------------------
@tile('st_tram',200,20,(250,248,240))
def _(im,d,w,h): put(im,'市電',(6,4,34,h-4),(40,60,90),'k'); put(im,'すすきの',(44,3,112,h-3),(24,26,30),'k'); put(im,'SUSUKINO',(122,5,w-8,h-5),(40,60,90),'b')
def sta(im,w,h,no):
    d=ImageDraw.Draw(im); r=w-28 if no else w-4; put(im,'すすきの駅',(5,5,r,h//2+3),(24,26,30),'k'); put(im,'Susukino Sta.',(5,h//2+6,r,h-5),(60,64,70),'b')
    if no: d.rectangle((w-25,5,w-6,24),fill=(30,130,90)); put(im,no,(w-22,8,w-9,21),W,'k')
    rim(d,w,h,(170,174,176),1)
@tile('st_sta',88,34,(246,247,246))
def _(im,d,w,h): sta(im,w,h,'')
@tile('st_sta2',104,40,(246,247,246))
def _(im,d,w,h): sta(im,w,h,'2')
# ---- Susukino police box, between Dai-2 and Dai-3 -----------------------------
KP=(178,179,185)
@tile('kb_pan',72,128,KP)                         # pale metal panel, .875 x 1.66 m, one joint each way
def _(im,d,w,h): im=noise(im,2.0,1.2,71); d=ImageDraw.Draw(im); d.line((0,0,w,0),fill=(122,122,127)); d.line((0,0,0,h),fill=(122,122,127)); d.line((1,1,w,1),fill=(194,195,200)); return im
@tile('kb_side',72,128,(84,79,76))                # the darker panel of the east side, pale joints
def _(im,d,w,h): im=noise(im,2.4,1.2,72); d=ImageDraw.Draw(im); d.line((0,0,w,0),fill=(140,132,120)); d.line((0,0,0,h),fill=(140,132,120)); return im
@tile('kb_brick',96,72,(206,206,206))             # long thin bricks, 1.2 x .9 m, tinted where used
def _(im,d,w,h):
    r=random.Random(51); k=9
    for j in range(h//k):
        for i in range(-1,5): x=i*24+(j%2)*12; d.rectangle((x,j*k,x+22,j*k+k-2),fill=sc((222,222,222),r.uniform(.84,1.08)))
        d.line((0,j*k+k-1,w,j*k+k-1),fill=(150,150,150)); d.line((0,j*k,w,j*k),fill=(240,240,240))
@tile('kb_name',224,106,KP)                       # panel row that carries the metal letters
def _(im,d,w,h):
    im=noise(im,2.0,1.2,73); d=ImageDraw.Draw(im)
    for i in range(4): d.line((i*w//4,0,i*w//4,h),fill=(122,122,127))
    d.line((0,0,w,0),fill=(122,122,127)); sh=Image.new('RGB',(w,h),(0,0,0)); m=Image.new('RGB',(w,h),(0,0,0))
    def words(t,col,ox,oy):
        put(t,'すすきの',(28+ox,16+oy,92+ox,30+oy),col,'b')
        for i,c in enumerate('薄野交番'): put(t,c,(24+i*49+ox,36+oy,57+i*49+ox,68+oy),col,'b')
        for i,c in enumerate('POLICE'): put(t,c,(26+i*32+ox,76+oy,38+i*32+ox,89+oy),col,'b')
    words(im,(206,207,211),-1,-1); words(im,(128,128,134),2,2); words(im,(58,58,64),0,0); return im
@tile('kb_led',30,540,(20,28,40))                 # white letters running down the first row of panes
def _(im,d,w,h):                                  # each letter sits inside one pane: heights of the cross bars as in build.js koban()
    B=[13.95,12.90,10.70,9.65,7.40,6.35,3.95,2.89,.96]; Y=lambda v:(13.95-v)/12.99*h   # the words as they stood on 2026-12-31, two short panes empty
    for i,t in enumerate(['・メ','ール・SN','','S等を利','','用する際は','よく','気を']):
        if not t: continue
        y0,y1=Y(B[i])+2,Y(B[i+1])-2; st=(y1-y0)/len(t)
        for j,c in enumerate(t):
            m=y0+st*(j+.5); r=min(12.5,st*.46); x=w/2
            if c=='ー': q=glyphs('ー','m').rotate(90,expand=True).resize((max(3,round(r*.42)),round(r*1.7))); im.paste((236,246,255),(round(x-q.width/2),round(m-q.height/2)),q)
            elif c=='・': d.ellipse((x-2,m-2,x+2,m+2),fill=(236,246,255))
            else: put(im,c,(x-r,m-r,x+r,m+r),(236,246,255),'m')
@tile('kb_namen',224,106,(66,66,70))              # at night: black letters, yellow light behind them
def _(im,d,w,h):
    m=Image.new('L',(w,h),0)
    for t,b in [('すすきの',(28,16,92,30))]+[(c,(24+i*49,36,57+i*49,68)) for i,c in enumerate('薄野交番')]+[(c,(26+i*32,76,38+i*32,89)) for i,c in enumerate('POLICE')]: put(m,t,b,255,'b')
    A=np.asarray(m.filter(ImageFilter.MaxFilter(3))).astype('f')/255; g=lambda r:np.asarray(Image.fromarray((A*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype('f')/255
    k=np.clip(g(2.2)*1.7,0,1)*.95+np.clip(g(6)*1.2,0,1)*.35; o=np.asarray(im).astype('f')+k[...,None]*np.array((190,190,-20)); s=np.asarray(m).astype('f')[...,None]/255; return Image.fromarray(np.clip(o*(1-s)+np.array((16,16,14))*s,0,255).astype('uint8'))
@tile('kb_fr',64,96,(210,216,218))                # frosted pane lit from behind
def _(im,d,w,h): vgrad(im,(226,232,234),(168,176,178)); d.rectangle((0,0,3,h),fill=(150,158,160)); return im.filter(ImageFilter.GaussianBlur(3))
@tile('kb_in',128,176,(236,238,236))              # behind the glass doors: frosted panel with notices, white room, blue bench
def _(im,d,w,h):
    vgrad(im,(250,252,250),(222,226,224)); d.rectangle((0,int(h*.82),w,h),fill=(150,152,152)); d.rectangle((0,0,60,h),fill=(240,244,240)); d.rectangle((60,0,66,h),fill=(130,132,132)); r=random.Random(60)
    for i,(x,y,c) in enumerate(((5,36,(222,150,50)),(22,34,(90,160,200)),(41,33,(226,80,60)),(5,62,(70,140,200)),(30,64,(240,170,190)),(5,86,(90,100,150)),(74,40,(244,200,90)),(88,40,(80,70,110)),(74,64,(230,120,150)),(88,64,(250,220,80)))): W2=24 if i==4 else 15; H2=34 if i==4 else 22; d.rectangle((x,y,x+W2,y+H2),fill=c); [d.line((x+2,y+4+k*4,x+W2-3,y+4+k*4),fill=sc(c,1.35 if k%2 else .7)) for k in range(int(H2/4)-1)]
    d.ellipse((96,14,112,28),fill=(190,196,198)); d.polygon([(100,112),(124,122),(124,130),(100,119)],fill=(110,140,170)); d.line((104,120,104,142),fill=(90,90,92),width=2); d.line((121,129,121,152),fill=(90,90,92),width=2)
@tile('kb_lint',170,20,(190,190,186))
def _(im,d,w,h): put(im,'中央警察署薄野交番',(8,3,w-8,h-3),(34,34,36),'b')
# large boards read from far away: a little smaller on the sheet
for n,k in (('c_usen',.69),('c_usenv',.72),('kirinw',.62),('ichiban',.82),('g_maru',.77),('stad',.83),('c_liste',.78),('c_listn',.82),('kirin',.74),('su_v',.84),('g_v',.84),('t_can',.80),('t_hath',.88),('t_prom',.84),('t_beer',.90),('n_kai',.90),('t_v3',.88),('n_teal',.88),('n_dark',.88),('atrium',.87),('g_city',.86),('g_sapp',.92)):
    T[n]=T[n].resize((round(T[n].width*k),round(T[n].height*k)),Image.LANCZOS)

# ---- pack -------------------------------------------------------------------
PAD=6; WRAP=set()
def pack(items,WASTE):
    sky=[(0,0,S)]; at={}
    for n,im in items:
        w,h=im.width+2*PAD,im.height+2*PAD; best=None
        for i in range(len(sky)):
            x=sky[i][0]
            if x+w>S: continue
            y=0;j=i;rem=w;under=0
            while rem>0: y=max(y,sky[j][1]); rem-=sky[j][2]; j+=1
            j=i;rem=w
            while rem>0: under+=min(rem,sky[j][2])*(y-sky[j][1]); rem-=sky[j][2]; j+=1
            c=(y+h+under/w*WASTE,y,x)
            if best is None or c<best: best=c
        if not best: return None
        _,y,x=best; new=[]
        for (sx,sy,sw) in sky:
            if sx+sw<=x or sx>=x+w: new.append((sx,sy,sw)); continue
            if sx<x: new.append((sx,sy,x-sx))
            if sx+sw>x+w: new.append((x+w,sy,sx+sw-x-w))
        new.append((x,y+h,w)); new.sort(); sky=new; at[n]=(x,y)
    return max(q[1] for q in sky),at
def write(T,name,js,tries=4000):
    """put all tiles on one sheet: <name>.webp and the list of places <js>"""
    print('area rows',sum((im.width+2*PAD)*(im.height+2*PAD) for im in T.values())/S)
    best=None; R=random.Random(1)
    for k in range(tries):                           # try several orders, keep the flattest
        WASTE=R.choice([0,.5,1,2]); f=R.choice([lambda i:-i.height,lambda i:-i.height*i.width,lambda i:-max(i.height,i.width)]); z=R.uniform(0,.25)
        q=pack(sorted(T.items(),key=lambda kv:(f(kv[1])*(1+R.uniform(-z,z)),-kv[1].width)),WASTE)
        if q and (best is None or q[0]<best[0]): best=q
    if best[0]>S: raise SystemExit('sheet is full: %d rows'%best[0])
    A=Image.new('RGB',(S,S),(128,128,128)); J={}; items=T.items()
    for n,im in items:
        w,h=im.size; x,y=best[1][n]; E=np.pad(np.asarray(im),((PAD,PAD),(PAD,PAD),(0,0)),'edge')
        if n in WRAP or n in ('stone','bronze','louvre','brick','beige','conc','roof','tilep','floor','curt','curtn','soffit','tan','granite','ribv','gtile','grail','pan','strip','stripn','kb_pan','kb_side','kb_brick'): E=np.pad(np.asarray(im),((PAD,PAD),(PAD,PAD),(0,0)),'wrap')
        A.paste(Image.fromarray(E),(x,y)); a=(np.asarray(im)/255.0)**2.2
        J[n]=dict(x=x+PAD,y=y+PAD,w=w,h=h,m=[round(float(v),4) for v in a.mean((0,1))])
    print('used rows',best[0],'tiles',len(J))
    os.makedirs(OUT,exist_ok=True); A.save(OUT+'/'+name+'.webp',quality=82,method=6); json.dump(dict(size=S,t=J),open(HERE+'/'+js,'w')); A.save('/tmp/s/'+js[:-5]+'.png')
    print(os.path.getsize(OUT+'/'+name+'.webp'))
SECOND=[n for n in T if n.startswith(('n_','kb_')) or n in ('strip','stripn','pan')]    # Dai-1 and the police box hang on the second sheet (atlas2.py)
if __name__=='__main__':
    for n in SECOND:
        if n!='pan': del T[n]
    write(T,'face','atlas.json',400)
