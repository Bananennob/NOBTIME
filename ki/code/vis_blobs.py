# python3 code/vis_blobs.py video blobs.json labels/cube3_<v>.json out.png [frames,...]
# Prüfbild: links Ausschnitt mit Label-Punkten (grün = Oberseite, magenta = Seiten) und Flecken (Kreuz in Fleckfarbe, Kreis = 0.3 Sticker um Label),
# rechts die Farbklassen-Karte (Pixel -> Würfelfarbe, schwarz = keine).
import sys,os,json,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cube3lib import raw_frames
from blobs import classify
from PIL import Image,ImageDraw
v,bf,lf,out=sys.argv[1:5];B=json.load(open(bf));L={f['frame']:f for f in json.load(open(lf))['frames']}
W,H,n,get=raw_frames(v);C=np.array(B['palette'])
fr=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else [int(k) for k in list(B['blobs'])[::max(1,len(B['blobs'])//6)]][:6]
COL={'w':(255,255,255),'y':(255,230,0),'r':(230,0,0),'o':(255,140,0),'g':(0,200,0),'b':(0,90,255)};NM=list(COL)
T=360;tiles=[]
for k in fr:
    f=L[k];im=get(k);sp=f['sp'];c=np.array(f['c']);R2=3.2*sp
    x0,y0=int(c[0]-R2),int(c[1]-R2)
    a=classify(im,C);cm=np.zeros(im.shape,np.uint8)
    for j,nm in enumerate(NM): cm[a==j]=COL[nm]
    pa=Image.fromarray(im);pb=Image.fromarray(cm)
    for P in (pa,pb):
        d=ImageDraw.Draw(P)
        for p in f['pts']:
            col=(0,255,0) if p[0]=='U' else (255,0,255);r=0.3*sp
            d.ellipse((p[1]-r,p[2]-r,p[1]+r,p[2]+r),outline=col)
        for b in B['blobs'][str(k)]:
            d.line((b['x']-5,b['y'],b['x']+5,b['y']),fill=(0,0,0),width=3);d.line((b['x'],b['y']-5,b['x'],b['y']+5),fill=(0,0,0),width=3)
            d.line((b['x']-4,b['y'],b['x']+4,b['y']),fill=COL[b['c']]);d.line((b['x'],b['y']-4,b['x'],b['y']+4),fill=COL[b['c']])
    box=(x0,y0,int(x0+2*R2),int(y0+2*R2))
    t=Image.new('RGB',(2*T,T+16));t.paste(pa.crop(box).resize((T,T)),(0,16));t.paste(pb.crop(box).resize((T,T)),(T,16))
    ImageDraw.Draw(t).text((4,2),f'{v} frame {k}',fill=(255,255,0));tiles.append(t)
cols=2;rows=(len(tiles)+1)//2;O=Image.new('RGB',(cols*2*T,rows*(T+16)))
for i,t in enumerate(tiles): O.paste(t,((i%cols)*2*T,(i//cols)*(T+16)))
O.save(out)
