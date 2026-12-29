# Stunde 3 (Plan Tracking): Seiten-Gitter aus Farbflecken (RANSAC) + Verfolgung (Viterbi) -> Punkte je Sticker.
# python3 code/grid3.py video out_reads.json [labels/cube3_<v>.json]
# 1. Flecken je Frame mit blobs.seg_blobs (Palette fair, ohne Labels).
# 2. RANSAC: Fleck i + 2 Nachbarn -> Gitter (o,u,v); Flecken mit Gitterrest < 0.25 Sticker sind Treffer;
#    bestes 3x3-Fenster (meiste belegte Zellen) -> Kandidat; Feinlage per kleinste Quadrate (affin) aus den Treffern.
# 3. Je Frame die K besten Kandidaten; Viterbi über alle Frames: Treffer belohnt, Sprünge (Mitte, Größe, Drehung) bestraft.
# 4. Seiten: dritte Kante w aus u,v (schwache Perspektive, cube3lib.w_from_uv), Vorzeichen nach Fleck-Unterstützung.
# Ausgabe für tstick.js: {frame: {pts:[{f,x,y}]}}. Env OPT (JSON) für Parameter.
import sys,os,json,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from blobs import raw_frames,palette_fair,seg_blobs
from cube3lib import w_from_uv,points
OPT=json.loads(os.environ.get('OPT','{}'))
K=OPT.get('K',24);OPT.setdefault('prop',0);OPT.setdefault('flow',0);OPT.setdefault('wj',6.0);OPT.setdefault('respx',8);OPT.setdefault('wo',0.5);WMIN=OPT.get('wmin',5);RESPX=OPT.get('respx',99);WO=OPT.get('wo',1.0);RES=OPT.get('res',0.25);NN=OPT.get('nn',6)
def cands(B,smin=12,smax=80):
    if len(B)<3: return []
    P=np.array([[b['x'],b['y']] for b in B]);N=len(P);D=np.hypot(*(P[:,None]-P[None]).transpose(2,0,1))
    out=[]
    for i in range(N):
        nb=[j for j in np.argsort(D[i])[1:NN+1] if smin<D[i,j]<smax]
        for a in range(len(nb)):
            for b in range(a+1,len(nb)):
                u=P[nb[a]]-P[i];v=P[nb[b]]-P[i];lu,lv=np.linalg.norm(u),np.linalg.norm(v)
                cs=abs(u@v)/(lu*lv)
                if cs>0.6 or max(lu,lv)>2.2*min(lu,lv): continue
                M=np.stack([u,v],1)
                try: Mi=np.linalg.inv(M)
                except np.linalg.LinAlgError: continue
                A=(P-P[i])@Mi.T;R=np.round(A);rp=np.linalg.norm((A-R)@M.T,axis=1);res=rp/np.sqrt(lu*lv)
                ok=(res<RES)&(rp<RESPX)&(np.abs(R).max(1)<=2)
                if ok.sum()<4: continue
                Ri=R[ok].astype(int)
                for oa in (-2,-1,0):
                    for ob in (-2,-1,0):
                        m=(Ri[:,0]>=oa)&(Ri[:,0]<=oa+2)&(Ri[:,1]>=ob)&(Ri[:,1]<=ob+2)
                        nc=len({(x,y) for x,y in Ri[m]})
                        if nc<WMIN: continue
                        idx=np.nonzero(ok)[0][m];G=np.c_[np.ones(len(idx)),R[idx]]
                        sol,*_=np.linalg.lstsq(G,P[idx],rcond=None);o,uu,vv=sol
                        c=o+(oa+1)*uu+(ob+1)*vv
                        e=np.linalg.norm(G@sol-P[idx],axis=1).mean()/np.sqrt(abs(uu[0]*vv[1]-uu[1]*vv[0])+1e-6)
                        # Flecken im Inneren der Seite, die zu keiner Zelle passen (Hände, Matte bei zu großem Gitter)
                        Ai=(P-c)@np.linalg.inv(np.stack([uu,vv],1)).T
                        inside=(np.abs(Ai).max(1)<1.45);Ri2=np.round(Ai);rr=np.linalg.norm((Ai-Ri2)@np.stack([uu,vv],1).T,axis=1)/np.sqrt(abs(uu[0]*vv[1]-uu[1]*vv[0])+1e-6)
                        nout=int((inside&(rr>RES)).sum())
                        out.append(dict(c=c,u=uu,v=vv,n=nc,err=float(e),out=nout))
    out.sort(key=lambda d:(-(d['n']-WO*d['out']),d['err']))
    ded=[]
    for d in out:
        s=np.sqrt(np.linalg.norm(d['u'])*np.linalg.norm(d['v']))
        if any(np.linalg.norm(d['c']-e['c'])<0.3*s and abs(np.log(s/e['s']))<0.15 for e in ded): continue
        d['s']=s;ded.append(d)
        if len(ded)>=K: break
    return ded
