import json,cv2,numpy as np,sys
sys.path.insert(0,'.');from prev import colors,bil
L=json.load(open('labels.json'))
def absq(n):
    m=json.load(open(f'lab/{n}.json'));return [[[m['x0']+a/m['sc'],m['y0']+b/m['sc']] for a,b in Q] for Q in L[n]]
HOLD={'v1_90','v1_200','v2_280'}
SEG=[('v1',[30,40,50],27,53),('v2',[20,30],14,37),('v2',[270,290],268,293)]
items=[]  # (video,frame,quads_abs,colors)
for n in L:
    if n in HOLD:continue
    v,k=n.split('_');items.append((v,int(k),absq(n),colors(n)))
for v,keys,a,b in SEG:
    Q=[np.array(absq(f'{v}_{k}')) for k in keys];C=colors(f'{v}_{keys[0]}')
    for f in range(a,b):
        if f in keys:continue
        if f in range(275,286) and v=='v2':continue
        i=np.searchsorted(keys,f);i=min(max(i,1),len(keys)-1);t=(f-keys[i-1])/(keys[i]-keys[i-1]);q=Q[i-1]+(Q[i]-Q[i-1])*t
        items.append((v,f,q.tolist(),C))
json.dump([[v,f,q,c] for v,f,q,c in items],open('items.json','w'));print(len(items))
