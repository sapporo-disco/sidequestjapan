# Subway ticket-gate rooms: python build.py ROOM OUT [quick]   (ROOM: odoriN odoriS odoriE susuN susuS)
# Shapes, colours and signs follow アニキ's photos of each gate (2026-12-11 uploads); see README.md.
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kit as K
from kit import *
ROOM,OUT=sys.argv[1],sys.argv[2];QUICK=len(sys.argv)>3
reset()
W,WC,ZB,ZF=7.5,9.0,-12.0,17.0
MI={'odoriN':0,'odoriS':1,'odoriE':2,'susuN':3,'susuS':4}[ROOM]
WARM=(1.0,0.86,0.68)
def shell(H,floorP,floorC,floorG,ceilP,ceilC,wallP,wallC,zc=0.9,HC=None,mouth=(-3.2,3.2,2.6),zend=27.0,zg=1.0):
    """paid side (-z), gate strip, concourse (+z) and a passage going on behind an opening in the far wall"""
    HC=HC or H;m0,m1,mh=mouth
    K.floor(-W,W,ZB,-zg,floorP);K.floor(-WC,WC,-zg,zg,floorG);K.floor(-WC,WC,zg,ZF,floorC);K.floor(m0,m1,ZF,zend,floorC)
    ceil(-W,W,ZB,zc,H,ceilP);ceil(-WC,WC,zc,ZF,HC,ceilC);ceil(m0,m1,ZF,zend,mh,ceilC)
    if zc>-0.05: ceil(-WC,-W,-0.05,zc,H,ceilP);ceil(W,WC,-0.05,zc,H,ceilP)
    if HC!=H: wz(zc,-WC,WC,min(H,HC),max(H,HC),wallC,1 if HC>H else -1)
    wx(W,ZB,-0.05,0,H,wallP,-1);wx(-W,ZB,-0.05,0,H,wallP,1);wz(ZB,-W,W,0,H,wallP,1)
    wz(-0.05,W,WC,0,H,wallC,1);wz(-0.05,-WC,-W,0,H,wallC,1)
    wx(WC,-0.05,ZF,0,max(H,HC),wallC,-1);wx(-WC,-0.05,ZF,0,max(H,HC),wallC,1)
    wz(ZF,-WC,m0,0,HC,wallC,-1);wz(ZF,m1,WC,0,HC,wallC,-1);wz(ZF,m0,m1,mh,HC,wallC,-1)
    wx(m0,ZF,zend,0,mh,wallC,1);wx(m1,ZF,zend,0,mh,wallC,-1);wz(zend,m0,m1,0,mh,wallC,-1)
    for i,x in enumerate((-1.7,0.0,1.7)): frame_board('ad',x,1.35,zend-0.07,1.45,1.8,'-z',lin(250,240,225),2.4,{'i':i*2+MI})
    for z in (19.5,23.5):
        for f,x in (('-x',m1-0.055),('+x',m0+0.055)): frame_board('ad',x,1.45,z,1.9,1.6,f,lin(250,240,225),2.0,{'i':int(z)+(3 if f=='+x' else 0)+MI})
def gates(gx,ins,outs,lane,orgs=()):
    for i,x in enumerate(gx): machine(x,ins[i%len(ins)],outs[i%len(outs)],org=i in orgs)
    G.update({'gx':[round(x,3) for x in gx],'cw':CW,'cl':CL,'lane':lane})
def tact(x0,x1,z0,z1,TAC): K.floor(x0,x1,z0,z1,TAC,y=0.006)
def stairwell(x0,x1,z0,z1,m):
    # opening down to the platforms: dark pit edge, steel and glass balustrade
    K.floor(x0,x1,z0,z1,mat('pit',lin(34,34,36)),y=0.004)
    for x in (x0,x1): fence(z0,z1,z=x,h=1.0,step=0.5,along='z')
    fence(x0,x1,z=z0,h=1.0,step=0.5)
G={}
YEL=lin(228,186,40);BLK=mat('beam',lin(18,19,22),rough=0.35);STL=mat('stl',(0.62,0.62,0.60),metal=1,rough=0.32)
TAC=mat('tac',YEL,'tac',0.3)
LANE=0.92

