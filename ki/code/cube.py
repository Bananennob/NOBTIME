import re
# Sticker model 3x3: sticker = (pos, normal); state maps current slot -> original color (normal of solved)
def stickers():
    S=[]
    for x in (-1,0,1):
        for y in (-1,0,1):
            for z in (-1,0,1):
                for ax in range(3):
                    p=(x,y,z)
                    if p[ax]!=0:
                        n=[0,0,0];n[ax]=p[ax];S.append((p,tuple(n)))
    return S
ST=stickers()
IDX={s:i for i,s in enumerate(ST)}
# axes: x = R(+1)/L(-1), y = U(+1)/D(-1), z = F(+1)/B(-1)
def rot(v,ax,q):
    x,y,z=v
    for _ in range(q%4):
        # clockwise looking from + side of axis
        if ax==0: y,z=z,-y
        elif ax==1: x,z=-z,x
        else: x,y=y,-x
    return (x,y,z)
# basic move definitions: (axis, layers predicate on coordinate, quarter turns clockwise-from-positive-side)
def mdef(m):
    base=m.rstrip("'2")
    suf=m[len(base):]
    q={'':1,"'":3,'2':2,"2'":2}[suf]
    w=False
    if base.endswith('w'): base=base[:-1].upper(); w=True
    if base in('r','l','u','d','f','b'): base=base.upper(); w=True
    F={'R':(0,1),'L':(0,-1),'U':(1,1),'D':(1,-1),'F':(2,1),'B':(2,-1)}
    if base in F:
        ax,sg=F[base]
        lay=(lambda c,sg=sg:c==sg or c==0) if w else (lambda c,sg=sg:c==sg)
        return ax,lay,q if sg==1 else (-q)%4
    if base=='M': return 0,(lambda c:c==0),(-q)%4   # like L
    if base=='E': return 1,(lambda c:c==0),(-q)%4   # like D
    if base=='S': return 2,(lambda c:c==0),q        # like F
    if base=='x': return 0,(lambda c:True),q
    if base=='y': return 1,(lambda c:True),q
    if base=='z': return 2,(lambda c:True),q
    raise ValueError(m)
PERM={}
def perm(m):
    if m in PERM: return PERM[m]
    if ' ' in m.strip():
        ts=m.split();P=perm(ts[0])
        for t in ts[1:]:
            Q=perm(t);P=[P[Q[i]] for i in range(len(Q))]
        PERM[m]=P;return P
    ax,lay,q=mdef(m)
    P=list(range(len(ST)))   # new state[i] = old state[P[i]]
    for i,(p,n) in enumerate(ST):
        if lay(p[ax]):
            j=IDX[(rot(p,ax,q),rot(n,ax,q))]
            P[j]=i
    PERM[m]=P;return P
def solved(): return [n for (p,n) in ST]
def tok(alg):
    a=re.sub(r'[()\[\]]',' ',alg).replace('’',"'")
    return [t for t in a.split() if t]
def apply(s,alg):
    for t in tok(alg):
        P=perm(t);s=[s[P[i]] for i in range(len(s))]
    return s
def inv(alg):
    out=[]
    for t in reversed(tok(alg)):
        b=t.rstrip("'2");suf=t[len(b):]
        out.append(b+("'" if suf=='' else '' if suf=="'" else '2'))
    return ' '.join(out)
# normalise whole-cube orientation: rotate so that centres are standard
ROTS=None
def allrots():
    global ROTS
    if ROTS: return ROTS
    seen={};S0=list(range(len(ST)))
    import itertools
    for a in ['',"x","x2","x'","z","z'"]:
        for b in ['',"y","y2","y'"]:
            seq=(a+' '+b).strip()
            seen[seq]=seq
    ROTS=list(seen);return ROTS
def centres_ok(s):
    for i,(p,n) in enumerate(ST):
        if sum(map(abs,p))==1 and s[i]!=n: return False
    return True
def fixrot(s):
    for r in allrots():
        t=apply(s,r) if r else s
        if centres_ok(t): return t
    raise Exception('rot')
U=(0,1,0)
def layer(p): return p[1]
