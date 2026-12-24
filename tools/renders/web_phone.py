# Phone for the browser: joined per material, one texture with baked contact shadows
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import phone;from studio import *
s=reset();lat=phone.lathe
phone.lathe=lambda *a,**k:lat(*a,**{**k,'seg':min(k.get('seg',96),96)})
phone.LENS_N=9
root,mods=phone.build('silver',full=())
for o in list(bpy.data.objects):
    if o.type=='MESH' and (o.name.startswith(('irisgold','pin','flashbed','elem2rim')) or o.data.materials[0].name.startswith(('fb',))):pass
    if o.type=='MESH' and o.name.startswith('pin'):bpy.data.objects.remove(o)
ms=[o for o in bpy.data.objects if o.type=='MESH']
dg=bpy.context.evaluated_depsgraph_get();groups={}
for o in ms:
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));me.transform(o.matrix_world);n=o.data.materials[0].name.split('.')[0];q=bpy.data.objects.new('w_'+n,me)
    for l in list(me.uv_layers):me.uv_layers.remove(l)
    me.uv_layers.new(name='ao');groups.setdefault(n,[]).append(q)
for o in ms:bpy.data.objects.remove(o)
for o in [o for o in bpy.data.objects if o.type=='EMPTY']:bpy.data.objects.remove(o)
J=[]
for n,L in groups.items():
    for q in L:bpy.context.collection.objects.link(q)
    bpy.ops.object.select_all(action='DESELECT')
    for q in L:q.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1:bpy.ops.object.join()
    o=bpy.context.object;o.name=n;o.data.materials.clear();m=bpy.data.materials.new('m_'+n);m.use_nodes=True;o.data.materials.append(m);J.append(o);print('PART',n,sum(len(p.vertices)-2 for p in o.data.polygons))
for o in J:
    if o.name in('back','logo'):
        up=sum(p.normal.y*p.area for p in o.data.polygons if abs(p.normal.y)>.9);print('NORMAL',o.name,round(up,4))
        import bmesh;b=bmesh.new();b.from_mesh(o.data);[f.normal_flip() for f in b.faces if f.normal.y<-.5];b.to_mesh(o.data);b.free()
        if 'custom_normal' in o.data.attributes:o.data.attributes.remove(o.data.attributes['custom_normal'])
glassy=('cover','g1','g2','g3','fg','screen','back','logo')
B=[o for o in J if o.name not in glassy]
bpy.ops.object.select_all(action='DESELECT')
for o in J:o.select_set(True)
bpy.context.view_layer.objects.active=B[0];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.002,area_weight=.0);bpy.ops.object.mode_set(mode='OBJECT')
im=bpy.data.images.new('ao',2048,2048,alpha=False);im.colorspace_settings.name='Non-Color'
for o in J:
    n=o.data.materials[0].node_tree;t=n.nodes.new('ShaderNodeTexImage');t.image=im;n.nodes.active=t;o.hide_render=o.name in glassy
bpy.ops.object.select_all(action='DESELECT')
for o in B:o.select_set(True)
bpy.context.view_layer.objects.active=B[0];s.cycles.samples=96;s.world.light_settings.distance=.12;s.cycles.use_denoising=False;s.render.bake.margin=6
bpy.ops.object.bake(type='AO');im.filepath_raw=S+'/web/ao.png';im.file_format='PNG';im.save()
for o in J:o.hide_render=False;o.data.materials[0].node_tree.nodes.remove(o.data.materials[0].node_tree.nodes.active);o.select_set(True)
bpy.ops.export_scene.gltf(filepath=S+'/web/phone.glb',export_format='GLB',use_selection=True,export_apply=True,export_texcoords=True,export_normals=True,export_animations=False)
