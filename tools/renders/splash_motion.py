# Phone path, 10x size. Drops in, the water stops it half way, then it floats and turns slowly.
import math
def pose(f):
    t=(f-1)/30.;hit=.5;v=5.6
    if t<hit:z=.80+(hit-t)*v
    else:
        u=t-hit;z=.80-(v/9.6)*(1-math.exp(-9.6*u))+.03*math.sin(1.5*u)*(1-math.exp(-u))
    k=1-math.exp(-1.5*max(0,t-.25))
    return (0,0,z),(math.radians(-38+27*k),math.radians(26-37*k),math.radians(16-30*k))
def animate(o,end,start=-20):
    o.rotation_mode='XYZ'
    for f in range(start,end+1):
        l,r=pose(f);o.location=l;o.rotation_euler=r;o.keyframe_insert('location',frame=f);o.keyframe_insert('rotation_euler',frame=f)
