#!/usr/bin/env python3
"""Standing letters as shapes (plain lettering, not the brands' own marks): each word is cut into flat
four-sided pieces in a 0..1 box.   python3 tools/susukino/words.py  ->  words.json (read by build.js)"""
import json, os
import numpy as np
from PIL import Image
import atlas
HERE=os.path.dirname(os.path.abspath(__file__))
def runs(row):                                    # edges where the line crosses the letter, with part pixels
    e=[]; on=row>127; k=np.flatnonzero(on[1:]!=on[:-1])
    for i in k: a,b=float(row[i]),float(row[i+1]); e.append(i+(127.5-a)/(b-a))
    return [(e[i],e[i+1]) for i in range(0,len(e)-1,2)]
def word(txt,font,n):
    m=np.asarray(atlas.glyphs(txt,font)).astype('f'); m=np.pad(m,2); H,W=m.shape; ys=np.linspace(2,H-3,n+1); out=[]; opened=[]
    for j in range(n):
        y0,y1=ys[j],ys[j+1]; A=runs(m[int(round(y0+.6))]); B=runs(m[int(round(y1-.6))]); C=runs(m[int(round((y0+y1)/2))])
        good=len(A)==len(B)==len(C) and all(min(a[1],b[1])>max(a[0],b[0]) for a,b in zip(A,B))
        P=[(a[0],a[1],b[0],b[1]) for a,b in zip(A,B)] if good else [(c[0],c[1],c[0],c[1]) for c in C]
        new=[]
        for p in P:                               # join with the piece above while the edges stay straight
            q=next((o for o in opened if abs(o[4]-p[0])<1.2 and abs(o[5]-p[1])<1.2 and abs((p[2]-p[0])-(o[4]-o[2])/o[6])<1.0 and abs((p[3]-p[1])-(o[5]-o[3])/o[6])<1.0),None)
            if q: opened.remove(q); q[1],q[4],q[5],q[6]=y1,p[2],p[3],q[6]+1; new.append(q)
            else: q=[y0,y1,p[0],p[1],p[2],p[3],1]; out.append(q); new.append(q)
        opened=new
    f=lambda v:round(float(v),4)
    return [[f(q[2]/W),f(q[3]/W),f(q[4]/W),f(q[5]/W),f(1-q[0]/H),f(1-q[1]/H)] for q in out]
J={'cocono':word('cocono','k',20),'SUSUKINO':word('SUSUKINO','b',14),'STREAM HOTEL':word('— STREAM — HOTEL —','s',16),'CASINO':word('CASINO','k',16)}
if __name__=='__main__':
    json.dump(J,open(HERE+'/words.json','w'),separators=(',',':')); print({k:len(v) for k,v in J.items()})
