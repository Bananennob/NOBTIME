import numpy as np,random,sys,time,gen
N=int(sys.argv[1]);seed=int(sys.argv[2]);random.seed(seed);np.random.seed(seed)
GH,GW=gen.OH//4,gen.OW//4
I=np.zeros((N,gen.OH,gen.OW,3),np.uint8);Y=np.zeros((N,GH,GW),np.int8);M=np.ones((N,GH,GW),np.uint8)
gy,gx=np.mgrid[0:GH,0:GW]*4+2;t=time.time()
for i in range(N):
    img,lab=gen.sample(random.random()<.88);I[i]=img
    if lab:
        L=np.array([[l[0],l[1]] for l in lab]);fc=np.array([l[3] for l in lab])
        for j,l in enumerate(lab):
            same=(fc==l[3]);d=np.hypot(*(L[same]-L[j]).T);d=d[d>0];pitch=d.min() if len(d) else 8
            dd=np.hypot(gx-l[0],gy-l[1]);r=max(2.2,.3*pitch)
            Y[i][dd<r]=l[2]+1;M[i][(dd>=r)&(dd<.55*pitch)&(Y[i]==0)]=0
np.savez_compressed(f'img_{seed}.npz',I=I,Y=Y,M=M);print(N,'Zeit',round(time.time()-t))
