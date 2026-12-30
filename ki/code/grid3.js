/* grid3.js (Plan Tracking, Stunde 4): JS-Port von grid3.py + blobs.seg_blobs, für die App-Engine (ohne optischen Fluss).
   G3.palette(frames,w,h) -> 6 Farbzentren (wie blobs.palette_fair, aus Bewegungsbereich)
   G3.blobs(px,w,h,C)      -> Flecken [{x,y,c}] (Farbtonfächer + Fugen + Abstandstransformation), Hautfilter
   G3.cands(B)             -> bis 24 Gitter-Kandidaten (RANSAC 3x3)
   G3.track(Cs,Bs)         -> Viterbi über alle Frames, je Frame {c,u,v,s,n,pts:[{f,x,y,c}]} (9 oben + Seitenpunkte)
   Node-Test: node code/grid3.js <video> out.json   (Video /home/claude/nv/<video>.raw)  -> Ausgabe wie grid3.py für tstick.js */
(function(g){
const PRI={w:[210,210,210],y:[230,220,50],r:[210,40,50],o:[250,130,40],g:[70,200,80],b:[40,100,220]};const NAMES=Object.keys(PRI);
const O={K:24,wj:6,wsz:4,wo:0.5,wmin:5,respx:8,res:0.25,nn:6};
function ft(r,gg,b){const x=Math.max(r,gg,b)+1;return [r/x*150,gg/x*150,b/x*150,x*0.4]}
function d2(a,b){let s=0;for(let i=0;i<4;i++){const d=a[i]-b[i];s+=d*d}return s}
function median(a){if(!a.length)return 0;const s=Float64Array.from(a).sort();const m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2}
function pct(arr,p){const s=Float32Array.from(arr).sort();const k=(s.length-1)*p/100,f=Math.floor(k),c=Math.min(s.length-1,f+1);return s[f]+(s[c]-s[f])*(k-f)}
// Palette aus Pixeln, die sich über die Frames bewegen (Würfel in den Händen)
function palette(frames,w,h){const W=Math.ceil(w/4),H=Math.ceil(h/4),n=frames.length,M=W*H;const act=new Float32Array(M);
 for(let y=0,k=0;y<h;y+=4)for(let x=0;x<w;x+=4,k++){let a=0;for(let c=0;c<3;c++){let s=0,s2=0;for(const F of frames){const v=F[(y*w+x)*4+c];s+=v;s2+=v*v}const m=s/n;a+=Math.sqrt(Math.max(0,s2/n-m*m))}act[k]=a/3}
 const th=pct(act,80);const P=[];
 for(let y=0,k=0;y<h;y+=4)for(let x=0;x<w;x+=4,k++){if(!(act[k]>th))continue;for(const F of frames){const i=(y*w+x)*4;const r=F[i],gg=F[i+1],b=F[i+2];if(Math.max(r,gg,b)>70)P.push(ft(r,gg,b))}}
 const C=NAMES.map(k=>ft(...PRI[k]));if(P.length<60)return C;
 for(let it=0;it<10;it++){const a=new Int8Array(P.length),dm=new Float32Array(P.length);
  for(let i=0;i<P.length;i++){let best=1e18,bj=0;for(let j=0;j<6;j++){const d=d2(P[i],C[j]);if(d<best){best=d;bj=j}}a[i]=bj;dm[i]=best}
  const th2=pct(dm,60);for(let j=0;j<6;j++){const S=[];for(let i=0;i<P.length;i++)if(dm[i]<th2&&a[i]===j)S.push(P[i]);if(S.length>50)for(let q=0;q<4;q++)C[j][q]=median(S.map(p=>p[q]))}}
 return C}
// --- Bildoperationen ---
function gauss(px,w,h,sig){const r=3,K=[];let ks=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/(2*sig*sig));K.push(v);ks+=v}for(let i=0;i<K.length;i++)K[i]/=ks;
 const out=[];for(let c=0;c<3;c++){const t=new Float32Array(w*h),o=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++){let xx=x+i;if(xx<0)xx=-xx;else if(xx>=w)xx=2*w-2-xx;s+=K[i+r]*px[(y*w+xx)*4+c]}t[y*w+x]=s}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++){let yy=y+i;if(yy<0)yy=-yy;else if(yy>=h)yy=2*h-2-yy;s+=K[i+r]*t[yy*w+x]}o[y*w+x]=s}
  out.push(o)}return out}
function ellipse(k){const r=k>>1,c=r,off=[];for(let i=0;i<k;i++){const dy=i-r;const dx=Math.round(c*Math.sqrt(Math.max(0,(r*r-dy*dy)/(r*r))));for(let j=Math.max(c-dx,0);j<Math.min(c+dx+1,k);j++)off.push([j-r,dy])}return off}
function morph(a,w,h,off,isMax){// Ellipse = Zeilenstreifen; je Halbbreite r ein horizontales 1D-Max/Min (schrittweise), dann Zeilen kombinieren
 const N=w*h,rows={};for(const [dx,dy] of off){const r=rows[dy]||[0,0];rows[dy]=[Math.min(r[0],dx),Math.max(r[1],dx)]}
 const R=Math.max(...Object.values(rows).map(r=>r[1]));const hm=[Float32Array.from(a)];
 for(let r=1;r<=R;r++){const p=hm[r-1],o=new Float32Array(N);for(let y=0;y<h;y++){const b=y*w;for(let x=0;x<w;x++){let m=p[b+x];if(x>0){const v=p[b+x-1];if(isMax?v>m:v<m)m=v}if(x<w-1){const v=p[b+x+1];if(isMax?v>m:v<m)m=v}o[b+x]=m}}hm.push(o)}
 const o=new Float32Array(N).fill(isMax?-1e9:1e9);
 for(const dyS in rows){const dy=+dyS,r=rows[dyS][1],H=hm[r];for(let y=0;y<h;y++){const yy=y+dy;if(yy<0||yy>=h)continue;const A=yy*w,B=y*w;for(let x=0;x<w;x++){const v=H[A+x];if(isMax?v>o[B+x]:v<o[B+x])o[B+x]=v}}}
 return o}
