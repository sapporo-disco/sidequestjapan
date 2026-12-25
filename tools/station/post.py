# pack the cards of build.py into one atlas: python post.py DAYDIR NIGHTDIR OUTDIR [SIZE] [QUALITY]
import sys,json,os
import numpy as np
from PIL import Image,ImageFilter
D,N,OUT=sys.argv[1:4];SZ=int(sys.argv[4]) if len(sys.argv)>4 else 2048;Q=int(sys.argv[5]) if len(sys.argv)>5 else 78
os.makedirs(OUT,exist_ok=True);meta=json.load(open(D+'/meta.json'))
PAD=3
cards=[m for m in meta if m['n'] not in('ground','mirror') and not m['n'].startswith('ap')]  # ap* = Apia dome: drawn as real see-through glass by STN.dome()
def pack(cards,k):
    r=[]
    for m in cards: r.append((max(4,int(m['w']*k)),max(4,int(m['h']*k)),m))
    r.sort(key=lambda x:(-x[1],-x[0]));sky=[(0,0,SZ)]  # skyline
    pos={};top=0
    for w,h,m in r:
        W,H=w+2*PAD,h+2*PAD;best=None
        for i in range(len(sky)):
            x=sky[i][0]
            if x+W>SZ: continue
            y=0;j=i;rem=W
            while rem>0:
                if j>=len(sky): y=None;break
                y=max(y,sky[j][1]);rem-=sky[j][2];j+=1
            if y is None: continue
            if best is None or y+H<best[1]+H or (y==best[1] and x<best[0]): best=(x,y) if best is None or (y,x)<(best[1],best[0]) else best
        if best is None: return None,0
        x,y=best;pos[m['n']]=(x+PAD,y+PAD,w,h);top=max(top,y+H)
        ns=[]
        for sx,sy,sw in sky:
            a,b=sx,sx+sw
            if b<=x or a>=x+W: ns.append((sx,sy,sw));continue
            if a<x: ns.append((a,sy,x-a))
            if b>x+W: ns.append((x+W,sy,b-x-W))
        ns.append((x,y+H,W));ns.sort();sky=[]
        for q in ns:
            if sky and sky[-1][1]==q[1] and sky[-1][0]+sky[-1][2]==q[0]: sky[-1]=(sky[-1][0],q[1],sky[-1][2]+q[2])
            else: sky.append(q)
    return pos,top
k=1.0
while True:
    pos,top=pack(cards,k)
    if pos and top<=SZ: break
    k*=0.98
print('scale',round(k,3),'used',top)
for tag,src in(('day',D),('night',N)):
    A=Image.new('RGB',(SZ,SZ),(90,92,96) if tag=='day' else (16,18,26))
    for m in cards:
        x,y,w,h=pos[m['n']];fn=f"{src}/{m['n']}.png"
        if not os.path.exists(fn): print('missing',fn);continue
        im=Image.open(fn).convert('RGB').resize((w,h),Image.LANCZOS)
        a=np.pad(np.asarray(im),((PAD,PAD),(PAD,PAD),(0,0)),mode='edge');A.paste(Image.fromarray(a),(x-PAD,y-PAD))
    A.save(f'{OUT}/station-{tag}.webp',quality=Q,method=6);A.save(f'{OUT}/../atlas-{tag}.png') if os.environ.get('DBG') else None
P=[];U=[];I=[];NR=[]
for m in cards:
    x,y,w,h=pos[m['n']]
    for uv,ps in zip(m['polys'],m['pos']):
        b=len(P)//3
        for (u,v),(a,yy,s) in zip(uv,ps):
            P+= [round(a,2),round(yy,2),round(s,2)];U+=[round((x+0.5+u*(w-1))/SZ,5),round(1-(y+0.5+(1-v)*(h-1))/SZ,5)]
        for i in range(1,len(ps)-1): I+=[b,b+i,b+i+1]
def ex(n): m=[q for q in meta if q['n']==n][0];p=np.array(m['pos'][0]);return m
g=ex('ground');gp=np.array(g['pos'][0])
json.dump({'p':P,'u':U,'i':I,'ground':[gp[:,0].min(),gp[:,0].max(),gp[:,2].min(),gp[:,2].max()],'mirror':[-20,148,0,50,-1370]},open(OUT+'/station.json','w'),separators=(',',':'))
# ground: day = how much darker than open ground (grey), night = light added by the building
gd=np.asarray(Image.open(D+'/ground.png').convert('L')).astype(float);ref=np.percentile(gd,80)
gd=np.clip(gd/ref,0,1)
gn=np.asarray(Image.open(N+'/ground.png').convert('RGB')).astype(float);base=np.percentile(gn.reshape(-1,3),6,axis=0)
gn=np.clip(gn-base,0,255)
H,W=gd.shape;fx=np.minimum(1,np.minimum(np.arange(W),np.arange(W)[::-1])/40.0);fy=np.minimum(1,np.arange(H)[::-1]/40.0)
fade=(fx[None,:]*fy[:,None]);gd=1-(1-gd)*fade;gn=gn*fade[...,None]
Image.fromarray((gd*255).astype(np.uint8)).convert('RGB').save(OUT+'/ground-day.webp',quality=70,method=6)
Image.fromarray(gn.astype(np.uint8)).save(OUT+'/ground-night.webp',quality=75,method=6)
# the mirror plane cuts the east block and the pylon open: put their own fronts there
mr=Image.open(N+'/mirror.png').convert('RGB').resize((1024,256),Image.LANCZOS)
for n,a0,a1,h in(('ebS',128.5,148,46),('pyS',127.6,137.2,49)):
    x0,x1=round((a0+20)/168*1024),round((a1+20)/168*1024);y0=round((1-h/50)*256)
    mr.paste(Image.open(N+'/'+n+'.png').convert('RGB').resize((x1-x0,256-y0),Image.LANCZOS),(x0,y0))
mr.save(OUT+'/mirror-night.webp',quality=70,method=6)
for f in sorted(os.listdir(OUT)): print(f,os.path.getsize(OUT+'/'+f)//1024,'KB')
print('verts',len(P)//3,'tris',len(I)//3)
