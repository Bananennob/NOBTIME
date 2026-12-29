# Stunde 2 (Plan Tracking): Sticker als Farbflecken finden, ohne Gitter.
# python3 code/blobs.py video labels/cube3_<v>.json [out.json] [pal=fair|label]
# 1. Palette: fair = k-Mittel (6 Würfelfarben aus Vorwissen) auf Pixeln im Bewegungsbereich, ohne Labels;
#    label = Palette aus der Label-Datei (nur als Obergrenze, NICHT fair).
# 2. Jedes Pixel -> nächste Würfelfarbe (Abstand < T, nicht dunkel), sonst keine.
# 3. Je Farbe: Maske, 1x erodieren (trennt Nachbarn gleicher Farbe an der dunklen Fuge), Zusammenhangskomponenten,
#    Filter Fläche / Füllgrad (Fläche zu minAreaRect) / Seitenverhältnis -> Fleckmitte (zurück auf Original-Fläche gerechnet).
# Messung: je Label-Sticker (top_ok/side_ok) nächster Fleck < 0.3 Sticker = Treffer; falsche Flecken = weiter als 0.7 Sticker
# von der Würfel-Hülle (alle Label-Punkte) entfernt (Hände, Matte, Timer), gezählt in Frames mit top_ok.
# Standard: OPT='{"mode":"seg"}' (Variante 2, Werte Stunde 2); OPT='{"mode":"pal"}' = Variante 1 (Palette je Pixel).
import sys,os,json,numpy as np,cv2;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cube3lib import raw_frames
PRI={'w':[210,210,210],'y':[230,220,50],'r':[210,40,50],'o':[250,130,40],'g':[70,200,80],'b':[40,100,220]}
NAMES=list(PRI)
def ftimg(im):
    im=im.astype(np.float32);x=im.max(-1,keepdims=True)+1
    return np.concatenate([im/x*150,x*0.4],-1)
def ft(m):
    m=np.asarray(m,float);x=max(m)+1;return np.array([m[0]/x*150,m[1]/x*150,m[2]/x*150,x*0.4])
def palette_fair(v,get,n,W,H):
    ks=list(range(0,n,3));S=np.stack([get(k)[::4,::4] for k in ks]).astype(np.float32)
    act=S.std(0).mean(-1);mask=act>np.percentile(act,80)
    P=S[:,mask].reshape(-1,3);P=P[P.max(1)>70]
    F=ftimg(P[None])[0];C=np.array([ft(p) for p in PRI.values()])
    for it in range(10):
        d=((F[:,None,:]-C[None])**2).sum(-1);a=d.argmin(1);dm=d.min(1)
        keep=dm<np.percentile(dm,60)   # nur gut passende Pixel (Hände/Matte fallen raus)
        for j in range(6):
            s=keep&(a==j)
            if s.sum()>50: C[j]=np.median(F[s],0)
    return C
def classify(im,C,T=38.0,dark=55):
    F=ftimg(im);d=((F[:,:,None,:]-C[None,None])**2).sum(-1);a=d.argmin(-1);dm=np.sqrt(d.min(-1))
    a[(dm>T)|(im.max(-1)<dark)]=-1;return a
def blobs(im,C,amin=40,amax=3000,fill=0.6,er=1,T=38.0):
    a=classify(im,C,T);out=[];k3=np.ones((3,3),np.uint8)
    for j in range(len(C)):
        m=(a==j).astype(np.uint8)
        m=cv2.morphologyEx(m,cv2.MORPH_OPEN,k3)
        if er: m=cv2.erode(m,k3,iterations=er)
        nl,lab,st,cen=cv2.connectedComponentsWithStats(m,connectivity=4)
        for i in range(1,nl):
            A=st[i,4]
            if A<amin or A>amax: continue
            ys,xs=np.nonzero(lab[st[i,1]:st[i,1]+st[i,3],st[i,0]:st[i,0]+st[i,2]]==i)
            pts=np.stack([xs+st[i,0],ys+st[i,1]],1).astype(np.float32)
            (cx,cy),(rw,rh),ang=cv2.minAreaRect(pts);ra=max(rw*rh,1)
            if A/ra<fill or max(rw,rh)>4*max(min(rw,rh),1): continue
            out.append({'x':float(cen[i,0]),'y':float(cen[i,1]),'c':NAMES[j],'a':int(A),'fill':round(A/ra,2),'w':round(float(rw),1),'h':round(float(rh),1)})
    return out
