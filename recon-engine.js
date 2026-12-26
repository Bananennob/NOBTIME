/* NOBTIME Reconstruct Engine v1
   Laeuft im Web Worker und in Node. Keine Abhaengigkeiten.
   Eingabe: Frames (RGBA, klein skaliert), Scramble. Ausgabe: Zuege, Zeiten, Schritte, Tracking. */
(function(root){
'use strict';
const FACES='URFDLB';
const COLS='wrgyob';            // Farbe der Seite im gelösten Zustand (WCA): U w, R r, F g, D y, L o, B b
const CLS={w:0,y:1,r:2,o:3,g:4,b:5};
const FACECLS=[...COLS].map(c=>CLS[c]);   // Seitenindex -> Farbklasse
// ---------- Würfelmodell (54 Sticker, Reihenfolge URFDLB, Zeilen wie Standard-Netz)
const NRM={U:[0,1,0],R:[1,0,0],F:[0,0,1],D:[0,-1,0],L:[-1,0,0],B:[0,0,-1]};
const RT={U:[1,0,0],R:[0,0,-1],F:[1,0,0],D:[1,0,0],L:[0,0,1],B:[-1,0,0]};
const DN={U:[0,0,1],R:[0,-1,0],F:[0,-1,0],D:[0,0,-1],L:[0,-1,0],B:[0,-1,0]};
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const ST=[];const KEY={};
for(let f=0;f<6;f++){const F=FACES[f];for(let r=0;r<3;r++)for(let c=0;c<3;c++){const p=add(add(NRM[F],RT[F],c-1),DN[F],r-1);const i=f*9+r*3+c;ST.push({p,n:NRM[F]});KEY[p.join()+'|'+NRM[F].join()]=i}}
function rot90(v,a){const c=cross(a,v),d=dot(a,v);return [-c[0]+d*a[0],-c[1]+d*a[1],-c[2]+d*a[2]]} // -90° um a (im Uhrzeigersinn von aussen)
function permFor(axis,layerTest){const P=new Int16Array(54);for(let i=0;i<54;i++)P[i]=i;
 for(let i=0;i<54;i++){const s=ST[i];if(!layerTest(s.p))continue;const np=rot90(s.p,axis),nn=rot90(s.n,axis);const j=KEY[np.join()+'|'+nn.join()];P[j]=i}return P}
const BASE={};
for(const F of FACES){const a=NRM[F];BASE[F]=permFor(a,p=>dot(p,a)===1)}
BASE.x=permFor(NRM.R,()=>true);BASE.y=permFor(NRM.U,()=>true);BASE.z=permFor(NRM.F,()=>true);
function compose(P,Q){const R=new Int16Array(54);for(let i=0;i<54;i++)R[i]=P[Q[i]];return R} // erst P, dann Q
const MOVES={};const MOVE_NAMES=[];
for(const F of [...FACES,'x','y','z']){const p1=BASE[F],p2=compose(p1,p1),p3=compose(p2,p1);MOVES[F]=p1;MOVES[F+'2']=p2;MOVES[F+"'"]=p3;if(FACES.includes(F))MOVE_NAMES.push(F,F+'2',F+"'")}
function wide(face,suffix){ // r = L + x usw.
 const m={r:['L','x'],l:['R',"x'"],u:['D','y'],d:['U',"y'"],f:['B','z'],b:['F',"z'"]}[face];const k={'':1,'2':2,"'":3}[suffix];
 let P=MOVES[m[0]+(suffix)];const rot=m[1].length>1?3:1;for(let i=0;i<k*rot%4;i++)P=compose(P,MOVES[m[1][0]]);return P}
function slice(face,suffix){const k={'':1,'2':2,"'":3}[suffix];const inv={'':"'",'2':'2',"'":''}[suffix];
 if(face==='M'){let P=compose(MOVES['R'+suffix],MOVES['L'+inv]);for(let i=0;i<(4-k)%4;i++)P=compose(P,MOVES.x);return P}
 if(face==='E'){let P=compose(MOVES['U'+suffix],MOVES['D'+inv]);for(let i=0;i<(4-k)%4;i++)P=compose(P,MOVES.y);return P}
 if(face==='S'){let P=compose(MOVES['F'+inv],MOVES['B'+suffix]);for(let i=0;i<k;i++)P=compose(P,MOVES.z);return P}}
function permOf(tok){if(MOVES[tok])return MOVES[tok];const f=tok[0],s=tok.slice(1);if('rludfb'.includes(f))return wide(f,s);if('MES'.includes(f))return slice(f,s);throw new Error('Zug unbekannt: '+tok)}
function solved(){const s=new Uint8Array(54);for(let i=0;i<54;i++)s[i]=Math.floor(i/9);return s}
function apply(s,tok){const P=typeof tok==='string'?permOf(tok):tok;const o=new Uint8Array(54);for(let i=0;i<54;i++)o[i]=s[P[i]];return o}
function applySeq(s,seq){for(const t of seq.trim().split(/\s+/).filter(Boolean))s=apply(s,t);return s}
function isSolved(s){for(let f=0;f<6;f++)for(let i=1;i<9;i++)if(s[f*9+i]!==s[f*9])return false;return true}
function inv(tok){return tok.endsWith("'")?tok.slice(0,-1):tok.endsWith('2')?tok:tok+"'"}
function invSeq(seq){return seq.trim().split(/\s+/).filter(Boolean).reverse().map(inv).join(' ')}
// ---------- Farberkennung
function classify(px,w,h,th){ // px RGBA -> Int8Array Klassen
 th=th||{};const out=new Int8Array(w*h);const ro=th.ro||12,oy=th.oy||38,yg=th.yg||75,gb=th.gb||170,bp=th.bp||262;
 for(let i=0,j=0;i<w*h;i++,j+=4){const r=px[j],g=px[j+1],b=px[j+2];const mx=Math.max(r,g,b),mn=Math.min(r,g,b);const v=mx,s=mx?255*(mx-mn)/mx:0;
  let c=-1;
  if(s<(th.wsmax||70)&&v>(th.wv||150))c=0;
  else if(s>(th.smin||95)&&v>70){let hh;const d=mx-mn;if(mx===r)hh=60*(((g-b)/d)%6);else if(mx===g)hh=60*((b-r)/d+2);else hh=60*((r-g)/d+4);if(hh<0)hh+=360;
   if(hh<ro||hh>330)c=2;else if(hh<oy)c=3;else if(hh<yg)c=1;else if(hh<gb)c=4;else if(hh<bp)c=5}
  out[i]=c}
 return out}
// ---------- Gitter-Erkennung (eine Seite mit 3x3 Stickern)
const SAMP=[[0,0],[.24,.24],[.24,-.24],[-.24,.24],[-.24,-.24]];
function readGrid(cm,w,h,cx,cy,ux,uy,vx,vy){ // liefert {cells:[9 Klassen|-1], cons:Anzahl stimmiger Felder, score}
 const cells=new Array(9);let cons=0,score=0;
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){const cnt=[0,0,0,0,0,0];let n=0;
  for(const [a,b] of SAMP){const x=Math.round(cx+(j-1+b)*ux+(i-1+a)*vx),y=Math.round(cy+(j-1+b)*uy+(i-1+a)*vy);if(x<0||y<0||x>=w||y>=h)continue;const c=cm[y*w+x];if(c>=0){cnt[c]++;n++}}
  let best=-1,bc=0;for(let k=0;k<6;k++)if(cnt[k]>bc){bc=cnt[k];best=k}
  const ok=bc>=4||(i===1&&j===1&&bc>=3);cells[i*3+j]=ok?best:-1;if(ok){cons++;score+=bc}else score+=bc*0.3}
 // Nachbarfelder sollten sich meist unterscheiden oder gleich sein: kein Strafterm, Konsistenz reicht
 const set=new Set(cells.filter(c=>c>=0));if(set.size===1&&cons>=8&&!cells.every(c=>c===0))score-=12;
 return {cells,cons,score}}
function searchGrid(cm,w,h,prev,spGuess,spBase){
 const spMin=(spBase||spGuess)*0.55,spMax=(spBase||spGuess)*1.7;
 // Grobsuche (ganzes Bild) oder lokale Suche um den letzten Treffer
 let best=null;const angs=[];for(let a=0;a<90;a+=7.5)angs.push(a*Math.PI/180);
 const scales=[];const sp0=prev?prev.sp:spGuess;for(const k of (prev?[0.85,0.93,1,1.08,1.17]:[0.6,0.75,0.9,1.05,1.25,1.5]))scales.push(sp0*k);
 let x0,x1,y0,y1,st;
 if(prev){const R=prev.sp*1.6;x0=prev.cx-R;x1=prev.cx+R;y0=prev.cy-R;y1=prev.cy+R;st=Math.max(2,prev.sp/7)}
 else{x0=w*0.08;x1=w*0.92;y0=h*0.1;y1=h*0.9;st=Math.max(3,sp0/4)}
 for(const sp of scales)for(const a of angs){const ux=Math.cos(a)*sp,uy=Math.sin(a)*sp,vx=-uy,vy=ux;
  for(let cy=y0;cy<=y1;cy+=st)for(let cx=x0;cx<=x1;cx+=st){const g=readGrid(cm,w,h,cx,cy,ux,uy,vx,vy);
   if(!best||g.score>best.score){best={...g,cx,cy,ux,uy,vx,vy,sp,a}}}}
 if(!best)return null;
 // Feinsuche
 let improved=true,step=st/2;
 while(step>0.6){improved=false;for(const [dx,dy,ds,da] of [[step,0,0,0],[-step,0,0,0],[0,step,0,0],[0,-step,0,0],[0,0,step/3,0],[0,0,-step/3,0],[0,0,0,0.04],[0,0,0,-0.04]]){
   const sp=best.sp+ds,a=best.a+da,cx=best.cx+dx,cy=best.cy+dy;if(sp<spMin||sp>spMax)continue;const ux=Math.cos(a)*sp,uy=Math.sin(a)*sp;const g=readGrid(cm,w,h,cx,cy,ux,uy,-uy,ux);
   if(g.score>best.score+1e-9){best={...g,cx,cy,ux,uy,vx:-uy,vy:ux,sp,a};improved=true}}
  if(!improved)step/=2}
 return best}
function estimateSp(cm,w,h){ // typische Stickergrösse aus zusammenhängenden Farbflächen
 const seen=new Uint8Array(w*h);const sizes=[];const st=[];
 for(let i=0;i<w*h;i++){if(seen[i]||cm[i]<0)continue;const c=cm[i];let n=0,minx=1e9,maxx=-1,miny=1e9,maxy=-1;st.length=0;st.push(i);seen[i]=1;
  while(st.length){const k=st.pop();n++;const x=k%w,y=(k/w)|0;if(x<minx)minx=x;if(x>maxx)maxx=x;if(y<miny)miny=y;if(y>maxy)maxy=y;
   for(const q of [k-1,k+1,k-w,k+w]){if(q<0||q>=w*h||seen[q]||cm[q]!==c)continue;if(Math.abs((q%w)-x)>1)continue;seen[q]=1;st.push(q)}}
  const bw=maxx-minx+1,bh=maxy-miny+1;if(n>20&&bw<w/4&&bh<h/4&&n>0.55*bw*bh&&bw/bh<1.6&&bh/bw<1.6)sizes.push(Math.sqrt(n))}
 if(!sizes.length)return Math.min(w,h)/10;sizes.sort((a,b)=>a-b);return sizes[Math.floor(sizes.length*0.6)]*1.12}
// ---------- Beobachtung gegen Zustand bewerten
const ROTG=[[0,1,2,3,4,5,6,7,8],[6,3,0,7,4,1,8,5,2],[8,7,6,5,4,3,2,1,0],[2,5,8,1,4,7,0,3,6]];
function obsScore(s,ob){ // beste Übereinstimmung über die Seite mit passender Mitte und 4 Drehungen
 const cc=ob.cells[4];if(cc<0)return {sc:0,rot:-1,face:-1};let f=-1;for(let k=0;k<6;k++)if(FACECLS[s[k*9+4]]===cc){f=k;break}
 if(f<0)return {sc:0,rot:-1,face:-1};let best=-1e9,br=0;
 for(let r=0;r<4;r++){let m=0,x=0;const R=ROTG[r];for(let i=0;i<9;i++){if(i===4)continue;const o=ob.cells[i];if(o<0)continue;if(FACECLS[s[f*9+R[i]]]===o)m++;else x++}const sc=m-1.6*x;if(sc>best){best=sc;br=r}}
 return {sc:best,rot:br,face:f}}
// ---------- Hauptablauf: Beam-Suche, die Beobachtung wird mit den erwarteten Farben gesucht
const SAMP9=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(const [a,b] of SAMP)SAMP9.push([j-1+b,i-1+a,i*3+j]);
function patScore(cm,w,h,g,pat){let m=0,n=0;for(const [a,b,k] of SAMP9){const x=Math.round(g.cx+a*g.ux+b*g.vx),y=Math.round(g.cy+a*g.uy+b*g.vy);n++;if(x<0||y<0||x>=w||y>=h)continue;const c=cm[y*w+x];if(c===pat[k])m++;else if(c>=0)m-=0.5}return m/n}
function rotPat(p,r){const R=ROTG[r];return R.map(i=>p[i])}
function refine(cm,w,h,g0,pat,sp0){let g={...g0},best=patScore(cm,w,h,g,pat);
 for(const st of [3,1.5,0.75]){let imp=true,it=0;while(imp&&it++<12){imp=false;
  for(const k of ['cx','cy','ux','uy','vx','vy'])for(const d of [st,-st]){const t={...g};t[k]+=d*(k[0]==='c'?1:0.5);const L=Math.hypot(t.ux,t.uy),M=Math.hypot(t.vx,t.vy);if(L<sp0*0.6||M<sp0*0.6||L>sp0*1.6||M>sp0*1.6||L/M>1.8||M/L>1.8||Math.abs(t.ux*t.vx+t.uy*t.vy)/(L*M)>0.45)continue;if(Math.abs(t.ux*t.vy-t.uy*t.vx)<1e-6||(t.ux*t.vy-t.uy*t.vx)*(g0.ux*g0.vy-g0.uy*g0.vx)<0)continue;const v=patScore(cm,w,h,t,pat);if(v>best+1e-9){best=v;g=t;imp=true}}}}
 return {g,s:best}}
function globalSearch(cm,w,h,pats,spG){ // pats: [{pat,face}] -> bestes {g,s,face,rot}
 let best=null;const angs=[];for(let a=0;a<90;a+=7.5)angs.push(a*Math.PI/180);const st=Math.max(3,spG/4);
 const PR=[];for(const p of pats)for(let r=0;r<4;r++)PR.push({pat:rotPat(p.pat,r),face:p.face,rot:r});
 for(const k of [0.75,0.9,1.05,1.25,1.5])for(const a of angs){const sp=spG*k,ux=Math.cos(a)*sp,uy=Math.sin(a)*sp;
  for(let cy=h*0.08;cy<h*0.92;cy+=st)for(let cx=w*0.06;cx<w*0.94;cx+=st){const g={cx,cy,ux,uy,vx:-uy,vy:ux};
   // schneller Vortest mit der Mitte
   for(const q of PR){const v=patScore(cm,w,h,g,q.pat);if(!best||v>best.s)best={g,s:v,face:q.face,rot:q.rot,pat:q.pat}}}}
 if(best){const r=refine(cm,w,h,best.g,best.pat,spG);best.g=r.g;best.s=r.s}return best}
function finish(s,d){if(isSolved(s))return [];if(d===0)return null;for(const m of MOVE_NAMES){const t=apply(s,m);const r=finish(t,d-1);if(r)return [m].concat(r)}return null}
function activity(frames,w,h){ // Pixel, die sich im Video verändern (Würfel, Hände); Statisches (Matte, Logo, Timer) fällt raus
 const n=Math.min(48,frames.length);const idx=[];for(let i=0;i<n;i++)idx.push(Math.floor(i*(frames.length-1)/Math.max(1,n-1)));
 const S1=new Float32Array(w*h),S2=new Float32Array(w*h);
 for(const i of idx){const px=frames[i].px;for(let p=0;p<w*h;p++){const v=(px[p*4]+px[p*4+1]+px[p*4+2])/3;S1[p]+=v;S2[p]+=v*v}}
 const sd=new Float32Array(w*h);for(let p=0;p<w*h;p++){const m=S1[p]/n;sd[p]=Math.sqrt(Math.max(0,S2[p]/n-m*m))}
 const m=new Uint8Array(w*h);for(let p=0;p<w*h;p++)m[p]=sd[p]>22?1:0;
 // dilatieren (Kastenfilter)
 const R=Math.round(Math.min(w,h)/40);const o=new Uint8Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!m[y*w+x])continue;for(let dy=-R;dy<=R;dy++){const yy=y+dy;if(yy<0||yy>=h)continue;for(let dx=-R;dx<=R;dx++){const xx=x+dx;if(xx>=0&&xx<w)o[yy*w+xx]=1}}}
 return o}
