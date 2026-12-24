# JR Sapporo West Gates: model + bake. Run with /tmp/bvenv/bin/python build.py OUT RES SAMPLES
import bpy, bmesh, sys, json, math, os
import numpy as np
OUT=sys.argv[1]; RES=int(sys.argv[2]); SAMP=int(sys.argv[3]); os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def B(p): return (p[0],-p[2],p[1])            # three (x,y,z) -> blender
MATS={}
def mat(name,col,emit=0,ecol=None,tex=None,tscale=1.0):
    if name in MATS: return MATS[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;bs=nt.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value=(*col,1);bs.inputs['Roughness'].default_value=0.6
    if tex:
        tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(tscale,tscale,tscale)
        im=nt.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(tex);im.projection='BOX';im.projection_blend=0.0
        nt.links.new(tc.outputs['Object'],mp.inputs['Vector']);nt.links.new(mp.outputs['Vector'],im.inputs['Vector'])
        nt.links.new(im.outputs['Color'],bs.inputs['Base Color'])
    if emit:
        bs.inputs['Emission Color'].default_value=(*(ecol or col),1);bs.inputs['Emission Strength'].default_value=emit
    MATS[name]=m;return m
GROUPS={'a':[],'f':[],'s':[]}
SIGNS=[]
def obj_from(bm,m,group):
    me=bpy.data.meshes.new('m');bm.to_mesh(me);bm.free();me.materials.append(m)
    o=bpy.data.objects.new('o',me);sc.collection.objects.link(o);GROUPS[group].append(o);return o
def quad(a,b,c,d,m,group='a'):
    bm=bmesh.new();vs=[bm.verts.new(B(p)) for p in (a,b,c,d)];bm.faces.new(vs);return obj_from(bm,m,group)
def hrect(x0,x1,z0,z1,y,m,down=False,group='a'):
    # horizontal rectangle; up-facing unless down
    if not down: return quad((x0,y,z1),(x1,y,z1),(x1,y,z0),(x0,y,z0),m,group)
    return quad((x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1),m,group)
def vrect_z(x,z0,z1,y0,y1,m,facing,group='a'):
    # wall in the plane x=const, facing +x (facing=1) or -x
    if facing>0: return quad((x,y0,z1),(x,y0,z0),(x,y1,z0),(x,y1,z1),m,group)
    return quad((x,y0,z0),(x,y0,z1),(x,y1,z1),(x,y1,z0),m,group)
def vrect_x(z,x0,x1,y0,y1,m,facing,group='a'):
    # wall in the plane z=const, facing +z (facing=1) or -z
    if facing>0: return quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),m,group)
    return quad((x1,y0,z),(x0,y0,z),(x0,y1,z),(x1,y1,z),m,group)
def box(cx,cy,cz,w,h,d,m,group='a',bevel=0,skip=()):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1.0)
    for v in bm.verts: v.co.x*=w;v.co.y*=d;v.co.z*=h
    if bevel: bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bevel,segments=2,affect='EDGES',profile=0.5)
    # drop faces by normal direction (three space names)
    dirs={'down':(0,0,-1),'up':(0,0,1),'+z':(0,-1,0),'-z':(0,1,0),'+x':(1,0,0),'-x':(-1,0,0)}
    kill=[f for f in bm.faces for s in skip if f.normal.dot(dirs[s])>0.99]
    bmesh.ops.delete(bm,geom=list(set(kill)),context='FACES')
    for v in bm.verts: v.co.x+=cx;v.co.y+=-cz;v.co.z+=cy
    return obj_from(bm,m,group)
def sign(name,cx,cy,cz,w,h,facing,col,emit=2.5):
    # facing: '+z' or '-z' ; placeholder emitter for the bake, crisp texture drawn in the page
    m=mat('sg_'+name,col,emit,col)
    x0,x1=cx-w/2,cx+w/2
    vrect_x(cz,x0,x1,cy-h/2,cy+h/2,m,1 if facing=='+z' else -1,'s')
    SIGNS.append({'id':name,'c':[cx,cy,cz],'w':w,'h':h,'f':facing})

# ---------- textures (albedo) ----------
from PIL import Image, ImageDraw
import random
def tile_img(path,base,grout,n=8,px=512,var=6,seed=1,band=None):
    random.seed(seed);im=Image.new('RGB',(px,px),base);d=ImageDraw.Draw(im);s=px//n
    for i in range(n):
        for j in range(n):
            v=random.randint(-var,var);c=tuple(max(0,min(255,b+v)) for b in base)
            d.rectangle([i*s+1,j*s+1,i*s+s-2,j*s+s-2],fill=c)
    for i in range(n+1):
        d.line([(i*s,0),(i*s,px)],fill=grout,width=2);d.line([(0,i*s),(px,i*s)],fill=grout,width=2)
    im.save(path)
