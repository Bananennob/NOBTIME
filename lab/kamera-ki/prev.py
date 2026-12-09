import json,cv2,numpy as np,sys
sys.path.insert(0,'/home/claude/ai')
L=json.load(open('labels.json'));OV=json.load(open('ov.json')) if __import__('os').path.exists('ov.json') else {}
CN=[(245,245,245),(40,40,230),(60,190,40),(30,220,250),(20,140,255),(230,90,20)]
def bil(Q,u,v):
    a=np.array(Q,float);t=a[0]+(a[1]-a[0])*u;b=a[3]+(a[2]-a[3])*u;return t+(b-t)*v
def colcls(img,p,r):
    x,y=int(p[0]),int(p[1]);r=max(2,int(r));pt=img[max(0,y-r):y+r+1,max(0,x-r):x+r+1].reshape(-1,3)
    h=cv2.cvtColor(pt[None],cv2.COLOR_BGR2HSV)[0].astype(float);H=np.median(h[:,0])*2;S=np.median(h[:,1])/255
    if S<.3:return 0
    if H<12 or H>330:return 1
    if H<32:return 4
    if H<75:return 3
    if H<175:return 2
    return 5
def colors(n):
    img=cv2.imread(f'lab/{n}_full.png');m=json.load(open(f'lab/{n}.json'));res=[]
    for Q in L[n]:
        Qo=[[m['x0']+a/m['sc'],m['y0']+b/m['sc']] for a,b in Q];pit=np.linalg.norm(np.array(Qo[1])-Qo[0])/3
        for i in range(3):
            for j in range(3):res.append(colcls(img,bil(Qo,(j+.5)/3,(i+.5)/3),pit*.12))
    if n in OV:
        for k,c in OV[n].items():res[int(k)]=c
    return res
if __name__=='__main__':
    ims=[]
    for n in sys.argv[1:]:
        im=cv2.imread(f'lab/{n}.png');cs=colors(n) if n in L else [];k=0
        for Q in L.get(n,[]):
            cv2.polylines(im,[np.array(Q,np.int32)],True,(255,0,255),1)
            for i in range(3):
                for j in range(3):
                    p=bil(Q,(j+.5)/3,(i+.5)/3);c=cs[k]
                    cv2.circle(im,(int(p[0]),int(p[1])),7,(0,0,0),-1)
                    if c>=0:cv2.circle(im,(int(p[0]),int(p[1])),5,CN[c],-1)
                    cv2.putText(im,str(k),(int(p[0])+6,int(p[1])-4),0,.35,(255,0,255),1);k+=1
        ims.append(im)
    while len(ims)%3:ims.append(np.zeros_like(ims[0]))
    cv2.imwrite('/tmp/pv.png',np.vstack([np.hstack(ims[i:i+3]) for i in range(0,len(ims),3)]))
