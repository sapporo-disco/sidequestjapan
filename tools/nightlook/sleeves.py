# where the sleeve signs hang: on the survey buildings only, wall position from the strip captures
# python3 tools/nightlook/sleeves.py CAPTUREDIR : prints the list for SNW.SLEEVE
import numpy as np,json,sys
rng=np.random.default_rng(5);O=[]
Z=dict(E=(-2,1,'b',[(101,121)]),W=(2,-1,'b',[(176,199)]),N=(-20,-1,'a',[(-118,-42)]),N5=(131,-1,'a',[(-119,-84),(-74,-38),(25,38),(64,78)]),S5=(132,1,'a',[(-113,-82),(-80,-36),(26,60),(64,86)]))
for k,(base,sg,ax,R) in Z.items():
    o=json.load(open(f'{sys.argv[1]}/{k}.json'));q=np.fromfile(f'{sys.argv[1]}/{k}.dist',np.uint8).reshape(o['py'],o['px'],4)[::-1];h=q[...,2]>0;d=o['near']+(q[...,0].astype(np.float32)*256+q[...,1])/65535*(o['far']-o['near'])
    if k in('W','S5'):d,h=d[:,::-1],h[:,::-1]
    for x0,x1 in R:
        x=x0+rng.uniform(1,4)
        while x<x1:
            i=int((x+(72 if ax=='b' else 128))*4);col=slice(max(0,i-3),i+4)
            y0=rng.uniform(4.9,6.2);H=rng.choice([2.6,3.6,5.2,7.4,9.5]);r=int((48-(y0+H))*4);r2=int((48-y0)*4)
            if r>0 and h[r:r2,col].mean()>.97:
                dd=np.median(d[r:r2,col])
                if np.abs(d[r:r2,col]-dd).max()<.6:
                    p=base+sg*dd;O.append([round(float(p if ax=='b' else x),2),round(float(x if ax=='b' else p),2),(0 if ax=='b' else 1),-sg,round(float(y0),1),round(float(H),1)])
            x+=rng.uniform(4.5,9.5)
print(json.dumps(O,separators=(',',':')))
