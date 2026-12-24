import numpy as np,sys,json
from PIL import Image
d=sys.argv[1];out=sys.argv[2];q=int(sys.argv[3]) if len(sys.argv)>3 else 82
A=np.load(d+'/a.npy');F=np.load(d+'/f.npy')
# exposure from the floor (non-emitting, main surface)
lum=lambda x:(0.2126*x[...,0]+0.7152*x[...,1]+0.0722*x[...,2])
fl=lum(F);m=np.percentile(fl[fl>1e-4],60)
t=0.78**2.2;k=(t/(1-t))/m  # Reinhard: 60th pct floor -> 0.78
def tm(x):
    x=k*np.maximum(x,0);y=x/(1+x);y=y**(1/2.2)
    return (np.clip(y,0,1)*255+0.5).astype(np.uint8)
import os
for nm,X in (('a',A),('f',F)):
    if os.path.exists(f'{d}/{nm}_cm.png'):
        Image.open(f'{d}/{nm}_cm.png').convert('RGB').save(f'{out}/westgate-{nm}.jpg',quality=q,optimize=True,progressive=True);continue
    Image.fromarray(np.flipud(tm(X))).save(f'{out}/westgate-{nm}.jpg',quality=q,optimize=True,progressive=True)
print('k',k,'m',m)
