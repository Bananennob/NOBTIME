"""Rest-Training: Score = dall(x) + w'x (L2 klein halten), echte Positive + harte Negative aus Ganzbild-Fenstern."""
import json,numpy as np,sys
from feat import warp,feat
from face_real import load_raw,load_pos,grid_from_corners,negs,feats
from scan_real import windows
d=json.load(open('dall.json'));W0=np.array(d['w']);B0=d['b']
V={v:load_raw(f'/home/claude/nv/{v}.raw') for v in ('t1','t2','t3')}
pos=[p for p in load_pos('/home/claude/nobtime/ki') if p[0]=='t3']
KI='/home/claude/nobtime/ki/labels/'
for vn in ('t1','t2'):
    L=json.load(open(KI+f'faces_{vn}.json'));G={f['frame']:grid_from_corners(f['corners']) for f in L['faces']}
    for f in G:pos.append((vn,f,*G[f]))
    for a,b,ref in L.get('static',[]):
        for k in range(a,b+1,2):
            if k in G:continue
            if ref=='interp120_131':
                t=(k-120)/11;g=[(1-t)*x+t*y for x,y in zip(G[120],G[131])]
            else:g=G[ref]
            pos.append((vn,k,*g))
print('Positive je Video',{v:sum(p[0]==v for p in pos) for v in ('t1','t2','t3')})
def data(p,rng):
    vn,k,c,u,v=p;img=V[vn][k];P=[];uu,vv=u,v
    for r in range(4):P.append((c,uu,vv));uu,vv=vv,-uu
    L=windows(c,u,v,scales=(0.8,1,1.25));sp=np.linalg.norm(u);far=[l for l in L if np.linalg.norm(l[0]-c)>=1.0*sp]
    far=[far[i] for i in rng.choice(len(far),min(len(far),250),replace=False)]
    N=far+negs(rng,c,u,v,30);return feats(img,P),feats(img,N)
rng=np.random.default_rng(1);D={}
sel=[p for p in pos if p[0]!='t3' or p[1]%4==0]
for p in sel:D[(p[0],p[1])]=data(p,rng)
np.save('real/resid_data.npy',np.array([D],dtype=object),allow_pickle=True)
def train(keys,lam=3.0,it=400,lr=0.5):
    Xp=np.vstack([D[k][0] for k in keys]);Xn=np.vstack([D[k][1] for k in keys]);X=np.vstack([Xp,Xn]);y=np.r_[np.ones(len(Xp)),np.zeros(len(Xn))]
    off=X@W0+B0;mu=X.mean(0);sd=X.std(0)+1e-6;Z=(X-mu)/sd;w=np.zeros(Z.shape[1]);b=0.0;cw=np.where(y==1,len(y)/(2*len(Xp)),len(y)/(2*len(Xn)))
    for i in range(it):
        z=np.clip(off+Z@w+b,-30,30);pr=1/(1+np.exp(-z));g=(pr-y)*cw;w-=lr*(Z.T@g/len(y)+lam*w/len(y));b-=lr*g.mean()
    wf=W0+w/sd;bf=B0+b-(mu*w/sd).sum();return wf,bf
for hold in ('t1','t2'):
    keys=[k for k in D if k[0]!=hold];wf,bf=train(keys);json.dump(dict(w=wf.tolist(),b=float(bf)),open(f'real/det_no{hold}.json','w'))
wf,bf=train(list(D));json.dump(dict(w=wf.tolist(),b=float(bf)),open('real/det_all.json','w'));print('ok',len(D))
