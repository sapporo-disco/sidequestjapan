# Sapporo Station south side (station building / Stellar Place, JR Tower, Daimaru, Apia dome):
# detailed model -> one orthographic Cycles picture per wall ("card"), packed into an atlas.
#   python build.py OUT day|night SAMPLES [SCALE] [only=name,name]
# Local metres: a = east of Ekimae-dori, s = south of the Susukino crossing, y = up
# (same street grid as sapporoStation() in underground.js). Massing: PLATEAU (heights per 1 m cell).
import bpy, sys, os, json, math, random
from mathutils import Vector, Matrix
import numpy as np
OUT=sys.argv[1]; NIGHT=sys.argv[2]=='night'; SAMP=int(sys.argv[3]); SCALE=float(sys.argv[4]) if len(sys.argv)>4 else 1.0
ONLY=None
for x in sys.argv[5:]:
    if x.startswith('only='): ONLY=x[5:].split(',')
os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def V(a,y,s): return Vector((a-60.0,-(s+1380.0),y))
rnd=random.Random(7)
lin=lambda r,g,b:tuple((x/12.92 if x<0.04045 else ((x+0.055)/1.055)**2.4) for x in (r/255,g/255,b/255))
# ---------------- materials ----------------
MATS={}
def pm(name,rgb,var=0.05,vs=0.25,joint=None,em=None,rough=0.7,dem=None,clutter=0,col2=None):
    """em=(rgb,strength) at night, dem=(rgb,strength) by day; joint=(w,h,mortar,dark)"""
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;N=nt.nodes;L=nt.links;b=N['Principled BSDF']
    b.inputs['Roughness'].default_value=rough
    b.inputs['Specular IOR Level'].default_value=0.25
    geo=N.new('ShaderNodeNewGeometry')
    c=lin(*rgb)
    noise=N.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=vs;noise.inputs['Detail'].default_value=4
    L.new(geo.outputs['Position'],noise.inputs['Vector'])
    mr=N.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=0.3;mr.inputs['From Max'].default_value=0.7
    mr.inputs['To Min'].default_value=1-var;mr.inputs['To Max'].default_value=1+var
    L.new(noise.outputs['Fac'],mr.inputs['Value'])
    mul=N.new('ShaderNodeVectorMath');mul.operation='SCALE';mul.inputs[0].default_value=c
    L.new(mr.outputs['Result'],mul.inputs['Scale']);out=mul.outputs['Vector']
    if col2:
        mx=N.new('ShaderNodeMix');mx.data_type='RGBA';n2=N.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=col2[1];n2.inputs['Detail'].default_value=5
        L.new(geo.outputs['Position'],n2.inputs['Vector']);r2=N.new('ShaderNodeMapRange');r2.inputs['From Min'].default_value=col2[2]-0.15;r2.inputs['From Max'].default_value=col2[2]+0.15
        L.new(n2.outputs['Fac'],r2.inputs['Value']);L.new(r2.outputs['Result'],mx.inputs['Factor']);L.new(out,mx.inputs['A']);mx.inputs['B'].default_value=(*lin(*col2[0]),1);out=mx.outputs['Result']
    if joint:
        sep=N.new('ShaderNodeSeparateXYZ');L.new(geo.outputs['Position'],sep.inputs[0])
        add=N.new('ShaderNodeMath');add.operation='ADD';L.new(sep.outputs['X'],add.inputs[0]);L.new(sep.outputs['Y'],add.inputs[1])
        cb=N.new('ShaderNodeCombineXYZ');L.new(add.outputs[0],cb.inputs['X']);L.new(sep.outputs['Z'],cb.inputs['Y'])
        br=N.new('ShaderNodeTexBrick');br.offset=joint[4] if len(joint)>4 else 0;br.inputs['Scale'].default_value=1;br.inputs['Brick Width'].default_value=joint[0];br.inputs['Row Height'].default_value=joint[1]
        br.inputs['Mortar Size'].default_value=joint[2];br.inputs['Mortar Smooth'].default_value=0.2
        br.inputs['Color1'].default_value=(1,1,1,1);br.inputs['Color2'].default_value=(0.93,0.93,0.93,1);br.inputs['Mortar'].default_value=(joint[3],)*3+(1,)
        L.new(cb.outputs[0],br.inputs['Vector'])
        m2=N.new('ShaderNodeVectorMath');m2.operation='MULTIPLY';L.new(out,m2.inputs[0]);L.new(br.outputs['Color'],m2.inputs[1]);out=m2.outputs['Vector']
    L.new(out,b.inputs['Base Color'])
    e=em if NIGHT else dem
    if e and e[1]>0:
        b.inputs['Emission Color'].default_value=(*lin(*e[0]),1);b.inputs['Emission Strength'].default_value=e[1]
        if clutter and NIGHT:
            vo=N.new('ShaderNodeTexVoronoi');vo.distance='CHEBYCHEV';vo.inputs['Scale'].default_value=clutter;mpv=N.new('ShaderNodeMapping');mpv.inputs['Scale'].default_value=(1,1,1.6);L.new(geo.outputs['Position'],mpv.inputs['Vector']);L.new(mpv.outputs['Vector'],vo.inputs['Vector'])
            hs=N.new('ShaderNodeSeparateColor');L.new(vo.outputs['Color'],hs.inputs[0])
            r3=N.new('ShaderNodeMapRange');r3.inputs['To Min'].default_value=0.62;r3.inputs['To Max'].default_value=1.25;L.new(hs.outputs[0],r3.inputs['Value'])
            m4=N.new('ShaderNodeMath');m4.operation='MULTIPLY';m4.inputs[1].default_value=e[1];L.new(r3.outputs['Result'],m4.inputs[0]);L.new(m4.outputs[0],b.inputs['Emission Strength'])
            mc=N.new('ShaderNodeMix');mc.data_type='RGBA';mc.inputs['Factor'].default_value=0.13;mc.inputs['A'].default_value=(*lin(*e[0]),1);L.new(vo.outputs['Color'],mc.inputs['B']);L.new(mc.outputs['Result'],b.inputs['Emission Color'])
        elif not NIGHT:   # sky seen in the glass: soft large patches
            n3=N.new('ShaderNodeTexNoise');n3.inputs['Scale'].default_value=0.12;L.new(geo.outputs['Position'],n3.inputs['Vector'])
            r3=N.new('ShaderNodeMapRange');r3.inputs['From Min'].default_value=0.35;r3.inputs['From Max'].default_value=0.65;r3.inputs['To Min'].default_value=e[1]*0.35;r3.inputs['To Max'].default_value=e[1]*1.5
            L.new(n3.outputs['Fac'],r3.inputs['Value']);L.new(r3.outputs['Result'],b.inputs['Emission Strength'])
    MATS[name]=m;return name
SKY=(168,184,198)
STONE=pm('stone',(206,200,188),0.05,0.18,(4,2.1,0.035,0.80))
STONE2=pm('stone2',(190,185,175),0.05,0.18,(2,1.05,0.03,0.82))
FIN=pm('fin',(216,211,200),0.03)
TAN=pm('tan',(132,110,90),0.10,0.8,(1.2,0.3,0.03,0.84,0.5))
SLIT=pm('slit',(74,80,86),0.05)
SPAN=pm('span',(120,124,128),0.05)
LOG=pm('log',(196,186,166),0.04,em=((255,188,100),0.62))
FRAME=pm('frame',(62,66,70),0.03)
WFR=pm('wfr',(222,224,222),0.02,em=((255,250,238),0.55))
CONC=pm('conc',(150,148,142),0.06)
DARK=pm('dark',(38,40,44),0.05)
BLK=pm('blk',(20,21,23),0.02)
LOUV=pm('louv',(128,132,136),0.06,0.4)
GL=[pm('g0',(34,46,58),0.1,dem=(SKY,0.20),em=((90,110,150),0.02)),
    pm('g1',(40,50,60),0.1,dem=(SKY,0.26),em=((255,190,110),0.55)),
    pm('g2',(44,52,60),0.1,dem=(SKY,0.32),em=((255,204,130),0.85))]
TW=[pm('t0',(34,40,48),0.1,dem=(SKY,0.10),em=((70,84,110),0.015)),
    pm('t1',(40,46,54),0.1,dem=(SKY,0.16),em=((255,190,110),0.8)),
    pm('t2',(46,52,60),0.1,dem=(SKY,0.22),em=((255,214,150),2.2))]
