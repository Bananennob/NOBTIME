# python3 showgrid.py video gtr.json out.png [frames,komma] -> Prüfbild: Hand-Gitter (rot) und eingerastetes Gitter (grün, gut) / gelb (nicht gut)
import sys,json,struct,numpy as np
from PIL import Image,ImageDraw
v,gf,out=sys.argv[1:4];G=json.load(open(gf))['frames'];H=json.load(open(sys.argv[5]))['frames'] if len(sys.argv)>5 else None
raw=open(f'/home/claude/nv/{v}.raw','rb').read();w,h,n=struct.unpack('<3I',raw[:12])
ks=[int(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 and sys.argv[4] else list(range(0,len(G),8))
tiles=[]
def draw(d,g,col):
  cx,cy,ux,uy,vx,vy=g
  for t in [-1.5,-0.5,0.5,1.5]:
    d.line([(cx+t*ux-1.5*vx,cy+t*uy-1.5*vy),(cx+t*ux+1.5*vx,cy+t*uy+1.5*vy)],fill=col,width=2)
    d.line([(cx-1.5*ux+t*vx,cy-1.5*uy+t*vy),(cx+1.5*ux+t*vx,cy+1.5*uy+t*vy)],fill=col,width=2)
for k in ks:
  a=np.frombuffer(raw,np.uint8,w*h*4,12+k*w*h*4).reshape(h,w,4)[:,:,:3];im=Image.fromarray(a.copy());d=ImageDraw.Draw(im)
  if H: draw(d,H[k]['grid'],(255,0,0))
  f=G[k];draw(d,f['grid'],(0,255,0) if f.get('good') else (255,255,0))
  d.text((5,5),f"{k} s{f.get('s')} m{f.get('margin')}",fill=(255,255,255))
  tiles.append(im.resize((w//2,h//2)))
cols=8;rows=(len(tiles)+cols-1)//cols;S=Image.new('RGB',(cols*w//2,rows*h//2))
for i,t in enumerate(tiles):S.paste(t,((i%cols)*w//2,(i//cols)*h//2))
S.save(out)
