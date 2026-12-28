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

/* Trainiertes Modell v1 */
(function(g){g.KI.setModel({det:{"w":[1.06363,0.22691,-0.76295,0.49786,0.16299,0.53157,0.09353,-0.545,-0.32336,-1.52358,-0.51959,-0.29766,1.03211,0.05018,-0.30219,1.30441,-0.71775,0.27437,-2.29582,0.73682,-0.13874,-1.41757,-1.66419,-0.32528,1.94388,1.10104,-0.66585,0.08934,-1.40617,-1.19282,-0.78718,-0.02224,0.68275,-0.42173,0.29897,0.62156,2.03788,0.33175,0.7363,-0.35401,-0.7496,0.61742,-1.40746,-0.00339,0.3859,-0.13849,-0.94414,-0.24347,0.38657,-1.06794,-0.03664,2.36963,4.64753,-1.8138,-1.24296,-0.55528,0.02555,-0.90883,1.01142,0.81637,-1.01482,-0.00643,2.74542,-1.88769,-1.05298,-0.07407,-0.55077,0.03373,1.00714,1.25182,0.88997,0.71313,1.51157,-0.45869,0.01978,0.4987,1.13209,-0.79015,-3.03263,-4.7205,0.32844,0.33034,-0.16415,-1.87523,0.79997,0.14413,0.18277,-2.02428,1.44301,-0.23744,0.52444,-0.03591,-0.36351,-1.36833,-0.30957,0.0779,0.47616,-0.18715,1.84785,0.35776,-1.57414,0.62937,0.68848,-1.20354,-0.14406,-0.69434,-0.33987,1.8378,-0.64816,-0.09866,1.58036,-0.13631,-0.20837,0.30983,1.68215,-2.48394,-0.31908,-0.34258,-1.6163,0.30482,-0.12918,1.79999,0.31191,0.65608,1.40806,-0.65818,1.48375,1.08226,-0.63619,-1.5215,-0.63392,-0.35737,-1.33768,-0.32582,0.28708,-2.9837,-1.52812,-1.82643,0.32161,0.03306,1.06157,0.66701,1.07492,1.48617,1.36141,2.06863,-0.99587,-0.25043,-1.57019,-0.50531,-0.85575,-0.50168,-0.42848,1.51269,-0.99298,0.14534,-1.27841,1.56419,0.60511,0.53448,0.69562,0.30667,0.03928,1.12416,0.10651,-0.16031,-1.3775,0.23258,-2.0395,0.3369,0.60513,0.98555,-0.70883,-0.4619,-0.11282,0.5904,-0.45006,1.25801,-0.57235,-0.61776,0.68455,1.28271,-0.90882,0.44044,1.26761,1.13649,-2.93099,0.19388,0.60222,-0.55096,-0.84042,-0.81938,1.79751,-1.56834,-1.51778,-0.53296,0.2279,-0.98826,0.70128,-0.72642,-0.98682,0.28826,-0.69773,0.69282,0.60568,-2.00886,-0.40892,0.23893,-1.1229,-1.16643,0.36052,2.80056,-1.10793,0.86592,1.71751,0.52191,1.2719,0.94175,3.64697,0.01192,-0.21854,0.41177,1.07302,0.44897,-1.87351,2.324,-0.353,-0.0196,1.08647,0.1484,1.28759,-0.17095,-0.22899,-0.57905,2.0869,-0.11482,-1.31834,-0.37135,-0.03074,1.25962,-1.15874,0.18454,0.40182,-0.62662,0.163,1.74536,1.62968,1.28238,2.04818,3.15921,0.77602,0.63043,0.48459,1.49688,0.74574,1.73593,-0.07724,-2.18376,-1.63373,-0.5954,-1.32414,-0.95943,-0.19653,-0.67655,0.7873,-0.4791,0.71829,2.48995,1.13364,-1.56842,-1.74767,-0.0099,-0.266,1.72311,-1.18702,3.58002,-1.52195,-2.04203,-2.38471,1.53795,-0.70197,1.15902,-0.69778,1.5247,0.41921,0.68451,-3.2537,-0.00326,-0.43936,0.63715,-0.37467,0.56852,0.70389,0.6061,-1.34984,0.80657,-0.69211,-0.06495,-0.0571,1.20164,0.7226,0.40748,0.15972,2.45219,-0.60041,-2.18737,0.41918,1.81912,1.5651,0.52317,0.97226,-0.65304,0.73063,1.30496,3.63781,2.71532,0.44992,0.43059,1.75797,2.60094,2.1563,-1.69189,-0.13401,-1.71365,1.07909,-0.00847,0.74022,-0.09041,0.36444,-1.32923,-0.35746,-1.049,1.78002,-1.22423,-0.30829,0.11148,-1.15617,1.62482,-0.63288,-1.39409,1.89705,0.85952,-1.68482,2.8756,-0.54761,-2.46106,-2.70917,-1.10935,-0.15972,-0.41657,1.20316,-1.46138,1.31121,1.26782,0.38147,-1.04997,0.35688,-0.51217,-1.21974,0.3377,0.00355,-0.13749,0.62112,0.48277,-1.60201,-0.6913,-0.78919,2.25269,0.03882,-0.46362,-0.33929,-0.20691,-0.28483,0.52654,0.20515,0.41187,-0.01209,-0.364,1.11806,-0.88096,-2.33558,-0.29364,0.05457,0.19109,0.13554,-1.57037,0.53104,-2.28725,-1.69341,-0.38268,-0.79303,0.55227,-1.49733,1.58001,0.99019,-0.82926,-1.85741,0.14809,2.89273,0.34496,-3.34021,0.43759,-1.21385,-1.10615,-1.91241,2.54634,2.2331,-0.97271,-1.13158,-0.49702,-2.26838,0.6199,1.49667,1.2558,0.1857,0.22132,0.00229,0.74685,-0.63239,-1.52347,1.07947,-0.02521,1.40938,0.77375,-1.71093,0.90541,-0.02516,-1.1736,-0.70576,0.42088,2.03078,-2.69874,1.5688,-0.0125,0.98465,0.04153,2.08949,-2.48717,-2.34852,0.59522,1.4891,0.55849,2.28053,-1.90269,-0.35169,0.93607,0.66827,-0.22815,2.80906,-1.58273,1.4474,0.28626,-1.27268,-0.75321,2.10381,1.11846,0.19152,-0.68966,-1.43134,2.87193,0.04245,1.85143,-0.65178,-0.05571,2.72657,-1.21921,1.27452,-1.80787,-1.83891,-0.59496,-0.65427,0.11376,-3.0312,1.13678,1.25473,0.87268,-1.72765,-0.94854,-1.32634,-0.30788,0.3834,0.53888,1.68604,-0.18128,-0.03517,1.65603,0.23303,1.75374,-1.14045,-1.15908,-0.31331,-5.04618,-0.77281,0.92101,2.28557,2.62277,0.39297,2.86601,0.76516,-1.04464,1.13945,-0.72155,0.54834,-0.09467,-1.14498,-1.40902,0.1042,0.94431,-0.5575,-1.17108,2.02187,-0.05894,-0.69218,-0.67333,-0.44523,-1.92585,-1.33479,1.2073,-1.0898,-0.48631,-0.24116,0.32071,0.68778,0.5822,-1.53089,-1.8608,1.09115,0.31307,-0.23888,0.95027,-1.45195,0.26465,-0.09373,0.15663,-0.91528,-0.78426,-0.03855,-0.83817,-0.47085,1.27708,-1.39281,1.78194,0.59183,-0.61066,0.26153,-0.10337,-0.20524,0.33295,-0.25723,2.39105,0.58955,-1.00392,-0.89797,-0.41313,2.55527,-0.82225,0.42117,0.70923,-0.74142,1.6292,0.49987,0.37848,0.98571,-0.77095,-0.51899,0.95552,0.05694,0.35142,-0.86468,-0.04765,-0.54817,0.29862,-1.31119,0.34831,-1.15147,-0.88231,-0.25283,2.04771,0.54425,2.00376,0.03903,0.93206,-1.14775,-2.36634,-1.40106,2.24064,0.537,0.40249,1.74666,0.18127,1.04298,-0.19643,1.26354,3.91167,0.55298,1.20192,1.37881,2.42952,-0.4801,-0.35819,2.47879,2.07946,0.13683,1.2499,0.32723,0.14515,-1.29161,1.23281,0.10353,-0.40365,-0.16906,-1.14287,-2.13169,2.11191,-0.30319,-0.74646,0.36918,0.08323,0.50352,-0.63764,0.44961,-1.87648,0.61952,1.81212,1.5168,-2.21911,1.05905,-0.30315,-0.13529,-1.50352,-2.8621,1.05509,-0.69146,-1.71198,1.28362,-0.63886,0.74816,2.77482,-2.06274,-1.13825,-0.09059,-0.14712,0.77262,-0.25613,-1.94111,-1.04433,-1.09873,2.09356,0.6335,-0.16088,-0.23018,2.03413,3.35125,1.72149,3.0616,-1.29536,0.67628,-0.63823,-2.24429,0.65364,0.40377,-0.65033,-1.62813,-0.10838,-2.30997,0.94624,1.78499,-1.61371,-0.41751,0.28503,0.02319,0.27719,-0.14399,1.08033,1.35187,0.12423,-0.23343,1.77913,1.4221,-2.9669,0.34014,0.75982,0.74169,-0.29734,-0.02979,-0.281,-1.03614,0.43126,0.94834,0.27173,0.79228,-0.03849,-0.60255,-0.9816,0.38988,-1.44568,1.09221,-0.60425,-0.21357,1.005,-1.22254,0.1418,0.08575,0.96257,-0.88828,-1.13431,-0.56061,-2.06836,-1.49199,0.75651,-0.42001,0.43274,-0.41367,0.96711,-0.33198,2.4799,0.17287,-0.74171,0.36196,1.01128,0.67431,-1.51543,-1.86733,-0.37737,1.01528,0.65423,0.82174,-0.26187,0.77665,0.35972,1.39664,-1.97605,-0.35132,0.77517,0.80167,-1.50346,-0.53823,1.36487,1.04931,-0.41015,0.31044,-0.54701,1.61179,-0.90083,1.34989,-0.06026,0.85078,0.16792,-2.03981,1.3717,-1.23398,-0.82797,-0.03897,-0.22629,0.07098,-0.77595,-1.45258,-0.10613,-0.73809,0.05823,-0.86574,0.85206,-0.71188,1.13827,-0.27616,1.90539,-1.68189,0.15775,2.21769,-0.94345,0.56465,0.14202,-0.02846,1.2177,1.03199,0.89706,-1.19955,1.49492,1.29245,0.29138,-0.63335,-0.19946,0.70397,1.09412,0.05737,-1.42415,-1.92075,0.53565,0.54916,-0.05609,-0.42392,-0.52284,-0.49921,0.80078,0.58091,1.85889,-1.75596,-0.21144,-0.18135,-1.40601,2.02274,-0.80709,1.10484,0.8155,-1.79169,-0.29967,-0.71639,-0.56816,-0.14389,-1.10072,0.06988,-0.79874,1.13566,1.24377,-0.2184,-1.16996,0.04107,0.04976,-0.46491,0.42187,-1.21622,0.5767,-0.047,0.49122,-0.01917,-1.65026,-1.02434,0.20459,-0.10686,0.65444,-1.14085,1.11104,-0.00589,2.28594,1.06159,1.53524,-2.27282,-0.7098,-1.8474,-0.62324,-0.15013,-0.00428,0.44541,0.14009,-0.71152,0.15234,-0.61527,0.75265,-0.28661,0.82132,-0.74629,0.06923,0.82337,0.70698,-0.27365,1.60493,0.03695,0.05417,0.28319,0.50955,0.0714,0.99676,-1.62866,0.07267,-0.62213,1.03685,0.36189,1.03972,1.86826,2.48005,-1.06319,0.17497,-0.00857,1.29011,0.38364,-1.31478,0.26965,-2.25591,0.43208,0.86735,0.00215,-1.64081,-1.0092,-0.09044,-0.16967,0.18442,-0.52338,-0.48769,0.00625,1.57124,0.1045,0.69419,-0.05385,-0.11939,0.89667,1.0022,0.04537,0.2383,-1.36916,0.93054,-0.16165,3.29876,2.25312,-0.95282,-1.42696,1.12802,0.0447,-1.14621,0.2783,2.51588,2.16723,-1.83978,-0.76546,1.11599,0.70875,-2.22027,0.3247,0.81895,-0.40881,4.26932,-0.73173,1.01434,-0.09989,-0.57275,0.43998,3.32933,1.99052,-1.31494,-0.50579,0.92725,-0.01655,-1.77858,-0.95185,3.7079,1.20999,0.21847],"b":-25.19779713634893}})})(typeof self!=='undefined'?self:this);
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
   if((hh<ro||hh>330)&&s>(th.rs||120))c=2;else if(hh>=ro&&hh<oy&&s>(th.rs||120))c=3;else if(hh<oy||hh>330)c=-1;else if(hh<yg)c=1;else if(hh<gb)c=4;else if(hh<bp)c=5}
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

