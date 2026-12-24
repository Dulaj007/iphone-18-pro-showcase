# High detail phone. 1 unit = 100 mm, back of the phone looks to +Y.
from studio import *;import bmesh
K=.01
LENSES={'tele':(24.9,67.5),'wide':(24.9,48.25),'main':(7.3,57.87)}
def mesh(name,verts,faces,m,parent=None,smooth=True,angle=35):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(c*K for c in v) for v in verts],[],faces);o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    me.materials.append(m);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-7);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    if smooth:
        for p in me.polygons:p.use_smooth=True
        me.set_sharp_from_angle(angle=math.radians(angle))
    o.parent=parent;return o
def lathe(name,prof,m,parent=None,seg=192,closed=True,angle=35):
    """prof: (radius, y) points in mm, turned around the Y axis"""
    V=[];F=[];n=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,y in prof:V.append((r*math.cos(a),y,r*math.sin(a)))
    for i in range(seg):
        j=(i+1)%seg
        for k in range(n if closed else n-1):
            l=(k+1)%n;f=[i*n+k,i*n+l,j*n+l,j*n+k]
            F.append(f)
    return mesh(name,V,F,m,parent,angle=angle)
LENS_N=24
def lens_profile(r,sag1,sag2,edge,y=0,n=None):
    """Lens element: front bulge sag1, rear bulge sag2 (negative is hollow), rim thickness edge"""
    n=n or LENS_N
    p=[(r*i/n,y+edge/2+sag1*(1-(i/n)**2)) for i in range(n+1)]
    q=[(r*i/n,y-edge/2-sag2*(1-(i/n)**2)) for i in range(n,-1,-1)]
    return [(max(a,0.0001),b) for a,b in p+q]
def bevel(o,w,seg=3):
    b=o.modifiers.new('b','BEVEL');b.width=w*K;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=.6;return o
def box(name,size,loc,m,parent,bv=.15,seg=3):
    x,y,z=[v/2 for v in size];V=[(a*x+loc[0],b*y+loc[1],c*z+loc[2]) for a in(-1,1) for b in(-1,1) for c in(-1,1)]
    F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)];o=mesh(name,V,F,m,parent,smooth=False)
    if bv:
        bevel(o,bv,seg)
        for p in o.data.polygons:p.use_smooth=True
        o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def rrect(name,w,h,r,t,loc,m,parent,seg=16,bv=.05):
    """Rounded plate in the XZ plane with thickness t along Y"""
    pts=[]
    for cx,cz,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(seg+1):
            a=math.radians(a0+90*i/seg);pts.append((cx+r*math.cos(a),cz+r*math.sin(a)))
    n=len(pts);V=[(x+loc[0],loc[1]+t/2,z+loc[2]) for x,z in pts]+[(x+loc[0],loc[1]-t/2,z+loc[2]) for x,z in pts]
    F=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    o=mesh(name,V,F,m,parent,angle=30)
    if bv:bevel(o,bv,3)
    return o
def glass(name,film=380,filmior=1.9,tint=(1,1,1,1),ior=1.5):
    m=mat(name,tint,0,0,Transmission_Weight=1,IOR=ior);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Thin Film Thickness'].default_value=film;b.inputs['Thin Film IOR'].default_value=filmior;return m
