# python3 cropgrid.py video gtr.json gt.json out.png k1,k2,... -> vergrößerte Ausschnitte: Hand-Gitter rot, eingerastet grün (gut) / gelb
import sys,json,struct,numpy as np
from PIL import Image,ImageDraw
v,gf,hf,out,ks=sys.argv[1:6];G=json.load(open(gf))['frames'];H=json.load(open(hf))['frames'];ks=[int(x) for x in ks.split(',')]
raw=open(f'/home/claude/nv/{v}.raw','rb').read();w,h,n=struct.unpack('<3I',raw[:12])
def draw(d,g,col,o):
  cx,cy,ux,uy,vx,vy=g;cx-=o[0];cy-=o[1];cx*=2;cy*=2;ux*=2;uy*=2;vx*=2;vy*=2
  for t in [-1.5,-0.5,0.5,1.5]:
    d.line([(cx+t*ux-1.5*vx,cy+t*uy-1.5*vy),(cx+t*ux+1.5*vx,cy+t*uy+1.5*vy)],fill=col,width=2)
    d.line([(cx-1.5*ux+t*vx,cy-1.5*uy+t*vy),(cx+1.5*ux+t*vx,cy+1.5*uy+t*vy)],fill=col,width=2)
T=[]
for k in ks:
  a=np.frombuffer(raw,np.uint8,w*h*4,12+k*w*h*4).reshape(h,w,4)[:,:,:3]
  cx,cy=G[k]['grid'][:2];x0=int(max(0,min(w-160,cx-80)));y0=int(max(0,min(h-160,cy-80)))
  im=Image.fromarray(a[y0:y0+160,x0:x0+160].copy()).resize((320,320));d=ImageDraw.Draw(im)
  draw(d,H[k]['grid'],(255,0,0),(x0,y0));f=G[k];draw(d,f['grid'],(0,255,0) if f['good'] else (255,255,0),(x0,y0))
  d.rectangle([0,0,320,14],fill=(0,0,0));d.text((4,2),f"{k} {f['top']} s{f['s']} m{f['margin']}",fill=(255,255,255))
  T.append(im)
c=8;r=(len(T)+c-1)//c;S=Image.new('RGB',(320*c,320*r))
for i,t in enumerate(T):S.paste(t,((i%c)*320,(i//c)*320))
S.save(out)