os.makedirs('/tmp/wg/tex',exist_ok=True)
tile_img('/tmp/wg/tex/floor.png',(214,215,212),(176,178,178),n=8,var=5)
tile_img('/tmp/wg/tex/floor_c.png',(222,219,210),(180,176,166),n=8,var=6,seed=3)
tile_img('/tmp/wg/tex/dark.png',(62,65,70),(46,48,52),n=8,var=3,seed=5)
def steel_img(path):
    im=Image.new('RGB',(256,256));d=ImageDraw.Draw(im)
    for y in range(256):
        t=y/255.0;v=int(118+78*(1-t)**1.4)   # top of the texture is the top of the body (box projection)
        d.line([(0,y),(256,y)],fill=(v-6,v,v+6))
    random.seed(9)
    for i in range(40):
        x=random.randint(0,255);d.line([(x,0),(x,255)],fill=(200,206,212),width=1)
    im.save(path)
steel_img('/tmp/wg/tex/steel.png')
def slats(path):
    im=Image.new('RGB',(512,512),(206,198,184));d=ImageDraw.Draw(im)
    for y in range(0,512,32): d.rectangle([0,y+26,512,y+31],fill=(120,112,100))
    im.save(path)
slats('/tmp/wg/tex/slat.png')
def panels(path):
    im=Image.new('RGB',(512,512),(230,229,225));d=ImageDraw.Draw(im)
    for x in range(0,512,128): d.line([(x,0),(x,512)],fill=(190,190,186),width=3)
    d.line([(0,470),(512,470)],fill=(170,168,162),width=3);d.rectangle([0,490,512,512],fill=(120,118,114))
    im.save(path)
panels('/tmp/wg/tex/wall.png')

L=lambda r,g,b:(r/255.0,g/255.0,b/255.0)
lin=lambda c:tuple((x/12.92 if x<0.04045 else ((x+0.055)/1.055)**2.4) for x in c)
FLOOR=mat('floor',(1,1,1),tex='/tmp/wg/tex/floor.png',tscale=1/4.8)
FLOORC=mat('floorc',(1,1,1),tex='/tmp/wg/tex/floor_c.png',tscale=1/4.8)
DARK=mat('dark',(1,1,1),tex='/tmp/wg/tex/dark.png',tscale=1/4.8)
SLAT=mat('slat',(1,1,1),tex='/tmp/wg/tex/slat.png',tscale=1/2.0)
WALL=mat('wall',(1,1,1),tex='/tmp/wg/tex/wall.png',tscale=1/3.2)
WHITE=mat('white',lin(L(236,236,232)))
STEEL=mat('steel',(1,1,1),tex='/tmp/wg/tex/steel.png',tscale=1/1.0)
STEELP=mat('steelp',lin(L(168,174,180)))
NAVY=mat('navy',lin(L(58,74,98)))
GREEN=mat('green',lin(L(30,92,70)))
PLINTH=mat('plinth',lin(L(40,42,46)))
BLACK=mat('black',lin(L(22,22,24)))
GLASS=mat('glassd',lin(L(60,72,82)))
LIGHT=mat('light',(1,1,1),emit=4.2,ecol=(1,0.97,0.92))
LIGHTW=mat('lightw',(1,1,1),emit=3.2,ecol=(1,0.95,0.86))
YLW=mat('yellowtape',lin(L(214,178,40)))

W=7.5; H=3.0; HC=3.7          # paid-side half width, ceiling, coffer height
ZB=-12.0; ZF=14.0; WC=9.0      # back wall, far wall, concourse half width
# ---------- floors ----------
hrect(-W,W,ZB,-1.0,0,FLOOR,group='f')
hrect(-WC,WC,-1.0,1.1,0,DARK,group='f')
hrect(-WC,WC,1.1,ZF,0,FLOORC,group='f')
# tactile paving: warning line inside, a lane strip through the wide gate
hrect(-6.5,6.5,-1.75,-1.45,0.004,YLW,group='f')
# ---------- gates ----------
PITCH=0.86;CL=1.55;CW=0.26;CH=0.98;nL=12;k=nL//2
gx=[(j-k-0.5)*PITCH+(0.34 if j==nL else 0) for j in range(nL+1)]
for j,cx in enumerate(gx):
    box(cx,0.08,0,CW+0.02,0.16,CL+0.02,PLINTH,skip=('down',))
    box(cx,0.55,0,CW,0.78,CL,STEEL,bevel=0.035,skip=('down',))
    box(cx,0.66,0,CW+0.012,0.34,CL*0.62,GREEN,skip=('down','up'))
    box(cx,CH-0.02,0,CW+0.03,0.05,CL+0.03,NAVY,bevel=0.012)
    box(cx,CH+0.015,-0.1,CW-0.04,0.02,0.6,STEEL)
