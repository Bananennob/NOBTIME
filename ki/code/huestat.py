# python3 huestat.py video gt.json -> Farbton/Sättigung/Helligkeit je gt-Farbe an der wahren Lage (Mitte der Sticker), plus Histogramm aller gesättigten Pixel im Bewegungsbereich
import sys,json,struct,numpy as np,colorsys
v,gf=sys.argv[1:3];G=json.load(open(gf))['frames'];ex=any('ok' in f for f in G)
raw=open(f'/home/claude/nv/{v}.raw','rb').read();w,h,n=struct.unpack('<3I',raw[:12])
fr=lambda k:np.frombuffer(raw,np.uint8,w*h*4,12+k*w*h*4).reshape(h,w,4)[:,:,:3].astype(float)
def hsv(p):
  r,g,b=p[...,0],p[...,1],p[...,2];mx=p.max(-1);mn=p.min(-1);d=mx-mn+1e-9
  hh=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60;return hh,255*(mx-mn)/(mx+1e-9),mx
acc={c:[] for c in 'wyrogb'}
for k,f in enumerate(G):
  if ex and not f['ok']:continue
  if k>=n:break
  cx,cy,ux,uy,vx,vy=f['grid'];a=fr(k)
  for i in range(3):
    for j in range(3):
      c=f['top'][i*3+j]
      for da in (-.2,0,.2):
        for db in (-.2,0,.2):
          x=int(round(cx+(j-1+da)*ux+(i-1+db)*vx));y=int(round(cy+(j-1+da)*uy+(i-1+db)*vy))
          if 0<=x<w and 0<=y<h: acc[c].append(a[y,x])
for c,L in acc.items():
  if not L:continue
  P=np.array(L);hh,s,vv=hsv(P);m=s>95
  q=lambda x:np.percentile(x,[10,50,90]).round(0).tolist() if len(x) else None
  print(c,len(P),'hue(sat>95)',q(hh[m]),'sat',q(s),'val',q(vv),'anteil sat>95',round(m.mean(),2))
