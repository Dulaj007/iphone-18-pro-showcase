# The picture "taken" with the camera: a chess set on a balcony table in Shanghai. Real lens blur per aperture.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from studio import *
a=sys.argv[sys.argv.index('--')+1:];STEPS=[float(x) for x in a[0].split(',')];OUT=a[1];W,H,SPP=[int(x) for x in a[2:5]];ROT=float(a[5]) if len(a)>5 else 0
s=reset();bpy.ops.import_scene.gltf(filepath=S+'/assets/chess_set/chess_set.gltf')
P=[(o.matrix_world@Vector(c)) for o in bpy.data.objects if o.type=='MESH' for c in o.bound_box];lo=[min(p[i] for p in P) for i in range(3)];hi=[max(p[i] for p in P) for i in range(3)];print('CHESS',[round(x,3) for x in lo+hi],[ (o.name,[round(v,3) for v in o.matrix_world.translation]) for o in bpy.data.objects if 'king' in o.name.lower() or 'queen' in o.name.lower()])
w=s.world.node_tree;e=w.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(S+'/assets/shanghai_bund.hdr');c=w.nodes.new('ShaderNodeTexCoord');m=w.nodes.new('ShaderNodeMapping');m.inputs['Rotation'].default_value=(0,0,math.radians(ROT));w.links.new(c.outputs['Generated'],m.inputs[0]);w.links.new(m.outputs[0],e.inputs[0]);w.links.new(e.outputs[0],w.nodes['Background'].inputs[0]);w.nodes['Background'].inputs[1].default_value=.62
t=mat('table',(.1,.05,.03,1),0,.3,Coat_Weight=.5,Coat_Roughness=.2);n=t.node_tree;L=n.links.new;uv=n.nodes.new('ShaderNodeTexCoord');mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.6,1.6,1.6);L(uv.outputs['Object'],mp.inputs[0])
for f,i,cs in(('Diffuse','Base Color','sRGB'),('Rough','Roughness','Non-Color')):
    q=n.nodes.new('ShaderNodeTexImage');q.image=bpy.data.images.load(f'{S}/assets/wood_table_001/{f}.jpg');q.image.colorspace_settings.name=cs;L(mp.outputs[0],q.inputs[0]);L(q.outputs[0],n.nodes['Principled BSDF'].inputs[i])
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,0,lo[2]-.0005));bpy.context.object.scale=(1.6,1.0,1);bpy.context.object.data.materials.append(t)
R=hi[0]-lo[0];k=R/.5
area('lamp',(-.55*k,-.35*k,.7*k),(0,-.1*k,0),(.25*k,.25*k),9*k*k,(1,.72,.42));area('fill',(.6*k,-.5*k,.35*k),(0,-.1*k,.03*k),(.3*k,.3*k),1.6*k*k,(.55,.7,1))
foc=Vector((.0286*k,-.2*k,.045*k))
cam=camera((-.12*k,-.62*k,.145*k),(.03*k,.0,.05*k),lens=46);d=cam.data.dof;d.use_dof=True;d.aperture_blades=6;d.aperture_rotation=.25
s.view_settings.look='AgX - High Contrast';s.view_settings.exposure=-.15
for f in STEPS:
    # a phone sensor is small: the numbers on the ring are mapped to the blur of a larger one
    d.aperture_fstop=f*float(a[6] if len(a)>6 else .9);d.focus_distance=(foc-cam.location).length*math.cos(0);still(f'{S}/{OUT}/{f:.2f}.png',W,H,SPP)