function erode3(m,w,h){const o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let ok=1;for(let dy=-1;dy<=1&&ok;dy++){const yy=y+dy;if(yy<0||yy>=h)continue;for(let dx=-1;dx<=1;dx++){const xx=x+dx;if(xx<0||xx>=w)continue;if(!m[yy*w+xx]){ok=0;break}}}o[y*w+x]=ok&&m[y*w+x]}return o}
function cc4(m,w,h){const lab=new Int32Array(w*h);const comps=[];const st=new Int32Array(w*h);
 for(let i=0;i<w*h;i++){if(!m[i]||lab[i])continue;const id=comps.length+1;let sp=0;st[sp++]=i;lab[i]=id;const px=[];
  while(sp){const p=st[--sp];px.push(p);const x=p%w,y=(p/w)|0;
   if(x>0&&m[p-1]&&!lab[p-1]){lab[p-1]=id;st[sp++]=p-1}if(x<w-1&&m[p+1]&&!lab[p+1]){lab[p+1]=id;st[sp++]=p+1}
   if(y>0&&m[p-w]&&!lab[p-w]){lab[p-w]=id;st[sp++]=p-w}if(y<h-1&&m[p+w]&&!lab[p+w]){lab[p+w]=id;st[sp++]=p+w}}
  comps.push(px)}return comps}
function hull(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if(P.length<3)return P;const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const lo=[];for(const p of P){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
 const up=[];for(let i=P.length-1;i>=0;i--){const p=P[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
 up.pop();lo.pop();return lo.concat(up)}
function polyArea(H){let a=0;for(let i=0;i<H.length;i++){const p=H[i],q=H[(i+1)%H.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a)/2}
function minRect(H){if(H.length<3){let xs=H.map(p=>p[0]),ys=H.map(p=>p[1]);return [Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)]}
 let best=null;for(let i=0;i<H.length;i++){const p=H[i],q=H[(i+1)%H.length];let ex=q[0]-p[0],ey=q[1]-p[1];const L=Math.hypot(ex,ey);if(!L)continue;ex/=L;ey/=L;
  let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const r of H){const a=r[0]*ex+r[1]*ey,b=-r[0]*ey+r[1]*ex;if(a<a0)a0=a;if(a>a1)a1=a;if(b<b0)b0=b;if(b>b1)b1=b}
  const A=(a1-a0)*(b1-b0);if(!best||A<best[2])best=[a1-a0,b1-b0,A]}return best?[best[0],best[1]]:[0,0]}
function compact(pts,amin,amax,fill,sol,asp){const A=pts.length;if(A<amin||A>amax)return false;const H=hull(pts);const [rw,rh]=minRect(H);const ra=Math.max((rw+1)*(rh+1),1);const ha=Math.max(polyArea(H),1);
 return A/ra>=fill&&A/ha>=sol&&Math.max(rw,rh)<=asp*Math.max(Math.min(rw,rh),1)}
function distT(sub,bw,bh){// Chamfer 3x3 (wie DIST_L2 Maske 3), Rand = 0
 const W=bw+2,H=bh+2,d=new Float32Array(W*H);const a=0.955,b=1.3693;
 for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)d[(y+1)*W+x+1]=sub[y*bw+x]?1e9:0;
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const k=y*W+x;if(!d[k])continue;d[k]=Math.min(d[k],d[k-1]+a,d[k-W]+a,d[k-W-1]+b,d[k-W+1]+b)}
 for(let y=H-2;y>=1;y--)for(let x=W-2;x>=1;x--){const k=y*W+x;if(!d[k])continue;d[k]=Math.min(d[k],d[k+1]+a,d[k+W]+a,d[k+W+1]+b,d[k+W-1]+b)}
 const o=new Float32Array(bw*bh);for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)o[y*bw+x]=d[(y+1)*W+x+1];return o}
