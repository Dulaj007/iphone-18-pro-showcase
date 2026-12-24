# blender -b -P film_water.py -- <finish> <cache> <frames> <outdir> [w h spp]
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import studio,phone,splash_motion as motion;from studio import *
a=sys.argv[sys.argv.index('--')+1:];FI,CA,FR,OUT=a[:4];W,H,SPP=[int(x) for x in(a[4:7] or(1920,1080,72))]
s=reset();root,mods=phone.build(FI,full=());C=lin(FIN[FI][2])[:3];tint=tuple(x*.5+.5*y for x,y in zip(C,(1,1,1)))
piv=bpy.data.objects.new('pivot',None);bpy.context.collection.objects.link(piv);root.parent=piv;root.rotation_euler.z=math.pi
with bpy.data.libraries.load(f'{S}/cache/{CA}.blend') as (src,dst):dst.objects=['domain']
dom=dst.objects[0];bpy.context.collection.objects.link(dom);dom.display_type='TEXTURED';s.frame_end=400
w=mat('water',(.93,.97,1,1),0,0,Transmission_Weight=1,IOR=1.33);dom.data.materials.clear();dom.data.materials.append(w)
sm=dom.modifiers.new('sm','SMOOTH');sm.factor=.5;sm.iterations=2
bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=16,ring_count=10);drop=bpy.context.object;bpy.ops.object.shade_smooth();drop.data.materials.append(w);drop.location=(0,0,-50)
for ps in dom.particle_systems:
    st=ps.settings;print('PS',ps.name,st.render_type)
    if 'pray' in ps.name:st.render_type='OBJECT';st.instance_object=drop;st.particle_size=.011;st.size_random=.75
    else:st.render_type='NONE'
G={'burgundy':(1,.2,.3),'glacier':(.35,.6,1),'silver':(.75,.85,1),'black':(.45,.55,.8)}[FI]
backdrop((0,3.2,.7),(0,-7,.7),(8.5,5.2),.13,G)
o=bpy.data.objects['backdrop'];o.visible_glossy=True
softbox('back',(0,2.6,3.6),(0,0,.6),(5,1.2),30,tint);softbox('L',(-3.9,1.6,1.9),(0,0,.5),(1.0,4.0),30);softbox('R',(3.9,1.7,1.7),(0,0,.5),(1.0,4.0),34,tint);softbox('front',(1.6,-5.2,3.6),(0,0,.4),(3.6,2.4),20);softbox('face',(-2.6,-5.5,1.2),(0,0,.5),(1.4,3),14);softbox('low',(-1.5,-5,-1.4),(0,0,-.4),(3,1),5,tint)
for q in bpy.data.objects:
    if q.name in('front','face','low'):q.visible_transmission=False
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.004,.004,.005,1);s.cycles.transmission_bounces=12;s.cycles.max_bounces=14
cam=camera((0,-7.4,.55),(0,0,.42),lens=74);cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=1.6;cam.data.dof.focus_distance=7.3
fr=range(*(lambda x,y:(x,y+1))(*map(int,FR.split('-')))) if '-' in FR else [int(x) for x in FR.split(',')]
for f in fr:
    p=f'{S}/{OUT}/{f:04d}.png'
    if os.path.exists(p):continue
    s.frame_set(f);l,r=motion.pose(f);piv.location=l;piv.rotation_euler=r
    cam.location=(-.5+f*.004,-7.4+f*.004,.55);aim(cam,(0,0,.56))
    # Cut off the rounded front rim of the water: it would catch the lights as broken dashes
    cam.data.clip_start=-cam.location.y+min((dom.matrix_world@Vector(c)).y for c in dom.bound_box)+.2
    still(p,W,H,SPP)
