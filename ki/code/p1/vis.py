# python3 vis.py v track.json frames out.jpg : Bild mit Flecken (kleine Punkte), Track-Oberseite (rot), Label-Mitte (grün)
import sys,json,numpy as np
from PIL import Image,ImageDraw
v,tf,frs,of=sys.argv[1:5];frs=[int(x) for x in frs.split(',')]
raw=open('/home/claude/nv/%s.raw'%v,'rb').read();w,h,n=np.frombuffer(raw[:12],'<u4')
T=json.load(open(tf));B=json.load(open('blobs_%s.json'%v))['Bs'];L={f['frame']:f for f in json.load(open('/home/claude/nobtime/ki/labels/cube3_%s.json'%v))['frames']}
col={'w':(255,255,255),'y':(255,255,0),'r':(255,0,0),'o':(255,140,0),'g':(0,255,0),'b':(0,80,255),None:(128,128,128)}
ims=[]
for f in frs:
  a=np.frombuffer(raw,np.uint8,w*h*4,12+f*w*h*4).reshape(h,w,4)[:,:,:3]
  im=Image.fromarray(a.copy());d=ImageDraw.Draw(im)
  for b in B[f]: d.rectangle([b['x']-2,b['y']-2,b['x']+2,b['y']+2],outline=col[b['c']])
  r=T.get(str(f))
  if r:
    for p in r['pts']:
      c=(255,0,0) if p['f']=='U' else (255,0,255)
      d.ellipse([p['x']-4,p['y']-4,p['x']+4,p['y']+4],outline=c,width=2)
    if r.get('c'):cx,cy=r['c'];d.line([cx-8,cy,cx+8,cy],fill=(255,0,0),width=2);d.line([cx,cy-8,cx,cy+8],fill=(255,0,0),width=2)
  if f in L:
    cx,cy=L[f]['c'];d.line([cx-10,cy-10,cx+10,cy+10],fill=(0,255,0),width=3);d.line([cx-10,cy+10,cx+10,cy-10],fill=(0,255,0),width=3)
  d.text((5,5),'%s f%d'%(v,f),fill=(255,255,0));ims.append(im.crop((0,150,432,650)))
W=Image.new('RGB',(432*len(ims),500))
for i,im in enumerate(ims):W.paste(im,(432*i,0))
W.save(of,quality=85)