def _fill_holes(m,hmax=0.25,lum=None,hd=0):
    p=np.pad(m,1);ff=p.copy();mask=np.zeros((p.shape[0]+2,p.shape[1]+2),np.uint8)
    cv2.floodFill(ff,mask,(0,0),1);holes=(1-ff)[1:-1,1:-1].astype(np.uint8)
    nh,hl,hs,_=cv2.connectedComponentsWithStats(holes,connectivity=4);A=m.sum();out=m.copy()
    for i in range(1,nh):
        if hs[i,4]<hmax*A and (lum is None or hd<=1 or lum[hl==i].mean()>hd): out[hl==i]=1   # nur kleine Löcher (Schrift, Glanz), keine Ringe um andere Sticker
    return out
def _compact(m,amin,amax,fill,sol,asp):
    A=int(m.sum())
    if A<amin or A>amax: return False
    ys,xs=np.nonzero(m);pts=np.stack([xs,ys],1).astype(np.float32)
    (cx,cy),(rw,rh),ang=cv2.minAreaRect(pts);ra=max((rw+1)*(rh+1),1)
    ha=max(cv2.contourArea(cv2.convexHull(pts)),1)
    return A/ra>=fill and A/ha>=sol and max(rw,rh)<=asp*max(min(rw,rh),1)
def seg_blobs(im,C,amin=60,amax=3000,fill=0.7,sol=0.85,asp=4.0,gq=80,blur=0.7,hb=24,smin=0.22,dark=50,er=1,split=5,dtk=0.65,bh=4,bhk=11,fillh=0,bhw=0,wl=170):
    """Variante 2 ohne Palette beim Finden: Pixel -> Farbtonfach (hb Fächer) / 'hell-unbunt' / 'dunkel';
    Kantenpixel (Gradient über Perzentil gq) werden entfernt; Zusammenhang nur innerhalb desselben Fachs.
    Flecken in Stickergröße, kompakt (Füllgrad, Solidität) -> Mitte; Farbe danach per Palette (Median)."""
    f=cv2.GaussianBlur(im.astype(np.float32),(0,0),blur)
    gx=np.abs(cv2.Sobel(f,cv2.CV_32F,1,0,ksize=3)).max(-1);gy=np.abs(cv2.Sobel(f,cv2.CV_32F,0,1,ksize=3)).max(-1)
    g=np.hypot(gx,gy);edge=g>np.percentile(g,gq)
    if bh>0:
        # dünne dunkle Fugen (auch zwischen gleichfarbigen Kacheln, wo der Gradient schwach ist): Black-Hat auf der Helligkeit
        lum=f.mean(-1);kb=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(bhk,bhk))
        bhv=cv2.morphologyEx(lum,cv2.MORPH_BLACKHAT,kb);edge|=bhv>bh
        if bhw>0: edge|=(bhv>bhw)&(cv2.dilate(lum,kb)>wl)   # auf hellen Flächen (Weiß) sind Fugen nur 2-3 Stufen dunkler
    mx=f.max(-1);mn=f.min(-1);s=(mx-mn)/(mx+1);r,gg,b=f[...,0],f[...,1],f[...,2];d=mx-mn+1e-6
    hh=np.where(mx==r,((gg-b)/d)%6,np.where(mx==gg,(b-r)/d+2,(r-gg)/d+4))*60
    q=(hh/360*hb).astype(np.int32)%hb
    q[s<smin]=hb;q[mx<dark]=hb+1;q[edge]=-1
    k3=np.ones((3,3),np.uint8);out=[]
    # Nachbarfächer zusammen (Farbton schwankt über den Sticker): je 2 benachbarte Fächer als ein Lauf, beide Versatzlagen
    groups=[[i,(i+1)%hb] for i in range(hb)]+[[hb]]
    seen=[]
    for gr in groups:
        m=np.isin(q,gr).astype(np.uint8)
        if er: m=cv2.erode(m,k3,iterations=er)
        nl,lab,st,cen=cv2.connectedComponentsWithStats(m,connectivity=4)
        for i in range(1,nl):
            A=st[i,4]
            if A<amin or A>split*amax: continue
            sub=(lab[st[i,1]:st[i,1]+st[i,3],st[i,0]:st[i,0]+st[i,2]]==i).astype(np.uint8)
            if fillh: sub=_fill_holes(sub,lum=f.mean(-1)[st[i,1]:st[i,1]+st[i,3],st[i,0]:st[i,0]+st[i,2]],hd=fillh)   # Logo-Schrift, Glanz: helle Löcher schließen; dunkle Sterne an Kachelecken bleiben
            parts=[sub]
            if not _compact(sub,amin,amax,fill,sol,asp) and split>1:
                # zusammengewachsene Nachbarn (runde Kacheln hängen an schmalen Hälsen): Kerne = Abstand > dtk * Maximum
                dt=cv2.distanceTransform(np.pad(sub,1),cv2.DIST_L2,3)[1:-1,1:-1]
                core=(dt>dtk*dt.max()).astype(np.uint8);nc,cl=cv2.connectedComponents(core,connectivity=4)
                parts=[]
                for c2 in range(1,nc):
                    cm=(cl==c2).astype(np.uint8);r=int(round(dtk*dt.max()))
                    parts.append(cv2.dilate(cm,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)))&sub)
            for pm in parts:
                if not _compact(pm,amin,amax,fill,sol,asp): continue
                ys,xs=np.nonzero(pm);x=float(xs.mean()+st[i,0]);y=float(ys.mean()+st[i,1])
                if any(abs(x-o[0])<3 and abs(y-o[1])<3 for o in seen): continue   # doppelt aus überlappenden Fachpaaren
                seen.append((x,y))
                col=np.median(im[ys+st[i,1],xs+st[i,0]].astype(float),0)
                j=int(((C-ft(col))**2).sum(1).argmin())
                out.append({'x':x,'y':y,'c':NAMES[j],'a':int(pm.sum())})
    return out
