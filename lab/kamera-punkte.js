<style>/* v215: Kamera-Tracking (Beta), Punkte-Tracking */
#cam{position:fixed;inset:0;z-index:92;background:#05070d;color:#eef1fb;font-family:-apple-system,BlinkMacSystemFont,"Inter",system-ui,sans-serif;overflow:hidden;touch-action:none}
#cam[hidden]{display:none}
#cam *{box-sizing:border-box}
#cam video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}
#cam canvas.ov{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#cam .vg{position:absolute;inset:0;background:linear-gradient(180deg,rgba(3,5,10,.82),transparent 20%,transparent 55%,rgba(3,5,10,.94));pointer-events:none}
#cam .tb{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 12px) 14px 0}
#cam .ib{width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:rgba(10,14,26,.6);backdrop-filter:blur(10px);color:#fff;display:grid;place-items:center;cursor:pointer;padding:0}
#cam .ib svg{width:19px;height:19px}
#cam .tt{font-weight:750;font-size:15px}#cam .beta{font-size:10px;font-weight:800;letter-spacing:.08em;padding:3px 8px;border-radius:99px;background:linear-gradient(135deg,#4f8cff,#7c5cff);margin-left:6px;vertical-align:2px}
#cam .sp{flex:1}
#cam .st{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 64px);padding:8px 14px;border-radius:99px;background:rgba(10,14,26,.7);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.12);font-size:13px;font-weight:650;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis;display:flex;align-items:center;gap:8px}
#cam .st .d{width:8px;height:8px;border-radius:50%;background:#8b93ad;flex:none}#cam .st.ok .d{background:#34d399;box-shadow:0 0 10px #34d399}#cam .st.run .d{background:#ef4444;box-shadow:0 0 10px #ef4444;animation:camb 1s infinite}#cam .st.warn .d{background:#fbbf24}
@keyframes camb{50%{opacity:.3}}
#cam .bt{position:absolute;left:0;right:0;bottom:0;padding:0 14px calc(env(safe-area-inset-bottom) + 14px);max-width:560px;margin:0 auto}
#cam .row{display:flex;align-items:flex-end;gap:12px}
#cam .clk{font:800 54px/1 ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums;letter-spacing:-.03em;text-shadow:0 4px 30px rgba(0,0,0,.6)}
#cam .meta{font-size:12px;color:#a9b1cc;margin-top:6px}#cam .meta b{color:#fff}
#cam .mini{width:92px;height:92px;flex:none;margin-left:auto;border-radius:20px;background:rgba(10,14,26,.6);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.1);display:grid;place-items:center}
#cam .mini svg{width:80px;height:80px;overflow:visible}
#cam .mvs{margin-top:10px;height:30px;display:flex;gap:6px;overflow:hidden;align-items:center;font:700 15px ui-monospace,Menlo,monospace;mask-image:linear-gradient(90deg,transparent,#000 18%)}
#cam .mvs span{padding:4px 8px;border-radius:9px;background:rgba(255,255,255,.08);flex:none}#cam .mvs span:last-child{background:#4f8cff}#cam .mvs span.r{color:#fbbf24}
#cam .setup{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:18px;background:rgba(10,14,26,.72);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.1)}
#cam .setup svg{width:74px;height:60px;flex:none;overflow:visible}
#cam .setup b{display:block;font-size:13px;margin-bottom:2px}#cam .setup span{font-size:12px;color:#a9b1cc;line-height:1.35}
#cam .scr{position:absolute;left:14px;right:14px;top:calc(env(safe-area-inset-top) + 104px);max-width:560px;margin:0 auto;padding:9px 13px;font-size:15px!important;z-index:2;border-radius:16px;background:rgba(10,14,26,.72);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.1);font:600 15px ui-monospace,Menlo,monospace;line-height:1.5;word-spacing:4px}
#cam .scr .k{display:block;font:700 10.5px -apple-system,system-ui;letter-spacing:.09em;text-transform:uppercase;color:#8b93ad;margin-bottom:2px;word-spacing:0}
#cam .acts{display:flex;gap:8px;margin-top:10px}
#cam .bb{flex:1;height:50px;border-radius:16px;border:1px solid rgba(255,255,255,.14);background:rgba(10,14,26,.7);backdrop-filter:blur(10px);color:#fff;font:700 15px -apple-system,system-ui;cursor:pointer}
#cam .bb.p{background:linear-gradient(135deg,#4f8cff,#7c5cff);border:0}#cam .bb.stop{background:#ef4444;border:0}
#cam .conf{height:4px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:10px}#cam .conf i{display:block;height:100%;background:linear-gradient(90deg,#4f8cff,#34d399);transition:width .2s}
#cam .err{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:30px;color:#c6cbe0}
#cam .done{position:absolute;inset:0;background:rgba(5,7,13,.8);backdrop-filter:blur(14px);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center}
#cam .done .big{font:900 64px/1 -apple-system,system-ui;letter-spacing:-.04em;background:linear-gradient(135deg,#fff,#a9c3ff);-webkit-background-clip:text;color:transparent}
#cam .done .sub{color:#a9b1cc;margin:10px 0 22px;font-size:14px}
#cam .done .acts{width:min(360px,100%);flex-direction:column}#cam .done .acts .bb{flex:none;width:100%;height:52px}
#cam .scr.ok{border-color:rgba(52,211,153,.6)}#cam .scr.bad{border-color:rgba(251,191,36,.6)}
body .inpcard .inpg{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:6px!important}body .inpcard .inpt{padding:12px 2px!important;font-size:11.5px!important}
</style>
<script>
/* ===== v214: Kamera-Tracking. 3D-Würfelmodell wird ins Kamerabild eingepasst und verfolgt (wie ein Gyro),
   jede sichtbare Seite wird gelesen, Hände werden ignoriert, die Züge kommen aus dem bekannten Scramble. ===== */
