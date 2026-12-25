# Small repeating detail tiles (neutral: the baked light carries the colour). python tiles.py OUTDIR
import sys,numpy as np,os
from PIL import Image,ImageFilter
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True);MEAN=0.8;rng=np.random.default_rng(4)
def save(n,a,q=80):
    if a.ndim==2:a=np.repeat(a[:,:,None],3,2)
    a=a/a.mean(axis=(0,1))*MEAN
    Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f'{OUT}/{n}.webp',quality=q,method=6);print(n,os.path.getsize(f'{OUT}/{n}.webp'))
def grid(px,n,gw,var,grout,spk=0,accent=0,acol=0.45,tint=0.0):
    a=np.ones((px,px,3));s=px/n
    for i in range(n):
        for j in range(n):
            v=1+rng.normal(0,var);c=np.array([1+rng.normal(0,tint),1,1+rng.normal(0,tint)])*v
            if accent and rng.random()<accent:c=c*acol
            a[int(i*s):int((i+1)*s),int(j*s):int((j+1)*s)]=c
    if spk:a*=1+np.array(Image.fromarray((rng.random((px,px))*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)),float)[:,:,None]/255*spk-spk/2
    for i in range(n+1):
        p=int(round(i*s));a[max(0,p-gw):p+gw]*=grout;a[:,max(0,p-gw):p+gw]*=grout
    return a
save('tiles',grid(512,12,2,0.045,0.72,0.10,0.045,0.50,0.01))     # 10 cm floor tiles, a few dark ones (Susukino)
save('tilem',grid(512,4,1,0.030,0.80,0.22,0,0,0.006))            # 40 cm speckled stone tiles (Tozai Line)
save('tileb',grid(512,2,1,0.018,0.84,0.09,0,0,0.004))            # 60 cm tiles (Odori, Susukino concourse)
def brick(px=512,rows=16,cols=6,var=0.09,mort=1.12):
    a=np.full((px,px,3),mort);h=px/rows;w=px/cols
    for r in range(rows):
        off=(r%2)*w/2
        for c in range(-1,cols+1):
            v=(1+rng.normal(0,var))*np.array([1+rng.normal(0,.02),1,1+rng.normal(0,.02)])
            x0,x1,y0,y1=int(c*w+off+2),int((c+1)*w+off-2),int(r*h+2),int((r+1)*h-2)
            for sh in (-px,0,px):
                X0,X1=max(0,x0+sh),min(px,x1+sh)
                if X1>X0:
                    a[y0:y1,X0:X1]=v;a[y1-2:y1,X0:X1]=v*0.86;a[y0:y0+1,X0:X1]=v*1.05
    a*=1+(rng.random((px,px,1))-.5)*0.10;return a
save('brick',brick())                                            # 1.2 m: 20 x 7.5 cm bricks
def slat(px,n,gap,soft):
    y=(np.arange(px)*n/px)%1.0;v=1+soft*(np.cos((y-.4)*np.pi)-.6);v=np.where(y>1-gap,0.42,v);v=np.where((y>1-gap*2)&(y<=1-gap),v*0.85,v)
    a=np.repeat(v[:,None],px,1);k=(np.floor(np.arange(px)*n/px)).astype(int);j=1+rng.normal(0,.02,n);return a*j[k][:,None]
save('slat',slat(256,8,0.13,0.10));save('slat2',slat(256,5,0.045,0.16))   # 1 m of ceiling slats
def panel(px=512):
    a=np.ones((px,px))*1.0;a[:,:2]=.72;a[:,px//2-1:px//2+1]=.72;a[:2]=.78;a[-int(px*.055):]=.62;return a
save('panel',panel())                                            # 2.4 m wide wall panels, skirting
def rib(px=256,n=22):
    x=np.arange(px)*n/px%1;v=1+.22*np.cos(x*2*np.pi);a=np.repeat(v[None,:],px,0);return a*(1+(rng.random((px,px))-.5)*.10)
save('rib',rib())
def tac(px=128):
    a=np.ones((px,px))*.93
    for i in range(4):
        c=int((i+.5)*px/4);a[8:-8,c-7:c+7]=1.14;a[8:-8,c+7:c+10]=.74
    a[:2]=.7;a[-2:]=.7;a[:,:1]=.8;return a
save('tac',tac())
