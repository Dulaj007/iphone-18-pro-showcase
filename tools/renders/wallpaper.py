# Wallpaper: folded glass ribbons in the colour of the finish
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from studio import *
a=sys.argv[sys.argv.index('--')+1:];FI,OUT,W,H,SPP=a[0],a[1],int(a[2]),int(a[3]),int(a[4])
s=reset();c={'burgundy':('#5a2233','#ffb9ae','#c9546f'),'glacier':('#7f9fc8','#ffffff','#a9c6ee'),'silver':('#b9bcc4','#ffffff','#cfd6e6'),'black':('#22252c','#aeb8cc','#5d6b86')}[FI]
B,G,E=[lin(x) for x in c]
import random;random.seed(4)
def ribbon(k):
    NX,NY=260,60;V=[];F=[];y0=-1.5+k*.52;ph=k*1.35
    for i in range(NX+1):
        u=i/NX*2-1
        for j in range(NY+1):
            v=j/NY
            x=u*1.6;y=y0+.42*math.sin(u*2.1+ph)+.16*math.sin(u*4.3-ph*1.7)+v*.95;z=-k*.10+.42*math.sin(v*math.pi)*(1+.5*math.sin(u*2.4+ph))+.18*math.sin(u*3+ph+v*2)
            V.append((x,y,z))
    for i in range(NX):
        for j in range(NY):q=i*(NY+1)+j;F.append((q,q+1,q+NY+2,q+NY+1))
    me=bpy.data.meshes.new('r');me.from_pydata(V,[],F);[setattr(p,'use_smooth',True) for p in me.polygons];o=bpy.data.objects.new('r',me);bpy.context.collection.objects.link(o)
    t=k/6;col=tuple(B[i]*(1-t*.5)+E[i]*t*.5 for i in range(3))+(1,)
    m=mat('m',col,.35,.2,Coat_Weight=1,Coat_Roughness=.06,Sheen_Weight=.3);me.materials.append(m);o.modifiers.new('s','SOLIDIFY').thickness=.02
for k in range(7):ribbon(k)
softbox('a',(-2.5,2.5,2.2),(0,0,0),(2.6,.9),16,G[:3]);softbox('b',(2.6,-.8,1.6),(0,0,0),(.6,3.2),18,G[:3]);softbox('c',(0,-3.4,1.4),(0,0,0),(3,.6),12,E[:3]);softbox('d',(0,.5,6),(0,0,0),(2,3),2.2)
s.world.node_tree.nodes['Background'].inputs[0].default_value=(*[x*.03 for x in B[:3]],1)
cam=camera((0,0,8),(0,0,0),lens=100);cam.data.sensor_fit='VERTICAL';cam.data.sensor_height=30;still(f'{S}/{OUT}/{FI}.png',W,H,SPP)