if ROOM in('odoriN','odoriS'):
    N=ROOM=='odoriN';H=2.95
    FL=mat('fl',lin(196,186,172) if N else lin(188,174,154),'tileb',1.2);FG=mat('fg',lin(150,142,132) if N else lin(176,162,143),'tileb',1.2)
    CL_L=mat('cl',lin(206,200,188) if N else lin(44,43,43),'slat',1.0,rough=0.45);CD=mat('cd',lin(112,109,106) if N else lin(40,39,40),'slat',1.0,rough=0.4)
    WP=mat('wp',lin(226,221,210),'panel',3.2);WHT=mat('wht',lin(236,231,220))
    shell(H,FL,FL,FG,CL_L,CD if N else CL_L,WP,WP,mouth=(-3.4,3.4,2.65))
    COL=mat('col',lin(234,227,211))
    # recessed black slots along the walk with round downlights
    SL=mat('slot',lin(12,12,13));DL=mat('dl',(1,0.93,0.82),emit=26);RIM=mat('rim',lin(230,228,222))
    def down(x,z,p,ring=False,y=H,ang=118 if N else 92):
        if ring:
            bm=bmesh.new();vs=[]
            cyl(x,y-0.03,z,0.15,0.03,RIM,n=18);
        o=quad((x-0.055,y-0.021,z-0.055),(x+0.055,y-0.021,z-0.055),(x+0.055,y-0.021,z+0.055),(x-0.055,y-0.021,z+0.055),DL)
        spot(x,y-0.05,z,p,ang,0.85,WARM)
    SX=(-6.2,-3.6,-1.0,1.6,4.2,6.8)
    for x in SX:
        ceil(x-0.13,x+0.13,ZB+0.3,0.2 if N else ZF-0.4,H-0.012,SL)
        for i,z in enumerate((-10.6,-8.4,-6.2,-4.0,-1.9)): down(x,z,62)
    for z in ((2.2,4.6,7.2,9.8,12.4,15.0)):
        for x in ((-6.6,-3.3,0,3.3,6.6) if N else SX): down(x,z,78 if N else 66,ring=N)
    for z in (19,22,25): down(0,z,90,y=2.65)
    # black sign beam over the gate line
    box(0,2.52,0,2*WC,0.62,0.34,BLK,skip=())
    nm=dict(ja='大通駅 '+('北' if N else '南')+'改札口',en='Odori, '+('North' if N else 'South')+' Ticket Gate')
    sign('name',0.0,2.52,0.176,3.15,0.5,'+z',lin(24,25,28),1.2,nm)
    sign('exit',0.0,2.52,-0.176,3.05,0.5,'-z',lin(40,38,20),1.2)
    # columns
    for z in (-4.6,-9.2):
        for x in (-3.7,3.7): cyl(x,0,z,0.34,H,COL,n=28)
    stairwell(-3.0,-1.5,-11.6,-6.6,FL);stairwell(1.5,3.0,-11.6,-6.6,FL)
    if N:
        gates([-3.22,-2.30,-1.38,-0.46,0.46,1.38,3.62,4.54],['rn','nr','rn','nn','nr','rn'],['nr','rn','nn','nr','rn','nr'],3,(1,3,4))
        # the big square white pillar standing in the gate row, notices on it
        box(2.52,H/2,0.1,1.16,H,1.16,WHT,skip=('down','up'));box(2.52,0.06,0.1,1.2,0.12,1.2,STL)
        for f,z in (('-z',-0.487),('+z',0.687)): sign('notice',2.52,1.55,z,0.62,0.95,f,lin(240,238,230),0.5)
        box(1.78,0.78,0,0.34,0.05,0.9,STL,'m',skip=());box(1.78,0.38,0,0.07,0.76,0.07,STL,'m')
        fence(4.72,W);fence(-4.5,-3.4)
        # black information screen beside the gates
        box(-5.35,1.15,0,1.5,2.3,0.28,BLK);
        for f,z in (('+z',0.146),('-z',-0.146)): sign('led',-5.35,1.62,z,1.26,0.72,f,lin(70,130,190),2.2)
        fence(-W,-6.15)
        for z in (6.4,11.6):
            for x in (-4.6,4.6): cyl(x,0,z,0.34,H,COL,n=28)
        tact(-WC,WC,3.0,3.3,TAC);tact(-0.15,0.15,1.05,3.0,TAC);tact(-0.15,0.15,3.3,ZF,TAC);tact(-0.15,0.15,-8,-1.05,TAC)
        for i,x in enumerate((-6.8,-4.9,4.9,6.8)): frame_board('map' if i in(1,) else 'ad',x,1.55,ZF-0.07,1.25,1.7,'-z',lin(225,226,220),1.6,{'i':i})
    else:
        gx=[(j-3.5)*LANE for j in range(8)]
        gates(gx,['nr','rn','nr','nn'],['rn','nr','rn','nn'],3,(0,2,5))
        fence(gx[-1]+0.2,W);fence(-W,gx[0]-0.2)
        # 駅案内 booth outside the gates on the left: black base, lit glass, black sign on top
        bx,bz=6.0,2.7;BB=mat('booth',lin(30,30,33),rough=0.4)
        box(bx,0.5,bz,2.5,1.0,2.4,BB,bevel=0.02);box(bx,1.03,bz,2.6,0.06,2.5,mat('ctr',lin(210,205,196)),skip=())
        sign('booth',bx,1.55,bz-1.18,2.3,0.96,'-z',lin(255,226,176),1.8);sign('booth',bx-1.23,1.55,bz,2.2,0.96,'-x',lin(255,226,176),1.8)
        sign('booth',bx,1.55,bz+1.18,2.3,0.96,'+z',lin(255,226,176),1.8)
        box(bx,2.3,bz,2.6,0.54,2.5,BB,skip=())
        for f,x,z in (('-z',bx,bz-1.256),('+z',bx,bz+1.256),('-x',bx-1.306,bz)): sign('info',x,2.3,z,2.0,0.42,f,lin(30,30,34),1.0)
        for x in (-1.38,1.38):   # IC専用 plates hanging behind the beam
            box(x,2.105,0,0.62,0.2,0.02,mat('platew',lin(235,235,232)),skip=());sign('ic',x,2.105,-0.014,0.6,0.19,'-z',lin(238,238,236),0.5);sign('ic',x,2.105,0.014,0.6,0.19,'+z',lin(238,238,236),0.5)
        for z in (6.4,11.6):
            for x in (-4.4,4.4): cyl(x,0,z,0.36,H,COL,n=28)
        tact(2.6,2.9,-8,-1.0,TAC);tact(2.6,2.9,1.0,ZF,TAC);tact(-WC,2.6,4.6,4.9,TAC)
        # glazed doors of POLE TOWN at the end of the concourse
        DF=mat('door',(0.55,0.54,0.52),metal=1,rough=0.3)
        for x in (-3.3,-1.65,0,1.65,3.3): box(x,1.1,ZF,0.07,2.2,0.1,DF)
        box(0,2.2,ZF,6.7,0.09,0.12,DF,skip=())
        sign('pole',0,2.46,ZF-0.02,3.2,0.34,'-z',lin(238,232,222),1.2)
        for i,x in enumerate((-7.0,-5.2,5.2,7.0)): frame_board('ad',x,1.5,ZF-0.07,1.3,1.8,'-z',lin(240,232,205),1.8,{'i':i+4})
        sign('led',3.9,2.45,4.4,1.3,0.7,'-z',lin(70,130,190),2.0,depth=0.09);tube((3.9,2.8,4.45),(3.9,H,4.45),0.02,STL)
    # white-on-black guide sign further out
    sign('way',0,2.42,9.0,4.2,0.42,'-z',lin(24,25,28),1.0,dict(a='出口・地下街',b='Exits / Underground Mall'),depth=0.08)
    sign('way',0,2.42,9.09,4.2,0.42,'+z',lin(24,25,28),1.0,nm)
    for x in (-1.8,1.8): tube((x,2.65,9.05),(x,H,9.05),0.018,BLK)
    fill(ZB,ZF,W,0.7 if N else 0.5);fill(0.4,ZF,WC-0.2,1.4 if N else 0.15,H-0.06,True);wash(1.4,1,WC-0.5,5.0 if N else 3.0);wash(13.5,1,3.0,3.0);wash(-3.0,-1,W-0.5,3.0 if N else 2.0);CAMK=dict(world=0.05,key=0.36 if N else 0.30)