TGL=pm('tgl',(40,46,58),0.12,dem=((120,140,170),0.10),em=((60,72,100),0.03))
SHOP=pm('shop',(60,56,50),0.1,dem=((225,205,170),0.12),em=((255,200,128),0.62))
SHOP2=pm('shop2',(56,58,60),0.1,dem=((205,212,212),0.14),em=((255,216,160),0.70))
ATR=pm('atr',(92,96,98),0.08,dem=((190,205,215),0.10),em=((255,226,176),0.55))
STUFF=[pm('sf%d'%i,c,0.05,em=(c,e)) for i,(c,e) in enumerate([((92,76,62),0.22),((136,114,92),0.34),((232,216,188),0.85),((255,246,226),1.5),((150,92,80),0.36),((104,116,136),0.36),((122,138,116),0.34),((196,166,120),0.6),((66,62,60),0.14)])]
ATRF=pm('atrf',(176,174,168),0.03,dem=((230,230,225),0.03),em=((255,240,208),0.75))
CGL=pm('cgl',(48,70,88),0.12,dem=((140,166,180),0.20),em=((60,84,130),0.035))
CGR=pm('cgr',(150,170,184),0.03,em=((110,130,160),0.05))
NAVY=pm('navy',(22,40,92),0.02,em=((60,84,160),0.35))
STAR=pm('star',(245,245,240),0.0,em=((255,255,250),1.6))
GREEN=pm('green',(120,158,150),0.08,dem=(SKY,0.14),em=((255,226,176),1.1))
CREAM=pm('cream',(214,204,184),0.05,0.2)
DBR=pm('dbr',(126,110,97),0.07,0.3,(1.2,0.6,0.02,0.86,0.5))
DBR2=pm('dbr2',(118,99,84),0.07,0.3)
DCR=pm('dcr',(222,213,196),0.04)
ROOF=pm('roof',(146,148,148),0.08,0.12,col2=((214,218,222),0.07,0.46))
ROOF2=pm('roof2',(158,150,140),0.08,0.12,col2=((214,218,222),0.07,0.48))
DECK=pm('deck',(170,120,104),0.08,0.3,col2=((222,226,230),0.12,0.56))
GRASS=pm('grass',(94,116,84),0.12,0.4,col2=((222,226,230),0.2,0.55))
PLANT=pm('plant',(166,172,176),0.06)
TB=pm('tb',(222,208,184),0.04,0.12,(3.6,3.7,0.05,0.84))
TB2=pm('tb2',(206,192,168),0.04)
CROWN=pm('crown',(228,216,194),0.02,em=((255,236,200),1.3))
PYL=pm('pyl',(214,214,210),0.03,0.2,(1.0,0.5,0.02,0.86,0.5),em=((230,236,255),0.10))
LAMP=pm('lamp',(255,255,250),0,em=((255,232,196),16),dem=((255,255,250),0.4))
LAMPW=pm('lampw',(255,255,250),0,em=((255,240,214),6),dem=((255,255,250),0.4))
DGL=pm('dgl',(92,132,132),0.15,0.5,dem=((150,190,186),0.14),em=((186,232,214),0.20),clutter=0)
DGF=pm('dgf',(206,216,214),0.02,em=((220,240,235),0.16))
TEAL=pm('teal',(40,170,158),0.02,em=((60,230,210),3.0))
STL=pm('stl',(170,176,178),0.03)
GRND=pm('grnd',(200,200,200),0.0)
HMARK=pm('hmark',(232,228,218),0.0)
HPAD=pm('hpad',(64,70,74),0.05)
# ---------------- geometry ----------------
GEO={}
def quad(m,p):
    v,f=GEO.setdefault(m,([],[]));i=len(v);v.extend([V(*q) for q in p]);f.append(tuple(range(i,i+len(p))))
def hexa(m,b,t):   # b,t: 4 corner points each, same order (ccw seen from above)
    v,f=GEO.setdefault(m,([],[]));i=len(v);v.extend([V(*q) for q in b]+[V(*q) for q in t])
    f.extend([(i,i+3,i+2,i+1),(i+4,i+5,i+6,i+7),(i,i+1,i+5,i+4),(i+1,i+2,i+6,i+5),(i+2,i+3,i+7,i+6),(i+3,i,i+4,i+7)])
def abox(m,a0,a1,y0,y1,s0,s1):
    c=[(a0,s1),(a1,s1),(a1,s0),(a0,s0)];hexa(m,[(a,y0,s) for a,s in c],[(a,y1,s) for a,s in c])
class F:   # wall frame: u to the right seen from outside, d outward
    def __init__(s,a,ss,u,n): s.o=(a,ss);s.u=u;s.n=n
    def p(s,u,y,d): return (s.o[0]+s.u[0]*u+s.n[0]*d,y,s.o[1]+s.u[1]*u+s.n[1]*d)
    def box(s,m,u0,u1,y0,y1,d0,d1):
        c=[(u0,d1),(u1,d1),(u1,d0),(u0,d0)];hexa(m,[s.p(u,y0,d) for u,d in c],[s.p(u,y1,d) for u,d in c])
    def rect(s,m,u0,u1,y0,y1,d): quad(m,[s.p(u0,y0,d),s.p(u1,y0,d),s.p(u1,y1,d),s.p(u0,y1,d)])
    def bar(s,m,p,q,r):  # square bar between (u,y,d) points
        a=V(*s.p(*p));b=V(*s.p(*q));t=(b-a).normalized();up=Vector((0,0,1)) if abs(t.z)<0.95 else Vector((1,0,0))
        x=t.cross(up).normalized()*r;y=t.cross(x).normalized()*r
        v,f=GEO.setdefault(m,([],[]));i=len(v);v.extend([a-x-y,a+x-y,a+x+y,a-x+y,b-x-y,b+x-y,b+x+y,b-x+y])
        f.extend([(i,i+3,i+2,i+1),(i+4,i+5,i+6,i+7),(i,i+1,i+5,i+4),(i+1,i+2,i+6,i+5),(i+2,i+3,i+7,i+6),(i+3,i,i+4,i+7)])
    def wall(s,m,u0,u1,y0,y1,ops,th=0.5,d=0.0):  # solid wall with rectangular openings
        ys=sorted(set([y0,y1]+[min(max(o[k],y0),y1) for o in ops for k in (2,3)]))
        for ya,yb in zip(ys,ys[1:]):
            if yb-ya<1e-4: continue
            ym=(ya+yb)/2;cuts=sorted([(max(o[0],u0),min(o[1],u1)) for o in ops if o[2]<ym<o[3]]);x=u0
            for a,b in cuts:
                if a>x+1e-4: s.box(m,x,a,ya,yb,d-th,d)
                x=max(x,b)
            if x<u1-1e-4: s.box(m,x,u1,ya,yb,d-th,d)
S=lambda s:F(0,s,(1,0),(0,1))       # u = a
E=lambda a:F(a,0,(0,-1),(1,0))      # u = -s
WF=lambda a:F(a,0,(0,1),(-1,0))     # u = s
N_=lambda s:F(0,s,(-1,0),(0,-1))    # u = -a
def win(f,u0,u1,y0,y1,d,g,nx=1,ny=1,fr=FRAME,t=0.07):
    f.rect(g,u0,u1,y0,y1,d)
    if g in (SHOP,SHOP2): goods(f,u0,u1,y0,y1,d,3.0)
    for i in range(nx+1):
        x=u0+(u1-u0)*i/nx;f.box(fr,max(u0,x-t/2),min(u1,x+t/2),y0,y1,d,d+0.09)
    for j in range(ny+1):
        y=y0+(y1-y0)*j/ny;f.box(fr,u0,u1,max(y0,y-t/2),min(y1,y+t/2),d,d+0.09)
rg=random.Random(11)
PAN=[pm('pn%d'%i,c,0.03,0.6,em=(c,e)) for i,(c,e) in enumerate([((236,224,200),0.62),((246,240,226),0.80),((214,192,158),0.48),((176,160,138),0.34),((226,226,220),0.66)])]
def goods(f,u0,u1,y0,y1,d,floor=3.0,dens=0.5):
    # what is seen through shop glass: one shop front beside the other on each floor. Quiet
    # light panels, a header band, shelves or a low table with a figure; few strong colours
    y=y0;fl=max(1,round((y1-y0)/floor));h=(y1-y0)/fl
    for k in range(fl):
        nb=max(1,round((u1-u0)/rg.uniform(3.0,4.6)));bw=(u1-u0)/nb
        for b in range(nb):
            a=u0+bw*b;e=a+bw;top=y+h-0.32;hd=min(0.42,h*0.13)
            f.rect(rg.choice((PAN[0],PAN[0],PAN[1],PAN[1],PAN[2],PAN[3],PAN[4])),a,e,y,top,d+0.010)
            f.rect(STUFF[rg.choice((0,1,8,8,7))],a+0.06,e-0.06,top-hd-0.1,top-0.1,d+0.014)
            f.rect(STUFF[1],a-0.05,a+0.05,y,top,d+0.022)
            m=a+bw*0.5;w=bw*rg.uniform(0.28,0.36);r=rg.random()
            if r<0.45:      # shelves
                for q in range(3):
                    ys=y+0.35+q*0.55
                    if ys>top-hd-0.5: break
                    f.rect(STUFF[1],m-w,m+w,ys-0.05,ys,d+0.018);x=m-w+0.04
                    while x<m+w-0.15:
                        ww=rg.choice((0.10,0.14,0.20));f.rect(STUFF[rg.choice((0,1,1,2,2,7,7,7,4,5,6))],x,x+ww,ys,ys+rg.uniform(0.16,0.36),d+0.02);x+=ww+rg.choice((0.02,0.03,0.12))
            elif r<0.8:     # table and one or two figures
                f.rect(STUFF[1],m-w,m+w*0.4,y,y+0.75,d+0.018);f.rect(STUFF[2],m-w*0.8,m+w*0.2,y+0.75,y+0.95,d+0.02)
                for q in range(rg.choice((1,2))):
                    x=m+w*0.6+q*0.55;c=STUFF[rg.choice((0,8,5,7))];f.rect(c,x-0.15,x+0.15,y,y+1.3,d+0.02);f.rect(c,x-0.07,x+0.07,y+1.36,y+1.56,d+0.02)
            else:           # doorway into the shop
                f.rect(STUFF[8],m-w*0.7,m+w*0.7,y,y+min(2.2,h*0.62),d+0.018);f.rect(STUFF[1],m-w*0.55,m+w*0.55,y+0.02,y+min(2.05,h*0.58),d+0.02)
        for q in range(max(1,int((u1-u0)/1.6))): x=u0+1.6*(q+0.5);f.rect(STUFF[3],x-0.45,min(u1,x+0.45),y+h-0.2,y+h-0.12,d+0.03)
        y+=h
