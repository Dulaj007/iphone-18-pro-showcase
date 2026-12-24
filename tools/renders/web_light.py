import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from studio import *
s=reset();s.world.node_tree.nodes['Background'].inputs[0].default_value=(.012,.012,.014,1)
def sb(n,az,el,d,size,p,c=(1,1,1),fall=.8):
    a,e=math.radians(az),math.radians(el);softbox(n,(d*math.cos(e)*math.sin(a),-d*math.cos(e)*math.cos(a),d*math.sin(e)),(0,0,0),size,p,c,fall,True)
# azimuth 0 is in front of the page
sb('key',-58,30,5,(2.6,5.5),9);sb('rimR',82,8,5,(1.0,7),16);sb('top',10,72,5,(6,2.2),6);sb('front',18,14,6,(3.2,3.6),1.5);sb('strip',-20,-34,5,(6,.7),3);sb('back',165,20,5,(5,2),5);sb('rimL',-112,0,5,(.7,7),12)
c=camera((0,0,0),(0,-1,0));c.data.type='PANO';c.data.panorama_type='EQUIRECTANGULAR';s.view_settings.view_transform='Raw';s.view_settings.look='None'
s.cycles.use_denoising=False;out(S+'/web/studio.hdr',1024,512,64,'HDR');bpy.ops.render.render(write_still=True)