// ================= v2: Tracker (Logo-Anker, Viterbi) + Suche auf gelesenen Stickern =================
/* Tracker v2: Logo-Anker + Gitter-Konsistenz + Viterbi über den ganzen Solve.
   Streaming-fähig: prepare(samples) einmal, dann frame(px) pro Frame, am Ende finish(). */
function gray(px,w,h,f){ // f=Verkleinerung (1 oder 2)
 const W=Math.floor(w/f),H=Math.floor(h/f),g=new Float32Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0;for(let dy=0;dy<f;dy++)for(let dx=0;dx<f;dx++){const j=((y*f+dy)*w+(x*f+dx))*4;s+=px[j]*0.3+px[j+1]*0.59+px[j+2]*0.11}g[y*W+x]=s/(f*f)}
 return {g,W,H}}
function activityT(samples,w,h){const n=samples.length;const C=new Uint16Array(w*h);
 for(let i=1;i<n;i++){const A=samples[i],B=samples[i-1];for(let p=0;p<w*h;p++){const d=Math.abs(A[p*4]-B[p*4])+Math.abs(A[p*4+1]-B[p*4+1])+Math.abs(A[p*4+2]-B[p*4+2]);if(d>60)C[p]++}}
 const m=new Uint8Array(w*h);for(let p=0;p<w*h;p++)m[p]=C[p]>=Math.max(2,(n-1)*0.18)?1:0;
 // Dilatation über Zeilen/Spalten-Laufmaximum
 const R=Math.round(Math.min(w,h)/25);const t=new Uint8Array(w*h),o=new Uint8Array(w*h);
 for(let y=0;y<h;y++){let last=-1e9;for(let x=0;x<w;x++){if(m[y*w+x])last=x;if(x-last<=R)t[y*w+x]=1}last=1e9;for(let x=w-1;x>=0;x--){if(m[y*w+x])last=x;if(last-x<=R)t[y*w+x]=1}}
 for(let x=0;x<w;x++){let last=-1e9;for(let y=0;y<h;y++){if(t[y*w+x])last=y;if(y-last<=R)o[y*w+x]=1}last=1e9;for(let y=h-1;y>=0;y--){if(t[y*w+x])last=y;if(last-y<=R)o[y*w+x]=1}}
 return o}
