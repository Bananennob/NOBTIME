# python3 zoom.py v track.json ct.json labels frames out.jpg : Zoom um Label-Mitte, grün=Label-Gitter, rot=Fusion-Gitter, gelb=Engine-Mitte
import sys,json,numpy as np
from PIL import Image,ImageDraw
v,tf,cf,lf,frs,of=sys.argv[1:7];frs=[int(x) for x in frs.split(',')]
raw=open('/home/claude/nv/%s.raw'%v,'rb').read();w,h,n=np.frombuffer(raw[:12],'<u4');w,h=int(w),int(h)
T=json.load(open(tf));C=json.load(open(cf))['path'];L={f['frame']:f for f in json.load(open(lf))['frames']}
tiles=[]
for f in frs:
  a=np.frombuffer(raw,np.uint8,w*h*4,12+f*w*h*4).reshape(h,w,4)[:,:,:3]
  im=Image.fromarray(a.copy());d=ImageDraw.Draw(im)
  lb=L.get(f);
  if lb:
    for p in lb['pts']:
      if p[0]=='U':d.ellipse((p[1]-3,p[2]-3,p[1]+3,p[2]+3),outline=(0,255,0),width=2)
    cx,cy=lb['c']
  t=T.get(str(f))
  if t:
    for p in t['pts']:
      if p['f']=='U':d.line((p['x']-4,p['y'],p['x']+4,p['y']),fill=(255,0,0),width=2);d.line((p['x'],p['y']-4,p['x'],p['y']+4),fill=(255,0,0),width=2)
    if not lb:cx,cy=t['c']
  e=C[f] if isinstance(C,list) else C.get(str(f))
  if e:d.rectangle((e['cx']-4,e['cy']-4,e['cx']+4,e['cy']+4),outline=(255,255,0),width=2)
  R=110;cr=im.crop((int(cx-R),int(cy-R),int(cx+R),int(cy+R))).resize((440,440));ImageDraw.Draw(cr).text((5,5),str(f),fill=(255,255,0));tiles.append(cr)
o=Image.new('RGB',(440*len(tiles),440));[o.paste(t,(k*440,0)) for k,t in enumerate(tiles)];o.save(of)
