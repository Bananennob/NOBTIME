/* NOBTIME Würfel-KI: kleines CNN (im Browser). Findet die Mitte jedes Würfelfelds und seine Farbe.
   Eingabe: Bild 128x96 (oder Breite/Höhe durch 4 teilbar), Ausgabe: Raster 1/4, 7 Klassen (0 nichts, 1..6 Farben). */
const NTAI=(()=>{
let L=null;
function load(J){const raw=atob(J.b),u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);let o=0;L=J.L.map(([k,ci,co,d,pool])=>{const n=k*k*ci*co;const q=new Int8Array(u8.buffer.slice(o,o+n));o+=n;const sc=new Float32Array(u8.buffer.slice(o,o+co*4));o+=co*4;const b=new Float32Array(u8.buffer.slice(o,o+co*4));o+=co*4;const w=new Float32Array(n);for(let i=0;i<n;i++)w[i]=q[i]*sc[i%co];return{k,ci,co,d,pool,w,b}});return true}
function conv(inp,H,Wd,C,l,relu){const{k,co,d}=l,w=l.w,b=l.b,out=new Float32Array(H*Wd*co),p=d*(k>>1);
 for(let y=0;y<H;y++)for(let x=0;x<Wd;x++){const o=(y*Wd+x)*co;for(let c=0;c<co;c++)out[o+c]=b[c];
  for(let ky=0;ky<k;ky++){const yy=y+ky*d-p;if(yy<0||yy>=H)continue;for(let kx=0;kx<k;kx++){const xx=x+kx*d-p;if(xx<0||xx>=Wd)continue;const ib=(yy*Wd+xx)*C,wb=(ky*k+kx)*C*co;
    for(let ci=0;ci<C;ci++){const v=inp[ib+ci];if(v===0)continue;let ww=wb+ci*co;for(let c=0;c<co;c++)out[o+c]+=v*w[ww++]}}}
  if(relu)for(let c=0;c<co;c++)if(out[o+c]<0)out[o+c]=0}
 return out}
function pool(inp,H,Wd,C){const h=H>>1,w=Wd>>1,out=new Float32Array(h*w*C);for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<C;c++){const a=((2*y)*Wd+2*x)*C+c,b2=((2*y+1)*Wd+2*x)*C+c;out[(y*w+x)*C+c]=(inp[a]+inp[a+C]+inp[b2]+inp[b2+C])/4}return out}
/* rgba: Bilddaten (canvas). Trainiert wurde mit BGR. */
function run(rgba,Wd,H){let h=new Float32Array(Wd*H*3);for(let i=0;i<Wd*H;i++){h[i*3]=rgba[i*4+2]/255-.5;h[i*3+1]=rgba[i*4+1]/255-.5;h[i*3+2]=rgba[i*4]/255-.5}
 let C=3,hh=H,ww=Wd;for(let i=0;i<L.length;i++){const l=L[i],last=i==L.length-1;h=conv(h,hh,ww,C,l,!last);C=l.co;if(l.pool&&!last){h=pool(h,hh,ww,C);hh>>=1;ww>>=1}}
 return{out:h,W:ww,H:hh}}
/* Punkte = lokale Maxima von p(Feld). x,y in Eingabe-Pixeln, c Farbe 0..5 (weiß rot grün gelb orange blau) */
function dots(res,thr,R){R=R||1;const{out,W,H}=res;const N=W*H,P=new Float32Array(N),G=new Float32Array(N),Cc=new Int8Array(N);for(let i=0;i<N;i++){const o=i*7;let mx=-1e9,bc=1;for(let c=1;c<7;c++)if(out[o+c]>mx){mx=out[o+c];bc=c}let s=0;for(let c=1;c<7;c++)s+=Math.exp(out[o+c]-mx);const lse=mx+Math.log(s);G[i]=lse-out[o];P[i]=1/(1+Math.exp(-G[i]));Cc[i]=bc-1}
 const D=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(P[i]<thr)continue;let mx=true;for(let dy=-R;dy<=R&&mx;dy++)for(let dx=-R;dx<=R;dx++){if(!dx&&!dy)continue;const yy=y+dy,xx=x+dx;if(yy<0||xx<0||yy>=H||xx>=W)continue;const g=G[yy*W+xx];if(g>G[i]||(g==G[i]&&(dy<0||(dy==0&&dx<0)))){mx=false;break}}if(!mx)continue;
  let sx=0,sy=0,sw=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const yy=y+dy,xx=x+dx;if(yy<0||xx<0||yy>=H||xx>=W)continue;const q=P[yy*W+xx];if(q<thr*.6)continue;sx+=xx*q;sy+=yy*q;sw+=q}
  D.push({x:(sx/sw)*4+2,y:(sy/sw)*4+2,c:Cc[i],p:P[i]})}
 return D}
/* doppelte Punkte im selben Feld zusammenfassen; Feldabstand schätzen */
function dedup(D){if(D.length<2)return{D,pit:0};
 const nnd=L=>L.map(a=>{let m=1e9;for(const b of L)if(b!==a){const d=Math.hypot(a.x-b.x,a.y-b.y);if(d<m)m=d}return m}).sort((a,b)=>a-b);const pc=(A,q)=>A[Math.min(A.length-1,Math.floor(A.length*q))];
 let p0=pc(nnd(D),.75),K=D;
 for(let it=0;it<2;it++){K=[];for(const a of D.slice().sort((a,b)=>b.p-a.p)){if(K.some(b=>Math.hypot(a.x-b.x,a.y-b.y)<p0*(b.c==a.c?.7:.4)))continue;K.push(a)}if(K.length<2)break;
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const d of K){x0=Math.min(x0,d.x);x1=Math.max(x1,d.x);y0=Math.min(y0,d.y);y1=Math.max(y1,d.y)}p0=Math.max(pc(nnd(K),.6),Math.max(x1-x0,y1-y0)/6.5)}
 return{D:K,pit:p0}}
return{load,run,dots,dedup,ready:()=>!!L}})();
if(typeof module!='undefined')module.exports=NTAI;
