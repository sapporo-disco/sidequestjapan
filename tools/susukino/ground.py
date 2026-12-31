#!/usr/bin/env python3
"""face_ground.raw, face2_ground.raw (from build.js) -> dist/underground/susukino/ground.webp, ground2.webp: upper half sign light at night, lower half open sky.
face_mirror.raw, face2_mirror.raw -> mirror.webp, mirror2.webp: the fronts at night, for the wet street."""
import json, os
import numpy as np
from PIL import Image, ImageFilter
H=os.path.dirname(os.path.abspath(__file__)); O=H+'/../../dist/underground/susukino/'
for p,s in (('face',''),('face2','2')):
    g=json.load(open(f'{H}/{p}_ground.json')); A=np.frombuffer(open(f'{H}/{p}_ground.raw','rb').read(),'uint8').reshape(g['h'],g['w'],4)
    n=Image.fromarray(A[...,:3].copy()).filter(ImageFilter.GaussianBlur(.9)); k=Image.fromarray(np.repeat(A[...,3:],3,2).copy()).filter(ImageFilter.GaussianBlur(.7))
    I=Image.new('RGB',(g['w'],g['h']*2)); I.paste(n,(0,0)); I.paste(k,(0,g['h'])); I.save(f'{O}ground{s}.webp',quality=88)
    e=json.load(open(f'{H}/{p}_mirror.json')); Image.frombytes('RGB',(e['w'],e['h']),open(f'{H}/{p}_mirror.raw','rb').read()).resize((704,256),Image.BILINEAR).filter(ImageFilter.GaussianBlur(1)).save(f'{O}mirror{s}.webp',quality=84)
    for q in ('ground','mirror'):
        for x in ('raw','json'): os.remove(f'{H}/{p}_{q}.{x}')
