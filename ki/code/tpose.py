import sys,json,numpy as np,time
import pose
from recon3 import load,colour_model,run
pose.FW,pose.FB=pose.load_face()
def track(name):
    fr,gt=load(name);po=gt['poses'];rng=np.random.default_rng(0)
    X=np.array(po[0]['P']+sum(po[0]['ends'],[]),float);est=[];err=[]
    for k,img in enumerate(fr):
        X,s=pose.refine_track(pose.grad_img(img),X,X.copy(),rng);est.append(X.copy())
        G=np.array(po[k]['P']+sum(po[k]['ends'],[]));sp=np.linalg.norm(G[2:4]-G[0:2])/3
        err.append(np.abs(X-G).reshape(4,2).__pow__(2).sum(1).__pow__(.5).mean()/sp)
    return est,np.array(err)
if __name__=='__main__':
    sc,m=colour_model()
    for name in sys.argv[1:]:
        t=time.time();est,err=track(name);fr,gt=load(name)
        ov=[dict(p,P=list(X[0:2]),ends=[list(X[2:4]),list(X[4:6]),list(X[6:8])]) for p,X in zip(gt['poses'],est)]
        r=run(name,sc,m,ov);r['lagefehler_sticker']=round(float(err.mean()),2);r['max']=round(float(err.max()),2);r['s']=round(time.time()-t)
        print(json.dumps(r),flush=True)