(function(){
/* NOBTIME Würfel-Erkennung v3: 3D-Würfelmodell ins Bild einpassen und von Bild zu Bild verfolgen */
const CV3=(()=>{
function hsv(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){if(mx==r)h=((g-b)/d)%6;else if(mx==g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;if(h<0)h+=360}return[h,mx?d/mx:0,mx]}
/* 0 weiß, 1 rot, 2 grün, 3 gelb, 4 orange, 5 blau, -1 nichts. Weiß darf cremig sein (Webcam-Licht). */
/* Rot/Orange/Haut liegen bei Webcams dicht beieinander. Nach dem Erkennen des Scrambles lernt die App,
   wie Rot und Orange bei DIR aussehen; was zu keinem passt (Haut), wird ignoriert. */
let CAL=null;function setCal(c){CAL=c}
const hd=(a,b)=>{const d=Math.abs(a-b)%360;return Math.min(d,360-d)};
function cls(h,s,v){if(v<.14)return-1;
 if(v>.58&&(s<.16||(s<.36&&h>=30&&h<=80)))return 0;
 if(s<.42)return-1;
 const warm=h<42||h>318;
 if(warm){if(CAL){let bi=-1,bd=9;for(const c of[1,4]){const k=CAL[c];if(!k)continue;const d=hd(h,k[0])/14+Math.abs(s-k[1])/.12+Math.abs(v-k[2])/.3;if(d<bd){bd=d;bi=c}}return bd<2.2?bi:-3}
  if((h<26||h>335)&&v<.62&&s<.87)return-3;return h<11||h>330?1:4}
 if(h<78)return 3;if(h<170)return 2;if(h<265)return 5;return-1}
/* Quaternion [w,x,y,z] */
const qm=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
const qa=(x,y,z,deg)=>{const h=deg*Math.PI/360,s=Math.sin(h);return[Math.cos(h),x*s,y*s,z*s]};
const qn=q=>{const l=Math.hypot(...q)||1;return q.map(v=>v/l)};
const qr=(q,v)=>{const[w,x,y,z]=q,ix=w*v[0]+y*v[2]-z*v[1],iy=w*v[1]+z*v[0]-x*v[2],iz=w*v[2]+x*v[1]-y*v[0],iw=-x*v[0]-y*v[1]-z*v[2];return[ix*w+iw*-x+iy*-z-iz*-y,iy*w+iw*-y+iz*-x-ix*-z,iz*w+iw*-z+ix*-y-iy*-x]};
const NRM=[[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]];
/* Feldmitte im Würfel: Seite f, Spalte j, Reihe i (Einheiten: ein Teil = 1, Würfel von -1.5 bis 1.5) */
const tang=n=>{const a=n.findIndex(v=>v);const t1=[0,0,0],t2=[0,0,0];t1[(a+1)%3]=1;t2[(a+2)%3]=1;return[t1,t2]};
const TG=NRM.map(tang);
const cell3=(f,a,b,da,db)=>{const n=NRM[f],[t1,t2]=TG[f];const u=a+(da||0),w=b+(db||0);return[n[0]*1.5+t1[0]*u+t2[0]*w,n[1]*1.5+t1[1]*u+t2[1]*w,n[2]*1.5+t1[2]*u+t2[2]*w]};
/* Pose: q (Drehung), s (Pixel pro Einheit), tx, ty. Bild: x = tx + s*X, y = ty - s*Y */
const proj=(P,v)=>{const r=qr(P.q,v);return[P.tx+P.s*r[0],P.ty-P.s*r[1],r[2]]};
function prep(px,W,H){const N=W*H,C=new Int8Array(N),L=new Float32Array(N),HS=new Float32Array(N*3);for(let i=0;i<N;i++){const r=px[i*4],g=px[i*4+1],b=px[i*4+2];const[h,s,v]=hsv(r,g,b);C[i]=cls(h,s,v);L[i]=v;HS[i*3]=h;HS[i*3+1]=s;HS[i*3+2]=v}/* Hand/Haut: große, unregelmäßige Rot/Orange-Flecken (Webcams zeigen Haut oft genau wie Orange) -> ignorieren */
 {const lab=new Int32Array(N).fill(-1);const st=[];let id=0;for(let i=0;i<N;i++){const c=C[i];if(!(c==1||c==4)||lab[i]>=0)continue;const mem=[];st.push(i);lab[i]=id;let x0=W,x1=0,y0=H,y1=0;while(st.length){const j=st.pop();mem.push(j);const x=j%W,y=(j/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;for(const k of[x>0?j-1:-1,x<W-1?j+1:-1,j-W,j+W]){if(k<0||k>=N)continue;const cc=C[k];if((cc==1||cc==4)&&lab[k]<0){lab[k]=id;st.push(k)}}}id++;
  const fr=mem.length/N,fill=mem.length/((x1-x0+1)*(y1-y0+1));if(fr>.12||(fr>.035&&fill<.62))for(const j of mem)C[j]=-3}}
 /* große helle Flächen (Wand, Monitor, Tisch) sind kein Würfel */
 {const lab=new Int32Array(N).fill(-1);const st=[];for(let i=0;i<N;i++){if(C[i]!=0||lab[i]>=0)continue;const mem=[];st.push(i);lab[i]=1;let x0=W,x1=0,y0=H,y1=0;while(st.length){const j=st.pop();mem.push(j);const x=j%W,y=(j/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;for(const k of[x>0?j-1:-1,x<W-1?j+1:-1,j-W,j+W]){if(k<0||k>=N)continue;if(C[k]==0&&lab[k]<0){lab[k]=1;st.push(k)}}}
  const fr=mem.length/N,edges=(x0<=1)+(x1>=W-2)+(y0<=1)+(y1>=H-2);if(fr>.14||(fr>.05&&edges>=2)||(x1-x0)>W*.6)for(const j of mem)C[j]=-3}}
 const M=[];for(let y=1;y<H;y+=3)for(let x=1;x<W;x+=3){const c=C[y*W+x];if(c>=0)M.push([x,y,c])}return{C,L,W,H,M,HS}}
const at=(I,x,y)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=I.W||y>=I.H)return-2;return y*I.W+x};
const OFF=[[0,0],[-.28,-.28],[.28,-.28],[-.28,.28],[.28,.28]];const OFFS=[[0,0],[-.38,-.38],[.38,-.38],[-.38,.38],[.38,.38],[-.4,0],[.4,0],[0,-.4],[0,.4]];
/* Wie gut passt die Pose? Felder sollen einfarbig sein, Rillen zwischen den Feldern dunkler, außerhalb kein Würfel */
const CORN=[];for(const x of[-1.5,1.5])for(const y of[-1.5,1.5])for(const z of[-1.5,1.5])CORN.push([x,y,z]);
function hull2(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];for(const p of P){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(let i=P.length-1;i>=0;i--){const p=P[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}up.pop();lo.pop();return lo.concat(up)}
function sil(I,P){const Hs=hull2(CORN.map(c=>proj(P,c)));let A=0,cx=0,cy=0;for(let i=0;i<Hs.length;i++){const p=Hs[i],q=Hs[(i+1)%Hs.length];A+=p[0]*q[1]-q[0]*p[1];cx+=p[0];cy+=p[1]}A=Math.abs(A)/2;cx/=Hs.length;cy/=Hs.length;const R=Math.sqrt(A/Math.PI);
 const inside=(x,y)=>{for(let i=0;i<Hs.length;i++){const p=Hs[i],q=Hs[(i+1)%Hs.length];if((q[0]-p[0])*(y-p[1])-(q[1]-p[1])*(x-p[0])<0)return false}return true};
 let mi=0,mt=0;for(const[x,y,c]of I.M){const d=Math.hypot(x-cx,y-cy);if(d>R*1.7)continue;const w=c==0?.6:(c==1||c==4)?.3:1;mt+=w;if(inside(x,y))mi+=w}const ae=A/9;return mi/Math.max(1,ae+mt-mi)}
/* Man hält den Würfel aufrecht: die Achse, die im Bild am meisten nach oben zeigt, soll fast senkrecht sein */
function upright(P){let best=0;for(const n of NRM){const r=qr(P.q,n);const l=Math.hypot(r[0],r[1]);if(l<.2)continue;const c=r[1]/l;if(c>best)best=c}const ang=Math.acos(Math.min(1,best))*180/Math.PI;return Math.max(0,ang-12)/30}
/* Übereinstimmung mit dem bekannten Würfel (Scramble bzw. aktueller Stand) */
let SLOT=null;function setSlots(t){SLOT=t}
function agree(I,P,S){if(!S||!SLOT)return 0;let ok=0,n=0;for(let f=0;f<6;f++){const nz=qr(P.q,NRM[f])[2];if(nz<.2)continue;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const p=proj(P,cell3(f,a,b));const i=at(I,p[0],p[1]);if(i<0)continue;const c=I.C[i];if(c<0)continue;n++;const e=S[SLOT[f][a+1][b+1]];if(c==e||(!CAL&&(c==1||c==4)&&(e==1||e==4)))ok++}}return n>=6?ok/n:0}
/* Rot und Orange aus den Feldern lernen, deren Farbe wir kennen */
function learnRO(I,P,S){const acc={1:[],4:[]};for(let f=0;f<6;f++){if(qr(P.q,NRM[f])[2]<.3)continue;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const e=S[SLOT[f][a+1][b+1]];if(e!=1&&e!=4)continue;const p=proj(P,cell3(f,a,b));const i=at(I,p[0],p[1]);if(i<0)continue;const h=I.HS[i*3],s=I.HS[i*3+1],v=I.HS[i*3+2];if(s<.42||!(h<42||h>318))continue;acc[e].push([h,s,v])}}
 const out={};for(const e of[1,4]){const a=acc[e];if(a.length<1)continue;let x=0,y=0,s=0,v=0;a.forEach(([h,ss,vv])=>{x+=Math.cos(h*Math.PI/180);y+=Math.sin(h*Math.PI/180);s+=ss;v+=vv});let h=Math.atan2(y,x)*180/Math.PI;if(h<0)h+=360;out[e]=[h,s/a.length,v/a.length]}return out}
function score(I,P,S){const g=cellScore(I,P)*.55+sil(I,P)*.45-upright(P)*.25-(P.sp?1.5*Math.abs(Math.log(P.s/P.sp)):0)-(P.qp?.006*2*Math.acos(Math.min(1,Math.abs(P.qp[0]*P.q[0]+P.qp[1]*P.q[1]+P.qp[2]*P.q[2]+P.qp[3]*P.q[3])))*57.3:0);return S?g+agree(I,P,S)*(P.aw!=null?P.aw:.9):g}
function cellScore(I,P){let sc=0,wt=0;for(let f=0;f<6;f++){const nz=qr(P.q,NRM[f])[2];if(nz<.12)continue;const w=Math.min(1,nz*1.4);
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const cnt=[0,0,0,0,0,0];let lum=0,ln=0;for(const[da,db]of OFFS){const p=proj(P,cell3(f,a,b,da,db));const i=at(I,p[0],p[1]);if(i<0)continue;const c=I.C[i];if(c>=0)cnt[c]++;lum+=I.L[i];ln++}
   const mx=Math.max(...cnt);sc+=w*(mx/OFFS.length);wt+=w;
   /* Rille rechts und unten von diesem Feld */
   if(a<1){const p=proj(P,cell3(f,a,b,.5,0));const i=at(I,p[0],p[1]);if(i>=0&&ln){sc+=w*.25*Math.max(-1,Math.min(1,(lum/ln-I.L[i])*4))}}
   if(b<1){const p=proj(P,cell3(f,a,b,0,.5));const i=at(I,p[0],p[1]);if(i>=0&&ln){sc+=w*.25*Math.max(-1,Math.min(1,(lum/ln-I.L[i])*4))}}}
  /* außerhalb der Seite: an den Kanten, die nicht an eine andere sichtbare Seite stoßen */
  for(const[a,b]of[[-2,0],[2,0],[0,-2],[0,2],[-2,-1],[-2,1],[2,-1],[2,1],[-1,-2],[1,-2],[-1,2],[1,2]]){const p3=cell3(f,a*0.95,b*0.95);const p=proj(P,p3);if(p[2]<-.2)continue;
   /* liegt der Punkt auf einer anderen sichtbaren Seite? dann nicht werten */let other=false;for(let g=0;g<6;g++){if(g==f)continue;const nz2=qr(P.q,NRM[g])[2];if(nz2<.12)continue;const n=NRM[g];if(p3[0]*n[0]+p3[1]*n[1]+p3[2]*n[2]>1.2){other=true;break}}if(other)continue;
   const i=at(I,p[0],p[1]);if(i>=0&&I.C[i]>=0)sc-=w*(I.C[i]==0?.06:.18)}}
 return wt?sc/wt:0}
/* lokale Suche um die letzte Pose */
function refine(I,P,steps,S){let best={...P},bs=score(I,best,S);let sr=steps.r,st=steps.t,ss=steps.s;
 for(let it=0;it<steps.it;it++){let imp=false;const tries=[];
  for(const[ax,ay,az]of[[1,0,0],[0,1,0],[0,0,1]])for(const sg of[-1,1])tries.push({...best,q:qn(qm(qa(ax,ay,az,sg*sr),best.q))});if(it==0&&steps.big)for(const[ax,ay,az]of[[1,0,0],[0,1,0],[0,0,1]])for(const sg of[-1,1])tries.push({...best,q:qn(qm(qa(ax,ay,az,sg*steps.big),best.q))});
  for(const sg of[-1,1]){tries.push({...best,tx:best.tx+sg*st});tries.push({...best,ty:best.ty+sg*st});tries.push({...best,s:best.s*(1+sg*ss)})}
  for(const t of tries){const v=score(I,t,S);if(v>bs+1e-4){bs=v;best=t;imp=true}}
  if(!imp){sr*=.55;st*=.55;ss*=.55;if(sr<.6)break}}
 return{P:best,sc:bs}}
/* grobe Startsuche: Mitte und Größe der Würfelfarben, verschiedene Blickwinkel */
function init(I){const{C,W,H}=I;let n=0,sx=0,sy=0;const xs=[],ys=[];for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const c=C[y*W+x];if(c>=0){n++;sx+=x;sy+=y;xs.push(x);ys.push(y)}}if(n<20)return null;
 xs.sort((a,b)=>a-b);ys.sort((a,b)=>a-b);const cx=xs[xs.length>>1],cy=ys[ys.length>>1];const ext=Math.max(xs[Math.floor(xs.length*.95)]-xs[Math.floor(xs.length*.05)],ys[Math.floor(ys.length*.95)]-ys[Math.floor(ys.length*.05)]);
 const out=[];for(const tilt of[15,30,45])for(const yaw of[-45,-30,-15,-6,0,6,15,30,45])for(const sc of[.75,.95,1.15]){const q=qn(qm(qa(1,0,0,tilt),qa(0,1,0,yaw)));const P={q,s:ext/3.6*sc,tx:cx,ty:cy};out.push({P,sc:score(I,P)})}
 out.sort((a,b)=>b.sc-a.sc);let best=null;for(const o of out.slice(0,4)){const r=refine(I,o.P,{r:8,t:ext*.06,s:.08,it:30});if(!best||r.sc>best.sc)best=r}return best}
/* Felder lesen. Hand: großer Rot/Orange-Fleck, der über den Würfel hinausgeht = unbekannt */
function read(I,P){const out=[];for(let f=0;f<6;f++){const nz=qr(P.q,NRM[f])[2];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(nz<.22){out.push({f,a,b,c:-1});continue}const cnt=[0,0,0,0,0,0];let k=0;for(const[da,db]of OFF.concat([[-.15,0],[.15,0],[0,-.15],[0,.15]])){const p=proj(P,cell3(f,a,b,da*.9,db*.9));const i=at(I,p[0],p[1]);if(i<0)continue;k++;const c=I.C[i];if(c>=0)cnt[c]++}
  const bi=cnt.indexOf(Math.max(...cnt));out.push({f,a,b,c:k&&cnt[bi]>=k*.66?bi:-1,conf:k?cnt[bi]/k:0})}}return out}
