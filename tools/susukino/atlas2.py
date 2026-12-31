#!/usr/bin/env python3
"""Picture sheet for the north side of the Susukino crossing (Keiai Building, Karaoke-kan, the beer board corner, Hokusei Building).
Drawn from scratch after the owner's night photos of 2026-12-31: names in plain lettering, no brand marks, no people, no phone numbers.
  python3 tools/susukino/atlas2.py  ->  dist/underground/susukino/face2.webp, tools/susukino/atlas2.json"""
import atlas as Z
from atlas import *
keep=('white','conc','roof','shutter','ceil','floor','curt','curtn','backwin','backwinn','wd0','wd1','wd2','wd3','wl0','wl1','wl2','wl3','wm','wn','infood','inconv','indrug','indim','stairs','shelff','shelfc','post0','post1','post2')
T2={k:T[k] for k in list(keep)+SECOND+['louvre','ribv','g_ag','indaiso']}; T.clear(); T.update(T2)
W=(255,255,255); K=(22,22,24); RD=(222,28,36)
# ---- Keiai Building ----------------------------------------------------------
@tile('k_name',320,76,(14,14,17))
def _(im,d,w,h):
    for i,c in enumerate('恵愛ビル'): put(im,c,(26+i*72,10,78+i*72,h-10),(252,253,255),'k')
    for x in (108,214): d.line((x,0,x,h),fill=(52,50,54),width=2)
@tile('k_7f',408,66,(248,249,250))
def _(im,d,w,h):
    d.rectangle((0,0,32,h),fill=(16,16,18)); put(im,'7',(7,6,25,32),W,'b'); put(im,'F',(8,36,25,60),W,'b')
    d.ellipse((48,14,96,54),fill=(206,92,34)); d.rectangle((44,28,100,33),fill=(120,54,30)); put(im,'北海',(56,36,88,50),(255,236,206),'k')
    put(im,'北国の味',(112,26,186,46),(58,34,28),'t'); put(im,'北海しゃぶしゃぶ',(196,10,w-10,58),(46,26,22),'s',shear=.10)
@tile('k_5f',408,66,(236,116,28))
def _(im,d,w,h):
    vgrad(im,(246,146,44),(214,84,24)); d.rectangle((0,0,32,h),fill=(16,16,18)); put(im,'5',(7,6,25,32),W,'b'); put(im,'F',(8,36,25,60),W,'b')
    r=random.Random(3)
    for i in range(26): x=r.randint(40,w-6); y=r.randint(5,h-6); d.ellipse((x-1,y-1,x+1,y+1),fill=(255,232,170))
    put(im,'夜空のジンギスカン',(50,13,w-70,53),(255,250,236),'t'); d.ellipse((w-56,12,w-14,54),fill=(255,214,96)); d.ellipse((w-44,8,w-6,46),fill=(228,102,30))
@tile('k_4f',408,66,(250,251,252))
def _(im,d,w,h):
    d.rectangle((0,0,32,h),fill=(16,16,18)); put(im,'4',(7,6,25,32),W,'b'); put(im,'F',(8,36,25,60),W,'b'); put(im,'ジャンカラ',(110,8,w-88,58),RD,'k')
