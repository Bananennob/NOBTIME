import numpy as np,cv2
from tpose import track
from recon3 import load
est,err=track('sv/v107');fr,gt=load('sv/v107');tiles=[]
for k in range(0,len(fr),max(1,len(fr)//8))[:8]:
    im=fr[k].copy();X=est[k].reshape(4,2);P=X[0]
    for a,b in ((1,2),(2,3),(3,1)):
        A,B=X[a],X[b];q=lambda p:tuple(int(round(v)) for v in p)
        cv2.polylines(im,[np.array([q(P),q(A),q(A+B-P),q(B)])],True,(255,0,200),2,cv2.LINE_AA)
    tiles.append(cv2.resize(im[100:600,40:400],(216,300)))
cv2.imwrite('/home/claude/ki-training-3seiten.jpg',cv2.cvtColor(np.vstack([np.hstack(tiles[:4]),np.hstack(tiles[4:8])]),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_JPEG_QUALITY,88])
