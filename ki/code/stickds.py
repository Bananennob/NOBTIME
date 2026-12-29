# Sticker-Datensatz an der wahren Lage (gt t3): Merkmale je Sticker + Farbe
import numpy as np, json, colorsys
import sys;VID=sys.argv[1] if len(sys.argv)>1 else 't3';GTF={'t3':'gt_t3.json','s1':'gt_s1.json'}[VID]
g=json.load(open('/home/claude/nobtime/ki/'+GTF));F=g['frames']
if isinstance(F,str): import ast; F=ast.literal_eval(F)
raw=open('/home/claude/nv/'+VID+'.raw','rb').read();w,h,n=np.frombuffer(raw[:12],dtype='<u4')
V=np.frombuffer(raw,dtype=np.uint8,offset=12).reshape(n,h,w,4)
SAMP=[(0,0),(.24,.24),(.24,-.24),(-.24,.24),(-.24,-.24)]
X=[];Y=[];K=[]
import os;CM=float(os.environ.get('CONFMIN','-1'))
for k,f in enumerate(F):
  if f.get('conf',1)<CM: continue
  cx,cy,ux,uy,vx,vy=f['grid'];top=f['top']
  for i in range(3):
    for j in range(3):
      px=[]
      for a,b in SAMP:
        x=int(round(cx+(j-1+b)*ux+(i-1+a)*vx));y=int(round(cy+(j-1+b)*uy+(i-1+a)*vy))
        if 1<=x<w-1 and 1<=y<h-1: px.append(V[k,y-1:y+2,x-1:x+2,:3].reshape(-1,3))
      if not px: continue
      p=np.concatenate(px).astype(float)
      X.append(p);Y.append(top[i*3+j]);K.append(k)
np.save('/home/claude/ml2/st'+VID+'_y.npy',np.array([ 'wrgyob'.index(c) for c in Y]));np.save('/home/claude/ml2/st'+VID+'_k.npy',np.array(K))
import pickle;pickle.dump(X,open('/home/claude/ml2/st'+VID+'_px.pkl','wb'))
print(len(X),'Sticker')