return{hsv,cls,prep,score,sil,cellScore,agree,setSlots,setCal,learnRO,refine,init,read,proj,cell3,qm,qa,qn,qr,NRM}})();


/* ---------- Würfel-Modell (54 Felder) ---------- */
const CE=(()=>{
const MV={R:[0,[1],-1],L:[0,[-1],1],U:[1,[1],-1],D:[1,[-1],1],F:[2,[1],-1],B:[2,[-1],1],M:[0,[0],1],E:[1,[0],1],S:[2,[0],-1],r:[0,[0,1],-1],l:[0,[-1,0],1],u:[1,[0,1],-1],d:[1,[-1,0],1],f:[2,[0,1],-1],b:[2,[-1,0],1],x:[0,[-1,0,1],-1],y:[1,[-1,0,1],-1],z:[2,[-1,0,1],-1]};
const pm=t=>{const m=String(t).replace('′',"'").match(/^([RLUDFBMESrludfbxyz])(w?)(2?)('?)(2?)$/);if(!m)return null;let k=m[1];if(m[2])k=k.toLowerCase();const d=MV[k],two=m[3]||m[5];return{t,a:d[0],L:d[1],deg:d[2]*90*(two?2:1)*(m[4]?-1:1)}};
const rot=(v,a,deg)=>{const r=deg*Math.PI/180,c=Math.cos(r),s=Math.sin(r),[x,y,z]=v;return a==0?[x,y*c-z*s,y*s+z*c]:a==1?[z*s+x*c,y,z*c-x*s]:[x*c-y*s,x*s+y*c,z]};
const rnd=v=>v.map(Math.round);const N6=[[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]];
const SL=[];N6.forEach((n,f)=>{for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){const p=[x,y,z];if(p[0]*n[0]+p[1]*n[1]+p[2]*n[2]==1)SL.push({p,n,f})}});
const key=(p,n)=>p.join()+'|'+n.join();const IDX={};SL.forEach((s,i)=>IDX[key(s.p,s.n)]=i);
const PC={};function perm(t){if(PC[t])return PC[t];const m=pm(t);if(!m)return null;const P=new Uint8Array(54);SL.forEach((s,i)=>{let p=s.p,n=s.n;if(m.L.includes(p[m.a])){p=rnd(rot(p,m.a,m.deg));n=rnd(rot(n,m.a,m.deg))}P[i]=IDX[key(p,n)]});return PC[t]=P}
const ap=(st,P)=>{const o=new Uint8Array(54);for(let i=0;i<54;i++)o[P[i]]=st[i];return o};
const run=(st,alg)=>{String(alg||'').replace(/[()\[\]]/g,' ').trim().split(/\s+/).filter(Boolean).forEach(t=>{const P=perm(t);if(P)st=ap(st,P)});return st};
const SOLVED=Uint8Array.from(SL.map(s=>s.f));
/* Feld (Seite f, a, b) -> Index, passend zu CV3.cell3 */
const TG=N6.map(n=>{const a=n.findIndex(v=>v);const t1=[0,0,0],t2=[0,0,0];t1[(a+1)%3]=1;t2[(a+2)%3]=1;return[t1,t2]});
const SLOT=N6.map((n,f)=>[-1,0,1].map(a=>[-1,0,1].map(b=>{const[t1,t2]=TG[f];const p=[n[0]+t1[0]*a+t2[0]*b,n[1]+t1[1]*a+t2[1]*b,n[2]+t1[2]*a+t2[2]*b];return IDX[key(p,n)]})));
const SUF=['',"'",'2'];const ML=[];
'UDRLFB'.split('').forEach(f=>SUF.forEach(s=>ML.push({t:f+s,c:s=='2'?1.08:1,k:f})));
/* nur Seitenzüge: Drehungen des ganzen Würfels verfolgt das 3D-Modell */
/* Drehungen des ganzen Würfels nur als Notlösung, wenn das 3D-Modell eine Drehung verpasst hat */'xyz'.split('').forEach(f=>SUF.forEach(s=>ML.push({t:f+s,c:1.3,k:f,rot:1})));
ML.forEach(m=>{m.P=perm(m.t);m.I=new Uint8Array(54);for(let i=0;i<54;i++)m.I[m.P[i]]=i});
const FAST=ML.filter(m=>/^[UDRLFB]/.test(m.t));
const solvedQ=st=>{for(let f=0;f<6;f++){const c=st[f*9];for(let k=1;k<9;k++)if(st[f*9+k]!=c)return false}return true};
const hk=st=>String.fromCharCode.apply(null,st);
return{pm,perm,ap,run,SOLVED,SL,SLOT,ML,FAST,solvedQ,hk}})();
CV3.setSlots(CE.SLOT);
/* ---------- Tracker: viele Möglichkeiten gleichzeitig, Drehungen des ganzen Würfels macht das 3D-Modell ---------- */
function Tracker(st){this.H=[{st,c:0,nd:null}];this.lost=0}
const mis=(st,obs)=>{let m=0;for(let k=0;k<54;k++){const o=obs[k];if(o>=0&&st[k]!=o)m++}return m};
Tracker.prototype.step=function(obs,t){let kn=0;for(const o of obs)if(o>=0)kn++;if(kn<8)return'weak';
 const MP=3.5,lim=kn>=20?3:kn>=12?2:1;const seen=new Map();const ix=new Uint8Array(54);const K=[];for(let k=0;k<54;k++)if(obs[k]>=0)K.push(k);
 const mq=(st,idx)=>{let m=0;for(const k of K){if(st[idx?idx[k]:k]!=obs[k]){if(++m>lim)return 99}}return m};
 const put=(st,c,nd,m)=>{c+=m*MP;const k=CE.hk(st);const x=seen.get(k);if(x&&x.c<=c)return;seen.set(k,{st,c,nd,m})};
 const base=this.H.slice().sort((a,b)=>a.c-b.c);const b0=base[0].c;const live=base.filter(h=>h.c<b0+9);
 for(const h of live){const m0=mq(h.st);if(m0<=lim)put(h.st,h.c,h.nd,m0);for(const M of CE.ML){if(this.noRot&&M.rot)continue;const m=mq(h.st,M.I);if(m<=lim)put(CE.ap(h.st,M.P),h.c+M.c+(typeof bgc=='function'?bgc(h.nd,M.t):0),{m:M.t,t,p:h.nd,r:M.rot},m)}}
 const bestM=()=>{let b=99;for(const x of seen.values())if(x.m<b)b=x.m;return b};let best=bestM();
 for(const h of live.slice(0,best>0?30:12))for(const A of CE.ML)for(const B of CE.ML){if(B.k==A.k||this.noRot&&(A.rot||B.rot))continue;for(const k of K)ix[k]=A.I[B.I[k]];const m=mq(h.st,ix);if(m<=lim)put(CE.ap(CE.ap(h.st,A.P),B.P),h.c+A.c+B.c+(typeof bgc=='function'?bgc(h.nd,A.t)+bgc({m:A.t},B.t):0),{m:B.t,t,r:B.rot,p:{m:A.t,t:t-70,r:A.rot,p:h.nd}},m)}
 best=bestM();
 if(best>0){for(const h of live.slice(0,this.lost?8:4))for(const A of CE.FAST)for(const B of CE.FAST){if(B.k==A.k)continue;for(const C3 of CE.FAST){if(C3.k==B.k)continue;for(const k of K)ix[k]=A.I[B.I[C3.I[k]]];const m=mq(h.st,ix);if(m==0)put(CE.ap(CE.ap(CE.ap(h.st,A.P),B.P),C3.P),h.c+A.c+B.c+C3.c+.5,{m:C3.t,t,p:{m:B.t,t:t-60,p:{m:A.t,t:t-120,p:h.nd}}},0)}}best=bestM()}
 if(!seen.size){this.lost++;return'lost'}
 this.H=[...seen.values()].sort((a,b)=>a.c-b.c).slice(0,140);
 const moved=this.H[0].nd!==base[0].nd;this.lost=best>0?this.lost+1:0;return moved?'move':'same'};
Tracker.prototype.best=function(){return this.H.slice().sort((a,b)=>a.c-b.c)[0]};
Tracker.prototype.moves=function(){const h=this.best();const out=[];let n=h&&h.nd;while(n){out.push({m:n.m,t:n.t});n=n.p}return out.reverse()};
function tidy(ms){const out=[];const val={'':1,"'":3,'2':2};ms.forEach(x=>{const l=out[out.length-1];const f=x.m[0],s=x.m.slice(1);if(l&&l.m[0]==f&&x.t-l.t<450){const v=(val[l.m.slice(1)]+val[s])%4;if(!v)out.pop();else{l.m=f+['','','2',"'"][v];l.t=x.t}}else out.push({...x})});return out}
/* 24 Lagen eines Würfels als Quaternionen */
const SYM=(()=>{const out=[];const key=q=>[[1,0,0],[0,1,0]].map(v=>CV3.qr(q,v).map(Math.round).join()).join('|');const seen=new Set();for(const a of[0,90,180,270])for(const b of[0,90,180,270])for(const c of[0,90,180,270]){const q=CV3.qn(CV3.qm(CV3.qm(CV3.qa(1,0,0,a),CV3.qa(0,1,0,b)),CV3.qa(0,0,1,c)));const k=key(q);if(!seen.has(k)){seen.add(k);out.push(q)}}return out})();
window.NTCam3={CE,CV3,Tracker,tidy,SYM};
/* ---------- Oberfläche ---------- */
const CN=['#ffffff','#ef3333','#22b04a','#ffd526','#ff8a1f','#2a5cff'];
const q=s=>document.querySelector(s);const f2=ms=>(ms/1000).toFixed(2);
const IC={x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',fl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h11l-3-3M20 17H9l3 3"/></svg>'};
let C=null;const AW=160;let CVS=null;
function el(){let r=q('#cam');if(r)return r;r=document.createElement('div');r.id='cam';r.hidden=true;document.body.appendChild(r);return r}
function newScr(){try{return scr()}catch(e){return"R U R' U'"}}
function setupSvg(){const fc=(window.cfg&&cfg.fc)||CN;const top=[0,1,2].map(i=>[0,1,2].map(j=>`<polygon points="${34+j*17-((2-i)*2)},${44+i*9} ${51+j*17-((2-i)*2)},${44+i*9} ${53+j*17-((2-i)*2)},${53+i*9} ${36+j*17-((2-i)*2)},${53+i*9}" fill="${fc[0]}" stroke="#0b0e15" stroke-width="1.6"/>`).join('')).join('');
 const fr=[0,1,2].map(i=>[0,1,2].map(j=>`<rect x="${34+j*17}" y="${71+i*8}" width="17" height="8" fill="${fc[5]}" stroke="#0b0e15" stroke-width="1.6"/>`).join('')).join('');
 return`<svg viewBox="0 0 118 96"><rect x="46" y="2" width="26" height="16" rx="3" fill="#1f2840" stroke="#4f8cff" stroke-width="1.5"/><circle cx="59" cy="10" r="3.6" fill="#4f8cff"/><path d="M53 19 L30 44 M65 19 L88 44" stroke="#4f8cff" stroke-width="1.2" stroke-dasharray="3 3" opacity=".8"/>${top}${fr}</svg>`}
async function open(sc){const r=el();C={ph:'find',fm:(()=>{try{return localStorage.getItem('nt.camf')||'user'}catch(e){return'user'}})(),scr:typeof sc=='string'?sc:newScr(),P:null,bad:0,lockN:0,stab:null,stabN:0,last:null,tr:null,t0:0,raf:0,gy:[],lastG:0,res:null,frame:0};
 C.S0=CE.run(CE.SOLVED,C.scr);CV3.setCal(null);
 r.innerHTML=`<video playsinline muted autoplay></video><canvas class="ov" id="camO"></canvas><div class="vg"></div>
 <div class="tb"><button class="ib" data-cm="x" aria-label="${T('Schließen','Close')}">${IC.x}</button><div class="tt">${T('Kamera-Tracking','Camera tracking')}<span class="beta">BETA</span></div><span class="sp"></span><button class="ib" data-cm="fl" aria-label="${T('Kamera wechseln','Switch camera')}">${IC.fl}</button></div>
 <div class="st" id="camS"><span class="d"></span><span id="camSt"></span></div>
 <div class="scr" id="camScr"><span class="k">Scramble</span><span id="camScrT"></span></div>
 <div class="bt"><div id="camRun" hidden><div class="row"><div><div class="clk" id="camT">0.00</div><div class="meta" id="camM"></div></div><div class="mini" id="camQ"></div></div><div class="mvs" id="camV"></div></div><div id="camB"></div><div class="conf"><i id="camK" style="width:0"></i></div></div>`;
 r.hidden=false;document.body.style.overflow='hidden';try{history.pushState({cam:1},'')}catch(e){}ui();await start()}
async function start(){stopCam();const v=q('#cam video');try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:C.fm,width:{ideal:1280},height:{ideal:720},frameRate:{ideal:60}},audio:false});C.stream=s;v.srcObject=s;await v.play().catch(()=>{});loop()}catch(e){q('#cam .bt').insertAdjacentHTML('beforebegin',`<div class="err"><div><b>${T('Kein Kamera-Zugriff','No camera access')}</b><p style="font-size:13px;color:#a9b1cc">${T('Erlaube die Kamera in den Browser-Einstellungen und öffne das Tracking nochmal.','Allow the camera in your browser settings and open tracking again.')}</p></div></div>`)}}
function stopCam(){try{cancelAnimationFrame(C.raf);C.stream&&C.stream.getTracks().forEach(t=>t.stop())}catch(e){}}
function close(){stopCam();const r=q('#cam');if(r){r.hidden=true;r.innerHTML=''}document.body.style.overflow='';C=null}
addEventListener('popstate',()=>{const r=q('#cam');if(r&&!r.hidden)close()});
function status(txt,k){const s=q('#camS');if(!s)return;s.className='st '+(k||'');q('#camSt').textContent=txt}
function ui(){if(!C)return;const b=q('#camB'),run=q('#camRun'),sc=q('#camScr');run.hidden=!(C.ph=='solve'||C.ph=='ready');sc.hidden=!(C.ph=='find'||C.ph=='lock');q('#camScrT').textContent=C.scr;
 if(C.ph=='find'||C.ph=='lock'){b.innerHTML=`<div class="setup">${setupSvg()}<div><b>${T('So geht es','How it works')}</b><span>${T('1. Scramble drehen (Weiß oben, Grün zu dir). 2. Würfel in die Kamera halten, sie soll mindestens zwei Seiten sehen. 3. Wenn "Bereit" kommt, legst du los.','1. Do the scramble (white top, green facing you). 2. Hold the cube to the camera, it should see at least two faces. 3. When "Ready" shows, go.')}</span></div></div><div class="acts"><button class="bb" data-cm="ns">${T('Neuer Scramble','New scramble')}</button></div>`;status(C.ph=='find'?T('Suche den Würfel …','Looking for the cube …'):T('Würfel gefunden, prüfe Scramble …','Cube found, checking scramble …'),C.ph=='lock'?'ok':'')}
 else if(C.ph=='ready'){b.innerHTML=`<div class="acts"><button class="bb" data-cm="rs">${T('Zurück','Back')}</button></div>`;status(T('Bereit, der Timer startet beim ersten Zug','Ready, the timer starts on the first move'),'ok')}
 else if(C.ph=='solve'){b.innerHTML=`<div class="acts"><button class="bb stop" data-cm="st">${T('Stopp','Stop')}</button></div>`;status(T('Tracking läuft','Tracking'),'run')}
 else if(C.ph=='done'){const R=C.res;q('#cam').insertAdjacentHTML('beforeend',`<div class="done" id="camD"><div style="color:#8b93ad;font-size:12px;letter-spacing:.09em;font-weight:700">${R.ok?T('GELÖST','SOLVED'):T('GESTOPPT','STOPPED')}</div><div class="big">${f2(R.t)}</div><div class="sub">${R.n} ${T('Züge','turns')} · ${(R.n/Math.max(.1,R.t/1000)).toFixed(2)} TPS${R.ok?'':' · '+T('Tracking nicht vollständig','tracking incomplete')}</div><div class="acts"><button class="bb p" data-cm="an">${T('Analyse ansehen','View analysis')}</button><button class="bb" data-cm="nx">${T('Nächster Solve','Next solve')}</button></div></div>`);b.innerHTML=''}}