# glass fences to the walls
GF=mat('fence',lin(L(150,165,172)))
for a,b in ((gx[nL]+CW/2,W),(-W,gx[0]-CW/2)):
    box((a+b)/2,0.55,0,b-a,1.1,0.04,GF,skip=('down',))
    box((a+b)/2,1.12,0,b-a,0.05,0.07,STEEL)
# ---------- paid side walls, back wall ----------
vrect_z(W,ZB,-0.05,0,H,WALL,-1); vrect_z(-W,ZB,-0.05,0,H,WALL,1)
# stairs / escalator up to the platforms in the back wall: dark opening with steps glow
# stairs up to the platforms behind an opening in the back wall
SX=2.2
vrect_x(ZB,-W,-SX,0,H,WALL,1);vrect_x(ZB,SX,W,0,H,WALL,1);vrect_x(ZB,-SX,SX,2.6,H,WALL,1)
STEP=mat('step',lin(L(120,122,124)));NOSE=mat('nose',lin(L(205,176,60)))
for i in range(16):
    z=ZB-0.3*i;y=0.17*(i+1)
    box(0,y-0.085,z-0.15,2*SX,0.17,0.3,STEP,skip=('down',))
    box(0,y+0.004,z-0.02,2*SX,0.01,0.05,NOSE)