const SM=[[0,0],[.26,.26],[.26,-.26],[-.26,.26],[-.26,-.26],[0,.3],[0,-.3],[.3,0],[-.3,0]];
function cellRead(cm,w,h,cx,cy,ux,uy,vx,vy){const cells=new Array(9),cons=new Array(9);let tot=0;
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){const cnt=[0,0,0,0,0,0];let n=0;
  for(const [a,b] of SM){const x=Math.round(cx+(j-1+b)*ux+(i-1+a)*vx),y=Math.round(cy+(j-1+b)*uy+(i-1+a)*vy);if(x<0||y<0||x>=w||y>=h){continue}const c=cm[y*w+x];n++;if(c>=0)cnt[c]++}
  let best=-1,bc=0;for(let k=0;k<6;k++)if(cnt[k]>bc){bc=cnt[k];best=k}const q=bc/SM.length;cells[i*3+j]=q>=0.6?best:-1;cons[i*3+j]=q;tot+=q}
 // Fläche, die sich gleichfarbig nach außen fortsetzt (Matte, Hand), ist keine Würfelseite
 const cnt={};for(const c of cells)if(c>=0)cnt[c]=(cnt[c]||0)+1;let mc=-1,mn=0;for(const k in cnt)if(cnt[k]>mn){mn=cnt[k];mc=+k}
 let pen=0;if(mn>=6){let same=0,n=0;for(let k=0;k<12;k++){const an=k/12*Math.PI*2;const a=Math.cos(an)*2.1,b=Math.sin(an)*2.1;const x=Math.round(cx+a*ux+b*vx),y=Math.round(cy+a*uy+b*vy);if(x<0||y<0||x>=w||y>=h)continue;n++;if(cm[y*w+x]===mc)same++}if(n&&same/n>0.5)pen=0.35*(same/n)}
 return {cells,cons,score:tot/9-pen}}
function gridAt(cx,cy,a,sp){const ux=Math.cos(a)*sp,uy=Math.sin(a)*sp;return {cx,cy,ux,uy,vx:-uy,vy:ux,a,sp}}
function seam(G,w,g){ // Fugen zwischen Stickern dunkler als Stickermitten?
 let c=0,sm=0,nc=0,ns=0;const at=(a,b)=>{const x=Math.round(g.cx+a*g.ux+b*g.vx),y=Math.round(g.cy+a*g.uy+b*g.vy);return G[y*w+x]};
 for(const a of [-1,0,1])for(const b of [-1,0,1]){const v=at(a,b);if(v!==undefined){c+=v;nc++}}
 for(const s of [-0.5,0.5])for(const t of [-1,0,1]){const v1=at(s,t),v2=at(t,s);if(v1!==undefined){sm+=v1;ns++}if(v2!==undefined){sm+=v2;ns++}}
 return nc&&ns?c/nc-sm/ns:0}
function findSolvedFace(cm,act,w,h,G,rej){ // gleichfarbige 3x3-Seite (gelöster Würfel am Ende)
 let best=null;
 for(let sp=Math.min(w,h)/30;sp<Math.min(w,h)/5;sp*=1.12)for(let ad=0;ad<90;ad+=6){const a=ad*Math.PI/180;const st=Math.max(2,sp/4);
  for(let cy=sp*1.6;cy<h-sp*1.6;cy+=st)for(let cx=sp*1.6;cx<w-sp*1.6;cx+=st){if(act&&!act[Math.round(cy)*w+Math.round(cx)])continue;const g=gridAt(cx,cy,a,sp);const r=cellRead(cm,w,h,g.cx,g.cy,g.ux,g.uy,g.vx,g.vy);
   const cnt={};let u=0;for(let k=0;k<9;k++){if(k===4)continue;const c=r.cells[k];if(c>=0)cnt[c]=(cnt[c]||0)+1}for(const k in cnt)u=Math.max(u,cnt[k]);
   const sc=u/8*0.6+r.score*0.4+sp/Math.min(w,h)*0.4+Math.min(1,(G?seam(G,w,g):0)/40)*0.5; // größere bevorzugen (ganze Seite statt Teilfläche)
   if(u<7)continue;const fc=+Object.keys(cnt).find(k=>cnt[k]===u);let same=0,rn=0;
   for(let k=0;k<16;k++){const ang=k/16*Math.PI*2;const rx=Math.round(cx+Math.cos(ang)*sp*2.05),ry=Math.round(cy+Math.sin(ang)*sp*2.05);if(rx<0||ry<0||rx>=w||ry>=h)continue;rn++;if(cm[ry*w+rx]===fc)same++}
   if(rn&&same/rn>0.65)continue;const sm=G?seam(G,w,g):20;if(sm<10)continue;if(rej&&(!best||sc>best.sc)&&rej(g))continue;
   if(!best||sc>best.sc)best={...g,sc,cells:r.cells,cls:+Object.keys(cnt).find(k=>cnt[k]===u)}}}
 if(best&&G){ // Feinlage
  const ev=g=>{const r=cellRead(cm,w,h,g.cx,g.cy,g.ux,g.uy,g.vx,g.vy);let u=0;for(let k=0;k<9;k++)if(k!==4&&r.cells[k]===best.cls)u++;return u/8*0.6+r.score*0.4+Math.min(1,seam(G,w,g)/40)*0.5+g.sp/Math.min(w,h)*0.4};
  let cur=best,cv=ev(best);for(let it=0;it<40;it++){let imp=false;for(const [dx,dy,ds,da] of [[2,0,0,0],[-2,0,0,0],[0,2,0,0],[0,-2,0,0],[0,0,1.04,0],[0,0,0.96,0],[0,0,1,0.03],[0,0,1,-0.03]]){const g=gridAt(cur.cx+dx,cur.cy+dy,cur.a+da,cur.sp*ds);const v=ev(g);if(v>cv+1e-6){cv=v;cur={...best,...g};imp=true}}if(!imp)break}
  best=cur}
 return best}