const ELL11=ellipse(11);
function blobs(px,w,h,C,opt){opt=opt||{};const amin=60,amax=3000,fill=0.7,sol=0.85,asp=4,hb=24,smin=0.22,dark=50,split=5,dtk=0.65,bh=4,gq=80;
 const N=w*h;const [R,Gc,Bc]=gauss(px,w,h,0.7);
 const sob=(A)=>{const gx=new Float32Array(N),gy=new Float32Array(N);for(let y=0;y<h;y++){const y0=y>0?y-1:1,y1=y<h-1?y+1:h-2;for(let x=0;x<w;x++){const x0=x>0?x-1:1,x1=x<w-1?x+1:w-2;
   const p=(yy,xx)=>A[yy*w+xx];gx[y*w+x]=Math.abs(p(y0,x1)+2*p(y,x1)+p(y1,x1)-p(y0,x0)-2*p(y,x0)-p(y1,x0));gy[y*w+x]=Math.abs(p(y1,x0)+2*p(y1,x)+p(y1,x1)-p(y0,x0)-2*p(y0,x)-p(y0,x1))}}return [gx,gy]};
 const S=[sob(R),sob(Gc),sob(Bc)];const gm=new Float32Array(N);for(let i=0;i<N;i++){const gx=Math.max(S[0][0][i],S[1][0][i],S[2][0][i]),gy=Math.max(S[0][1][i],S[1][1][i],S[2][1][i]);gm[i]=Math.hypot(gx,gy)}
 const gth=pct(gm,gq);const lum=new Float32Array(N);for(let i=0;i<N;i++)lum[i]=(R[i]+Gc[i]+Bc[i])/3;
 const clo=morph(morph(lum,w,h,ELL11,true),w,h,ELL11,false);
 const q=new Int8Array(N);
 for(let i=0;i<N;i++){const r=R[i],gg=Gc[i],b=Bc[i];const mx=Math.max(r,gg,b),mn=Math.min(r,gg,b);const s=(mx-mn)/(mx+1);const d=mx-mn+1e-6;
  let hh=mx===r?(((gg-b)/d)%6+6)%6:mx===gg?(b-r)/d+2:(r-gg)/d+4;hh*=60;let qq=Math.floor(hh/360*hb)%hb;if(qq<0)qq+=hb;
  if(s<smin)qq=hb;if(mx<dark)qq=hb+1;if(gm[i]>gth||clo[i]-lum[i]>bh)qq=-1;q[i]=qq}
 const out=[],seen=[];
 // erodierte Gruppenmasken in einem Durchgang: Pixel bleibt in Gruppe [a,a+1], wenn alle 3x3-Nachbarn (im Bild) dort liegen
 const g1=new Int16Array(N).fill(-1),g2=new Int16Array(N).fill(-1);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let b1=-9,b2=-9,bad=0;for(let dy=-1;dy<=1&&!bad;dy++){const yy=y+dy;if(yy<0||yy>=h)continue;for(let dx=-1;dx<=1;dx++){const xx=x+dx;if(xx<0||xx>=w)continue;const v=q[yy*w+xx];if(v<0||v>hb){bad=1;break}if(v===b1||v===b2)continue;if(b1===-9)b1=v;else if(b2===-9)b2=v;else{bad=1;break}}}
  if(bad||b1<0)continue;const k=y*w+x;
  if(b2===-9){if(b1===hb)g1[k]=hb;else{g1[k]=b1;g2[k]=(b1+hb-1)%hb}}
  else{if(b1===hb||b2===hb)continue;if((b1+1)%hb===b2)g1[k]=b1;else if((b2+1)%hb===b1)g1[k]=b2}}
 const me=new Uint8Array(N);
 for(let gi=0;gi<=hb;gi++){for(let i=0;i<N;i++)me[i]=(g1[i]===gi||g2[i]===gi)?1:0;
  for(const comp of cc4(me,w,h)){const A=comp.length;if(A<amin||A>split*amax)continue;
   const pts=comp.map(p=>[p%w,(p/w)|0]);let parts=[pts];
   if(!compact(pts,amin,amax,fill,sol,asp)){let x0=1e9,y0=1e9,x1=-1,y1=-1;for(const [x,y] of pts){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    const bw=x1-x0+1,bhh=y1-y0+1,sub=new Uint8Array(bw*bhh);for(const [x,y] of pts)sub[(y-y0)*bw+x-x0]=1;const dt=distT(sub,bw,bhh);let dmx=0;for(const v of dt)if(v>dmx)dmx=v;
    const core=new Uint8Array(bw*bhh);for(let i=0;i<core.length;i++)core[i]=dt[i]>dtk*dmx?1:0;const r=Math.round(dtk*dmx);const E=ellipse(2*r+1);parts=[];
    for(const cp of cc4(core,bw,bhh)){const pm=new Uint8Array(bw*bhh);for(const p of cp){const cx=p%bw,cy=(p/bw)|0;for(const [dx,dy] of E){const xx=cx+dx,yy=cy+dy;if(xx>=0&&yy>=0&&xx<bw&&yy<bhh&&sub[yy*bw+xx])pm[yy*bw+xx]=1}}
     const pp=[];for(let i=0;i<pm.length;i++)if(pm[i])pp.push([i%bw+x0,((i/bw)|0)+y0]);parts.push(pp)}}
   for(const pp of parts){if(!compact(pp,amin,amax,fill,sol,asp))continue;let sx=0,sy=0;for(const [x,y] of pp){sx+=x;sy+=y}const x=sx/pp.length,y=sy/pp.length;
    if(seen.some(o=>Math.abs(x-o[0])<3&&Math.abs(y-o[1])<3))continue;seen.push([x,y]);
    const col=[0,1,2].map(c=>median(pp.map(([xx,yy])=>px[(yy*w+xx)*4+c])));const f=ft(...col);let bj=0,bd=1e18;for(let j=0;j<6;j++){const d=d2(f,C[j]);if(d<bd){bd=d;bj=j}}
    // Hautfilter (wie grid3.py): Median-HSV 5x5 um die Mitte
    const xi=Math.round(x),yi=Math.round(y),H=[],Sa=[];for(let yy=Math.max(yi-2,0);yy<Math.min(yi+3,h);yy++)for(let xx=Math.max(xi-2,0);xx<Math.min(xi+3,w);xx++){const k=(yy*w+xx)*4;const r=px[k],gg=px[k+1],b=px[k+2];const mx=Math.max(r,gg,b),mn=Math.min(r,gg,b);
     let hu=0;if(mx>mn){hu=mx===r?60*(gg-b)/(mx-mn):mx===gg?120+60*(b-r)/(mx-mn):240+60*(r-gg)/(mx-mn);if(hu<0)hu+=360}H.push(Math.round(hu*256/360)%256);Sa.push(mx?Math.round(255*(mx-mn)/mx):0)}
    const hs=median(H)*360/256,ss=median(Sa)/255;const skin=hs<45&&ss>0.2&&ss<0.62;
    if(skin&&opt.skin!==0)continue;out.push({x,y,c:NAMES[bj]})}}}
 return out}
// --- Gitter-Kandidaten (RANSAC) ---
function inv2(a,b,c,d){const D=a*d-b*c;if(Math.abs(D)<1e-9)return null;return [d/D,-b/D,-c/D,a/D]}
function lstsq3(G,P){// G: [1,i,j], P: [x,y] -> o,u,v (Normalgleichungen 3x3)
 const A=[[0,0,0],[0,0,0],[0,0,0]],bx=[0,0,0],by=[0,0,0];for(let k=0;k<G.length;k++){const g=G[k];for(let a=0;a<3;a++){bx[a]+=g[a]*P[k][0];by[a]+=g[a]*P[k][1];for(let b=0;b<3;b++)A[a][b]+=g[a]*g[b]}}
 const det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);const D=det(A);if(Math.abs(D)<1e-9)return null;
 const sol=bb=>[0,1,2].map(c=>det(A.map((row,r)=>row.map((v,cc)=>cc===c?bb[r]:v)))/D);const sx=sol(bx),sy=sol(by);return [[sx[0],sy[0]],[sx[1],sy[1]],[sx[2],sy[2]]]}
