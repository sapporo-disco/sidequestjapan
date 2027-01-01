# python3 tools/nightlook/bake.py CAPTUREDIR  (needs numpy, scipy, Pillow)
# street fronts + map from above -> mirror (strip.webp), light and shade (light.webp), what lies on the ground (ground.webp)
import numpy as np,time,sys,os,json,re
from PIL import Image,ImageFilter
from scipy import ndimage as nd
A0,A1,B0,B1=-152,152,-96,264 # the ground map, metres; 4 px a metre (the same numbers stand in SNW.frag, SNW.build, susF and capture.js)
SA,SB=-128,-72 # where the street-front pictures begin
t0=time.time()
HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(HERE,'../../dist/underground/susukino/night/');CAP=sys.argv[1]
def load(k):
    o=json.load(open(f'{CAP}/{k}.json'));f=lambda e:np.fromfile(f'{CAP}/{k}.{e}',np.uint8).reshape(o['py'],o['px'],4)[::-1]
    c,d=f('rgba'),f('dist');return dict(c=c[...,:3],hit=d[...,2]>0,dist=(o['near']+(d[...,0].astype(np.float32)*256+d[...,1])/65535*(o['far']-o['near'])).astype(np.float32))
Z={k:load(k) for k in 'E W N S N5 S5'.split()}
# ---- strips, all with the coordinate growing to the right ----
def strip(k):
    z=Z[k];c=z['c'].astype(np.float32)/255;h=z['hit'].astype(np.float32);d=z['dist']
    if k in('W','S','S5'):c,h,d=c[:,::-1],h[:,::-1],d[:,::-1]
    return c,h,d
rows=[]
for k in 'E W N S N5 S5'.split():
    c,h,d=strip(k);a=Image.fromarray((np.dstack([c*h[...,None],h])*255).astype(np.uint8),'RGBA')
    c2=np.asarray(a.convert('RGBa').resize((1024,128),Image.BOX),np.float32)/255  # premultiplied already
    c2=nd.gaussian_filter(c2,(1.2,.8,0));rows.append(c2)
S=np.concatenate(rows,0);al=np.clip(S[...,3:],0,1);rgb=np.where(al>.02,S[...,:3]/np.maximum(al,.02),0)
im=(np.dstack([np.clip(rgb,0,1),al])*255).astype(np.uint8);Image.fromarray(im,'RGBA').save(OUT+'strip.webp',quality=70,method=6)
# ---- light ----
nx,ny=304,360
gx,gy=np.meshgrid(np.arange(nx)+A0+.5,np.arange(ny)+B0+.5)
E=np.zeros((ny,nx,3),np.float32);D=np.zeros((ny,nx,2),np.float32)
def emit(px,py,pz,nxn,nyn,L): # patches: position a, b, y ; normal ; power rgb
    G=np.stack([gx.ravel(),gy.ravel()],1).astype(np.float32)
    P=np.stack([px,py],1).astype(np.float32);W=L.mean(1)
    e=np.zeros((len(G),3),np.float32);dd=np.zeros((len(G),2),np.float32)
    for i in range(0,len(G),4096):
        g=G[i:i+4096];dx=g[:,None,0]-P[None,:,0];dy=g[:,None,1]-P[None,:,1]
        co=np.clip(dx*nxn+dy*nyn,0,None) if nxn is not None else np.sqrt(dx*dx+dy*dy)*0+1
        r2=dx*dx+dy*dy+pz*pz+.6
        k=(co*pz/(np.pi*r2*r2)) if nxn is not None else (pz/(r2**1.5)/12.57)
        e[i:i+4096]=k@L;w=k*W/np.sqrt(r2);dd[i:i+4096,0]=-(w*dx).sum(1);dd[i:i+4096,1]=-(w*dy).sum(1)
    return e.reshape(ny,nx,3),dd.reshape(ny,nx,2)