function makeTemplates(G,cx,cy,r){ // Logo-Vorlagen (gedreht) aus Graubild
 const T=[];const R=Math.ceil(r);
 for(let ad=0;ad<360;ad+=15){const a=ad*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);const pts=[];let mu=0;
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){if(x*x+y*y>r*r)continue;const sx=cx+ca*x-sa*y,sy=cy+sa*x+ca*y;const xi=Math.round(sx),yi=Math.round(sy);if(xi<0||yi<0||xi>=G.W||yi>=G.H)continue;const v=G.g[yi*G.W+xi];pts.push([x,y,v]);mu+=v}
  mu/=pts.length;let sd=0;for(const p of pts){p[2]-=mu;sd+=p[2]*p[2]}sd=Math.sqrt(sd);T.push({a,pts,sd})}
 return T}
function ncc(G,T,cx,cy){let s=0,s1=0,s2=0;const n=T.pts.length;for(const [x,y,t] of T.pts){const xi=cx+x,yi=cy+y;if(xi<0||yi<0||xi>=G.W||yi>=G.H)return -1;const v=G.g[yi*G.W+xi];s+=v*t;s1+=v;s2+=v*v}
 const mu=s1/n,var_=s2-n*mu*mu;if(var_<1e-3||T.sd<1e-3)return -1;return s/(Math.sqrt(var_)*T.sd)}
