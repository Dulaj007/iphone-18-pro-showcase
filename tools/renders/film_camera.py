# blender -b -P film_camera.py -- <finish> <frames "a,b,c" or "a-b"> <outdir> [w h spp]
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import studio,phone;from studio import *
a=sys.argv[sys.argv.index('--')+1:];FI,FR,OUT=a[:3];W,H,SPP=[int(x) for x in(a[3:6] or(1920,1080,64))]
INTRO,LOOP=96,150
s=reset();root,mods=phone.build(FI);P=mods['main'];glow=lin(FIN[FI][2])[:3]
G=tuple(.35+.65*c for c in glow)
softbox('key',(-3.2,4.2,3.2),(0,.3,.5),(2.6,4.4),16);softbox('strip',(-1.2,2.2,3.4),(0,.4,.5),(3.4,.7),20)
softbox('rim',(3.2,.2,1.6),(0,.2,.4),(1.2,5),26,G);softbox('low',(-2.5,1.5,-2.2),(0,.3,.4),(3,1.2),7,G);softbox('front',(1.8,5.5,.6),(0,0,.4),(1.6,3.5),9)
softbox('wash',(-4.5,3.2,.4),(0,.2,.4),(2.2,3.5),9);softbox('edge',(.9,1.5,2.6),(-.05,.5,.55),(.5,1.6),34);softbox('under',(-.2,1.2,-1.0),(-.05,.5,.55),(2.4,.5),14,G)
softbox('back',(-.9,-1.2,1.6),(-.05,.5,.55),(1.6,.9),30,G)
backdrop((1.6,-3.2,-.35),(-1.0,1.6,.8),(7.5,5),.11,lin(FIN[FI][2] if FI!='burgundy' else '#ff5c74')[:3])
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.003,.003,.0035,1)
OFF=dict(sensor=13,house=19,e4=26.5,barrel=32,e3=38.5,iris=46,e2=53,front=59,e1=66,cover=75)
ORDER=['cover','e1','front','e2','iris','e3','barrel','e4','house','sensor']
def ez(t):
    t=max(0,min(1,t));return t*t*t*(t*(6*t-15)+10)
def eo(t):
    t=max(0,min(1,t));return 1-(1-t)**4 if t<1 else 1
cam=camera((0,3,1),(0,0,.5),lens=50);cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=5.0
mix=lambda p,q,t:Vector(p).lerp(Vector(q),t)
last=[None]
def set_frame(f):
    """0..INTRO opening move, then a loop that ends exactly where it starts"""
    t=min(f/INTRO,1);u=2*math.pi*max(0,f-INTRO)/LOOP
    for i,k in enumerate(ORDER):
        q=eo((t-.16-.035*i)/.5)*.55+ez((t-.16-.035*i)/.5)*.45
        P[k].location.y=(OFF[k]*q+.9*math.sin(u+i*.7)-.9*math.sin(i*.7)*(1 if f>=INTRO else 0) if f>INTRO else OFF[k]*q)*.01
        P[k].rotation_euler.y=(1-q)*(.9 if k in('cover','e1','e2','e3') else 0)
    op=2.75 if f<=INTRO else 1.85+.9*math.cos(u)
    if last[0]!=round(op,3):phone.iris(P['iris'],op,4.92,4.02);last[0]=round(op,3)
    c=ez(t/.95);A=(.42,1.62,.86);At=(.09,.08,.565);B=(-.98,1.62,.86);Bt=(-.035,.43,.545)
    loc=mix(A,B,c);tg=mix(At,Bt,c)
    if f>INTRO:loc+=Vector((.05*math.sin(u),.03*(1-math.cos(u)),.035*math.sin(u)))
    cam.location=loc;aim(cam,tg);cam.data.lens=62-9*c
    fo=mix((.073,.088,.58),(.073,.52,.58),c);cam.data.dof.focus_distance=(fo-loc).length;cam.data.dof.aperture_fstop=6+3*c
fr=range(*(lambda x,y:(x,y+1))(*map(int,FR.split('-')))) if '-' in FR else [int(x) for x in FR.split(',')]
for f in fr:
    p=f'{S}/{OUT}/{f:04d}.png'
    if os.path.exists(p):continue
    set_frame(f);still(p,W,H,SPP)
