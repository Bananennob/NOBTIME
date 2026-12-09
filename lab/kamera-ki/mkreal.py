import json,cv2,numpy as np,sys,random
L=json.load(open('lab/labels.json'));OW,OH=128,96;GW,GH=OW//4,OH//4
def bil(Q,u,v):
    a=np.array(Q,float);t=a[0]+(a[1]-a[0])*u;b=a[3]+(a[2]-a[3])*u;return t+(b-t)*v
def frame(n):
    if n=='r2':return cv2.imread('real2.png')
    if n=='r1':return cv2.imread('real1.png')
    if n=='r3':return cv2.imread('real3.png')
    if n[0]=='c':return cv2.imread(f'lab/{n}_full.png')
    cap=cv2.VideoCapture('/home/claude/vid/a.mp4');cap.set(cv2.CAP_PROP_POS_FRAMES,int(n[1:]));return cap.read()[1]
def colcls(img,p,r):
    x,y=int(p[0]),int(p[1]);r=max(2,int(r));pt=img[y-r:y+r+1,x-r:x+r+1].reshape(-1,3)
    h=cv2.cvtColor(pt[None],cv2.COLOR_BGR2HSV)[0].astype(float);H=np.median(h[:,0])*2;S=np.median(h[:,1])/255;V=np.median(h[:,2])/255
    if S<.28:return 0
    if H<12 or H>330:return 1
    if H<30:return 4
    if H<70:return 3
    if H<170:return 2
    return 5
ST=[]
OV={'r2':[0]*9+[2]*6+[-1,2,2]+[1]*9,'a30':[0,3,4,1,3,1,1,3,3],'a60':[3,3,2,3,3,1,0,1,5],'a90':[4,5,3,2,3,3,2,3,3],'a120':[4,3,2,2,3,2,0,3,2],'a150':[2,3,2,2,3,2,2,5,5],'a210':[4,3,1,2,3,3,3,3,3],'r1':[1]*8+[-1],'a270':[5,4,1,3,3,1,2,3,-1],'a330':[5,5,5,3,3,-1,3,3,2],'r3':[2,3,2,4,5,4,1,3,2],'c0':[1,5,5,1,5,2,3,3,5]}
for n,quads in L.items():
    img=frame(n);m=json.load(open(f'lab/{n}.json'));pts=[];allq=[]
    for fi,Q in enumerate(quads):
        Q=[[m['x0']+a/m['sc'],m['y0']+b/m['sc']] for a,b in Q];allq+=Q
        pitch=np.linalg.norm(np.array(Q[1])-Q[0])/3
        for i in range(3):
            for j in range(3):
                p=bil(Q,(j+.5)/3,(i+.5)/3);pts.append([p[0],p[1],colcls(img,p,pitch*.15),fi,pitch])
    pts=np.array(pts)
    if n in OV:pts[:,2]=OV[n]
    ST.append((n,img,pts,np.array(allq)))
def sample(rng):
    n,img,pts,q=ST[rng.integers(len(ST))]
    cx,cy=q.mean(0);w=np.ptp(q[:,0]);h=np.ptp(q[:,1]);sz=max(w,h)
    tgt=rng.uniform(.3,.85)*OH;s=tgt/sz;ang=rng.uniform(-50,50)
    M=cv2.getRotationMatrix2D((cx,cy),ang,s);M[0,2]+=OW/2-cx+rng.uniform(-.3,.3)*OW;M[1,2]+=OH/2-cy+rng.uniform(-.25,.25)*OH
    out=cv2.warpAffine(img,M,(OW,OH),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
    out=out.astype(np.float32);out=out*rng.uniform(.6,1.3)*rng.uniform(.8,1.2,3)+rng.uniform(-15,15)
    if rng.random()<.3:k=int(rng.integers(1,3))*2+1;out=cv2.GaussianBlur(out,(k,k),0)
    out=np.clip(out+rng.normal(0,rng.uniform(0,6),out.shape),0,255).astype(np.uint8)
    if rng.random()<.5:_,e=cv2.imencode('.jpg',out,[cv2.IMWRITE_JPEG_QUALITY,int(rng.integers(40,90))]);out=cv2.imdecode(e,1)
    P=np.c_[pts[:,:2],np.ones(len(pts))]@M.T;qq=np.c_[q,np.ones(len(q))]@M.T
    Y=np.zeros((GH,GW),np.int8);Mk=np.ones((GH,GW),np.uint8);gy,gx=np.mgrid[0:GH,0:GW]*4+2
    hull=cv2.convexHull(qq.astype(np.float32));c=hull.reshape(-1,2).mean(0);hull=((hull.reshape(-1,2)-c)*1.1+c).astype(np.int32)
    ig=np.zeros((OH,OW),np.uint8);cv2.fillPoly(ig,[hull],1);Mk[ig[gy,gx]>0]=0
    for (x,y),p in zip(P,pts):
        pit=p[4]*s;dd=np.hypot(gx-x,gy-y);r=max(2.2,.3*pit)
        if p[2]<0:Mk[dd<.55*pit]=0;continue
        k=(dd<r)|(dd==dd.min())
        if not(0<=x<OW and 0<=y<OH):continue
        Y[k]=int(p[2])+1;Mk[k]=1
    return out,Y,Mk
if __name__=='__main__':
    N=int(sys.argv[1]);rng=np.random.default_rng(int(sys.argv[2]))
    I=np.zeros((N,OH,OW,3),np.uint8);Yall=np.zeros((N,GH,GW),np.int8);Mall=np.zeros((N,GH,GW),np.uint8)
    for i in range(N):I[i],Yall[i],Mall[i]=sample(rng)
    np.savez_compressed(sys.argv[3],I=I,Y=Yall,M=Mall)
    CN=[(255,255,255),(0,0,255),(0,200,0),(0,255,255),(0,140,255),(255,100,0)];tiles=[]
    for i in range(12):
        t=cv2.resize(I[i],(256,192),interpolation=cv2.INTER_NEAREST)
        for yy in range(GH):
            for xx in range(GW):
                if Yall[i,yy,xx]>0:cv2.circle(t,(xx*8+4,yy*8+4),3,CN[Yall[i,yy,xx]-1],-1)
                elif Mall[i,yy,xx]==0:cv2.circle(t,(xx*8+4,yy*8+4),1,(128,128,128),-1)
        tiles.append(t)
    cv2.imwrite('/tmp/realchk.png',np.vstack([np.hstack(tiles[k:k+4]) for k in range(0,12,4)]))