vrect_x(ZB-5,-SX,SX,0,5.6,WALL,1)
vrect_z(-SX,ZB-5,ZB,0,5.6,WALL,1);vrect_z(SX,ZB-5,ZB,0,5.6,WALL,-1)
hrect(-SX,SX,ZB-5,ZB,5.6,WHITE,down=True)
for z in (ZB-1.0,ZB-3.0): hrect(-1.6,1.6,z-0.12,z+0.12,5.59,LIGHT,down=True)
# posters on the paid-side walls (colour only)
for x,f in ((W-0.01,-1),(-W+0.01,1)):
    for z in (-9.0,-6.5):
        PM=mat('pst%d%d'%(f+1,int(-z)),[(0.85,0.55,0.35),(0.35,0.6,0.85),(0.8,0.4,0.55),(0.45,0.75,0.5)][(f+1)//2*2+(0 if z<-7 else 1)],1.4)
        vrect_z(x,z-0.55,z+0.55,0.9,2.4,PM,f)
# fare adjustment office on the walker's right (-x)
box(-W+0.85,1.25,-1.7,1.7,2.5,2.9,WHITE,skip=('down','-x'))
box(-W+1.71,1.45,-1.7,0.03,0.9,2.2,GLASS,skip=('down',))
box(-W+1.73,1.0,-1.7,0.12,0.05,2.2,STEEL)
# ticket-ish machines / ad column on the left (+x)
box(6.4,1.05,-1.9,0.55,2.1,0.55,BLACK,skip=('down',))
# ---------- ceilings ----------
ZC0,ZC1=-2.6,3.2            # coffer over the gate line
hrect(-W,W,ZB,ZC0,H,SLAT,down=True)
hrect(-WC,WC,ZC1,ZF,H,SLAT,down=True)
hrect(-WC,-6.2,ZC0,ZC1,H,SLAT,down=True); hrect(6.2,WC,ZC0,ZC1,H,SLAT,down=True)
# coffer sides
vrect_x(ZC0,-6.2,6.2,H,HC,WHITE,1); vrect_x(ZC1,-6.2,6.2,H,HC,WHITE,-1)
vrect_z(-6.2,ZC0,ZC1,H,HC,WHITE,1); vrect_z(6.2,ZC0,ZC1,H,HC,WHITE,-1)
hrect(-6.2,6.2,ZC0,ZC1,HC+0.01,WHITE,down=True)
# luminous panel grid in the coffer
nx,nz=12,6
for i in range(nx):
    for j in range(nz):
        x0=-6.2+0.12+i*(12.4/nx); z0=ZC0+0.12+j*((ZC1-ZC0)/nz)
        hrect(x0,x0+12.4/nx-0.12,z0,z0+(ZC1-ZC0)/nz-0.12,HC,LIGHT,down=True)
# line lights in the slat ceiling, paid side and concourse
for z in (-10.5,-8.0,-5.5,-3.5):
    for x in (-5.2,-1.8,1.8,5.2): hrect(x-1.3,x+1.3,z-0.09,z+0.09,H-0.01,LIGHTW,down=True)
for z in (4.6,7.2,9.8,12.4):
    for x in (-7.2,-3.6,0,3.6,7.2): hrect(x-1.3,x+1.3,z-0.09,z+0.09,H-0.01,LIGHTW,down=True)
# ---------- bulkhead + departure boards over the gate line ----------
box(0,H-0.12,0.15,12.4,0.24,0.5,BLACK,skip=('up',))
BW=2.15
for i,id in enumerate(['b0','b1','clk','b2','b3']):
    x=(i-2)*2.3; w=0.75 if id=='clk' else BW
    box(x,2.62,0.32,w,0.62,0.18,BLACK,skip=('up',))
    sign(id,x,2.62,0.415,w-0.06,0.56,'+z',(0.10,0.10,0.08),1.2)
    for rx in (x-w/2+0.15,x+w/2-0.15): box(rx,2.82+0.08,0.32,0.03,0.16,0.03,STEEL)
# yellow 西改札口 lightbox facing the walker
box(-0.9,2.3,-0.12,1.95,0.62,0.08,BLACK)
sign('west',-0.9,2.3,-0.165,1.9,0.58,'-z',lin(L(255,212,0)),3.0)
for rx in (-1.6,-0.2): box(rx,2.75,-0.12,0.03,0.3,0.03,STEELP)
# ---------- concourse ----------
vrect_z(WC,1.1,ZF,0,H,WALL,-1); vrect_z(-WC,1.1,ZF,0,H,WALL,1)
vrect_z(WC,-1.0,1.1,0,H,WALL,-1); vrect_z(-WC,-1.0,1.1,0,H,WALL,1)
vrect_x(-0.05,W,WC,0,H,WALL,1); vrect_x(-0.05,-WC,-W,0,H,WALL,1)
vrect_x(ZF,-WC,WC,0,H,WALL,-1)
# shopfronts on the far wall: lit glass, frames (no names)
for i,x in enumerate((-6.3,-2.1,2.1,6.3)):
    box(x,1.3,ZF-0.15,3.6,2.6,0.3,BLACK,skip=('+z','down'))
    sign('shop%d'%i,x,1.25,ZF-0.31,3.3,2.3,'-z',[(0.98,0.86,0.62),(0.80,0.92,0.98),(0.98,0.92,0.80),(0.86,0.96,0.86)][i],1.6)
    sign('shopsg%d'%i,x,2.72,ZF-0.31,3.4,0.32,'-z',(0.95,0.95,0.93),1.4)
# hanging signs in the concourse (read walking out)
for id,x,w,col in (('south',4.6,2.4,lin(L(212,20,28))),('north',-4.6,2.4,lin(L(212,20,28))),('band',0,5.6,lin(L(20,35,63)))):
    box(x,2.45,8.4,w+0.06,0.6,0.08,BLACK)
    sign(id,x,2.45,8.355,w,0.54,'-z',col,2.2)
    for rx in (x-w/2+0.25,x+w/2-0.25): box(rx,2.85,8.4,0.03,0.3,0.03,STEELP)
# Iran Karapte statue just outside the gates, a little to the left (Muse 12/11: 西改札口を出てやや左)
WOOD=mat('woodst',lin(L(196,150,96)));WOODD=mat('woodd',lin(L(140,100,62)));STONE=mat('stone',lin(L(70,68,66)))
def cyl(cx,cy,cz,r1,r2,h,m,n=20):
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r1,radius2=r2,depth=h)
    for v in bm.verts: v.co.x+=cx;v.co.y+=-cz;v.co.z+=cy
    return obj_from(bm,m,'a')
SXs,SZs=2.6,6.2
cyl(SXs,0.12,SZs,0.95,1.02,0.24,STONE,28);cyl(SXs,0.42,SZs,0.7,0.76,0.36,STONE,28)
cyl(SXs,1.35,SZs,0.36,0.26,1.5,WOOD);cyl(SXs,2.45,SZs,0.26,0.32,0.7,WOOD);cyl(SXs,2.98,SZs,0.19,0.19,0.36,WOOD,16)
cyl(SXs,3.2,SZs,0.22,0.19,0.1,WOODD,16)
for dx in (-0.3,0.3): cyl(SXs+dx,2.25,SZs+0.06,0.07,0.08,0.85,WOOD,10)
# square columns in the concourse
for x in (-6.0,6.0):
    for z in (4.0,9.0): box(x,H/2,z,0.75,H,0.75,WALL,skip=('down','up'))
# benches
for x in (-7.8,7.8):
    box(x,0.42,8.0,0.5,0.08,2.4,mat('wood',lin(L(176,138,94))))
    for dz in (-0.9,0.9): box(x,0.2,8.0+dz,0.42,0.4,0.08,PLINTH)

# ---------- world, bake ----------
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(0.55,0.55,0.55,1);w.node_tree.nodes['Background'].inputs[1].default_value=0.02
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=SAMP;sc.render.threads_mode='FIXED';sc.render.threads=4
sc.cycles.max_bounces=4;sc.cycles.diffuse_bounces=3
bk=sc.render.bake;bk.margin=4
def join(objs,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();o=bpy.context.view_layer.objects.active;o.name=name;return o
OA=join(GROUPS['a'],'A');OF=join(GROUPS['f'],'F');OS=join(GROUPS['s'],'S')
def unwrap(o,margin):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    me=o.data
    if not me.uv_layers: me.uv_layers.new(name='lm')
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=margin,area_weight=0.0,scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
unwrap(OA,0.004);unwrap(OF,0.002)
def bake(o,name,res):
    img=bpy.data.images.new(name,res,res,float_buffer=True)
    for m in o.data.materials:
        nt=m.node_tree;n=nt.nodes.get('BAKE') or nt.nodes.new('ShaderNodeTexImage');n.name='BAKE';n.image=img
        for x in nt.nodes:x.select=False
        n.select=True;nt.nodes.active=n
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.bake(type='COMBINED',pass_filter={'EMIT','DIRECT','INDIRECT','DIFFUSE'},margin=4,use_clear=True)
    a=np.array(img.pixels[:],dtype=np.float32).reshape(res,res,4)
    np.save(os.path.join(OUT,name+'.npy'),a[:,:,:3])
    sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_depth='8'
    img.save_render(os.path.join(OUT,name+'_cm.png'),scene=sc)

if os.environ.get('VIEW'):
    import mathutils
    for nm,pos,look in (('front',(0,1.6,-7.3),(0,1.2,0)),('back',(0,1.6,7),(0,2.0,-1))):
        cd=bpy.data.cameras.new(nm);cd.lens=18;co=bpy.data.objects.new(nm,cd);sc.collection.objects.link(co)
        co.location=B(pos);d=mathutils.Vector(B(look))-mathutils.Vector(B(pos));co.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
        sc.camera=co;sc.render.resolution_x=390;sc.render.resolution_y=500;sc.cycles.samples=24
        sc.render.filepath=OUT+'/view_'+nm+'.png';bpy.ops.render.render(write_still=True)
    sys.exit(0)
import time
t=time.time();bake(OA,'a',RES);print('bake A',time.time()-t,flush=True)
t=time.time();bake(OF,'f',RES);print('bake F',time.time()-t,flush=True)
# ---------- export (three coords) ----------
def export(o):
    me=o.data;me.calc_loop_triangles();uv=me.uv_layers[0].data
    verts={};P=[];U=[];I=[]
    for tri in me.loop_triangles:
        for li in tri.loops:
            vi=me.loops[li].vertex_index;co=me.vertices[vi].co;u=uv[li].uv
            key=(vi,round(u[0],5),round(u[1],5))
            if key not in verts:
                verts[key]=len(P);P.append((co.x,co.z,-co.y));U.append((u[0],u[1]))
            I.append(verts[key])
    return np.array(P,np.float32),np.array(U,np.float32),np.array(I,np.uint32)
meta={'signs':SIGNS,'groups':{}}
blob=b''
for nm,o in (('a',OA),('f',OF)):
    P,U,I=export(o)
    U16=np.clip(np.round(U*65535),0,65535).astype(np.uint16)
    it=np.uint16 if len(P)<65536 else np.uint32
    parts=[P.tobytes(),U16.tobytes(),I.astype(it).tobytes()]
    off=len(blob);meta['groups'][nm]={'off':off,'nv':len(P),'ni':len(I),'i32':it==np.uint32}
    for p in parts:
        blob+=p
        while len(blob)%4: blob+=b'\0'
    print(nm,len(P),'verts',len(I)//3,'tris')
open(os.path.join(OUT,'westgate.bin'),'wb').write(blob)
json.dump(meta,open(os.path.join(OUT,'meta.json'),'w'))
print('done')
