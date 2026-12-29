# python3 code/vis_stick.py video reads.json cube3.json out.png [frames]: Label grün (Oberseite) / magenta (Seiten), Engine gelbe Kreuze
import sys,os,json,numpy as np;sys.path.insert(0,'/home/claude/nobtime/ki/code')
from cube3lib import raw_frames
from PIL import Image,ImageDraw
v,rf,lf,out=sys.argv[1:5];R=json.load(open(rf));L=json.load(open(lf))['frames'];W,H,n,get=raw_frames(v)
if len(sys.argv)>5: sel=set(int(x) for x in sys.argv[5].split(','));L=[f for f in L if f['frame'] in sel]
T=260;cols=6;ims=[]
for f in L:
    im=Image.fromarray(get(f['frame']));d=ImageDraw.Draw(im);sp=f['sp'];r=R[f['frame']]
    for nm,x,y in f['pts']:
        q=max(2,sp*0.1);d.ellipse([x-q,y-q,x+q,y+q],outline=(0,255,0) if nm=='U' else (255,0,255),width=2)
    if r:
        E=r['pts'] if 'pts' in r else [{'x':r['cx']+i*r['ux']+j*r['vx'],'y':r['cy']+i*r['uy']+j*r['vy']} for i in (-1,0,1) for j in (-1,0,1)]
        for p in E:
            x,y=p['x'],p['y'];q=sp*0.12;d.line([x-q,y-q,x+q,y+q],fill=(255,255,0),width=2);d.line([x-q,y+q,x+q,y-q],fill=(255,255,0),width=2)
    c=f['c'];R2=sp*3.4
    im=im.crop((int(c[0]-R2),int(c[1]-R2),int(c[0]+R2),int(c[1]+R2))).resize((T,T));d=ImageDraw.Draw(im)
    d.rectangle([0,0,40,13],fill=(0,0,0));d.text((2,1),str(f['frame']),fill=(255,255,255));ims.append(im)
rows=(len(ims)+cols-1)//cols;M=Image.new('RGB',(T*cols,T*rows))
for i,im in enumerate(ims): M.paste(im,(T*(i%cols),T*(i//cols)))
M.save(out);print(out)
