# Silicon, circuit and marking textures for the chip film. Run with normal Python: chip_textures.py
import os;os.chdir(os.environ.get('RENDER_DIR','work'));os.makedirs('textures',exist_ok=True)
import numpy as np;from PIL import Image,ImageDraw,ImageFont,ImageFilter;import random
random.seed(7);np.random.seed(7)
# ---- silicon: blocks of different fine structure, like a die photo ----
N=2048;H=np.zeros((N,N),np.float32);C=np.zeros((N,N),np.float32)
def fill(x,y,w,h):
    k=random.random();p=random.choice([4,6,8,12]);yy,xx=np.mgrid[0:h,0:w];b=.35+.5*random.random()
    if k<.4:t=((xx//(p//2))%2)*((yy//(p*2))%5>0)
    elif k<.7:t=((yy//(p//2))%2)*((xx//(p*3))%7>0)
    elif k<.88:t=((xx%(p*2)>1)&(yy%(p*2)>1)).astype(float)
    else:t=(np.random.rand(h//4+1,w//4+1)>.5).repeat(4,0).repeat(4,1)[:h,:w]
    H[y:y+h,x:x+w]=.35+.45*t*b;C[y:y+h,x:x+w]=b
def split(x,y,w,h,d):
    if d==0 or min(w,h)<70 or(d<3 and random.random()<.2):
        g=3;fill(x+g,y+g,max(w-2*g,4),max(h-2*g,4));return
    r=random.choice([.33,.5,.5,.62])
    if w>h:s=int(w*r);split(x,y,s,h,d-1);split(x+s,y,w-s,h,d-1)
    else:s=int(h*r);split(x,y,w,s,d-1);split(x,y+s,w,h-s,d-1)
split(60,60,N-120,N-120,8)
# repeated cores: big tiles that look alike
def tile(x,y,w,h,src):H[y:y+h,x:x+w]=H[src[1]:src[1]+h,src[0]:src[0]+w];C[y:y+h,x:x+w]=C[src[1]:src[1]+h,src[0]:src[0]+w]
for i in range(1,4):tile(120+i*300,140,290,420,(120,140))
for j in range(2):
    for i in range(6):tile(900+i*170,1180+j*330,162,320,(900,1180))
for i in range(0,N-40,22):
    for a,b in((i+20,14),(i+20,N-34)):H[b:b+20,a:a+13]=1;H[a:a+13,b:b+20]=1
Image.fromarray((np.clip(H,0,1)*255).astype('uint8')).save('textures/die_h.png');Image.fromarray((np.clip(C,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)).save('textures/die_c.png')
# ---- circuit traces, 45 degree routing ----
def traces(W,Hh,box,n,step,path,vias=900,wd=5):
    im=Image.new('L',(W,Hh),0);d=ImageDraw.Draw(im);x0,y0,x1,y1=box
    for side in range(4):
        L=(x1-x0) if side%2==0 else (y1-y0);c=L//step
        for i in range(c):
            t=i*step+step//2;u=(i-c/2)/(c/2);dg=int(abs(u)*n*(.6+.5*random.random()));ln=random.randint(120,900)
            if side==0:p=[(x0+t,y0)];p+=[(x0+t,y0-40-dg//3)];s=np.sign(u);p+=[(p[-1][0]+s*dg,p[-1][1]-dg)];p+=[(p[-1][0],p[-1][1]-ln)]
            elif side==2:p=[(x0+t,y1)];p+=[(x0+t,y1+40+dg//3)];s=np.sign(u);p+=[(p[-1][0]+s*dg,p[-1][1]+dg)];p+=[(p[-1][0],p[-1][1]+ln)]
            elif side==1:p=[(x1,y0+t)];p+=[(x1+40+dg//3,y0+t)];s=np.sign(u);p+=[(p[-1][0]+dg,p[-1][1]+s*dg)];p+=[(p[-1][0]+ln,p[-1][1])]
            else:p=[(x0,y0+t)];p+=[(x0-40-dg//3,y0+t)];s=np.sign(u);p+=[(p[-1][0]-dg,p[-1][1]+s*dg)];p+=[(p[-1][0]-ln,p[-1][1])]
            d.line(p,fill=255,width=wd,joint='curve');q=p[-1];r=wd*1.6;d.ellipse([q[0]-r,q[1]-r,q[0]+r,q[1]+r],fill=255)
    for _ in range(vias):
        a,b=random.randrange(W),random.randrange(Hh);r=random.choice([5,7,9])
        if not(x0<a<x1 and y0<b<y1):d.ellipse([a-r,b-r,a+r,b+r],outline=255,width=3)
    im.save(path)
traces(4096,4096,(1450,1450,2646,2646),520,17,'textures/board.png',2600,6)
traces(2560,2048,(500,420,2060,1628),180,13,'textures/sub.png',200,5)
# ---- laser marking on the package ----
f=lambda s,b=True:ImageFont.truetype('C:/Windows/Fonts/segoeui%s.ttf'%('b' if b else ''),s)
im=Image.new('L',(2048,2048),0);d=ImageDraw.Draw(im);d.text((1024,880),'A20',font=f(620),fill=255,anchor='mm');d.text((1024,1330),'PRO',font=f(250),fill=255,anchor='mm')
d.text((1024,1720),'2 nm   2636   DS',font=f(64,False),fill=170,anchor='mm');d.ellipse([150,150,220,220],fill=200);im.save('textures/mark.png')
im=Image.new('L',(1024,2048),0);d=ImageDraw.Draw(im)
for i,t in enumerate(['DRAM','MEMORY','K3 4096','2636']):d.text((512,700+i*170),t,font=f(150 if i<2 else 100,i<2),fill=230-40*i,anchor='mm')
im.save('textures/dram.png')
