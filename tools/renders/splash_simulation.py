# blender -b -P splash_simulation.py -- <resolution> <cachename> <frames>
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from studio import *;import time,bmesh
a=sys.argv[sys.argv.index('--')+1:];RES=int(a[0]);NAME=a[1];END=int(a[2])
s=reset();s.frame_start=1;s.frame_end=END;s.render.fps=30
D=(5.4,3.1,4.6);Z0=-1.35;LEVEL=0.0   # 10x real size, water surface at z=0
def box(n,size,loc):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=n;o.scale=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return o
dom=box('domain',D,(0,0,Z0+D[2]/2))
liq=box('liquid',(D[0]+.4,D[1]+.4,LEVEL-Z0+.2),(0,0,(LEVEL+Z0-.2)/2))
ph=box('proxy',(.776,.105,1.63),(0,0,0));bv=ph.modifiers.new('b','BEVEL');bv.width=.045;bv.segments=3
m=dom.modifiers.new('f','FLUID');m.fluid_type='DOMAIN';d=m.domain_settings;d.domain_type='LIQUID'
d.resolution_max=RES;d.use_mesh=True;d.mesh_scale=3;d.cache_directory=S+'/cache/'+NAME;d.cache_type='ALL';d.cache_frame_start=1;d.cache_frame_end=END
d.time_scale=.24;d.use_adaptive_timesteps=True;d.timesteps_max=8;d.timesteps_min=2;d.cfl_condition=3
d.flip_ratio=.98;d.particle_number=2;d.particle_radius=1.0;d.particle_randomness=.1;d.particle_max=16;d.particle_min=8
d.mesh_particle_radius=2.1;d.mesh_smoothen_pos=2;d.mesh_smoothen_neg=2;d.mesh_concave_upper=3.5;d.mesh_concave_lower=.4;d.use_fractions=True
d.use_spray_particles=True;d.sndparticle_potential_max_wavecrest=6;d.sndparticle_sampling_wavecrest=22
try:d.use_diffusion=True;d.surface_tension=.02
except Exception as e:print(e)
f=liq.modifiers.new('f','FLUID');f.fluid_type='FLOW';f.flow_settings.flow_type='LIQUID';f.flow_settings.flow_behavior='GEOMETRY'
e=ph.modifiers.new('f','FLUID');e.fluid_type='EFFECTOR';e.effector_settings.effector_type='COLLISION';e.effector_settings.subframes=4;e.effector_settings.surface_distance=.3
import splash_motion as motion;motion.animate(ph,END)
# Water that the impact throws up: a ring of short jets around the phone, each a little different
import random;random.seed(11);HIT=17;NJ=15
for i in range(NJ):
    an=math.radians(-28+236*(i+random.uniform(-.25,.25))/(NJ-1));rx,ry=.62,.36;x,y=rx*math.cos(an),ry*math.sin(an)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=12,ring_count=8,location=(x,y,.0));j=bpy.context.object;j.scale=(random.uniform(.06,.12),random.uniform(.05,.08),.07);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    q=j.modifiers.new('f','FLUID');q.fluid_type='FLOW';g=q.flow_settings;g.flow_type='LIQUID';g.flow_behavior='INFLOW';g.use_initial_velocity=True;g.velocity_normal=0;g.velocity_factor=0
    front=max(0,-math.sin(an));up=random.uniform(4.0,7.0)*(1-.6*front);ot=random.uniform(1.4,2.7)*(1+.35*front);st=HIT+random.randint(0,3);du=random.randint(4,8)
    for f,k in((st,1),(st+du,.35)):g.velocity_coord=(math.cos(an)*ot*k,math.sin(an)*ot*.8*k,up*k);g.keyframe_insert('velocity_coord',frame=f)
    for f,v in((1,False),(st,True),(st+du,False)):g.use_inflow=v;g.keyframe_insert('use_inflow',frame=f)
t=time.time();bpy.context.view_layer.objects.active=dom;dom.select_set(True)
r=bpy.ops.fluid.bake_all();print('BAKE',r,round(time.time()-t))
bpy.ops.wm.save_as_mainfile(filepath=S+'/cache/'+NAME+'.blend')