/* ===== Punkte-Tracking: jeder sichtbare Sticker ist ein Punkt, der von Bild zu Bild verfolgt wird ===== */
/* Bild -> Anzeige (object-fit:contain) */
function xf(v){const cv=q('#camO');const R=cv.getBoundingClientRect();const vw=v.videoWidth,vh=v.videoHeight,sc=Math.min(R.width/vw,R.height/vh),ox=(R.width-vw*sc)/2,oy=(R.height-vh*sc)/2;return{R,k:vw/AW*sc,ox,oy}}
/* 3D-Mitte jedes Stickers */
const DX=CE.SL.map(s=>[s.p[0]+s.n[0]*.5,s.p[1]+s.n[1]*.5,s.p[2]+s.n[2]*.5]);
const rotv=(v,a,deg)=>{const r=deg*Math.PI/180,c=Math.cos(r),s=Math.sin(r),[x,y,z]=v;return a==0?[x,y*c-z*s,y*s+z*c]:a==1?[z*s+x*c,y,z*c-x*s]:[x*c-y*s,x*s+y*c,z]};
/* Zug aus Achse, Schicht, Winkel */
const TOK={};['U','D','R','L','F','B','M','E','S'].forEach(f=>['',"'",'2'].forEach(sf=>{const m=CE.pm(f+sf);const k=m.a+'|'+m.L.join()+'|'+(((m.deg%360)+360)%360);TOK[k]=f+sf}));
const tokOf=(a,l,deg)=>{const d=((Math.round(deg/90)*90)%360+360)%360;return d?TOK[a+'|'+l+'|'+d]:null};
/* Alg-Wissen: Zugpaare, die in echten Algs vorkommen, sind wahrscheinlicher (wie Autokorrektur) */
const BG=new Set();try{const add=a=>{const t=String(a||'').replace(/[()\[\]]/g,' ').trim().split(/\s+/).filter(x=>/^[UDRLFB]['2]?$/.test(x));for(let i=1;i<t.length;i++)BG.add(t[i-1]+' '+t[i])};["R U R' U'","R' F R F'","U R U' R'","R U2 R'","F R U R' U' F'","R U R' U R U2 R'"].forEach(add);const LDv=(()=>{try{return LD}catch(e){return null}})();if(LDv){(LDv.oll||[]).forEach(c=>add(c.a));(LDv.pll||[]).forEach(c=>add(c.a))}}catch(e){}
const bgc=(nd,t)=>{const p=nd&&nd.m;return p&&BG.has(p+' '+t)?-.3:0};
function paint(v,I){const cv=q('#camO');if(!cv)return;const T0=xf(v),R=T0.R,dpr=Math.min(2,devicePixelRatio||1);if(cv.width!=Math.round(R.width*dpr)){cv.width=Math.round(R.width*dpr);cv.height=Math.round(R.height*dpr)}const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,R.width,R.height);
 if(!C.P)return;const P=C.P;const P2=(a,b)=>[T0.ox+a*T0.k,T0.oy+b*T0.k];const rad=Math.max(4,P.s*T0.k*.2);
 const st=C.state||C.S0;for(let i=0;i<54;i++){const n=CE.SL[i].n;if(CV3.qr(P.q,n)[2]<.2)continue;const d=C.D&&C.D[i];let p;if(d&&d.m)p=d.m;else{const pp=CV3.proj(P,DX[i]);p=[pp[0],pp[1]]}const[a,b]=P2(p[0],p[1]);
  const seen=C.col?C.col[i]:-1;const c=seen>=0?seen:(C.ph=='find'?-1:st[i]);x.beginPath();x.arc(a,b,rad,0,7);
  if(c>=0){x.fillStyle=CN[c];x.fill();x.lineWidth=2;x.strokeStyle=d&&d.turn?'#fff':'rgba(0,0,0,.55)';x.stroke()}else{x.setLineDash([3,3]);x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=1.5;x.stroke();x.setLineDash([])}}}
function frameData(v){const W=AW,H=Math.round(AW*v.videoHeight/v.videoWidth);if(!CVS)CVS=document.createElement('canvas');CVS.width=W;CVS.height=H;const cx=CVS.getContext('2d',{willReadFrequently:true});cx.drawImage(v,0,0,W,H);return CV3.prep(cx.getImageData(0,0,W,H).data,W,H)}
function bestSym(I,P,S){let best=null;for(const sy of SYM){const Q={...P,q:CV3.qn(CV3.qm(P.q,sy))};const a=CV3.agree(I,Q,S);if(!best||a>best.a)best={P:Q,a}}return best}
/* Punkt im neuen Bild wiederfinden: kleines Bildstück vergleichen (Block-Matching) */
function bm(Lp,L,W,H,px,py,qx,qy,r,R){px=Math.round(px);py=Math.round(py);qx=Math.round(qx);qy=Math.round(qy);let tv=0,tm=0,tn=0;for(let dy=-r;dy<=r;dy+=2)for(let dx=-r;dx<=r;dx+=2){const x=px+dx,y=py+dy;if(x<0||y<0||x>=W||y>=H)continue;const v=Lp[y*W+x];tm+=v;tv+=v*v;tn++}if(tn<4)return null;tm/=tn;const tex=Math.sqrt(Math.max(0,tv/tn-tm*tm));
 let best=1e9,bx=qx,by=qy;for(let sy=-R;sy<=R;sy++)for(let sx=-R;sx<=R;sx++){let e=0;const cx=qx+sx,cy=qy+sy;for(let dy=-r;dy<=r;dy+=2){const y1=py+dy,y2=cy+dy;if(y1<0||y2<0||y1>=H||y2>=H){e+=.5;continue}for(let dx=-r;dx<=r;dx+=2){const x1=px+dx,x2=cx+dx;if(x1<0||x2<0||x1>=W||x2>=W){e+=.5;continue}e+=Math.abs(Lp[y1*W+x1]-L[y2*W+x2])}if(e>=best)break}if(e<best){best=e;bx=cx;by=cy}}return{x:bx,y:by,err:best/tn,tex}}
/* Lage aus den verfolgten Punkten (affine Kamera, robust gegen Ausreißer) */
function solve4(M,b){const n=4;const A=M.map((r,i)=>r.concat([b[i]]));for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];if(Math.abs(A[c][c])<1e-9)return null;for(let r=0;r<n;r++){if(r==c)continue;const f=A[r][c]/A[c][c];for(let k=c;k<=n;k++)A[r][k]-=f*A[c][k]}}return A.map((r,i)=>r[n]/r[i])}
let PRIOR=null;function affine(cor,w){const rows=[[],[]];for(let u=0;u<2;u++){const M=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],b=[0,0,0,0];cor.forEach((c,i)=>{const v=[c.X[0],c.X[1],c.X[2],1],ww=w[i];for(let r=0;r<4;r++){b[r]+=ww*v[r]*c.m[u];for(let k=0;k<4;k++)M[r][k]+=ww*v[r]*v[k]}});/* nur eine Seite sichtbar: zur letzten Lage hin stabilisieren */if(PRIOR){const lam=.05*cor.length;for(let r=0;r<3;r++){M[r][r]+=lam;b[r]+=lam*PRIOR[u][r]}}const s=solve4(M,b);if(!s)return null;rows[u]=s}return rows}
function m2q(m){const tr=m[0][0]+m[1][1]+m[2][2];let w,x,y,z;if(tr>0){const s=Math.sqrt(tr+1)*2;w=s/4;x=(m[2][1]-m[1][2])/s;y=(m[0][2]-m[2][0])/s;z=(m[1][0]-m[0][1])/s}else if(m[0][0]>m[1][1]&&m[0][0]>m[2][2]){const s=Math.sqrt(1+m[0][0]-m[1][1]-m[2][2])*2;w=(m[2][1]-m[1][2])/s;x=s/4;y=(m[0][1]+m[1][0])/s;z=(m[0][2]+m[2][0])/s}else if(m[1][1]>m[2][2]){const s=Math.sqrt(1+m[1][1]-m[0][0]-m[2][2])*2;w=(m[0][2]-m[2][0])/s;x=(m[0][1]+m[1][0])/s;y=s/4;z=(m[1][2]+m[2][1])/s}else{const s=Math.sqrt(1+m[2][2]-m[0][0]-m[1][1])*2;w=(m[1][0]-m[0][1])/s;x=(m[0][2]+m[2][0])/s;y=(m[1][2]+m[2][1])/s;z=s/4}return CV3.qn([w,x,y,z])}
function poseOf(rows){const a0=rows[0].slice(0,3),a1=rows[1].slice(0,3).map(v=>-v);const n0=Math.hypot(...a0),n1=Math.hypot(...a1);if(n0<1e-6||n1<1e-6)return null;const r1=a0.map(v=>v/n0);let r2=a1.map(v=>v/n1);const d=r1[0]*r2[0]+r1[1]*r2[1]+r1[2]*r2[2];r2=r2.map((v,i)=>v-d*r1[i]);const l=Math.hypot(...r2);r2=r2.map(v=>v/l);const r3=[r1[1]*r2[2]-r1[2]*r2[1],r1[2]*r2[0]-r1[0]*r2[2],r1[0]*r2[1]-r1[1]*r2[0]];return{q:m2q([r1,r2,r3]),s:(n0+n1)/2,tx:rows[0][3],ty:rows[1][3]}}
function fitPose(cor){let w=cor.map(()=>1),res=null,pose=null;for(let it=0;it<4;it++){const rows=affine(cor,w);if(!rows)return null;pose=poseOf(rows);if(!pose)return null;const c=Math.max(1.2,pose.s*.12);res=cor.map(cc=>{const p=CV3.proj(pose,cc.X);return Math.hypot(p[0]-cc.m[0],p[1]-cc.m[1])});w=res.map(r=>r<c?1:c/r*(r>c*3?.05:1))}return{pose,res}}
/* Welche Schicht dreht sich, wie weit? Farben der Schicht an gedrehten Stellen prüfen */
function layerAngle(I,P,st,a,l){let best=null;const idx=[];for(let i=0;i<54;i++)if(CE.SL[i].p[a]==l)idx.push(i);
 const sc=th=>{let ok=0,n=0;for(const i of idx){const X=rotv(DX[i],a,th),N=rotv(CE.SL[i].n,a,th);if(CV3.qr(P.q,N)[2]<.25)continue;const p=CV3.proj(P,X);const x=Math.round(p[0]),y=Math.round(p[1]);if(x<0||y<0||x>=I.W||y>=I.H)continue;const c=I.C[y*I.W+x];if(c<0)continue;n++;if(c==st[i])ok++}return n>=3?ok/n:0};
 for(let th=-180;th<180;th+=15){const v=sc(th);if(!best||v>best.v)best={th,v}}for(let th=best.th-10;th<=best.th+10;th+=2.5){const v=sc(th);if(v>best.v)best={th,v}}return best}