function localSearch(cm,w,h,g0,pats,spRef){ // breitere Suche um die letzte Lage
 const a0=Math.atan2(g0.uy,g0.ux),sp0=(Math.hypot(g0.ux,g0.uy)+Math.hypot(g0.vx,g0.vy))/2;const st=Math.max(2,spRef/3.2),R=spRef*1.9;let best=null;
 for(const da of [-0.2,0,0.2])for(const k of [0.9,1.1]){const a=a0+da,sp=Math.min(spRef*1.4,Math.max(spRef*0.75,sp0*k)),ux=Math.cos(a)*sp,uy=Math.sin(a)*sp;
  for(let cy=g0.cy-R;cy<=g0.cy+R;cy+=st)for(let cx=g0.cx-R;cx<=g0.cx+R;cx+=st){const g={cx,cy,ux,uy,vx:-uy,vy:ux};for(const p of pats){const v=patScore(cm,w,h,g,p);if(!best||v>best.s)best={g,s:v,p}}}}
 if(best){const r=refine(cm,w,h,best.g,best.p,spRef);best.g=r.g;best.s=r.s}return best}
function motionStartEnd(frames,w,h){ // Start/Ende über Bewegung im Bild
 const act=activity(frames,w,h);const m=[0];for(let k=1;k<frames.length;k++){const a=frames[k].px,b=frames[k-1].px;let d=0,n=0;for(let p=0;p<w*h;p+=3){if(!act[p])continue;d+=Math.abs(a[p*4]-b[p*4])+Math.abs(a[p*4+1]-b[p*4+1]);n++}m.push(n?d/n:0)}
 const srt=[...m].sort((x,y)=>x-y);const thr=srt[Math.floor(srt.length*0.35)]*2.2+2;let s=0,e=frames.length-1;
 for(let k=1;k<m.length-3;k++)if(m[k]>thr&&m[k+1]>thr&&m[k+2]>thr){s=k;break}
 for(let k=m.length-1;k>s;k--)if(m[k]>thr&&m[k-1]>thr){e=k;break}
 return {start:frames[s].t,end:frames[e].t}}
