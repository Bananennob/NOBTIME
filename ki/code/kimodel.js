/* NOBTIME Reconstruct KI v1 – Merkmale exakt wie in feat.py (Training), plus Modell-Auswertung.
   Bild: RGBA (Uint8ClampedArray), Breite w, Höhe h. */
(function(root){
'use strict';
const N=48,EXT=1.8;
function warp(px,w,h,cx,cy,ux,uy,vx,vy,out){ // liefert Float32Array N*N*3 (RGB)
 const P=out||new Float32Array(N*N*3);const k=2*EXT/N;let o=0;
 for(let r=0;r<N;r++){const B=(r+0.5)*k-EXT;for(let c=0;c<N;c++){const A=(c+0.5)*k-EXT;
  let X=cx+A*ux+B*vx-0.5,Y=cy+A*uy+B*vy-0.5;if(X<0)X=0;if(Y<0)Y=0;if(X>w-1.001)X=w-1.001;if(Y>h-1.001)Y=h-1.001;
  const x0=X|0,y0=Y|0,fx=X-x0,fy=Y-y0;const i00=(y0*w+x0)*4,i01=i00+4,i10=i00+w*4,i11=i10+4;
  const a=(1-fx)*(1-fy),b=fx*(1-fy),cc=(1-fx)*fy,d=fx*fy;
  P[o++]=px[i00]*a+px[i01]*b+px[i10]*cc+px[i11]*d;P[o++]=px[i00+1]*a+px[i01+1]*b+px[i10+1]*cc+px[i11+1]*d;P[o++]=px[i00+2]*a+px[i01+2]*b+px[i10+2]*cc+px[i11+2]*d}}
 return P}
const G=new Float32Array(N*N),MAG=new Float32Array(N*N),BIN=new Uint8Array(N*N),CELL=new Float32Array(6*6*9);
function feat(P,out){ // 900 HOG + 36 Farbe
 const F=out||new Float32Array(936);
 for(let i=0;i<N*N;i++)G[i]=P[i*3]*0.299+P[i*3+1]*0.587+P[i*3+2]*0.114;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;const gx=(x>0&&x<N-1)?G[i+1]-G[i-1]:0,gy=(y>0&&y<N-1)?G[i+N]-G[i-N]:0;MAG[i]=Math.sqrt(gx*gx+gy*gy);
  let a=Math.atan2(gy,gx)*180/Math.PI;a=((a+180)%180+180)%180;let b=(a/20)|0;if(b>8)b=8;BIN[i]=b}
 CELL.fill(0);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;CELL[((y>>3)*6+(x>>3))*9+BIN[i]]+=MAG[i]}
 let o=0;const v=new Float32Array(36);
 for(let i=0;i<5;i++)for(let j=0;j<5;j++){let n=0;for(let di=0;di<2;di++)for(let dj=0;dj<2;dj++)for(let b=0;b<9;b++)v[n++]=CELL[((i+di)*6+(j+dj))*9+b];
  let s=0;for(let t=0;t<36;t++)s+=v[t]*v[t];s=Math.sqrt(s+1e-3);for(let t=0;t<36;t++){v[t]=Math.min(v[t]/s,0.2)}s=0;for(let t=0;t<36;t++)s+=v[t]*v[t];s=Math.sqrt(s+1e-3);for(let t=0;t<36;t++)F[o++]=v[t]/s}
 for(let a=0;a<3;a++)for(let b=0;b<3;b++){let sS=0,sV=0,n=0,mR=0,mG=0,mB=0;const Sv=[];
  for(let y=10+a*9;y<19+a*9;y++)for(let x=10+b*9;x<19+b*9;x++){const i=(y*N+x)*3;const r=P[i],g=P[i+1],bb=P[i+2];const mx=Math.max(r,g,bb),mn=Math.min(r,g,bb);const s=mx>0?(mx-mn)/Math.max(mx,1):0;Sv.push(s);sS+=s;sV+=mx/255;mR+=r;mG+=g;mB+=bb;n++}
  mR/=n;mG/=n;mB/=n;let vv=0,ss=0;const ms=sS/n;
  for(let y=10+a*9;y<19+a*9;y++)for(let x=10+b*9;x<19+b*9;x++){const i=(y*N+x)*3;vv+=(P[i]-mR)**2+(P[i+1]-mG)**2+(P[i+2]-mB)**2}
  for(const s of Sv)ss+=(s-ms)**2;
  F[o++]=ms;F[o++]=sV/n;F[o++]=Math.sqrt(vv/n)/128;F[o++]=Math.sqrt(ss/n)}
 return F}
function median(a){const s=Array.from(a).sort((x,y)=>x-y);return s[s.length>>1]}
function stickFeat(px,w,h,cx,cy,ux,uy,vx,vy,i,j){
 const R=[],Gg=[],B=[],S=[],MX=[],MN=[],H=[];
 for(const a of [-0.25,0,0.25])for(const b of [-0.25,0,0.25]){const x=Math.min(w-1,Math.max(0,Math.round(cx+(j-1+b)*ux+(i-1+a)*vx))),y=Math.min(h-1,Math.max(0,Math.round(cy+(j-1+b)*uy+(i-1+a)*vy)));const k=(y*w+x)*4;
  const r=px[k]/255,g=px[k+1]/255,bl=px[k+2]/255;const mx=Math.max(r,g,bl),mn=Math.min(r,g,bl);const s=mx>0?(mx-mn)/Math.max(mx,1e-3):0;const d=Math.max(mx-mn,1e-6);
  let hh;if(mx===r)hh=(((g-bl)/d)%6+6)%6;else if(mx===g)hh=(bl-r)/d+2;else hh=(r-g)/d+4;hh*=60;
  R.push(r);Gg.push(g);B.push(bl);S.push(s);MX.push(mx);MN.push(mn);H.push(hh)}
 let hc=0,hs=0;for(let t=0;t<9;t++){const hr=H[t]*Math.PI/180;hc+=Math.cos(hr)*S[t];hs+=Math.sin(hr)*S[t]}
 const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
 return [median(R),median(Gg),median(B),median(S),median(MX),hc/9,hs/9,mean(S),mean(MX),mean(MN)]}
let M=null;
function setModel(m){M=m;API.ready=!!(m&&m.det)}
function detScore(F){const w=M.det.w;let s=M.det.b;for(let i=0;i<w.length;i++)s+=F[i]*w[i];return s}
function stickProbs(f){ // kleines Netz: Standardisierung -> versteckte Schicht (ReLU) -> 6 Klassen
 const S=M.st;const x=f.map((v,i)=>(v-S.mu[i])/S.sd[i]);const hdn=S.b1.map((b,j)=>{let s=b;for(let i=0;i<x.length;i++)s+=x[i]*S.W1[i][j];return s>0?s:0});
 const z=S.b2.map((b,k)=>{let s=b;for(let j=0;j<hdn.length;j++)s+=hdn[j]*S.W2[j][k];return s});const mx=Math.max(...z);const e=z.map(v=>Math.exp(v-mx));const t=e.reduce((a,b)=>a+b,0);
 const p=new Array(6).fill(0);S.cls.forEach((c,k)=>p[c]=e[k]/t);return p}
var API={warp,feat,stickFeat,setModel,detScore,stickProbs,N,EXT};
if(typeof module!=='undefined')module.exports=API;else root.KI=API;
})(typeof self!=='undefined'?self:this);
