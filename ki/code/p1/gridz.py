# python3 gridz.py v frames cx,cy[;cx,cy...] out.jpg : 4x-Zoom (120x120 px) mit 10-px-Gitter und Achsbeschriftung zum Ablesen, ohne Tracker-Overlays
import sys,numpy as np
from PIL import Image,ImageDraw
v,frs,cs,of=sys.argv[1:5];frs=[int(x) for x in frs.split(',')];cs=[[int(float(t)) for t in c.split(',')] for c in cs.split(';')]
raw=open('/home/claude/nv/%s.raw'%v,'rb').read();w,h,n=[int(x) for x in np.frombuffer(raw[:12],'<u4')]
Z=4;R=60;tiles=[]
for f,(cx,cy) in zip(frs,cs):
  a=np.frombuffer(raw,np.uint8,w*h*4,12+f*w*h*4).reshape(h,w,4)[:,:,:3]
  x0,y0=(cx-R)//10*10,(cy-R)//10*10
  im=Image.fromarray(a[y0:y0+2*R,x0:x0+2*R].copy()).resize((2*R*Z,2*R*Z),Image.LANCZOS);d=ImageDraw.Draw(im)
  for k in range(0,2*R+1,10):
    col=(255,255,0) if (x0+k)%50==0 else (90,90,90)
    d.line((k*Z,0,k*Z,2*R*Z),fill=col,width=1);d.text((k*Z+2,2),str(x0+k),fill=(255,255,0))
    col=(255,255,0) if (y0+k)%50==0 else (90,90,90)
    d.line((0,k*Z,2*R*Z,k*Z),fill=col,width=1);d.text((2,k*Z+2),str(y0+k),fill=(255,255,0))
  d.text((200,2),'F%d'%f,fill=(255,0,255));tiles.append(im)
o=Image.new('RGB',(2*R*Z*len(tiles),2*R*Z));[o.paste(t,(k*2*R*Z,0)) for k,t in enumerate(tiles)];o.save(of,quality=92)
