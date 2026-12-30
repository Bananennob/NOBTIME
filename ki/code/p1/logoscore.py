# python3 logoscore.py v : Diskriminanz eines Weiß-Ring-Logo-Merkmals (Mitte der Oberseite = weiße Mittelkappe mit dunklem Aufdruck)
# an der Label-Mitte gegen die 4 um 1 Sticker verschobenen Lagen.
import sys,json,numpy as np
v=sys.argv[1];raw=open('/home/claude/nv/%s.raw'%v,'rb').read();w,h,n=np.frombuffer(raw[:12],'<u4')
L=json.load(open('/home/claude/nobtime/ki/labels/cube3_%s.json'%v))['frames']
def fr(f):return np.frombuffer(raw,np.uint8,w*h*4,12+f*w*h*4).reshape(h,w,4)[:,:,:3].astype(float)
def score(a,c,s):
  ys,xs=np.mgrid[-s:s+1,-s:s+1];r=np.hypot(xs,ys)/s
  X=np.clip((c[0]+xs).astype(int),0,w-1);Y=np.clip((c[1]+ys).astype(int),0,h-1);p=a[Y,X];mx=p.max(2);mn=p.min(2)
  wh=(mx>150)&((mx-mn)<0.28*mx);dk=mx<110
  ring=(r>0.28)&(r<0.45);inn=r<0.22
  return wh[ring].mean(), dk[inn].mean(), wh[inn].mean()
res=[]
for f in L:
  if not f.get('top_ok') or 'u' not in f:continue
  a=fr(f['frame']);c=np.array(f['c']);u=np.array(f['u']);vv=np.array(f['v']);s=f['sp']
  t=score(a,c,s);sh=[score(a,c+d,s) for d in (u,-u,vv,-vv)]
  res.append((f['frame'],t,max(x[0] for x in sh)))
for r in res:print(r[0],'Mitte ring %.2f dunkel %.2f innenweiss %.2f | Nachbar max ring %.2f'%(r[1][0],r[1][1],r[1][2],r[2]))
