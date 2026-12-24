# blender -b -P film_chip.py -- <frames> <outdir> [w h spp]     1 unit = 1 cm
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from studio import *;import random,bmesh
a=sys.argv[sys.argv.index('--')+1:];FR,OUT=a[:2];W,H,SPP=[int(x) for x in(a[2:5] or(1920,1080,72))]
INTRO,LOOP=96,150;random.seed(3)
s=reset();T=S+'/textures/'
def node(m,k,**v):
    n=m.node_tree.nodes.new(k)
    for a,b in v.items():setattr(n,a,b)
    return n
def img(m,f,scale=(1,1,1),color=False):
    c=node(m,'ShaderNodeTexCoord');i=node(m,'ShaderNodeTexImage');i.image=bpy.data.images.load(T+f,check_existing=True);i.image.colorspace_settings.name='sRGB' if color else 'Non-Color';i.extension='CLIP';m.node_tree.links.new(c.outputs['UV'],i.inputs[0]);return i
def ramp(m,src,lo,hi):
    r=node(m,'ShaderNodeMapRange');r.inputs[3].default_value=lo;r.inputs[4].default_value=hi;m.node_tree.links.new(src,r.inputs[0]);return r.outputs[0]
def bump(m,src,st,dist):
    b=node(m,'ShaderNodeBump');b.inputs['Strength'].default_value=st;b.inputs['Distance'].default_value=dist;m.node_tree.links.new(src,b.inputs['Height']);m.node_tree.links.new(b.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Normal'])
def mixc(m,f,c1,c2):
    x=node(m,'ShaderNodeMix',data_type='RGBA');x.inputs[6].default_value=c1;x.inputs[7].default_value=c2;m.node_tree.links.new(f,x.inputs[0]);return x.outputs[2]
def setin(m,name,src):m.node_tree.links.new(src,m.node_tree.nodes['Principled BSDF'].inputs[name])
def slab(name,x,y,z,m,parent=None,loc=(0,0,0),r=.03,bv=.012):
    """Plate with rounded corners. The top face has texture coordinates 0..1"""
    pts=[]
    for cx,cy,a0 in((x/2-r,y/2-r,0),(-x/2+r,y/2-r,90),(-x/2+r,-y/2+r,180),(x/2-r,-y/2+r,270)):
        for i in range(9):
            q=math.radians(a0+90*i/8);pts.append((cx+r*math.cos(q),cy+r*math.sin(q)))
    n=len(pts);me=bpy.data.meshes.new(name);me.from_pydata([(p,q,z) for p,q in pts]+[(p,q,0) for p,q in pts],[],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i+n,(i+1)%n+n,(i+1)%n,i) for i in range(n)])
    uv=me.uv_layers.new(name='UVMap')
    for l in me.loops:
        v=me.vertices[l.vertex_index].co;uv.data[l.index].uv=(v.x/x+.5,v.y/y+.5)
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(m);o.parent=parent;o.location=loc
    for p in me.polygons:p.use_smooth=True
    me.set_sharp_from_angle(angle=.6)
    if bv:b=o.modifiers.new('b','BEVEL');b.width=bv;b.segments=4;b.limit_method='ANGLE';b.angle_limit=1.0;o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def emp(n):e=bpy.data.objects.new(n,None);bpy.context.collection.objects.link(e);return e
def inst(name,src,locs,parent=None):
    for i,(l,rz) in enumerate(locs):
        for c in src:
            o=bpy.data.objects.new(f'{name}{i}',c.data);bpy.context.collection.objects.link(o);o.parent=parent;o.location=(l[0]+(c.location.x*math.cos(rz)-c.location.y*math.sin(rz)),l[1]+(c.location.x*math.sin(rz)+c.location.y*math.cos(rz)),l[2]+c.location.z);o.rotation_euler.z=rz
            for md in c.modifiers:
                if md.type=='BEVEL':b=o.modifiers.new('b','BEVEL');b.width=md.width;b.segments=md.segments;b.limit_method='ANGLE';b.angle_limit=1.0
