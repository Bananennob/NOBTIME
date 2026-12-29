# Hilfen für Würfel-Lage mit 3 Seiten: Oberseiten-Gitter (c,u,v je Sticker) -> dritte Kante w (Projektion "nach unten")
# unter schwacher Perspektive: Spalten u,v,w von M=s*[r1;r2] mit r1,r2 orthonormal -> M M^T = s^2 I.
import json,numpy as np
def raw_frames(v):
    f=open(f'/home/claude/nv/{v}.raw','rb');w,h,n=map(int,np.frombuffer(f.read(12),dtype=np.uint32))
    def get(k):
        f.seek(12+k*w*h*4);return np.frombuffer(f.read(w*h*4),dtype=np.uint8).reshape(h,w,4)[:,:,:3].copy()
    return w,h,n,get
def w_from_uv(u,v):
    # unbekannt s2, wx, wy: ux^2+vx^2+wx^2=s2, uy^2+vy^2+wy^2=s2, ux uy+vx vy+wx wy=0
    a=u[0]**2+v[0]**2;b=u[1]**2+v[1]**2;c=u[0]*u[1]+v[0]*v[1]
    # wx^2=s2-a, wy^2=s2-b, wx wy=-c -> (s2-a)(s2-b)=c^2
    p=-(a+b);q=a*b-c*c;s2=(-p+np.sqrt(max(p*p-4*q,0)))/2
    wx=np.sqrt(max(s2-a,0));wy=np.sqrt(max(s2-b,0))
    if wx*wy*(-c)<0: wy=-wy
    if abs(c)<1e-9 and False: pass
    return np.array([wx,wy])  # und -w
def points(c,u,v,w):
    """alle sichtbaren Stickermitten: Oberseite 9; Seiten an Kanten mit (+-u|+-v).w>0. w = Projektion von 1 Sticker nach unten."""
    c,u,v,w=map(np.asarray,(c,u,v,w));P=[]
    for i in (-1,0,1):
        for j in (-1,0,1): P.append(('U',c+i*u+j*v))
    for name,e,t in (('Pu',u,v),('Mu',-u,v),('Pv',v,u),('Mv',-v,u)):
        if np.dot(e,w)>0.5*np.linalg.norm(e)*np.linalg.norm(w)+1e-9 and np.linalg.norm(w)>0.12*np.linalg.norm(e):
            for i in (-1,0,1):
                for j in (1,2,3):
                    P.append((name,c+1.5*e+i*t+(j-0.5)*w))
    return P
