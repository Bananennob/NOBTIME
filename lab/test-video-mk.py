import json,random,math,sys
from PIL import Image,ImageDraw,ImageFilter
d=json.load(open('fv3/frames.json'));W,H=640,480
# Farben wie bei einer Webcam im Zimmer (aus echten Fotos gemessen)
COL=[(245,232,200),(150,18,28),(0,95,10),(225,195,40),(123,32,10),(15,55,165)]
SKIN=(104,44,20)
random.seed(1)
bg=Image.new('RGB',(W,H),(18,18,20));dr=ImageDraw.Draw(bg)
dr.rectangle([0,0,W,120],fill=(200,192,170))  # helle Wand/Ständer
for k in range(16):
  cx,cy=random.randint(0,W),random.randint(140,H)
  for r in range(10,180,20): dr.ellipse([cx-r,cy-r*0.6,cx+r,cy+r*0.6],outline=(185,185,185),width=1)
out=open('fv3/cam.y4m','wb');out.write(f'YUV4MPEG2 W{W} H{H} F30:1 Ip A1:1 C420jpeg\n'.encode())
for fi,F in enumerate(d['frames']):
  im=bg.copy();dr=ImageDraw.Draw(im)
  for p in F['polys']:
    base=COL[p['c']];f=0.75+0.35*max(0,p['l'])
    col=tuple(min(255,max(0,int(v*f)+random.randint(-6,6))) for v in base)
    dr.polygon([tuple(q) for q in p['pts']],fill=col,outline=(30,30,30))
  cx,cy,s=F['cx'],F['cy'],F['s']
  # Hände links und rechts am Würfel
  dr.ellipse([cx-2.6*s,cy-0.2*s,cx-1.1*s,cy+2.4*s],fill=SKIN);dr.ellipse([cx+1.1*s,cy-0.4*s,cx+2.6*s,cy+2.2*s],fill=SKIN)
  dr.ellipse([cx-1.7*s,cy+1.2*s,cx-0.6*s,cy+2.3*s],fill=SKIN)  # Daumen vorne unten
  if fi%61<10: dr.ellipse([cx-0.3*s,cy-2.3*s,cx+0.7*s,cy-1.3*s],fill=SKIN)
  im=im.filter(ImageFilter.GaussianBlur(1.0))
  y=im.convert('YCbCr');Y,Cb,Cr=y.split()
  out.write(b'FRAME\n');out.write(Y.tobytes());out.write(Cb.resize((W//2,H//2)).tobytes());out.write(Cr.resize((W//2,H//2)).tobytes())
  if fi in (60,200): im.save(f'fv3/f{fi}.png')
out.close()
