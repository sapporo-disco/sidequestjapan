#!/usr/bin/env python3
# After post.py: faces the bake left pure black (light never reached them: the foot of Daimaru's west wall and the low
# canopy south of it stood behind something in the bake that the page does not draw). 2026-12-27.
#  - Daimaru west wall, 0-10.5 m: the floors above are repeated down to the ground
#  - any other large black patch: lifted to a dark blue grey, so nothing is a hole
# python3 tools/station/patch_black.py dist/underground/station   (needs pillow, numpy)
import json,sys,numpy as np
from PIL import Image,ImageFilter as IF
D=sys.argv[1];d=json.load(open(D+'/station.json'));P=np.array(d['p']).reshape(-1,3);U=np.array(d['u']).reshape(-1,2);I=np.array(d['i']).reshape(-1,3)
im={k:np.asarray(Image.open(f'{D}/station-{k}.webp').convert('RGB')).astype(np.int16).copy() for k in('day','night')}
H,W=im['day'].shape[:2];dark=im['day'].max(2)<16
m=Image.fromarray((dark*255).astype(np.uint8)).filter(IF.MinFilter(17)).filter(IF.MaxFilter(17)).filter(IF.MaxFilter(5));big=(np.asarray(m)>0)&dark
print('black pixels',int(dark.sum()),'in large patches',int(big.sum()))
# the west wall: the two triangles with a=-107
for t in range(0,len(I),1):
    p=P[I[t]]
    if np.ptp(p[:,0])<.01 and abs(p[0,0]+107)<.1 and p[:,1].min()<.1 and p[:,1].max()>49:
        u=U[I[t]];A=np.c_[u,np.ones(3)];hy=np.linalg.solve(A,p[:,1]);hs=np.linalg.solve(A,p[:,2])  # height and place along the wall as functions of uv
        assert abs(hy[0])<.01*abs(hy[1]),hy
        u0,u1=u[:,0].min(),u[:,0].max();x0,x1=int(np.floor(u0*W)),int(np.ceil(u1*W));px=lambda y:int(round((1-(y-hy[2]-hy[0]*u0)/hy[1])*H))
        y0,y1,y2=px(0),px(10.6),px(21.2);print('west wall columns',x0,x1,'rows',y2,y1,y0);n=y0-y1
        for k in im:im[k][y1:y0,x0:x1]=np.clip(im[k][y1-n:y1,x0:x1]*(0.86 if k=='day' else 1),0,255)
        big[y1:y0,x0:x1]=False;break
im['day'][big]=[74,82,94];im['night'][big&(im['night'].max(2)<16)]=[22,26,36]
q={'day':82,'night':82}
for k in im:Image.fromarray(im[k].astype(np.uint8)).save(f'{D}/station-{k}.webp',quality=q[k],method=6)