function facePat(s,f){const p=new Array(9);for(let i=0;i<9;i++)p[i]=FACECLS[s[f*9+i]];return p}
function beamRun(frames,w,h,start,opt,progress){
 const B=opt.beam||120,LAM=opt.lam||1.2,WT=opt.wt||7,TH=opt.obsTh||0.42;
 const ROTS=['y','y2',"y'",'x','x2',"x'",'z',"z'"];
 const singles=MOVE_NAMES.map(n=>({n:[n],P:MOVES[n],c:1})).concat(ROTS.map(n=>({n:[n],P:MOVES[n],c:0.55})));
 const doubles=[];for(const a of MOVE_NAMES)for(const b of MOVE_NAMES)if(a[0]!==b[0])doubles.push({n:[a,b],P:compose(MOVES[a],MOVES[b])});
 const ests=[];for(let i=0;i<frames.length;i+=Math.max(1,Math.floor(frames.length/12)))ests.push(estimateSp(classify(frames[i].px,w,h,opt.th),w,h));ests.sort((a,b)=>a-b);
 const spG=opt.sp||ests[ests.length>>1]*1.2;
 const act=opt.noAct?null:activity(frames,w,h);
 const ORI=['','y','y2',"y'",'x','x y','x y2',"x y'",'x2','x2 y','x2 y2',"x2 y'","x'","x' y","x' y2","x' y'",'z','z y','z y2',"z y'","z'","z' y","z' y2","z' y'"];
 let hyps=ORI.map(o=>({s:o?applySeq(start,o):start,ll:0,mv:[],ori:o}));let grid=null,up=0,sp=spG,spRef=spG,lost=99;const track=[];
 const keyOf=s=>String.fromCharCode.apply(null,s);
 for(let k=0;k<frames.length;k++){const cm=classify(frames[k].px,w,h,opt.th);if(act)for(let p=0;p<w*h;p++)if(!act[p])cm[p]=-1;
  // Kinder erzeugen
  const map=new Map();const push=(s,ll,mv)=>{const key=keyOf(s);const o=map.get(key);if(!o||o.ll<ll)map.set(key,{s,ll,mv})};
  for(const hp of hyps){push(hp.s,hp.ll,hp.mv);for(const m of singles)push(apply(hp.s,m.P),hp.ll-LAM*m.c,hp.mv.concat([{m:m.n[0],k}]));
   if(lost<3)for(const m of doubles)push(apply(hp.s,m.P),hp.ll-2.3*LAM,hp.mv.concat([{m:m.n[0],k},{m:m.n[1],k}]))}
  let cand=[...map.values()].sort((a,b)=>b.ll-a.ll).slice(0,B*3);
  // Gitter finden
  if(!grid||lost>4){const pats=[];for(const c of cand.slice(0,8))pats.push({pat:facePat(c.s,0),face:0});const gs=globalSearch(cm,w,h,pats,spRef);
   if(gs&&gs.s>TH&&(!grid||gs.s>(opt._last||0)+0.05||lost>4)){grid=gs.g;up=gs.face;lost=0}}
  let obsOk=false;const pscore=new Map();
  if(grid){// beste Lage für die vorderen Muster
   const seen=new Set();const pl=[];for(const c of cand.slice(0,80)){const p=facePat(c.s,up);const key=p.join('');if(seen.has(key))continue;seen.add(key);for(let r=0;r<4;r++)pl.push(rotPat(p,r));if(seen.size>=6)break}
   const ls=localSearch(cm,w,h,grid,pl,spRef);let bestG=ls?ls.g:grid,bestS=ls?ls.s:-9;
   opt._last=bestS;if(bestS>TH){grid=bestG;sp=(Math.hypot(grid.ux,grid.uy)+Math.hypot(grid.vx,grid.vy))/2;spRef=spRef*0.97+Math.max(sp,spRef*0.85)*0.03;obsOk=true;lost=0}else lost++;
   if(obsOk)for(const c of cand){const p=facePat(c.s,up);const key=p.join('');let v=pscore.get(key);if(v===undefined){v=-9;for(let r=0;r<4;r++)v=Math.max(v,patScore(cm,w,h,grid,rotPat(p,r)));pscore.set(key,v)}c.ll+=WT*(v-0.5)}}
  if(opt.gt){if(!opt._g)opt._g={s:applySeq(start,opt.gtOri||''),ll:0};const G=opt._g;for(const x of opt.gt)if(x.k===k){G.s=apply(G.s,x.m);G.ll-=LAM*(/^[xyz]/.test(x.m)?0.55:1)}
   if(grid){const p=facePat(G.s,0);let v=-9,vo=-9;for(let r=0;r<4;r++){v=Math.max(v,patScore(cm,w,h,grid,rotPat(p,r)));vo=Math.max(vo,refine(cm,w,h,G.g||grid,rotPat(p,r),spRef).s)}if(obsOk)G.ll+=WT*(v-0.5);G.v=v;G.vo=vo}
   if(k%5===0){const b=cand.reduce((a,c)=>c.ll>a.ll?c:a,cand[0]);const pb=facePat(b.s,0);let vb=-9;if(grid)for(let r=0;r<4;r++)vb=Math.max(vb,patScore(cm,w,h,grid,rotPat(pb,r)));console.error('k',k,'gt',G.ll.toFixed(1),'v',(G.v||0).toFixed(2),'own',(G.vo||0).toFixed(2),'| best',b.ll.toFixed(1),'v',vb.toFixed(2),'ok',obsOk)}}
  track.push(grid?{...grid,ok:obsOk}:null);
  hyps=cand.sort((a,b)=>b.ll-a.ll).slice(0,B);
  if(progress&&k%3===0)progress('beam',k/frames.length)}
 let fin=hyps.filter(h=>isSolved(h.s));
 if(!fin.length){for(const hp of hyps.slice(0,40)){const r=finish(hp.s,3);if(r)fin.push({s:solved(),ll:hp.ll-LAM*r.length-3,mv:hp.mv.concat(r.map(m=>({m,k:frames.length-1}))),fixed:r.length})}fin.sort((a,b)=>b.ll-a.ll)}
 return {best:fin[0]||hyps[0],solvedOk:!!fin.length,track,up}}
