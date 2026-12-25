# Shared kit for the subway ticket-gate rooms (Blender bpy, Cycles bake).
# Coordinates are the page's gate scene: gate line z=0, out = +z, floor y=0,
# the walker's right is -x. See README.md.
import bpy, bmesh, math, json, os
import numpy as np
sc=None; MATS={}; GROUPS={}; SIGNS=[]; LIGHTS=0
MEAN=0.8            # mean value of every detail tile (page multiplies tile*light/MEAN)
def B(p): return (p[0],-p[2],p[1])
def lin(r,g,b):
    f=lambda x:(x/12.92 if x<0.04045 else ((x+0.055)/1.055)**2.4)
    return (f(r/255.0),f(g/255.0),f(b/255.0))
def reset():
    global sc
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
    MATS.clear(); SIGNS.clear(); GROUPS.clear(); GROUPS.update({'a':[],'m':[],'f':[],'s':[]})
def mat(name,col,tile=None,ts=1.0,emit=0,metal=0,rough=0.6):
    if name in MATS: return MATS[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;bs=m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value=(*col,1);bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
    if emit: bs.inputs['Emission Color'].default_value=(*col,1);bs.inputs['Emission Strength'].default_value=emit
    m['tile']=tile or '';m['ts']=ts
    MATS[name]=m;return m
def _obj(bm,m,g):
    me=bpy.data.meshes.new('m');bm.to_mesh(me);bm.free();me.materials.append(m)
    o=bpy.data.objects.new('o',me);sc.collection.objects.link(o);GROUPS[g].append(o);return o
def quad(a,b,c,d,m,g='a',cut=0):
    bm=bmesh.new();vs=[bm.verts.new(B(p)) for p in (a,b,c,d)];bm.faces.new(vs)
    return _obj(bm,m,g)
def floor(x0,x1,z0,z1,m,y=0): return quad((x0,y,z1),(x1,y,z1),(x1,y,z0),(x0,y,z0),m,'f')
def ceil(x0,x1,z0,z1,y,m): return quad((x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1),m)
def wx(x,z0,z1,y0,y1,m,facing,g='a'):   # wall in the plane x=const, facing +x or -x
    if facing>0: return quad((x,y0,z1),(x,y0,z0),(x,y1,z0),(x,y1,z1),m,g)
    return quad((x,y0,z0),(x,y0,z1),(x,y1,z1),(x,y1,z0),m,g)
def wz(z,x0,x1,y0,y1,m,facing,g='a'):   # wall in the plane z=const, facing +z or -z
    if facing>0: return quad((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),m,g)
    return quad((x1,y0,z),(x0,y0,z),(x0,y1,z),(x1,y1,z),m,g)
def box(cx,cy,cz,w,h,d,m,g='a',bevel=0,skip=('down',),rx=0):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1.0)
    for v in bm.verts: v.co.x*=w;v.co.y*=d;v.co.z*=h
    dirs={'down':(0,0,-1),'up':(0,0,1),'+z':(0,-1,0),'-z':(0,1,0),'+x':(1,0,0),'-x':(-1,0,0)}
    if bevel: bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bevel,segments=2,affect='EDGES',profile=0.5)
    bm.normal_update()
    import mathutils
    kill=[f for f in bm.faces for s in skip if f.normal.dot(mathutils.Vector(dirs[s]))>0.99]
    if kill: bmesh.ops.delete(bm,geom=list(set(kill)),context='FACES')
    if rx: bmesh.ops.rotate(bm,verts=bm.verts,cent=(0,0,0),matrix=mathutils.Matrix.Rotation(rx,3,'X'))
    for v in bm.verts: v.co.x+=cx;v.co.y+=-cz;v.co.z+=cy
    return _obj(bm,m,g)
def cyl(cx,y0,cz,r,h,m,g='a',n=20,cap=False,flute=0):
    bm=bmesh.new();N=n*2 if flute else n;ring=[]
    for i in range(N):
        a=2*math.pi*i/N;rr=r-(flute if i%2 else 0)
        ring.append((cx+rr*math.cos(a),cz+rr*math.sin(a)))
    lo=[bm.verts.new((x,-z,y0)) for x,z in ring];hi=[bm.verts.new((x,-z,y0+h)) for x,z in ring]
    for i in range(N):
        j=(i+1)%N;bm.faces.new((lo[j],lo[i],hi[i],hi[j]))
    if cap: bm.faces.new(list(reversed(hi)))
    bm.normal_update()
    # normals must point away from the axis
    f=next(iter(bm.faces));c=f.calc_center_median()
    if (c.x-cx)*f.normal.x+(c.y+cz)*f.normal.y<0: bmesh.ops.reverse_faces(bm,faces=list(bm.faces))
    o=_obj(bm,m,g)
    if not flute:
        for p in o.data.polygons:p.use_smooth=True
    return o