def grid_pts(c,u,v):
    return np.array([c+i*u+j*v for i in (-1,0,1) for j in (-1,0,1)])
def gdist(a,b):
    # Abstand zweier Gitter (in Stickern), symmetrie-unabhängig: Punktmengen-Abstand
    Pa,Pb=grid_pts(a['c'],a['u'],a['v']),grid_pts(b['c'],b['u'],b['v'])
    d=np.hypot(*(Pa[:,None]-Pb[None]).transpose(2,0,1)).min(1).mean()
    return d/max(a['s'],1)
def viterbi(C,wj=None,wsz=OPT.get('wsz',4.0),pred=None):
    wj=OPT['wj'] if wj is None else wj
    fs=[f for f in sorted(C) if C[f]];cost={};back={}
    for t,f in enumerate(fs):
        em=[-(d['n']-3*d['err']-WO*d.get('out',0)) for d in C[f]]
        if t==0: cost[f]=em;continue
        p=fs[t-1];gap=f-p;cf=[];bf=[]
        for k,d in enumerate(C[f]):
            Q=[(pred(q,p,f) or q) if pred and gap==1 else q for q in C[p]] if k==0 else Q
            tr=[cost[p][i]+wj*min(gdist(Q[i],d),3)/gap+wsz*abs(np.log(d['s']/q['s'])) for i,q in enumerate(C[p])]
            i=int(np.argmin(tr));cf.append(tr[i]+em[k]);bf.append(i)
        cost[f]=cf;back[f]=bf
    path={}
    if not fs: return path
    k=int(np.argmin(cost[fs[-1]]))
    for t in range(len(fs)-1,-1,-1):
        f=fs[t];path[f]=C[f][k]
        if t: k=back[f][k]
    return path
def side_sign(d,P):
    if OPT.get('wsearch',1):
        best=None
        for ang in np.radians(np.arange(65,116,5)):
            for L in np.arange(0.3,1.05,0.1)*d['s']:
                w=np.array([np.cos(ang),np.sin(ang)])*L
                pts=[p for nm,p in points(d['c'],d['u'],d['v'],w) if nm!='U']
                sc=sum(np.hypot(*(P-p).T).min()<0.3*min(d['s'],L*1.5) for p in pts) if len(P) and pts else 0
                sc=sc-0.01*abs(np.degrees(ang)-90)/5
                if best is None or sc>best[0]: best=(sc,w)
        return best[1]
    w=w_from_uv(d['u'],d['v']);best=None
    for sg in (1,-1):
        pts=[p for nm,p in points(d['c'],d['u'],d['v'],sg*w) if nm!='U']
        if not len(P) or not pts: sc=0
        else: sc=sum(np.hypot(*(P-p).T).min()<0.3*d['s'] for p in pts)
        if best is None or sc>best[0]: best=(sc,sg*w)
    return best[1]