@tile('k_tera',236,356,(226,240,176))
def _(im,d,w,h):
    vgrad(im,(214,234,158),(240,247,208),(0,0,w,h//2)); vgrad(im,(240,247,208),(206,226,150),(0,h//2,w,h-44)); d.rectangle((0,h-44,w,h),fill=(112,128,74))
    put(im,'はかり・POS・eco',(12,12,w-26,40),(30,34,28),'b',shear=.18)
    for i in range(9): d.rectangle((34,78+i*17,w-34,78+i*17+4+i),fill=(18+i*2,142-i,86))        # plain green bars, not the maker's sign
    put(im,'TERAOKA',(24,h-112,w-24,h-74),(40,44,42),'b'); put(im,'寺岡グループ',(56,h-34,w-56,h-10),(238,244,214),'b'); rim(d,w,h,(176,182,160),3)
@tile('k_scr',288,204,(90,20,30))
def _(im,d,w,h):
    vgrad(im,(214,60,120),(250,150,70)); 
    for i in range(9): d.polygon([(i*40-60,h),(i*40-30,h),(i*40+70,0),(i*40+40,0)],fill=sc((226,84,112),1.0+.05*(i%3)))
    d.ellipse((168,16,276,124),fill=(255,226,120)); d.ellipse((182,30,262,110),fill=(255,244,190))
    for i,(x,c) in enumerate(((10,(60,40,120)),(42,(90,50,150)),(80,(50,36,104)),(112,(110,60,160)),(150,(66,44,128)),(196,(96,54,150)),(236,(58,40,116)))):
        t=[120,96,132,108,126,140,118][i]; d.rectangle((x,t,x+34,h-34),fill=c)
        for yy in range(t+6,h-40,11):
            for xx in range(x+5,x+30,9): d.rectangle((xx,yy,xx+4,yy+5),fill=(255,220,120) if (xx+yy)%3 else (255,120,170))
    d.rectangle((0,h-34,w,h),fill=(20,22,60)); put(im,'すすきのへようこそ',(14,h-29,w-14,h-6),W,'k'); put(im,'SUSUKINO',(12,14,166,52),W,'k',edge=(150,20,80),ew=16)
@tile('k_sab',300,34,(12,12,14))
def _(im,d,w,h):
    for i,(c,q) in enumerate(zip('SABRO',((70,170,90),(236,196,40),(226,60,60),(70,130,220),(236,120,40)))): put(im,c,(96+i*22,5,116+i*22,h-5),q,'k')
    d.rectangle((226,3,w-4,h-4),fill=(6,4,4)); put(im,'22:20',(232,7,w-10,h-8),(255,64,44),'b')
@tile('k_temp',84,34,(10,6,6))
def _(im,d,w,h): put(im,'1℃',(12,5,w-12,h-5),(255,66,48),'b')
@tile('k_p1',72,64,(150,128,50))
def _(im,d,w,h): put(im,'大安',(12,6,w-12,31),(248,236,190),'t'); put(im,'居酒屋',(6,35,w-6,58),(248,236,190),'t'); rim(d,w,h,(80,70,40),2)
@tile('k_p2',72,64,(156,132,52))
def _(im,d,w,h): put(im,'鮨と酒',(8,6,w-8,31),(38,30,22),'s'); put(im,'炉ばた',(8,35,w-8,58),(38,30,22),'s'); rim(d,w,h,(80,70,40),2)
@tile('k_p3',72,64,(150,124,44))
def _(im,d,w,h): put(im,'営業中',(5,6,w-5,31),(198,44,34),'b'); put(im,'OPEN',(10,37,w-10,56),(198,44,34),'b'); rim(d,w,h,(80,70,40),2)
@tile('k_mac',300,60,(34,32,34))
def _(im,d,w,h): put(im,"McDonald's",(8,6,w-8,h-8),(255,253,246),'b')
@tile('k_red',72,60,(196,24,28))
def _(im,d,w,h): vgrad(im,(214,34,34),(170,16,22)); d.rectangle((10,h-18,w-11,h-11),fill=(255,196,40)); d.rectangle((10,11,w-11,18),fill=(255,196,40)); put(im,'1F 2F',(10,22,w-10,h-22),(255,240,214),'k')
@tile('k_hill',420,230,(120,170,60))                 # roof board: a meadow, a plain grey shed, the words; nobody on it
def _(im,d,w,h):
    vgrad(im,(150,196,226),(214,232,232),(0,0,w,74)); d.polygon([(0,74),(0,52),(70,40),(150,58),(260,44),(350,60),(w,48),(w,80)],fill=(96,132,110)); vgrad(im,(150,190,84),(96,156,44),(0,72,w,h))
    r=random.Random(5)
    for i in range(900): x=r.randint(0,w); y=r.randint(76,h); d.line((x,y,x+1,y-3),fill=sc((120,172,60),r.uniform(.8,1.25)))
    d.polygon([(150,100),(238,78),(330,104),(238,132)],fill=(226,228,226)); d.polygon([(150,100),(238,132),(238,212),(150,166)],fill=(150,156,158)); d.polygon([(330,104),(238,132),(238,212),(330,168)],fill=(196,200,200))
    for i in range(1,8): x=150+i*11; d.line((x,100+i*4,x,166+i*5.7),fill=(122,128,130)); x=238+i*11.5; d.line((x,132-i*3.5,x,212-i*5.5),fill=(168,172,172))
    put(im,'やっぱり',(16,64,112,96),(38,52,146),'k',edge=W,ew=20,shear=.10); put(im,'イナバ',(18,98,116,142),(38,52,146),'k',edge=W,ew=20,shear=.10); put(im,'イナバ物置',(12,188,126,212),RD,'k',edge=W,ew=18)
    put(im,'100人',(338,52,412,98),RD,'k',edge=W,ew=20); put(im,'乗っても',(340,104,410,126),(38,52,146),'k',edge=W,ew=18); put(im,'大丈夫!',(336,130,414,160),(38,52,146),'k',edge=W,ew=18); put(im,'イナバ物置',(338,196,414,214),RD,'k',edge=W,ew=16)
@tile('k_jv',44,150,(250,250,250))
def _(im,d,w,h): rim(d,w,h,(200,200,204),2); vput(im,'ジャンカラ',(8,8,w-8,h-8),RD,'k')
# ---- Karaoke-kan ---------------------------------------------------------------
@tile('q_roof',150,264,(96,150,178))
def _(im,d,w,h):
    vgrad(im,(112,166,192),(74,128,158)); [d.line((0,y,w,y),fill=(82,134,160)) for y in range(0,h,24)]; [d.line((x,0,x,h),fill=(82,134,160)) for x in range(0,w,38)]
    vput(im,'カラオケ館',(48,12,102,h-12),(150,30,40),'k')
@tile('q_v1',44,400,(38,150,226))
def _(im,d,w,h): vput(im,'カラオケ&パーティー館',(8,10,w-8,h-10),W,'b',edge=(214,40,60),ew=14)
@tile('q_v2',44,220,(38,150,226))
def _(im,d,w,h): vput(im,'カラオケ館',(6,10,w-6,h-10),W,'k',edge=(214,40,60),ew=14)
@tile('q_h',220,42,(30,26,30))
def _(im,d,w,h): put(im,'カラオケ館',(14,5,w-14,h-5),(240,60,56),'k',edge=(255,226,210),ew=8)
# ---- the corner with the beer board --------------------------------------------
def neon(w,h,c,d0=.42,per=5):
    a=np.zeros((h,w,3),'f'); y=np.arange(h)%per; k=np.where(y<2,1.0,np.where(y<3,.7,d0)); a[:]=np.array(c)[None,None]*k[:,None,None]; return a
@tile('a_yel',330,360)                                # corrugated yellow wall under rows of neon, white foam across the top
def _(im,d,w,h):
    a=neon(w,h,(236,186,14)); f=neon(w,h,(206,244,240)); g=neon(w,h,(136,110,96),.55)
    X,Y=np.meshgrid(np.arange(w),np.arange(h)); e0=96-X*.205; e1=e0+44+10*np.sin(X*.05)
    m=((Y>=e0-26)&(Y<e1))[...,None]; a=np.where(m,f,a); a=np.where((Y<e0-26)[...,None],g,a)
    a*=(1-.28*(np.abs((X%66)-33)>29))[...,None]; a*=(.72+.28*np.clip((Y-60)/160,0,1))[...,None]*np.where(m,1.25,1.0); return Image.fromarray(np.clip(a,0,255).astype('uint8'))
@tile('a_red',400,136)
def _(im,d,w,h):
    n=np.arange(w); k=np.clip(1-np.minimum(n,w-1-n)/62,0,1)**.8; a=np.zeros((h,w,3),'f'); a[...,0]=84+165*k; a[...,1]=8+34*k; a[...,2]=12+26*k; a*=np.where(n%5<2,1.08,.86)[None,:,None]
    im=Image.fromarray(np.clip(a,0,255).astype('uint8')); put(im,'SUPER',(136,10,262,44),(214,226,214),'t',shear=.22,edge=(60,20,20),ew=10); put(im,'“DRY”',(42,46,356,128),(206,222,210),'s',shear=.18,edge=(54,16,18),ew=10); return im
@tile('a_can',208,430,(214,222,238))                  # a plain silver can: the words only, in ordinary letters
def _(im,d,w,h):
    a=np.zeros((h,w,3),'f'); x=np.linspace(-1,1,w); s=.80+.20*np.exp(-((x+.18)/.55)**2)-.16*np.clip(np.abs(x)-.78,0,1)*4; a[:]=np.array((222,230,250))[None,None]*s[None,:,None]; im=Image.fromarray(np.clip(a,0,255).astype('uint8')); d=ImageDraw.Draw(im)
    d.rectangle((0,0,w,14),fill=(150,156,170)); d.rectangle((0,h-16,w,h),fill=(150,156,170)); d.line((0,17,w,17),fill=(250,252,255),width=2)
    d.rounded_rectangle((20,62,w-20,h-66),radius=26,outline=(150,164,196),width=2)
    put(im,'辛口',(76,30,132,52),(30,30,40),'t'); put(im,'SUPER',(58,80,150,100),(200,30,40),'t',shear=.18); put(im,'DRY',(48,104,160,144),(200,30,40),'s',shear=.18)
    put(im,'Asahi',(28,160,w-28,222),(22,22,28),'k',shear=.2); put(im,'生',(82,244,126,288),(22,22,28),'s')
    for y in (236,247,258,269,280): d.line((30,y,74,y),fill=(120,128,146)); d.line((134,y,178,y),fill=(120,128,146))
    put(im,'スーパードライ',(44,304,164,324),(200,30,40),'b'); put(im,'生ビール',(66,h-54,142,h-34),(40,44,56),'b'); d.ellipse((150,322,192,364),outline=(60,64,80),width=2,fill=(236,240,250)); put(im,'お酒',(156,334,186,352),(30,30,40),'b'); return im
@tile('a_tile',96,96,(206,204,204))                   # white glazed tiles .6 m, dark joints
def _(im,d,w,h):
    r=random.Random(6)
    for i in range(4):
        for j in range(4): d.rectangle((i*24,j*24,i*24+22,j*24+22),fill=sc((212,210,210),r.uniform(.93,1.05)))
    for v in range(0,96,24): d.line((v+23,0,v+23,h),fill=(150,146,146)); d.line((0,v+23,w,v+23),fill=(150,146,146))
    return noise(im,2.5,.6,81)
@tile('a_3f',150,52,(146,128,116))
def _(im,d,w,h):
    r=random.Random(9); [d.rectangle((0,y,w,y+12),fill=sc((150,132,120),r.uniform(.88,1.1))) for y in range(0,h,13)]; put(im,'3F',(8,8,44,h-8),(40,34,32),'s'); put(im,'BAR',(60,12,w-14,h-12),(40,34,32),'s')
@tile('a_scr',224,86,(10,10,14))
def _(im,d,w,h):
    for i,(c,q) in enumerate(zip('SUSUKINO',((236,70,60),(250,196,60),(70,160,250),(250,250,250),(250,140,50),(90,220,140),(240,110,220),(80,130,250)))): x=12+i*26; y=30+[14,0,20,6,24,2,16,8][i]; put(im,c,(x,y,x+20,y+26),q,'k')
    d.rounded_rectangle((58,4,166,24),radius=6,outline=(255,120,90),width=2); put(im,'ようこそ',(68,8,156,21),(255,210,110),'b')
@tile('a_info',232,72,(214,30,42))
def _(im,d,w,h): put(im,'INFORMATION CENTER',(58,7,w-40,18),W,'m'); d.ellipse((10,22,38,50),fill=(255,226,190)); put(im,'i',(20,26,28,46),(214,30,42),'k'); put(im,'すすきの案内所',(46,22,w-8,50),W,'k'); put(im,'Bars and restaurants, map and guide',(14,55,w-14,66),W,'m')
@tile('a_coco',164,38,(246,190,30))
def _(im,d,w,h): put(im,'CoCo壱番屋',(12,7,w-12,h-7),(70,30,20),'k'); rim(d,w,h,(90,50,24),2)
@tile('a_wel',164,14,(196,40,44))
def _(im,d,w,h): put(im,'カレーハウス   Welcome   歓迎光臨',(6,2,w-6,h-2),W,'b')
@tile('a_s1',44,48,(48,66,104))
def _(im,d,w,h): put(im,'朝まで',(4,5,w-4,21),W,'b'); put(im,'営業中',(4,25,w-4,42),W,'b'); rim(d,w,h,(190,192,196),2)
@tile('a_s2',44,48,(150,70,44))
def _(im,d,w,h): put(im,'P',(12,5,w-12,28),W,'k'); put(im,'駐車場',(6,32,w-6,43),W,'b'); rim(d,w,h,(190,192,196),2)
@tile('a_s3',24,92,(190,70,40))
def _(im,d,w,h): vput(im,'すすきの',(4,6,w-4,h-6),(255,236,210),'k')
def stack(name,w,rows,seed):
    H=sum(r[0] for r in rows); im=Image.new('RGB',(w,H),K); d=ImageDraw.Draw(im); y=0
    for hh,bg,fg,t,fl in rows:
        d.rectangle((0,y+1,w,y+hh-2),fill=bg); y0=y+3
        if fl: d.rectangle((0,y+1,w,y+11),fill=(28,28,32)); put(im,fl,(10,y+2,w-10,y+10),W,'b'); y0=y+13
        if t: (vput if len(t)>2 else put)(im,t,(7,y0+1,w-7,y+hh-5),fg,'k' if len(t)<3 else 'b')
        y+=hh
    T[name]=im
stack('a_2m',40,[(92,RD,W,'2Mビル',''),(58,(20,20,24),(240,240,236),'焼肉','8F'),(56,(206,160,84),(60,30,16),'鍋','7F'),(58,(248,248,244),K,'いろは','6F'),(66,(244,244,240),K,'炉ばた','5F'),(40,(16,16,18),W,'2M','4F'),(56,(226,56,34),W,'麺','3F'),(60,(250,246,236),(190,60,40),'茶屋','2F'),(124,(248,206,40),(40,60,150),'マツモトキヨシ','1F'),(40,(70,150,220),W,'酒','B1F')],1)
stack('a_8m',38,[(64,(28,86,140),W,'酒場ビル',''),(62,(190,60,30),(255,220,120),'花火',''),(76,(248,244,236),(190,60,40),'ほっと',''),(70,(246,196,40),(80,36,20),'カレー','')],2)
stack('a_3s',36,[(110,(170,198,220),W,'三信ビル',''),(170,(28,140,150),W,'クリニック','7F'),(40,(236,240,244),K,'','5F'),(64,(206,30,46),W,'カラ',''),(64,(206,30,46),W,'オケ','')],3)
@tile('a_samty',240,328,(240,244,238))
def _(im,d,w,h):
    vgrad(im,(250,252,248),(222,230,222)); vgrad(im,(40,120,180),(20,70,130),(0,60,w,86)); vgrad(im,(130,138,140),(96,104,108),(0,104,w,130)); vgrad(im,(40,120,180),(20,70,130),(0,148,w,174))   # plain bands, not the firm's sign
    put(im,'SAMTY',(26,h-118,w-26,h-58),(22,26,34),'k')
@tile('a_samtw',240,328,(30,98,160))
def _(im,d,w,h): vgrad(im,(40,120,184),(22,74,136)); [d.rectangle((0,y,w,y+22),fill=(226,234,240)) for y in (70,118,166)]; put(im,'SAMTY',(26,h-118,w-26,h-58),W,'k')
@tile('a_vegas',52,440,(252,252,242))
def _(im,d,w,h):
    vput(im,'ベガスベガス狸小路店',(7,6,w-7,h-76),RD,'k'); d.rectangle((0,h-70,w,h),fill=(224,36,36)); d.polygon([(6,h-36),(26,h-60),(26,h-48),(47,h-48),(47,h-24),(26,h-24),(26,h-12)],fill=(255,214,50)); put(im,'すぐ',(20,h-44,44,h-28),(224,36,36),'k')
    for y in (148,290): d.line((0,y,w,y),fill=(150,150,146),width=2)
# ---- Hokusei Building ------------------------------------------------------------
@tile('h_brick',160,120,(120,88,68))                  # long thin bricks, 3.2 x 2.4 m
def _(im,d,w,h):
    r=random.Random(14)
    for j in range(20):
        for i in range(-1,6): x=i*32+(j%4)*8; d.rectangle((x,j*6,x+30,j*6+4),fill=sc((132,96,74),r.uniform(.78,1.18)))
        d.line((0,j*6+5,w,j*6+5),fill=(84,62,50))
    return noise(im,3,0,83)
def hwin(seed,lit):
    r=random.Random(seed); im=Image.new('RGB',(150,72),(28,28,28)); d=ImageDraw.Draw(im)
    for x0,x1 in ((3,37),(41,109),(113,147)):
        if lit: c=r.choice([(196,206,186),(206,212,186),(178,190,176)]); vgrad(im,c,sc(c,.80),(x0,4,x1,68)); [d.line((x,4,x,67),fill=sc(c,r.uniform(.84,1.0))) for x in range(x0+3,x1,5)]
        else: vgrad(im,(98,112,108),(60,70,68),(x0,4,x1,68)); [d.line((x,4,x,67),fill=(116,122,114)) for x in range(x0+3,x1,5)] if r.random()<.7 else None
    return im
for i in range(2): T['h_wd%d'%i]=hwin(i,0)
for i in range(3): T['h_wl%d'%i]=hwin(i+4,1)
@tile('h_wn',150,72,(28,28,28))
def _(im,d,w,h): [vgrad(im,(50,60,58),(26,32,32),(a,4,b,68)) for a,b in ((3,37),(41,109),(113,147))]
@tile('h_name',150,28,(48,38,34))
def _(im,d,w,h): put(im,'北星ビルディング',(8,5,w-8,h-5),(232,224,212),'m')
@tile('h_yel',150,176,(250,226,96))
def _(im,d,w,h):
    for i in range(0,w,8):
        for j in range(0,h,8):
            if (i+j)//8%2==0: d.rectangle((i,j,i+7,j+7),fill=(40,34,30))
    d.rectangle((9,9,w-10,h-10),fill=(252,232,110)); put(im,'お通しなし!',(16,14,w-16,32),K,'b'); put(im,'たばこOK!!',(14,36,w-14,62),K,'k'); d.rectangle((14,68,54,112),fill=(214,40,34)); put(im,'朝6時',(17,72,51,88),W,'k'); put(im,'まで!!',(18,92,50,106),W,'k')
    put(im,'飲み放題',(60,70,w-14,86),(214,40,34),'b'); put(im,'850円',(58,90,w-12,124),(214,40,34),'k'); d.rectangle((14,130,52,162),fill=(30,30,34)); put(im,'B1',(20,136,46,156),W,'k'); put(im,'大衆酒場',(60,134,w-14,160),K,'k')
@tile('h_s1',190,62,(252,250,250))
def _(im,d,w,h): put(im,'すしざんまい',(12,10,w-12,h-10),(206,30,110),'s',shear=.12)
@tile('h_s2',300,62,(120,30,80))
def _(im,d,w,h):
    vgrad(im,(120,40,120),(196,60,90)); r=random.Random(21)
    for i in range(34): x=r.randint(-6,w); y=r.randint(10,h); c=r.choice([(240,120,90),(250,206,150),(214,60,50),(255,240,226),(250,170,70)]); d.ellipse((x,y-7,x+26,y+7),fill=c); d.ellipse((x+2,y-1,x+24,y+7),fill=(252,246,236))
    d.rectangle((0,36,62,h),fill=(255,224,40)); put(im,'年中無休',(5,41,57,58),(200,30,30),'k'); put(im,'すしざんまい すすきの店',(66,6,w-20,34),W,'k',edge=(150,20,70),ew=18)
@tile('h_sv',44,190,(252,252,250))
def _(im,d,w,h): vput(im,'すしざんまい',(7,8,w-7,h-8),(206,30,110),'s')
@tile('h_24',56,44,(255,218,40))
def _(im,d,w,h): put(im,'24時間',(5,4,w-5,21),(200,30,30),'k'); put(im,'年中無休',(5,24,w-5,40),(200,30,30),'k')
if __name__=='__main__':
    Z.WRAP.update(('a_tile','h_brick')); write(T,'face2','atlas2.json',300)