pulse=[] # nodes whose value moves the light along the traces
def pulses(m,mask,color,strength,freq):
    """Light that travels outward along the traces"""
    c=node(m,'ShaderNodeTexCoord');v=node(m,'ShaderNodeVectorMath',operation='LENGTH');m.node_tree.links.new(c.outputs['Object'],v.inputs[0])
    k=node(m,'ShaderNodeMath',operation='MULTIPLY_ADD');k.inputs[1].default_value=freq;k.inputs[2].default_value=0;m.node_tree.links.new(v.outputs['Value'],k.inputs[0]);pulse.append(k)
    tp=node(m,'ShaderNodeMath',operation='MULTIPLY');tp.inputs[1].default_value=2*math.pi;m.node_tree.links.new(k.outputs[0],tp.inputs[0]);fr=node(m,'ShaderNodeMath',operation='COSINE');m.node_tree.links.new(tp.outputs[0],fr.inputs[0]);hf=node(m,'ShaderNodeMath',operation='MULTIPLY_ADD');hf.inputs[1].default_value=.5;hf.inputs[2].default_value=.5;m.node_tree.links.new(fr.outputs[0],hf.inputs[0]);pw=node(m,'ShaderNodeMath',operation='POWER');pw.inputs[1].default_value=5;m.node_tree.links.new(hf.outputs[0],pw.inputs[0])
    mu=node(m,'ShaderNodeMath',operation='MULTIPLY');m.node_tree.links.new(pw.outputs[0],mu.inputs[0]);m.node_tree.links.new(mask,mu.inputs[1]);st=node(m,'ShaderNodeMath',operation='MULTIPLY');st.inputs[1].default_value=strength;m.node_tree.links.new(mu.outputs[0],st.inputs[0])
    setin(m,'Emission Strength',st.outputs[0]);m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(*color,1)
# materials
pcb=mat('pcb',(.004,.007,.009,1),0,.38,Coat_Weight=.35,Coat_Roughness=.3);i=img(pcb,'board.png');setin(pcb,'Base Color',mixc(pcb,i.outputs[0],(.004,.007,.009,1),(.03,.034,.036,1)));setin(pcb,'Metallic',ramp(pcb,i.outputs[0],0,.75));bump(pcb,i.outputs[0],.5,.004);pulses(pcb,i.outputs[0],(1,.5,.2),5,.55)
sub=mat('sub',(.008,.02,.016,1),0,.3,Coat_Weight=.35,Coat_Roughness=.25);i=img(sub,'sub.png');setin(sub,'Base Color',mixc(sub,i.outputs[0],(.006,.016,.014,1),(.75,.46,.17,1)));setin(sub,'Metallic',ramp(sub,i.outputs[0],0,1));bump(sub,i.outputs[0],.4,.002);pulses(sub,i.outputs[0],(1,.55,.22),6,1.1)
die=mat('die',(.35,.36,.4,1),1,.16);i=img(die,'die_h.png');c=img(die,'die_c.png');setin(die,'Base Color',mixc(die,i.outputs[0],(.09,.09,.11,1),(.62,.6,.62,1)));setin(die,'Thin Film Thickness',ramp(die,c.outputs[0],260,640));die.node_tree.nodes['Principled BSDF'].inputs['Thin Film IOR'].default_value=2.1;bump(die,i.outputs[0],.25,.0015);setin(die,'Roughness',ramp(die,c.outputs[0],.1,.3))
sil=mat('sil',(.12,.12,.135,1),1,.25)
cap=mat('cap',(.012,.012,.014,1),0,.42);i=img(cap,'mark.png');setin(cap,'Base Color',mixc(cap,i.outputs[0],(.011,.011,.013,1),(.62,.62,.64,1)));setin(cap,'Roughness',ramp(cap,i.outputs[0],.4,.6))
def grain(m,sc,st):
    c=node(m,'ShaderNodeTexCoord');n=node(m,'ShaderNodeTexNoise');n.inputs['Scale'].default_value=sc;m.node_tree.links.new(c.outputs['Object'],n.inputs['Vector']);bump(m,n.outputs[0],st,.002)