function recover(I){const r2=CV3.init(I);if(!r2)return false;r2.P.s=C.P.sp||r2.P.s;r2.P.sp=C.P.sp;const b=bestSym(I,r2.P,C.state);if(b.a<.72)return false;b.P.sp=C.P.sp;b.P.aw=.9;const P2=CV3.refine(I,b.P,{r:5,t:3,s:.04,it:10},C.state).P;if(CV3.agree(I,P2,C.state)<.75)return false;C.P=P2;resetDots(I);C.bad=0;C.big=0;C.turn=null;return true}
function resetDots(I){C.D=[];for(let i=0;i<54;i++){const p=CV3.proj(C.P,DX[i]);C.D[i]={m:[p[0],p[1]]}}C.Lp=I.L}
function readCols(I){const cells=CV3.read(I,C.P);const raw=new Array(54).fill(-1);for(const cl of cells)if(cl.c>=0)raw[CE.SLOT[cl.f][cl.a+1][cl.b+1]]=cl.c;C.hist=(C.hist||[]);C.hist.push(raw);if(C.hist.length>3)C.hist.shift();
 const obs=raw.map((x,i)=>{const c=[0,0,0,0,0,0];for(const h of C.hist)if(h[i]>=0)c[h[i]]++;const m=Math.max(...c);return m>=2?c.indexOf(m):(C.hist.length<2?x:-1)});C.col=obs;return obs}