def tube(p,q,r,m,g='a',n=8):
    import mathutils
    P=mathutils.Vector(B(p));Q=mathutils.Vector(B(q));d=Q-P;bm=bmesh.new()
    bmesh.ops.create_cone(bm,cap_ends=False,segments=n,radius1=r,radius2=r,depth=d.length)
    M=mathutils.Matrix.Translation((P+Q)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4()
    bmesh.ops.transform(bm,matrix=M,verts=bm.verts);o=_obj(bm,m,g)
    for f in o.data.polygons:f.use_smooth=True
    return o
def prism(prof,x0,x1,m,g='m',ends=True):
    """profile [(z,y)...] going round, extruded along x"""
    bm=bmesh.new();A=[bm.verts.new((x0,-z,y)) for z,y in prof];C=[bm.verts.new((x1,-z,y)) for z,y in prof];n=len(prof)
    for i in range(n):
        j=(i+1)%n;bm.faces.new((A[i],A[j],C[j],C[i]))
    if ends: bm.faces.new(list(reversed(A)));bm.faces.new(C)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);return _obj(bm,m,g)
def sign(k,cx,cy,cz,w,h,facing,col,emit=1.6,d=None,depth=0,frame=None):
    """crisp sign drawn by the page (kind k, data d); an emitter of the same colour lights the bake"""
    m=mat('sg%d'%len(SIGNS),col,emit=emit)
    if depth:
        fr=frame or mat('signbox',lin(20,21,24))
        if facing in('+z','-z'): box(cx,cy,cz+(-1 if facing=='+z' else 1)*(depth/2+0.004),w+0.05,h+0.05,depth,fr,skip=())
        else: box(cx+(-1 if facing=='+x' else 1)*(depth/2+0.004),cy,cz,depth,h+0.05,w+0.05,fr,skip=())
    if facing in('+z','-z'): wz(cz,cx-w/2,cx+w/2,cy-h/2,cy+h/2,m,1 if facing=='+z' else -1,'s')
    else: wx(cx,cz-w/2,cz+w/2,cy-h/2,cy+h/2,m,1 if facing=='+x' else -1,'s')
    SIGNS.append({'k':k,'c':[round(cx,3),round(cy,3),round(cz,3)],'w':w,'h':h,'f':facing,'d':d or {}})
def spot(x,y,z,power,angle=115,blend=0.7,col=(1,0.86,0.68),r=0.06):
    global LIGHTS
    l=bpy.data.lights.new('sp','SPOT');l.energy=power;l.spot_size=math.radians(angle);l.spot_blend=blend;l.color=col;l.shadow_soft_size=r
    o=bpy.data.objects.new('sp',l);sc.collection.objects.link(o);o.location=B((x,y,z));LIGHTS+=1
def fill(z0,z1,half,power,y=0.03,down=False):
    # soft light thrown up at the ceiling (stands in for the light the real glossy floor sends back)
    l=bpy.data.lights.new('fill','AREA');l.shape='RECTANGLE';l.size=2*half;l.size_y=z1-z0;l.energy=power*2*half*(z1-z0);l.color=(1,0.97,0.92)
    o=bpy.data.objects.new('fill',l);sc.collection.objects.link(o);o.location=B((0,y,(z0+z1)/2));o.rotation_euler=(0 if down else math.pi,0,0)
def wash(z,facing,half,power,y=1.5,h=2.2):
    # soft light on the upright faces the walker looks at (far walls, columns)
    l=bpy.data.lights.new('wash','AREA');l.shape='RECTANGLE';l.size=2*half;l.size_y=h;l.energy=power*2*half*h;l.color=(1,0.97,0.92)
    o=bpy.data.objects.new('wash',l);sc.collection.objects.link(o);o.location=B((0,y,z));o.rotation_euler=(math.pi/2 if facing<0 else -math.pi/2,0,0)
def panel_light(x,z,w,d,y,m):   # recessed fluorescent panel in the ceiling plane
    ceil(x-w/2,x+w/2,z-d/2,z+d/2,y-0.012,m)

