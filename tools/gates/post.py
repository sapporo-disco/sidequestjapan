# python post.py BAKED_DIR DEST_DIR : tone-mapped bakes -> webp, plus the geometry and sign list
import sys,shutil,os
import numpy as np
from PIL import Image
try: import cv2
except ImportError: cv2=None
src,dst=sys.argv[1:3];os.makedirs(dst,exist_ok=True);tot=0
for k in 'amf':
    im=Image.open(f'{src}/{k}_cm.png').convert('RGB');a=np.array(im)
    if cv2 is not None and a.shape[0]>=1024: a=cv2.fastNlMeansDenoisingColored(a,None,3,4,5,13)
    if k=='m':   # the tone curve turns the machines' red end faces pure red; the real ones are a pinkish crimson
        x=a.astype(np.float32);r=x[...,0:1];w=np.clip((0.34*r-np.maximum(x[...,1:2],x[...,2:3]))/(0.12*r+1),0,1)*np.clip((r-50)/60,0,1)
        x=x*(1-w)+w*np.concatenate([np.minimum(255,r*1.06),r*0.20,r*0.36],2);a=np.clip(x+.5,0,255).astype(np.uint8)
    Image.fromarray(a).save(f'{dst}/{k}.webp',quality=84,method=6);tot+=os.path.getsize(f'{dst}/{k}.webp')
for f in('gate.bin','gate.json'):shutil.copy(f'{src}/{f}',f'{dst}/{f}');tot+=os.path.getsize(f'{dst}/{f}')
print(os.path.basename(dst),round(tot/1024),'KB')
