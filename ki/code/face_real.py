"""Seiten-Erkenner (Detektor, 936 Merkmale wie feat.py/kimodel.js) mit ECHTEN Positiven trainieren.
Positive: t3 Oberseite aus gt_t3.json (123 Frames), t1 Hand-Labels (labels/faces_t1.json); je 4 Drehungen.
Negative: verschobene/skalierte/gedrehte Fenster um die echte Seite (harte Negative) + Zufallsfenster.
Messung: pro Testframe Top-1 unter echter Seite + 400 Kandidaten (Treffer = Mitte < 0.5 Sticker, Größe +-25 %)."""
import sys,json,struct,numpy as np,time
from feat import warp,feat
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
def load_raw(p):
    b=open(p,'rb').read();w,h,n=struct.unpack('<3I',b[:12]);return np.frombuffer(b,np.uint8,offset=12).reshape(n,h,w,4)[...,:3]
def grid_from_corners(C):
    C=np.array(C,float);c=C.mean(0);u=((C[1]-C[0])+(C[2]-C[3]))/6;v=((C[3]-C[0])+(C[2]-C[1]))/6;return c,u,v
def load_pos(ki):
    out=[]
    g=json.load(open(ki+'/gt_t3.json'));fr=g['frames'];fr=eval(fr) if isinstance(fr,str) else fr
    for k,f in enumerate(fr):
        a=f['grid'];out.append(('t3',k,np.array(a[0:2]),np.array(a[2:4]),np.array(a[4:6])))
    for f in json.load(open(ki+'/labels/faces_t1.json'))['faces']:
        c,u,v=grid_from_corners(f['corners']);out.append(('t1',f['frame'],c,u,v))
    return out
def rot(u,v,a):
    R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]);return R@u,R@v
def negs(rng,c,u,v,n,W=432,H=768):
    s=np.sqrt(abs(u[0]*v[1]-u[1]*v[0]));out=[]
    for i in range(n):
        m=rng.integers(5)
        if m==0:   # verschoben (Sticker-Raster passt evtl. noch -> hart)
            d=rng.choice([-1,1],2)*rng.choice([1/3,0.5,2/3,1,1.5],2)*rng.integers(0,2,2)
            if not d.any():d=np.array([1.0,0])
            out.append((c+d[0]*u*3/3*3/3+d[1]*v,u,v)) if False else out.append((c+d[0]*u+d[1]*v,u,v))
        elif m==1: f=rng.choice([0.5,0.66,1.5,2.0]);out.append((c+rng.normal(0,0.3,2)*s,u*f,v*f))  # Größe falsch
        elif m==2: a=rng.uniform(0.25,0.6)*rng.choice([-1,1]);uu,vv=rot(u,v,a);out.append((c,uu,vv))
        elif m==3: f=rng.choice([0.33,0.66]);out.append((c+rng.choice([-1,1])*u*rng.uniform(0.6,1.2)+rng.choice([-1,1])*v*rng.uniform(0.6,1.2),u*f,v*f))  # Teil der Seite (2x2/1x1)
        else:
            sz=rng.uniform(8,45);a=rng.uniform(0,np.pi/2);uu=np.array([np.cos(a),np.sin(a)])*sz;vv=np.array([-uu[1],uu[0]])*rng.uniform(0.7,1.3)
            out.append((np.array([rng.uniform(40,W-40),rng.uniform(40,H-40)]),uu,vv))
    return out
def feats(img,L):return np.array([feat(warp(img,c,u,v)) for c,u,v in L],np.float32)
def build(pos,vids,rng,nneg=40):
    X=[];y=[];meta=[]
    for (vn,k,c,u,v) in pos:
        img=vids[vn][k];P=[];uu,vv=u,v
        for r in range(4):P.append((c,uu,vv));uu,vv=vv,-uu
        N=negs(rng,c,u,v,nneg);X.append(feats(img,P));y+= [1]*4;X.append(feats(img,N));y+=[0]*len(N)
    return np.vstack(X),np.array(y)
def fit(X,y,C=0.05):
    sc=StandardScaler().fit(X);m=LogisticRegression(C=C,max_iter=3000,class_weight='balanced').fit(sc.transform(X),y)
    w=m.coef_[0]/sc.scale_;b=m.intercept_[0]-(sc.mean_*w).sum();return w,b
def hit(c,u,v,C,U,V):
    s=np.linalg.norm(U);return np.linalg.norm(c-C)<0.5*s and abs(np.linalg.norm(u)/s-1)<0.25
def evaluate(models,pos,vids,seed=7,ncand=400):
    rng=np.random.default_rng(seed);res={k:[] for k in models}
    for (vn,k,c,u,v) in pos:
        img=vids[vn][k];L=[(c,u,v)]+negs(rng,c,u,v,ncand);F=feats(img,L)
        for name,(w,b) in models.items():
            s=F@w+b;j=int(np.argmax(s));res[name].append(hit(*L[j],c,u,v))
    return {k:round(float(np.mean(v)),3) for k,v in res.items()}
if __name__=='__main__':
    ki=sys.argv[1] if len(sys.argv)>1 else '/home/claude/nobtime/ki'
    vids={'t1':load_raw('/home/claude/nv/t1.raw'),'t3':load_raw('/home/claude/nv/t3.raw')}
    pos=load_pos(ki);rng=np.random.default_rng(0)
    old=json.load(open('dall.json'));old=(np.array(old['w']),old['b'])
    fo=json.load(open('face.json'));fo=(np.array(fo['w']),fo['b'])
    # Split A: t3 Frames 0-61 trainieren, Test t3 62-122 + alle t1
    tr=[p for p in pos if p[0]=='t3' and p[1]<62];te=[p for p in pos if not(p[0]=='t3' and p[1]<62)]
    t=time.time();X,y=build(tr,vids,rng);print('Train',X.shape,round(time.time()-t),'s')
    wA=fit(X,y)
    print('Split A (Train t3 0-61) Test t3 62-122:',evaluate({'dall(alt)':old,'face(alt)':fo,'neu':wA},[p for p in te if p[0]=='t3'],vids))
    print('Split A Test t1 (kein t1 im Training):',evaluate({'dall(alt)':old,'face(alt)':fo,'neu':wA},[p for p in te if p[0]=='t1'],vids))
    # Split B: alles t3 trainieren -> t1 (anderer Kamerawinkel)
    X2,y2=build([p for p in pos if p[0]=='t3'],vids,rng);wB=fit(X2,y2)
    print('Split B (Train ganz t3) Test t1:',evaluate({'dall(alt)':old,'neu':wB},[p for p in pos if p[0]=='t1'],vids))
    np.save('real/XA.npy',X2);np.save('real/yA.npy',y2)
    json.dump(dict(w=wB[0].tolist(),b=float(wB[1])),open('real/det_t3.json','w'))
