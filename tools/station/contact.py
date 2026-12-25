# foot shade from the raster of contact.js:  python contact.py H.bin ../../dist/underground/station/contact.webp
# grey picture: 255 = open ground, darker = less sky seen from that spot
import sys,json
import numpy as np
from PIL import Image,ImageFilter
def maximum_filter(h,size):
    # square maximum, one axis at a time
    r=size//2
    for ax in(0,1):
        o=h.copy()
        for k in range(1,r+1):
            for s in(k,-k):
                q=np.roll(h,s,ax);i=[slice(None)]*2;i[ax]=slice(0,s) if s>0 else slice(s,None);q[tuple(i)]=0;o=np.maximum(o,q)
        h=o
    return h
def gaussian_filter(v,s): return np.asarray(Image.fromarray((v*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s))).astype(np.float32)/255
m=json.load(open(sys.argv[1]+'.json'));N,M=m['N'],m['M'];PX=(m['A1']-m['A0'])/N
raw=np.fromfile(sys.argv[1],np.float32).reshape(2,M,N)
def shade(h,cap,rmax,dirs=40):
    # share of the sky hidden by what stands round each spot (height field, horizon per direction)
    h=np.minimum(h,cap);occ=np.zeros((M,N),np.float32)
    steps=[];d=0.8
    while d*PX<rmax: steps.append(d);d*=1.28
    lv=[maximum_filter(h,size=max(1,int(round(d*0.13))*2+1)) for d in steps]
    for k in range(dirs):
        t=2*np.pi*k/dirs;ca,sa=np.cos(t),np.sin(t);best=np.zeros((M,N),np.float32)
        for d,f in zip(steps,lv):
            dx,dy=int(round(ca*d)),int(round(sa*d))
            if dx==0 and dy==0: continue
            q=np.zeros_like(f);y0,y1=max(0,-dy),min(M,M-dy);x0,x1=max(0,-dx),min(N,N-dx)
            q[y0:y1,x0:x1]=f[y0+dy:y1+dy,x0+dx:x1+dx]
            r=q/(np.hypot(dx,dy)*PX);r=r*r;s=r/(1+r)*np.clip(1.25-d*PX/rmax,0,1)
            best=np.maximum(best,s)
        occ+=best
    return occ/dirs
g=raw[0]
# posts, trunks and low things (snow banks, benches) shade only their own foot: they are left out of the wide shade
cnt=np.asarray(Image.fromarray(((g>0)*255).astype(np.uint8)).filter(ImageFilter.BoxBlur(6))).astype(np.float32)/255*169
wall=np.where((cnt>=10)&(g>2.0),g,0)
near=np.maximum(shade(wall,2.2,6.0),shade(g-wall,0.9,2.6));wide=shade(wall,45.0,38.0)
# the station: its plaza side is already shaded by ground-day.webp, so only its other sides count here
sn,sw=shade(raw[1],2.2,7.0),shade(raw[1],45.0,38.0)
A=m['A0']+(np.arange(N)+.5)*PX;S=m['S0']+(np.arange(M)+.5)*PX;G=m['ground']
lin=lambda x,a,b:np.clip((x-a)/(b-a),0,1)
ins=(lin(A,G[0]-8,G[0]+4)*lin(-A,-G[1]-8,-G[1]+4))[None,:]*(lin(S,G[2]-6,G[2]+6)*lin(-S,-G[3]-8,-G[3]+4))[:,None]
near=np.maximum(near,sn*(1-ins));wide=np.maximum(wide,sw*(1-ins))
v=1-np.clip(0.70*near+0.62*wide,0,0.78)
v=gaussian_filter(v,0.7)
e=np.minimum(np.minimum(np.arange(N),np.arange(N)[::-1])[None,:],np.minimum(np.arange(M),np.arange(M)[::-1])[:,None])/70.0
v=1-(1-v)*np.clip(e,0,1)
Image.fromarray((v*255).astype(np.uint8)).convert('RGB').save(sys.argv[2],quality=72,method=6)
import os;print(os.path.getsize(sys.argv[2])//1024,'KB',v.min(),v.mean())
