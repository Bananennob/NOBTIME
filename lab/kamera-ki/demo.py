import cv2,numpy as np,pickle,sys,cnn,ev2,grid
ev2.P=P=pickle.load(open(sys.argv[1],'rb'));vid=sys.argv[2];out=sys.argv[3];maxs=float(sys.argv[4]) if len(sys.argv)>4 else 99;MASK=[int(v) for v in sys.argv[5].split(',')] if len(sys.argv)>5 else None
CN={0:(245,245,245),1:(51,51,239),2:(74,176,34),3:(38,213,255),4:(31,138,255),5:(255,92,42)}
def dots(img,thr):return [dict(x=d[0],y=d[1],c=d[2],p=d[3]) for d in ev2.run(img,thr)]
def dedup(D):
    if len(D)<2:return D,0
    def nnd(L):
        A=np.array([[d['x'],d['y']] for d in L]);dd=np.hypot(*(A[:,None]-A[None]).transpose(2,0,1));np.fill_diagonal(dd,1e9);return dd.min(1)
    p0=np.percentile(nnd(D),75)
    for _ in range(2):
        K=[]
        for d in sorted(D,key=lambda d:-d['p']):
            if any((np.hypot(d['x']-k['x'],d['y']-k['y'])<p0*(.7 if k['c']==d['c'] else .4)) for k in K):continue
            K.append(d)
        if len(K)<2:break
        A=np.array([[d['x'],d['y']] for d in K]);ext=max(np.ptp(A[:,0]),np.ptp(A[:,1]))
        p0=max(np.percentile(nnd(K),60),ext/6.5)
    return K,p0
def cluster(D):
    D,_=dedup(D)
    if len(D)<4:return None
    A=np.array([[d['x'],d['y']] for d in D]);dd=np.hypot(*(A[:,None]-A[None]).transpose(2,0,1));np.fill_diagonal(dd,1e9)
    pit=max(2,np.sort(dd.min(1))[int(len(D)*.4)]);w=np.array([d['p'] for d in D])
    sd=int(((dd<pit*2.6)*w[None]).sum(1).argmax());S={sd};g=True
    while g:
        g=False
        for i in range(len(D)):
            if i in S:continue
            if any(dd[i,j]<pit*1.55 for j in S):S.add(i);g=True
    if len(S)<4:return None
    ds=[D[i] for i in S];B=A[list(S)];return dict(ds=ds,pit=pit,x0=B[:,0].min(),y0=B[:,1].min(),x1=B[:,0].max(),y1=B[:,1].max())
prev=[];szS=None;cap=cv2.VideoCapture(vid);fps=cap.get(5);box=None;bxS=None;miss=0;fr=0;dl=[]
VW=int(cap.get(3));VH=int(cap.get(4));wr=cv2.VideoWriter(out+'.raw.mp4',cv2.VideoWriter_fourcc(*'mp4v'),fps,(VW,VH))
while True:
    ok,im=cap.read()
    if not ok or fr>maxs*fps:break
    fr+=1;vh,vw=im.shape[:2];src=im;im=im.copy()
    if MASK:x0m,y0m,x1m,y1m=MASK;im[y0m:y1m,x0m:x1m]=0
    def acq(Wd):
        H=max(4,int(round(vh*Wd/vw/4))*4);sm=cv2.resize(im,(Wd,H),interpolation=cv2.INTER_AREA)
        return cluster([dict(x=d['x']*vw/Wd,y=d['y']*vh/H,c=d['c'],p=d['p']) for d in dots(sm,.55)])
    if box:
        cx,cy=(box['x0']+box['x1'])/2,(box['y0']+box['y1'])/2;sz=max(max(box['x1']-box['x0'],box['y1']-box['y0'])+box['pit']*2.2,.8*(szS or 0));ch=sz/.55;cw=ch*4/3;X0,Y0=cx-cw/2,cy-ch/2;s=192/cw
        M=np.float32([[s,0,-X0*s],[0,s,-Y0*s]]);cr=cv2.warpAffine(im,M,(192,144),flags=cv2.INTER_AREA,borderValue=0)
        ev2.R=2;DD=dots(cr,.4);ev2.R=1
        cl=cluster([dict(x=X0+d['x']/s,y=Y0+d['y']/s,c=d['c'],p=d['p']) for d in DD])
        if fr%5==0 or cl is None or len(cl['ds'])<7:
            cl2=acq(256 if fr%2 else 192)
            if cl2 and len(cl2['ds'])>=6 and (cl is None or len(cl2['ds'])>len(cl['ds'])+2):cl=cl2
    else:
        cl=acq([128,192,256][fr%3])
    if cl:
        e=max(cl['x1']-cl['x0'],cl['y1']-cl['y0'])+cl['pit']*2.2;szS=e if szS is None else max(e,szS*.85)
    if cl and len(cl['ds'])>=(4 if box else 6):
        box=cl;miss=0;dl=cl['ds'];p=cl['pit'];t=np.array([cl['x0']-p*.75,cl['y0']-p*.75,cl['x1']+p*.75,cl['y1']+p*.75]);bxS=t if bxS is None else bxS+(t-bxS)*.45
    else:
        miss+=1
        if miss>6:box=None;bxS=None;dl=[];szS=None
    o=src.copy()
    if bxS is not None:
        x0,y0,x1,y1=bxS.astype(int);L=int(min(x1-x0,y1-y0)*.18);T=max(2,vw//300)
        for ax,ay,sx,sy in [(x0,y0,1,1),(x1,y0,-1,1),(x0,y1,1,-1),(x1,y1,-1,-1)]:
            cv2.line(o,(ax,ay),(ax+sx*L,ay),(255,255,255),T,cv2.LINE_AA);cv2.line(o,(ax,ay),(ax,ay+sy*L),(255,255,255),T,cv2.LINE_AA)
        r=int(max(vw/110,min(vw/60,box['pit']*.2)))
        pts=[(d['x'],d['y'],d['c'],1) for d in dl]
        for x,y,cc,_ in pts:
            c=(int(x),int(y));cv2.circle(o,c,r+2,(0,0,0),-1,cv2.LINE_AA);cv2.circle(o,c,r,CN[cc],-1,cv2.LINE_AA)
    wr.write(o)
wr.release()
import subprocess;subprocess.run(['ffmpeg','-y','-loglevel','error','-i',out+'.raw.mp4','-c:v','libx264','-preset','veryfast','-crf','22','-pix_fmt','yuv420p',out]);print('frames',fr)