function cands(B,smin=12,smax=80){if(B.length<3)return [];const P=B.map(b=>[b.x,b.y]),N=P.length;const D=P.map(p=>P.map(q=>Math.hypot(p[0]-q[0],p[1]-q[1])));const out=[];
 for(let i=0;i<N;i++){const ord=[...Array(N).keys()].sort((a,b)=>D[i][a]-D[i][b]).slice(1,O.nn+1).filter(j=>D[i][j]>smin&&D[i][j]<smax);
  for(let a=0;a<ord.length;a++)for(let b=a+1;b<ord.length;b++){const u=[P[ord[a]][0]-P[i][0],P[ord[a]][1]-P[i][1]],v=[P[ord[b]][0]-P[i][0],P[ord[b]][1]-P[i][1]];const lu=Math.hypot(...u),lv=Math.hypot(...v);
   if(Math.abs(u[0]*v[0]+u[1]*v[1])/(lu*lv)>0.6||Math.max(lu,lv)>2.2*Math.min(lu,lv))continue;const Mi=inv2(u[0],v[0],u[1],v[1]);if(!Mi)continue;const sq=Math.sqrt(lu*lv);
   const R=[],ok=[];for(let k=0;k<N;k++){const dx=P[k][0]-P[i][0],dy=P[k][1]-P[i][1];const A0=Mi[0]*dx+Mi[1]*dy,A1=Mi[2]*dx+Mi[3]*dy;const r0=Math.round(A0),r1=Math.round(A1);
    const ex=(A0-r0)*u[0]+(A1-r1)*v[0],ey=(A0-r0)*u[1]+(A1-r1)*v[1];const rp=Math.hypot(ex,ey);R.push([r0,r1]);ok.push(rp/sq<O.res&&rp<O.respx&&Math.max(Math.abs(r0),Math.abs(r1))<=2)}
   if(ok.filter(Boolean).length<4)continue;
   for(const oa of [-2,-1,0])for(const ob of [-2,-1,0]){const idx=[];const cells=new Set();for(let k=0;k<N;k++)if(ok[k]&&R[k][0]>=oa&&R[k][0]<=oa+2&&R[k][1]>=ob&&R[k][1]<=ob+2){idx.push(k);cells.add(R[k][0]*10+R[k][1])}
    const nc=cells.size;if(nc<O.wmin)continue;const G=idx.map(k=>[1,R[k][0],R[k][1]]);const sol=lstsq3(G,idx.map(k=>P[k]));if(!sol)continue;const [o,uu,vv]=sol;
    const c=[o[0]+(oa+1)*uu[0]+(ob+1)*vv[0],o[1]+(oa+1)*uu[1]+(ob+1)*vv[1]];const ar=Math.sqrt(Math.abs(uu[0]*vv[1]-uu[1]*vv[0])+1e-6);
    let e=0;for(let t=0;t<idx.length;t++){const g=G[t];e+=Math.hypot(o[0]+g[1]*uu[0]+g[2]*vv[0]-P[idx[t]][0],o[1]+g[1]*uu[1]+g[2]*vv[1]-P[idx[t]][1])}e=e/idx.length/ar;
    const Mi2=inv2(uu[0],vv[0],uu[1],vv[1]);if(!Mi2)continue;let nout=0;
    for(let k=0;k<N;k++){const dx=P[k][0]-c[0],dy=P[k][1]-c[1];const a0=Mi2[0]*dx+Mi2[1]*dy,a1=Mi2[2]*dx+Mi2[3]*dy;if(Math.max(Math.abs(a0),Math.abs(a1))>=1.45)continue;const r0=a0-Math.round(a0),r1=a1-Math.round(a1);
     if(Math.hypot(r0*uu[0]+r1*vv[0],r0*uu[1]+r1*vv[1])/ar>O.res)nout++}
    out.push({c,u:uu,v:vv,n:nc,err:e,out:nout})}}}
 out.sort((a,b)=>(-(a.n-O.wo*a.out))-(-(b.n-O.wo*b.out))||a.err-b.err);const ded=[];
 for(const d of out){const s=Math.sqrt(Math.hypot(...d.u)*Math.hypot(...d.v));if(ded.some(e=>Math.hypot(d.c[0]-e.c[0],d.c[1]-e.c[1])<0.3*s&&Math.abs(Math.log(s/e.s))<0.15))continue;d.s=s;ded.push(d);if(ded.length>=O.K)break}
 return ded}
function gridPts(d){const r=[];for(const i of [-1,0,1])for(const j of [-1,0,1])r.push([d.c[0]+i*d.u[0]+j*d.v[0],d.c[1]+i*d.u[1]+j*d.v[1]]);return r}
function gdist(a,b){const A=gridPts(a),B=gridPts(b);let s=0;for(const p of A){let m=1e9;for(const q of B){const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<m)m=d}s+=m}return s/9/Math.max(a.s,1)}
function viterbi(C){const fs=Object.keys(C).map(Number).filter(f=>C[f]&&C[f].length).sort((a,b)=>a-b);const cost={},back={};
 fs.forEach((f,t)=>{const em=C[f].map(d=>-(d.n-3*d.err-O.wo*(d.out||0)));if(!t){cost[f]=em;return}const p=fs[t-1],gap=f-p;cost[f]=[];back[f]=[];
  C[f].forEach((d,k)=>{let bi=0,bv=1e18;C[p].forEach((q,i)=>{const v=cost[p][i]+O.wj*Math.min(gdist(q,d),3)/gap+O.wsz*Math.abs(Math.log(d.s/q.s))+(O.wst&&(q.cap|0)!==(d.cap|0)?O.wst:0);if(v<bv){bv=v;bi=i}});cost[f].push(bv+em[k]);back[f].push(bi)})});
 const path={};if(!fs.length)return path;let k=cost[fs[fs.length-1]].reduce((bi,v,i,a)=>v<a[bi]?i:bi,0);
 for(let t=fs.length-1;t>=0;t--){const f=fs[t];path[f]=C[f][k];if(t)k=back[f][k]}return path}
function points(d,w){const P=[];for(const p of gridPts(d))P.push({f:'U',x:p[0],y:p[1]});const nw=Math.hypot(...w);
 for(const [name,e,t] of [['Pu',d.u,d.v],['Mu',[-d.u[0],-d.u[1]],d.v],['Pv',d.v,d.u],['Mv',[-d.v[0],-d.v[1]],d.u]]){const ne=Math.hypot(...e);
  if(e[0]*w[0]+e[1]*w[1]>0.5*ne*nw+1e-9&&nw>0.12*ne)for(const i of [-1,0,1])for(const j of [1,2,3])P.push({f:name,x:d.c[0]+1.5*e[0]+i*t[0]+(j-0.5)*w[0],y:d.c[1]+1.5*e[1]+i*t[1]+(j-0.5)*w[1]})}
 return P}