# ---------- Sapporo subway gate machine (owner's photos): stainless body,
# red / navy end faces, black sloping top with a steel rim, yellow sticker,
# orange touch reader, pinkish guard on the side ----------
def machine_mats():
    return dict(st=mat('mst',(0.33,0.33,0.325),metal=1,rough=0.42),st2=mat('mst2',(0.34,0.34,0.335),metal=1,rough=0.30),
      gap=mat('mgap',lin(38,38,40)),blk=mat('mblk',lin(24,25,28),rough=0.25),red=mat('mred',lin(214,22,58),rough=0.4),
      navy=mat('mnavy',lin(20,26,50),rough=0.4),ylw=mat('mylw',lin(250,214,30)),org=mat('morg',lin(240,112,50)),
      pink=mat('mpink',lin(236,158,152)),wht=mat('mwht',lin(235,235,235)))
CL,CW=1.66,0.235
def machine(cx,pat_in='rn',pat_out='nr',org=0):
    """pat_in: colours of the end that faces the paid side (-z), from the walker's left to right"""
    M=machine_mats();h=CL/2-0.03
    box(cx,0.035,0,CW+0.03,0.07,CL+0.02,M['blk'],'m')
    box(cx,0.47,0,CW,0.78,2*h-0.10,M['st'],'m',bevel=0.012)
    # access door seams and a kick line on both sides
    for s in (-1,1):
        X=cx+s*(CW/2+0.001)
        for z in (-0.30,0.30): wx(X,z-0.004,z+0.004,0.14,0.80,M['gap'],s,'m')
        wx(X,-h+0.08,h-0.08,0.795,0.805,M['gap'],s,'m')
        wx(X,-0.12,-0.04,0.44,0.47,M['gap'],s,'m')
        box(cx+s*(CW/2+0.008),0.67,s*(h-0.24),0.018,0.17,0.17,M['pink'],'m',bevel=0.004)
    # sloping black top in a steel rim
    prism([(-h-0.02,0.85),(-h-0.02,0.885),(-h+0.27,1.0),(h-0.27,1.0),(h+0.02,0.885),(h+0.02,0.85)],cx-CW/2-0.012,cx+CW/2+0.012,M['st2'])
    prism([(-h+0.06,0.90),(-h+0.27,1.012),(h-0.27,1.012),(h-0.06,0.90)],cx-CW/2+0.025,cx+CW/2-0.025,M['blk'])
    # end faces: two colours side by side, with the step below the reader
    for s,pat in ((-1,pat_in),(1,pat_out)):
        pf=[(s*(h-0.055),0.07),(s*(h-0.01),0.07),(s*(h-0.01),0.42),(s*(h+0.05),0.56),(s*(h+0.05),0.80),(s*(h+0.02),0.865),(s*(h-0.055),0.865)]
        L,R=(cx,cx+CW/2+0.004),(cx-CW/2-0.004,cx)      # walker's left is +x
        if s>0: L,R=R,L                                 # seen from outside
        for (a,b),c in ((L,pat[0]),(R,pat[1])): prism(pf,a,b,M['red'] if c=='r' else M['navy'])
        # yellow sticker under the top edge, white notice below the lamp
        sx=cx+(-0.055 if s<0 else 0.055)
        wz(s*(h+0.0525),sx-0.034,sx+0.034,0.66,0.78,M['ylw'],s,'m')
        wz(s*(h-0.0075),sx-0.03,sx+0.03,0.30,0.38,M['wht'],s,'m')
    if org: box(cx+0.05,1.03,-h+0.30,0.075,0.018,0.17,M['org'],'m',bevel=0.004,skip=(),rx=0.25)
def fence(x0,x1,z=0.0,h=1.05,step=0.11,along='x'):
    S=mat('rail',(0.66,0.66,0.64),metal=1,rough=0.3)
    p=(lambda t,y:(t,y,z)) if along=='x' else (lambda t,y:(z,y,t))
    for y in (h,0.12): tube(p(x0,y),p(x1,y),0.022 if y==h else 0.014,S,'m')
    n=max(1,int(round((x1-x0)/step)))
    for i in range(n+1):
        t=x0+(x1-x0)*i/n;end=i in(0,n);tube(p(t,0),p(t,h),0.024 if end else 0.0085,S,'m',n=8 if end else 5)
def frame_board(k,cx,cy,cz,w,h,facing,col,emit=0.9,d=None):
    sign(k,cx,cy,cz,w,h,facing,col,emit,d,depth=0.05,frame=mat('frame',(0.45,0.45,0.44),metal=1,rough=0.35))

