"""Ganzbild-Suche wie in der App (Schritt 0.6 Sticker, 4 Winkel, Größe 0.85/1/1.15) mit einem Detektor.
Messung: Top-1 bzw. Top-3 (mit Abstand) trifft die echte Seite (Mitte < 0.6 Sticker).
Harte Negative: hoch bewertete falsche Fenster (Hard-Negative-Mining)."""
import sys,json,numpy as np,time
from feat import warp,feat
from face_real import load_raw,load_pos,build,fit,negs,feats
def windows(c,u,v,W=432,H=768,scales=(1,)):
    sp=np.linalg.norm(u);L=[]
    for k in scales:
        s=sp*k
        for a in np.arange(4)*np.pi/8:
            uu=np.array([np.cos(a),np.sin(a)])*s;vv=np.array([-uu[1],uu[0]])
            for cy in np.arange(s*1.5,H-s*1.5,sp*0.6):
                for cx in np.arange(s*1.5,W-s*1.5,sp*0.6):L.append((np.array([cx,cy]),uu,vv))
    return L
def scanF(p,models):
    vn,k,c,u,v=p;L,F=cached(p);return scan(None,c,u,v,models,L,F)[0]
def scan(img,c,u,v,models,L=None,F=None):
    if L is None:L=windows(c,u,v);F=feats(img,L)
    sp=np.linalg.norm(u);out={}
    for name,(w,b) in models.items():
        s=F@w+b;o=np.argsort(-s);pick=[]
        for j in o:
            if any(np.linalg.norm(L[j][0]-L[p][0])<0.8*sp for p in pick):continue
            pick.append(j)
            if len(pick)==3:break
        h=[np.linalg.norm(L[j][0]-c)<0.6*sp for j in pick];out[name]=(h[0],any(h),[L[j] for j in pick if np.linalg.norm(L[j][0]-c)>=1.0*sp],F[[j for j in pick if np.linalg.norm(L[j][0]-c)>=1.0*sp]])
    return out,L,F
import os
from multiprocessing import Pool
VIDS=None
def _fe(p):
    vn,k,c,u,v=p;fn=f'real/win_{vn}_{k}.npy'
    if os.path.exists(fn):return
    np.save(fn,feats(VIDS[vn][k],windows(c,u,v)).astype(np.float32))
def cached(p):
    vn,k,c,u,v=p;return windows(c,u,v),np.load(f'real/win_{vn}_{k}.npy')
if __name__=='__main__':
    ki='/home/claude/nobtime/ki';vids={'t1':load_raw('/home/claude/nv/t1.raw'),'t3':load_raw('/home/claude/nv/t3.raw')}
    pos=load_pos(ki);rng=np.random.default_rng(0)
    d=json.load(open('dall.json'));old=(np.array(d['w']),d['b'])
    trP=[p for p in pos if p[0]=='t3' and p[1]<62];teP=[p for p in pos if p[0]=='t3' and p[1]>=62][::4]+[p for p in pos if p[0]=='t1']
    VIDS=vids;import face_real
    globals()['VIDS']=vids
    with Pool(2) as pl:pl.map(_fe,trP[::3]+teP)
    print('Merkmale fertig',flush=True)
    X,y=build(trP,vids,rng);w0=fit(X,y)
    # Hard-Negative-Mining auf Trainingsframes (2 Runden), Fenster mit Abstand >= 1 Sticker zur echten Seite
    cur={'alt':old,'neu':w0};HX=[]
    for rnd in range(2):
        t=time.time()
        for p in trP[::3]:
            vn,k,c,u,v=p;L,F=cached(p);sp=np.linalg.norm(u)
            far=np.array([np.linalg.norm(l[0]-c)>=1.0*sp for l in L])
            for (w,b) in ([cur['neu'],old] if rnd==0 else [cur['neu']]):
                s=np.where(far,F@w+b,-1e9);HX.append(F[np.argsort(-s)[:15]])
        H=np.vstack(HX);cur['neu']=fit(np.vstack([X,H]),np.r_[y,np.zeros(len(H))])
        print('Runde',rnd,'harte Neg',len(H),round(time.time()-t),'s')
    t=time.time();R={n:[] for n in cur}
    for p in teP:
        vn,k,c,u,v=p;o=scanF(p,cur)
        for n in cur:R[n].append((vn,o[n][0],o[n][1]))
    for n in cur:
        for vn in ('t3','t1'):
            a=[r for r in R[n] if r[0]==vn];print(n,vn,'Top1',sum(r[1] for r in a),'/',len(a),'Top3',sum(r[2] for r in a),'/',len(a))
    print(round(time.time()-t),'s')
    json.dump(dict(w=cur['neu'][0].tolist(),b=float(cur['neu'][1])),open('real/det_A.json','w'))