function KIref(){const g=typeof self!=='undefined'?self:(typeof globalThis!=='undefined'?globalThis:null);if(g&&g.KI)return g.KI;return null}
class Tracker{
 constructor(w,h,opt={}){this.w=w;this.h=h;this.opt=opt;this.cands=[];this.f=2}
 prepare(samples,endPx){const {w,h}=this;const mid=samples.slice(Math.floor(samples.length*0.25),Math.ceil(samples.length*0.8));this.act=activityT(mid.length>4?mid:samples,w,h);
  // Pixel, deren Farbklasse fast immer gleich ist (Timer, Matten-Logo, Schrift), sind kein Würfel
  const cnt=new Uint16Array(w*h*7);for(const px of samples){const c=classify(px,w,h,this.opt.th);for(let p=0;p<w*h;p++)cnt[p*7+c[p]+1]++}
  this.stat=new Uint8Array(w*h);for(let p=0;p<w*h;p++){let mx=0;for(let k=1;k<7;k++)mx=Math.max(mx,cnt[p*7+k]);if(mx>samples.length*0.6)this.stat[p]=1}
  const cm=classify(endPx,w,h,this.opt.th);const GG=new Float32Array(w*h);for(let p=0;p<w*h;p++)GG[p]=endPx[p*4]*0.3+endPx[p*4+1]*0.59+endPx[p*4+2]*0.11;const clsFrac=new Array(8).fill(0);for(let p=0;p<w*h;p+=3){const c=cm[p];if(c>=0&&c<8)clsFrac[c]++}for(let k=0;k<8;k++)clsFrac[k]/=(w*h/3);
  if(this.opt.dbg)console.log("clsFrac",clsFrac.map(x=>+x.toFixed(3)).join(" "));
  const rejStatic=g=>{const pts=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const x=Math.round(g.cx+j*g.ux+i*g.vx),y=Math.round(g.cy+j*g.uy+i*g.vy);if(x<0||y<0||x>=w||y>=h)return true;pts.push((y*w+x)*4)}
   let same=0,n=0;for(let k=0;k<samples.length-1;k++){const px=samples[k];let d=0;for(const q of pts)d+=Math.abs(px[q]-endPx[q])+Math.abs(px[q+1]-endPx[q+1])+Math.abs(px[q+2]-endPx[q+2]);d/=pts.length*3;n++;if(d<22)same++}
   if(n>2&&same/n>0.6)return true;
   // Farbe der Seite bedeckt viel vom Bild (Matte, Wand) -> Hintergrund
   let fc=-1;{const r=cellRead(cm,w,h,g.cx,g.cy,g.ux,g.uy,g.vx,g.vy);const c={};for(const x of r.cells)if(x>=0)c[x]=(c[x]||0)+1;let mx=0;for(const k in c)if(c[k]>mx){mx=c[k];fc=+k}}
   if(fc>=0){let same=0,nn=0;for(let rr=2.1;rr<=3.6;rr+=0.5)for(let k=0;k<24;k++){const an=k/24*Math.PI*2;const x=Math.round(g.cx+Math.cos(an)*g.sp*rr),y=Math.round(g.cy+Math.sin(an)*g.sp*rr);if(x<0||y<0||x>=w||y>=h)continue;nn++;if(cm[y*w+x]===fc)same++}
    if(nn&&same/nn>0.45)return true;
    if(fc!==0&&clsFrac[fc]>0.12)return true}
   return false};
  let face=findSolvedFace(cm,this.act,w,h,GG,rejStatic)||findSolvedFace(cm,null,w,h,GG);this.end=face;if(!face){this.sp=Math.min(w,h)/12;return null}
  this.sp=face.sp;const G=gray(endPx,w,h,this.f);const r=face.sp*0.42/this.f;this.T=makeTemplates(G,face.cx/this.f,face.cy/this.f,r);
  // Hat die Mitte ein Logo? (Kontrast in der Mitte)
  this.logo=this.T[0].sd/Math.sqrt(this.T[0].pts.length)>9;return face}
 frame(px,t){const {w,h,f}=this;const cm=classify(px,w,h,this.opt.th);if(this.act)for(let p=0;p<w*h;p++)if(!this.act[p]||this.stat[p])cm[p]=-1;
  const G=gray(px,w,h,f);const peaks=[];
  if(this.logo){ // Logo-Suche: im Fenster um die letzten Kandidaten, sonst im aktiven Bereich
   const prev=this.cands.length?this.cands[this.cands.length-1]:[];const wins=[];
   if(prev.length)for(const c of prev.slice(0,3))wins.push([c.cx/f,c.cy/f,this.sp*2.4/f]);
   if(!wins.length||this.lostN>3)wins.push([G.W/2,G.H/2,Math.max(G.W,G.H)]);
   const seen=new Map();
   for(const [wx,wy,R] of wins){const st=R>this.sp*3/f?2:1;for(let y=Math.max(0,Math.round(wy-R));y<Math.min(G.H,wy+R);y+=st)for(let x=Math.max(0,Math.round(wx-R));x<Math.min(G.W,wx+R);x+=st){
    if(this.act&&!this.act[(y*f)*w+x*f])continue;const key=y*G.W+x;if(seen.has(key))continue;let b=-1,ba=0;for(let k=0;k<this.T.length;k+=2){const v=ncc(G,this.T[k],x,y);if(v>b){b=v;ba=k}}seen.set(key,[b,ba])}}
   const arr=[...seen.entries()].sort((a,b)=>b[1][0]-a[1][0]);
   for(const [key,[v,k0]] of arr){if(peaks.length>=4||v<0.25)break;const x=key%G.W,y=(key/G.W)|0;if(peaks.some(p=>Math.hypot(p.x-x,p.y-y)<this.sp*0.8/f))continue;
    let b=v,bk=k0,bx=x,by=y;for(const kk of [k0-1,k0,k0+1])for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const k=(kk+24)%24;const vv=ncc(G,this.T[k],x+dx,y+dy);if(vv>b){b=vv;bk=k;bx=x+dx;by=y+dy}}
    peaks.push({x:bx,y:by,v:b,a:this.T[bk].a})}}
  // Kandidaten: an jedem Peak Gitter (Winkel, Größe) über Zellkonsistenz einpassen
  const out=[];
  const fitAt=(cx,cy,a0,lv)=>{let best=null;for(const k of [0.8,0.9,1,1.1,1.22])for(let da=-12;da<=12;da+=4){const a=a0+da*Math.PI/180;const g=gridAt(cx,cy,a,this.sp*k);const r=cellRead(cm,w,h,g.cx,g.cy,g.ux,g.uy,g.vx,g.vy);const sc=r.score+lv;if(!best||sc>best.sc)best={...g,sc,cells:r.cells,cons:r.cons,q:r.score,lv}}
   // Feinlage
   for(const d of [[2,0],[-2,0],[0,2],[0,-2],[1,0],[-1,0],[0,1],[0,-1]]){const g=gridAt(best.cx+d[0],best.cy+d[1],best.a,best.sp);const r=cellRead(cm,w,h,g.cx,g.cy,g.ux,g.uy,g.vx,g.vy);if(r.score+lv>best.sc)best={...g,sc:r.score+lv,cells:r.cells,cons:r.cons,q:r.score,lv}}
   return best};
  for(const p of peaks)out.push(fitAt(p.x*f,p.y*f,p.a,p.v*0.8));
  // Allgemeine Suche: beste Stickergitter im Bild (unabhängig vom Logo)
  {const gen=[];const st=Math.max(4,this.sp/3.5);for(const k of [0.85,1,1.15])for(let ad=0;ad<90;ad+=15){const a=ad*Math.PI/180,sp=this.sp*k,ux=Math.cos(a)*sp,uy=Math.sin(a)*sp;
    for(let cy=sp*1.5;cy<h-sp*1.5;cy+=st)for(let cx=sp*1.5;cx<w-sp*1.5;cx+=st){if(this.act&&!this.act[Math.round(cy)*w+Math.round(cx)])continue;const r=cellRead(cm,w,h,cx,cy,ux,uy,-uy,ux);if(r.score>0.6)gen.push([r.score,cx,cy,a])}}
   gen.sort((x,y)=>y[0]-x[0]);const pick=[];for(const g of gen){if(pick.length>=3)break;if(pick.some(p=>Math.hypot(p[1]-g[1],p[2]-g[2])<this.sp*1.2))continue;pick.push(g)}
   for(const g of pick){const c=fitAt(g[1],g[2],g[3],0);if(!out.some(o=>Math.hypot(o.cx-c.cx,o.cy-c.cy)<this.sp*0.5))out.push(c)}}
  // Fortsetzung: um jede vorherige Lage weitersuchen, auch ohne Logo-Treffer
  if(this.cands.length)for(const pr of this.cands[this.cands.length-1].slice(0,4)){if(!pr)continue;let b=null;for(const [dx,dy] of [[0,0],[this.sp*.35,0],[-this.sp*.35,0],[0,this.sp*.35],[0,-this.sp*.35]]){const c=fitAt(pr.cx+dx,pr.cy+dy,pr.a,0);if(!b||c.sc>b.sc)b=c}if(!out.some(o=>Math.hypot(o.cx-b.cx,o.cy-b.cy)<this.sp*0.5))out.push(b)}
  else if(this.end)out.push(fitAt(this.end.cx,this.end.cy,this.end.a,0));
  // Eigene KI: erkennt Würfelseiten (gelernt aus echten Solves) und bewertet jede Lage
  const K=KIref();if(K&&K.ready){this.fi=(this.fi||0)+1;if(!this._P){this._P=new Float32Array(48*48*3);this._F=new Float32Array(936)}
   const det=(cx,cy,ux,uy)=>{K.warp(px,w,h,cx,cy,ux,uy,-uy,ux,this._P);K.feat(this._P,this._F);return K.detScore(this._F)};
   const kc=[];const prev=this.kiPrev;const sp0=this.sp;
   const scan=(x0,y0,x1,y1,st,angs,scales)=>{for(const k of scales){const s2=sp0*k;for(const a of angs){const ux=Math.cos(a)*s2,uy=Math.sin(a)*s2;
     for(let cy=Math.max(s2*1.5,y0);cy<=Math.min(h-s2*1.5,y1);cy+=st)for(let cx=Math.max(s2*1.5,x0);cx<=Math.min(w-s2*1.5,x1);cx+=st){const d=det(cx,cy,ux,uy);kc.push([d,cx,cy,a,s2])}}}};
   const A6=[0,1,2,3,4,5].map(i=>i*Math.PI/12);
   if(!prev||prev.d<0||this.fi%8===1)scan(0,0,w,h,sp0*0.6,[0,Math.PI/8,Math.PI/4,3*Math.PI/8],[1]);
   if(prev){const R=sp0*1.3;scan(prev.cx-R,prev.cy-R,prev.cx+R,prev.cy+R,sp0/3,[prev.a-0.2,prev.a,prev.a+0.2],[prev.sp/sp0*0.9,prev.sp/sp0,prev.sp/sp0*1.1])}
   kc.sort((a,b)=>b[0]-a[0]);const pick=[];for(const c of kc){if(pick.length>=3||c[0]<-2)break;if(pick.some(p=>Math.hypot(p[1]-c[1],p[2]-c[2])<sp0*0.8))continue;pick.push(c)}
   for(const c of pick){// Feinlage über Stickerfarben, dann KI-Wert
    const g=fitAt(c[1],c[2],c[3],0);if(!out.some(o=>Math.hypot(o.cx-g.cx,o.cy-g.cy)<sp0*0.5))out.push(g)}
   for(const o of out){o.d=det(o.cx,o.cy,o.ux,o.uy);o.sc+=0.15*Math.max(-5,Math.min(5,o.d))}
   out.sort((a,b)=>b.sc-a.sc);this.kiPrev=out.length?{cx:out[0].cx,cy:out[0].cy,a:out[0].a,sp:out[0].sp||sp0,d:out[0].d}:null}
  this.lostN=(out.length&&out[0].lv>0.3)?0:(this.lostN||0)+1;
  out.sort((a,b)=>b.sc-a.sc);out.forEach(o=>o.t=t);this.cands.push(out);return out}
 finish(){ // Viterbi
  const C=this.cands;const N=C.length;const sp=this.sp;const cost=(a,b)=>{const d=Math.hypot(a.cx-b.cx,a.cy-b.cy)/sp;const da=Math.abs(((a.a-b.a)%(Math.PI/2)+Math.PI*2.25)%(Math.PI/2)-Math.PI/4);return 0.8*Math.max(0,d-0.6)+0.6*Math.max(0,Math.PI/4-da)*0+0.5*Math.abs(Math.log(a.sp/b.sp))};
  const L=C.map(c=>c.length?c:[null]);let best=L[0].map(c=>c?-c.sc*4:0);const back=[];
  for(let i=1;i<N;i++){const row=[],bk=[];for(const c of L[i]){let bv=1e9,bj=0;L[i-1].forEach((p,j)=>{const v=best[j]+(c&&p?cost(c,p):0.5);if(v<bv){bv=v;bj=j}});row.push(bv-(c?c.sc*4:0));bk.push(bj)}best=row;back.push(bk)}
  let j=best.indexOf(Math.min(...best));if(this.end){let bd=1e9;L[N-1].forEach((c,k)=>{if(!c)return;const d=Math.hypot(c.cx-this.end.cx,c.cy-this.end.cy)/sp+best[k]*0.02;if(d<bd){bd=d;j=k}})}const path=[j];for(let i=N-1;i>0;i--){j=back[i-1][j];path.push(j)}path.reverse();
  return L.map((c,i)=>c[path[i]])}}

