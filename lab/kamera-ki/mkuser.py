import json,cv2,numpy as np,sys
sys.path.insert(0,'.');from prev import bil
OW,OH=128,96;GW,GH=OW//4,OH//4
I=json.load(open('items.json'));NEG=json.load(open('neg.json'))
caps={v:cv2.VideoCapture(v+'.mov') for v in ['v1','v2']};cache={}
def frame(v,f):
    if (v,f) not in cache:caps[v].set(1,f);cache[(v,f)]=caps[v].read()[1]
    return cache[(v,f)]
ST=[]
for v,f,Q,C in I:
    pts=[];k=0
    for q in Q:
        pit=np.linalg.norm(np.array(q[1])-q[0])/3
        for i in range(3):
            for j in range(3):p=bil(q,(j+.5)/3,(i+.5)/3);pts.append([p[0],p[1],C[k],pit]);k+=1
    ST.append((frame(v,f),np.array(pts),np.array(Q).reshape(-1,2)))
# Negative: ganze Bilder (Rechteck = Ausschnitt), extra Negativ-Frames ohne Würfel
NG=[]
for n,ign in NEG.items():
    v,k=n.split('_');m=json.load(open(f'lab/{n}.json'));im=frame(v,int(k))
    x0,y0=m['x0'],m['y0'];s=500/m['sc'];NG.append((im,[x0,y0,x0+s,y0+s],[[m['x0']+a/m['sc'],m['y0']+b/m['sc'],m['x0']+c/m['sc'],m['y0']+d/m['sc']] for a,b,c,d in ign]))
for f in range(312,375,4):
    im=frame('v1',f);h,w=im.shape[:2];NG.append((im,[0,h*.25,w,h],[]))
def aug(out,rng):
    out=out.astype(np.float32);out=out*rng.uniform(.6,1.3)*rng.uniform(.8,1.2,3)+rng.uniform(-15,15)
    if rng.random()<.35:k=int(rng.integers(1,3))*2+1;out=cv2.GaussianBlur(out,(k,k),0)
    if rng.random()<.25:  # Bewegungsunschärfe
        L=int(rng.integers(3,9));K=np.zeros((L,L),np.float32);K[L//2,:]=1/L;M=cv2.getRotationMatrix2D((L/2-.5,L/2-.5),rng.uniform(0,180),1);K=cv2.warpAffine(K,M,(L,L));K/=K.sum()+1e-6;out=cv2.filter2D(out,-1,K)
    out=np.clip(out+rng.normal(0,rng.uniform(0,6),out.shape),0,255).astype(np.uint8)
    if rng.random()<.5:_,e=cv2.imencode('.jpg',out,[cv2.IMWRITE_JPEG_QUALITY,int(rng.integers(40,90))]);out=cv2.imdecode(e,1)
    return out
def sample(rng):
    gy,gx=np.mgrid[0:GH,0:GW]*4+2
    if rng.random()<.25:
        im,(x0,y0,x1,y1),ign=NG[rng.integers(len(NG))];sz=rng.uniform(.25,1)*min(x1-x0,y1-y0)
        cx=rng.uniform(x0+sz/2,max(x0+sz/2+1,x1-sz/2));cy=rng.uniform(y0+sz*.375,max(y0+sz*.375+1,y1-sz*.375));s=OW/sz
        M=cv2.getRotationMatrix2D((cx,cy),rng.uniform(-30,30),s);M[0,2]+=OW/2-cx;M[1,2]+=OH/2-cy
        out=aug(cv2.warpAffine(im,M,(OW,OH),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE),rng)
        Y=np.zeros((GH,GW),np.int8);Mk=np.ones((GH,GW),np.uint8)
        for a,b,c,d in ign:
            P=np.array([[a,b,1],[c,b,1],[c,d,1],[a,d,1]])@M.T;ig=np.zeros((OH,OW),np.uint8);cv2.fillPoly(ig,[P.astype(np.int32)],1);Mk[ig[gy,gx]>0]=0
        # Rand außerhalb des Ausschnitts ignorieren
        P=np.array([[x0,y0,1],[x1,y0,1],[x1,y1,1],[x0,y1,1]])@M.T;ins=np.zeros((OH,OW),np.uint8);cv2.fillPoly(ins,[P.astype(np.int32)],1);Mk[ins[gy,gx]==0]=0
        return out,Y,Mk
    img,pts,q=ST[rng.integers(len(ST))]
    cx,cy=q.mean(0);sz=max(np.ptp(q[:,0]),np.ptp(q[:,1]))
    s=rng.uniform(.3,.85)*OH/sz;ang=rng.uniform(-50,50)
    M=cv2.getRotationMatrix2D((cx,cy),ang,s);M[0,2]+=OW/2-cx+rng.uniform(-.3,.3)*OW;M[1,2]+=OH/2-cy+rng.uniform(-.25,.25)*OH
    out=aug(cv2.warpAffine(img,M,(OW,OH),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE),rng)
    P=np.c_[pts[:,:2],np.ones(len(pts))]@M.T;qq=np.c_[q,np.ones(len(q))]@M.T
    Y=np.zeros((GH,GW),np.int8);Mk=np.ones((GH,GW),np.uint8)
    hull=cv2.convexHull(qq.astype(np.float32));c=hull.reshape(-1,2).mean(0);hull=((hull.reshape(-1,2)-c)*1.08+c).astype(np.int32)
    ig=np.zeros((OH,OW),np.uint8);cv2.fillPoly(ig,[hull],1);Mk[ig[gy,gx]>0]=0
    for (x,y),p in zip(P,pts):
        pit=p[3]*s;dd=np.hypot(gx-x,gy-y)
        if not(0<=x<OW and 0<=y<OH):continue
        if p[2]<0:Mk[dd<.55*pit]=0;continue
        k=(dd<max(2.2,.3*pit))|(dd==dd.min());Y[k]=int(p[2])+1;Mk[k]=1
    return out,Y,Mk
if __name__=='__main__':
    N=int(sys.argv[1]);rng=np.random.default_rng(int(sys.argv[2]))
    Ia=np.zeros((N,OH,OW,3),np.uint8);Ya=np.zeros((N,GH,GW),np.int8);Ma=np.zeros((N,GH,GW),np.uint8)
    for i in range(N):Ia[i],Ya[i],Ma[i]=sample(rng)
    np.savez_compressed(sys.argv[3],I=Ia,Y=Ya,M=Ma)
    CN=[(255,255,255),(0,0,255),(0,200,0),(0,255,255),(0,140,255),(255,100,0)];tiles=[]
    for i in range(12):
        t=cv2.resize(Ia[i],(256,192),interpolation=cv2.INTER_NEAREST)
        for yy in range(GH):
            for xx in range(GW):
                if Ya[i,yy,xx]>0:cv2.circle(t,(xx*8+4,yy*8+4),3,(0,0,0),-1);cv2.circle(t,(xx*8+4,yy*8+4),2,CN[Ya[i,yy,xx]-1],-1)
                elif Ma[i,yy,xx]==0:cv2.circle(t,(xx*8+4,yy*8+4),1,(255,0,255),-1)
        tiles.append(t)
    cv2.imwrite('/tmp/uchk.png',np.vstack([np.hstack(tiles[k:k+4]) for k in range(0,12,4)]))
