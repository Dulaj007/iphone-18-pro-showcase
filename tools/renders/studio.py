import bpy,math,os,sys
from mathutils import Vector,Matrix
# Working folder for downloads, simulation data and rendered frames
S=os.environ.get('RENDER_DIR',os.path.join(os.path.dirname(os.path.abspath(__file__)),'work')).replace('\\','/')
GLB=S+'/assets/phone-source.glb'
def lin(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple((x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4) for x in c)+(1,)
FIN={'burgundy':('#662c39','#54222d','#ffa3b0'),'glacier':('#8fabd2','#9db8dc','#cfe2ff'),'silver':('#d3d3d0','#dededb','#ffffff'),'black':('#2c2d31','#1f2023','#c9d2e4')}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    p=bpy.context.preferences.addons['cycles'].preferences if 'cycles' in bpy.context.preferences.addons else None
    if not p:
        bpy.ops.preferences.addon_enable(module='cycles');p=bpy.context.preferences.addons['cycles'].preferences
    p.compute_device_type='OPTIX';p.get_devices()
    for d in p.devices:d.use=d.type=='OPTIX'
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='GPU';c.use_denoising=True;c.denoiser='OPTIX';c.samples=64
    c.use_adaptive_sampling=True;c.adaptive_threshold=.02;c.max_bounces=10;c.transmission_bounces=10;c.transparent_max_bounces=12;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=6
    s.render.use_persistent_data=True;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
    s.world=bpy.data.worlds.new('w');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1)
    return s
def mat(name,color=(.8,.8,.8,1),metal=0,rough=.5,**k):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=color;b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return m
def noise_bump(m,scale=3000,strength=.05,rough=None,coords='Object'):
    t=m.node_tree;b=t.nodes['Principled BSDF'];c=t.nodes.new('ShaderNodeTexCoord');n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=4
    u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=strength;u.inputs['Distance'].default_value=.00002
    t.links.new(c.outputs[coords],n.inputs['Vector']);t.links.new(n.outputs['Fac'] if 'Fac' in n.outputs else n.outputs[0],u.inputs['Height']);t.links.new(u.outputs['Normal'],b.inputs['Normal'])
def area(name,loc,target,size,energy,color=(1,1,1),spread=math.pi,parent=None):
    l=bpy.data.lights.new(name,'AREA');l.shape='RECTANGLE';l.size,l.size_y=size;l.energy=energy;l.color=color;l.spread=spread
    o=bpy.data.objects.new(name,l);bpy.context.collection.objects.link(o);o.location=loc;aim(o,target);return o
def aim(o,target):
    o.rotation_euler=(Vector(target)-Vector(o.location)).to_track_quat('-Z','Y').to_euler()
def camera(loc,target,lens=85,fstop=None,focus=None):
    c=bpy.data.cameras.new('cam');c.lens=lens;c.clip_start=.001;o=bpy.data.objects.new('cam',c);bpy.context.collection.objects.link(o);o.location=loc;aim(o,target);bpy.context.scene.camera=o
    if fstop:c.dof.use_dof=True;c.dof.aperture_fstop=fstop;c.dof.focus_distance=(Vector(focus or target)-Vector(loc)).length
    return o
def out(path,w,h,spp=64,fmt='PNG'):
    s=bpy.context.scene;s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100;s.cycles.samples=spp;s.render.image_settings.file_format=fmt;s.render.filepath=path
def still(path,w,h,spp=64):
    out(path,w,h,spp);bpy.ops.render.render(write_still=True)
def softbox(name,loc,target,size,power,color=(1,1,1),fall=.55,cam=False):
    """Glowing panel with soft edges: reflections fade out instead of ending in a hard line"""
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.scale=(size[0],size[1],1);aim(o,target)
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new
    c=N('ShaderNodeTexCoord');sep=N('ShaderNodeSeparateXYZ');L(c.outputs['Object'],sep.inputs[0]);prev=None
    for ax in(0,1):
        a=N('ShaderNodeMath');a.operation='ABSOLUTE';L(sep.outputs[ax],a.inputs[0])
        r=N('ShaderNodeMapRange');r.interpolation_type='SMOOTHERSTEP';r.inputs[1].default_value=.5;r.inputs[2].default_value=.5-fall*.5;r.inputs[3].default_value=0;r.inputs[4].default_value=1;L(a.outputs[0],r.inputs[0])
        if prev:
            mu=N('ShaderNodeMath');mu.operation='MULTIPLY';L(prev.outputs[0],mu.inputs[0]);L(r.outputs[0],mu.inputs[1]);prev=mu
        else:prev=r
    e=N('ShaderNodeEmission');e.inputs[0].default_value=(*color,1);p=N('ShaderNodeMath');p.operation='MULTIPLY';p.inputs[1].default_value=power;L(prev.outputs[0],p.inputs[0]);L(p.outputs[0],e.inputs[1])
    # back side stays dark
    g=N('ShaderNodeNewGeometry');tr=N('ShaderNodeBsdfTransparent');mx=N('ShaderNodeMixShader');L(g.outputs['Backfacing'],mx.inputs[0]);O=N('ShaderNodeOutputMaterial')
    L(tr.outputs[0],mx.inputs[1]);L(e.outputs[0],mx.inputs[2]);L(mx.outputs[0],O.inputs[0]);o.data.materials.append(m);o.visible_camera=cam;o.visible_shadow=False
    return o
def backdrop(loc,target,size,power,color):
    """Soft round glow behind the subject, seen by the camera only"""
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc);o=bpy.context.object;o.name='backdrop';o.scale=(size[0],size[1],1);aim(o,target)
    m=bpy.data.materials.new('bd');m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new
    c=N('ShaderNodeTexCoord');v=N('ShaderNodeVectorMath');v.operation='LENGTH';L(c.outputs['Object'],v.inputs[0]);r=N('ShaderNodeMapRange');r.interpolation_type='SMOOTHERSTEP';r.inputs[1].default_value=.5;r.inputs[2].default_value=0;r.inputs[3].default_value=0;r.inputs[4].default_value=power;L(v.outputs['Value'],r.inputs[0])
    e=N('ShaderNodeEmission');e.inputs[0].default_value=(*color,1);L(r.outputs[0],e.inputs[1]);O=N('ShaderNodeOutputMaterial');L(e.outputs[0],O.inputs[0]);o.data.materials.append(m)
    o.visible_diffuse=o.visible_glossy=o.visible_shadow=False;o.visible_transmission=True;return o