M={}
TILT=.045
def materials(fin):
    body,back,glow=FIN[fin];B=lin(body);M.clear()
    M['body']=mat('body',B,1,.36);noise_bump(M['body'],900,.12)
    M['ring']=mat('ring',B,1,.2)
    M['back']=mat('back',lin(back),.25,.42,Coat_Weight=.55,Coat_Roughness=.22)
    M['logo']=mat('logo',B,1,.12)
    M['ant']=mat('ant',tuple(x*.8 for x in lin(back)[:3])+(1,),.1,.5)
    M['black']=mat('blk',(.004,.004,.005,1),.2,.32,Coat_Weight=.4,Coat_Roughness=.15)
    M['matte']=mat('matte',(.006,.006,.007,1),0,.6)
    M['anod']=mat('anod',(.018,.018,.021,1),.9,.34);noise_bump(M['anod'],1500,.1)
    M['steel']=mat('steel',(.62,.63,.66,1),1,.22)
    M['gold']=mat('gold',(.95,.62,.24,1),1,.24)
    M['copper']=mat('copper',(.9,.42,.2,1),1,.26)
    M['cover']=glass('cover',95,1.38,(1,1,1,1),1.5)
    M['g1']=glass('g1',330,1.95);M['g2']=glass('g2',250,2.0);M['g3']=glass('g3',430,1.9)
    M['blade']=mat('blade',(.05,.052,.06,1),1,.33,Anisotropic=.6)
    M['flash']=mat('flash',(1,.93,.78,1),0,.35,Transmission_Weight=.35,Emission_Color=(1,.9,.7,1),Emission_Strength=.15)
    M['screen']=mat('screen',(.003,.003,.004,1),0,.04,Coat_Weight=1)
    M['flex']=mat('flex',(.32,.13,.03,1),.1,.4,Coat_Weight=.6)
    s=mat('sensor',(.02,.05,.06,1),.9,.12);b=s.node_tree.nodes['Principled BSDF'];b.inputs['Thin Film Thickness'].default_value=520;b.inputs['Thin Film IOR'].default_value=1.8;M['sensor']=s
    return M
def iris(parent,opening=2.0,rout=5.0,y=0,n=6):
    """Six curved blades. The slope of each blade lets them overlap in a circle, like real ones."""
    old=[c for c in parent.children if c.name.startswith('blade')]
    for c in old:bpy.data.objects.remove(c)
    Rc=5.6;swirl=(3.6-opening)*.16
    for i in range(n):
        th=2*math.pi*i/n+swirl;nx,nz=math.cos(th),math.sin(th);tx,tz=-nz,nx
        V=[];N=40
        for k in range(N+1):
            t=-1.25+2.45*k/N
            # inner edge: on a circle of radius Rc whose far side touches the opening
            ex,ey=-(Rc-opening)+Rc*math.cos(t*.62),Rc*math.sin(t*.62)
            q=math.atan2(ey,ex);ox,oy=rout*math.cos(q),rout*math.sin(q)
            if math.hypot(ex,ey)>rout:ex,ey=ox*.999,oy*.999
            for (px,py) in((ex,ey),(ox,oy)):
                h=y+py*TILT
                V.append((nx*px+tx*py,h,nz*px+tz*py))
        F=[(2*k,2*k+1,2*k+3,2*k+2) for k in range(N)]
        o=mesh(f'blade{i}',V,F,M['blade'],parent,angle=60);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.07*K;so.offset=0
        b=o.modifiers.new('b','BEVEL');b.width=.018*K;b.segments=2
def empty(name,parent=None,loc=(0,0,0)):
    e=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(e);e.parent=parent;e.location=[v*K for v in loc];return e
