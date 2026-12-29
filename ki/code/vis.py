import json,sys,numpy as np
from PIL import Image,ImageDraw
v=sys.argv[1];R=json.load(open(sys.argv[2]));G=json.load(open('/home/claude/nobtime/ki/gt_s1r.json'))['frames']
ks=[int(x) for x in sys.argv[3].split(',')];out=sys.argv[4]
raw=open(f'/home/claude/nv/{v}.raw','rb');hd=np.frombuffer(raw.read(12),dtype=np.uint32);w,h,n=map(int,hd)
ims=[]
for k in ks:
  raw.seek(12+k*w*h*4);a=np.frombuffer(raw.read(w*h*4),dtype=np.uint8).reshape(h,w,4)[:,:,:3]
  im=Image.fromarray(a.copy());d=ImageDraw.Draw(im)
  def grid(cx,cy,ux,uy,vx,vy,col):
    for t in [-1.5,-0.5,0.5,1.5]:
      d.line([(cx+t*ux-1.5*vx,cy+t*uy-1.5*vy),(cx+t*ux+1.5*vx,cy+t*uy+1.5*vy)],fill=col,width=1)
      d.line([(cx+t*vx-1.5*ux,cy+t*vy-1.5*uy),(cx+t*vx+1.5*ux,cy+t*vy+1.5*uy)],fill=col,width=1)
  g=G[k]['grid'];grid(*g,(0,255,0))
  r=R[k]
  if r and 'ux' in r: grid(r['cx'],r['cy'],r['ux'],r['uy'],r['vx'],r['vy'],(255,0,255))
  elif r: d.ellipse([r['cx']-4,r['cy']-4,r['cx']+4,r['cy']+4],outline=(255,0,255),width=2)
  cx,cy=g[0],g[1];im=im.crop((int(cx-130),int(cy-130),int(cx+130),int(cy+130))).resize((390,390));ims.append(im)
W=Image.new('RGB',(390*len(ims),390));[W.paste(im,(390*i,0)) for i,im in enumerate(ims)];W.save(out)
