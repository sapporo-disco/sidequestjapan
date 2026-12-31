# packed snow with tyre treads, periodic 512 px = 4 m. R,G = slope, B = height
import numpy as np,os
from PIL import Image
N=512;M=4.0;rng=np.random.default_rng(7)
def spec(beta,lo=1,ax=1,ay=1,seed=0):
    r=np.random.default_rng(seed);f=np.fft.fftfreq(N)*N;X,Y=np.meshgrid(f,f);k=np.hypot(X*ax,Y*ay);k[0,0]=1
    a=np.where(k<lo,0,k**-beta)*np.exp(1j*r.uniform(0,6.283,(N,N)));a[0,0]=0;n=np.fft.ifft2(a).real;return n/n.std()
y,x=np.mgrid[0:N,0:N]/N*M
H=0.35*spec(1.6,3,seed=1)+0.30*spec(1.1,14,seed=2)
H+=0.35*spec(1.9,8,seed=12)
H+=0.30*spec(1.3,4,3.2,0.8,seed=3) # drawn out along x (the way the cars go)
low=spec(2.2,1,seed=9)
T=np.zeros((N,N));P=np.zeros((N,N))
def wrap(d):return (d+M/2)%M-M/2
for k in range(13):
    c=rng.uniform(0,M);w=rng.uniform(.17,.23);amp=rng.uniform(.0,.16);ph=rng.uniform(0,6.28);sh=rng.choice([-1,1])*rng.choice([0,1,1,2])*0.0
    cy=c+amp*np.sin(2*np.pi*x/M+ph);d=wrap(y-cy);ins=np.clip((w/2-np.abs(d))/.012,0,1)
    n=int(rng.integers(62,96));sl=rng.uniform(-.9,.9)
    bars=np.abs(((x/M*n+sl*np.abs(d)/w*2)%1)-.5)*2;bars=np.clip((bars-.72)/.16,0,1)
    gro=np.zeros_like(x)
    for g in (-.30,0,.30):gro=np.maximum(gro,np.clip(1-np.abs(d/w-g)/.045,0,1))
    keep=np.clip(spec(1.8,2,seed=40+k)*.9+rng.uniform(-.1,.9),0,1)
    edge=np.clip(1-np.abs(np.abs(d)-w/2)/.014,0,1)
    t=np.maximum(np.maximum(bars,gro*.9),edge*1.15)*keep
    T=np.where(ins*keep>.25,t*1.0-.25,T);T=np.maximum(T,edge*keep)
# feet
for k in range(9):
    cx,cy,an=rng.uniform(0,M),rng.uniform(0,M),rng.uniform(0,6.28);dx,dy=wrap(x-cx),wrap(y-cy);u=dx*np.cos(an)+dy*np.sin(an);v=-dx*np.sin(an)+dy*np.cos(an)
    wd=.05+.012*np.cos(u*20);r=np.hypot(np.maximum(np.abs(u)-.09,0),v)/wd;ins=np.clip((1-r)/.15,0,1);rim=np.clip(1-np.abs(r-1.08)/.22,0,1)
    s=(np.abs(((u/.026)%1)-.5)>.3)*.5;T=np.where(ins>.5,s-.5,T);T=np.maximum(T,rim*.9)
crumb=np.clip(spec(.5,30,seed=5)-1.15,0,2)
h=H*.42+T*1.05+crumb*.7
h=np.tanh((h-h.mean())/1.7)
f=np.fft.fftfreq(N)*N;X,Y=np.meshgrid(f,f);h=np.fft.ifft2(np.fft.fft2(h)*np.exp(-(X**2+Y**2)/(2*190**2))).real
gx=(np.roll(h,-1,1)-np.roll(h,1,1));gy=(np.roll(h,-1,0)-np.roll(h,1,0));s=np.percentile(np.abs(gx),98)
im=np.stack([np.clip(.5+gx/s*.42,0,1),np.clip(.5+gy/s*.42,0,1),np.clip(.5+h*.5,0,1)],-1)
Image.fromarray((im*255).astype(np.uint8)).save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../dist/underground/susukino/night/rut.webp'),quality=80,method=6)