function sideW(d,B){let best=null;for(let ad=65;ad<=115;ad+=5){const a=ad*Math.PI/180;for(let li=0;li<(O.lmax!=null?O.lmax:8);li++){const L=(0.3+0.1*li)*d.s;const w=[Math.cos(a)*L,Math.sin(a)*L];
  const pts=points(d,w).filter(p=>p.f!=='U');let sc=0;const th=0.3*Math.min(d.s,L*1.5);if(B.length)for(const p of pts){let m=1e9;for(const b of B){const q=Math.hypot(b.x-p.x,b.y-p.y);if(q<m)m=q}if(m<th)sc++}
  sc-=0.01*Math.abs(ad-90)/5;if(!best||sc>best[0])best=[sc,w]}}return best[1]}
function nearCol(p,B,s){let m=1e9,c=null;for(const b of B){const q=Math.hypot(b.x-p.x,b.y-p.y);if(q<m){m=q;c=b.c}}return m<0.3*s?c:null}
// Ganze Verfolgung: Bs[f] = Flecken je Frame (Index = Frame)
function track(Bs){const C={};Bs.forEach((B,f)=>{if(B)C[f]=cands(B)});const path=viterbi(C);const out={};
 for(const f in path){const d=path[f],B=Bs[f]||[];const w=sideW(d,B);const pts=points(d,w).map(p=>({f:p.f,x:p.x,y:p.y,c:nearCol(p,B,d.s)}));out[f]={c:d.c,u:d.u,v:d.v,s:d.s,n:d.n,err:d.err,pts}}
 return out}

