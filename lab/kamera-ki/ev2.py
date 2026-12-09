import numpy as np,cv2,pickle,sys,cnn
CN={0:(235,235,235),1:(40,30,200),2:(70,170,30),3:(40,215,245),4:(20,120,255),5:(200,80,20)}
P=pickle.load(open(sys.argv[1] if len(sys.argv)>1 and sys.argv[1].endswith('.pkl') else 'cnn.pkl','rb'))
R=1
FR=.55;CW=128
def run(img,thr=.4):
    o,_=cnn.forward(P,cnn.prep(img[None]));p=cnn.softmax(o)[0];Pf=1-p[...,0];o=o[0];mx=o[...,1:].max(-1);Sg=mx+np.log(np.exp(o[...,1:]-mx[...,None]).sum(-1))-o[...,0];cl=p[...,1:].argmax(-1);H,W=Pf.shape;D=[]
    for y in range(H):
        for x in range(W):
            v=Pf[y,x]
            if v<thr or Sg[y,x]<Sg[max(0,y-R):y+R+1,max(0,x-R):x+R+1].max():continue
            D.append([x*4+2,y*4+2,int(cl[y,x]),v])
    return D
def cluster(D):
    if len(D)<3:return None
    A=np.array([d[:2] for d in D],float);w=np.array([d[3] for d in D])
    # dichtester Haufen: Punkt mit meisten Nachbarn
    dd=np.hypot(*(A[:,None]-A[None]).transpose(2,0,1));nb=(dd<20).sum(1);c=A[nb.argmax()]
    for _ in range(3):
        r=dd[nb.argmax()];k=np.hypot(*(A-c).T)<max(18,1.5*np.median(np.sort(np.hypot(*(A-c).T))[:9]));c=A[k].mean(0)
    k=np.hypot(*(A-c).T)<35;B=A[k]
    if len(B)<3:return None
    return B.min(0),B.max(0)
def detect(im):
    h,w=im.shape[:2];best=None
    for Wd in (128,192,256):
        H=int(round(h*Wd/w/4))*4;s=Wd/w
        sm=cv2.resize(im,(Wd,H),interpolation=cv2.INTER_AREA);D=run(sm);cb=cluster(D)
        if cb is None:continue
        n=sum(1 for d in D if cb[0][0]-4<=d[0]<=cb[1][0]+4 and cb[0][1]-4<=d[1]<=cb[1][1]+4)
        if best is None or n>best[0]:best=(n,cb[0]/s,cb[1]/s)
    if best is None:return [],None
    (x0,y0),(x1,y1)=best[1],best[2];cx,cy=(x0+x1)/2,(y0+y1)/2;sz=max(x1-x0,y1-y0)*1.25+w*.02
    ch=sz/FR;cw=ch*4/3;X0,Y0=cx-cw/2,cy-ch/2;sc=CW/cw
    M=np.float32([[sc,0,-X0*sc],[0,sc,-Y0*sc]]);cr=cv2.warpAffine(im,M,(CW,CW*3//4),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
    D2=run(cr);out=[[X0+d[0]/sc,Y0+d[1]/sc,d[2],d[3]] for d in D2]
    return out,(X0,Y0,cw,ch)
def draw(im,D,box,R=7):
    for x,y,c,v in D:
        cv2.circle(im,(int(x),int(y)),R+2,(0,0,0),-1);cv2.circle(im,(int(x),int(y)),R,CN[c],-1)
    return im
if __name__=='__main__':
    outs=[]
    for f in sys.argv[2:]:
        im=cv2.imread(f)
        if f.endswith('real1.png'):im=im[600:2250]
        D,b=detect(im);R=max(4,im.shape[1]//150);im=draw(im,D,b,R)
        outs.append(cv2.resize(im,(int(im.shape[1]*600/im.shape[0]),600)))
    cv2.imwrite('/tmp/ev2.png',np.hstack(outs))