function beamReadings(reads,start,opt,progress){ // reads: [{cells,q}] pro Frame
 const B=opt.beam||3000,LAM=opt.lam||1.0,WT=opt.wt||0.55,QMIN=opt.qmin||0.55;
 const ROTS=['y','y2',"y'",'x','x2',"x'",'z',"z'"];
 const WIDE=[];for(const f of ['r','l','u','d','f','b','M'])for(const x of ['',"'",'2'])WIDE.push(f+x);
 const singles=MOVE_NAMES.map(n=>({n,P:MOVES[n],c:1})).concat(ROTS.map(n=>({n,P:MOVES[n],c:0.5}))).concat(WIDE.map(n=>({n,P:permOf(n),c:1.15})));
 const ORI=['','y','y2',"y'",'x','x y','x y2',"x y'",'x2','x2 y','x2 y2',"x2 y'","x'","x' y","x' y2","x' y'",'z','z y','z y2',"z y'","z'","z' y","z' y2","z' y'"];
 let hyps=ORI.map(o=>({s:o?applySeq(start,o):start,ll:0,mv:[],o}));let G=opt.gt?{s:applySeq(start,opt.gtOri||''),ll:0}:null;const keyOf=s=>String.fromCharCode.apply(null,s);
 for(let k=0;k<reads.length;k++){const rd=reads[k];const use=rd&&rd.q>=QMIN&&rd.cells.filter(c=>c>=0).length>=6;const ob=use?{cells:rd.cells}:null;
  const map=new Map();let curO='';const push=(s,ll,mv)=>{const key=keyOf(s);const o=map.get(key);if(!o||o.ll<ll)map.set(key,{s,ll,mv,o:curO})};
  const sc=s=>use?WT*Math.max(-6,obsScoreU(s,ob)):0;
  const frozen=(opt.k0!=null&&k<opt.k0)||(opt.k1!=null&&k>opt.k1);
  hyps.forEach((hp,idx)=>{curO=hp.o;push(hp.s,hp.ll+sc(hp.s),hp.mv);for(const m of singles){if(frozen&&!/^[xyz]/.test(m.n))continue;const s=apply(hp.s,m.P);push(s,hp.ll-LAM*m.c+sc(s),hp.mv.concat([{m:m.n,k}]))}
   if(!frozen&&idx<(opt.dbl||400))for(const a of MOVE_NAMES){const s1=apply(hp.s,a);for(const b of MOVE_NAMES){if(a[0]===b[0])continue;const s=apply(s1,b);push(s,hp.ll-2.2*LAM+sc(s),hp.mv.concat([{m:a,k},{m:b,k}]))}}});
  const all=[...map.values()].sort((a,b)=>b.ll-a.ll);
  if(G){for(const x of opt.gt)if(x.k===k){G.s=apply(G.s,permOf(x.m));G.ll-=LAM*(/^[xyz]/.test(x.m)?0.5:(/^[rludfbM]/.test(x.m)?1.15:1))}G.ll+=sc(G.s);const key=keyOf(G.s);const rank=all.findIndex(h=>keyOf(h.s)===key);if(k%5===0||rank<0||rank>=B)console.error('k',k,'gt ll',G.ll.toFixed(1),'rank',rank,'best',all[0].ll.toFixed(1))}
  hyps=all.slice(0,B);if(progress&&k%2===0)progress('moves',k/reads.length)}
 let fin=hyps.filter(h=>isSolved(h.s));
 if(!fin.length){for(const hp of hyps.slice(0,80)){const r=finish(hp.s,3);if(r)fin.push({s:solved(),ll:hp.ll-LAM*r.length-2,mv:hp.mv.concat(r.map(m=>({m,k:reads.length-1}))),fixed:r.length})}fin.sort((a,b)=>b.ll-a.ll)}
 return {best:fin[0]||hyps[0],solvedOk:!!fin.length}}
function obsScoreU(s,ob){ // oben liegende Seite (Position U), 4 Drehungen
 let best=-1e9;for(let r=0;r<4;r++){let m=0,x=0;const R=ROTG[r];for(let i=0;i<9;i++){const o=ob.cells[i];if(o<0)continue;if(FACECLS[s[R[i]]]===o)m++;else x++}const v=m-1.6*x;if(v>best)best=v}return best}
const facelets2=s=>[...s].map(v=>COLS[v]).join('');
function finishRun(TR,times,scramble,opt,progress){
 const path=TR.finish();const reads=path.map(p=>p?{cells:p.cells,q:p.q}:null);
 const track=path.map((p,i)=>p?{t:times[i],cx:p.cx,cy:p.cy,ux:p.ux,uy:p.uy,vx:p.vx,vy:p.vy,q:p.q,cells:p.cells}:{t:times[i]});
 // Start/Ende: erste und letzte Bewegung des Gitters bzw. der Lesung
 let s0=0,e0=reads.length-1;const chg=k=>reads[k]&&reads[k-1]&&reads[k].cells.some((c,i)=>c>=0&&reads[k-1].cells[i]>=0&&c!==reads[k-1].cells[i]);
 for(let k=1;k<reads.length-2;k++)if(chg(k)&&chg(k+1)){s0=Math.max(0,k-1);break}
 for(let k=reads.length-1;k>s0;k--)if(chg(k)){e0=k;break}
 const base={track,start:times[s0],end:times[e0],coverage:path.filter(p=>p&&p.q>=0.55).length/path.length,endFace:!!TR.end,logo:!!TR.logo};
 const T=i=>times[Math.max(0,Math.min(times.length-1,i))];
 const build=(st0,mv,extra)=>{const states=[facelets2(st0)];{let t=st0;for(const x of mv){t=apply(t,x.m);states.push(facelets2(t))}}
  const sg=segment(st0,mv);progress&&progress('steps',1);let fit=0;try{fit=agreement(statesAtFrames(st0,'',mv,reads.length),reads).frac}catch(e){fit=0}
  return {...base,...extra,moves:mv.map(x=>({m:x.m,t0:T(x.k),t1:T(x.k2)})),segs:sg.segs.map(s=>({de:s.de,en:s.en,from:s.from,to:s.to,kind:s.kind,case:s.case||null})),
   states,fit,start:mv.length?T(mv[0].k-1):base.start,end:mv.length?T(mv[mv.length-1].k2+1):base.end}};
 if(!scramble){ // Rückwärts-System: vom gelösten Würfel am Ende rückwärts durch alle gelesenen Frames bis zum Start
  progress&&progress('moves',0);const hy=backBeam(reads,e0,Math.max(0,s0-1),opt,progress);const h=hy[0];
  if(!h||!h.mv.length)return {...base,error:'noscramble',moves:[],segs:[],states:[facelets2(solved())]};
  const mv=merge(h.mv.map(x=>({m:x.m,k:x.k})));
  const scrAuto=invSeq(mv.map(x=>x.m).join(' '));
  return build(h.s,mv,{scrNet:facelets2(h.s),scrAuto,mode:'back',solvedOk:false,fixed:0})}
 const start=applySeq(solved(),scramble);progress&&progress('moves',0);
 const ORI2=['','y','y2',"y'",'x','x y','x y2',"x y'",'x2','x2 y','x2 y2',"x2 y'","x'","x' y","x' y2","x' y'",'z','z y','z y2',"z y'","z'","z' y","z' y2","z' y'"];
 // 1. Rückwärts vom Ende + Treffen in der Mitte mit dem Scramble
 let bi=null;try{bi=solveBidirectional(reads,scramble,{...opt,k0:s0},progress)}catch(e){bi=null}
 if(bi&&bi.ok){const mv=merge(bi.mv.map(x=>({m:x.m,k:x.k})));const st0=bi.ori?applySeq(start,bi.ori):start;let t=st0;for(const x of mv)t=apply(t,x.m);
  if(isSolved(t))return build(st0,mv,{scrNet:facelets2(start),solvedOk:true,fixed:0,mode:'bi'})}
 // 2. Vorwärts vom Scramble
 const res=beamReadings(reads,start,opt,progress);
 const mv=merge(res.best.mv.map(x=>({m:x.m,k:x.k})));
 let ori='';for(const o of ORI2){let t=o?applySeq(start,o):start;for(const x of mv)t=apply(t,x.m);if(isSolved(t)){ori=o;break}}
 const st0=ori?applySeq(start,ori):start;
 return build(st0,mv,{scrNet:facelets2(start),solvedOk:res.solvedOk,fixed:res.best.fixed||0,mode:'fwd'})}

