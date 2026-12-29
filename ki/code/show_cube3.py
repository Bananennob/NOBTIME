# python3 code/show_cube3.py video cube3.json out.png [frames a,b,..] : Prüfbild, Oberseite grün, Seiten magenta, Nummer oben links
import sys,os,json,numpy as np;sys.path.insert(0,'/home/claude/nobtime/ki/code')
from cube3lib import raw_frames
from PIL import Image,ImageDraw
v,lf,out=sys.argv[1:4];L=json.load(open(lf))['frames'];W,H,n,get=raw_frames(v)
if len(sys.argv)>4: sel=set(int(x) for x in sys.argv[4].split(','));L=[f for f in L if f['frame'] in sel]
T=int(os.environ.get("T","240"));cols=int(os.environ.get("COLS","6"));ims=[]
for f in L:
    im=Image.fromarray(get(f['frame']));d=ImageDraw.Draw(im);sp=f['sp']
    for nm,x,y in f['pts']:
        r=max(2,sp*0.12);d.ellipse([x-r,y-r,x+r,y+r],outline=(0,255,0) if nm=='U' else (255,0,255),width=2)
    c=f['c'];R=sp*3.6
    im=im.crop((int(c[0]-R),int(c[1]-R),int(c[0]+R),int(c[1]+R))).resize((T,T));d=ImageDraw.Draw(im)
    d.rectangle([0,0,70,14],fill=(0,0,0));d.text((2,1),f"{f['frame']} m{f.get('margin',0):.0f}",fill=(255,255,0));ims.append(im)
rows=(len(ims)+cols-1)//cols;M=Image.new('RGB',(T*cols,T*rows))
for i,im in enumerate(ims): M.paste(im,(T*(i%cols),T*(i//cols)))
M.save(out);print(out,len(ims))