/* Zug übernehmen */
function commit(tok,t){C.state=CE.run(C.state,tok);C.moves.push({m:tok,t});if(window.__camLog)window.__camLog.push(['commit',tok,Math.round(t)]);if(C.ph=='ready'){C.ph='solve';C.t0=t-120;C.gy=[];try{ui();vib(15)}catch(e){}}try{paintMoves()}catch(e){}if(CE.solvedQ(C.state)){try{finish(true)}catch(e){C.ph='done'}}}
/* Farbkontrolle: passt der Würfel nicht zum Stand, mit 1–3 Zügen erklären (inkl. verpasster schneller Züge) */
/* Farbkontrolle mit Autokorrektur: passt das Bild nicht zum Stand, die letzten Züge "reparieren":
   einen verpassten (z.B. verdeckten) Zug einfügen, einen falsch erkannten ersetzen oder löschen, oder 1-2 Züge anhängen. */
function verify(obs,now){let bad=0,kn=0;for(let i=0;i<54;i++){if(obs[i]<0)continue;kn++;if(obs[i]!=C.state[i])bad++}if(window.__camLog)window.__camLog.push(['v',kn+'/'+bad]);if(kn<7)return;if(bad<2){C.vbad=0;return}if(++C.vbad<2)return;C.vbad=0;
 const score=st=>{let b=0;for(let i=0;i<54;i++)if(obs[i]>=0&&obs[i]!=st[i])b++;return b};
 const ms=C.moves,K=Math.min(5,ms.length),base=K<ms.length?CE.run(C.start,ms.slice(0,ms.length-K).map(m=>m.m).join(' ')):C.start,tail=ms.slice(ms.length-K);
 const FT=CE.FAST.map(f=>f.t);let best={b:bad,cost:0,tail:null};
 const tryT=(arr,cost)=>{const st=CE.run(base,arr.map(m=>m.m).join(' '));const b=score(st);if(b<best.b||(b==best.b&&cost<best.cost&&best.tail))best={b,cost,tail:arr,st}};
 for(let p=0;p<=K;p++)for(const h of FT)tryT(tail.slice(0,p).concat([{m:h,t:p<K?tail[p].t-60:now}]).concat(tail.slice(p)),1);
 for(let j=0;j<K;j++){for(const h of FT){if(h==tail[j].m)continue;tryT(tail.map((m,k)=>k==j?{m:h,t:m.t}:m),1)}tryT(tail.filter((m,k)=>k!=j),1.2)}
 for(const h of FT){tryT(tail.concat([{m:h,t:now}]),1);for(const h2 of FT){if(h2[0]==h[0])continue;tryT(tail.concat([{m:h,t:now-70},{m:h2,t:now}]),2)}}
 if(!(best.tail&&best.b<=1)){for(let p=0;p<=K;p++)for(const h of FT){const ins=tail.slice(0,p).concat([{m:h,t:p<K?tail[p].t-60:now}]).concat(tail.slice(p));for(const a2 of FT){if(a2[0]==h[0]&&p==K)continue;tryT(ins.concat([{m:a2,t:now}]),2.1)}}}
 if(best.tail&&best.b<=1&&best.b<bad){C.moves=ms.slice(0,ms.length-K).concat(best.tail);C.state=best.st;if(window.__camLog)window.__camLog.push(['fix',best.tail.map(m=>m.m).join(' ')]);if(C.ph=='ready'&&C.moves.length){C.ph='solve';C.t0=C.moves[0].t-120;C.gy=[];try{ui()}catch(e){}}try{paintMoves()}catch(e){}if(CE.solvedQ(C.state)){try{finish(true)}catch(e){C.ph='done'}}}
 else if(bad>=6)recover(C.I)}