if __name__=='__main__':
    v,of=sys.argv[1:3]
    W,H,n,get=raw_frames(v);Cp=palette_fair(v,get,n,W,H)
    cache=f'/tmp/claude-0/blobs_{v}.json';os.makedirs('/tmp/claude-0',exist_ok=True)
    if os.path.exists(cache): AB={int(k):b for k,b in json.load(open(cache)).items()}
    else:
        AB={k:seg_blobs(get(k),Cp) for k in range(n)};json.dump(AB,open(cache,'w'))
    import cv2
    if 'hs' not in (AB[0][0] if AB[0] else {'hs':1}):
        for k in range(n):
            hsv=cv2.cvtColor(get(k),cv2.COLOR_RGB2HSV_FULL)
            for b in AB[k]:
                x,y=int(b['x']),int(b['y']);h,s_,vv=np.median(hsv[max(y-2,0):y+3,max(x-2,0):x+3].reshape(-1,3),0)
                b['hs']=[round(h*360/256,1),round(s_/255,3),round(vv/255,3)]
        json.dump(AB,open(cache,'w'))
    def skin(b):
        h,s_,_=b['hs'];return h<45 and 0.2<s_<0.62
    AB0=AB
    if OPT.get('skin',1): AB={k:[b for b in B if not skin(b)] for k,B in AB0.items()}
    C={k:cands(AB[k]) for k in range(n)}
    PP={k:(np.array([[b['x'],b['y']] for b in AB[k]]) if AB[k] else np.zeros((0,2))) for k in range(n)}
    def rescore(d,P):
        G=grid_pts(d['c'],d['u'],d['v'])
        if not len(P): return dict(d,n=0,err=0.3)
        D=np.hypot(*(G[:,None]-P[None]).transpose(2,0,1)).min(1)/d['s'];m=D<RES
        return dict(d,n=int(m.sum()),err=float(D[m].mean()) if m.any() else 0.3)
    for it in range(OPT.get('prop',2)):
        C2={}
        for k in range(n):
            pool=list(C[k])+[dict(d,prop=1) for dk in (-2,-1,1,2) if 0<=k+dk<n for d in C[k+dk]]
            pool=[rescore(d,PP[k]) for d in pool];pool.sort(key=lambda d:(-d['n'],d['err']));ded=[]
            for d in pool:
                if any(np.linalg.norm(d['c']-e['c'])<0.15*d['s'] and abs(np.log(d['s']/e['s']))<0.08 for e in ded): continue
                ded.append(d)
                if len(ded)>=K: break
            C2[k]=ded
        C=C2
    PP={k:(np.array([[b['x'],b['y']] for b in AB[k]]) if AB[k] else np.zeros((0,2))) for k in range(n)}
    gray={}
    def G(k):
        if k not in gray: gray[k]=cv2.cvtColor(get(k),cv2.COLOR_RGB2GRAY)
        return gray[k]
    def step(d,a,b):
        P0=grid_pts(d['c'],d['u'],d['v']).astype(np.float32)
        P0=np.vstack([P0,(P0[[0,2,6,8]]-d['c'])*1.4+d['c']]).astype(np.float32)
        P1,stt,_=cv2.calcOpticalFlowPyrLK(G(a),G(b),P0.reshape(-1,1,2),None,winSize=(21,21),maxLevel=3)
        Pb,st2,_=cv2.calcOpticalFlowPyrLK(G(b),G(a),P1,None,winSize=(21,21),maxLevel=3)
        ok=(stt[:,0]==1)&(st2[:,0]==1)&(np.linalg.norm(Pb[:,0]-P0,axis=1)<2.0)
        if OPT.get("dbg"): print("step",a,b,int(ok.sum()))
        if ok.sum()<5: return None
        I=np.array([[i,j] for i in (-1,0,1) for j in (-1,0,1)]+[[-1.4,-1.4],[-1.4,1.4],[1.4,-1.4],[1.4,1.4]],float)
        M=np.c_[np.ones(len(I)),I][ok];sol,*_=np.linalg.lstsq(M,P1[ok,0],rcond=None)
        c,u,v=sol;return dict(c=c,u=u,v=v,n=d['n'],err=d['err'],out=d.get('out',0),s=float(np.sqrt(abs(u[0]*v[1]-u[1]*v[0]))),flow=1)
    if OPT.get('fprop',0):
        def rescore2(d,P):
            G9=grid_pts(d['c'],d['u'],d['v']);
            if not len(P): return dict(d,n=0,err=0.3)
            D=np.hypot(*(G9[:,None]-P[None]).transpose(2,0,1)).min(1)/d['s'];m=D<RES
            return dict(d,n=int(m.sum())+OPT.get('fbonus',0),err=float(D[m].mean()) if m.any() else 0.3)
        C0=C;C={k:list(C0[k]) for k in C0}
        for direc in (1,-1):
            for k in (range(1,n) if direc==1 else range(n-2,-1,-1)):
                src=C0[k-direc][:OPT.get('fk',6)]
                for d in src:
                    e=step(d,k-direc,k)
                    if e: C[k].append(rescore2(e,PP[k]))
    path=viterbi(dict(C),pred=step if OPT.get('vflow',1) else None)
    if OPT.get('flow',1):
        conf=OPT.get('conf',7)
        anchors=sorted(f for f,d in path.items() if d['n']>=conf)
        fill={};NF=[0]
        for direc in (1,-1):
            seq=range(n) if direc==1 else range(n-1,-1,-1);cur=None;age=0
            for k in seq:
                if k in path and path[k]['n']>=conf: cur=path[k];age=0;continue
                if cur is None: continue
                nxt=step(cur,k-direc,k);age+=1
                if nxt is None: nxt=cur
                cur=nxt
                if k not in fill or fill[k][0]>age: fill[k]=(age,cur)
        for k,(age,d) in fill.items():
            if age<=OPT.get("maxage",30): path[k]=d;NF[0]+=1
    out={}
    for f,d in path.items():
        f=int(f);P=np.array([[b['x'],b['y']] for b in AB[f]]) if AB[f] else np.zeros((0,2))
        w=side_sign(d,P) if OPT.get('sides',1) else np.zeros(2)
        pts=[{'f':nm,'x':float(p[0]),'y':float(p[1])} for nm,p in points(d['c'],d['u'],d['v'],w)]
        out[f]={'pts':pts,'n':d['n'],'err':round(d['err'],3)}
    json.dump(out,open(of,'w'));print(v,'frames',len(out),'von',n,'flow',NF[0] if OPT.get('flow',1) else 0)
