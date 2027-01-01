#!/usr/bin/env python3
"""One picture sheet for the avenue at Minami-6: N Star, Kaishoro / Strawberry Jam under the N Sankyo Building, Susukino Chuo
Building, Central Building, G4 Building, Aji no Hitsujigaoka.  Everything is drawn here (no photo pixels, no faces, no
mascots, no phone numbers, no night-club advertising: those boards are plain coloured light; shop names in plain lettering).
The common surfaces, windows, shop insides and the packing come from tools/susukino/atlas.py.
  python3 tools/minami6/atlas.py  ->  dist/underground/minami6/face.webp, tools/minami6/atlas.json
Fonts: apt-get install fonts-noto-cjk fonts-noto-cjk-extra fonts-lobster"""
import os, math, random
_H=os.path.dirname(os.path.abspath(__file__)); _S=open(_H+'/../susukino/atlas.py').read().replace('os.path.abspath(__file__)','_H+"/x"')
exec(_S.split('# one bay, one floor of the Susukino Building')[0]); exec('def shelves'+_S.split('def shelves',1)[1].split('# ---- Susukino Building ---')[0])
_M=open(_H+'/../minami5/atlas.py').read(); exec('def glow'+_M.split('def glow',1)[1].split('# ---- Nanko Building')[0])
HERE=_H; OUT=os.path.join(HERE,'../../dist/underground/minami6'); S=2048
FONT['l']='/usr/share/fonts/opentype/lobster/lobster.otf'
for k in ('stone','bronze','fin','beige','tilep','soffit','brick','indrug','indaiso','stairs','atrium','post0','post1','post2'): T.pop(k,None)
W=(245,244,240)
def dashes(d,box,seed,col,row=6,dens=.8):
    """small print seen from across the street: strokes, not letters"""
    r=random.Random(seed); x0,y0,x1,y1=box; y=y0
    while y<y1-2:
        x=x0+r.randint(0,4); e=x1-r.randint(0,int((x1-x0)*.3))
        while x<e:
            w=r.randint(2,6)
            if r.random()<dens: d.rectangle((x,y,x+w,y+max(1,row*.45)),fill=col)
            x+=w+2
        y+=row