// ---------- Züge zusammenfassen (U U -> U2, U U' -> nichts)
function merge(mv){const out=[];for(const x of mv){const l=out[out.length-1];if(l&&l.m[0]===x.m[0]){const q=v=>({'':1,'2':2,"'":3})[v.slice(1)];const t=(q(l.m)+q(x.m))%4;if(t===0)out.pop();else{l.m=l.m[0]+['','','2',"'"][t];l.k2=x.k}}else out.push({m:x.m,k:x.k,k2:x.k})}return out}
// ---------- Schritte erkennen
const EDGES_OF={}; // Kanten-Sticker pro Seite (Mitte oben/unten/links/rechts) mit Partner
function partner(i){const s=ST[i];const pos=s.p;for(let j=0;j<54;j++){if(j===i)continue;const t=ST[j];if(t.p.join()===pos.join())return j}return -1}
function partners(i){const s=ST[i];const r=[];for(let j=0;j<54;j++){if(j!==i&&ST[j].p.join()===s.p.join())r.push(j)}return r}
function crossDone(s,f){for(const i of [1,3,5,7]){const a=f*9+i;if(s[a]!==s[f*9+4])return false;for(const p of partners(a)){const pf=Math.floor(p/9);if(s[p]!==s[pf*9+4])return false}}return true}
function pieceOK(s,i){if(s[i]!==s[Math.floor(i/9)*9+4])return false;for(const p of partners(i))if(s[p]!==s[Math.floor(p/9)*9+4])return false;return true}
const OPP=[3,4,5,0,1,2];
function slotsSolved(s,f){ // Anzahl gelöster F2L-Slots für Kreuzseite f
 const c=NRM[FACES[f]];let n=0;const done=[];
 // Slot = Ecke an Kreuzseite + Mittelkante darüber, je Seitenpaar
 const sides=[0,1,2,3,4,5].filter(k=>k!==f&&k!==OPP[f]);
 for(let a=0;a<sides.length;a++)for(let b=a+1;b<sides.length;b++){const A=NRM[FACES[sides[a]]],Bv=NRM[FACES[sides[b]]];if(dot(A,Bv)!==0)continue;
  const corner=add(add(c,A),Bv),edge=add(A,Bv);let ok=true;
  for(let i=0;i<54;i++){const p=ST[i].p;if((p.join()===corner.join()||p.join()===edge.join())&&s[i]!==s[Math.floor(i/9)*9+4]){ok=false;break}}
  if(ok){n++;done.push(FACES[sides[a]]+FACES[sides[b]])}}
 return {n,done}}
