# python3 code/mk_cube3.py video gt.json out.json [schritt=3] [nur_ok=0]
# Labels mit 3 Seiten: Oberseite aus dem gt-Gitter (c,u,v), dritte Kante w zuerst aus der Orthogonalität (cube3lib.w_from_uv),
# dann Vorzeichen, Länge (0.5-1.6x) und Winkel (+-0.35) per Bildwert eingerastet. Bildwert der Seitensticker:
# Farbe nah an einer Würfelfarbe (Palette per EM aus den Oberseiten-Stickern DIESES Videos gelernt), in sich einheitlich,
# und dunkle Fuge an der Kante Oberseite/Seite. Ergebnis immer per Prüfbild ansehen (code/show_cube3.py).
import sys,os,json,numpy as np;sys.path.insert(0,'/home/claude/nobtime/ki/code')
from cube3lib import *
v,gtf,out=sys.argv[1:4];step=int(sys.argv[4]) if len(sys.argv)>4 else 3;onlyok=len(sys.argv)>5 and sys.argv[5]=='1'
G=json.load(open(gtf));W,H,n,get=raw_frames(v)
def samp(im,p):
    x,y=int(round(p[0])),int(round(p[1]))
    if x<2 or y<2 or x>=W-2 or y>=H-2: return None
    return im[y-1:y+2,x-1:x+2].reshape(-1,3).astype(float)
def ft(m):
    x=max(m)+1;return np.array([m[0]/x*150,m[1]/x*150,m[2]/x*150,x*0.4])
# Palette: Oberseiten-Sticker an der gt-Lage, k-Mittel mit 6 Zentren aus Vorwissen
PRI={'w':[210,210,210],'y':[230,220,50],'r':[210,40,50],'o':[250,130,40],'g':[70,200,80],'b':[40,100,220]}
fr=[k for k in range(min(n,len(G['frames']))) if (not onlyok or G['frames'][k].get('ok'))]
F=[]
for k in fr[::4]:
    im=get(k);g=G['frames'][k]['grid'];c=np.array(g[:2]);u=np.array(g[2:4]);vv=np.array(g[4:6])
    for i in (-1,0,1):
        for j in (-1,0,1):
            s=samp(im,c+i*u+j*vv)
            if s is not None: F.append(ft(np.median(s,0)))
F=np.array(F);C=np.array([ft(p) for p in PRI.values()])
for it in range(8):
    d=((F[:,None,:]-C[None])**2).sum(-1);a=d.argmin(1)
    for j in range(6):
        if (a==j).sum()>5: C[j]=np.median(F[a==j],0)
def cellscore(im,p,t,w):
    # Sticker als 3x3 Proben innerhalb +-0.25 Zelle
    S=[]
    for a in (-.25,0,.25):
        for b in (-.25,0,.25):
            s=samp(im,p+a*t+b*w)
            if s is None: return None
            S.append(s.mean(0))
    S=np.array(S);m=S.mean(0);intra=np.sqrt(((S-m)**2).sum(1).mean())
    dc=np.sqrt(((C-ft(m))**2).sum(1)).min()
    return -min(dc,90)-0.5*intra
def lum(im,p):
    s=samp(im,p);return None if s is None else s.mean()