def pick(G,p1=0.35,p2=0.35):
    r=rnd.random();return G[2] if r<p2 else (G[1] if r<p2+p1 else G[0])

# ================= station building (Stellar Place centre) =================
X0=-15.5;P=4.0;SF=-1370.0;f=S(SF)
def station_front():
    ops=[];late=[]
    def u(b): return X0+P*b
    CLK=(u(16),u(20))
    # atria: bays 2-8 and 28-34 ; panels between
    ATS=[(u(2),u(8)),(u(28),u(34))]
    # thin slits of the top band
    n=int(36*3)
    for i in range(n):
        x=X0+P/3*(i+0.5)
        if CLK[0]-0.3<x<CLK[1]+0.3: continue
        ops.append((x-0.28,x+0.28,39.7,44.0))
    f.rect(SLIT,X0,X0+144,39,45,-0.45)
    # loggias + window row
    wide=[b for b in range(36) if b<2 or 8<=b<16 or 20<=b<28 or b>=34]
    for b in wide:
        a0,a1=u(b)+0.42,u(b+1)-0.42
        ops.append((a0,a1,34.5,38.1));ops.append((a0-0.1,a1+0.1,29.7,33.5))
        # loggia: lit recess with soffit lamp and handrail
        f.box(LOG,a0-0.4,a1+0.4,34.0,38.6,-2.7,-2.3);f.box(STONE2,a0-0.4,a1+0.4,34.2,34.5,-2.4,-0.4);f.box(LOG,a0-0.4,a1+0.4,38.1,38.4,-2.4,-0.45)
        f.box(FRAME,a0,a1,35.45,35.52,-0.55,-0.48)
        g=pick(GL,0.45,0.3);win(f,a0-0.1,a1+0.1,29.7,33.5,-0.42,g,4,1);f.box(FRAME,a0-0.1,a1+0.1,30.55,30.63,-0.42,-0.3)
        late.append((a0,a1))
    for A in ATS:
        k=10;p=(A[1]-A[0])/k
        for i in range(k):
            a0=A[0]+p*i+0.33;a1=A[0]+p*(i+1)-0.33
            ops.append((a0,a1,29.2,38.1))
            f.box(LOG,a0-0.3,a1+0.3,34.2,38.6,-2.7,-2.3);f.box(LOG,a0-0.3,a1+0.3,38.1,38.4,-2.4,-0.45)
            f.box(SPAN,a0-0.3,a1+0.3,32.6,34.4,-2.3,-1.0)
            win(f,a0-0.3,a1+0.3,29.2,32.6,-1.1,pick(GL,0.5,0.2),2,1)
            f.box(FIN,a1,a1+0.66,29.2,38.1,-1.6,0.22)
        f.box(FIN,A[0]-0.33+0.33,A[0]+0.33,29.2,38.1,-1.6,0.22)
    # brown panels (2 bays each)
    pan=[(0,2),(8,10),(10,12),(12,14),(14,16),(20,22),(22,24),(24,26),(26,28),(34,36)]
    for b0,b1 in pan:
        a0,a1=u(b0)+0.62,u(b1)-0.62;ops.append((a0,a1,13.2,27.5));f.box(TAN,a0-0.2,a1+0.2,13,27.8,-0.8,-0.28)
        for q in (a0+0.0,a1-0.12): f.box(STONE2,q,q+0.12,13.2,27.5,-0.3,-0.12)
        # upper shop glass with awning brackets, street level shop glass
        a0,a1=u(b0)+0.6,u(b1)-0.6;ops.append((a0,a1,8.7,12.2));win(f,a0,a1,8.7,12.2,-1.1,SHOP,6,1,FRAME)
        for q in range(5):
            x=a0+(a1-a0)*(q+0.5)/5;f.bar(FIN,(x,12.0,-0.9),(x,10.9,0.35),0.05)
        f.box(LAMP,a0+0.05,a0+0.2,9.3,9.7,-0.6,-0.45);f.box(LAMP,a1-0.2,a1-0.05,9.3,9.7,-0.6,-0.45)
        ops.append((a0,a1,0.25,6.1));win(f,a0,a1,0.25,6.1,-1.0,SHOP2 if b0%4 else SHOP,8,2,FRAME)
        f.box(FRAME,a0,a1,5.0,5.5,-0.95,-0.7)
    for i in range(37):
        if 2<i<8 or 28<i<34 or 16<i<20: continue
        if i%2==0: f.box(FIN,u(i)-0.14,u(i)+0.14,0,38.6,-0.1,0.16)
    # clock wall
    c0,c1=CLK;ops.append((c0,c1,8.6,44.2));f.rect(CGL,c0,c1,8.6,44.2,-0.35)
    for i in range(9): f.box(CGR,c0+2*i-0.05,c0+2*i+0.05,8.6,44.2,-0.35,-0.2)
    for j in range(18): f.box(CGR,c0,c1,8.6+j*2.1-0.04,8.6+j*2.1+0.04,-0.35,-0.22)
    cc=(c0+c1)/2;cy=34.6
    def disc(m,r,d,n=48,yy=cy,xx=cc):
        quad(m,[f.p(xx+r*math.cos(2*math.pi*i/n),yy+r*math.sin(2*math.pi*i/n),d) for i in range(n)])
    disc(STAR,3.75,-0.12);disc(NAVY,3.62,-0.10)
    for h in range(12):
        an=math.pi*h/6;r0=0.46 if h%3 else 0.62
        quad(STAR,[f.p(cc+3.0*math.sin(an)+(r0 if k%2==0 else r0*0.42)*math.sin(k*math.pi/5),cy+3.0*math.cos(an)+(r0 if k%2==0 else r0*0.42)*math.cos(k*math.pi/5),-0.08) for k in range(10)][::-1])
    def hand(an,l,w):
        q=[(-w,-0.5),(w,-0.5),(w*0.4,l),(-w*0.4,l)];quad(STAR,[f.p(cc+x*math.cos(an)+y*math.sin(an),cy-x*math.sin(an)+y*math.cos(an),-0.06) for x,y in q])
    # the hands are drawn live by the page (Sapporo time)
    # three tall tapered posts, lit from below
    for x in (cc-4.6,cc,cc+4.6):
        for dx in (-0.75,0.75): hexa(FIN,[f.p(x+dx+q,8.6,d) for q,d in ((-0.32,0.25),(0.32,0.25),(0.32,-0.3),(-0.32,-0.3))],[f.p(x+dx+q,25.5,d) for q,d in ((-0.14,-0.05),(0.14,-0.05),(0.14,-0.3),(-0.14,-0.3))])
        f.box(LAMP,x-0.5,x+0.5,8.7,8.85,0.3,0.5)
    ops.append((c0+0.5,c1-0.5,0.25,6.1));win(f,c0+0.5,c1-0.5,0.25,6.1,-1.0,SHOP2,10,2)
    # atria
    for A in ATS:
        a0,a1=A[0]+0.8,A[1]-0.8;ops.append((a0,a1,8.4,27.6));ops.append((a0-0.2,a1+0.2,0.25,6.0))
        w=a1-a0
        # lit interior: floors with ceilings, back wall
        f.rect(ATR,a0-1,a1+1,7,28.5,-9.0);goods(f,a0-0.5,a1+0.5,8.6,27.8,-8.95,4.8,0.7)
        for y in (13.2,18.0,22.8):   # gallery floors, bowed towards the glass
            f.box(LAMPW,a0,a1,y-0.06,y,-7.2,-7.0)
            for q in range(14):
                x0,x1=a0-1+(w+2)*q/14,a0-1+(w+2)*(q+1)/14;z=-6.6+2.4*math.cos((q+0.5-7)/7*math.pi/2);f.box(ATRF,x0,x1,y,y+0.62,-9,z);f.box(STL,x0,x1,y+1.62,y+1.70,z-0.06,z);f.box(LAMPW,x0,x1,y+0.02,y+0.09,z,z+0.02)
        f.box(ATRF,a0-1,a1+1,27.9,28.4,-9,-0.5);f.box(ATRF,a0-1,a1+1,7.6,8.2,-9,-0.5)
        for q in (a0-0.9,a1+0.7): f.box(ATRF,q,q+0.2,7.8,28.2,-9,-0.6)
        # glass wall 3 m back with white space-truss
        d=-3.0
        for i in range(6): f.bar(WFR,(a0+w*i/5,8.4,d),(a0+w*i/5,27.6,d),0.09)
        for j in range(9): f.bar(WFR,(a0,8.4+19.2*j/8,d),(a1,8.4+19.2*j/8,d),0.045)
        for x in range(1,15): f.bar(FRAME,(a0+w*x/15,8.4,d-0.02),(a0+w*x/15,27.6,d-0.02),0.025)
        nn=9
        for e in range(nn):   # truss ring round the frame
            xa=a0+w*e/nn;xb=a0+w*(e+1)/nn;xm=(xa+xb)/2
            f.bar(WFR,(xa,27.4,d+0.1),(xm,25.2,-1.0),0.06);f.bar(WFR,(xm,25.2,-1.0),(xb,27.4,d+0.1),0.06);f.bar(WFR,(xm,25.2,-1.0),(xm,27.5,-0.7),0.05)
        f.bar(WFR,(a0+1.2,25.2,-1.0),(a1-1.2,25.2,-1.0),0.08)
        for sx,q in ((a0,1),(a1,-1)):
            for e in range(8):
                ya=8.6+2.3*e;f.bar(WFR,(sx,ya,d+0.1),(sx+q*1.9,ya+1.15,-1.0),0.06);f.bar(WFR,(sx+q*1.9,ya+1.15,-1.0),(sx,ya+2.3,d+0.1),0.06)
            f.bar(WFR,(sx+q*1.9,8.6,-1.0),(sx+q*1.9,25.4,-1.0),0.08)
        # entrance doors below
        win(f,a0-0.2,a1+0.2,0.25,6.0,-1.6,SHOP2,14,1,STL);f.box(STL,a0,a1,2.9,3.05,-1.6,-1.4)
    f.wall(STONE,X0,X0+144,0,45.4,ops,0.5)
    f.wall(STONE,-20.0,X0,0,45.4,[],0.5)
    f.box(FIN,-20,X0+144,45.4,46.0,-1.2,0.35);f.box(FIN,-20,X0+144,38.55,38.8,-0.3,0.22);f.box(FIN,-20,X0+144,28.35,28.75,-0.3,0.28);f.box(FIN,-20,X0+144,12.6,12.95,-0.3,0.25);f.box(FIN,-20,X0+144,7.95,8.35,-0.3,0.25)