# ---------- bake + export ----------
def join(objs,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    if len(objs)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active;o.name=name;return o
def unwrap(o,margin):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    if not o.data.uv_layers:o.data.uv_layers.new(name='lm')
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=margin,area_weight=0.0,scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
def finish(OUT,res,samp,cam=(0,1.62,-3.6),world=0.03,key=0.4,bounces=5,look='AgX - High Contrast'):
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background']
    bg.inputs[0].default_value=(0.6,0.6,0.62,1);bg.inputs[1].default_value=world
    sc.render.engine='CYCLES';cy=sc.cycles;cy.device='CPU';cy.samples=samp;cy.max_bounces=bounces;cy.diffuse_bounces=bounces;cy.glossy_bounces=2
    cy.sample_clamp_indirect=4;cy.caustics_reflective=False;cy.caustics_refractive=False;cy.use_light_tree=True
    sc.view_settings.look=look
    cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);sc.collection.objects.link(co);co.location=B(cam);sc.camera=co
    O={k:join(v,k.upper()) for k,v in GROUPS.items() if v}
    unwrap(O['a'],0.003);unwrap(O['m'],0.002);unwrap(O['f'],0.004)
    os.makedirs(OUT,exist_ok=True);import time;IM={}
    for k,r in (('a',res[0]),('m',res[1]),('f',res[2])):
        t=time.time();o=O[k];img=bpy.data.images.new(k,r,r,float_buffer=True)
        for m in o.data.materials:
            nt=m.node_tree;n=nt.nodes.get('BAKE') or nt.nodes.new('ShaderNodeTexImage');n.name='BAKE';n.image=img
            for x in nt.nodes:x.select=False
            n.select=True;nt.nodes.active=n
        bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
        bk=sc.render.bake;bk.margin=6;bk.view_from='ACTIVE_CAMERA' if k!='f' else 'ABOVE_SURFACE'
        pf={'EMIT','DIRECT','INDIRECT','DIFFUSE'}|({'GLOSSY'} if k!='f' else set())
        bpy.ops.object.bake(type='COMBINED',pass_filter=pf,margin=6,use_clear=True)
        a=np.array(img.pixels[:],dtype=np.float32).reshape(r,r,4)[:,:,:3];np.save(OUT+'/'+k+'.npy',a)
        IM[k]=img;print('bake',k,r,round(time.time()-t),'s',flush=True)
    # one exposure for the room, set from the floor
    f=np.load(OUT+'/f.npy');l=f@np.array([.2126,.7152,.0722]);ev=math.log2(key/np.percentile(l[l>1e-4],60));sc.view_settings.exposure=ev;print('exposure',round(ev,2))
    sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_depth='16'
    for k,img in IM.items(): img.save_render(OUT+'/'+k+'_cm.png',scene=sc)
    meta={'signs':SIGNS,'groups':{}};blob=b''
    for k in ('a','m','f'):
        o=O[k];me=o.data;me.calc_loop_triangles();uv=me.uv_layers[0].data;sub={}
        for tri in me.loop_triangles:
            m=me.materials[tri.material_index];key=m['tile'];ts=m['ts']
            S=sub.setdefault(key,{'v':{},'P':[],'T':[],'L':[],'I':[]});nr=me.polygons[tri.polygon_index].normal;ax=max(range(3),key=lambda i:abs(nr[i]))
            for li in tri.loops:
                vi=me.loops[li].vertex_index;c=me.vertices[vi].co;u=uv[li].uv;kk=(vi,round(u[0],5),round(u[1],5),ax)
                if kk not in S['v']:
                    S['v'][kk]=len(S['P']);S['P'].append((c.x,c.z,-c.y));S['L'].append((u[0],u[1]))
                    S['T'].append(((c.x,-c.y) if ax==2 else (-c.y,c.z) if ax==0 else (c.x,c.z)))
                    S['T'][-1]=(S['T'][-1][0]/ts,S['T'][-1][1]/ts)
                S['I'].append(S['v'][kk])
        out=[]
        for key,S in sub.items():
            P=np.array(S['P'],np.float32);L=np.clip(np.round(np.array(S['L'])*65535),0,65535).astype(np.uint16);T=np.array(S['T'],np.float32)
            big=len(P)>65535;I=np.array(S['I'],np.uint32 if big else np.uint16);g={'t':key,'o':len(blob),'nv':len(P),'ni':len(I)}
            for p in ([P,L]+([T] if key else [])+[I]):
                blob+=p.tobytes()
                while len(blob)%4:blob+=b'\0'
            assert not big;out.append(g)
        meta['groups'][k]=out;print(k,sum(g['nv'] for g in out),'v',sum(g['ni'] for g in out)//3,'tri',[g['t'] for g in out])
    open(OUT+'/gate.bin','wb').write(blob);return meta