// --- Nacht 2 Phase 1: Fusion (grid3-Flecken + Engine-Logo-Gitter + ruhender Hintergrund + weiße Oberseite) ---
// Q = {w,h,s:4,F:[Uint8Array RGB je Frame, Viertelauflösung]}, EP = Engine-Pfad (TR.finish()). Ergebnis wie track().
const FO={bgw:0.6,bt:22,need:7,bon:0.5,lam:2,cap:2,lvmin:0.4,engn:3,eks:[1,1.12,1.25],snr:0.45,snmin:5,K:30,wth:0.5,uni:5,uq:0.9,ucen:2.5,uct:60,op:2,oag:0.6,lc:1,lrad:0.6,lrad2:0.8,lrw:0.48,lrp:0.35,lwi:0.35,lrmax:0.08,lwp:6,lwc:2,lminp:0.08,lminp2:0.15,lminw:0.45,nlf:0,wr:0,ltx:0,ltv:0,ltvb:1,wst:2,ltg:0,ltn:0,ltcd:0.4,ltb:0.3,ltl:150,ltm:0.6,lt0:1,ltr:1.2,ltw:0.9,ltk:0.7,lgr:0,lgn:6,lgp:0.15,lgw:0.5,lgmin:1,wrt:0.9,nlfn:8,nlfr:0.8,nlfo:1.3,nlfd:2.2};
function lsq(G,P){return lstsq3(G,P)}
function fuse(Bs,EP,Q,o){o=Object.assign({},FO,o||{});const S=Q.s,W=Q.w,H=Q.h,n=Bs.length;
 const ks=[];for(let k=0;k<n;k+=3)if(Q.F[k])ks.push(k);const med=new Uint8Array(W*H*3);const tmp=new Uint8Array(ks.length);
 for(let p=0;p<W*H*3;p++){for(let t=0;t<ks.length;t++)tmp[t]=Q.F[ks[t]][p];const a=Array.from(tmp).sort((x,y)=>x-y);med[p]=a[a.length>>1]}
 const smp=(k,x,y,r,fn)=>{const px=Q.F[k];let m=0,c=0;const st=Math.max(1,S/2);for(let dy=-r;dy<=r;dy+=st)for(let dx=-r;dx<=r;dx+=st){const X=Math.round((x+dx)/S),Y=Math.round((y+dy)/S);m++;if(X<0||Y<0||X>=W||Y>=H){c+=fn(-1);continue}c+=fn((Y*W+X)*3,px)}return c/m};
 const isBg=(k,x,y,r)=>smp(k,x,y,r,(i,px)=>i<0?1:(Math.abs(px[i]-med[i])<o.bt&&Math.abs(px[i+1]-med[i+1])<o.bt&&Math.abs(px[i+2]-med[i+2])<o.bt?1:0))>0.6;
 const white=(k,x,y,r)=>smp(k,x,y,r,(i,px)=>{if(i<0)return 0;const R=px[i],G=px[i+1],B=px[i+2];const mx=Math.max(R,G,B),mn=Math.min(R,G,B);return mx>150&&(mx-mn)<0.28*mx?1:0});
 const cnt=(d,B)=>{let k=0;for(const i of [-1,0,1])for(const j of [-1,0,1]){const x=d.c[0]+i*d.u[0]+j*d.v[0],y=d.c[1]+i*d.u[1]+j*d.v[1];for(const q of B)if(Math.hypot(q.x-x,q.y-y)<0.3*d.s){k++;break}}return k};
 function upC(d,B,f){const ax=[d.u,[-d.u[0],-d.u[1]],d.v,[-d.v[0],-d.v[1]]];const e=ax.slice().sort((a,b)=>a[1]-b[1])[0];if(e[1]>-0.5*Math.hypot(...e))return [];const isU=(e===ax[0]||e===ax[1]);const res=[];
  for(const k of [1,0.8,0.65]){const c=[d.c[0]+1.5*e[0]+1.5*e[0]*k,d.c[1]+1.5*e[1]+1.5*e[1]*k];const uu=isU?[d.u[0]*k,d.u[1]*k]:d.u,vv=isU?d.v:[d.v[0]*k,d.v[1]*k];let m=0;
   for(const i of [-1,0,1])for(const j of [-1,0,1]){const x=c[0]+i*uu[0]+j*vv[0],y=c[1]+i*uu[1]+j*vv[1];let hit=false;for(const q of B)if(Math.hypot(q.x-x,q.y-y)<0.3*d.s){hit=true;break}if(hit||white(f,x,y,Math.max(2,Math.round(0.18*d.s)))>o.wth)m++}
   if(m>=o.need)res.push({c,u:uu,v:vv,s:Math.sqrt(Math.hypot(...uu)*Math.hypot(...vv)),n:Math.min(9,d.n+o.bon),err:d.err,out:d.out||0})}return res}
 function snap(d,B){let g=d;for(let it=0;it<3;it++){const G=[],P=[];for(const i of [-1,0,1])for(const j of [-1,0,1]){const x=g.c[0]+i*g.u[0]+j*g.v[0],y=g.c[1]+i*g.u[1]+j*g.v[1];let bm=1e9,bq=null;for(const q of B){const t=Math.hypot(q.x-x,q.y-y);if(t<bm){bm=t;bq=q}}if(bq&&bm<o.snr*g.s){G.push([1,i,j]);P.push([bq.x,bq.y])}}
  if(G.length<o.snmin)return it?g:null;const A=lsq(G,P);if(!A)return it?g:null;const s=Math.sqrt(Math.hypot(...A[1])*Math.hypot(...A[2]));if(!(s>0.6*d.s&&s<1.6*d.s))return it?g:null;g={c:A[0],u:A[1],v:A[2],s,err:0,out:0};g.n=cnt(g,B)}return g}
 const C={};
 Bs.forEach((B,f)=>{if(!B||!Q.F[f])return;let cs=cands(B);const ex=[];for(const d of cs.slice(0,o.K))for(const u of upC(d,B,f))ex.push(u);
  const ep=EP&&EP[f];let hasL=ep&&(ep.lv||0)>=o.lvmin,hasP=hasL;
  // Nacht 2 Stunde 4: Logo auf der Nachbarseite? Fast quadratisches volles Gitter mit Mittelfleck, Logo außerhalb davon -> keine Logo-Strafe
  if(hasL&&o.nlf){for(const d of cs.slice(0,o.K)){if(d.n<o.nlfn)continue;const lu=Math.hypot(...d.u),lw=Math.hypot(...d.v);if(Math.min(lu,lw)/Math.max(lu,lw)<o.nlfr)continue;
    let cb=false;for(const q of B)if(Math.hypot(q.x-d.c[0],q.y-d.c[1])<0.3*d.s){cb=true;break}if(!cb)continue;
    const Mi=inv2(d.u[0],d.v[0],d.u[1],d.v[1]);if(!Mi)continue;const dx=ep.cx-d.c[0],dy=ep.cy-d.c[1];const a=Mi[0]*dx+Mi[1]*dy,b=Mi[2]*dx+Mi[3]*dy;
    const m=Math.max(Math.abs(a),Math.abs(b));if(m>=o.nlfo&&m<=o.nlfd){hasP=false;if(o.nlf===2)hasL=false;if(Q.dbg)Q.dbg.push([f,+a.toFixed(2),+b.toFixed(2),d.n]);break}}}
  if(hasL)for(const k of o.eks){const e={c:[ep.cx,ep.cy],u:[ep.ux*k,ep.uy*k],v:[ep.vx*k,ep.vy*k],s:ep.sp*k,err:0,out:0};e.n=Math.max(cnt(e,B),o.engn*(ep.q||0));ex.push(e);const r=snap(e,B);if(r)ex.push(r)}
  if(o.uni&&ep&&!hasL&&ep.cells&&ep.cells.length===9&&ep.cells.every(c=>c===ep.cells[0])&&(ep.q||0)>=o.uq){const e={c:[ep.cx,ep.cy],u:[ep.ux,ep.uy],v:[ep.vx,ep.vy],s:ep.sp,err:0,out:0};e.n=o.uni;
   if(o.ucen){const px=Q.F[f];const X0=Math.round(ep.cx/S),Y0=Math.round(ep.cy/S),R=Math.round(o.ucen*ep.sp/S);const i0=(Y0*W+X0)*3;if(X0>=0&&Y0>=0&&X0<W&&Y0<H){const m=[px[i0],px[i0+1],px[i0+2]];let sx=0,sy=0,sn=0;
    for(let y=Y0-R;y<=Y0+R;y++)for(let x=X0-R;x<=X0+R;x++){if(x<0||y<0||x>=W||y>=H)continue;const i=(y*W+x)*3;if(Math.abs(px[i]-m[0])+Math.abs(px[i+1]-m[1])+Math.abs(px[i+2]-m[2])<o.uct){sx+=x;sy+=y;sn++}}
    if(sn>4)e.c=[(sx/sn)*S,(sy/sn)*S]}}
   ex.push(e)}
  cs=cs.concat(ex);
  for(const d of cs){let nb=0;for(const i of [-1,0,1])for(const j of [-1,0,1])if(isBg(f,d.c[0]+i*d.u[0]+j*d.v[0],d.c[1]+i*d.u[1]+j*d.v[1],Math.max(2,Math.round(0.2*d.s))))nb++;
   d.n=d.n-o.bgw*nb;if(o.wr){const lu=Math.hypot(...d.u),lw=Math.hypot(...d.v);d.n-=o.wr*Math.max(0,o.wrt-Math.min(lu,lw)/Math.max(lu,lw))}if(hasP)d.n-=o.lam*Math.min(Math.hypot(d.c[0]-ep.cx,d.c[1]-ep.cy)/d.s,o.cap)}C[f]=cs});
 let path=viterbi(C);
 // Nacht 2 Stunde 4 (z1): Textur-Kappe als zusätzlicher Kandidat (Gitter des Pfades dorthin verschoben), dann Viterbi neu
 if(o.ltv){Q.med=med;Q.bt=o.bt;const oo=Object.assign({},o,{ltm:0,lt0:0});let add=0;const TC={};if(o.ltn)for(const k in path){const d=path[k];if(!Q.F[+k])continue;const t={c:d.c.slice(),s:d.s,pts:[]};if(texCap(t,+k,Q,oo,d.s/S,Math.round(d.c[0]/S),Math.round(d.c[1]/S)))TC[k]=t.c}
  const tcok=(f,c,s)=>{let m=0;for(const g of [f-2,f-1,f+1,f+2]){const q=TC[g];if(q&&Math.hypot(q[0]-c[0],q[1]-c[1])<o.ltcd*s*Math.abs(g-f)){m++}}return m>=o.ltn};
  for(const k in path){const f=+k,d=path[k];if(!Q.F[f])continue;const t={c:d.c.slice(),s:d.s,pts:[]};
   if(o.ltn){if(!TC[k])continue;t.c=TC[k].slice();if(!tcok(f,t.c,d.s))continue}else if(!texCap(t,f,Q,oo,d.s/S,Math.round(d.c[0]/S),Math.round(d.c[1]/S)))continue;if(Math.hypot(t.c[0]-d.c[0],t.c[1]-d.c[1])<0.5*d.s){if(o.ltv===3)d.cap=1;continue}
   const e={c:t.c,u:d.u,v:d.v,s:d.s,err:0,out:0};e.n=cnt(e,Bs[f]||[])+o.ltvb;const r=snap(e,Bs[f]||[]);const ad=r?r:e;if(r)r.n=cnt(r,Bs[f]||[])+o.ltvb;
   let nb=0;for(const i of [-1,0,1])for(const j of [-1,0,1])if(isBg(f,ad.c[0]+i*ad.u[0]+j*ad.v[0],ad.c[1]+i*ad.u[1]+j*ad.v[1],Math.max(2,Math.round(0.2*ad.s))))nb++;ad.n-=o.bgw*nb;
   if(o.ltg){let m=0;const B=Bs[f]||[];for(const i of [-1,0,1])for(const j of [-1,0,1]){const x=ad.c[0]+i*ad.u[0]+j*ad.v[0],y=ad.c[1]+i*ad.u[1]+j*ad.v[1];let hit=false;for(const q of B)if(Math.hypot(q.x-x,q.y-y)<0.3*ad.s){hit=true;break}if(hit||white(f,x,y,Math.max(2,Math.round(0.18*ad.s)))>o.wth)m++}if(m<o.ltg)continue}
   if(o.ltv===3)ad.cap=1;C[f].push(ad);add++}
  if(add||o.ltv===3){const w0=O.wst;if(o.ltv===3)O.wst=o.wst;path=viterbi(C);O.wst=w0}}
 const out={};
 for(const f in path){const d=path[f],B=Bs[f]||[];const w=sideW(d,B);const pts=points(d,w).map(p=>({f:p.f,x:p.x,y:p.y,c:nearCol(p,B,d.s)}));out[f]={c:d.c,u:d.u,v:d.v,s:d.s,n:d.n,err:d.err,pts};if(d.cap)out[f].cap=1}
 // Stunde 2: Ausreißer (Mitte springt >= op Sticker weg, Nachbarn einig) -> aus Nachbarn vorhergesagt, markiert pred
 if(o.op){const ks=Object.keys(out).map(Number).sort((a,b)=>a-b);const src=Object.assign({},out);for(let t=1;t<ks.length-1;t++){const f=ks[t],p=ks[t-1],q=ks[t+1];if(q-p>4)continue;const A=src[p],B=src[q],Cc=src[f];const s=Math.min(A.s,B.s);
  if(Math.hypot(A.c[0]-B.c[0],A.c[1]-B.c[1])/s>o.oag*(q-p))continue;const k=(f-p)/(q-p);const ic=[A.c[0]+(B.c[0]-A.c[0])*k,A.c[1]+(B.c[1]-A.c[1])*k];if(Math.hypot(Cc.c[0]-ic[0],Cc.c[1]-ic[1])/s<o.op)continue;
  const dx=ic[0]-A.c[0],dy=ic[1]-A.c[1];out[f]={c:ic,u:A.u,v:A.v,s:A.s+(B.s-A.s)*k,n:0,err:0,pred:1,pts:A.pts.map(P=>({f:P.f,x:P.x+dx,y:P.y+dy,c:null}))}}}
 if(o.lc){Q.med=med;Q.bt=o.bt;Q.Bs=Bs;logoCap(out,EP,Q,o)}
 return out}