grain(cap,260,.35)
dr=mat('dram',(.012,.012,.014,1),0,.4);i=img(dr,'dram.png');setin(dr,'Base Color',mixc(dr,i.outputs[0],(.012,.012,.014,1),(.45,.45,.47,1)));grain(dr,260,.3)
cu=mat('cu',(.86,.39,.2,1),1,.24,Anisotropic=.75);cu2=mat('cu2',(.93,.5,.29,1),1,.16)
c=node(cu,'ShaderNodeTexCoord');mp=node(cu,'ShaderNodeMapping');mp.inputs['Scale'].default_value=(4,320,1);n=node(cu,'ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.5;n.inputs['Detail'].default_value=6;cu.node_tree.links.new(c.outputs['Object'],mp.inputs[0]);cu.node_tree.links.new(mp.outputs[0],n.inputs[0]);bump(cu,n.outputs[0],.16,.003);setin(cu,'Roughness',ramp(cu,n.outputs[0],.16,.38))
tin=mat('tin',(.78,.79,.82,1),1,.18);gold=mat('gold',(.95,.62,.24,1),1,.22);cer=mat('cer',(.24,.13,.07,1),0,.35,Coat_Weight=.3);blk=mat('blk',(.01,.01,.012,1),0,.35,Coat_Weight=.4);grey=mat('grey',(.09,.095,.1,1),.2,.4)
# board with parts
board=slab('board',9,9,.1,pcb,r=.2,bv=.01);board.location.z=-.1
def part(w,l,h,body,end):
    A=slab('b',w*.62,l,h,body,r=.004,bv=.004);B=slab('e1',w*.22,l*1.02,h*1.04,end,r=.006,bv=.006);C=slab('e2',w*.22,l*1.02,h*1.04,end,r=.006,bv=.006);B.location.x=-w*.4;C.location.x=w*.4;return[A,B,C]
kinds=[part(.1,.052,.05,cer,tin),part(.062,.032,.03,cer,tin),part(.14,.08,.05,grey,tin),part(.2,.17,.1,blk,tin)]
used=[(-1.35,-1.15,1.35,1.15)]
def free(x,y,r):
    for q in used:
        if q[0]-r<x<q[2]+r and q[1]-r<y<q[3]+r:return False
    return True
chips=[(-2.6,1.6,1.1,.8),(2.5,1.9,.9,1.2),(-2.5,-1.7,1.0,1.0),(2.4,-1.5,.8,.8),(.2,2.4,1.3,.7),(.2,-2.4,1.0,.6),(3.7,.3,.7,1.0),(-3.7,.1,.8,.8)]
for x,y,w,l in chips:
    slab('ic',w,l,.09,blk,r=.02,bv=.008,loc=(x,y,.02));used.append((x-w/2,y-l/2,x+w/2,y+l/2))
    n=int(w/.09)
    for i in range(n):
        for sg in(-1,1):slab('leg',.035,.09,.02,tin,r=.004,bv=0,loc=(x-w/2+.05+i*(w-.1)/(n-1),y+sg*(l/2+.02),0))
rows=[[] for _ in kinds]
for k in range(1500):
    if random.random()<.75:
        cx,cy=round(random.uniform(-4,4)/.22)*.22,round(random.uniform(-4,4)/.13)*.13;g=random.randint(2,6);v=random.random()<.5;t=random.choices(range(4),[6,8,2,1])[0]
        for j in range(g if t<2 else 1):
            x,y=(cx+j*.075*(1 if t==0 else .7),cy) if v else (cx,cy+j*.075*(1 if t==0 else .7))
            r=(.09,.06,.1,.15)[t]
            if abs(x)<4.3 and abs(y)<4.3 and free(x,y,r):rows[t].append(((x,y,0),math.pi/2 if v else 0));used.append((x-r*.55,y-r*.55,x+r*.55,y+r*.55))
for t,k in enumerate(kinds):
    inst(f'smd{t}_',k,rows[t])
    for o in k:o.hide_render=True
# layers
L={k:emp(k) for k in('sub','dies','cap','vc')}
slab('substrate',2.3,1.84,.07,sub,L['sub'],(0,0,.06),r=.05,bv=.008)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.034,segments=20,ring_count=12);ball=bpy.context.object;ball.data.materials.append(tin);bpy.ops.object.shade_smooth();ball.location=(0,0,0);ball.hide_render=True
inst('ball',[ball],[((x*.095-1.045,y*.095-.808,.034),0) for x in range(23) for y in range(18)],L['sub'])
inst('pad',[slab('gp',.05,.05,.006,gold,r=.02,bv=0)],[((x*.095-1.045,y*.095-.808,-.001),0) for x in range(23) for y in range(18)])
slab('die',1.04,1.04,.05,die,L['dies'],(-.42,0,.15),r=.01,bv=.004);slab('dieb',1.05,1.05,.012,sil,L['dies'],(-.42,0,.138),r=.01,bv=0)
for y in(-.36,.36):slab('dram',.62,.62,.075,dr,L['dies'],(.62,y,.145),r=.015,bv=.008)
inst('cap4',kinds[1],[((x*.1-.95,sg*.83,.13),0) for x in range(20) for sg in(-1,1)],L['sub'])
slab('capm',1.12,1.12,.075,cap,L['cap'],(-.42,0,.205),r=.025,bv=.01)
v=slab('vc',2.9,2.2,.06,cu,L['vc'],(0,0,.3),r=.22,bv=.018)
slab('vcpad',1.3,1.3,.03,cu2,L['vc'],(-.42,0,.275),r=.05,bv=.01)
slab('vcrim',2.72,2.02,.075,cu2,L['vc'],(0,0,.3),r=.17,bv=.01);slab('vcin',2.62,1.92,.082,cu,L['vc'],(0,0,.3),r=.14,bv=.004)
for ix in range(9):
    for iy in range(6):slab('dimple',.1,.1,.088,cu2,L['vc'],(-1.12+ix*.28,-.78+iy*.312,.3),r=.049,bv=.02)