function loop(){const v=q('#cam video');const f=()=>{if(!C||q('#cam').hidden)return;C.raf=requestAnimationFrame(f);if(!v.videoWidth||v.readyState<2)return;C.frame++;
 let I=null;try{I=frameData(v)}catch(e){return}const now=performance.now();
 if(C.ph=='find'||C.ph=='lock'){/* Würfel suchen und gegen den Scramble prüfen (Würfel ruhig halten) */
  if(!C.P){if(C.frame%3==0){const r=CV3.init(I);if(r&&r.sc>.5){C.P=r.P;C.bad=0}}}
  else if(C.ph=='find'){C.P=CV3.refine(I,C.P,{r:6,t:AW*.025,s:.05,it:6},null).P;if(CV3.cellScore(I,C.P)<.6&&++C.bad>20)C.P=null}
  else if(C.frame%2==0){const b=bestSym(I,C.P,C.S0);C.P=CV3.refine(I,b.P,{r:5,t:AW*.02,s:.05,it:8},C.S0).P;
   if(C.frame%10==0&&CV3.agree(I,C.P,C.S0)<.86){const r0=CV3.init(I);if(r0){const b2=bestSym(I,r0.P,C.S0);const P2=CV3.refine(I,b2.P,{r:5,t:AW*.02,s:.05,it:8},C.S0).P;if(CV3.agree(I,P2,C.S0)>CV3.agree(I,C.P,C.S0))C.P=P2}}}
  const obs=C.P?readCols(I):new Array(54).fill(-1);paint(v,I);lockTick(obs,I,now);return}
 const cor=solveStep(I,now);
 const obs=readCols(I);paint(v,I);
 if(C.ph=='solve'){q('#camT').textContent=f2(now-C.t0);if(now-C.lastG>45){C.lastG=now;const qh=CV3.qn(CV3.qm(CV3.qa(0,1,0,180),C.P.q));C.gy.push(Math.round(now-C.t0)+','+qh.map(x=>x.toFixed(3)).join(','))}}
 const K=q('#camK');if(K)K.style.width=Math.min(100,Math.round(cor.length/27*100))+'%';
 if(C.turn&&now-C.turn.t>450){endTurn(I,now)}
 if(!C.turn&&C.frame%2==0)verify(obs,now)};C.raf=requestAnimationFrame(f)}