def module(root,opening=2.4,big=1.0,full=True):
    """Camera module made of parts that can move apart along Y. Returns {part: empty}"""
    P={k:empty(root.name+'_'+k,root) for k in('cover','e1','e2','front','iris','barrel','e3','e4','house','sensor')}
    lathe('coverglass',[(.0001,8.72),(6.0,8.72),(6.18,8.66),(6.25,8.55),(6.25,8.3),(6.18,8.2),(.0001,8.2)],M['cover'],P['cover'])
    lathe('covermask',[(6.2,8.19),(4.75,8.19),(4.75,8.13),(6.2,8.13)],M['black'],P['cover'])
    # stepped front barrel with fine light-trap ridges
    pr=[(6.05,8.0),(5.0,8.0),(4.85,7.86)]
    r,yy=4.85,7.86
    for i in range(7):
        pr+=[(r-.02,yy-.12),(r-.14,yy-.16)];r-=.14;yy-=.2
    pr+=[(r-.05,5.9),(4.3,5.85),(5.6,5.85),(5.75,6.1),(5.75,6.6),(5.55,6.66),(5.55,6.86),(5.75,6.92),(5.75,7.4),(6.05,7.46)]
    lathe('frontbarrel',pr,M['anod'],P['front'])
    s=big
    lathe('elem1',lens_profile(3.75*s,.95,-.35,.5,6.7),M['g1'],P['e1']);lathe('elem1rim',[(3.76*s,6.98),(3.9*s,6.98),(3.9*s,6.42),(3.76*s,6.42)],M['matte'],P['e1'])
    lathe('elem2',lens_profile(3.4*s,-.4,-.3,.9,5.35),M['g2'],P['e2']);lathe('elem2rim',[(3.41*s,5.85),(4.1*s,5.85),(4.1*s,4.85),(3.41*s,4.85)],M['anod'],P['e2'])
    # iris unit
    lathe('irisring',[(5.0,4.55),(6.0,4.55),(6.1,4.45),(6.1,3.55),(6.0,3.45),(4.1,3.45),(4.1,3.62),(4.9,3.66),(4.9,4.42)],M['anod'],P['iris'])
    lathe('irisgold',[(5.12,4.58),(5.5,4.58),(5.5,4.54),(5.12,4.54)],M['gold'],P['iris'])
    for i in range(6):
        a=math.radians(60*i+15);c=lathe(f'pin{i}',[(.0001,.12),(.2,.12),(.24,.08),(.24,0),(.0001,0)],M['steel'],P['iris'],seg=32);c.location=(5.75*K*math.cos(a),4.55*K,5.75*K*math.sin(a))
    iris(P['iris'],opening,4.92,4.02)
    if full:
        # voice coil barrel
        b=[(4.2,3.2),(5.9,3.2),(6.0,3.1),(6.0,2.7)];y=2.7
        lathe('barrel',b+[(5.6,2.66),(5.6,.7),(6.0,.66),(6.0,.3),(5.9,.2),(4.2,.2)],M['anod'],P['barrel'])
        for i in range(11):lathe(f'coil{i}',[(5.62+.13*math.cos(t*math.pi/6),2.55-.17*i+.085*math.sin(t*math.pi/6)) for t in range(12)],M['copper'],P['barrel'],seg=128)
        lathe('elem3',lens_profile(3.7*s,.5,.6,.5,2.2),M['g3'],P['e3']);lathe('elem3rim',[(3.71*s,2.5),(4.12*s,2.5),(4.12*s,1.9),(3.71*s,1.9)],M['matte'],P['e3'])
        lathe('elem4',lens_profile(4.3,-.5,-.35,1.1,.6),M['g1'],P['e4']);lathe('elem4rim',[(4.31,1.2),(4.6,1.2),(4.6,0),(4.31,0)],M['matte'],P['e4'])
        # square housing around the coil
        h=rrect('house',14.4,14.4,1.4,2.6,(0,-1.0,0),M['anod'],P['house'],bv=.18)
        cut=lathe('housecut',[(.0001,3),(6.15,3),(6.15,-4),(.0001,-4)],M['matte'],P['house']);cut.hide_render=True;cut.hide_viewport=True;cut.display_type='WIRE'
        bo=h.modifiers.new('c','BOOLEAN');bo.object=cut;bo.operation='DIFFERENCE';bo.solver='EXACT';h.modifiers.move(h.modifiers.find('c'),0)
        for sx in(-1,1):
            for sz in(-1,1):
                q=lathe('screw',[(.0001,.38),(.25,.34),(.3,.22),(.62,.3),(.72,.2),(.72,0),(.0001,0)],M['steel'],P['house'],seg=48);q.location=(sx*5.9*K,.3*K,sz*5.9*K)
        # sensor on its ceramic carrier
        rrect('carrier',14.2,13.2,.8,.7,(0,-3.6,0),M['matte'],P['sensor'],bv=.1)
        rrect('frame',12.6,10.4,.5,.25,(0,-3.15,0),mat('ceram',(.045,.04,.038,1),0,.4,Coat_Weight=.5),P['sensor'],bv=.05)
        rrect('die',10.4,7.9,.12,.12,(0,-2.97,0),M['sensor'],P['sensor'],bv=.02)
        for i in range(34):
            for sg in(-1,1):box(f'pad{i}{sg}',(.17,.05,.42),(-5.0+i*.303,-3.0,sg*4.55),M['gold'],P['sensor'],0)
        for i in range(24):
            for sg in(-1,1):box(f'padv{i}{sg}',(.42,.05,.17),(sg*5.75,-3.0,-3.6+i*.313),M['gold'],P['sensor'],0)
        fl=[];w=8;N=30
        for i in range(N+1):
            t=i/N;x=7+t*13;yy=-3.8-1.6*math.sin(t*math.pi)*.8-t*.6;fl+=[(x,yy,-w/2),(x,yy,w/2)]
        f=mesh('flexs',fl,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(N)],M['flex'],P['sensor'],angle=80);so=f.modifiers.new('s','SOLIDIFY');so.thickness=.14*K
        for j in range(9):
            tr=[]
            for i in range(N+1):
                x,yy,_=fl[2*i];z=-3.2+j*.8;tr+=[(x,yy+.1,z-.13),(x,yy+.1,z+.13)]
            mesh(f'tr{j}',tr,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(N)],M['gold'],P['sensor'],angle=80)
    return P