// Nacht 2 Stunde 3: Logo-Kappe als Anker. Mitte der Oberseite auf die weiße Kappe mit blauem Aufdruck setzen (Suche im Umkreis lrad*s, mit Engine-Logo lv,
// sonst lrad2*s), ganzes Gitter verschieben. Aufdruck darf den Ring um die Kappe nicht berühren (sonst blauer Nachbarsticker). Q in Auflösung 1/Q.s.
function logoCap(out,EP,Q,o){const S=Q.s,W=Q.w,H=Q.h;const cls=(R,G,B)=>{const mx=Math.max(R,G,B),mn=Math.min(R,G,B);if(B>140&&B-R>50&&B-G>15&&R<170)return 1;if(mx>150&&mx-mn<0.3*mx)return 2;return 0};
 for(const k in out){const f=+k,t=out[k],e=EP&&EP[f];if(t.pred||!Q.F[f])continue;const hasL=e&&(e.lv||0)>=o.lvmin;const s=t.s/S,px=Q.F[f];
  for(const wide of o.lgr&&!(t.n>=o.lgn)?[0,1]:[0]){
  const R=Math.ceil(wide?o.lgr*s:(hasL?o.lrad:o.lrad2)*s),rw=o.lrw*s,rp=o.lrp*s,x0=Math.round(t.c[0]/S),y0=Math.round(t.c[1]/S),M=Math.ceil(R+rw+1),Wd=2*M+1,K=new Int8Array(Wd*Wd).fill(-1);
  for(let y=-M;y<=M;y++)for(let x=-M;x<=M;x++){const X=x0+x,Y=y0+y;if(X<0||Y<0||X>=W||Y>=H)continue;const i=(Y*W+X)*3;K[(y+M)*Wd+x+M]=cls(px[i],px[i+1],px[i+2])}
  const st=Math.max(1,Math.round(2/S)),rc=Math.ceil(rw);let best=null;
  for(let cy=-R;cy<=R;cy+=st)for(let cx=-R;cx<=R;cx+=st){if(cx*cx+cy*cy>R*R)continue;let np=0,nw=0,no=0,n=0,ni=0,nwi=0,nr=0,npr=0;
   for(let y=-rc;y<=rc;y+=st)for(let x=-rc;x<=rc;x+=st){const d=x*x+y*y;if(d>rw*rw)continue;const c=K[(cy+y+M)*Wd+cx+x+M];if(c<0)continue;n++;
    if(d<=rp*rp){ni++;if(c===2)nwi++}else{nr++;if(c===1)npr++}if(c===1&&d<=rp*rp)np++;else if(c===2)nw++;else no++}
   if(!n||!ni||nwi/ni<o.lwi||(nr&&npr/nr>o.lrmax))continue;const sc=o.lwp*np/n+nw/n-o.lwc*no/n;if(!best||sc>best.sc)best={sc,cx,cy,p:np/n,w:nw/n}}
  if(!best||best.p<(wide?o.lgp:hasL?o.lminp:o.lminp2)||best.w<(wide?o.lgw:o.lminw)){if(!wide&&o.ltx&&!(o.ltv>=2)&&!(e&&e.cells&&e.cells[4]>=1)&&!(o.ltb&&(Q.Bs[f]||[]).some(q=>Math.hypot(q.x-t.c[0],q.y-t.c[1])<o.ltb*t.s))&&texCap(t,f,Q,o,s,x0,y0))break;continue}
  if(wide){if(Math.hypot(best.cx,best.cy)<o.lgmin*s)continue;const md=Q.med;if(md){let nb=0,nn=0;const rr=Math.ceil(0.3*s);for(let y=-rr;y<=rr;y++)for(let x=-rr;x<=rr;x++){const X=x0+best.cx+x,Y=y0+best.cy+y;if(X<0||Y<0||X>=W||Y>=H)continue;const i=(Y*W+X)*3;nn++;if(Math.abs(px[i]-md[i])<Q.bt&&Math.abs(px[i+1]-md[i+1])<Q.bt&&Math.abs(px[i+2]-md[i+2])<Q.bt)nb++}if(nn&&nb/nn>0.5)continue}}
  let sx=0,sy=0,sn=0;const rq=Math.ceil(rp);for(let y=-rq;y<=rq;y++)for(let x=-rq;x<=rq;x++){if(x*x+y*y>rp*rp)continue;if(K[(best.cy+y+M)*Wd+best.cx+x+M]===1){sx+=best.cx+x;sy+=best.cy+y;sn++}}
  const nx=(x0+(sn?sx/sn:best.cx))*S,ny=(y0+(sn?sy/sn:best.cy))*S,dx=nx-t.c[0],dy=ny-t.c[1];t.c=[nx,ny];t.pts=t.pts.map(p=>Object.assign({},p,{x:p.x+dx,y:p.y+dy}));t.cap=wide?2:1;break}}
 return out}