// ---------- Runde 2+: Tracking mit erwarteten Farben aus der besten Lösung
function statesAtFrames(start,ori,mv,nFrames){ // Zustand (oben liegende Seite) je Frame
 let s=ori?applySeq(start,ori):start;const out=[];let j=0;
 for(let k=0;k<nFrames;k++){while(j<mv.length&&mv[j].k<=k){s=apply(s,mv[j].m);j++}out.push(s)}return out}
function expectedFit(cm,w,h,prev,pat,sp){ // beste Lage, an der die erwarteten Farben sitzen
 const P=[0,1,2,3].map(r=>rotPat(pat,r));let best=null;
 const cx0=prev?prev.cx:w/2,cy0=prev?prev.cy:h/2,R=prev?sp*1.6:Math.max(w,h),st=prev?Math.max(2,sp/5):Math.max(4,sp/3);
 const a0=prev?Math.atan2(prev.uy,prev.ux):0;const angs=prev?[-0.3,-0.15,0,0.15,0.3].map(d=>a0+d):[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17].map(i=>i*5*Math.PI/180);
 for(const k of [0.85,1,1.15])for(const a of angs){const s2=sp*k,ux=Math.cos(a)*s2,uy=Math.sin(a)*s2;
  for(let cy=Math.max(s2*1.5,cy0-R);cy<=Math.min(h-s2*1.5,cy0+R);cy+=st)for(let cx=Math.max(s2*1.5,cx0-R);cx<=Math.min(w-s2*1.5,cx0+R);cx+=st){const g={cx,cy,ux,uy,vx:-uy,vy:ux};
   for(const p of P){const v=patScore(cm,w,h,g,p);if(!best||v>best.v)best={g,v,p}}}}
 if(!best)return null;const r=refine(cm,w,h,best.g,best.p,sp);return {g:r.g,v:r.s}}
function roundTrack(cmOf,w,h,nFrames,expPats,prevTrack,sp,progress){ // liefert neue Lesungen
 const out=[];for(let k=0;k<nFrames;k++){const cm=cmOf(k);const prev=prevTrack[k]&&prevTrack[k].cx!=null?prevTrack[k]:(out[k-1]&&out[k-1].cx!=null?out[k-1]:null);
  const f=expectedFit(cm,w,h,prev,expPats[k],sp);
  if(!f){out.push({});continue}const r=cellRead(cm,w,h,f.g.cx,f.g.cy,f.g.ux,f.g.uy,f.g.vx,f.g.vy);
  out.push({cx:f.g.cx,cy:f.g.cy,ux:f.g.ux,uy:f.g.uy,vx:f.g.vx,vy:f.g.vy,cells:r.cells,q:r.score,fit:f.v});if(progress&&k%5===0)progress(k/nFrames)}
 return out}
function agreement(statesK,reads){ // Anteil gut sichtbarer Frames, deren Lesung zum Zustand passt
 let ok=0,n=0;const per=[];for(let k=0;k<reads.length;k++){const r=reads[k];if(!r||!r.cells||r.q<0.6){per.push(-1);continue}let best=0,c=0;
  for(let q=0;q<4;q++){let m=0,cc=0;for(let i=0;i<9;i++){const o=r.cells[i];if(o<0)continue;cc++;if(FACECLS[statesK[k][ROTG[q][i]]]===o)m++}if(m>best){best=m;c=cc}}
  const fr=c?best/c:0;per.push(fr);n++;if(fr>=0.89)ok++}return {frac:n?ok/n:0,per}}
function solveReads(reads,scramble,opt,progress){ // Züge aus Lesungen, mit Orientierung und Zustand je Frame
 const start=applySeq(solved(),scramble);const res=beamReadings(reads,start,opt,progress);const raw=res.best.mv;
 const ORI2=['','y','y2',"y'",'x','x y','x y2',"x y'",'x2','x2 y','x2 y2',"x2 y'","x'","x' y","x' y2","x' y'",'z','z y','z y2',"z y'","z'","z' y","z' y2","z' y'"];
 let ori='';for(const o of ORI2){let t=o?applySeq(start,o):start;for(const x of raw)t=apply(t,x.m);if(isSolved(t)){ori=o;break}}
 const SK=statesAtFrames(start,ori,raw,reads.length);return {raw,ori,SK,solvedOk:res.solvedOk,start}}