function llOriented(s,f){const t=OPP[f];for(let i=0;i<9;i++)if(s[t*9+i]!==s[t*9+4])return false;return true}
function rotTo(s,f){ // dreht den Würfel so, dass Seite f unten ist, Rückgabe [zustand, rotationsfolge]
 const seqs={3:'',0:'x2',1:"z",2:"x'",4:"z'",5:'x'};const q=seqs[f];return [q?applySeq(s,q):s,q]}
let ALGS={"oll":{"1":"R U2 R2 F R F' U2 R' F R F'","2":"F R U R' U' F' f R U R' U' f'","3":"r' R2 U R' U r U2 r' U M'","4":"M U' r U2 r' U' R U' R' M'","5":"l' U2 L U L' U l","6":"r U2 R' U' R U' r'","7":"r U R' U R U2 r'","8":"l' U' L U' L' U2 l","9":"R U R' U' R' F R2 U R' U' F'","10":"R U R' U R' F R F' R U2 R'","11":"r U R' U R' F R F' R U2 r'","12":"M' R' U' R U' R' U2 R U' R r'","13":"F U R U' R2 F' R U R U' R'","14":"R' F R U R' F' R F U' F'","15":"l' U' l L' U' L U l' U l","16":"r U r' R U R' U' r U' r'","17":"F R' F' R2 r' U R U' R' U' M'","18":"r U R' U R U2 r2 U' R U' R' U2 r","19":"r' R U R U R' U' M' R' F R F'","20":"r U R' U' M2 U R U' R' U' M'","21":"R U2 R' U' R U R' U' R U' R'","22":"R U2 R2 U' R2 U' R2 U2 R","23":"R2 D' R U2 R' D R U2 R","24":"r U R' U' r' F R F'","25":"F' r U R' U' r' F R","26":"R U2 R' U' R U' R'","27":"R U R' U R U2 R'","28":"r U R' U' M U R U' R'","29":"R U R' U' R U' R' F' U' F R U R'","30":"F R' F R2 U' R' U' R U R' F2","31":"R' U' F U R U' R' F' R","32":"L U F' U' L' U L F L'","33":"R U R' U' R' F R F'","34":"R U R2 U' R' F R U R U' F'","35":"R U2 R2 F R F' R U2 R'","36":"L' U' L U' L' U L U L F' L' F","37":"F R' F' R U R U' R'","38":"R U R' U R U' R' U' R' F R F'","39":"L F' L' U' L U F U' L'","40":"R' F R U R' U' F' U R","41":"R U R' U R U2 R' F R U R' U' F'","42":"R' U' R U' R' U2 R F R U R' U' F'","43":"F' U' L' U L F","44":"F U R U' R' F'","45":"F R U R' U' F'","46":"R' U' R' F R F' U R","47":"R' U' R' F R F' R' F R F' U R","48":"F R U R' U' R U R' U' F'","49":"r U' r2 U r2 U r2 U' r","50":"r' U r2 U' r2 U' r2 U r'","51":"F U R U' R' U R U' R' F'","52":"R U R' U R U' B U' B' R'","53":"l' U2 L U L' U' L U L' U l","54":"r U2 R' U' R U R' U' R U' r'","55":"R' F R U R U' R2 F' R2 U' R' U R U R'","56":"r' U' r U' R' U R U' R' U R r' U r","57":"R U R' U' M' U R U' r'"},"pll":{"Aa":"x R' U R' D2 R U' R' D2 R2 x'","Ab":"x R2 D2 R U R' D2 R U' R x'","E":"x' R U' R' D R U R' D' R U R' D R U' R' D' x","F":"R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R","Ga":"R2 U R' U R' U' R U' R2 U' D R' U R D'","Gb":"R' U' R U D' R2 U R' U R U' R U' R2 D","Gc":"R2 U' R U' R U R' U R2 U D' R U' R' D","Gd":"R U R' U' D R2 U' R U' R' U R' U R2 D'","H":"M2 U M2 U2 M2 U M2","Ja":"x R2 F R F' R U2 r' U r U2 x'","Jb":"R U R' F' R U R' U' R' F R2 U' R'","Na":"R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'","Nb":"R' U R U' R' F' U' F R U R' F R' F' R U' R","Ra":"R U' R' U' R U R D R' U' R D' R' U2 R'","Rb":"R2 F R U R U' R' F' R U2 R' U2 R","T":"R U R' U' R' F R2 U' R' U' R U R' F'","Ua":"M2 U M U2 M' U M2","Ub":"M2 U' M U2 M' U' M2","V":"R' U R' U' y R' F' R2 U' R' U R' F R F","Y":"F R U' R' U' R U R' F' R U R' U' R' F R F'","Z":"M' U M2 U M2 U M' U2 M2"}};
function nameCase(s,f,kind){ // kind 'oll' oder 'pll': sucht Alg aus der Bibliothek
 if(!ALGS)return null;const [r0]=rotTo(s,f);const lib=ALGS[kind];const A=['','U','U2',"U'"];
 for(const y of ['','y','y2',"y'"]){const r=y?applySeq(r0,y):r0;for(const [nm,alg] of Object.entries(lib))for(const u of A){const t=applySeq(r,(u+' '+alg).trim());
   if(kind==='oll'){let ok=true;for(let i=0;i<9;i++)if(t[i]!==t[4]){ok=false;break}if(ok)return {name:nm,alg,auf:u}}
   else{for(const u2 of A){if(isSolved(u2?apply(t,u2):t))return {name:nm,alg,auf:u,auf2:u2}}}}}
 return null}