def score(im,c,u,vv,w):
    P=points(c,u,vv,w);side=[]
    for nm,p in P:
        if nm=='U': continue
        e={'Pu':u,'Mu':-u,'Pv':vv,'Mv':-vv}[nm];t=vv if nm in('Pu','Mu') else u
        s=cellscore(im,p,t,w)
        if s is None: return -1e9,0
        side.append(s)
    if not side: return None,0
    # Fugen: auf allen Gitterlinien der Seitenflächen (Reihen bei 0,1,2,3 w, Spalten bei +-0.5,+-1.5 t) dunkler als die Stickermitten daneben
    seam=[]
    for nm,e,t in (('Pu',u,vv),('Mu',-u,vv),('Pv',vv,u),('Mv',-vv,u)):
        if not any(q[0]==nm for q in P): continue
        o=c+1.5*e
        for i in (-1,0,1):
            for r in (0,1,2,3):
                a=lum(im,o+i*t+r*w);m1=lum(im,o+i*t+(r-0.5)*w) if r>0 else lum(im,c+1.0*e+i*t);m2=lum(im,o+i*t+(r+0.5)*w) if r<3 else None
                ms=[x for x in (m1,m2) if x is not None]
                if a is None or not ms: continue
                seam.append(min(40,np.mean(ms)-a))
            for r in (0.5,1.5,2.5):
                for cc in (-0.5,0.5):
                    a=lum(im,o+cc*t+r*w+(i*0));m1=lum(im,o+(cc-0.5)*t+r*w);m2=lum(im,o+(cc+0.5)*t+r*w)
                    if None in (a,m1,m2): continue
                    seam.append(min(40,(m1+m2)/2-a))
    return float(np.mean(side))+float(os.environ.get('SW','0.8'))*(np.mean(seam) if seam else 0),len(side)
res=[]
for k in range(0,min(n,len(G['frames'])),step):
    f=G['frames'][k]
    if onlyok and not f.get('ok'): continue
    im=get(k);g=f['grid'];c=np.array(g[:2]);u=np.array(g[2:4]);vv=np.array(g[4:6]);w0=w_from_uv(u,vv);sp=(np.linalg.norm(u)+np.linalg.norm(vv))/2
    best=None;cands=[]
    # Kamera oben-vorne (t3, s1): die Achse vom Betrachter weg zeigt im Bild nach unten (Perspektive), darum w nur in der unteren Halbebene
    # (Winkel A0-A1, Standard 65-115 Grad = fast senkrecht nach unten), Länge 0.12-0.9 Sticker; w0 (Orthogonalität) nur als schwacher Vorzug.
    w0d=w0 if w0[1]>0 else -w0
    for ang in np.radians(np.arange(float(os.environ.get("A0","65")),float(os.environ.get("A1","115"))+0.1,5)):
        for L in np.arange(0.12,float(os.environ.get("LMAX","0.9"))+0.01,0.06):
            w=L*sp*np.array([np.cos(ang),np.sin(ang)])
            s,ns=score(im,c,u,vv,w)
            if s is None: continue
            s-=float(os.environ.get("PW","0"))*np.linalg.norm(w-w0d)/sp
            cands.append((s,w.tolist(),ns))
    cands.sort(key=lambda z:-z[0])
    if cands:
        bs,bw,ns=cands[0]
        # Abstand zum besten Kandidaten mit anderem Vorzeichen (Eindeutigkeit)
        alt=[z[0] for z in cands if np.linalg.norm(np.array(z[1])-bw)>0.25*sp];margin=bs-(alt[0] if alt else bs-99)
    else: bs,bw,ns,margin=None,[0,0],0,0
    pts=[[nm,round(float(p[0]),1),round(float(p[1]),1)] for nm,p in points(c,u,vv,np.array(bw))]
    res.append({'frame':k,'c':c.round(2).tolist(),'u':u.round(2).tolist(),'v':vv.round(2).tolist(),'w':np.round(bw,2).tolist(),'w0':w0.round(2).tolist(),
                'score':None if bs is None else round(bs,1),'margin':round(float(margin),1),'nside':ns,'sp':round(float(sp),2),'pts':pts,'ok':None})
json.dump({'note':f'Würfel 3 Seiten je {step}. Frame in {v}: Oberseite aus {gtf}, dritte Kante w eingerastet (mk_cube3.py). pts = [Seite,x,y] je sichtbarem Sticker (U=Oberseite, Pu/Mu/Pv/Mv = Seite an Kante +-u/+-v). ok = per Prüfbild bestätigt.','palette':C.round(1).tolist(),'frames':res},open(out,'w'))
print(v,len(res),'Frames; mit Seiten',sum(1 for r in res if r['nside']),'; margin<5:',[r['frame'] for r in res if r['nside'] and r['margin']<5])