// ---------- Rückwärts-Suche vom gelösten Ende + Verbindung zum Scramble (Treffen in der Mitte)
function backBeam(reads,kEnd,kJoin,opt,progress){ // von kEnd rückwärts bis kJoin; Hypothese = Zustand bei Frame k
 const B=opt.beam||2500,LAM=opt.lam||1.0,WT=opt.wt||0.55,QMIN=opt.qmin||0.55;
 const ROTS=['y','y2',"y'",'x','x2',"x'",'z',"z'"];const WIDE=[];for(const f of ['r','l','u','d','f','b','M'])for(const x of ['',"'",'2'])WIDE.push(f+x);
 const singles=MOVE_NAMES.map(n=>({n,c:1})).concat(ROTS.map(n=>({n,c:0.5}))).concat(WIDE.map(n=>({n,c:1.15})));for(const m of singles){m.P=permOf(inv(m.n))}
 const ORI=['','y','y2',"y'",'x','x y','x y2',"x y'",'x2','x2 y','x2 y2',"x2 y'","x'","x' y","x' y2","x' y'",'z','z y','z y2',"z y'","z'","z' y","z' y2","z' y'"];
 const keyOf=s=>String.fromCharCode.apply(null,s);
 const ok=k=>{const rd=reads[k];return rd&&rd.cells&&rd.q>=QMIN&&rd.cells.filter(c=>c>=0).length>=6};
 const sc=(s,k)=>ok(k)?WT*Math.max(-6,obsScoreU(s,{cells:reads[k].cells})):0;
 let hyps=ORI.map(o=>{const s=o?applySeq(solved(),o):solved();return {s,ll:sc(s,kEnd),mv:null}});
 for(let k=kEnd;k>kJoin;k--){ // Zug zwischen k-1 und k: Zustand(k-1) = Zustand(k) mit inversem Zug
  const frozen=opt.k1!=null&&k>opt.k1;const map=new Map();const push=(s,ll,mv)=>{const key=keyOf(s);const o=map.get(key);if(!o||o.ll<ll)map.set(key,{s,ll,mv})};
  hyps.forEach((hp,idx)=>{push(hp.s,hp.ll+sc(hp.s,k-1),hp.mv);for(const m of singles){if(frozen&&!/^[xyz]/.test(m.n))continue;const s=apply(hp.s,m.P);push(s,hp.ll-LAM*m.c+sc(s,k-1),{m:m.n,k,next:hp.mv})}
   if(!frozen&&idx<(opt.dbl||300))for(const a of MOVE_NAMES)for(const b of MOVE_NAMES){if(a[0]===b[0])continue;const s=apply(apply(hp.s,inv(b)),inv(a));push(s,hp.ll-2.2*LAM+sc(s,k-1),{m:a,k,next:{m:b,k,next:hp.mv}})}});
  hyps=[...map.values()].sort((a,b)=>b.ll-a.ll).slice(0,B);if(progress&&k%2===0)progress('moves',(kEnd-k)/(kEnd-kJoin)*0.8)}
 for(const h of hyps){const a=[];let p=h.mv;while(p){a.push({m:p.m,k:p.k});p=p.next}h.mv=a}
 return hyps}
function joinToStart(starts,cands,depth,progress){ // starts: [{s,pre}] Zustände am Anfang; cands: Rückwärts-Hypothesen bei kJoin
 const keyOf=s=>String.fromCharCode.apply(null,s);const half=Math.ceil(depth/2);const T=new Map();
 let layer=starts.map(x=>({s:x.s,p:[],pre:x.pre}));for(const x of layer)T.set(keyOf(x.s),x);
 for(let d=1;d<=half;d++){const nl=[];for(const x of layer)for(const m of MOVE_NAMES){if(x.p.length&&x.p[x.p.length-1][0]===m[0])continue;const s=apply(x.s,m);const key=keyOf(s);if(T.has(key))continue;const y={s,p:x.p.concat([m]),pre:x.pre};T.set(key,y);nl.push(y)}layer=nl}
 let best=null;const lim=depth-half;
 cands.forEach((c,ci)=>{ // von c rückwärts bis lim Züge, Treffer in T
  const dfs=(s,path,d)=>{const hit=T.get(keyOf(s));if(hit){const tot=hit.p.length+path.length;const v=c.ll-1.1*tot;if(!best||v>best.v)best={v,first:hit.p,second:path.slice().reverse().map(inv).reverse(),c,pre:hit.pre}}
   if(d===lim)return;for(const m of MOVE_NAMES){if(path.length&&path[path.length-1][0]===m[0])continue;path.push(m);dfs(apply(s,inv(m)),path,d+1);path.pop()}};
  dfs(c.s,[],0);if(progress&&ci%20===0)progress('moves',0.8+0.2*ci/cands.length)});
 return best}
function solveBidirectional(reads,scramble,opt,progress){
 const n=reads.length;const QMIN=opt.qmin||0.55;const ok=k=>{const rd=reads[k];return rd&&rd.cells&&rd.q>=QMIN&&rd.cells.filter(c=>c>=0).length>=6};
 const k0=opt.k0!=null?opt.k0:0;
 // Verbindungsstelle: Ende der ersten großen Lücke nach k0 (Kreuz ist meist verdeckt)
 let kJoin=k0,run=0,gapEnd=-1;for(let k=k0;k<n;k++){if(!ok(k))run++;else{if(run>=4&&gapEnd<0)gapEnd=k;run=0}}if(gapEnd>0)kJoin=gapEnd;kJoin=Math.min(kJoin,n-2);
 const cands=backBeam(reads,n-1,kJoin,opt,progress);
 const start=applySeq(solved(),scramble);const ORI=['','y','y2',"y'",'x','x y','x y2',"x y'",'x2','x2 y','x2 y2',"x2 y'","x'","x' y","x' y2","x' y'",'z','z y','z y2',"z y'","z'","z' y","z' y2","z' y'"];
 const WT=opt.wt||0.55;const oscore=o=>{const st=o?applySeq(start,o):start;let v=0;for(let k=0;k<=Math.min(k0,n-1);k++)if(ok(k))v+=Math.max(-6,obsScoreU(st,{cells:reads[k].cells}));return v};
 const starts=ORI.map(o=>({s:o?applySeq(start,o):start,pre:o,v:oscore(o)})).sort((a,b)=>b.v-a.v).slice(0,opt.nOri||4);
 let J=null;for(const d of [6,8,9]){J=joinToStart(starts,cands.slice(0,d>8?40:(d>6?150:400)),d,progress);if(J)break}
 if(!J)return {ok:false,kJoin,cands};
 // Zeiten: Verbindungszüge gleichmäßig zwischen k0 und kJoin verteilen
 const mid=J.first.concat(J.second);const span=Math.max(1,kJoin-k0);
 const mv=mid.map((m,i)=>({m,k:Math.min(kJoin,k0+Math.floor((i+1)*span/(mid.length+1)))})).concat(J.c.mv);
 return {ok:true,mv,ori:J.pre,kJoin,start}}

const API={solveBidirectional,backBeam,roundTrack,agreement,solveReads,statesAtFrames,facePat,FACECLS,Tracker,finishRun,beamReadings,reconstruct,apply,applySeq,solved,isSolved,invSeq,MOVES,FACES,COLS,classify,estimateSp,segment,merge,setAlgs:a=>{ALGS=a},facelets:s=>[...s].map(v=>COLS[v]).join('')};
if(typeof module!=='undefined')module.exports=API;else root.ReconEngine=API;
if(typeof self!=='undefined'&&typeof window==='undefined'&&typeof importScripts==='function'){
 let TR=null,times=[],t0=0;
 self.onmessage=e=>{const d=e.data;try{
  if(d.cmd==='prepare'){TR=new Tracker(d.w,d.h,d.opt||{});times=[];t0=Date.now();const f=TR.prepare(d.samples.map(b=>new Uint8ClampedArray(b)),new Uint8ClampedArray(d.end));self.postMessage({type:'prepared',face:!!f,logo:!!TR.logo,sp:TR.sp})}
  else if(d.cmd==='frame'){const out=TR.frame(new Uint8ClampedArray(d.px),d.t);times.push(d.t);const b=out[0];self.postMessage({type:'frame',i:d.i,q:b?b.q:0})}
  else if(d.cmd==='finish'){const r=finishRun(TR,times,d.scramble,d.opt||{},(ph,p)=>self.postMessage({type:'progress',ph,p}));r.ms=Date.now()-t0;self.postMessage({type:'done',r})}
 }catch(err){self.postMessage({type:'error',msg:String(err&&err.stack||err)})}}}
})(typeof self!=='undefined'?self:this);
