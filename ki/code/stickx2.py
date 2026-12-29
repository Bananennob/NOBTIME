# wie stickx.py, Merkmale + Schwellen-Klasse der Engine (one-hot, inkl. -1/-2)
import numpy as np,pickle
src=open('/home/claude/ml2/stickclf.py').read();exec(src[src.index('CLS=['):src.index('B=np.array')])
from sklearn.linear_model import LogisticRegression
D={}
for v in ['t3','s1']:
  X=pickle.load(open(f'/home/claude/ml2/st{v}_px.pkl','rb'));Y=np.load(f'/home/claude/ml2/st{v}_y.npy');B=np.array([base(p) for p in X])
  oh=np.stack([(B==c) for c in [-2,-1,0,1,2,3,4,5]],1).astype(float);D[v]=(np.hstack([np.array([feat(p) for p in X]),oh*2]),Y,B)
for a,b in [('t3','s1'),('s1','t3')]:
  for C in [0.3,3]:
    m=LogisticRegression(C=C,max_iter=4000).fit(D[a][0],D[a][1]);P=m.predict_proba(D[b][0]);pr=m.classes_[P.argmax(1)];c=P.max(1);Y=D[b][1]
    Yc=np.array([CLS[y] for y in Y]);B=D[b][2]
    print('train',a,'test',b,'C',C,'Engine %.3f/%.3f |'%((B==Yc).mean(),((B>=0)&(B!=Yc)).mean()),' '.join('>=%.1f: %.3f/%.3f'%(t,((pr==Y)&(c>=t)).mean(),((pr!=Y)&(c>=t)).mean()) for t in [0.6,0.7,0.8,0.9]))