// Nacht 2 Stunde 4: blasser Aufdruck (s1): Kappe = weiße Scheibe (r 0.28 Sticker) mit Helligkeits-Textur innen (Median - 10%-Quantil, /3 >= ltx),
// weiße Sticker sind glatt. Suche im Umkreis ltr Sticker, Mitte = Schwerpunkt der Stellen mit Textur >= ltk*Maximum. Nicht auf ruhendem Hintergrund.
function texCap(t,f,Q,o,s,x0,y0){const S=Q.s,W=Q.w,H=Q.h,px=Q.F[f],md=Q.med;const R=Math.ceil(o.ltr*s),ri=0.28*s,rc=Math.ceil(ri);const sc=[];let mx=0;
 for(let cy=-R;cy<=R;cy++)for(let cx=-R;cx<=R;cx++){if(cx*cx+cy*cy>R*R)continue;const Ls=[];let nw=0,nb=0;
  for(let y=-rc;y<=rc;y++)for(let x=-rc;x<=rc;x++){if(x*x+y*y>ri*ri)continue;const X=x0+cx+x,Y=y0+cy+y;if(X<0||Y<0||X>=W||Y>=H)continue;const i=(Y*W+X)*3,r=px[i],g=px[i+1],b=px[i+2];
   const m=Math.max(r,g,b),n=Math.min(r,g,b);if(m>150&&m-n<0.3*m)nw++;Ls.push(r+g+b);if(md&&Math.abs(r-md[i])<Q.bt&&Math.abs(g-md[i+1])<Q.bt&&Math.abs(b-md[i+2])<Q.bt)nb++}
  if(Ls.length<4||nw/Ls.length<o.ltw||nb/Ls.length>0.5)continue;Ls.sort((a,b)=>a-b);const lo=Ls[Math.floor(Ls.length*0.1)];if(lo/3<o.ltl)continue;const v=(Ls[Ls.length>>1]-lo)/3;if(v<o.ltx)continue;sc.push([cx,cy,v]);if(v>mx)mx=v}
 if(!sc.length)return false;if(o.lt0&&sc.some(q=>Math.hypot(q[0],q[1])<=o.lt0))return true;let sx=0,sy=0,sn=0;for(const [cx,cy,v] of sc)if(v>=o.ltk*mx){sx+=cx;sy+=cy;sn++}
 if(Math.hypot(sx/sn,sy/sn)<o.ltm*s)return true;
 const nx=(x0+sx/sn)*S,ny=(y0+sy/sn)*S,dx=nx-t.c[0],dy=ny-t.c[1];t.c=[nx,ny];t.pts=t.pts.map(p=>Object.assign({},p,{x:p.x+dx,y:p.y+dy}));t.cap=3;return true}
// Viertelauflösung RGB eines Frames für fuse
function quarter(px,w,h,S){S=S||4;const W=Math.floor(w/S),H=Math.floor(h/S),q=new Uint8Array(W*H*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=((y*S)*w+x*S)*4,j=(y*W+x)*3;q[j]=px[i];q[j+1]=px[i+1];q[j+2]=px[i+2]}return {q,W,H}}
g.G3={palette,blobs,cands,viterbi,track,points,fuse,logoCap,quarter,opt:O,fopt:FO};
})(typeof self!=='undefined'?self:(typeof globalThis!=='undefined'?globalThis:this));
if(typeof require!=='undefined'&&typeof module!=='undefined'&&require.main===module){
 const fs=require('fs');const [v,of]=process.argv.slice(2);const buf=fs.readFileSync('/home/claude/nv/'+v+'.raw');const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
 const get=k=>new Uint8ClampedArray(buf.buffer,buf.byteOffset+12+k*w*h*4,w*h*4);const t0=Date.now();if(process.env.OPT)Object.assign(G3.opt,JSON.parse(process.env.OPT));
 const ks=process.env.PAL24?[...Array(24).keys()].map(i=>Math.floor(n*(i+0.5)/24)):[...Array(Math.ceil(n/3)).keys()].map(i=>i*3);
 const C=G3.palette(ks.map(get),w,h);const Bs=[];for(let k=0;k<n;k++)Bs.push(G3.blobs(get(k),w,h,C));const t1=Date.now();const T=G3.track(Bs);
 const o={};for(const f in T)o[f]={pts:T[f].pts,n:T[f].n,err:+T[f].err.toFixed(3)};fs.writeFileSync(of,JSON.stringify(o));
 console.error(v,'frames',Object.keys(o).length,'von',n,'blobs ms/frame',Math.round((t1-t0)/n),'track ms',Date.now()-t1,'flecken/frame',(Bs.reduce((a,b)=>a+b.length,0)/n).toFixed(1))}
