"""Würfel-Lage selbst bestimmen: vorderste Ecke P + 3 Kantenenden. Bewertung = KI-Seitenwert der 3 Seiten."""
import numpy as np,json,glob,sys,time
from feat import warp,feat
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
def train_face():
    Z=[np.load(f) for f in sorted(glob.glob('syn/c*.npz'))];P=np.vstack([z['FP'] for z in Z]);N=np.vstack([z['FN'] for z in Z])
    X=np.vstack([P,N]);y=np.r_[np.ones(len(P)),np.zeros(len(N))];sc=StandardScaler().fit(X)
    m=LogisticRegression(C=0.05,max_iter=4000).fit(sc.transform(X),y);w=m.coef_[0]/sc.scale_;b=m.intercept_[0]-(sc.mean_*w).sum()
    json.dump(dict(w=w.tolist(),b=float(b)),open('face.json','w'));return w,b
def load_face():
    d=json.load(open('face.json'));return np.array(d['w']),d['b']
FW,FB=None,None
def face_score(img,P,A,B):
    u=(A-P)/3;v=(B-P)/3;c=P+1.5*u+1.5*v
    if np.linalg.norm(u)<2 or np.linalg.norm(v)<2:return -3.0
    return float(feat(warp(img,c,u,v))@FW+FB)
def pose_score(img,X):
    P,A,B,Cc=X[0:2],X[2:4],X[4:6],X[6:8]
    return face_score(img,P,A,B)+face_score(img,P,B,Cc)+face_score(img,P,Cc,A)
def refine(img,X,rng,steps=(0.35,0.18,0.08),n=40):
    sp=np.mean([np.linalg.norm(X[2*k+2:2*k+4]-X[0:2])/3 for k in range(3)])
    best=X.copy();bs=pose_score(img,best)
    for st in steps:
        for _ in range(n):
            Y=best.copy();mode=rng.integers(3)
            if mode==0:Y+=np.tile(rng.normal(0,st*sp,2),4)          # ganze Lage verschieben
            elif mode==1:k=rng.integers(4);Y[2*k:2*k+2]+=rng.normal(0,st*sp,2)  # ein Punkt
            else:Y+=rng.normal(0,st*sp*0.5,8)
            s=pose_score(img,Y)
            if s>bs:best,bs=Y,s
    return best,bs


def grad_img(img):
    f=img.astype(np.float32)
    g=np.zeros(f.shape[:2],np.float32)
    import cv2
    for c in range(3):
        gx=cv2.Sobel(f[...,c],cv2.CV_32F,1,0,ksize=3);gy=cv2.Sobel(f[...,c],cv2.CV_32F,0,1,ksize=3)
        g=np.maximum(g,np.sqrt(gx*gx+gy*gy))
    return cv2.GaussianBlur(g,(0,0),0.8)
T_LINE=np.linspace(0.04,0.96,15);
def _samp(G,pts):
    H,W=G.shape;x=np.clip(np.round(pts[...,0]).astype(int),0,W-1);y=np.clip(np.round(pts[...,1]).astype(int),0,H-1);return G[y,x]
def face_edge(G,P,A,B):
    a=A-P;b=B-P
    if np.linalg.norm(a)<4 or np.linalg.norm(b)<4:return 0.0
    L=[];I=[]
    for i in range(4):
        L.append(P+i/3*b+T_LINE[:,None]*a);L.append(P+i/3*a+T_LINE[:,None]*b)
    for i in range(3):
        for j in range(3):
            for da in (-0.2,0,0.2):
                I.append(P+(j+0.5+da)/3*a+(i+0.5+np.array([-0.2,0,0.2]))[:,None]/3*b)
    l=_samp(G,np.concatenate(L)).mean();inn=_samp(G,np.concatenate(I)).mean()
    return float((l-inn)/(l+inn+20))
