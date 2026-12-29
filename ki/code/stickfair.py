# Fair: Klassifikator nur auf t3 trainiert, geprüft an gelösten Seiten t1 (rot, Frames 120-131) und t2 (gelb, 95-96)
import numpy as np,pickle,json,sys
sys.argv=['x'];exec(open('/home/claude/ml2/stickclf.py').read().split("B=np.array")[0])
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
X=pickle.load(open('/home/claude/ml2/st3_px.pkl','rb'));Y=np.load('/home/claude/ml2/st3_y.npy');Fm=np.load('/home/claude/ml2/st3_f.npy')
def load(v):
  raw=open(f'/home/claude/nv/{v}.raw','rb').read();w,h,n=np.frombuffer(raw[:12],dtype='<u4');return np.frombuffer(raw,dtype=np.uint8,offset=12).reshape(n,h,w,4),w,h
def bil(C,s,t):
  C=np.array(C,float);return (1-s)*(1-t)*C[0]+s*(1-t)*C[1]+s*t*C[2]+(1-s)*t*C[3]
tests=[('t1',[ (k,[[126,444],[220,414],[258,506],[155,541]] if k<126 else [[127,447],[220,415],[260,505],[162,545]]) for k in range(120,132)],'r'),
       ('t2',[(95,[[132,483],[168,435],[253,459],[220,502]]),(96,[[132,483],[168,435],[253,459],[220,502]])],'y')]
SAMP=[(0,0),(.24,.24),(.24,-.24),(-.24,.24),(-.24,-.24)]
rf=RandomForestClassifier(300,min_samples_leaf=3,random_state=0).fit(Fm,Y);lr=LogisticRegression(C=3,max_iter=3000).fit(Fm,Y)
for v,fr,col in tests:
  V,w,h=load(v);yy='wrgyob'.index(col);res={'eng':[],'rf':[],'lr':[]}
  for k,C in fr:
    for i in range(3):
      for j in range(3):
        px=[]
        for a,b in SAMP:
          x,y=bil(C,(j+0.5+b)/3,(i+0.5+a)/3);x=int(round(x));y=int(round(y))
          px.append(V[k,y-1:y+2,x-1:x+2,:3].reshape(-1,3))
        p=np.concatenate(px).astype(float);res['eng'].append(base(p)==CLS[yy])
        f=feat(p)[None];res['rf'].append(rf.predict(f)[0]==yy);res['lr'].append(lr.predict(f)[0]==yy)
  print(v,col,{k:round(float(np.mean(x)),3) for k,x in res.items()},'n',len(res['eng']))