function solveStep(I,now){C.I=I;
 if(!C.D)resetDots(I);const P=C.P,W=I.W,H=I.H;const r=Math.max(3,Math.round(P.s*.4)),R=Math.max(4,Math.round(P.s*.6));
 const vis=[];for(let i=0;i<54;i++)if(CV3.qr(P.q,CE.SL[i].n)[2]>.2)vis.push(i);
 const cor=[];for(const i of vis){const d=C.D[i];const vx=C.vel?C.vel[0]:0,vy=C.vel?C.vel[1]:0;const m=bm(C.Lp,I.L,W,H,d.m[0],d.m[1],d.m[0]+vx,d.m[1]+vy,r,R);if(!m)continue;d.m=[m.x,m.y];d.ok=m.err<.09&&m.tex>.02;if(d.ok)cor.push({i,X:DX[i],m:d.m})}
 C.Lp=I.L;let fit=null;{const Pp=C.P;const r1=CV3.qr([Pp.q[0],-Pp.q[1],-Pp.q[2],-Pp.q[3]],[1,0,0]),r2=CV3.qr([Pp.q[0],-Pp.q[1],-Pp.q[2],-Pp.q[3]],[0,1,0]);PRIOR=[r1.map(v=>v*Pp.s),r2.map(v=>-v*Pp.s)]}if(cor.length>=6)fit=fitPose(cor);PRIOR=null;
 if(fit){/* Lage weich übernehmen */const np=fit.pose;const ox=C.P.tx,oy=C.P.ty;C.P={...C.P,q:CV3.qn(CV3.qm(np.q,[1,0,0,0])),s:C.P.s*.85+np.s*.15,tx:np.tx,ty:np.ty};C.vel=[np.tx-ox,np.ty-oy];
  /* Ausreißer: diese Punkte bewegen sich anders als der Würfel = eine Schicht dreht sich */const thr=Math.max(1.5,C.P.s*.22);const out=new Set();cor.forEach((c,k)=>{if(fit.res[k]>thr)out.add(c.i)});
  /* fast alle Punkte springen: der ganze Würfel wird gedreht -> nach der Drehung über die Farben neu einrasten */
  if(out.size>=Math.max(4,cor.length*.45)){C.big=(C.big||0)+1;if(C.turn&&C.big==1)C.turn=null;for(const i of vis)C.D[i].turn=false;if(C.big>=2&&C.frame%2==0)recover(I);return cor}
  if(C.big){C.big=0;recover(I);return cor}
  let lay=null;if(out.size>=3){for(let a=0;a<3;a++)for(const l of[-1,0,1]){let n=0,o=0;for(const i of vis){if(CE.SL[i].p[a]!=l)continue;n++;if(out.has(i))o++}const rest=out.size-o;if(o>=3&&o/n>=.5&&rest<=2&&(!lay||o>lay.o))lay={a,l,o}}}
  for(const i of vis)C.D[i].turn=lay&&CE.SL[i].p[lay.a]==lay.l;
  if(lay){const an=layerAngle(I,C.P,C.state,lay.a,lay.l);if(!C.turn||C.turn.a!=lay.a||C.turn.l!=lay.l){if(C.turn)endTurn(I,now);C.turn={a:lay.a,l:lay.l,t:now,th:[]}}if(an.v>.6)C.turn.th.push(an.th);C.turn.quiet=0;
   /* fertig gedreht? (Winkel steht auf 90/180 und Farben passen) */const th=an.th;const near90=Math.abs(th-Math.round(th/90)*90)<12&&Math.round(th/90)!=0;if(near90&&an.v>.85){C.turn.ok=(C.turn.ok||0)+1;if(C.turn.ok>=2){const tk=tokOf(lay.a,lay.l,th);C.turn=null;if(tk){commit(tk,now);resetDots(I)}}}}
  else if(C.turn&&++C.turn.quiet>=3)endTurn(I,now);
  C.bad=0}
 else{/* zu wenige Punkte: Würfel über Form und Farben wiederfinden */if(++C.bad>2&&C.frame%2==0)recover(I)}
 /* ab und zu nachjustieren, wenn alles ruhig ist */if(!C.turn&&!C.big&&C.frame%12==0){const P0=C.P;P0.aw=.6;const P2=CV3.refine(I,P0,{r:3,t:2,s:.03,it:6},C.state).P;if(CV3.agree(I,P2,C.state)>CV3.agree(I,P0,C.state)+.02){P2.sp=P0.sp;C.P=P2;resetDots(I)}}
 return cor}
/* Drehung vorbei, aber Winkel unklar (sehr schneller Zug): Farben entscheiden */
function endTurn(I,now){const T0=C.turn;C.turn=null;if(!T0)return;const th=T0.th.length?T0.th[T0.th.length-1]:0;const tk=tokOf(T0.a,T0.l,th);
 const obs=readCols(I);const cands=['',"'",'2'].map(sf=>{const m=CE.pm(['R','L','U','D','F','B','M','E','S'].find(f=>{const p=CE.pm(f);return p.a==T0.a&&p.L.length==1&&p.L[0]==T0.l})+sf);return m&&m.t}).filter(Boolean);
 let best=null;for(const t of cands){const st=CE.run(C.state,t);let ok=0,bad=0;obs.forEach((o,i)=>{if(o<0)return;if(st[i]==o)ok++;else bad++});const sc=ok-bad*2+(t==tk?1:0);if(!best||sc>best.sc)best={t,sc,bad}}
 if(best&&best.bad<=2){commit(best.t,T0.t);resetDots(I)}else resetDots(I)}
const same=(a,b)=>a&&b&&a.every((x,i)=>x==b[i]);const hdd=(a,b)=>{const d=Math.abs(a-b)%360;return Math.min(d,360-d)};
function lockTick(obs,I,now){const kn=obs.filter(x=>x>=0).length;const K=q('#camK');if(K)K.style.width=Math.min(100,Math.round(kn/27*100))+'%';
 if(C.ph=='find'){if(C.P&&kn>=12){C.ph='lock';C.lockN=0;C.lockT=now;ui()}return}
 if(!C.P){C.ph='find';ui();return}if(kn<12)return;
 const b=bestSym(I,C.P,C.S0);const sc=q('#camScr');
 if(b.a>=.86){C.P=b.P;if(++C.lockN>=5){try{const L=CV3.learnRO(I,C.P,C.S0);if(L[1]&&L[4]&&hdd(L[1][0],L[4][0])>4)CV3.setCal(L)}catch(e){}C.P.sp=C.P.s;C.ph='ready';C.state=C.S0.slice();C.start=C.S0.slice();C.moves=[];C.D=null;C.turn=null;C.vbad=0;sc.className='scr ok';ui();vib(30)}}
 else{C.lockN=0;if(now-C.lockT>2500){sc.className='scr bad';status(T('Würfel passt noch nicht zum Scramble','Cube does not match the scramble yet'),'warn')}}}
function paintMoves(){const ms=tidy(C.moves);q('#camV').innerHTML=ms.slice(-14).map(m=>`<span>${m.m}</span>`).join('');try{const S=CE.SL.map((s,i)=>({p:s.p.slice(),n:s.n.slice(),f:C.state[i]}));q('#camQ').innerHTML=NTCube.draw(S,null,0,'r')}catch(e){}
 q('#camM').innerHTML=`<b>${ms.length}</b> ${T('Züge','turns')}`}
function vib(n){try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}}
function finish(ok){if(!C||C.ph=='done')return;const now=performance.now();const ms=tidy(C.moves||[]);const end=ok&&ms.length?ms.at(-1).t:now;const t=Math.max(1,Math.round(end-C.t0));
 const rm=ms.map(m=>m.m+'@'+Math.max(0,Math.round(m.t-C.t0))).join(' ');
 const s={t,p:0,s:C.scr,d:Date.now(),rm,cam:1};const g=(C.gy||[]).join(';');if(g)s.gy=g.length>12000?g.split(';').filter((x,i)=>i%2==0).join(';'):g;
 solves.push(s);try{save();render()}catch(e){}C.res={t,n:ms.length,ok,i:solves.length-1};C.ph='done';try{ok&&celebrate()}catch(e){}ui()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cm]');if(!b||!C)return;const a=b.dataset.cm;
 if(a=='x'){close();try{history.back()}catch(x){}}
 else if(a=='fl'){C.fm=C.fm=='user'?'environment':'user';try{localStorage.setItem('nt.camf',C.fm)}catch(x){}C.P=null;start()}
 else if(a=='ns'){C.scr=newScr();C.S0=CE.run(CE.SOLVED,C.scr);C.lockN=0;C.locked=false;q('#camScr').className='scr';ui()}
 else if(a=='rs'){C.ph='find';C.lockN=0;C.locked=false;q('#camScr').className='scr';ui()}
 else if(a=='st')finish(false)
 else if(a=='an'){const i=C.res.i;close();try{history.back()}catch(x){}setTimeout(()=>{try{saOpen(i)}catch(x){}},60)}
 else if(a=='nx'){const d=q('#camD');d&&d.remove();C.scr=newScr();C.S0=CE.run(CE.SOLVED,C.scr);C.ph='find';C.tr=null;C.last=null;C.lockN=0;C.locked=false;C.res=null;q('#camScr').className='scr';q('#camT').textContent='0.00';q('#camV').innerHTML='';q('#camM').innerHTML='';q('#camQ').innerHTML='';ui()}});
window.camOpen=open;window.__camC=()=>C;window.__camSetC=c=>{C=c};window.__camFns={solveStep,readCols,verify,resetDots};
/* ---------- Einstieg: Einstellungen > Eingabe ---------- */
function addTile(){document.querySelectorAll('.inpg').forEach(g=>{if(g.querySelector('[data-incam]'))return;const b=document.createElement('button');b.className='inpt';b.dataset.incam='1';b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.6"/></svg><span>${T('Kamera','Camera')}</span>`;g.appendChild(b)});
 const sm=document.querySelector('.inpcard [data-inp=bt],.inpcard [data-inp=dc]');if(sm&&!document.querySelector('.inpcard [data-macx]')){const b=document.createElement('button');b.className='chip';b.dataset.macx='1';b.textContent=T('MAC-Adresse finden','Find MAC address');sm.parentNode.appendChild(b)}}
addTile();new MutationObserver(addTile).observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',e=>{if(e.target.closest('[data-incam]')){e.preventDefault();e.stopPropagation();open()}else if(e.target.closest('[data-macx]')){e.preventDefault();e.stopPropagation();try{macOpen()}catch(x){}}},true);
})();
</script>