def pose_score_edge(G,X):
    P,A,B,Cc=X[0:2],X[2:4],X[4:6],X[6:8]
    return face_edge(G,P,A,B)+face_edge(G,P,B,Cc)+face_edge(G,P,Cc,A)
def refine_edge(G,X,rng,steps=(0.3,0.15,0.07,0.03),n=80):
    sp=np.mean([np.linalg.norm(X[2*k+2:2*k+4]-X[0:2])/3 for k in range(3)])
    best=X.copy();bs=pose_score_edge(G,best)
    for st in steps:
        for _ in range(n):
            Y=best.copy();mode=rng.integers(3)
            if mode==0:Y+=np.tile(rng.normal(0,st*sp,2),4)
            elif mode==1:k=rng.integers(4);Y[2*k:2*k+2]+=rng.normal(0,st*sp,2)
            else:Y+=rng.normal(0,st*sp*0.5,8)
            s=pose_score_edge(G,Y)
            if s>bs:best,bs=Y,s
    return best,bs


LAM=1.0
def rigid_pen(X):
    P=X[0:2];M=np.stack([X[2:4]-P,X[4:6]-P,X[6:8]-P],1)  # 2x3
    G=M@M.T;s2=np.trace(G)/2
    if s2<1:return 5.0
    return float(np.abs(G/s2-np.eye(2)).sum())
def pose_score_rigid(G,X):
    return pose_score_edge(G,X)-LAM*rigid_pen(X)
def refine_rigid(G,X,rng,steps=(0.3,0.15,0.07,0.03),n=80):
    sp=np.mean([np.linalg.norm(X[2*k+2:2*k+4]-X[0:2])/3 for k in range(3)])
    best=X.copy();bs=pose_score_rigid(G,best)
    for st in steps:
        for _ in range(n):
            Y=best.copy();mode=rng.integers(4)
            if mode==0:Y+=np.tile(rng.normal(0,st*sp,2),4)
            elif mode==1:k=rng.integers(4);Y[2*k:2*k+2]+=rng.normal(0,st*sp,2)
            elif mode==2:Y+=rng.normal(0,st*sp*0.5,8)
            else:  # Drehung/Skalierung um die Mitte
                c=(Y[0:2]*2+Y[2:4]+Y[4:6]+Y[6:8])/5;a=rng.normal(0,st*0.3);k=1+rng.normal(0,st*0.2)
                R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])*k
                Y=(((Y.reshape(4,2)-c)@R.T)+c).ravel()
            s=pose_score_rigid(G,Y)
            if s>bs:best,bs=Y,s
    return best,bs


LAMT=0.6
def refine_track(G,X,Xprev,rng,steps=(0.25,0.12,0.06,0.03),n=80):
    sp=np.mean([np.linalg.norm(X[2*k+2:2*k+4]-X[0:2])/3 for k in range(3)])
    f=lambda Y:pose_score_edge(G,Y)-LAM*rigid_pen(Y)-LAMT*np.sqrt(((Y-Xprev).reshape(4,2)**2).sum(1)).mean()/sp
    best=X.copy();bs=f(best)
    for st in steps:
        for _ in range(n):
            Y=best.copy();mode=rng.integers(4)
            if mode==0:Y+=np.tile(rng.normal(0,st*sp,2),4)
            elif mode==1:k=rng.integers(4);Y[2*k:2*k+2]+=rng.normal(0,st*sp,2)
            elif mode==2:Y+=rng.normal(0,st*sp*0.5,8)
            else:
                c=(Y[0:2]*2+Y[2:4]+Y[4:6]+Y[6:8])/5;a=rng.normal(0,st*0.3);k=1+rng.normal(0,st*0.2)
                R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])*k
                Y=(((Y.reshape(4,2)-c)@R.T)+c).ravel()
            s=f(Y)
            if s>bs:best,bs=Y,s
    return best,bs