function segment(start,moves){
 // Zustände nach jedem Zug
 const states=[start];let s=start;for(const m of moves){s=apply(s,m.m);states.push(s)}
 const n=moves.length;let crossFace=-1,crossEnd=n;
 for(let f=0;f<6;f++){let i=n;while(i>=0&&crossDone(states[i],f))i--;if(i+1<crossEnd){crossEnd=i+1;crossFace=f}}
 if(crossFace<0)return {segs:[{de:'Lösung',en:'Solution',from:0,to:n}],crossFace:-1};
 const segs=[{de:'Kreuz',en:'Cross',from:0,to:crossEnd,kind:'cross'}];
 // F2L: Zeitpunkte, ab denen k Slots dauerhaft gelöst sind
 let last=crossEnd;
 for(let k=1;k<=4;k++){let i=n;while(i>=last&&slotsSolved(states[i],crossFace).n>=k&&crossDone(states[i],crossFace))i--;const end=i+1;if(end>n)break;
  if(end<=last&&k>1){segs[segs.length-1].pairs=(segs[segs.length-1].pairs||1)+1;continue}
  segs.push({de:'F2L '+k,en:'F2L '+k,from:last,to:Math.max(end,last),kind:'f2l'});last=Math.max(end,last)}
 // OLL
 let i=n;while(i>=last&&llOriented(states[i],crossFace))i--;const ollEnd=i+1;
 const oc=nameCase(states[last],crossFace,'oll');
 if(ollEnd>last)segs.push({de:oc?'OLL '+oc.name:'OLL',en:oc?'OLL '+oc.name:'OLL',from:last,to:ollEnd,kind:'oll',case:oc});
 const pc=nameCase(states[ollEnd],crossFace,'pll');
 if(n>ollEnd)segs.push({de:pc?'PLL '+pc.name:'PLL',en:pc?'PLL '+pc.name:'PLL',from:ollEnd,to:n,kind:'pll',case:pc});
 // Paare zusammenfassen (X-Cross etc.) und Namen nachziehen
 let p=0;for(const sg of segs)if(sg.kind==='f2l'){p++;sg.de=sg.en=(sg.pairs>1?'F2L '+p+'+'+(p+sg.pairs-1):'F2L '+p);p+=(sg.pairs||1)-1}
 return {segs,crossFace,states}}