if ROOM=='odoriE':
    H=2.75
    FL=mat('fl',lin(206,202,188),'tilem',1.6);FG=mat('fg',lin(196,192,178),'tilem',1.6)
    CE=mat('ce',lin(196,196,170),'slat',1.0,rough=0.35);BR=mat('br',lin(196,190,178),'brick',1.2);WHT=mat('wht',lin(232,230,220),'panel',3.2)
    RIB=mat('rib',lin(98,84,66),'rib',1.0,rough=0.5)
    shell(H,FL,FL,FG,CE,CE,BR,WHT,mouth=(-3.4,3.4,2.5))
    LP=mat('lp',(1.0,0.98,0.92),emit=9.0)
    for z in (-10.4,-7.4,-4.4,-1.9,2.2,5.2,8.2,11.2,14.2):
        for x in (-4.6,0.0,4.6): panel_light(x,z,1.3,0.3,H,LP)
    for z in (19,22,25): panel_light(0,z,1.3,0.3,2.5,LP)
    gx=[(j-2.5)*LANE for j in range(6)]
    gates(gx,['nn','rn','nr','rn','nr','rn'],['rn','nr','rn','nr','nn','nr'],2,(0,3))
    fence(gx[-1]+0.2,5.0);fence(-4.3,gx[0]-0.2)
    # ribbed brown concrete columns
    for x,z in ((3.55,-3.4),(-3.55,-3.4),(3.55,-9),(-3.55,-9),(4.4,6.0),(-4.4,6.0),(4.4,12.0),(-4.4,12.0)):
        cyl(x,0,z,0.42,H,RIB,n=28);cyl(x,0,z,0.44,0.10,mat('cbase',lin(66,60,52)),n=28)
    # cream staff box beside the gates, on the walker's right
    CR=mat('cream',lin(222,214,188));box(-5.9,1.2,-0.4,3.1,2.4,2.2,CR);
    sign('booth',-5.9,1.5,-1.51,1.7,0.8,'-z',lin(236,226,190),1.0);sign('booth',-5.9,1.5,0.71,1.7,0.8,'+z',lin(236,226,190),1.0)
    box(6.3,1.0,-0.2,2.3,2.0,0.5,mat('tm',lin(176,180,178),rough=0.4),'m',bevel=0.02)
    for i in (0,1): sign('tvm',5.75+i*1.1,1.3,0.056,0.86,0.9,'+z',lin(120,170,210),0.8)
    # hanging light box over the row: orange (Tozai) to blue (Toho), as on the photo
    sign('east',0.0,2.36,0.16,3.15,0.42,'+z',lin(245,190,120),2.6,depth=0.3,frame=mat('lbx',lin(70,72,74)))
    sign('exit',0.0,2.36,-0.16,3.05,0.42,'-z',lin(40,38,20),1.2)
    for x in (-1.6,1.6): tube((x,2.58,0),(x,H,0),0.018,STL)
    # framed posters and a map on the brick walls
    for i,(x,z) in enumerate(((W-0.055,-2.9),(W-0.055,-5.4),(-W+0.055,-4.2),(-W+0.055,-6.6))):
        frame_board('map' if i==1 else 'ad',x,1.6,z,1.1,1.0,'-x' if x>0 else '+x',lin(214,220,224),0.7,{'i':i+8})
    for i,x in enumerate((-7.2,-5.0,5.0,7.2)): frame_board('map' if i==1 else 'ad',x,1.55,ZF-0.07,1.3,1.0,'-z',lin(228,228,216),1.0,{'i':i+12})
    for i,z in enumerate((4.0,8.4,12.6)):
        frame_board('ad',WC-0.055,1.55,z,1.6,1.05,'-x',lin(214,220,224),0.9,{'i':i+3});frame_board('ad',-WC+0.055,1.55,z,1.6,1.05,'+x',lin(214,220,224),0.9,{'i':i+6})
    box(-WC+0.04,1.05,2.2,0.06,2.1,1.0,mat('sdoor',lin(74,72,70)))
    tact(-0.15,0.15,-9,-1.0,TAC);tact(-0.15,0.15,1.0,ZF,TAC);tact(-WC,WC,3.2,3.5,TAC)
    sign('way',0,2.3,9.0,4.2,0.40,'-z',lin(24,25,28),1.0,dict(a='出口・オーロラタウン',b='Exits / Aurora Town'),depth=0.08)
    sign('way',0,2.3,9.09,4.2,0.40,'+z',lin(24,25,28),1.0,dict(ja='大通駅 東改札口',en='Odori, East Gates'))
    for x in (-1.8,1.8): tube((x,2.52,9.05),(x,H,9.05),0.018,STL)
    fill(ZB,ZF,W,0.9);wash(1.4,1,WC-0.5,1.5);CAMK=dict(world=0.05,key=0.37)

