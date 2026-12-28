"""Eigene Merkmale (identisch in JS nachgebaut): Ausschnitt per bilinearem Warp, HOG, Farbwerte."""
import numpy as np
N=48;EXT=1.8
def warp(img,c,u,v):
    # img: HxWx3 uint8 RGB; Abtastung an c + a*u + b*v, a,b in [-EXT,EXT] (Pixelmitten)
    H,W=img.shape[:2];k=2*EXT/N;t=(np.arange(N)+0.5)*k-EXT
    A,B=np.meshgrid(t,t)  # A: Spalte (u), B: Zeile (v)
    X=c[0]+A*u[0]+B*v[0]-0.5;Y=c[1]+A*u[1]+B*v[1]-0.5
    X=np.clip(X,0,W-1.001);Y=np.clip(Y,0,H-1.001);x0=np.floor(X).astype(int);y0=np.floor(Y).astype(int);fx=(X-x0)[...,None];fy=(Y-y0)[...,None]
    I=img.astype(np.float32)
    return I[y0,x0]*(1-fx)*(1-fy)+I[y0,x0+1]*fx*(1-fy)+I[y0+1,x0]*(1-fx)*fy+I[y0+1,x0+1]*fx*fy
def hog(P):
    g=P[...,0]*0.299+P[...,1]*0.587+P[...,2]*0.114
    gx=np.zeros_like(g);gy=np.zeros_like(g);gx[:,1:-1]=g[:,2:]-g[:,:-2];gy[1:-1,:]=g[2:,:]-g[:-2,:]
    mag=np.sqrt(gx*gx+gy*gy);ang=(np.degrees(np.arctan2(gy,gx))+180)%180;b=np.minimum(8,(ang/20).astype(int))
    C=np.zeros((6,6,9),np.float32)
    for i in range(6):
        for j in range(6):
            np.add.at(C[i,j],b[i*8:i*8+8,j*8:j*8+8].ravel(),mag[i*8:i*8+8,j*8:j*8+8].ravel())
    out=[]
    for i in range(5):
        for j in range(5):
            v=C[i:i+2,j:j+2].ravel();v=v/np.sqrt((v*v).sum()+1e-3);v=np.minimum(v,0.2);v=v/np.sqrt((v*v).sum()+1e-3);out.append(v)
    return np.concatenate(out)
def colfeat(P):
    r,g,bb=P[...,0],P[...,1],P[...,2];mx=np.maximum(np.maximum(r,g),bb);mn=np.minimum(np.minimum(r,g),bb);s=np.where(mx>0,(mx-mn)/np.maximum(mx,1),0)
    out=[]
    for a in range(3):
        for b in range(3):
            y0=10+a*9;x0=10+b*9;S=s[y0:y0+9,x0:x0+9];V=mx[y0:y0+9,x0:x0+9]/255;R=r[y0:y0+9,x0:x0+9];G=g[y0:y0+9,x0:x0+9];Bb=bb[y0:y0+9,x0:x0+9]
            out+=[S.mean(),V.mean(),((R-R.mean())**2+(G-G.mean())**2+(Bb-Bb.mean())**2).mean()**0.5/128,S.std()]
    return np.array(out,np.float32)
def feat(P):return np.concatenate([hog(P),colfeat(P)])
def stickfeat(img,c,u,v,i,j):
    """Merkmale eines Stickers (i Zeile, j Spalte) – kleiner Ausschnitt 7x7 um die Mitte"""
    H,W=img.shape[:2];pts=[]
    for a in (-0.25,0,0.25):
        for b in (-0.25,0,0.25):
            p=c+(j-1+b)*u+(i-1+a)*v;x=int(min(W-1,max(0,round(p[0]))));y=int(min(H-1,max(0,round(p[1]))));pts.append(img[y,x].astype(np.float32))
    Q=np.array(pts)/255.;mx=Q.max(1);mn=Q.min(1);s=np.where(mx>0,(mx-mn)/np.maximum(mx,1e-3),0)
    # Farbton als Kreiswerte
    r,g,b=Q[:,0],Q[:,1],Q[:,2];d=np.maximum(mx-mn,1e-6)
    h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60
    hr=np.radians(h);w=s
    return np.array([np.median(r),np.median(g),np.median(b),np.median(s),np.median(mx),(np.cos(hr)*w).mean(),(np.sin(hr)*w).mean(),s.mean(),mx.mean(),mn.mean()],np.float32)
