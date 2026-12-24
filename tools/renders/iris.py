# Front view of the lens for every aperture step
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import phone;from studio import *
a=sys.argv[sys.argv.index('--')+1:];IDX=[int(x) for x in a[0].split(',')];OUT=a[1];SZ,SPP=int(a[2]),int(a[3]);N=24
phone.TILT=.085
s=reset();s.render.film_transparent=True;phone.materials('black');M=phone.M;root=phone.empty('r')
M['blade'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.16,.165,.18,1);M['blade'].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.27
phone.lathe('collar',[(7.95,6.9),(7.95,7.15),(7.72,7.3),(7.55,7.5),(7.45,8.35),(7.25,8.7),(6.98,8.86),(6.6,8.9),(6.42,8.84),(6.36,8.7),(6.36,2.0),(6.8,2.0),(6.8,6.9)],M['steel'],root,angle=50)
P=phone.module(root,2.4);[bpy.data.objects.remove(o) for k in('house','sensor','barrel','e3','e4','e1','e2','front') for o in list(P[k].children)]
P['iris'].location.y=.022
phone.lathe('tube',[(6.3,8.1),(6.0,8.1),(5.7,7.2),(5.5,7.15),(5.4,6.9),(6.3,6.9)],M['anod'],root)
rm=mat('rear',(.05,.012,.13,1),1,.1,Coat_Weight=1);rb=rm.node_tree.nodes['Principled BSDF'];rb.inputs['Thin Film Thickness'].default_value=420;rb.inputs['Thin Film IOR'].default_value=1.9
gl=mat('glow',(0,0,0,1),0,.2,Emission_Color=(.32,.12,.75,1),Emission_Strength=.0);phone.lathe('rear',phone.lens_profile(4.6,1.5,-.2,.4,2.6),rm,root);phone.lathe('rearring',[(4.4,2.6),(5,2.6),(5,.5),(4.4,.5)],M['matte'],root)
softbox('a',(-1.6,3.2,1.8),(0,0,0),(1.6,1.6),14);softbox('b',(2.4,2.0,-.8),(0,0,0),(.6,2.4),12,(.75,.85,1));softbox('c',(.2,2.4,3),(0,0,0),(2.4,.6),13,(1,.85,.75));softbox('d',(-2.6,1.0,-1.6),(0,0,0),(1.6,.6),9,(.9,.8,1))
softbox('wide',(.5,5,.7),(0,0,0),(5,5),1.5,(.93,.95,1),1.0);softbox('w2',(-1.5,3,-1.2),(0,0,0),(1.6,2.6),2.6,(1,.92,.86),1.0)
cam=camera((0,2.2,0),(0,0,0),lens=440);cam.rotation_euler=(math.radians(-90),math.pi,0);cam.rotation_euler=(Vector((0,-1,0))).to_track_quat('-Z','Z').to_euler()
for i in IDX:
    f=1.48*(4/1.48)**(i/N);phone.iris(P['iris'],3.45*1.48/f,5.0,4.3);still(f'{S}/{OUT}/{i:02d}.png',SZ,SZ,SPP)