if ROOM in('susuN','susuS'):
    N=ROOM=='susuN';H=2.8
    FT=mat('ft',lin(198,190,168),'tiles',1.2);FB=mat('fb',lin(170,164,156),'tileb',1.2)
    CE=mat('ce',lin(214,212,204),'slat2',1.0,rough=0.22);BR=mat('br',lin(150,128,112),'brick',1.2);RED=mat('rb',lin(112,48,36),'brick',1.2)
    PN=mat('pn',lin(232,230,222),'panel',3.2)
    FLU=mat('flu',(0.36,0.355,0.34),metal=1,rough=0.33)
    shell(H,FT,FT if N else FB,FT if N else FB,CE,CE,BR,BR if N else PN,mouth=(-3.4,3.4,2.55))
    LP=mat('lp',(1.0,0.985,0.95),emit=10.5)
    # long recessed tubes: along the walk at the south gate, askew rows at the north one
    for z in (-10.2,-7.0,-3.8,2.4,5.8,9.2,12.6,15.6):
        for x in ((-4.8,0.0,4.8) if N else (-5.2,-1.9,1.9,5.2)): panel_light(x,z,0.32 if not N else 1.5,1.5 if not N else 0.32,H,LP)
    for z in (19,22,25): panel_light(0,z,1.3,0.3,2.55,LP)
    if N:
        gx=[(j-2.5)*LANE for j in range(6)]
        gates(gx,['nr','rn','nr','rn','nn','nn'],['nn','rn','nr','rn','nn','nn'],2,(1,3,4))
        fence(gx[-1]+0.2,3.6);fence(-3.9,gx[0]-0.2);fence(5.2,W)
        cyl(4.4,0,0.2,0.44,H,FLU,n=26,flute=0.035);cyl(-4.7,0,-3.6,0.40,H,FLU,n=26,flute=0.035);cyl(3.6,0,-5.2,0.40,H,FLU,n=26,flute=0.035)
        for z in (6.2,12.2):
            for x in (-4.5,4.5): cyl(x,0,z,0.44,H,FLU,n=26,flute=0.035)
        sign('notice',4.4,1.5,-0.262,0.5,0.75,'-z',lin(240,238,230),0.4,depth=0.01);sign('notice',4.4,1.5,0.662,0.5,0.75,'+z',lin(240,238,230),0.4,depth=0.01)
        # staff window on the walker's right: cream panels, lit counter
        CR=mat('cream',lin(224,218,196),'panel',3.2);box(-6.0,H/2,-0.6,3.0,H,2.6,CR,skip=('down','up'))
        for f,z in (('-z',-1.91),('+z',0.71)): sign('booth',-6.0,1.55,z,2.0,0.85,f,lin(250,238,200),1.5)
        box(-6.0,1.08,0.80,2.2,0.05,0.24,STL,'m',skip=());box(-6.0,1.08,-2.0,2.2,0.05,0.24,STL,'m',skip=())
        # dark red brick piece on the paid side
        box(-6.9,H/2,-5.4,1.2,H,2.6,RED,skip=('down','up'))
        for i,(x,z) in enumerate(((W-0.055,-3.4),(W-0.055,-7.0))): frame_board('ad' if i else 'map',x,1.55,z,1.9,1.0,'-x',lin(222,222,206),0.6,{'i':i+2})
        for i,z in enumerate((3.4,6.6,10.0,13.4)):
            frame_board('ad',WC-0.055,1.5,z,1.5,1.7,'-x',lin(250,240,225),2.0,{'i':i+5});frame_board('ad',-WC+0.055,1.5,z,1.5,1.7,'+x',lin(250,240,225),2.0,{'i':i+9})
        for i,x in enumerate((-6.9,-4.9,4.9,6.9)): frame_board('map' if i==2 else 'ad',x,1.5,ZF-0.07,1.4,1.7,'-z',lin(250,240,225),1.8,{'i':i+1})
        tact(-0.15,0.15,-9,-1.0,TAC);tact(-0.15,0.15,1.0,4.2,TAC);tact(-0.15,0.15,4.5,ZF,TAC);tact(-WC,WC,4.2,4.5,TAC)
        sg=dict(st='すすきの駅',en='Susukino Station',dir='大通・さっぽろ・麻生方面',den='For Odori, Sapporo, & Asabu',ar='→')
    else:
        gx=[(j-2.5)*LANE for j in range(6)]
        gates(gx,['nr','rn','rn','nr','nn','nr'],['rn','nr','rn','nr','nn','nn'],2,(1,2,4))
        fence(gx[-1]+0.2,5.2);fence(-5.4,gx[0]-0.2)
        # white panelled blocks on both sides of the row
        box(-7.2,H/2,0.1,3.6,H,1.6,PN,skip=('down','up'));box(7.1,H/2,0.1,3.8,H,1.6,PN,skip=('down','up'))
        for x,i in ((-6.5,3),(6.4,7)): frame_board('ad',x,1.5,0.96,0.9,1.25,'+z',lin(240,232,220),1.0,{'i':i});frame_board('notice',x,1.5,-0.76,0.8,1.1,'-z',lin(240,238,230),0.5)
        for x,z in ((-3.5,-4.2),(3.5,-4.2),(-3.5,-9.2),(3.5,-9.2)): cyl(x,0,z,0.42,H,FLU,n=26,flute=0.035)
        for z in (7.0,12.6):
            for x in (-4.6,4.6): box(x,H/2,z,0.9,H,0.9,PN,skip=('down','up'))
        # hanging departure display of the Namboku Line outside the gates
        sign('dep',1.9,2.36,3.55,2.3,0.52,'+z',lin(40,70,110),1.6,depth=0.22,frame=mat('dpx',lin(44,42,40)));sign('dep',1.9,2.36,3.30,2.3,0.52,'-z',lin(40,70,110),1.6)
        for x in (1.1,2.7): tube((x,2.62,3.42),(x,H,3.42),0.03,BLK)
        for x in (-1.38,0.46):
            box(x,2.04,0,0.62,0.2,0.02,mat('platew',lin(235,235,232)),skip=());sign('ic',x,2.04,-0.014,0.6,0.19,'-z',lin(238,238,236),0.5);sign('ic',x,2.04,0.014,0.6,0.19,'+z',lin(238,238,236),0.5)
        for i,z in enumerate((4.4,8.6,13.0)):
            frame_board('ad',WC-0.055,1.5,z,1.5,1.7,'-x',lin(250,240,225),1.7,{'i':i+11});frame_board('ad',-WC+0.055,1.5,z,1.5,1.7,'+x',lin(250,240,225),1.7,{'i':i+3})
        for i,x in enumerate((-6.9,-4.9,4.9,6.9)): frame_board('map' if i==1 else 'ad',x,1.5,ZF-0.07,1.4,1.7,'-z',lin(250,240,225),1.6,{'i':i+6})
        tact(-0.15,0.15,-9,-1.0,TAC);tact(-0.15,0.15,1.0,2.6,TAC);tact(-WC,WC,2.6,2.9,TAC);tact(-0.15,0.15,2.9,ZF,TAC)
        sg=dict(st='すすきの駅',en='Susukino Station',dir='',den='',ar='')
    sign('susu',0,2.40,0.16,3.2,0.46,'+z',lin(24,26,30),1.2,sg,depth=0.3)
    sign('exit',0,2.40,-0.16,3.05,0.46,'-z',lin(40,38,20),1.2)
    for x in (-1.5,1.5): tube((x,2.63,0),(x,H,0),0.03,BLK)
    sign('way',0,2.33,9.6,4.2,0.40,'-z',lin(24,25,28),1.0,dict(a='出口・地下街',b='Exits / Underground Mall') if N else dict(a='出口',b='Exits'),depth=0.08)
    sign('way',0,2.33,9.69,4.2,0.40,'+z',lin(24,25,28),1.0,dict(ja='すすきの駅 改札口',en='Susukino, Ticket Gates'))
    for x in (-1.8,1.8): tube((x,2.55,9.65),(x,H,9.65),0.02,BLK)
    fill(ZB,ZF,W,1.1);wash(1.4,1,WC-0.5,1.5);CAMK=dict(world=0.05,key=0.37)

res=(384,384,384) if QUICK else (1024,1024,1024)
meta=finish(OUT,res,24 if QUICK else 36,**CAMK)
meta.update(G);json.dump(meta,open(OUT+'/gate.json','w'),ensure_ascii=False,separators=(',',':'));print('ok',ROOM)