def build(fin,openings=None,full=('main',)):
    materials(fin);root=empty('phone');bpy.ops.import_scene.gltf(filepath=GLB)
    drop=('Metal_Camera_Frame','Plastic_Camera_Frame','Glass_Tint','Glass','Metal_Lens_Frame','Glass_Lens')
    remap={'Metal_Body':'body','Metal':'ring','Frosted_Glass':'back','Frosted_Glass_Tint':'back','Plastic_Body_Antena':'ant','Glass_Camera_Control':'ring','Display':'screen',}
    for o in list(bpy.data.objects):
        if o.type!='MESH' or o.name in('phone',):continue
        P=[o.matrix_world@v.co for v in o.data.vertices];mx=max(p.y for p in P)*1000;hz=max(p.z for p in P)*1000;lx=min(p.x for p in P)*1000
        n=o.data.materials[0].name
        if n in('Plastic_Flash','Plastic_Flash_Tint','material'):bpy.data.objects.remove(o);continue
        if n in drop and mx>6.7 and lx>-2 and hz<76:bpy.data.objects.remove(o);continue
        w=o.matrix_world.copy();o.parent=None;o.data.transform(w);o.matrix_world=Matrix.Identity(4);o.data.transform(Matrix.Scale(10,4));o.parent=root
        if n=='Frosted_Glass_Tint':o.data.materials[0]=M['logo']
        elif n in remap:o.data.materials[0]=M[remap[n]]
        elif n=='Glass_Tint':o.data.materials[0]=M['screen']
    for o in [o for o in bpy.data.objects if o.type=='EMPTY' and o.name!='phone']:bpy.data.objects.remove(o)
    mods={}
    fx,fz=-24.9,67.5;e=empty('flashlens',root,(fx,0,fz))
    pr=[(.0001,7.02)]
    for i in range(1,9):pr+=[(i*.42-.05,6.86),(i*.42,7.03)]
    lathe('fresnel',pr+[(3.45,6.9),(3.45,6.4),(.0001,6.4)],glass('fg',0,1.4,(1,.97,.9,1),1.45),e,angle=20)
    for dx in(-1.1,1.1):
        for dz in(-1.1,1.1):box('led',(1.7,.2,1.7),(fx+dx,5.6,fz+dz),mat('led',(1,.72,.2,1),0,.5,Emission_Color=(1,.62,.15,1),Emission_Strength=.5),root,.1)
    lathe('flashbed',[(.0001,5.4),(3.5,5.4),(3.5,5.2),(.0001,5.2)],mat('fb',(.75,.75,.74,1),0,.4),e)
    for k,(x,z) in LENSES.items():
        e=empty('lens_'+k,root,(x,0,z))
        # collar machined into the body, fixed to the phone
        lathe('collar_'+k,[(7.95,6.9),(7.95,7.15),(7.72,7.3),(7.55,7.5),(7.45,8.35),(7.25,8.7),(6.98,8.86),(6.6,8.9),(6.42,8.84),(6.36,8.7),(6.36,2.0),(6.8,2.0),(6.8,6.9)],M['ring'],e,angle=50)
        lathe('floor_'+k,[(.0001,-3),(6.7,-3),(6.7,-3.2),(.0001,-3.2)],M['matte'],e)
        mods[k]=module(e,2.4 if k!='tele' else 1.9,1 if k=='main' else .86,k in full)
    return root,mods
