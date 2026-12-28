import sys,numpy as np,random
from render import render
from feat import warp,feat,stickfeat
a,b,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
FP=[];FA=[];SX=[];SY=[];FN=[]
for s in range(a,b):
    img,lab=render(s);sp=lab['sp']
    for fc in lab['faces']:
        if fc['facing']<0.12:continue
        c0,c1,c2,c3=fc['corners'];c=(c0+c1+c2+c3)/4;u=((c1-c0)+(c2-c3))/6;v=((c3-c0)+(c2-c1))/6
        vis=fc['vis']
        for i in range(3):
            for j in range(3):
                k=i*3+j
                if vis[k]:SX.append(stickfeat(img,c,u,v,i,j));SY.append(fc['cls'][k])
        if vis.sum()<7:continue
        for r in range(2):
            U,V=[(u,v),(v,-u),(-u,-v),(-v,u)][random.randrange(4)]
            j=np.random.uniform(-.1,.1,2)*sp;k=np.random.uniform(.93,1.07)
            FP.append(feat(warp(img,c+j,U*k,V*k)));FA.append(fc['facing'])
        # schwere Gegenbeispiele: falsche Größe / verschoben
        k=random.choice([0.5,0.6,1.7,2.0]);FN.append(feat(warp(img,c,u*k,v*k)))
        d=np.random.randn(2);d/=np.linalg.norm(d);FN.append(feat(warp(img,c+d*np.linalg.norm(u)*random.uniform(1.0,1.6),u,v)))
np.savez_compressed(out,FP=np.array(FP,np.float32),FA=np.array(FA,np.float32),FN=np.array(FN,np.float32),SX=np.array(SX,np.float32),SY=np.array(SY))
print(out,len(FP),len(FN),len(SX))