station_front()
# roof, terrace storey, penthouses, north strip
abox(ROOF,-20,149,40,45.2,-1419.8,SF-1.0)
abox(FIN,-20,X0+144,45.2,46,SF-1.2,SF-0.9)
T=S(-1374)
def terrace(a0,a1,s0,s1,y0,y1):
    g=S(s1)
    n=int((a1-a0)/2.0)
    for i in range(n):
        x=a0+(a1-a0)*i/n;x2=a0+(a1-a0)*(i+1)/n;win(g,x+0.06,x2-0.06,y0+0.4,y1-0.7,-0.2,GREEN if i%5 else GL[0],1,2,WFR)
        if i%2==0: g.bar(CONC,(x,y1-1.6,-0.1),(x,y1-0.1,1.7),0.10)
    abox(CONC,a0,a1,y0,y1-0.5,s0,s1-0.3);abox(FIN,a0-1,a1+1,y1-0.35,y1,s0-0.5,s1+2.0)
terrace(17,93,-1395,-1374,45.2,50.8)
def louvre(a0,a1,s0,s1,y0,y1):
    abox(LOUV,a0,a1,y0,y1,s0,s1);
    for g,u0,u1 in ((S(s1),a0,a1),(E(a1),-s1,-s0),(WF(a0),s0,s1),(N_(s0),-a1,-a0)):
        k=max(2,int((u1-u0)/1.9))
        for i in range(k):
            x=u0+(u1-u0)*(i+0.5)/k;g.box(SLIT,x-0.18,x+0.18,y1-3.4,y1-0.9,-0.1,0.02)
        g.box(FIN,u0,u1,y1-0.25,y1,-0.1,0.12)
