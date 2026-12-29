import numpy as np,pickle
X=pickle.load(open('/home/claude/ml2/st3_px.pkl','rb'));Y=np.load('/home/claude/ml2/st3_y.npy');K=np.load('/home/claude/ml2/st3_k.npy')
CLS=[0,2,4,1,3,5] # wrgyob -> Engine-Klasse
def hsv(p):
  r,g,b=p[:,0],p[:,1],p[:,2];mx=p.max(1);mn=p.min(1);d=np.maximum(mx-mn,1e-6);s=np.where(mx>0,255*(mx-mn)/np.maximum(mx,1),0)
  hh=np.where(mx==r,60*(((g-b)/d)%6),np.where(mx==g,60*((b-r)/d+2),60*((r-g)/d+4)));hh=np.where(mx>mn,hh%360,-1);return hh,s,mx
def eng(p,th={}):
  hh,s,v=hsv(p);out=np.full(len(p),-1)
  blu=(hh>=165)&(hh<=250)
  for i in range(len(p)):
    c=-1
    if s[i]<70 and v[i]>150:c=0
    elif blu[i] and v[i]>150 and s[i]<200:c=-2
    elif s[i]>95 and v[i]>70:
      x=hh[i]
      if (x<12 or x>330) and s[i]>120:c=2
      elif 12<=x<38 and s[i]>120:c=3
      elif x<38 or x>330:c=-1
      elif x<75:c=1
      elif x<170:c=4
      elif x<262:c=5
    out[i]=c
  return out
def base(p):
  c=eng(p[4::9]) # Mittelpixel der 5 Proben
  cnt=[(c==k).sum() for k in range(6)];b=int(np.argmax(cnt));return b if cnt[b]>=4 else (-2 if (c==-2).sum()>=3 else -1)
def feat(p):
  hh,s,v=hsv(p);q=p/np.maximum(p.sum(1,keepdims=True),1)
  a=np.deg2rad(np.where(hh<0,0,hh));wgt=s/255
  f=[np.median(p,0)/255,np.percentile(p,25,0)/255,np.percentile(p,75,0)/255,np.median(q,0),[np.median(s)/255,np.percentile(s,25)/255,np.median(v)/255,np.percentile(v,25)/255,
     (np.cos(a)*wgt).mean(),(np.sin(a)*wgt).mean()]]
  return np.concatenate([np.ravel(x) for x in f])
B=np.array([base(p) for p in X]);Yc=np.array([CLS[y] for y in Y])
print('Engine-Schwellen: richtig %.3f, unbekannt %.3f, unsicher %.3f, falsch %.3f'%((B==Yc).mean(),(B==-1).mean(),(B==-2).mean(),((B>=0)&(B!=Yc)).mean()))
Fm=np.array([feat(p) for p in X]);np.save('/home/claude/ml2/st3_f.npy',Fm)
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
blk=K//10
for name,mk in [('logreg',lambda:LogisticRegression(C=3,max_iter=3000)),('forest',lambda:RandomForestClassifier(200,min_samples_leaf=3,random_state=0))]:
  P=np.zeros((len(Y),6))
  for b in np.unique(blk):
    tr=blk!=b;m=mk().fit(Fm[tr],Y[tr]);P[~tr][:, :]=0;pp=m.predict_proba(Fm[~tr]);P[np.where(~tr)[0][:,None],m.classes_[None,:]]=pp
  pr=P.argmax(1);conf=P.max(1)
  for t in [0,0.6,0.8]:
    sel=conf>=t;print(name,'Schwelle',t,'abgedeckt %.3f richtig %.3f falsch %.3f'%(sel.mean(),((pr==Y)&sel).mean(),((pr!=Y)&sel).mean()))
