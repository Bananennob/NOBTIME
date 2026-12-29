# Farb-Klassifikator fair über Videos: trainieren auf A, prüfen auf B (Sticker an der wahren Lage aus gt)
import numpy as np,pickle,sys
exec(open('/home/claude/ml2/stickclf.py').read().split("B=np.array")[0].split("X=pickle")[0]+"\n"+open('/home/claude/ml2/stickclf.py').read().split("CLS=[0,2,4,1,3,5]")[1].split("B=np.array")[0].replace("",""),globals()) if False else None
src=open('/home/claude/ml2/stickclf.py').read();exec(src[src.index('CLS=['):src.index('B=np.array')])
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
D={}
for v in ['t3','s1']:
  X=pickle.load(open(f'/home/claude/ml2/st{v}_px.pkl','rb'));Y=np.load(f'/home/claude/ml2/st{v}_y.npy')
  D[v]=(np.array([feat(p) for p in X]),Y,np.array([base(p) for p in X]))
  B=D[v][2];Yc=np.array([CLS[y] for y in Y])
  print(v,'Sticker',len(Y),'Engine richtig %.3f unbekannt %.3f unsicher %.3f falsch %.3f'%((B==Yc).mean(),(B==-1).mean(),(B==-2).mean(),((B>=0)&(B!=Yc)).mean()))
for a,b in [('t3','s1'),('s1','t3')]:
  for name,m in [('forest',RandomForestClassifier(300,min_samples_leaf=3,random_state=0)),('logreg',LogisticRegression(C=3,max_iter=3000))]:
    m.fit(D[a][0],D[a][1]);P=m.predict_proba(D[b][0]);pr=m.classes_[P.argmax(1)];c=P.max(1);Y=D[b][1]
    print('train',a,'test',b,name,' '.join('>=%.1f: richtig %.3f falsch %.3f'%(t,((pr==Y)&(c>=t)).mean(),((pr!=Y)&(c>=t)).mean()) for t in [0,0.6,0.8]))
