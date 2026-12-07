// Synthetisches Kamera-Video: echter 3D-Würfel, Drehungen, Zwischenstellungen, Hände
const src=require('fs').readFileSync('/home/claude/patch2/cam3.js','utf8');
const a=src.indexOf('const CV3=(()=>{'),b=src.indexOf('CV3.setSlots(CE.SLOT);');
const {CV3,CE}=new Function(src.slice(a,b)+';return{CV3,CE}')();
const scr="D' L B D' B' D B D B2 L' B D B D' B' L D B D' B' L' B D' B' D' B D B' R D R' D' R D2 R' D' F D' F' D L D L' D' F2 U R U2 L' F";
const sol="z2 F' R D2 L' D' F2 U R U' R' y' U' R U R' y' U R U2 R' U R U' R' y' R U' R' U R U R' F R U R' U' F' R U R' U' R' F R2 U' R' U' R U R' F' U".split(' ');
const tps=+process.argv[2]||5,fps=30,W=640,H=480;
const N6=CV3.NRM,FL='URFDLB';
let S=CE.run(CE.SOLVED,scr);let Qc=[1,0,0,0];// cube->holder
const frames=[];
function frame(t,anim){// anim: {axis,layers,deg} im Würfel-Rahmen
 const wob=CV3.qn(CV3.qm(CV3.qa(0,1,0,8*Math.sin(t/900)),CV3.qa(1,0,0,4*Math.sin(t/700))));
 const q=CV3.qn(CV3.qm(CV3.qm(CV3.qa(1,0,0,28),wob),CV3.qm(CV3.qa(0,1,0,180),Qc)));
 const s=66,cx=W/2+10*Math.sin(t/1100),cy=H/2+30;
 const polys=[];
 for(let i=0;i<54;i++){const sl=CE.SL[i];let p=sl.p,n=sl.n;const rotv=v=>{if(!anim||!anim.layers.includes(p[anim.axis]))return v;const r=anim.deg*Math.PI/180,c=Math.cos(r),sn=Math.sin(r),[x,y,z]=v;return anim.axis==0?[x,y*c-z*sn,y*sn+z*c]:anim.axis==1?[z*sn+x*c,y,z*c-x*sn]:[x*c-y*sn,x*sn+y*c,z]};
  const nn=CV3.qr(q,rotv(n));if(nn[2]<.05)continue;const a2=n.findIndex(v=>v);const t1=[0,0,0],t2=[0,0,0];t1[(a2+1)%3]=1;t2[(a2+2)%3]=1;
  const pts=[[-.49,-.49],[.49,-.49],[.49,.49],[-.49,.49]].map(([u,w])=>{const v=[p[0]+n[0]*.5+t1[0]*u+t2[0]*w,p[1]+n[1]*.5+t1[1]*u+t2[1]*w,p[2]+n[2]*.5+t1[2]*u+t2[2]*w];const r=CV3.qr(q,rotv(v));return[cx+s*r[0],cy-s*r[1],r[2]]});
  polys.push({c:S[i],d:pts.reduce((a,p)=>a+p[2],0)/4,pts:pts.map(p=>[+p[0].toFixed(1),+p[1].toFixed(1)]),l:nn[1]*.3+nn[2]*.7})}
 polys.sort((a,b)=>a.d-b.d);frames.push({polys,cx,cy,s,st:Array.from(S).join(''),q});}
let t=0;for(let i=0;i<fps*8;i++){frame(t,null);t+=1000/fps}
const MV={R:[0,[1],-1],L:[0,[-1],1],U:[1,[1],-1],D:[1,[-1],1],F:[2,[1],-1],B:[2,[-1],1]};
const truth=[];
for(const m of sol){const n=Math.round(fps/tps);
 if(/[xyz]/.test(m[0])){const ax={x:[1,0,0],y:[0,1,0],z:[0,0,1]}[m[0]];const deg=(m[1]=='2'?180:90)*(m[1]=="'"?1:-1);const Q0=Qc;for(let k=1;k<=n;k++){Qc=CV3.qn(CV3.qm(CV3.qa(...ax,deg*k/n),Q0));frame(t,null);t+=1000/fps}continue}
 // Holder-Zug -> Würfel-Zug
 const dh=N6[FL.indexOf(m[0])];let cf=0,bv=-9;N6.forEach((nn,i)=>{const r=CV3.qr(Qc,nn);const d=r[0]*dh[0]+r[1]*dh[1]+r[2]*dh[2];if(d>bv){bv=d;cf=i}});const cm=FL[cf]+m.slice(1);truth.push(cm);
 const d=MV[cm[0]];const deg=d[2]*90*(cm[1]=='2'?2:1)*(cm[1]=="'"?-1:1);
 const turnF=Math.max(2,Math.round(n*.45));for(let k=1;k<=n;k++){if(k<turnF)frame(t,{axis:d[0],layers:d[1],deg:deg*k/turnF});else{if(k==turnF)S=CE.run(S,cm);frame(t,null)}t+=1000/fps}}
for(let i=0;i<fps*2;i++){frame(t,null);t+=1000/fps}
require('fs').writeFileSync('fv3/frames.json',JSON.stringify({scr,frames,truth}));console.log(frames.length,CE.solvedQ(S),truth.join(' '))
