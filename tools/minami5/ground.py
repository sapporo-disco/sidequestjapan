#!/usr/bin/env python3
"""ground.raw (from build.js) -> dist/underground/minami5/ground.webp: upper half light of the signs at night, lower half open sky."""
import json, os
import numpy as np
from PIL import Image, ImageFilter
H=os.path.dirname(os.path.abspath(__file__)); G=json.load(open(H+'/ground.json'))
A=np.frombuffer(open(H+'/ground.raw','rb').read(),'uint8').reshape(G['h'],G['w'],4)
n=Image.fromarray(A[...,:3].copy()).filter(ImageFilter.GaussianBlur(.9)); k=Image.fromarray(np.repeat(A[...,3:],3,2).copy()).filter(ImageFilter.GaussianBlur(.7))
O=Image.new('RGB',(G['w'],G['h']*2)); O.paste(n,(0,0)); O.paste(k,(0,G['h'])); O.save(H+'/../../dist/underground/minami5/ground.webp',quality=88)
os.remove(H+'/ground.raw'); os.remove(H+'/ground.json')