for k,(n,ax) in dict(E=((-1,0),'b'),W=((1,0),'b'),N=((0,1),'a'),S=((0,-1),'a'),N5=((0,1),'a'),S5=((0,-1),'a')).items():
    c,h,d=strip(k);L=(c**2.2)*h[...,None];q=8
    H_,W_=192//q,c.shape[1]//q
    Lp=L.reshape(H_,q,W_,q,3).mean((1,3));hp=h.reshape(H_,q,W_,q).mean((1,3));dp=(d*h).reshape(H_,q,W_,q).mean((1,3))/np.maximum(hp,.01)
    yy,xx=np.mgrid[0:H_,0:W_];y=48-(yy+.5)*q/4;s=(xx+.5)*q/4+(SB if ax=='b' else SA)
    m=(Lp.mean(-1)>.004)
    base=dict(E=-2,W=2,N=-20,S=11,N5=131,S5=132)[k];sg=dict(E=1,W=-1,N=-1,S=1,N5=-1,S5=1)[k];pl=base+sg*dp
    pa,pb=(pl,s) if ax=='b' else (s,pl)
    e,dd=emit(pa[m],pb[m],y[m].astype(np.float32),*n,(Lp[m]*(q/4)**2).astype(np.float32));E+=e;D+=dd
    print(k,m.sum(),round(time.time()-t0,1))
SIGN=E.copy()
# ---- street lamps ----
LM=json.loads(re.search(r'SNW\.LAMP=(\[\[.*?\]\]);',open(os.path.join(HERE,'../../dist/underground/underground.js')).read()).group(1));lamps=[(q[0]+q[2]*2.2,q[1]+q[3]*2.2) for q in LM]+[(-6.7,26.3),(-6.7,42.3),(-6.7,58.6)]+[(s*12.5,b) for b in(-90,-66,-50,-34) for s in(-1,1)]+[(s*121,b) for s in(-1,1) for b in range(-80,264,28)]
lp=np.array(lamps,np.float32);e,dd=emit(lp[:,0],lp[:,1],np.full(len(lp),6.8,np.float32),None,None,np.tile(np.array([[1.0,.91,.80]],np.float32)*140,(len(lp),1)));E+=e;D+=dd*1.0
# ---- shade ----
T=load('top');H4=150-T['dist'];H4[~T['hit']]=0
bld=(H4>3.0);lab,_=nd.label(bld);sz=nd.sum(bld,lab,np.arange(lab.max()+1));bld=sz[lab]>300;bld=nd.binary_opening(bld,iterations=2)|(H4>12)
Hb=np.where(bld,H4,0);H1=Hb.reshape(ny,4,nx,4).max((1,3))
op=np.zeros((ny,nx),np.float32)
for i in range(16):
    an=i/16*2*np.pi;mx=np.zeros((ny,nx),np.float32)
    for r in(1.5,2.5,4,6,9,13,18,24,32,42,55):
        s=nd.shift(H1,(-r*np.sin(an),-r*np.cos(an)),order=0,mode='nearest');mx=np.maximum(mx,s/r)
    op+=1/(1+mx*mx)
op/=16
m4=bld.astype(np.float32);near=1-np.clip(1.15*nd.gaussian_filter(m4,2.2)+.75*nd.gaussian_filter(m4,7),0,1) # 4 px a metre
print('light',np.percentile(E[(H1<1)],[5,50,95],axis=0).round(3).tolist(),'sign',np.percentile(SIGN[H1<1],[50,95],axis=0).round(3).tolist(),round(time.time()-t0,1))
# ---- what lies on the ground (4 px a metre): R = snow cover, G = wet gloss, B = worn white paint ----
W,H=1216,1440
b,a=np.mgrid[0:H,0:W].astype(np.float32);a=a/4+A0+.125;b=b/4+B0+.125
def noise(s,seed,ax=1,ay=1):
    r=np.random.default_rng(seed);n=nd.gaussian_filter(r.standard_normal((H,W)),(s*4*ay,s*4*ax),mode='wrap');return n/n.std()
