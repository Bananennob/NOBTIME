import sys,json,numpy as np,cv2,struct,pose,time
def load_raw(p):
    b=open(p,'rb').read();w,h,n=struct.unpack('<3I',b[:12]);return np.frombuffer(b,np.uint8,offset=12).reshape(n,h,w,4)[...,:3]
def track_back(fr,Xend,seed=0):
    rng=np.random.default_rng(seed);n=len(fr);est=[None]*n;sc=[0]*n;est[-1]=Xend
    G=pose.grad_img(fr[-1]);est[-1],sc[-1]=pose.refine_track(G,Xend,Xend.copy(),rng)
    for k in range(n-2,-1,-1):
        G=pose.grad_img(fr[k]);est[k],sc[k]=pose.refine_track(G,est[k+1],est[k+1].copy(),rng)
        if sc[k]<0.9:
            Z,sz=pose.refine_wide(G,est[k+1],rng)
            if sz>sc[k]+0.15:est[k],sc[k]=Z,sz
    return est,sc
def sheet(fr,est,out,ks):
    tiles=[]
    for k in ks:
        im=fr[k].copy();X=est[k].reshape(4,2);P=X[0];q=lambda p:tuple(int(round(v)) for v in p)
        for a,b in ((1,2),(2,3),(3,1)):
            A,B=X[a],X[b];cv2.polylines(im,[np.array([q(P),q(A),q(A+B-P),q(B)])],True,(255,0,200),2,cv2.LINE_AA)
        cv2.putText(im,str(k),(8,30),0,1,(255,255,0),2);tiles.append(cv2.resize(im,(216,384)))
    while len(tiles)%6:tiles.append(np.zeros_like(tiles[0]))
    cv2.imwrite(out,cv2.cvtColor(np.vstack([np.hstack(tiles[i:i+6]) for i in range(0,len(tiles),6)]),cv2.COLOR_RGB2BGR))
if __name__=='__main__':
    raw,Xs,out=sys.argv[1],sys.argv[2],sys.argv[3]
    fr=load_raw(raw);X=np.array(json.loads(Xs),float);t=time.time()
    est,sc=track_back(fr,X);np.save(out+'.npy',np.array(est))
    print('Zeit',round(time.time()-t),'s; Wert je Frame (Kanten):',[round(s,2) for s in sc[::6]])
    sheet(fr,est,out+'.jpg',list(range(0,len(fr),max(1,len(fr)//12)))[:12])