def solved_term(img,X):
    """Gelöster Würfel: jede Seite einfarbig, Seiten untereinander verschieden."""
    P=X[0:2];E=[X[2+2*k:4+2*k] for k in range(3)];tot=0;means=[]
    H,W=img.shape[:2]
    for a,b in ((0,1),(1,2),(2,0)):
        u=(E[a]-P)/3;v=(E[b]-P)/3;cells=[]
        for i in range(3):
            for j in range(3):
                pts=[P+(j+0.5+da)*u+(i+0.5+db)*v for da in (-0.2,0,0.2) for db in (-0.2,0,0.2)]
                px=np.array([img[int(min(H-1,max(0,p[1]))),int(min(W-1,max(0,p[0])))] for p in pts],np.float32)
                cells.append(np.median(px,0))
        cells=np.array(cells);means.append(cells.mean(0))
        tot+=-np.sqrt(((cells-cells.mean(0))**2).sum(1)).mean()/60
    d=min(np.linalg.norm(means[i]-means[j]) for i,j in ((0,1),(1,2),(0,2)))
    return tot+min(d,80)/80
def refine_solved(img,G,X,rng,steps=(0.5,0.25,0.12,0.06,0.03),n=60):
    sp=np.mean([np.linalg.norm(X[2*k+2:2*k+4]-X[0:2])/3 for k in range(3)])
    f=lambda Y:init_obj(img,G,Y)
    best=X.copy();bs=f(best)
    for st in steps:
        for _ in range(n):
            Y=best.copy();mode=rng.integers(4)
            if mode==0:Y+=np.tile(rng.normal(0,st*sp,2),4)
            elif mode==1:k=rng.integers(4);Y[2*k:2*k+2]+=rng.normal(0,st*sp,2)
            elif mode==2:Y+=rng.normal(0,st*sp*0.5,8)
            else:
                c=(Y[0:2]*2+Y[2:4]+Y[4:6]+Y[6:8])/5;a=rng.normal(0,st*0.3);k=1+rng.normal(0,st*0.2)
                R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])*k
                Y=(((Y.reshape(4,2)-c)@R.T)+c).ravel()
            s=f(Y)
            if s>bs:best,bs=Y,s
    return best,bs


WS=0.0;WH=0.0
def init_obj(img,G,Y):
    return pose_score_edge(G,Y)-LAM*rigid_pen(Y)+WS*solved_term(img,Y)+WH*pose_score(img,Y)


def refine_wide(G,X,rng,n=900,keep=8):
    """Weite Neu-Suche um die letzte Lage: Verschieben (bis 4 Sticker), Drehen in der Bildebene, Skalieren, Ecke wechseln."""
    sp=np.mean([np.linalg.norm(X[2*k+2:2*k+4]-X[0:2])/3 for k in range(3)])
    P=X[0:2];E=[X[2+2*k:4+2*k]-P for k in range(3)];c0=P+0.5*sum(E)
    H,W=G.shape;cands=[]
    for _ in range(n):
        a=rng.uniform(-np.pi/3,np.pi/3);k=np.exp(rng.normal(0,0.2));R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])*k
        c=c0+rng.normal(0,1.6*sp,2)
        Es=[R@e for e in E]
        # andere sichtbare Ecke: eine Kante umdrehen
        if rng.random()<0.3:
            j=rng.integers(3);Ps=c-0.5*sum(Es)+Es[j];Es[j]=-Es[j]
        else:Ps=c-0.5*sum(Es)
        Y=np.concatenate([Ps]+[Ps+e for e in Es])
        if Y[0::2].min()<0 or Y[0::2].max()>W or Y[1::2].min()<0 or Y[1::2].max()>H:continue
        cands.append((pose_score_edge(G,Y)-LAM*rigid_pen(Y),Y))
    cands.sort(key=lambda t:-t[0]);best=None
    for s,Y in cands[:keep]:
        Z,sz=refine_track(G,Y,Y.copy(),rng)
        if best is None or sz>best[1]:best=(Z,sz)
    return best