n1,n2,n3=noise(1.2,1),noise(5,2),noise(.35,3);ea=noise(1.0,5,9,.45);eb=noise(1.0,6,.45,9)
def rect(x0,x1,y0,y1,s=.35): # soft edged, a little ragged
    r=.35*n1+.12*n3;f=lambda v:np.clip(v/s+.5,0,1);return f(a-x0+r)*f(x1-a+r)*f(b-y0+r)*f(y1-b+r)
hw=np.where(b<-28,11.2,8.0)
road=np.zeros((H,W),np.float32)
R=[(-8,8,-20,275),(-11.2,11.2,-110,-20),(-170,170,-25.2,4.8),(-170,170,69.6,76.4),(-170,170,124.6,138.4),(-170,170,185,194),(-170,170,-67,-60.5),(-133,-122.5,-110,275),(121,131.5,-110,275)]
for q in R:road=np.maximum(road,rect(*q))
g=nd.gaussian_filter(road,6);road=np.clip((g-.5)*3+.5+.25*n3*.4,0,1) # round corners
dist=nd.distance_transform_edt(~bld)/4 # metres to the nearest wall
# snow cover on the roads: packed snow with dark wheel lanes
snow=np.clip(.80+.10*n2+.06*n1,0,1)
def lanes(c,cs,w,e):
    o=np.zeros((H,W),np.float32)
    for q in cs:o=np.maximum(o,np.clip((w-np.abs(c-q-.35*n2*.5))/.55+.5*e,0,1))
    return o
ns=lanes(a,(-4.6,-1.4,1.8,4.9),.52,eb)*np.clip(.78+.22*n2,0,1)
ns=np.maximum(ns*(np.abs(a)<8.5),np.maximum(lanes(a,(3.4,),1.75,eb),lanes(a,(-3.3,),1.15,eb))*.98)
ns=ns*np.where(b>194,.42+.20*np.clip(n2,0,1),1) # packed white south of Minami-6 (his photos of 2027-01-01)
ew=lanes(b,(-21.6,-19.8,-2.6,-.9,1.9),.55,ea);ew=np.maximum(ew,lanes(b,(-20.4,-.2),1.9,ea)*.97)*((b>-26)&(b<6))
ew=np.maximum(ew,lanes(b,(128.2,134.9),1.25,ea)*((b>124)&(b<139)))
ew=np.maximum(ew,lanes(b,(71.6,74.3),.5,ea)*((b>69)&(b<77)))
ew=np.maximum(ew,lanes(b,(187.4,191.6),.6,ea)*((b>185)&(b<194)))
side=np.maximum(lanes(a,(-129.6,-126.2),.7,eb)*(a<-122),lanes(a,(124,128.2),.7,eb)*(a>120.5))
cross=(np.abs(a)<13)&(b>-31)&(b<18);cut=nd.gaussian_filter(cross.astype(np.float32),10)
arm=nd.gaussian_filter(((np.abs(a)>14)).astype(np.float32),8)
nsk=1-nd.gaussian_filter(((np.abs(a)>9)).astype(np.float32),4)
dark=np.maximum(ns*nsk*(1-.10*cut),np.maximum(ew*np.clip(arm+.85*cut,0,1),side))
# the tram's rails north and west of the crossing: two thin wet lines
n8=noise(7,21);dark=np.clip(dark*np.clip(.98+.14*n8,.6,1.1)*(1+.22*n1),0,1)
sroad=snow*(1-.97*dark)*(1-cut*np.clip(.10+.26*n8+.12*n2,0,.8))
# crossings for walkers: bare asphalt with worn stripes
stripe=np.zeros((H,W),np.float32);patch=np.zeros((H,W),np.float32)
def zebra(x0,x1,y0,y1,along):
    global stripe,patch
    m=rect(x0,x1,y0,y1,.8);c=a if along=='a' else b
    s=np.clip((.25-np.abs(((c/.95)%1)-.5))*8+.5,0,1);wear=np.clip(.62+.5*n1+.35*n3+.3*n2,0,1)
    patch=np.maximum(patch,m*np.clip(.55+.45*n2+.3*n1,0,1));stripe=np.maximum(stripe,m*s*wear)
