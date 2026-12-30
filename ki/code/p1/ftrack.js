// Phase 1 Fusion: grid3-Kandidaten (+ +-1 verschoben, + Oben-Kandidat) + Engine-Gitter (Logo-Anker, ct_<v>.json aus cachetrk.js).
// Emission: n - bgw*Hintergrundzellen - lam*min(Abstand zur Engine-Mitte / s, cap) (nur wenn Engine-Logo lv >= lvmin). Env W JSON.
const fs=require('fs');
function lstsqF(G,P){const A=[[0,0,0],[0,0,0],[0,0,0]],bx=[0,0,0],by=[0,0,0];for(let k=0;k<G.length;k++){const g=G[k];for(let a=0;a<3;a++){bx[a]+=g[a]*P[k][0];by[a]+=g[a]*P[k][1];for(let b=0;b<3;b++)A[a][b]+=g[a]*g[b]}}const det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);const D=det(A);if(Math.abs(D)<1e-9)return null;const sol=bb=>[0,1,2].map(c=>det(A.map((row,r)=>row.map((v,cc)=>cc===c?bb[r]:v)))/D);const sx=sol(bx),sy=sol(by);return [[sx[0],sy[0]],[sx[1],sy[1]],[sx[2],sy[2]]]}
const O=Object.assign({bgw:0.6,bt:22,up:1,need:7,bon:0.5,lam:2,cap:2,lvmin:0.4,sh:0,shp:0.7,snap:1,snr:0.45,snmin:5,fill:1,engL:1,eng:1,engn:3,K:30},process.env.W?JSON.parse(process.env.W):{});
process.env.W=JSON.stringify(O);const U=require('./utrack.js');
function track(Bs,D){const v=process.env.VID;const buf=fs.readFileSync('/home/claude/nv/'+v+'.raw');const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
 const CT=JSON.parse(fs.readFileSync('/home/claude/p1/ct_'+v+'.json'));const EP=CT.path;
 const F=k=>new Uint8Array(buf.buffer,buf.byteOffset+12+k*w*h*4,w*h*4);const W2=w>>1,H2=h>>1;const ks=[];for(let k=0;k<n;k+=3)ks.push(k);
 const med=new Uint8Array(W2*H2*3);const fr=ks.map(F);const tmp=new Array(fr.length);
 for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){const i=((2*y)*w+2*x)*4;for(let c=0;c<3;c++){for(let t=0;t<fr.length;t++)tmp[t]=fr[t][i+c];const s=tmp.slice().sort((a,b)=>a-b);med[(y*W2+x)*3+c]=s[s.length>>1]}}
 function bgcell(px,x,y,r){let nb=0,m=0;for(let dy=-r;dy<=r;dy+=2)for(let dx=-r;dx<=r;dx+=2){const X=Math.round((x+dx)/2),Y=Math.round((y+dy)/2);m++;if(X<0||Y<0||X>=W2||Y>=H2){nb++;continue}const i=((2*Y)*w+2*X)*4,j=(Y*W2+X)*3;
   if(Math.abs(px[i]-med[j])<O.bt&&Math.abs(px[i+1]-med[j+1])<O.bt&&Math.abs(px[i+2]-med[j+2])<O.bt)nb++}return nb/m>0.6}
 function cnt(d,B){let k=0;for(const i of [-1,0,1])for(const j of [-1,0,1]){const x=d.c[0]+i*d.u[0]+j*d.v[0],y=d.c[1]+i*d.u[1]+j*d.v[1];for(const q of B)if(Math.hypot(q.x-x,q.y-y)<0.3*d.s){k++;break}}return k}
 function snap(d,B){let g=d;for(let it=0;it<3;it++){const G=[],P=[];for(const i of [-1,0,1])for(const j of [-1,0,1]){const x=g.c[0]+i*g.u[0]+j*g.v[0],y=g.c[1]+i*g.u[1]+j*g.v[1];let bm=1e9,bq=null;for(const q of B){const t=Math.hypot(q.x-x,q.y-y);if(t<bm){bm=t;bq=q}}if(bq&&bm<O.snr*g.s){G.push([1,i,j]);P.push([bq.x,bq.y])}}
  if(G.length<O.snmin)return it?g:null;let A=null;try{A=lstsqF(G,P)}catch(e){}if(!A)return it?g:null;const s=Math.sqrt(Math.hypot(...A[1])*Math.hypot(...A[2]));if(!(s>0.6*d.s&&s<1.6*d.s))return it?g:null;g={c:A[0],u:A[1],v:A[2],s,err:0,out:0,eng:1,snapped:1};g.n=cnt(g,B)}return g}
 const C={};
 Bs.forEach((B,f)=>{if(!B)return;const px=F(f);let cs=G3.cands(B);const ex=[];
  if(O.up)for(const d of cs.slice(0,O.K))for(const u of U.upCands(d,B,px,w,h))ex.push(u);
  if(O.sh)for(const d of cs.slice(0,12))for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const e={c:[d.c[0]+a*d.u[0]+b*d.v[0],d.c[1]+a*d.u[1]+b*d.v[1]],u:d.u,v:d.v,s:d.s,err:d.err,out:d.out||0,shifted:1};e.n=cnt(e,B)-O.shp;ex.push(e)}
  const ep=EP[f];if(O.eng&&ep&&(!O.engL||(ep.lv||0)>=O.lvmin))for(const k of (O.eks||[1])){const e={c:[ep.cx,ep.cy],u:[ep.ux*k,ep.uy*k],v:[ep.vx*k,ep.vy*k],s:ep.sp*k,err:0,out:0,eng:1};e.n=Math.max(cnt(e,B),O.engn*(ep.q||0))-(k!==1?(O.ekp||0):0);ex.push(e);if(O.snap){const r=snap(e,B);if(r)ex.push(r)}}
  cs=cs.concat(ex);const hasL=ep&&(ep.lv||0)>=O.lvmin;
  for(const d of cs){let nb=0;for(const i of [-1,0,1])for(const j of [-1,0,1])if(bgcell(px,d.c[0]+i*d.u[0]+j*d.v[0],d.c[1]+i*d.u[1]+j*d.v[1],Math.max(2,Math.round(0.2*d.s))))nb++;d.nbg=nb;
   d.n0=d.n;d.n=d.n-O.bgw*nb;if(hasL){const dd=Math.hypot(d.c[0]-ep.cx,d.c[1]-ep.cy)/d.s;d.n-=O.lam*Math.min(dd,O.cap)}}C[f]=cs});
 const path=G3.viterbi(C);const res={};const st={up:0,sh:0,eng:0};for(const f in path){const d=path[f];if(d.up)st.up++;if(d.shifted)st.sh++;if(d.eng)st.eng++;
  res[f]={c:d.c,u:d.u,v:d.v,s:d.s,n:d.n0,nbg:d.nbg,src:d.up?'up':d.shifted?'sh':d.eng?'eng':'g3',pts:G3.points(d,[0,0]).map(p=>({f:p.f,x:p.x,y:p.y}))}}
 if(O.fill){const ks=Object.keys(res).map(Number).sort((a,b)=>a-b);let np=0;for(let f=0;f<n;f++){if(res[f])continue;let a=null,b=null;for(const k of ks){if(k<f)a=k;else if(k>f&&b===null)b=k}
   if(a===null&&b===null)continue;const A=res[a!==null?a:b],Bq=res[b!==null?b:a];const t=(a!==null&&b!==null)?(f-a)/(b-a):0;const c=[A.c[0]+(Bq.c[0]-A.c[0])*t,A.c[1]+(Bq.c[1]-A.c[1])*t];const R=t<0.5?A:Bq;
   const d={c,u:R.u,v:R.v,s:R.s};res[f]={c,u:R.u,v:R.v,s:R.s,n:0,src:'pred',pred:true,pts:G3.points(d,[0,0]).map(p=>({f:p.f,x:p.x,y:p.y}))};np++}st.pred=np}
 console.error(JSON.stringify(st));return res}
module.exports={track};
