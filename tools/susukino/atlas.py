#!/usr/bin/env python3
"""One picture sheet for the three buildings at the Susukino crossing.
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
@tile('atrium',352,224,(210,180,140))          # hall behind the canopy: floors, long escalators, lamps
def _(im,d,w,h):
    vgrad(im,(255,236,200),(206,158,106))
    for y in (6,70,136): d.rectangle((0,y+44,w,y+56),fill=(96,76,60)); d.line((0,y+44,w,y+44),fill=(255,248,226),width=2); [d.ellipse((x-3,y+4,x+3,y+10),fill=(255,255,240)) for x in range(12,w,24)]
    for x in range(0,w,58): d.rectangle((x,0,x+7,h),fill=(170,136,102))
    for (x0,y0,x1,y1) in ((40,200,190,118),(180,120,330,50)):
        for o,c in ((0,(52,50,52)),(7,(150,152,156)),(12,(70,68,70))): d.line((x0,y0-o,x1,y1-o),fill=c,width=7 if o==0 else 3)
    r=random.Random(6)
    for x in range(10,w,17): 
        for y in (92,158): d.rectangle((x,y,x+10,y+22),fill=sc(r.choice([(180,60,50),(240,220,180),(80,110,90),(60,60,70),(214,160,90)]),r.uniform(.8,1.1)))
    d.rectangle((0,h-30,w,h),fill=(150,120,92))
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
@tile('g_sapp',832,128,(26,24,26))
def _(im,d,w,h):
    rim(d,w,h,(206,202,196),3); put(im,'北の味紀行',(34,38,232,92),(246,240,226),'t'); put(im,'さっぽろっこ',(258,18,646,h-18),(250,246,236),'s')
    d.rectangle((664,22,742,h-22),fill=(214,60,44)); put(im,'炭火焼き',(670,28,736,58),W,'k'); put(im,'個室',(676,66,730,100),(255,230,120),'k'); put(im,'2F',(756,34,818,h-34),(240,84,56),'k')
@tile('g_able',336,116,(14,112,74))
def _(im,d,w,h): rim(d,w,h,W,3); put(im,'エイブル',(56,12,w-40,72),(255,255,255),'k',shear=.12); put(im,'家賃の半月分',(70,82,w-70,106),(255,226,70),'b')
@tile('g_kushi',168,124,(250,244,226))
def _(im,d,w,h): rim(d,w,h,(200,40,36),5); put(im,'元祖串かつ',(12,12,w-12,50),(30,24,22),'s','fill'); put(im,'恵美須商店',(12,56,w-12,94),(196,36,32),'s','fill'); put(im,'1F',(62,98,106,118),(30,24,22),'k')
@tile('g_satu',224,124,(26,84,176))
def _(im,d,w,h): rim(d,w,h,W,3); d.rectangle((0,h-26,w,h-4),fill=(250,214,50)); put(im,'サツドラ',(18,18,w-18,86),W,'k'); put(im,'DRUG STORE',(40,h-24,w-40,h-7),(26,84,176),'k')
@tile('g_acqua',368,136,(34,34,52))
def _(im,d,w,h):
    r=random.Random(3); 
    for i in range(420):
        x,y=r.randint(0,w),r.randint(0,h); q=r.randint(3,11); d.ellipse((x-q,y-q*.6,x+q,y+q*.6),fill=r.choice([(40,60,140),(220,60,90),(240,190,50),(50,150,150),(120,50,130),(20,24,40),(236,120,40)]))
    b=im.filter(ImageFilter.GaussianBlur(1.2)); im.paste(b); put(im,'ACQUA',(16,34,216,104),(250,248,244),'t',edge=(20,20,34),ew=14); put(im,'300坪',(226,16,w-14,62),(255,232,70),'s',edge=(90,20,24),ew=16); put(im,'日本',(250,72,w-34,122),(255,232,70),'s',edge=(90,20,24),ew=16); rim(ImageDraw.Draw(im),w,h,W,3)
@tile('g_hibiki',368,104,(20,20,24))
def _(im,d,w,h): rim(d,w,h,W,3); put(im,'響',(26,10,112,h-10),W,'s'); put(im,'HIBIKI',(134,14,w-60,58),W,'k'); put(im,'Group',(214,62,w-24,94),W,'b')
@tile('g_city',368,248,(240,239,236))
def _(im,d,w,h): rim(d,w,h,(180,178,174),3); put(im,'9F',(12,12,48,38),(30,30,32),'b'); put(im,'Premier',(110,18,w-110,62),(34,34,38),'t',shear=.2); put(im,'世界の夜は、',(70,78,w-70,122),(26,26,30),'t'); put(im,'シティーグループ。',(24,132,w-24,176),(26,26,30),'t'); put(im,'City Group',(110,194,w-110,228),(40,40,44),'t',shear=.2)
@tile('g_kuro',368,132,(18,18,20))
def _(im,d,w,h): rim(d,w,h,W,4); d.line((w//2,0,w//2,h),fill=W,width=6); put(im,'くろ',(20,14,w//2-16,86),W,'k'); put(im,'ねこ',(w//2+16,14,w-52,86),W,'k'); put(im,'Lounge',(96,90,272,120),(255,206,60),'b')
@tile('g_ag',176,132,(238,238,240))
def _(im,d,w,h): rim(d,w,h,(40,40,44),4); put(im,'ag',(46,16,w-46,92),(120,118,122),'k'); put(im,'GROUP',(54,100,w-54,118),(80,80,86),'b')
@tile('g_onya',176,132,(243,242,236))
def _(im,d,w,h): rim(d,w,h,(40,40,44),4); put(im,'しゃぶしゃぶ',(16,14,w-40,38),(30,30,30),'t'); put(im,'温野菜',(16,46,w-24,112),(24,24,24),'s'); d.rectangle((w-26,92,w-12,108),fill=(200,50,40))
@tile('g_maru',736,424,(238,238,240))
def _(im,d,w,h):
    d.rectangle((0,0,int(w*.50),h),fill=(196,34,38)); d.polygon([(int(w*.50),0),(int(w*.60),0),(int(w*.50),h)],fill=(196,34,38)); d.polygon([(0,h),(0,int(h*.62)),(int(w*.42),h)],fill=(170,24,30))
    put(im,'マルハン',(int(w*.60),44,w-34,132),(30,30,34),'k'); vput(im,'ジャパニーズ娯楽',(int(w*.78),150,int(w*.84),h-24),(40,40,46),'t'); [d.arc((int(w*.06)-q,int(h*.16)-q,int(w*.40)+q,int(h*1.05)+q),180,360,fill=c,width=16) for q,c in ((0,(255,236,226)),(34,(236,120,110)),(68,(220,76,72)))]; rim(d,w,h,(210,208,204),4)
@tile('g_v',64,352,(30,92,66))
def _(im,d,w,h): rim(d,w,h,W,3); vput(im,'第2グリーンビル',(12,12,w-12,h-12),W,'b')
@tile('g_seven',512,56,(246,244,238))
def _(im,d,w,h):
    for y0,y1,c in ((0,15,(236,126,40)),(20,35,(24,132,84)),(40,55,(214,44,44))): d.rectangle((0,y0,w,y1),fill=c)
    d.rectangle((150,0,362,h),fill=(246,244,238)); put(im,'7-ELEVEN',(162,8,350,h-8),(24,110,74),'k')
@tile('g_happy',320,48,(26,84,176))
def _(im,d,w,h): put(im,'SATUDORA',(12,8,150,h-8),W,'k'); put(im,'HAPPY LIFESTYLE',(168,14,w-10,h-14),W,'b')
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
def clogo(bg,fg):
    im=Image.new('RGB',(288,112),bg); 
    if bg[0]>90: im.paste(T['stone'].resize((288,288)).crop((0,0,288,112)))
    d=ImageDraw.Draw(im); put(im,'cocono',(30,10,258,70),fg,'k'); put(im,'SUSUKINO',(52,78,236,104),fg,'b'); return im
T['c_logo']=clogo((176,132,114),(250,248,244)); T['c_logon']=clogo((8,7,7),(255,253,246))
@tile('c_canopy',448,80,(22,20,20))
def _(im,d,w,h): put(im,'cocono',(16,6,250,74),(255,255,255),'k'); put(im,'SUSUKINO',(266,30,436,70),(255,255,255),'b')
@tile('c_usen',336,840,(38,38,46))
def _(im,d,w,h):
    vgrad(im,(46,46,56),(32,32,40)); rim(d,w,h,(244,244,246),8); put(im,'USEN',(58,138,w-58,222),W,'k'); put(im,'USEN-NEXT GROUP',(66,250,w-66,274),W,'b')
    put(im,'U',(70,340,w-70,590),W,'k','fill')
@tile('c_usenv',240,720,(38,38,46))
def _(im,d,w,h):
    rim(d,w,h,(244,244,246),7); vput(im,'お店の未来を創造する',(36,44,96,h-44),W,'b'); d.line((122,52,122,h-52),fill=W,width=2)
    for i,t in enumerate(('USEN レジ','USEN PAY','USEN MUSIC','USEN Camera','USEN IoT')): put(im,t,(136,70+i*128,w-18,70+i*128+26),W,'b')
@tile('c_banner',256,52,(250,230,120))
def _(im,d,w,h): d.rectangle((0,0,44,h),fill=(60,160,220)); d.rectangle((w-44,0,w,h),fill=(60,160,220)); put(im,'24時まで営業中',(50,9,w-50,h-9),(30,40,90),'k')
LIST=[('TOHO CINEMAS',(255,255,255),'b'),('アインズ&トルペ',(150,196,255),'k'),('ダイイチ',(255,84,70),'k'),('GiGO',(90,160,255),'k')]
@tile('c_listn',336,320,(26,25,27))
def _(im,d,w,h):
    for y in range(0,h,20): d.line((0,y,w,y),fill=(52,50,54),width=6)
    for i,(t,c,f) in enumerate(LIST): put(im,t,(34,20+i*74,w-34,20+i*74+50),c,f)
@tile('c_liste',368,512,(30,29,31))
def _(im,d,w,h):
    for y in range(0,h,20): d.line((0,y,w,y),fill=(56,54,58),width=6)
    put(im,'COCONO SUSUKINO',(20,16,w-20,64),W,'k'); put(im,'- STREAM HOTEL -',(60,92,w-50,124),W,'t')
    for i,(t,c,f) in enumerate(LIST): put(im,t,(26,156+i*86,w-26,156+i*86+60),c,f)
@tile('c_stream',448,56,(26,24,24))
def _(im,d,w,h): put(im,'— STREAM HOTEL —',(12,12,w-12,h-12),(246,232,206),'t')
def tenants(name,items,cols,w,h):
    im=Image.new('RGB',(w,h),(30,29,30)); d=ImageDraw.Draw(im); n=len(items); rows=math.ceil(n/cols); cw,chh=w/cols,h/rows
    for i,(t,bg,fg) in enumerate(items):
        x,y=(i%cols)*cw,(i//cols)*chh; d.rectangle((x+4,y+4,x+cw-5,y+chh-5),fill=bg); L=t.split('/') if t else []
        for k,l in enumerate(L): a=(chh-16)/len(L); put(im,l,(round(x+10),round(y+8+a*k+a*.14),round(x+cw-11),round(y+8+a*(k+1)-a*.14)),fg,'k')
    T[name]=im
tenants('c_tenE',[('STAR/BUCKS',(244,243,238),(0,98,65)),('根本/酒店',(226,176,100),(40,28,18)),('北',(240,238,234),(30,28,28)),('ラーメン/フード/ホール',(242,240,234),(20,96,70)),('',(244,242,238),W),('LAWSON',(244,243,240),(28,92,184)),('DAISO',(208,30,72),W),('Zoff',(30,100,196),W),('',(240,240,240),W),('KA/RA/DA',(222,52,46),W)],5,480,196)
@tile('c_daiso',160,36,(18,18,20))
def _(im,d,w,h): put(im,'DAISO',(12,5,w-12,h-5),(255,70,150),'k')
@tile('c_lan',256,32,(60,54,48))               # row of paper-white lamps under the canopy
def _(im,d,w,h):
    for x in range(4,w,16): d.rounded_rectangle((x,3,x+10,h-4),4,fill=(255,250,236))

# ---- pack -------------------------------------------------------------------
PAD=6; items=sorted(T.items(),key=lambda kv:(-kv[1].height,-kv[1].width)); sky=[(0,0,S)]
A=Image.new('RGB',(S,S),(128,128,128)); J={}
def place(w,h):
    best=None
    for i in range(len(sky)):
        x=sky[i][0]
        if x+w>S: continue
        y=0;j=i;rem=w
        while rem>0: y=max(y,sky[j][1]); rem-=sky[j][2] if j>i else sky[j][2]; j+=1
        if y+h<=S and (best is None or (y,x)<best[:2]): best=(y,x,i)
    if not best: raise SystemExit('sheet is full')
    y,x,i=best; new=[];
    for (sx,sy,sw) in sky:
        if sx+sw<=x or sx>=x+w: new.append((sx,sy,sw)); continue
        if sx<x: new.append((sx,sy,x-sx))
        if sx+sw>x+w: new.append((x+w,sy,sx+sw-x-w))
    new.append((x,y+h,w)); new.sort(); sky[:]=new; return x,y
for n,im in items:
    w,h=im.size; x,y=place(w+2*PAD,h+2*PAD); E=np.pad(np.asarray(im),((PAD,PAD),(PAD,PAD),(0,0)),'edge')
    if n in ('stone','bronze','louvre','brick','beige','conc','roof','tilep','floor','curt','curtn','soffit'): E=np.pad(np.asarray(im),((PAD,PAD),(PAD,PAD),(0,0)),'wrap')
    A.paste(Image.fromarray(E),(x,y)); a=(np.asarray(im)/255.0)**2.2
    J[n]=dict(x=x+PAD,y=y+PAD,w=w,h=h,m=[round(float(v),4) for v in a.mean((0,1))])
print('used rows',max(s[1] for s in sky),'tiles',len(J))
os.makedirs(OUT,exist_ok=True); A.save(OUT+'/face.webp',quality=86,method=6); json.dump(dict(size=S,t=J),open(HERE+'/atlas.json','w')); A.save('/tmp/s/atlas.png')
print(os.path.getsize(OUT+'/face.webp'))