// ---------- Start/Ende automatisch
function findStartEnd(obs,moves,fps){
 if(!moves.length)return {start:0,end:obs.length-1};const first=moves[0].k,last=moves[moves.length-1].k2;
 return {start:Math.max(0,first-1),end:Math.min(obs.length-1,last+1)}}
// ---------- Gesamtablauf
const facelets=s=>[...s].map(v=>COLS[v]).join('');
function reconstruct(input,progress){
 const {frames,w,h,scramble,opt={}}=input;ALGS=input.algs||ALGS;const t0=Date.now();
 if(!scramble){const se=motionStartEnd(frames,w,h);return {error:'noscramble',start:se.start,end:se.end,moves:[],segs:[],track:[],states:[facelets(solved())],ms:Date.now()-t0}}
 const start=applySeq(solved(),scramble);
 const res=beamRun(frames,w,h,start,opt,progress);progress&&progress('steps',1);
 const mv=merge(res.best.mv.map(x=>({m:x.m,k:x.k})));
 const ORI2=['','y','y2',"y'",'x','x y','x y2',"x y'",'x2','x2 y','x2 y2',"x2 y'","x'","x' y","x' y2","x' y'",'z','z y','z y2',"z y'","z'","z' y","z' y2","z' y'"];
 let ori='';for(const o of ORI2){let t=o?applySeq(start,o):start;for(const x of mv)t=apply(t,x.m);if(isSolved(t)){ori=o;break}}
 const s0=ori?applySeq(start,ori):start;const states=[facelets(s0)];{let t=s0;for(const x of mv){t=apply(t,x.m);states.push(facelets(t))}}
 const sg=segment(s0,mv);
 const T=i=>frames[Math.max(0,Math.min(frames.length-1,i))].t;
 const ok=res.track.filter(g=>g&&g.ok).length;
 return {moves:mv.map(x=>({m:x.m,t0:T(x.k),t1:T(x.k2)})),segs:sg.segs.map(s=>({de:s.de,en:s.en,from:s.from,to:s.to,kind:s.kind,case:s.case||null})),crossFace:sg.crossFace,
  solvedOk:res.solvedOk,fixed:res.best.fixed||0,start:mv.length?T(mv[0].k-1):0,end:mv.length?T(mv[mv.length-1].k2+1):0,
  states,scrNet:facelets(start),ori,track:res.track.map((g,i)=>g?{t:frames[i].t,cx:g.cx,cy:g.cy,ux:g.ux,uy:g.uy,vx:g.vx,vy:g.vy,ok:g.ok}:{t:frames[i].t}),coverage:ok/frames.length,ms:Date.now()-t0}}
const API={reconstruct,apply,applySeq,solved,isSolved,invSeq,MOVES,FACES,COLS,classify,estimateSp,segment,merge,setAlgs:a=>{ALGS=a},facelets:s=>[...s].map(v=>COLS[v]).join('')};
if(typeof module!=='undefined')module.exports=API;else root.ReconEngine=API;
if(typeof self!=='undefined'&&typeof window==='undefined'&&typeof importScripts==='function'){
 self.onmessage=e=>{const d=e.data;try{const r=reconstruct(d,(ph,p)=>self.postMessage({type:'progress',ph,p}));self.postMessage({type:'done',r})}catch(err){self.postMessage({type:'error',msg:String(err&&err.message||err)})}}}
})(typeof self!=='undefined'?self:this);
