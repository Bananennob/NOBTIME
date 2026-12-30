// Phase 1: grid3-Kandidaten unverändert + je Kandidat die Nachbarseite "oben im Bild" (3 Sticker entlang der Achse mit stärkstem -y), gezählt über Flecken ODER weiße Pixel.
// Env W: {need:7, bon:0.5, wth:0.5, sz:1}
const fs=require('fs');const O=Object.assign({need:7,bon:0.5,wth:0.5,sz:1,K:30},process.env.W?JSON.parse(process.env.W):{});
function mk(v){const buf=fs.readFileSync('/home/claude/nv/'+v+'.raw');const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4);return {w,h,F:k=>new Uint8Array(buf.buffer,buf.byteOffset+12+k*w*h*4,w*h*4)}}
function white(px,w,h,x,y,r){let n=0,m=0;for(let dy=-r;dy<=r;dy+=2)for(let dx=-r;dx<=r;dx+=2){const X=Math.round(x+dx),Y=Math.round(y+dy);m++;if(X<0||Y<0||X>=w||Y>=h)continue;const i=(Y*w+X)*4;const R=px[i],G=px[i+1],B=px[i+2];const mx=Math.max(R,G,B),mn=Math.min(R,G,B);if(mx>150&&(mx-mn)<0.28*mx)n++}return n/m}
function upCands(d,B,px,w,h){const ax=[[d.u,1],[d.u,-1],[d.v,1],[d.v,-1]].map(([e,s])=>[e[0]*s,e[1]*s]);const e=ax.sort((a,b)=>a[1]-b[1])[0];if(e[1]>-0.5*Math.hypot(...e))return [];
 const res=[];for(const k of (O.sz?[1,0.8,0.65]:[1])){// Oberseite oft perspektivisch verkürzt: Schritt entlang e kleiner
  const ee=[e[0]*k,e[1]*k];const o=[Math.abs(ee[0]-e[0])<1e-9?d.u:d.u,d.v];const c=[d.c[0]+1.5*e[0]+1.5*ee[0],d.c[1]+1.5*e[1]+1.5*ee[1]];
  const isU=Math.abs(e[0]*d.u[0]+e[1]*d.u[1])>Math.abs(e[0]*d.v[0]+e[1]*d.v[1]);const s1=isU?(Math.sign(e[0]*d.u[0]+e[1]*d.u[1])):(Math.sign(e[0]*d.v[0]+e[1]*d.v[1]));
  const uu=isU?[d.u[0]*k,d.u[1]*k]:d.u,vv=isU?d.v:[d.v[0]*k,d.v[1]*k];
  let n=0,nb=0;for(const i of [-1,0,1])for(const j of [-1,0,1]){const x=c[0]+i*uu[0]+j*vv[0],y=c[1]+i*uu[1]+j*vv[1];let hit=false;for(const q of B)if(Math.hypot(q.x-x,q.y-y)<0.3*d.s){hit=true;break}
   if(hit){n++;nb++}else if(white(px,w,h,x,y,Math.max(2,Math.round(0.18*d.s)))>O.wth)n++}
  if(n>=O.need)res.push({c,u:uu,v:vv,s:Math.sqrt(Math.hypot(...uu)*Math.hypot(...vv)),n:Math.min(9,d.n+O.bon),err:d.err,out:d.out||0,up:true,nb,nn:n})}
 return res}
function track(Bs,D){const v=process.env.VID;const {w,h,F}=mk(v);const C={};
 Bs.forEach((B,f)=>{if(!B)return;const px=F(f);const base=G3.cands(B);const extra=[];for(const d of base.slice(0,O.K))for(const u of upCands(d,B,px,w,h))extra.push(u);C[f]=base.concat(extra)});
 const path=G3.viterbi(C);const res={};let nu=0;for(const f in path){const d=path[f];if(d.up)nu++;res[f]={c:d.c,u:d.u,v:d.v,s:d.s,n:d.n,up:!!d.up,pts:G3.points(d,[0,0]).map(p=>({f:p.f,x:p.x,y:p.y}))}}
 console.error('oben-Kandidat gewählt',nu);return res}
module.exports={track,upCands};
