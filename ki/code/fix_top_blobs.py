# python3 code/fix_top_blobs.py labels/cube3_<v>.json blobs.json out.json [min_versatz=0.15]
# Oberseiten-Label nachziehen: je Frame Label-Sticker <-> nächster Fleck (< 0.6 Sticker), affines Gitter c,u,v per kleinster Quadrate
# (mind. 5 Paare, Restfehler-Median < 0.12 Sticker). Übernommen nur, wenn sich das Gitter um mehr als min_versatz Sticker verschiebt.
# Seitenpunkte werden mit dem alten w neu gesetzt. Alte Werte bleiben als c_h1,u_h1,v_h1. Ergebnis IMMER per Prüfbild ansehen;
# die Messung gegen nachgezogene Labels ist nicht unabhängig vom Fleckfinder (beides ehrlich getrennt berichten).
import sys,os,json,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cube3lib import points
lf,bf,of=sys.argv[1:4];mv=float(sys.argv[4]) if len(sys.argv)>4 else 0.15
L=json.load(open(lf));B=json.load(open(bf))['blobs'];ch=[]
for f in L['frames']:
    if not f.get('top_ok') or str(f['frame']) not in B: continue
    X=np.array([[b['x'],b['y']] for b in B[str(f['frame'])]]);sp=f['sp']
    if len(X)==0: continue
    c,u,v=map(np.array,(f['c'],f['u'],f['v']));A=[];Y=[]
    for i in (-1,0,1):
        for j in (-1,0,1):
            p=c+i*u+j*v;d=np.hypot(*(X-p).T);k=d.argmin()
            if d[k]<0.6*sp: A.append([1,i,j]);Y.append(X[k])
    if len(A)<5: continue
    A=np.array(A,float);Y=np.array(Y);M,res,rk,_=np.linalg.lstsq(A,Y,rcond=None)
    if rk<3: continue
    r=np.hypot(*(A@M-Y).T)/sp
    if np.median(r)>0.12: continue
    c2,u2,v2=M[0],M[1],M[2]
    shift=max(np.hypot(*((c2+i*u2+j*v2)-(c+i*u+j*v)))/sp for i in (-1,0,1) for j in (-1,0,1))
    if shift<mv: continue
    f['c_h1'],f['u_h1'],f['v_h1']=f['c'],f['u'],f['v']
    f['c'],f['u'],f['v']=[round(float(x),2) for x in c2],[round(float(x),2) for x in u2],[round(float(x),2) for x in v2]
    f['sp']=round(float((np.hypot(*u2)+np.hypot(*v2))/2),2)
    f['pts']=[[nm,round(float(p[0]),1),round(float(p[1]),1)] for nm,p in points(c2,u2,v2,f['w'])]
    f['fix_h2']=round(float(shift),2);ch.append((f['frame'],round(float(shift),2),len(A)))
print('nachgezogen',len(ch),ch)
json.dump(L,open(of,'w'))
