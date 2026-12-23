# PLATEAU underground mall triangles (decode.js output) -> outline.json in the local frame.
#   python3 to_local.py tris.json outline.json      (needs shapely)
import json,math,sys
from shapely.geometry import Polygon
from shapely.ops import unary_union
TH=0.184;CO=math.cos(TH);SI=math.sin(TH)           # same as UG_TH / UG_TX / UG_TZ in underground.js
TX=110.5-(100*CO+380.5*SI);TZ=380.5-(-100*SI+380.5*CO)
def inv(X,Z):                                       # world -> local (inverse of ugW)
  dx=X-TX;dz=Z-TZ;return (dx*CO-dz*SI,dx*SI+dz*CO)
T=json.load(open(sys.argv[1]))
ps=[]
for t in T:
  if t['t']=='bldg:GroundSurface':
    p=Polygon([inv(v[0],v[2]) for v in t['v']])
    if p.area>1e-4: ps.append(p.buffer(0.02))
U=unary_union(ps).buffer(-0.02).simplify(0.35,preserve_topology=True)
rings=[]
for p in [q for q in getattr(U,'geoms',[U]) if q.area>15]:
  rings.append([[round(x,1),round(z,1)] for x,z in list(p.exterior.coords)[:-1]])
  for i in p.interiors:
    if Polygon(i).area>4: rings.append([[round(x,1),round(z,1)] for x,z in list(i.coords)[:-1]])
json.dump(rings,open(sys.argv[2],'w'),separators=(',',':'))
print(len(rings),'rings')