zebra(-8,8,8.2,12.4,'a');zebra(-10.5,10.5,-32.2,-28,'a');zebra(-17.5,-13.4,-25,4.4,'b');zebra(13.6,17.8,-25,4.4,'b')
zebra(-8,8,118.6,122.4,'a');zebra(-8,8,140.8,144.6,'a');zebra(-14,-10.4,125,138,'b');zebra(10.2,13.8,125,138,'b');zebra(-7.8,7.8,65,68.2,'a');zebra(-7.8,7.8,77.8,81,'a')
sroad=sroad*(1-.72*patch*(1-.35*np.clip(n1,0,1)));stripe*=patch
# pavements: trodden snow, warm wet paving in front of the shops
wetp=np.clip((4.6+1.1*n2+.5*n1-dist)/1.6,0,1);heat=np.zeros((H,W),np.float32)
for q in((-30,-9,4,40),(9,30,4,34),(-32,-9,108,124),(-28,-9,138,150),(9,44,138,150),(8.9,14.5,145,184),(-14.5,-8.9,145,184),(9.6,14.5,194.5,252),(-14.5,-9.6,194.5,252)):heat=np.maximum(heat,rect(*q,1.5))
wetp=np.clip(np.maximum(wetp,heat*np.clip(.9+.25*n2,0,1)),0,1)
spav=np.clip(.86+.1*n2+.08*n1,0,1)*(1-.92*wetp)
bank=np.exp(-((nd.distance_transform_edt(road<.5)/4-.0)-.7)**2/.5)*(road<.5) # ridge of cleared snow along the kerb
bank2=bank*np.clip(.9+.35*n2,0,1)*(1-.55*heat)
spav=np.maximum(spav,bank2)
sn=sroad*road+spav*(1-road);wet=np.clip((dark*.55+patch*.5)*road+(1-road)*wetp*.95,0,1)*(1-.8*np.clip(bank2*(1-road),0,1))
kind=np.clip(road,0,1)
foot=np.clip(near*1.0,0,1)
im=np.stack([sn,wet,stripe*road],-1)
im[bld]=[.8,0,0]
Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8)).save(OUT+'ground.webp',quality=72,method=6)
# light map 1216x624: colour | direction, sky, foot shade
def fill(x,m): # push the outside values under the buildings so that no dark leaks out at the walls
    i=nd.distance_transform_edt(m,return_distances=False,return_indices=True);return x[tuple(i)]
b1=bld.reshape(ny,4,nx,4).mean((1,3))>.5
E2=fill(E,b1);op2=fill(op,b1);D2=fill(D,b1)
E2=nd.gaussian_filter(E2,(.6,.6,0));D2=nd.gaussian_filter(D2,(1.5,1.5,0));D2/=np.maximum(np.linalg.norm(D2,axis=-1,keepdims=True),1e-9)
up=lambda x:np.asarray(Image.fromarray(x.astype(np.float32)).resize((608,720),Image.BICUBIC))
L=np.stack([up(E2[...,i]) for i in range(3)],-1);L=np.sqrt(np.clip(L/.9,0,1))
nr=near.reshape(720,2,608,2).mean((1,3))
G=np.stack([up(D2[...,0])*.5+.5,up(D2[...,1])*.5+.5,np.clip(up(op2),0,1)*(.25+.75*nr)],-1)
out=np.concatenate([L,G],1);Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)).save(OUT+'light.webp',quality=82,method=6)
