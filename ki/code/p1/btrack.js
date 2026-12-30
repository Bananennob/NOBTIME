// Phase 1: Hintergrund-Median (jeder 3. Frame) -> Zelle "ruhender Hintergrund", wenn Farbe ~ Median. Strafe je Kandidat: bgw * Anteil Hintergrundzellen * 9.
// Optional Oben-Kandidaten (utrack) mit up:1. Env W JSON {bgw, bt, up, need, bon}
const fs=require('fs');const O=Object.assign({bgw:0.6,bt:22,up:0,K:30},process.env.W?JSON.parse(process.env.W):{});
if(O.up){process.env.W=JSON.stringify(Object.assign({},O))}const U=require('./utrack.js');
function track(Bs,D){const v=process.env.VID;const buf=fs.readFileSync('/home/claude/nv/'+v+'.raw');const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
 const F=k=>new Uint8Array(buf.buffer,buf.byteOffset+12+k*w*h*4,w*h*4);const W2=w>>1,H2=h>>1;const ks=[];for(let k=0;k<n;k+=3)ks.push(k);
 const med=new Uint8Array(W2*H2*3);const tmp=new Uint8Array(ks.length);const fr=ks.map(F);
 for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){const i=((2*y)*w+2*x)*4;for(let c=0;c<3;c++){for(let t=0;t<fr.length;t++)tmp[t]=fr[t][i+c];const s=Array.from(tmp).sort((a,b)=>a-b);med[(y*W2+x)*3+c]=s[s.length>>1]}}
 function bgcell(px,x,y,r){let nb=0,m=0;for(let dy=-r;dy<=r;dy+=2)for(let dx=-r;dx<=r;dx+=2){const X=Math.round((x+dx)/2),Y=Math.round((y+dy)/2);m++;if(X<0||Y<0||X>=W2||Y>=H2){nb++;continue}const i=((2*Y)*w+2*X)*4,j=(Y*W2+X)*3;const px0=px;
   if(Math.abs(px0[i]-med[j])<O.bt&&Math.abs(px0[i+1]-med[j+1])<O.bt&&Math.abs(px0[i+2]-med[j+2])<O.bt)nb++}return nb/m>0.6}
 const C={};let pen=0;
 Bs.forEach((B,f)=>{if(!B)return;const px=F(f);let cs=G3.cands(B);if(O.up){const ex=[];for(const d of cs.slice(0,O.K))for(const u of U.upCands(d,B,px,w,h))ex.push(u);cs=cs.concat(ex)}
  for(const d of cs){let nb=0;for(const i of [-1,0,1])for(const j of [-1,0,1])if(bgcell(px,d.c[0]+i*d.u[0]+j*d.v[0],d.c[1]+i*d.u[1]+j*d.v[1],Math.max(2,Math.round(0.2*d.s))))nb++;d.nbg=nb;d.n=d.n-O.bgw*nb}C[f]=cs});
 const path=G3.viterbi(C);const res={};let nbgsel=0;for(const f in path){const d=path[f];if(d.nbg>=5)nbgsel++;res[f]={c:d.c,u:d.u,v:d.v,s:d.s,n:d.n,nbg:d.nbg,up:!!d.up,pts:G3.points(d,[0,0]).map(p=>({f:p.f,x:p.x,y:p.y}))}}
 console.error('Hintergrund-Gitter gewählt',nbgsel);return res}
module.exports={track};