def light(name,w,h,c0,c1,spots,seed,rimc=None,txt=None):
    """a big lit advertising board: only colour and light"""
    im=Image.new('RGB',(w,h)); vgrad(im,c0,c1); r=random.Random(seed); d=ImageDraw.Draw(im)
    for i in range(26):
        x,y=r.randint(0,w),r.randint(0,h); q=r.randint(w//16,w//4); d.ellipse((x-q,y-q*.7,x+q,y+q*.7),fill=r.choice(spots))
    im=im.filter(ImageFilter.GaussianBlur(w/14)); d=ImageDraw.Draw(im)
    for i in range(16):
        x,y=r.randint(6,w-6),r.randint(6,h-6); q=r.uniform(1,3.2); d.ellipse((x-q,y-q,x+q,y+q),fill=(255,255,250))
    im=glow(im,3,.12)
    if txt: txt(im,ImageDraw.Draw(im),w,h)
    if rimc: rim(ImageDraw.Draw(im),w,h,rimc,2)
    T[name]=im

# ---- N Star Building --------------------------------------------------------
def gold(name,seed,night,w=52,h=112):           # one pane of the curtain wall, 1.55 x 3.2 m: smoked glass
    r=random.Random(seed); im=Image.new('RGB',(w,h)); d=ImageDraw.Draw(im)
    for a,b in ((0,h//2),(h//2,h)):
        k=r.random()
        if night==0:
            c=r.choice([((150,138,104),(104,92,66)),((120,112,92),(78,70,54)),((96,92,84),(52,46,40)),((172,156,114),(120,104,72))]); vgrad(im,c[0],c[1],(0,a,w,b))
            if k<.3: d.polygon([(0,b),(0,a+14),(w,a+30),(w,b)],fill=sc(c[1],.8))
        elif night==1: vgrad(im,(22,18,18),(11,9,10),(0,a,w,b)); (k<.35 and [d.line((x,a+4,x,b-3),fill=(44,31,25),width=2) for x in range(4,w,7)])
        elif night==2: vgrad(im,(104,78,54),(62,46,33),(0,a,w,b)); [d.line((x,a+3,x,b-3),fill=(86,63,43),width=2) for x in range(3,w,6)]
        else: vgrad(im,(40,26,20),(26,18,15),(0,a,w,b)); [d.line((x,a+10,x,b-4),fill=(214,156,92),width=1) for x in range(4,w-4,5)]; d.ellipse((w*.6,a+16,w*.6+9,a+25),fill=(255,232,180)); d.ellipse((w*.5,a+12,w*.5+18,a+36),outline=(150,104,60))
    for y in (0,h//2): d.rectangle((0,y,w,y+2),fill=(30,26,24) if night else (52,48,42))
    T[name]=im.filter(ImageFilter.GaussianBlur(.5))
gold('nsd0',1,0); gold('nsd1',2,0); gold('nsd2',3,0); gold('nsn0',4,1); gold('nsn1',6,1); gold('nsn2',7,2); gold('nsn3',8,3)
@tile('ns_wh',64,128,(226,224,220))             # white embossed panels, 1.6 x 3.2 m
def _(im,d,w,h): im=noise(noise(im,7,1.1,3),3,0,4); d=ImageDraw.Draw(im); d.line((0,0,w,0),fill=(150,148,146),width=2); d.line((0,h//2,w,h//2),fill=(176,174,172)); d.line((w//2,0,w//2,h),fill=(196,194,191)); return im
@tile('ns_pur',48,112,(112,44,232))             # violet light box with snow crystals
def _(im,d,w,h):
    vgrad(im,(104,40,226),(132,62,240)); r=random.Random(2)
    for i in range(9):
        x,y=r.randint(8,w-8),r.randint(8,h-8); q=r.randint(3,6)
        for a in range(3): t=a*math.pi/3; d.line((x-q*math.cos(t),y-q*math.sin(t),x+q*math.cos(t),y+q*math.sin(t)),fill=(160,104,248))
    rim(d,w,h,(190,150,255),1)
@tile('ns_star',112,48,(44,20,92))
def _(im,d,w,h):
    for i in range(7): d.line((i*22-12,h,i*22+18,0),fill=(96,60,160))
    put(im,'N * S t a r',(12,8,w-12,30),W,'t'); put(im,'エヌ・スタービル',(28,34,w-28,42),W,'b')
@tile('ns_sleeve',40,960,(40,16,72))            # 23 m sleeve sign
def _(im,d,w,h):
    vgrad(im,(46,18,84),(34,14,64)); wh=(246,246,248)
    def nn(y): d.rectangle((6,y,33,y+28),fill=(244,120,170)); put(im,'N',(9,y+5,31,y+24),wh,'k')
    def bar(y,q=14): d.rectangle((3,y,36,y+q),fill=wh)
    def aka(y): d.rectangle((3,y,36,y+56),fill=wh); put(im,'赤から',(5,y+16,35,y+42),(222,44,30),'k',edge=(30,24,24),ew=14); d.rectangle((3,y+56,36,y+76),fill=(232,64,32)); put(im,'3F',(9,y+59,31,y+73),wh,'k')
    nn(34); bar(92); vput(im,'N*スタービル',(7,112,33,236),wh,'b'); bar(242); 
    t=Image.new('L',(118,30)); q=Image.new('RGB',t.size); put(q,'N * Star',(2,2,116,28),(255,255,255),'t'); im.paste((196,186,214),(5,262),q.convert('L').rotate(-90,expand=True))
    bar(388); nn(412); bar(446); aka(464); bar(546); vput(im,'N*スタービル',(7,566,33,690),wh,'b'); bar(696); vput(im,'旧第8ポールスタービル',(9,716,31,868),wh,'b'); bar(872,8); aka(882)
@tile('ns_aka0',76,64,(250,248,244))
def _(im,d,w,h): put(im,'赤から',(5,9,w-5,42),(224,44,30),'k',edge=(26,22,22),ew=12); d.rectangle((0,47,w,h),fill=(206,30,38)); put(im,'3F',(28,50,48,61),W,'s')
@tile('ns_aka1',76,64,(250,246,238))
def _(im,d,w,h):
    put(im,'赤から鍋',(4,3,w-4,17),(208,30,34),'s'); put(im,'セセリ焼',(4,18,w-4,31),(208,30,34),'s'); d.ellipse((6,34,w-7,92),fill=(44,36,36)); d.ellipse((10,37,w-11,88),fill=(226,86,30)); r=random.Random(3)
    for i in range(26): x,y=r.randint(16,w-18),r.randint(40,62); d.ellipse((x-3,y-2,x+3,y+2),fill=r.choice(((250,190,80),(90,170,60),(250,236,200),(214,50,30),(246,140,50))))
@tile('ns_yaki',40,192,(206,216,232))
def _(im,d,w,h): put(im,'YAKINIKU KIWAMI',(3,7,w-3,13),(60,60,70),'t'); vput(im,'焼肉きわみ',(8,18,w-8,126),(28,28,36),'t'); put(im,'塊',(6,128,w-6,158),(200,30,40),'s'); d.ellipse((5,162,w-6,188),fill=(130,40,36)); [d.line((8+i*5,166,12+i*5,184),fill=(226,150,130),width=2) for i in range(5)]
def fm(im,d,w,h,x0,x1,t=True):
    d.rectangle((0,0,w,h*.34),fill=(70,200,40)); d.rectangle((0,h*.34,w,h*.84),fill=(244,250,252)); d.rectangle((0,h*.84,w,h),fill=(20,84,200))
@tile('ns_fm',400,40)
def _(im,d,w,h): fm(im,d,w,h,0,0); d.rectangle((82,18,104,24),fill=(70,200,40)); d.rectangle((82,25,104,32),fill=(20,84,200)); put(im,'FamilyMart',(112,17,212,33),(20,70,170),'b'); dashes(d,(330,27,392,31),1,(90,110,160),5); [d.line((x,0,x,h),fill=(190,214,214)) for x in (134,268)]
@tile('ns_fmb',96,40)
def _(im,d,w,h): fm(im,d,w,h,0,0); [d.line((x,0,x,h),fill=(190,214,214)) for x in (32,64)]
@tile('ns_fmv',48,56)
def _(im,d,w,h): d.rectangle((0,0,w,16),fill=(70,200,40)); d.rectangle((0,16,w,34),fill=(246,250,252)); put(im,'FamilyMart',(3,20,w-3,31),(20,70,170),'b'); d.rectangle((0,34,w,h),fill=(20,84,200)); put(im,'酒 たばこ',(5,39,w-5,51),W,'b')
@tile('ns_dir',160,72,(226,226,232))            # tenants of the building: coloured plates
def _(im,d,w,h):
    r=random.Random(9)
    for j in range(6):
        for i in range(8): x,y=4+i*19+(i//4)*3,4+j*11; c=r.choice(((38,22,80),(38,22,80),(250,250,250),(30,30,34),(240,180,60),(210,60,90),(140,220,220))); d.rectangle((x,y,x+17,y+9),fill=c); dashes(d,(x+3,y+3,x+15,y+7),i*7+j,(230,230,236) if sum(c)<300 else (70,60,90),4,.9)
@tile('ns_ent',128,112,(150,196,240))
def _(im,d,w,h):
    vgrad(im,(120,168,226),(190,222,246)); d.rectangle((0,0,w,26),fill=(214,232,244)); put(im,'N * Star',(34,8,w-34,20),(70,80,110),'t'); d.rectangle((0,26,w,30),fill=(120,130,140))
    for x in (0,31,62,94,125): d.rectangle((x,30,x+2,h),fill=(96,104,112))
    for x in (28,34,90,97): d.rectangle((x,62,x+1,80),fill=(240,244,246))
    d.rectangle((66,40,90,70),fill=(246,240,226)); return im.filter(ImageFilter.GaussianBlur(.6))
light('lp0',64,112,(232,240,226),(250,214,226),((255,236,180),(190,226,240),(255,250,246),(246,176,200)),5,(250,250,250))
light('lp1',64,112,(246,96,120),(250,186,70),((255,224,110),(255,150,170),(250,70,90),(255,240,200)),6,(250,240,230))
light('lp2',64,112,(70,60,170),(170,90,210),((120,160,250),(240,150,230),(90,70,200),(250,220,255)),7,(220,210,250))
light('lp3',64,112,(140,210,236),(236,246,240),((255,255,255),(250,206,220),(120,190,230),(255,240,190)),8,(250,250,250))

# ---- Kaishoro ---------------------------------------------------------------
def sail(im,d,w,h,n,seed):                      # translucent white sheet over steel ribs, lamps behind
    r=random.Random(seed); A=np.zeros((h,w,3),'f'); yy,xx=np.mgrid[0:h,0:w].astype('f')
    A[...]=(222,218,200); 
    for x,y,q,k in ((w*.12,h*.10,w*.20,26),(w*.52,h*.08,w*.18,24),(w*.90,h*.12,w*.2,24),(w*.3,h*.36,w*.3,12),(w*.8,h*.40,w*.3,10),(w*.5,h*.86,w*.4,16),(w*.1,h*.9,w*.25,10)): A+=np.exp(-((xx-x)**2+(yy-y)**2)/(2*q*q))[...,None]*np.array((k,k,k*.72))
    im=Image.fromarray(np.clip(A,0,255).astype('uint8')); im=noise(im,2.4,7,seed); d=ImageDraw.Draw(im)
    for i in range(1,n): x=round(i*w/n); d.line((x,0,x,h),fill=(132,126,112),width=2); d.line((x+2,0,x+2,h),fill=(250,248,236))
    for y in (.27,.52,.74): d.line((0,h*y,w,h*y),fill=(184,178,160)); d.line((0,h*y+2,w,h*y+2),fill=(240,236,220))
    d.line((0,1,w,1),fill=(70,66,60),width=2); rim(d,w,h,(176,170,152),1); return im
@tile('ka_sail',248,248)
def _(im,d,w,h):
    im=sail(im,d,w,h,6,2); K=(40,36,34); put(im,'手造り中華まんじゅう',(64,93,186,106),(54,34,58),'t')
    d=ImageDraw.Draw(im); [d.line((66,y,196,y),fill=(120,112,100),width=2) for y in (122,136,150)]; [d.line((x,118,x,178),fill=(120,112,100),width=2) for x in (66,130,196)]
    for i,c in enumerate('皆招楼'): put(im,c,(54+i*52,112,54+i*52+46,160),K,'s',edge=(120,114,104),ew=6)
    for i,c in enumerate('KAISHORO'): put(im,c,(72+i*14,169,83+i*14,181),K,'t')
    return im
@tile('ka_side',80,248)
def _(im,d,w,h): return sail(im,d,w,h,1,5)
@tile('ka_wood',96,96,(96,62,40))
def _(im,d,w,h):
    r=random.Random(4)
    for x in range(0,w,8): d.rectangle((x,0,x+6,h),fill=sc((112,74,48),r.uniform(.72,1.2))); d.line((x+7,0,x+7,h),fill=(38,24,17))
    return noise(im,5,.7,6)
@tile('ka_scr',176,112,(120,130,210))           # the screen beside the door: a steamed bun, own drawing
def _(im,d,w,h):
    vgrad(im,(92,100,196),(150,150,226)); d.rectangle((0,0,w,10),fill=(200,70,60)); d.polygon([(8,54),(168,46),(150,96),(26,98)],fill=(176,186,234)); d.ellipse((36,24,142,92),fill=(222,176,120)); d.ellipse((42,24,136,84),fill=(250,240,222)); d.ellipse((58,28,120,62),fill=(214,92,60)); r=random.Random(7)
    for i in range(18): x,y=r.randint(66,112),r.randint(32,56); d.ellipse((x-5,y-3,x+5,y+3),fill=r.choice(((240,150,90),(190,60,44),(250,200,130),(120,40,34))))
    im=im.filter(ImageFilter.GaussianBlur(.8)); put(im,'ガーリックペッパー',(10,78,80,90),W,'k',edge=(60,40,80),ew=14); put(im,'ピザまん',(62,88,126,107),W,'k',edge=(60,40,80),ew=14); rim(ImageDraw.Draw(im),w,h,(190,186,180),3); return im

# ---- Strawberry Jam and the N Sankyo Building behind ------------------------
@tile('sj_red',96,96,(150,24,28))               # glossy red tiles with a raised pattern
def _(im,d,w,h):
    r=random.Random(5)
    for j in range(8):
        for i in range(-1,5): x=i*24+(j%2)*12; c=sc((158,26,30),r.uniform(.82,1.12)); d.rectangle((x,j*12,x+22,j*12+10),fill=c); d.line((x,j*12,x+22,j*12),fill=sc(c,1.35)); d.line((x+r.randint(2,12),j*12+5,x+r.randint(13,21),j*12+6),fill=sc(c,.7))
    return noise(im,5,.6,6)
def straw(im,d,x,y,q,c,g):                       # a strawberry of light tubes
    P=[(x+q*math.cos(t)*(1-.34*max(0,math.sin(t))),y+q*1.15*math.sin(t)) for t in [i*math.pi/14 for i in range(29)]]; d.line(P,fill=c,width=5)
    for a,b in ((-.45,-.3),(0,-.25),(.45,-.3),(-.3,.15),(.1,.2),(.42,.1),(-.1,.6),(.18,.62)): d.ellipse((x+a*q-3,y+b*q-5,x+a*q+3,y+b*q+4),outline=c,width=2)
    for k in range(7): t=math.pi*(1.0+k/6); d.line((x,y-q*.95,x+q*1.25*math.cos(t),y-q*1.0+q*.62*math.sin(t)),fill=c if k in(0,1,5,6) else g,width=6)
def sjam(lit):
    w,h=576,176; im=Image.new('RGB',(w,h),(17,15,16)); d=ImageDraw.Draw(im); R=(255,52,44) if lit else (126,20,26); G=(30,250,110) if lit else (16,46,26)
    for i in range(6): d.line((6,22+i*13,130-i*14,58+i*10),fill=(200,196,186) if lit else (150,146,138),width=2)
    def script(t,box,c,ew): put(im,t,box,c,'l','fill',edge=sc(c,.42) if lit else (70,14,18),ew=ew)
    script('S',(42,34,178,158),R,7); script('trawberry',(128,64,392,160),R,6); script('Jam',(484,52,566,158),R,7); script('Music',(176,28,260,62),G,5); script('and Live Bar',(268,38,398,70),G,5); straw(im,d,440,112,34,R,G)
    return glow(im,7,.55) if lit else im
T['sj_sign']=sjam(0); T['sj_neon']=sjam(1)
@tile('sj_door',112,128,(50,30,22))             # carved wooden doors, red lanterns inside
def _(im,d,w,h):
    r=random.Random(6); d.rectangle((0,0,w,h),fill=(58,34,24))
    for x in (4,40,76):
        d.rectangle((x,8,x+32,76),fill=(66,12,14)); vgrad(im,(160,40,26),(56,12,16),(x,8,x+32,76)); d=ImageDraw.Draw(im); d.rectangle((x,20,x+32,26),fill=(226,206,60)); d.rectangle((x,28,x+32,31),fill=(60,130,190))
        for i in range(4): a,b=x+r.randint(4,28),r.randint(14,62); q=r.randint(3,5); d.ellipse((a-q,b-q,a+q,b+q),fill=r.choice(((255,150,60),(255,90,50),(255,210,120))))
        d.rectangle((x,82,x+32,120),fill=(44,26,18),outline=(110,70,46)); d.ellipse((x+8,90,x+24,112),outline=(96,60,40),width=2)
    d.rectangle((48,40,62,62),fill=(246,238,220)); d.rectangle((0,77,w,80),fill=(150,104,60)); return glow(im,3,.25)
@tile('sj_win',224,128,(18,16,20))              # black folding windows, bar behind, the avenue in the glass
def _(im,d,w,h):
    vgrad(im,(34,24,34),(16,14,18)); r=random.Random(8); d.rectangle((0,34,w,42),fill=(226,206,50)); d.rectangle((0,46,w,52),fill=(210,214,236)); d.rectangle((0,49,w,51),fill=(50,90,200))
    for i in range(20): x=r.randint(0,w); y=r.randint(62,88); d.rectangle((x,y,x+r.randint(4,12),y+r.randint(4,16)),fill=r.choice(((150,40,40),(90,50,30),(60,60,90),(190,120,60))))
    for x in (30,96,168): d.ellipse((x-4,18,x+4,27),fill=(255,110,70))
    im=im.filter(ImageFilter.GaussianBlur(1.2)); d=ImageDraw.Draw(im)
    for x in range(0,w+1,44): d.rectangle((x-3,0,x+3,h),fill=(12,11,13)); d.line((x-3,0,x-3,h),fill=(70,66,70))
    rim(d,w,h,(12,11,13),5); return im
@tile('sj_menu',56,144,(24,26,24))
def _(im,d,w,h): put(im,'Music',(8,8,w-8,26),(240,238,226),'l'); put(im,'Live',(14,26,w-10,46),(240,238,226),'l'); dashes(d,(8,54,w-6,h-8),3,(226,220,190),7,.75); dashes(d,(10,70,w-20,84),4,(240,150,170),7,.8); rim(d,w,h,(60,36,30),3)
@tile('sn_wall',128,128,(70,73,80))             # dark slate render, 4 x 4 m
def _(im,d,w,h): im=noise(noise(im,4,9,31),2.5,.8,32); d=ImageDraw.Draw(im); r=random.Random(3); [d.line((x,0,x,128),fill=(64,67,74)) for x in [r.randint(0,w) for _ in range(4)]]; return im
@tile('sn_rib',64,64,(164,163,160))             # ribbed pale sheet, 1.9 x 1.9 m
def _(im,d,w,h):
    for x in range(0,w,4): d.line((x,0,x,h),fill=(112,111,109)); d.line((x+1,0,x+1,h),fill=(194,193,190))
@tile('sn_nb',96,92,(176,44,54))
def _(im,d,w,h):
    M=Image.new('L',(w,h)); q=Image.new('RGB',(w,h)); put(q,'N',(14,16,44,64),(255,255,255),'k','fill'); put(q,'B',(44,16,82,64),(255,255,255),'k','fill'); M=q.convert('L'); im.paste((226,214,206),(0,0),M); d=ImageDraw.Draw(im)
    for y in range(18,64,5): d.line((12,y,84,y),fill=(176,44,54))
    put(im,'N-BLD.Group',(13,72,w-13,82),(226,214,206),'b'); rim(d,w,h,(206,196,190),3)
light('sn_ad',192,256,(206,232,226),(176,214,206),((240,246,236),(150,200,206),(250,226,214),(214,236,200)),11,(30,34,38),lambda im,d,w,h:(d.rectangle((0,188,w,h),fill=(18,18,20)),put(im,'RADIA',(14,196,w-14,244),(232,200,70),'t','fill')))
@tile('sn_sleeve',48,576,(40,46,58))
def _(im,d,w,h):
    vgrad(im,(44,50,62),(34,38,48)); [d.ellipse((6+a*9,y+b*9,9+a*9,y+3+b*9),fill=(120,128,140)) for y in (8,500) for a in range(5) for b in range(7)]
    d.rectangle((4,76,43,112),fill=(226,40,54)); put(im,'N',(10,81,38,108),W,'k'); rput(im,'N・SANKYOU BLD.',(12,122,36,300),W,'b'); vput(im,'N・三協ビル',(6,318,42,490),(214,226,236),'k')
@tile('sn_band',192,48,(222,222,226))
def _(im,d,w,h): d.rectangle((0,0,104,h),fill=(226,226,230)); dashes(d,(10,12,92,38),5,(110,70,120),9,.7); d.rectangle((106,0,w,h),fill=(24,26,30)); put(im,'N・三協ビル',(116,10,w-8,28),W,'b'); put(im,'N・SANKYOU BLD.',(120,31,w-12,39),W,'b')

# ---- Susukino Chuo Building -------------------------------------------------
@tile('ch_ov',60,96,(104,88,72))                # brown relief of long ovals, one of them 1.25 x 3.0 m
def _(im,d,w,h):
    im=noise(im,7,2,41); d=ImageDraw.Draw(im); d.rectangle((0,0,w,9),fill=(84,70,57)); d.line((0,10,w,10),fill=(140,122,100)); d.rounded_rectangle((7,15,w-8,h-4),22,fill=(126,109,88),outline=(66,54,44),width=3); d.arc((7,15,w-8,58),150,330,fill=(176,156,128),width=3); d.line((0,0,0,h),fill=(74,62,50),width=2); return noise(im,5,.8,42)
light('ch_ad0',288,160,(30,32,48),(12,13,22),((70,76,110),(20,22,34),(110,118,150),(46,40,80)),13,(120,126,140))
light('ch_ad1',288,160,(60,90,190),(226,206,120),((250,226,120),(120,170,250),(250,250,255),(90,70,190),(255,190,90)),14,(230,230,236))
@tile('ch_band',352,52,(214,214,176))
def _(im,d,w,h):
    vgrad(im,(232,232,196),(204,203,160)); im=noise(im,2,3,43); put(im,'SUSUKINO CYUO BUILDING',(122,6,266,15),(72,70,58),'t'); put(im,'ススキノ',(92,20,178,40),(108,100,90),'k'); put(im,'中央ビル',(208,20,292,40),(108,100,90),'k'); d=ImageDraw.Draw(im); d.polygon([(184,20),(202,20),(201,33),(193,42),(185,33)],fill=(130,112,88),outline=(84,72,60))
    for x in (4,302): [put(im,t,(x,14+i*9,x+46,21+i*9),(84,82,70),'t') for i,t in enumerate(('SUSUKINO','CYUO','BUILDING'))]
    d.rectangle((0,0,w,2),fill=(150,148,120)); d.rectangle((0,h-5,w,h),fill=(176,174,146)); return im
@tile('ch_list',44,640,(24,26,34))
def _(im,d,w,h):
    vput(im,'ススキノ中央ビル',(7,26,w-7,214),(206,208,204),'k'); r=random.Random(12); y=222
    d.polygon([(14,6),(30,6),(29,17),(22,23),(15,17)],fill=(190,180,150))
    for k in range(18):
        d.rectangle((0,y,w,y+22),fill=(20,24,60) if k!=13 else (236,238,238)); d.rectangle((0,y,w,y+4),fill=(50,80,170)); c=r.choice(((236,238,240),(250,220,90),(90,220,130),(250,110,110),(150,170,250),(236,238,240))); dashes(d,(6,y+8,w-4,y+19),k+50,c if k!=13 else (40,60,60),6,.9); y+=23
@tile('ch_stall',224,112,(46,36,30))            # the small food stall: menu boards, counter of crazy paving, striped awning above
def _(im,d,w,h):
    d.rectangle((0,0,64,h),fill=(226,150,60)); vgrad(im,(244,196,110),(214,150,80),(0,26,64,h-26)); d=ImageDraw.Draw(im); d.rectangle((2,2,62,24),fill=(226,100,40)); put(im,'プリン',(10,5,54,21),(40,20,14),'k'); [d.rectangle((6+i*19,32+j*22,21+i*19,49+j*22),fill=((250,240,214),(200,90,50),(250,206,90))[(i+j)%3]) for i in range(3) for j in range(2)]
    d.rectangle((70,2,120,24),fill=(238,206,40)); put(im,'串焼',(78,5,112,21),(30,26,20),'k'); d.rectangle((72,28,118,h-2),fill=(28,20,18)); vput(im,'炭火焼鳥',(84,34,106,100),(240,226,196),'s')
    vgrad(im,(74,58,46),(38,28,24),(124,8,w,56)); d=ImageDraw.Draw(im); [d.rectangle((x,16,x+14,44),fill=(226,206,170)) for x in (128,198)]; [d.ellipse((x,10,x+6,16),fill=(255,226,160)) for x in (150,172,188)]
    d.rectangle((122,56,w,61),fill=(150,120,90)); d.rectangle((122,61,w,h),fill=(84,76,70)); r=random.Random(8)
    for i in range(60): x,y=r.randint(122,w),r.randint(63,h); q=r.randint(4,9); d.polygon([(x-q,y),(x-q*.3,y-q*.7),(x+q,y-q*.2),(x+q*.4,y+q*.7)],fill=sc(r.choice(((206,190,164),(226,214,190),(180,150,120),(70,90,150))),r.uniform(.85,1.1)))
@tile('ch_awn',96,48,(236,236,232))
def _(im,d,w,h): [d.rectangle((x,0,x+7,h),fill=(112,128,146)) for x in range(0,w,16)]

# ---- Central Building -------------------------------------------------------
@tile('ce_wall',128,128,(206,203,196))          # weathered white render
def _(im,d,w,h):
    im=noise(noise(im,5,10,51),3.5,.8,52); d=ImageDraw.Draw(im); r=random.Random(4)
    for k in range(14): x=r.randint(0,w-3); d.line((x,0,x+r.randint(-1,1),r.randint(20,100)),fill=(186,180,170),width=r.choice((1,2)))
    return im.filter(ImageFilter.GaussianBlur(.6))
def strip(name,seed,night,w=192,h=72):          # two windows side by side of one flat, 3.2 x 1.3 m
    r=random.Random(seed); im=Image.new('RGB',(w,h),(150,150,148)); d=ImageDraw.Draw(im); n=4; q=w/n
    for i in range(n):
        x0,x1=round(i*q)+2,round((i+1)*q)-2; c=r.random()
        if night: vgrad(im,*(((226,186,122),(150,112,70)) if c<.10 else ((70,62,54),(44,40,36)) if c<.45 else ((26,28,34),(13,14,18))),(x0,4,x1,h-4))
        else: vgrad(im,*(((196,194,186),(170,168,160)) if c<.62 else ((118,130,138),(66,74,82))),(x0,4,x1,h-4))
        if c<.62: [d.line((x,4,x,h-5),fill=(52,46,40) if night else (160,157,148)) for x in range(x0+3,x1,5)]
        d.line((x0-2,0,x0-2,h),fill=(90,90,90) if night else (126,126,124),width=3)
    d.rectangle((0,0,w,3),fill=(120,120,118)); d.rectangle((0,h-4,w,h),fill=(170,168,164)); T[name]=im
strip('ced0',1,0); strip('ced1',2,0); strip('cen0',3,1); strip('cen1',4,1)
@tile('ce_red',96,96,(138,66,48))
def _(im,d,w,h): return noise(noise(im,5,6,53),4,.8,54)
@tile('ce_mane',256,64,(244,242,236))
def _(im,d,w,h): put(im,'カラオケ',(20,8,120,38),(224,40,44),'k',edge=(250,206,80),ew=12); put(im,'まねきねこ',(134,8,238,38),(224,40,44),'k',edge=(250,206,80),ew=12); d.rectangle((92,46,166,57),fill=(224,40,44)); put(im,'KARAOKE MANEKINEKO',(96,48,162,55),W,'k'); rim(d,w,h,(190,188,182),2)
@tile('ce_manv',48,224,(248,246,246))
def _(im,d,w,h): vput(im,'カラオケ',(9,8,w-9,96),(228,54,110),'k'); vput(im,'まねきねこ',(9,104,w-9,218),(228,54,110),'k'); rim(d,w,h,(226,206,216),2)
@tile('ce_green',64,64,(240,246,236))
def _(im,d,w,h): P=[(32+(23 if i%2==0 else 10)*math.sin(i*math.pi/5),33-(23 if i%2==0 else 10)*math.cos(i*math.pi/5)) for i in range(10)]; d.polygon(P,fill=(24,176,70)); rim(d,w,h,(200,210,200),2)
@tile('ce_dull',176,56,(178,172,164))
def _(im,d,w,h): im=noise(im,3,2,55); d=ImageDraw.Draw(im); dashes(d,(74,12,160,18),7,(120,110,104),6); d.rectangle((72,24,164,44),fill=(160,152,146)); rim(d,w,h,(130,124,118),2); return im
@tile('ce_blue',96,64,(222,240,252))
def _(im,d,w,h): vgrad(im,(232,244,252),(196,226,248)); dashes(d,(16,12,80,18),8,(70,110,180),6); d.rectangle((10,30,86,40),fill=(206,70,140)); dashes(d,(20,48,76,54),9,(90,90,110),6); rim(d,w,h,(250,252,254),2)
@tile('ce_neon',48,96,(44,8,22))
def _(im,d,w,h):
    r=random.Random(4); rim(d,w,h,(255,60,120),3); [d.arc((8+r.randint(0,8),8+k*16,32+r.randint(0,8),26+k*16),r.randint(0,120),r.randint(190,340),fill=(255,110,160),width=4) for k in range(5)]; return glow(im,4,.8)
@tile('ce_name',160,40,(138,66,48))
def _(im,d,w,h): im=noise(im,4,.8,56); put(im,'セントラルビル',(8,8,w-8,h-8),(56,34,30),'b'); return im

# ---- G4 Building ------------------------------------------------------------
@tile('g4_span',96,64,(106,98,102))
def _(im,d,w,h): im=noise(noise(im,4,4,61),4,.6,62); d=ImageDraw.Draw(im); d.rectangle((0,0,w,2),fill=(70,64,68)); d.rectangle((0,h-3,w,h),fill=(146,138,140)); return im
@tile('g4_pil',48,128,(190,180,176))
def _(im,d,w,h): im=noise(noise(im,4,5,63),3,.7,64); d=ImageDraw.Draw(im); [d.line((x,0,x,h),fill=(160,150,147)) for x in (0,24)]; return im
def g4win(name,seed,night,w=72,h=48):           # one bay: two sliding panes, 1.9 x 1.25 m
    r=random.Random(seed); im=Image.new('RGB',(w,h),(54,50,52)); d=ImageDraw.Draw(im)
    for i in range(2):
        x0,x1=i*36+2,i*36+33; c=r.random()
        if night: vgrad(im,*(((62,54,46),(40,35,31)) if c<.4 else ((30,30,35),(14,14,17))),(x0,3,x1,h-3))
        else: vgrad(im,*(((206,204,196),(184,182,174)) if c<.55 else ((140,156,168),(84,96,106))),(x0,3,x1,h-3))
        if c<.5: [d.line((x,3,x,h-4),fill=(50,44,38) if night else (176,174,166)) for x in range(x0+3,x1,5)]
        d.rectangle((x0-1,2,x1,h-3),outline=(120,116,114) if night else (170,168,166))
    T[name]=im
for i in range(3): g4win('g4d%d'%i,i+1,0); g4win('g4n%d'%i,i+11,1)
T['g4nl']=(lambda im:(vgrad(im,(206,214,220),(150,160,170)),ImageDraw.Draw(im).line((36,0,36,48),fill=(80,80,84),width=3),im)[2])(Image.new('RGB',(72,48)))
def g4band(name,fl,seed):
    w,h=224,36; im=Image.new('RGB',(w,h),(250,232,30)); d=ImageDraw.Draw(im); d.rectangle((0,0,w,6),fill=(30,50,190)); put(im,fl+' F',(92,0,118,6),W,'b'); r=random.Random(seed)
    for i in range(13):
        x=10+i*16; n=r.randint(3,5); y=9+r.randint(0,3)
        for k in range(n): d.rectangle((x,y+k*4.6,x+6,y+k*4.6+1),fill=(70,62,20)); d.rectangle((x+r.randint(0,3),y+k*4.6+1,x+r.randint(4,6),y+k*4.6+3),fill=(90,80,24)); 
        d.line((x+11,9,x+11,h-4),fill=(214,196,30))
    rim(d,w,h,(226,214,120),1); T[name]=im
g4band('g4_b0','10',1); g4band('g4_b1','8',2); g4band('g4_b2','5',3)
@tile('g4_sleeve',56,1024,(20,20,24))
def _(im,d,w,h):
    Y=(250,226,24); d.rectangle((0,0,w,196),fill=(236,60,30)); vgrad(im,(252,206,30),(250,160,24),(5,6,w-5,190)); put(im,'G',(13,70,43,110),(40,30,30),'k'); put(im,'4',(13,120,43,160),(40,30,30),'k'); d=ImageDraw.Draw(im); [d.ellipse((28+10*math.cos(a)-5,36+10*math.sin(a)-5,28+10*math.cos(a)+5,36+10*math.sin(a)+5),fill=(206,90,170)) for a in (0,1.26,2.5,3.77,5.0)]
    d.rectangle((4,202,w-5,386),fill=(246,246,246)); d.rectangle((8,222,w-9,380),fill=(214,40,90)); rput(im,'Star Rain',(14,232,42,374),W,'k',shear=.12)
    vput(im,'原価チェーン',(11,398,45,584),(214,216,220),'k')
    d.rectangle((3,594,w-4,h-8),fill=Y); d.rectangle((3,594,w-4,626),fill=(226,36,40)); put(im,'2F',(12,598,44,622),W,'k'); B=(24,70,190)
    vput(im,'メモリアル',(9,632,47,760),B,'k',edge=W,ew=14); d.rectangle((3,764,w-4,780),fill=(250,140,30)); vput(im,'原価',(9,784,47,846),B,'k',edge=W,ew=14); d.rectangle((3,850,w-4,878),fill=(226,36,40)); put(im,'2F',(12,853,44,875),W,'k'); vput(im,'チェーン',(11,882,45,970),B,'k',edge=W,ew=14); d.pieslice((3,960,w-4,h-4),0,180,fill=(250,250,248)); d.rectangle((16,984,40,1004),fill=(240,130,40))
@tile('g4_law',320,36,(28,92,206))
def _(im,d,w,h): d.rectangle((0,0,w,4),fill=(236,246,252)); d.rectangle((0,h-5,w,h),fill=(236,246,252)); [d.line((x,4,x,h-5),fill=(150,196,240),width=2) for x in range(0,w,32)]; d.rectangle((26,6,94,h-7),fill=(244,248,250)); put(im,'LAWSON',(32,10,88,h-10),(28,92,206),'b')
@tile('g4_yama',416,72,(206,26,34))
def _(im,d,w,h): vgrad(im,(222,34,40),(190,20,28)); put(im,'ラーメン',(64,18,196,58),W,'k'); put(im,'山岡家',(222,12,372,62),W,'s')
@tile('g4_nor',160,48,(214,28,34))
def _(im,d,w,h): [d.line((x,8,x,h),fill=(120,10,14),width=2) for x in (40,80,120)]; put(im,'山岡家',(46,8,116,42),W,'s'); [d.ellipse((x,12,x+24,36),outline=W,width=3) for x in (10,126)]
@tile('g4_in',128,96,(246,220,170))
def _(im,d,w,h): vgrad(im,(255,240,206),(226,180,120)); d.rectangle((0,52,w,58),fill=(150,90,50)); d.rectangle((0,58,w,h),fill=(200,60,44)); r=random.Random(3); [d.rectangle((x,14,x+13,30),fill=r.choice(((250,250,240),(214,40,40),(250,210,70)))) for x in range(4,w,18)]; [d.ellipse((x,64,x+14,70),fill=(240,236,224)) for x in range(8,w,26)]
@tile('g4_pre',64,112,(24,22,22))
def _(im,d,w,h): d.ellipse((6,10,58,56),fill=(236,230,220)); d.ellipse((11,14,53,50),fill=(190,110,50)); d.ellipse((16,18,34,32),fill=(246,214,150)); d.ellipse((32,26,48,40),fill=(150,60,40)); d.rectangle((26,14,40,22),fill=(60,90,40)); put(im,'PREMIUM',(6,62,58,73),(226,190,110),'t'); dashes(d,(8,80,58,106),4,(206,196,170),7)
@tile('g4_arch',160,48,(64,58,56))
def _(im,d,w,h): im=noise(im,4,1,65); d=ImageDraw.Draw(im); d.pieslice((6,4,w-6,h*2+10),180,360,fill=(58,38,24)); put(im,'G4ビル',(44,17,w-44,41),(255,214,50),'k',edge=(150,90,10),ew=8); return glow(im,4,.35)
@tile('g4_hall',192,96,(216,206,188))
def _(im,d,w,h):
    vgrad(im,(250,244,226),(196,180,156)); r=random.Random(6)
    for x0 in (8,104): 
        d.rectangle((x0,14,x0+80,84),fill=(40,38,40)); [d.rectangle((x0+4+i*19,18+j*22,x0+20+i*19,37+j*22),fill=r.choice(((240,70,80),(250,220,70),(90,190,230),(250,250,250),(230,120,180),(80,180,110),(40,70,160)))) for i in range(4) for j in range(3)]
    return im
@tile('g4_bagel',112,48,(248,206,172))
def _(im,d,w,h): put(im,'Susuki Bagel',(8,16,w-8,42),(70,46,34),'l'); [d.ellipse((x,5,x+12,13),outline=(206,80,50),width=3) for x in (22,46,80)]; rim(d,w,h,(226,170,130),2)
@tile('g4_tile',96,96,(214,214,208))
def _(im,d,w,h): [d.line((0,y,w,y),fill=(160,160,155)) for y in range(0,h,12)]; [d.line((x,0,x,h),fill=(160,160,155)) for x in range(0,w,12)]
@tile('g4_stone',96,96,(112,106,102))
def _(im,d,w,h): im=noise(noise(im,6,3,66),5,.7,67); d=ImageDraw.Draw(im); d.line((0,0,w,0),fill=(74,70,68),width=2); d.line((0,0,0,h),fill=(74,70,68),width=2); return im

# ---- Aji no Hitsujigaoka ----------------------------------------------------
@tile('hi_wall',128,128,(198,160,138))
def _(im,d,w,h): im=noise(noise(im,5,8,71),4,1,72); d=ImageDraw.Draw(im); r=random.Random(5); [d.line((x,0,x,r.randint(20,110)),fill=(184,146,126),width=2) for x in [r.randint(0,w) for _ in range(5)]]; return im.filter(ImageFilter.GaussianBlur(.6))
def _sky(im,d,w,h):
    A=Image.new('L',(w,h),0); q=ImageDraw.Draw(A)
    for x,y,l,k in ((40,150,190,20),(150,118,170,16),(20,60,120,9),(20,82,96,8)): q.line((x,y,x+l,y-l*.34),fill=150,width=k)
    im.paste((52,120,214),(0,0),A.filter(ImageFilter.GaussianBlur(7)))
light('hi_ad',416,200,(150,206,246),(238,246,252),((255,255,255),(176,222,250),(250,238,214),(206,234,252)),17,(206,214,222),_sky)
def sheep(d,x,y,q,c):
    P=[]; n=11
    for i in range(n): a=2*math.pi*i/n; d.arc((x+q*1.25*math.cos(a)-q*.45,y+q*.8*math.sin(a)-q*.45,x+q*1.25*math.cos(a)+q*.45,y+q*.8*math.sin(a)+q*.45),math.degrees(a)-95,math.degrees(a)+95,fill=c,width=max(2,int(q/8)))
    d.ellipse((x-q*1.75,y-q*.15,x-q*1.0,y+q*.65),outline=c,width=max(2,int(q/8))); d.ellipse((x-q*1.5,y+q*.12,x-q*1.4,y+q*.24),fill=c)
@tile('hi_sheep',416,224,(238,242,238))
def _(im,d,w,h):
    vgrad(im,(246,249,246),(226,232,228)); sheep(d,120,48,26,(214,52,44)); sheep(d,220,58,13,(214,52,44)); sheep(d,330,46,22,(214,52,44))
    def o(t,box,f='s'): put(im,t,box,(38,38,38),f,'fill',(38,38,38),26); put(im,t,(box[0]+3,box[1]+3,box[2]-3,box[3]-3),(38,38,38),f,'fill',(246,249,246),16)
    o('味',(24,104,66,146)); o('の',(70,108,108,146)); o('羊',(108,80,186,150)); o('ヶ',(190,96,238,148)); o('丘',(242,82,318,150)); put(im,'本店',(330,110,386,142),(38,38,38),'s')
    d.rectangle((26,164,w-26,204),fill=(206,44,44)); put(im,'炭火焼ジンギスカン',(40,170,w-40,198),W,'k'); rim(d,w,h,(250,252,250),3)
@tile('hi_awn',128,48,(206,60,76))
def _(im,d,w,h): vgrad(im,(214,70,86),(180,44,60)); return noise(im,4,1.5,73)
@tile('hi_snow',128,48,(236,238,242))
def _(im,d,w,h): im=noise(noise(im,7,4,74),5,1,75); d=ImageDraw.Draw(im); d.rectangle((0,h-7,w,h),fill=(176,40,56)); return im
@tile('hi_wood',96,96,(150,88,48))
def _(im,d,w,h):
    r=random.Random(4)
    for x in range(0,w,12): d.rectangle((x,0,x+10,h),fill=sc((158,94,52),r.uniform(.85,1.12))); d.line((x+11,0,x+11,h),fill=(86,46,24))
    return noise(im,5,.7,76)
@tile('hi_door',112,104,(140,82,44))            # arched double door
def _(im,d,w,h):
    d.rectangle((0,0,w,h),fill=(150,88,48)); d.pieslice((4,2,w-5,58),180,360,fill=(176,110,62)); [d.line((x,6,x,28),fill=(120,70,38)) for x in range(10,w-8,7)]
    for x in (8,58): d.rectangle((x,32,x+46,90),fill=(40,32,28),outline=(196,130,76),width=3); d.rectangle((x+5,50,x+18,76),fill=(240,236,226)) if x==8 else dashes(d,(x+8,48,x+40,70),3,(240,236,226),6)
@tile('hi_food',72,104,(250,220,180))
def _(im,d,w,h):
    d.rectangle((0,0,w,12),fill=(214,40,40)); put(im,'味の羊ヶ丘',(14,2,w-14,10),(255,236,120),'k'); vgrad(im,(246,210,170),(206,140,90),(0,12,w,54)); d=ImageDraw.Draw(im); d.polygon([(28,14),(44,14),(60,54),(12,54)],fill=(236,232,240)); d.polygon([(4,14),(22,14),(4,54),(0,54)],fill=(170,100,60)); d.polygon([(50,14),(70,14),(72,54),(66,54)],fill=(170,100,60)); d.rectangle((0,54,w,h),fill=(150,80,40)); r=random.Random(5)
    for i in range(9): x,y=r.randint(10,62),r.randint(62,96); q=r.randint(6,11); d.ellipse((x-q,y-q*.7,x+q,y+q*.7),fill=(250,246,236)); d.ellipse((x-q*.7,y-q*.45,x+q*.7,y+q*.45),fill=r.choice(((206,60,50),(240,150,60),(110,160,60),(190,70,70))))
@tile('hi_shop',224,104,(96,54,32))             # open front: sliding door with noren, glass and lit counter
def _(im,d,w,h):
    d.rectangle((0,0,w,18),fill=(70,38,24)); put(im,'お食事処',(120,3,206,15),(226,70,50),'s'); d.rectangle((6,22,86,46),fill=(176,34,40)); put(im,'羊ヶ丘',(22,25,80,43),(30,22,22),'s'); d.rectangle((10,46,82,h),fill=(196,150,104)); [d.line((x,46,x,h),fill=(110,66,38),width=2) for x in range(10,86,12)]; [d.line((10,y,82,y),fill=(110,66,38),width=2) for y in range(46,h,14)]
    d.rectangle((92,22,w-2,78),fill=(120,80,52)); vgrad(im,(250,216,160),(196,140,90),(94,24,w-4,76)); d=ImageDraw.Draw(im); [d.ellipse((x,30,x+6,36),fill=(255,250,220)) for x in range(104,w-8,22)]; put(im,'いらっしゃいませ',(108,48,204,58),(226,40,40),'s'); d.rectangle((150,62,196,76),fill=(246,236,206)); d.rectangle((92,78,w,h),fill=(138,80,44)); return im
@tile('hi_sl',56,144,(214,26,30))
def _(im,d,w,h): put(im,'小林ビル',(8,4,w-8,16),W,'b'); vput(im,'味の羊ヶ丘',(13,20,w-13,122),(255,226,40),'k'); d.rectangle((0,126,w,h),fill=(246,246,240)); put(im,'2F',(16,129,w-16,h-4),(206,30,36),'k')
@tile('hi_menu',48,104,(240,236,228))
def _(im,d,w,h): d.rectangle((4,4,w-5,14),fill=(200,50,60)); dashes(d,(8,20,w-6,h-16),9,(120,116,112),6,.85); rim(d,w,h,(190,184,176),2)

WRAP=",".join(repr(k) for k in ('ns_wh','ka_wood','sj_red','sn_wall','sn_rib','ch_ov','ch_awn','ce_wall','ce_red','ced0','ced1','cen0','cen1','g4_span','g4_pil','g4_tile','g4_stone','hi_wall','hi_awn','hi_snow','hi_wood','shutter'))
exec(_S.split('# ---- pack ---')[1].split('\n',1)[1].replace('range(4000)','range(400)').replace("'kb_brick')","'kb_brick',"+WRAP+")"))
