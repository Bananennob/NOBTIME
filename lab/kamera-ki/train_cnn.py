import numpy as np,time,pickle,sys,cnn
D=[np.load(f) for f in sys.argv[1].split(',')]
I=np.concatenate([d['I'] for d in D]);Y=np.concatenate([d['Y'] for d in D]).astype(np.int64);M=np.concatenate([d['M'] for d in D]).astype(np.float32)
n=len(I);va=300;Xv,Yv,Mv=I[:va],Y[:va],M[:va];I,Y,M=I[va:],Y[va:],M[va:]
P=pickle.load(open(sys.argv[2],'rb')) if len(sys.argv)>2 and sys.argv[2]!='-' else cnn.init()
steps=int(sys.argv[3]) if len(sys.argv)>3 else 3000;B=16;lr=float(sys.argv[4]) if len(sys.argv)>4 else 2e-3
m=[[np.zeros_like(a) for a in p] for p in P];v=[[np.zeros_like(a) for a in p] for p in P];t0=time.time();rng=np.random.default_rng(int(time.time()))
W=np.array([1,3,3,3,3,3,3],np.float32)
for st in range(1,steps+1):
    idx=rng.integers(0,len(I),B);x=cnn.prep(I[idx])
    if rng.random()<.5: x=x[:,:,::-1].copy();yb=Y[idx][:,:,::-1];mb=M[idx][:,:,::-1]
    else: yb=Y[idx];mb=M[idx]
    x=x*rng.uniform(.8,1.2,(B,1,1,3)).astype(np.float32)
    out,cache=cnn.forward(P,x,True);p=cnn.softmax(out)
    oh=np.eye(7,dtype=np.float32)[yb];w=W[yb]*mb
    loss=-(np.log(p+1e-7)*oh).sum(-1)*w;g=(p-oh)*w[...,None]/w.sum()
    gr=cnn.backward(P,cache,g)
    lr_t=lr*min(1,st/200)*(.3 if st>steps*.7 else 1)
    for i in range(len(P)):
        for j in range(2):
            m[i][j]=.9*m[i][j]+.1*gr[i][j];v[i][j]=.999*v[i][j]+.001*gr[i][j]**2
            P[i][j]-=lr_t*(m[i][j]/(1-.9**st))/(np.sqrt(v[i][j]/(1-.999**st))+1e-8)
    if st%200==0 or st==steps:
        o,_=cnn.forward(P,cnn.prep(Xv));pv=cnn.softmax(o);pc=pv.argmax(-1);mk=Mv>0
        rec=((pc>0)&(Yv>0)).sum()/max(1,(Yv>0).sum());fa=((pc>0)&(Yv==0)&mk).sum()/max(1,((Yv==0)&mk).sum());col=((pc==Yv)&(Yv>0)).sum()/max(1,((pc>0)&(Yv>0)).sum())
        print(st,'loss',round(float(loss.sum()/w.sum()),3),'treffer',round(rec,3),'fehlalarm',round(fa,4),'farbe',round(col,3),'s',round(time.time()-t0),flush=True)
        pickle.dump(P,open('cnn.pkl','wb'))
