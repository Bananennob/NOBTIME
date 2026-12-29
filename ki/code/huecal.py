# python3 huecal.py video [plot.png] -> Farbtongrenzen je Video ohne Labels: Histogramm der gesättigten Pixel im Bewegungsbereich,
# Gipfel für Rot/Orange/Gelb/Grün in Farbton-Reihenfolge, Grenzen in den Tälern dazwischen. Ausgabe JSON {ro,oy,yg} (wie TH der Engine)
import sys,json,struct,numpy as np
v=sys.argv[1];raw=open(f'/home/claude/nv/{v}.raw','rb').read();w,h,n=struct.unpack('<3I',raw[:12])
fr=lambda k:np.frombuffer(raw,np.uint8,w*h*4,12+k*w*h*4).reshape(h,w,4)[:,:,:3].astype(np.float32)
ks=list(range(0,n,2));S=np.stack([fr(k)[::2,::2] for k in ks])
act=S.std(0).mean(-1);mask=act>np.percentile(act,85)
p=S[:,mask].reshape(-1,3);r,g,b=p[:,0],p[:,1],p[:,2];mx=p.max(1);mn=p.min(1);d=mx-mn+1e-6
hh=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60;s=255*(mx-mn)/(mx+1e-6)
sel=(s>float(sys.argv[3]) if len(sys.argv)>3 else s>140)&(mx>120);H=hh[sel];H=np.where(H>300,H-360,H)
hist,_=np.histogram(H,bins=np.arange(-60,181,2));hs=np.convolve(hist,np.ones(5)/5,'same');x=np.arange(-59,180,2)
pk=[i for i in range(1,len(hs)-1) if hs[i]>=hs[i-1] and hs[i]>hs[i+1] and hs[i]>0.01*hs.max()]
pk=sorted(pk,key=lambda i:-hs[i])
# 4 Gipfel im Bereich -40..140 mit Mindestabstand 10 Grad, stärkste zuerst
ch=[]
for i in pk:
  if -40<=x[i]<=140 and all(abs(x[i]-x[j])>=10 for j in ch):ch.append(i)
  if len(ch)==4:break
ch=sorted(ch);val=lambda a,b:x[a+int(np.argmin(hs[a:b+1]))]
out={'peaks':[int(x[i]) for i in ch]}
if len(ch)==4:
  out['ro']=int(val(ch[0],ch[1]));out['oy']=int(val(ch[1],ch[2]));out['yg']=int(val(ch[2],ch[3]))
  if out['ro']<0:out['ro']+=360
print(json.dumps(out))
if len(sys.argv)>2 and sys.argv[2]!='-':
  import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
  plt.figure(figsize=(8,3));plt.plot(x,hs);[plt.axvline(x[i],color='r') for i in ch];plt.title(v);plt.savefig(sys.argv[2])