louvre(17,33,-1384,-1372.5,50.8,56);louvre(80,92.5,-1384,-1372.5,50.8,56)
abox(CONC,-15,128,45.2,49.6,-1419.8,-1408);abox(ROOF,-14.4,127.4,49.6,49.8,-1419.2,-1408.6)
for q in range(9): abox(PLANT,-8+q*14,-1+q*14,49.8,51.6,-1417,-1411)
for q in range(7): abox(PLANT,96+(q%4)*7.4,101+(q%4)*7.4,45.2,47.6,-1404+(q//4)*9,-1398+(q//4)*9)
for q in range(5): abox(PLANT,-10+q*5.4,-6+q*5.4,45.2,47.2,-1396,-1390)
# north face above the platforms
g=N_(-1420);ops=[]
for y in (20.5,25.5,30.5,35.5): ops.append((-126,12,y,y+2.3))
for i in range(46):
    for y in (20.5,25.5,30.5,35.5):
        x=-126+3*i;g.rect(pick(GL,0.4,0.25),x,x+3,y,y+2.3,-0.4);g.box(FRAME,x-0.05,x+0.05,y,y+2.3,-0.4,-0.15)
g.wall(STONE2,-149,20,0,49.6,ops,0.5)
for i in range(18): g.box(CONC,-149+i*9.4,-148.7+i*9.4,18,49.6,-0.1,0.12)
def ring(g,m,u,y,r,d,n=40): quad(m,[g.p(u+r*math.cos(2*math.pi*i/n),y+r*math.sin(2*math.pi*i/n),d) for i in range(n)])
ring(g,CREAM,-112,43.4,2.0,0.1);ring(g,STONE2,-112.9,43.9,1.6,0.12)

# ================= east end: block, pylon, low Stellar front, east wing =================
def gridwall(g,u0,u1,y0,y1,rows,mat=STONE,G=GL,panel=None,pr=0.4):
    """rows: (ya,yb,pitch,width)"""
    ops=[]
    for ya,yb,p,w in rows:
        n=max(1,int((u1-u0)/p));o=(u1-u0-n*p)/2
        for i in range(n):
            x=u0+o+p*(i+0.5);ops.append((x-w/2,x+w/2,ya,yb));win(g,x-w/2,x+w/2,ya,yb,-0.4,pick(G,pr,pr*0.7),max(1,int(w/0.9)),1)
    for a,b,ya,yb in (panel or []):
        ops.append((a,b,ya,yb));g.box(TAN,a-0.1,b+0.1,ya-0.1,yb+0.1,-0.8,-0.28)
    g.wall(mat,u0,u1,y0,y1,ops,0.5)
abox(STONE,128.6,148,0,45.2,-1370.5,-1355.4);abox(ROOF,129.2,147.4,45.2,45.4,-1370,-1356)
for g,u0,u1 in ((WF(128.5),-1370,-1355),(S(-1355),128.5,148)):
    m=u1-u0;ops=[];n=int(m/4)
    for i in range(n):
        x=u0+m*i/n+0.45;x2=u0+m*(i+1)/n-0.45
        ops.append((x,x2,34.5,38.1));g.box(LOG,x-0.3,x2+0.3,34.2,38.4,-2.6,-2.2);ops.append((x-0.1,x2+0.1,29.7,33.5));win(g,x-0.1,x2+0.1,29.7,33.5,-0.4,pick(GL,0.5,0.3),4,1)
        ops.append((x,x2,40.2,44));g.rect(SLIT,x,x2,40.2,44,-0.45)
        for q in range(1,4): g.box(STONE,x+(x2-x)*q/4-0.3,x+(x2-x)*q/4+0.3,40.2,44,-0.45,-0.0)
    for i in range(max(1,n//2)):
        x=u0+m*i/max(1,n//2)+0.6;x2=u0+m*(i+1)/max(1,n//2)-0.6;ops.append((x,x2,13.2,27.5));g.box(TAN,x-0.2,x2+0.2,13,27.8,-0.8,-0.28)
        ops.append((x,x2,0.25,6.1));win(g,x,x2,0.25,6.1,-1,SHOP,6,2);ops.append((x,x2,8.7,12.2));win(g,x,x2,8.7,12.2,-1,SHOP,5,1)
    g.wall(STONE,u0,u1,0,45.4,ops,0.5,0.02)
    g.box(FIN,u0,u1,45.4,46,-1,0.3);g.box(FIN,u0,u1,28.35,28.75,-0.3,0.28);g.box(FIN,u0,u1,12.6,12.95,-0.3,0.25);g.box(FIN,u0,u1,38.55,38.8,-0.3,0.22)
# pylon
abox(PYL,127.6,137.2,0,49,-1361.5,-1351.6)
g=S(-1351.6);g.box(DARK,131.9,132.7,3,34,-0.1,0.05);ring(g,STAR,132.4,42.5,2.3,0.06);ring(g,PYL,132.4,42.5,2.05,0.08);ring(g,STAR,132.4,42.5,1.2,0.1)
g=WF(127.6);ring(g,STAR,-1356.5,42.5,2.3,0.06);ring(g,PYL,-1356.5,42.5,2.05,0.08);ring(g,STAR,-1356.5,42.5,1.2,0.1);g.box(DARK,-1357,-1356.2,3,34,-0.1,0.05)
# low Stellar front a 148..207
g=S(-1355);ops=[];pn=[]
for i in range(7):
    x=148+i*8.43
    pn.append((x+0.7,x+7.7,13.2,24.0))
    for q in range(4): pass
gridwall(g,148,207,0,36,[(29.0,33.0,4.2,3.2),(8.7,12.2,8.43,7.2),(0.25,6.1,8.43,7.2)],STONE,[SHOP,SHOP,SHOP2],pn)
for i in range(8): g.box(FIN,148+i*8.43-0.14,148+i*8.43+0.14,0,36,-0.1,0.18)
g.box(FIN,148,207,25.0,25.4,-0.3,0.25);g.box(FIN,148,207,12.6,12.95,-0.3,0.25);g.box(FIN,148,207,35.5,36.1,-1,0.3)
abox(STONE,148,207,20,35.8,-1357.4,-1355.5);abox(CONC,148,207,0,26.8,-1376,-1357)
abox(DECK,150,206,26.8,27,-1375.6,-1357.6);abox(GRASS,150,206,27,27.4,-1375.6,-1373.4);abox(GRASS,150,206,27,27.4,-1359.4,-1357.6)
for q in range(6): abox(PLANT,155+q*8.6,158.5+q*8.6,27,28.2,-1369,-1365)
# east wing a 207..248
abox(CONC,207.3,247.7,0,38.6,-1419.6,-1357.6);abox(ROOF,207.6,247.4,38.6,38.8,-1419,-1358)
rows=[(y,y+2.2,4.0,2.8) for y in (9,14,19,24,29,34)]+[(0.25,6.1,8.0,6.8)]
gridwall(S(-1357),207,248,0,39.2,rows,STONE,GL,None,0.45)
gridwall(E(248),1357,1420,0,39.2,rows[:-1],STONE2,GL,None,0.35)
gridwall(N_(-1420),-248,-207,0,39.2,rows[2:-1],STONE2,GL,None,0.35)
abox(LOUV,220,234,38.6,52,-1412,-1360);louvre(220,234,-1412,-1360,44,52.2)

# ================= JR Tower =================
def tower_face(g,u0,u1,y0,y1,strips,fh=4.0,cw=3.7,top=None,lit=0.22):
    """strips: list of (ua,ub,'g'|'w'|'c') glass band / punched windows / dark corner"""
    ops=[]
    for a,b,k in strips:
        if k in 'gc':
            ops.append((a,b,y0,y1-(2.2 if k=='g' else 0)));dd=-0.35;g.rect(TGL,a,b,y0,y1,dd)
            n=max(1,round((b-a)/1.7));
            for i in range(n+1): x=a+(b-a)*i/n;g.box(DARK,x-0.05,x+0.05,y0,y1,dd,dd+0.14)
            y=y0
            while y<y1:
                g.box(DARK,a,b,y-0.45,y+0.45,dd,dd+0.05)
                for i in range(n):
                    if rnd.random()<lit*0.8: x=a+(b-a)*i/n;g.rect(TW[1] if rnd.random()<.6 else TW[2],x+0.1,a+(b-a)*(i+1)/n-0.1,y+0.5,y+fh-0.5,dd+0.03)
                y+=fh
        else:
            n=max(1,round((b-a)/cw));p=(b-a)/n;y=y0+1.0
            ytop=y1-(top or 3)+1.6
            while y+fh<ytop:
                lf=rnd.choice((0.35,0.7,0.7,1.0,1.0,1.7))
                for i in range(n):
                    x=a+p*(i+0.5);ops.append((x-0.95,x+0.95,y+0.6,y+2.7));g.rect(pick(TW,lit*0.6*lf,lit*0.8*lf),x-0.95,x+0.95,y+0.6,y+2.7,-0.4);g.box(DARK,x-0.03,x+0.03,y+0.6,y+2.7,-0.4,-0.3)
                y+=fh
    return ops
TL=(149.0,207.0,-1419.6,-1376.0,102.0);TS=(153.0,202.0,-1411.0,-1385.0,172.6)
def tier(f_,u0,u1,y0,y1,strips,crown,lit):
    ops=tower_face(f_,u0,u1,y0,y1,strips,top=crown,lit=lit)
    # crown: tall dark slots between white fins, lit from below
    yb=y1-crown+0.8
    for a,b,k in strips:
        if k!='w': continue
        n=max(1,round((b-a)/4.2));p=(b-a)/n
        for i in range(n):
            x=a+p*(i+0.5);ops.append((x-p*0.30,x+p*0.30,yb+0.6,y1-2.6));f_.rect(TGL,x-p*0.3,x+p*0.3,yb+0.6,y1-2.6,-0.7)
            f_.box(DARK,x-0.05,x+0.05,yb+0.6,y1-2.6,-0.7,-0.5)
            f_.box(LAMP,x-p*0.28,x+p*0.28,yb+0.6,yb+0.75,-0.55,-0.4)
            ops.append((x-p*0.34,x+p*0.34,y1-1.9,y1-1.0));f_.rect(TW[1] if NIGHT else DARK,x-p*0.34,x+p*0.34,y1-1.9,y1-1.0,-0.4)
    f_.wall(TB,u0,u1,y0,y1,ops,0.5)
    f_.box(TB2,u0,u1,y1-0.35,y1,-0.6,0.12)
A0,A1,S0,S1,H1=TL
tier(S(S1),A0,A1,26,H1,[(A0,A0+4,'c'),(A0+4,A1-4,'w'),(A1-4,A1,'c')],7.5,0.30)
tier(WF(A0),S0,S1,20,H1,[(S0,S0+2,'c'),(S0+2,S0+10,'w'),(S0+10,S0+21,'g'),(S0+21,S1-4,'w'),(S1-4,S1,'c')],7.5,0.30)
tier(E(A1),-S1,-S0,20,H1,[(-S1,-S1+4,'c'),(-S1+4,-S1+22.6,'w'),(-S1+22.6,-S1+33.6,'g'),(-S1+33.6,-S0-2,'w'),(-S0-2,-S0,'c')],7.5,0.28)
tier(N_(S0),-A1,-A0,14,H1,[(-A1,-A1+4,'c'),(-A1+4,-A0-4,'w'),(-A0-4,-A0,'c')],7.5,0.30)
abox(TB2,A0+0.6,A1-0.6,0,H1-1.2,S0+0.6,S1-0.6);abox(ROOF,A0+0.6,A1-0.6,H1-1.2,H1-1.0,S0+0.6,S1-0.6)
for q in range(5): abox(PLANT,156+q*10,162+q*10,H1-1,H1+0.6,S1-6.2,S1-2.6)
A0,A1,S0,S1,H2=TS
tier(S(S1),A0,A1,H1-2,H2,[(A0,A0+3.2,'c'),(A0+3.2,A1-3.2,'w'),(A1-3.2,A1,'c')],13.5,0.20)
tier(WF(A0),S0,S1,H1-2,H2,[(S0,S0+2.4,'c'),(S0+2.4,S1-2.4,'w'),(S1-2.4,S1,'c')],13.5,0.20)
tier(E(A1),-S1,-S0,H1-2,H2,[(-S1,-S1+2.4,'c'),(-S1+2.4,-S0-2.4,'w'),(-S0-2.4,-S0,'c')],13.5,0.20)
tier(N_(S0),-A1,-A0,H1-2,H2,[(-A1,-A1+3.2,'c'),(-A1+3.2,-A0-3.2,'w'),(-A0-3.2,-A0,'c')],13.5,0.20)
abox(TB2,A0+0.8,A1-0.8,H1-2,H2-1.6,S0+0.8,S1-0.8);abox(ROOF,A0+0.6,A1-0.6,H2-1.6,H2-1.4,S0+0.6,S1-0.6)
hx,hs=(A0+A1)/2+4,(S0+S1)/2
def hdisc(m,r,y,a=hx,s=hs,n=48): quad(m,[(a+r*math.cos(2*math.pi*i/n),y,s-r*math.sin(2*math.pi*i/n)) for i in range(n)])
hdisc(HPAD,11,H2-1.2);hdisc(HMARK,9.6,H2-1.15);hdisc(HPAD,8.9,H2-1.1)
for x0,x1,z0,z1 in ((-3,-1.9,-4,4),(1.9,3,-4,4),(-3,3,-0.6,0.6)): quad(HMARK,[(hx+x0,H2-1.05,hs+z1),(hx+x1,H2-1.05,hs+z1),(hx+x1,H2-1.05,hs+z0),(hx+x0,H2-1.05,hs+z0)])
for q in range(2): abox(PLANT,155,161,H2-1.4,H2+0.4,S0+3+q*11,S0+10+q*11)

# ================= Daimaru =================
DA0,DA1,DS0,DS1,DH=-107.0,-20.0,-1412.0,-1336.0,50.0;R=12.0
def dfront(g,u0,u1,y0,y1,bay=6.0,lit=0.75):
    n=max(1,round((u1-u0)/bay));p=(u1-u0)/n;ops=[]
    for i in range(n):
        x=u0+p*i
        for yy,hh,ww in [(12.2+4.9*k,2.3,1.15) for k in range(5)]+[(37.0,3.6,1.5),(42.0,3.4,1.5)]:
            for c in (0.32,0.68):
                m=x+p*c;ops.append((m-ww/2,m+ww/2,yy,yy+hh));win(g,m-ww/2,m+ww/2,yy,yy+hh,-0.4,GL[2] if rnd.random()<lit else GL[1],1,1)
        g.box(DBR2,x-0.35,x+0.35,y0,36.2,-0.1,0.25)
    g.box(DBR2,u1-0.35,u1+0.0,y0,36.2,-0.1,0.25)
    g.wall(DBR,u0,u1,y0,46.6,ops,0.5)
    g.box(DCR,u0,u1,35.9,36.5,-0.2,0.3);g.box(DCR,u0,u1,46.6,y1,-0.6,0.08);g.box(DCR,u0,u1,y1-0.6,y1,-0.6,0.4)
abox(DBR2,DA0+0.6,DA1-R,0,DH-0.8,DS0+0.6,DS1-0.6);abox(DBR2,DA1-R-1,DA1-0.6,0,DH-0.8,DS0+0.6,DS1-R)
dfront(S(DS1),DA0+8,DA1-R,10,DH);dfront(E(DA1),-(DS1-R),-(DS1-R)+30,10,DH)
abox(ROOF2,DA0+0.8,DA1-R,DH-0.8,DH-0.6,DS0+0.8,DS1-0.8);abox(ROOF2,DA1-R-0.2,DA1-0.8,DH-0.8,DH-0.6,DS0+0.8,DS1-R)
for q in [(-101,-81,-1403,-1393),(-73,-55,-1403,-1393),(-101,-83,-1383,-1373),(-75,-53,-1383,-1373),(-97,-77,-1363,-1353),(-45,-30,-1400,-1385)]: abox(PLANT,q[0],q[1],DH-0.6,DH+2,q[2],q[3])
# west + north
g=WF(DA0);dfront(g,DS0,DS1-8,0,DH,7.0,0.4)
g=N_(DS0);u=-DA1
def dnorth():
    ops=[];
    segs=[(20,40,'w'),(40,54,'g'),(54,72,'w'),(72,88,'g'),(88,107,'w')]
    for a,b,k in segs:
        if k=='g':
            ops.append((a,b,2,48));g.rect(DGL,a,b,2,48,-0.6)
            for i in range(int((b-a)/0.9)+1): g.box(FRAME,a+0.9*i-0.03,a+0.9*i+0.03,2,48,-0.5,-0.2)
            for j in range(11): g.box(LOG,a,b,4+j*4.2,4.6+j*4.2,-0.58,-0.52)
        else:
            for i in range(int((b-a)/6)):
                x=a+3+6*i;g.box(DBR,x-1.0,x+1.0,2,45,-0.1,0.04)
                for j in range(8): ops.append((x+2.0,x+3.4,6+j*4.8,8.4+j*4.8));g.rect(pick(GL,0.3,0.2),x+2,x+3.4,6+j*4.8,8.4+j*4.8,-0.4)
    g.wall(CREAM,20,107,0,DH,ops,0.5)
dnorth()
# round south-east corner: 8 flat glass bays, a little higher
CX,CS_=DA1-R,DS1-R;NB=8
corner=[]
for i in range(NB):
    t0=math.pi/2*i/NB;t1=math.pi/2*(i+1)/NB   # from south (0) to east
    p0=(CX+R*math.sin(t0),CS_+R*math.cos(t0));p1=(CX+R*math.sin(t1),CS_+R*math.cos(t1));L_=math.hypot(p1[0]-p0[0],p1[1]-p0[1])
    fr=F(p0[0],p0[1],((p1[0]-p0[0])/L_,(p1[1]-p0[1])/L_),(math.sin((t0+t1)/2),math.cos((t0+t1)/2)));corner.append((p0,p1,L_))
    ops=[]
    for k in range(8):
        y=11.6+4.75*k;ops.append((0.12,L_-0.12,y,y+3.3));win(fr,0.12,L_-0.12,y,y+3.3,-0.35,GL[2] if (i*3+k)%7 else GL[1],2,1,DCR,0.1)
    fr.wall(DBR2,0,L_,10,53,ops,0.5);fr.box(DCR,0,L_,50.2,53,-0.5,0.15);fr.box(DCR,0,L_,10,11.2,-0.3,0.2)
    for k in range(1,8): fr.box(DCR,0,L_,11.05+4.75*k,11.5+4.75*k,-0.2,0.12)
    fr.box(LAMP,0.2,L_-0.2,49.7,49.85,0.1,0.25)
def fan(m,r,y,n=24):
    quad(m,[(CX,y,CS_)]+[(CX+r*math.sin(math.pi/2*i/n),y,CS_+r*math.cos(math.pi/2*i/n)) for i in range(n+1)])
fan(ROOF2,R-0.4,52.4);abox(DCR,CX-10,CX,DH-1,52.4,CS_,CS_+R-0.6)
# cream arcade round the foot (2 storeys, arches)
def arcade(g,u0,u1):
    n=max(1,round((u1-u0)/8));p=(u1-u0)/n;M=14
    for i in range(n):
        x=u0+p*i;w=p-1.8;c=x+p/2;r=w/2;yb=9.0-min(r,2.6);ry=min(r,2.6)
        g.box(DCR,x,x+0.9,0,10.5,-1.4,0);g.box(DCR,x+p-0.9,x+p,0,10.5,-1.4,0)
        pts=[(c-r*math.cos(math.pi*k/M),yb+ry*math.sin(math.pi*k/M)) for k in range(M+1)]
        for (xa,ya),(xb,yb2) in zip(pts,pts[1:]):
            hexa(DCR,[g.p(xa,ya,0),g.p(xb,yb2,0),g.p(xb,yb2,-1.4),g.p(xa,ya,-1.4)],[g.p(xa,10.5,0),g.p(xb,10.5,0),g.p(xb,10.5,-1.4),g.p(xa,10.5,-1.4)])
        win(g,c-r,c+r,0.2,9.2,-1.5,SHOP,4,3)
        g.box(LAMP,x-0.12+0.45,x+0.12+0.45,3.6,4.1,0,0.2)
    g.box(DCR,u0,u1,10.1,10.6,-0.5,0.3)
AS=-1330.0;AE=-16.5
arcade(S(AS),-104,-26);arcade(E(AE),1341,1371)
C45=(math.sqrt(.5),math.sqrt(.5));p0=(-26,AS);p1=(AE,-1341);L2=math.hypot(p1[0]-p0[0],p1[1]-p0[1]);un=((p1[0]-p0[0])/L2,(p1[1]-p0[1])/L2)
FC=F(p0[0],p0[1],un,(-un[1],un[0]));arcade(FC,0,L2)
quad(DCR,[(-104,10.4,AS),(-26,10.4,AS),(AE,10.4,-1341),(AE,10.4,-1371),(-21,10.4,-1371),(-21,10.4,-1345),(-30,10.4,-1337),(-104,10.4,-1337)])
abox(DARK,-103,-30,0,10.2,-1337,AS-2.2);abox(DARK,-21,-19,0,10.2,-1371,-1345)
abox(DCR,-110,-103.9,0,10.5,-1400,AS-1);abox(DCR,-112,-106.9,0,10.5,-1405,-1345)

# ================= Apia dome (slanted glass cone) =================
DC=(15.5,-1336.5);DN=20;dome=[]
def dp(i,top):
    t=2*math.pi*i/DN;ca,sa=math.cos(t),math.sin(t);k=0.80 if top else 1.0
    y=(10.4-4.2*sa*0.92-1.0*ca) if top else 0.0      # high at the north-west, low at the south
    return (DC[0]+7.4*k*ca,y,DC[1]+10.6*k*sa)
for i in range(DN):
    b0,b1,t0,t1=dp(i,0),dp(i+1,0),dp(i,1),dp(i+1,1);dome.append((b1,b0,t0,t1))
    quad(DGL,[b1,b0,t0,t1])
    fr=F(0,0,(1,0),(0,1))
    def lp(p,q,k): return tuple(p[j]+(q[j]-p[j])*k for j in range(3))
    def off(p,o=0.10): v=Vector((p[0]-DC[0],0,p[2]-DC[1])).normalized()*o;return (p[0]+v[0],p[1],p[2]+v[2])
    fr.bar(DGF,off(b0),off(t0),0.09)
    for k in range(1,6): fr.bar(DGF,off(lp(b0,t0,k/6)),off(lp(b1,t1,k/6)),0.05)
    m0,m1=lp(b0,b1,.5),lp(t0,t1,.5);fr.bar(DGF,off(m0),off(m1),0.04);fr.bar(STL,off(t0,.15),off(t1,.15),0.28)
quad(STL,[dp(i,1) for i in range(DN)][::-1])
top_poly=[dp(i,1) for i in range(DN)][::-1]

# entrance canopies under the two atria
CANO=[(-5.5,14.5),(98.5,118.5)]
for a0,a1 in CANO:
    abox(STL,a0,a1,4.85,5.15,SF+0.3,SF+6.0)
    for i in range(5):
        x=a0+0.4+(a1-a0-0.8)*i/4;abox(STL,x-0.12,x+0.12,0,4.9,SF+5.4,SF+5.64)
    for i in range(6): x=a0+1.6+(a1-a0-3.2)*i/5;abox(LAMPW,x-0.35,x+0.35,4.79,4.84,SF+3,SF+3.25)
# neighbours that only throw shade / catch light
abox(CONC,153,248,0,float(os.environ.get('ESTA','44')),-1450+98,-1262)  # ESTA; ESTA=10 for the cards 3 m behind it (slS, ewS)
abox(CONC,-54,172,12,16,-1520,-1421)
quad(GRND,[(-260,0,-1180),(420,0,-1180),(420,0,-1560),(-260,0,-1560)])

for m,(v,fc) in GEO.items():
    me=bpy.data.meshes.new(m);me.from_pydata(v,[],fc);me.materials.append(MATS[m]);me.update()
    o=bpy.data.objects.new(m,me);sc.collection.objects.link(o)
print('high poly',sum(len(x[1]) for x in GEO.values()),flush=True)

# ---------------- light ----------------
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background']
def sun(az,alt,st,ang,col):   # az: compass bearing in the street grid (0 = north, 90 = east)
    l=bpy.data.lights.new('sun','SUN');l.energy=st;l.angle=math.radians(ang);l.color=col;o=bpy.data.objects.new('sun',l);sc.collection.objects.link(o)
    a=math.radians(az);d=Vector((math.sin(a)*math.cos(math.radians(alt)),math.cos(a)*math.cos(math.radians(alt)),math.sin(math.radians(alt))));o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
def area(a,y,s,ta,ty,ts,sx,sy,pw,col):
    l=bpy.data.lights.new('ar','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=pw;l.color=col;o=bpy.data.objects.new('ar',l);sc.collection.objects.link(o)
    o.location=V(a,y,s);d=V(ta,ty,ts)-o.location;o.rotation_euler=d.to_track_quat('-Z','X').to_euler();o.visible_camera=False
if NIGHT:
    bg.inputs[0].default_value=(0.045,0.065,0.13,1);bg.inputs[1].default_value=0.55
    WARM=(1.0,0.86,0.72)
    for a in range(-10,130,20): area(a,1.0,SF+17,a,30,SF,12,1,2100,WARM)          # flood lights on the front
    for a in range(-98,-30,17): area(a,11.5,DS1+4.5,a,40,DS1,10,0.6,1700,(1,.80,.58))
    area(-14.5,11.5,-1357,-20,40,-1357,14,0.6,1500,(1,.80,.58));area(-18,11.5,-1339,-30,42,-1347,8,0.6,1700,(1,.80,.58))
    for a in (165,190): area(a,104,-1368,a,130,-1385,20,1,1900,(1,.90,.76))
    area(140,104,-1398,153,132,-1398,18,1,1500,(1,.90,.76));area(216,104,-1398,202,132,-1398,18,1,1100,(1,.90,.76))
    for a in (165,192): area(a,28,-1362,a,60,-1376,22,1,1900,(1,.90,.76))
    area(140,47,-1398,149,80,-1398,34,1,1900,(1,.90,.76))
    area(118,1,-1350,128,34,-1357,3,3,3000,(.92,.95,1));area(133,1,-1340,133,34,-1352,3,3,3000,(.92,.95,1))
    area(178,1,-1340,178,22,-1355,40,1,5000,WARM)
    for a in range(0,130,26): area(a,52,-1424,a,30,-1420,16,.6,800,(1,.85,.65))
    for a in (165,190): area(a,104,-1424,a,130,-1411,20,1,1000,(1,.90,.76));area(a,20,-1440,a,60,-1420,22,1,2200,(1,.88,.74))
else:
    bg.inputs[0].default_value=(0.42,0.60,0.95,1);bg.inputs[1].default_value=0.75
    sun(207,33,3.6,1.2,(1,.93,.82))
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=SAMP;sc.cycles.use_denoising=True;sc.cycles.denoiser='OPENIMAGEDENOISE'
sc.cycles.max_bounces=3;sc.cycles.diffuse_bounces=2;sc.cycles.glossy_bounces=1;sc.cycles.sample_clamp_indirect=6
sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ.get('THREADS','2'));sc.render.use_persistent_data=True
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=float(os.environ.get('EXPO','0.35' if NIGHT else '0.0'))
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB'

# ---------------- low poly cards ----------------
CARDS=[]
def card(name,polys,den,near=0.5): CARDS.append((name,polys,den,near))
def vr(g,u0,u1,y0,y1,d=0): return [g.p(u0,y0,d),g.p(u1,y0,d),g.p(u1,y1,d),g.p(u0,y1,d)]
def hr(a0,a1,s0,s1,y): return [(a0,y,s1),(a1,y,s1),(a1,y,s0),(a0,y,s0)]
ATL=[(X0+8.8,X0+31.2),(X0+112.8,X0+135.2)]
hol=[(a,b,8.4,27.6) for a,b in ATL]
pol=[];ys=[0,8.4,27.6,46]
pol+= [vr(f,-20,128.5,0,8.4),vr(f,-20,ATL[0][0],8.4,27.6),vr(f,ATL[0][1],ATL[1][0],8.4,27.6),vr(f,ATL[1][1],128.5,8.4,27.6),vr(f,-20,128.5,27.6,46)]
card('front',pol,13)
for i,(a,b) in enumerate(ATL):
    card('atr%d'%i,[vr(f,a,b,8.4,27.6,-3.0)],13,2.2)
    card('atrW%d'%i,[vr(E(a),-SF,-SF+3,8.4,27.6)],8,1.2);card('atrE%d'%i,[vr(WF(b),SF-3,SF,8.4,27.6)],8,1.2)
    card('atrT%d'%i,[[(a,27.6,SF-3),(b,27.6,SF-3),(b,27.6,SF),(a,27.6,SF)]],6,1.0);card('atrB%d'%i,[hr(a,b,SF-3,SF,8.4)],6,1.0)
card('roof',[hr(-20,149,-1420,SF,46)],4.2,12)
card('terS',[vr(S(-1374),17,93,46,50.8)],9,0.4);card('terSl',[hr(16,94,-1395.5,-1372,50.8)],4.2,8);card('terSf',[vr(S(-1372),16,94,50.4,50.8)],6,0.3)
for i,(a,b) in enumerate(((17,33),(80,92.5))):
    card('phS%d'%i,[vr(S(-1372.5),a,b,50.8,56)],8);card('phE%d'%i,[vr(E(b),1372.5,1384,50.8,56)],7);card('phW%d'%i,[vr(WF(a),-1384,-1372.5,50.8,56)],7);card('phN%d'%i,[vr(N_(-1384),-b,-a,50.8,56)],6);card('phT%d'%i,[hr(a,b,-1384,-1372.5,56)],4,3)
card('nstS',[vr(S(-1408),-15,128,46,49.8)],4,2);card('nstT',[hr(-15,128,-1420,-1408,49.8)],4.2,4)
card('north',[vr(N_(-1420),-149,20,0,49.8)],5)
card('ebW',[vr(WF(128.5),-1370,-1355,0,46)],11);card('ebS',[vr(S(-1355),128.5,148,0,46)],11);card('ebE',[vr(E(148),1355,1376,27,46)],5);card('ebT',[hr(128.5,148,-1370,-1355,46)],4,5)
card('pyW',[vr(WF(127.6),-1361.5,-1351.6,0,49)],9);card('pyS',[vr(S(-1351.6),127.6,137.2,0,49)],9);card('pyE',[vr(E(137.2),1351.6,1361.5,0,49)],5);card('pyN',[vr(N_(-1361.5),-137.2,-127.6,0,49)],5);card('pyT',[hr(127.6,137.2,-1361.5,-1351.6,49)],3)
card('slS',[vr(S(-1355),148,207,0,36)],10);card('slT',[hr(148,207,-1357.5,-1355,36)],4,2);card('slP',[hr(148,207,-1376,-1357.5,27)],5,6);card('slN',[vr(N_(-1357.5),-207,-148,27,36)],4)
card('ewS',[vr(S(-1357),207,248,0,39)],8);card('ewE',[vr(E(248),1357,1420,0,39)],5);card('ewN',[vr(N_(-1420),-248,-207,0,39)],4.5);card('ewT',[hr(207,248,-1420,-1357,39)],3.5,5);card('ewWp',[vr(WF(207),-1376,-1357,27,39)],4)
card('lvS',[vr(S(-1360),220,234,39,52.2)],5);card('lvE',[vr(E(234),1360,1412,39,52.2)],4);card('lvW',[vr(WF(220),-1412,-1360,39,52.2)],4);card('lvN',[vr(N_(-1412),-234,-220,39,52.2)],4);card('lvT',[hr(220,234,-1412,-1360,52.2)],3,2)
A0,A1,S0,S1,H1=TL
card('t1S',[vr(S(S1),A0,A1,27,H1)],7.5);card('t1W',[vr(WF(A0),S0,S1,45,H1)],7.5);card('t1E',[vr(E(A1),-S1,-S0,39,H1)],6.5);card('t1N',[vr(N_(S0),-A1,-A0,14,H1)],6.5);card('t1T',[hr(A0,A1,S0,S1,H1)],4,4)
A0,A1,S0,S1,H2=TS
card('t2S',[vr(S(S1),A0,A1,H1-1,H2)],7.5);card('t2W',[vr(WF(A0),S0,S1,H1-1,H2)],7.5);card('t2E',[vr(E(A1),-S1,-S0,H1-1,H2)],7);card('t2N',[vr(N_(S0),-A1,-A0,H1-1,H2)],7);card('t2T',[hr(A0,A1,S0,S1,H2)],5.5,4)
card('dS',[vr(S(DS1),DA0+8,DA1-R,10.4,DH)],10);card('dE',[vr(E(DA1),-(DS1-R),1371,10.4,DH)],11)
SWC=[(DA0,DS1-8),(DA0+2.3,DS1-2.3),(DA0+8,DS1)]
for i,(p,q) in enumerate(zip(SWC,SWC[1:])): pass
card('dW',[vr(WF(DA0),DS0,DS1-8,0,DH)],5);card('dN',[vr(N_(DS0),20,107,0,DH)],5)
L3_=math.hypot(8,8);SW=F(DA0,DS1-8,(8/L3_,8/L3_),(-8/L3_,8/L3_));dfront(SW,0,L3_,10,DH) if False else None
card('dT',[[(DA0,DH,DS0),(DA0,DH,DS1-8),(DA0+8,DH,DS1),(DA1-R,DH,DS1),(DA1-R,DH,CS_),(DA1,DH,CS_),(DA1,DH,DS0)]],4,6)
for i,(p0,p1,L_) in enumerate(corner):
    card('dc%d'%i,[[(p0[0],10.4,p0[1]),(p1[0],10.4,p1[1]),(p1[0],53,p1[1]),(p0[0],53,p0[1])]],11,0.4)
card('dcT',[[(CX,53,CS_)]+[(q[0],53,q[1]) for q in [c[0] for c in corner]+[corner[-1][1]]]],4,2)
card('aS',[vr(S(AS),-104,-26,0,10.5)],12);card('aE',[vr(E(AE),1341,1371,0,10.5)],12);card('aC',[vr(FC,0,L2,0,10.5)],12)
card('aT',[[(-104,10.5,AS),(-26,10.5,AS),(AE,10.5,-1341),(AE,10.5,-1371),(-20,10.5,-1371),(-20,10.5,-1348),(-32,10.5,-1336),(-104,10.5,-1336)]],3,1)
for i,q in enumerate(dome): card('ap%02d'%i,[list(q)],11,0.6)
card('apT',[top_poly],6,1)
for i,(a,b) in enumerate(CANO):
    card('cnT%d'%i,[hr(a,b,SF,SF+6,5.15)],4,1);card('cnS%d'%i,[vr(S(SF+6),a,b,4.75,5.15)],6,0.3);card('cnB%d'%i,[[(a,4.8,SF),(b,4.8,SF),(b,4.8,SF+6),(a,4.8,SF+6)]],6,0.5)
# ground light / shade, and the night front for the wet-pavement mirror
EXTRA=[('ground',[hr(-125,262,-1376,-1286,0.02)],2.0,5.5),('mirror',[vr(f,-20,148,0,50)],6.0,0.8)]

def basis(poly):
    p=[V(*q) for q in poly];n=Vector((0,0,0))
    for i in range(len(p)):   # Newell
        a,b=p[i],p[(i+1)%len(p)];n+=Vector(((a.y-b.y)*(a.z+b.z),(a.z-b.z)*(a.x+b.x),(a.x-b.x)*(a.y+b.y)))
    n.normalize();up=Vector((0,0,1)) if abs(n.z)<0.9 else Vector((0,1,0)) if n.z>0 else Vector((0,1,0))
    u=up.cross(n).normalized();v=n.cross(u).normalized();return p,n,u,v
cam=bpy.data.cameras.new('c');cam.type='ORTHO';co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
meta=[]
for name,polys,den,near in CARDS+EXTRA:
    den*=SCALE
    allp=[];n=u=v=None
    for q in polys:
        p,n,u,v=basis(q);allp.append(p)
    us=[x.dot(u) for p in allp for x in p];vs=[x.dot(v) for p in allp for x in p];d0=allp[0][0].dot(n)
    u0,u1,v0,v1=min(us),max(us),min(vs),max(vs);W,H=max(4,round((u1-u0)*den)),max(4,round((v1-v0)*den))
    meta.append({'n':name,'w':W,'h':H,'polys':[[[round((x.dot(u)-u0)/(u1-u0),6),round((x.dot(v)-v0)/(v1-v0),6)] for x in p] for p in allp],'pos':polys,'nrm':[round(n.x,4),round(n.z,4),round(-n.y,4)]})
    if ONLY and name not in ONLY: continue
    fn=os.path.join(OUT,name+'.png')
    if os.path.exists(fn) and not ONLY: continue
    sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.resolution_percentage=100
    # non-square pixel correction: card pixels are close to square, stretch is below 1 px
    cam.sensor_fit='HORIZONTAL';cam.ortho_scale=(u1-u0);sc.render.pixel_aspect_x=1;sc.render.pixel_aspect_y=1
    ar=((v1-v0)/H)/((u1-u0)/W)
    if ar>=1: sc.render.pixel_aspect_y=ar
    else: sc.render.pixel_aspect_x=1/ar;
    c=u*((u0+u1)/2)+v*((v0+v1)/2)+n*(d0+near);co.matrix_world=Matrix((( u.x,v.x,n.x,c.x),(u.y,v.y,n.y,c.y),(u.z,v.z,n.z,c.z),(0,0,0,1)))
    cam.clip_start=0.001;cam.clip_end=80
    sc.render.film_transparent=False;sc.render.filepath=fn;bpy.ops.render.render(write_still=True)
json.dump(meta,open(os.path.join(OUT,'meta.json'),'w'))
if os.environ.get('VIEW'):
    cam.type='PERSP'
    for nm,pos,tgt,ln in (('walkw',(-8,2,-1306),(88,34,-1385),20),('deck',(125,13,-1300),(35,24,-1378),20),('air',(-60,190,-1130),(66,30,-1380),30),('north',(-60,90,-1560),(66,40,-1400),24)):
        if os.environ['VIEW']!='1' and nm not in os.environ['VIEW'].split(','): continue
        cam.sensor_fit='AUTO';cam.lens=ln;cam.clip_end=3000;co.matrix_world=Matrix.Identity(4);co.location=V(*pos);co.rotation_euler=(V(*tgt)-co.location).to_track_quat('-Z','Y').to_euler()
        sc.render.pixel_aspect_x=sc.render.pixel_aspect_y=1;sc.render.resolution_x=900;sc.render.resolution_y=700;sc.render.filepath=os.path.join(OUT,'view_'+nm+'.png');bpy.ops.render.render(write_still=True)
print('done',flush=True)
