# Prüfbild grid3 gegen Labels: python3 code/vis_grid3.py video reads.json out.jpg (grün = Label 0.3 Sticker, rot = grid3-Punkt Oberseite)
import sys,json,numpy as np,cv2;sys.path.insert(0,'.')
from cube3lib import raw_frames
v=sys.argv[1];R=json.load(open(sys.argv[2]));out=sys.argv[3]
L=[f for f in json.load(open(f'../labels/cube3_{v}.json'))['frames'] if f['top_ok']]
W,H,n,get=raw_frames(v);tiles=[]
for f in L:
    im=cv2.cvtColor(get(f['frame']),cv2.COLOR_RGB2BGR).copy();lt=np.array([p[1:] for p in f['pts'] if p[0]=='U'])
    for p in lt: cv2.circle(im,(int(p[0]),int(p[1])),int(0.3*f['sp']),(0,255,0),2)
    for p in R.get(str(f['frame']),{'pts':[]})['pts']:
        if p['f']=='U': cv2.circle(im,(int(p['x']),int(p['y'])),3,(0,0,255),-1)
    cx,cy=lt.mean(0).astype(int);x0=max(cx-110,0);y0=max(cy-110,0);t=im[y0:y0+220,x0:x0+220]
    t=cv2.resize(t,(220,220));cv2.putText(t,str(f['frame']),(5,20),0,0.7,(255,255,255),2);tiles.append(t)
while len(tiles)%6: tiles.append(np.zeros_like(tiles[0]))
rows=[np.hstack(tiles[i:i+6]) for i in range(0,len(tiles),6)];cv2.imwrite(out,np.vstack(rows))