def hull_dist(p,poly):
    return -cv2.pointPolygonTest(poly,(float(p[0]),float(p[1])),True)  # >0 außerhalb
def evaluate(v,lf,pal='fair',opts={}):
    W,H,n,get=raw_frames(v);L=json.load(open(lf))
    C=palette_fair(v,get,n,W,H) if pal=='fair' else np.array(L['palette'])
    bgthr=opts.get('bg',0);opts={k:x for k,x in opts.items() if k!='bg'}
    if bgthr:  # ruhender Hintergrund (Matte, Schriftzug, Wand, Timer): Median über das Video; Flecken, die dort gleich aussehen, fallen weg
        BG=np.median(np.stack([get(k) for k in range(0,n,3)]).astype(np.float32),0)
    TH=0.3;st=dict(top=0,topN=0,side=0,sideN=0,false=0,frF=0,blobs=0,topAll=0,topFr=0);per=[];allB={}
    for f in L['frames']:
        if not(f.get('top_ok') or f.get('side_ok')): continue
        im=get(f['frame']);o=dict(opts);mode=o.pop('mode','pal');B=(seg_blobs if mode=='seg' else blobs)(im,C,**o)
        if bgthr:
            def moved(b):
                x,y=int(b['x']),int(b['y']);a=im[max(y-3,0):y+4,max(x-3,0):x+4].astype(np.float32);g=BG[max(y-3,0):y+4,max(x-3,0):x+4]
                return np.abs(a-g).mean()>bgthr
            B=[b for b in B if moved(b)]
        allB[f['frame']]=B;sp=f['sp']
        Bx=np.array([[b['x'],b['y']] for b in B]) if B else np.zeros((0,2))
        def near(p):
            return 9.0 if len(Bx)==0 else float(np.min(np.hypot(Bx[:,0]-p[0],Bx[:,1]-p[1]))/sp)
        et=[near(p[1:]) for p in f['pts'] if p[0]=='U'] if f.get('top_ok') else []
        es=[near(p[1:]) for p in f['pts'] if p[0]!='U'] if f.get('side_ok') else []
        st['topN']+=len(et);st['topFr']+=bool(et);st['topAll']+=bool(et) and all(e<TH for e in et);st['top']+=sum(e<TH for e in et);st['sideN']+=len(es);st['side']+=sum(e<TH for e in es)
        nf=0
        if f.get('top_ok'):
            poly=np.array([p[1:] for p in f['pts']],np.float32);poly=cv2.convexHull(poly)
            nf=sum(hull_dist((b['x'],b['y']),poly)>0.7*sp for b in B);st['false']+=nf;st['frF']+=1;st['blobs']+=len(B)
        per.append({'frame':f['frame'],'top_hit':sum(e<TH for e in et),'top_n':len(et),'side_hit':sum(e<TH for e in es),'side_n':len(es),'false':nf,'nb':len(B)})
    s={'v':v,'pal':pal,'treffer_oben':round(st['top']/max(st['topN'],1),3),'treffer_seite':round(st['side']/max(st['sideN'],1),3) if st['sideN'] else None,
       'oben_alle9':round(st['topAll']/max(st['topFr'],1),3),'n_oben':st['topN'],'n_seite':st['sideN'],'falsch_je_frame':round(st['false']/max(st['frF'],1),2),'flecken_je_frame':round(st['blobs']/max(st['frF'],1),1)}
    return s,per,allB,C
if __name__=='__main__':
    v,lf=sys.argv[1:3];of=sys.argv[3] if len(sys.argv)>3 else None;pal=sys.argv[4] if len(sys.argv)>4 else 'fair'
    opts=json.loads(os.environ.get('OPT','{"mode":"seg"}'))
    s,per,B,C=evaluate(v,lf,pal,opts);print(json.dumps(s))
    if of and of!='-': json.dump({'sum':s,'per':per,'blobs':{str(k):b for k,b in B.items()},'palette':C.round(1).tolist()},open(of,'w'))