G=(1,.72,.5)
softbox('key',(-3,-2.5,5),(0,0,.4),(3.2,3.2),9);softbox('strip',(3.2,3.5,2.2),(0,0,.6),(4.5,.8),22,(1,.86,.74));softbox('strip2',(-4.5,2.6,1.6),(0,0,.6),(3,.5),22,(.7,.82,1));softbox('top',(.5,1.5,6),(0,0,.5),(3,1),10);softbox('low',(4,-3.5,1.2),(0,0,.4),(.8,2.4),8,(1,.8,.65))
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.002,.002,.0025,1)
def ez(t):t=max(0,min(1,t));return t*t*t*(t*(6*t-15)+10)
cam=camera((0,-5,3),(0,0,.4),lens=70);cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=.9
def set_frame(f):
    t=min(f/INTRO,1);u=2*math.pi*max(0,f-INTRO)/LOOP;b=lambda p:.018*(math.sin(u+p)-math.sin(p))
    a,b1,c,d=ez((t-.08)/.62),ez((t-.2)/.6),ez((t-.3)/.6),ez((t-.38)/.6)
    L['vc'].location=(1.0*a,2.05*a,1.75*a+b(0));L['vc'].rotation_euler=(math.radians(46*a)+.02*math.sin(u),math.radians(-10*a),math.radians(-8*a))
    L['cap'].location.z=.98*b1+b(1);L['dies'].location.z=.46*c+b(2)*.7;L['sub'].location.z=.2*d+b(3)*.4
    for k in pulse:k.inputs[2].default_value=-(f/50.)   # three waves per loop, so the loop closes
    c=ez(t);p=Vector((-1.7,-3.4,3.3)).lerp(Vector((-2.9,-5.0,3.45)),c);g=Vector((-.75,0,.25)).lerp(Vector((-.98,.22,.78)),c)
    p+=Vector((.16*math.sin(u),.0,.08*(1-math.cos(u))));cam.location=p;aim(cam,g);fo=Vector((-.45,-.3,.3)).lerp(Vector((-.42,-.35,.95)),c);cam.data.dof.focus_distance=(fo-p).length
fr=range(*(lambda x,y:(x,y+1))(*map(int,FR.split('-')))) if '-' in FR else [int(x) for x in FR.split(',')]
for f in fr:
    p=f'{S}/{OUT}/{f:04d}.png'
    if os.path.exists(p):continue
    set_frame(f);still(p,W,H,SPP)
