// Phase 1 Versuch: Kandidaten aus grid3 + verschobene Kandidaten (Gitterschritte), Zellen zählen über Flecken ODER weiße Pixel, Bonus weiße Mitte (Logo-Seite).
// Env W: JSON {sh:3, lb:2, wc:1, mode}
const fs=require('fs');const O=Object.assign({sh:3,lb:2,wc:1,wth:0.5},process.env.W?JSON.parse(process.env.W):{});
function track(Bs,D){const v=process.env.VID;const buf=fs.readFileSync('/home/claude/nv/'+v+'.raw');const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4);
 const F=k=>new Uint8Array(buf.buffer,buf.byteOffset+12+k*w*h*4,w*h*4);
 function white(px,x,y,r){let n=0,m=0;for(let dy=-r;dy<=r;dy+=2)for(let dx=-r;dx<=r;dx+=2){const X=Math.round(x+dx),Y=Math.round(y+dy);if(X<0||Y<0||X>=w||Y>=h){m++;continue}const i=(Y*w+X)*4;const R=px[i],G=px[i+1],B=px[i+2];const mx=Math.max(R,G,B),mn=Math.min(R,G,B);m++;if(mx>150&&(mx-mn)<0.28*mx)n++}return n/m}
 const C={};
 Bs.forEach((B,f)=>{if(!B)return;const px=F(f);const base=G3.cands(B);const out=[];
  for(const d of base){const S=O.sh;for(let a=-S;a<=S;a++)for(let b=-S;b<=S;b++){if(Math.abs(a)+Math.abs(b)>S)continue;
    const c=[d.c[0]+a*d.u[0]+b*d.v[0],d.c[1]+a*d.u[1]+b*d.v[1]];if(c[0]<0||c[1]<0||c[0]>=w||c[1]>=h)continue;
    let n=0,nw=0,wc=0;for(const i of [-1,0,1])for(const j of [-1,0,1]){const x=c[0]+i*d.u[0]+j*d.v[0],y=c[1]+i*d.u[1]+j*d.v[1];let hit=false;for(const q of B)if(Math.hypot(q.x-x,q.y-y)<0.3*d.s){hit=true;break}
     const W=white(px,x,y,Math.max(2,Math.round(0.2*d.s)));if(i===0&&j===0)wc=W;if(hit)n++;else if(W>O.wth){n+=O.wc;nw++}}
    out.push({c,u:d.u,v:d.v,s:d.s,n:n+O.lb*(wc>O.wth?1:0)-(O.sp||0)*(Math.abs(a)+Math.abs(b))-(O.needb&&n-nw*O.wc<(O.needb)?9:0),err:d.err,out:d.out,sh:Math.abs(a)+Math.abs(b),wcen:wc})}}
  out.sort((x,y)=>y.n-x.n-0.5*(x.out-y.out));const ded=[];for(const d of out){if(ded.some(e=>Math.hypot(d.c[0]-e.c[0],d.c[1]-e.c[1])<0.3*d.s&&Math.abs(Math.log(d.s/e.s))<0.15))continue;ded.push(d);if(ded.length>=(O.K||40))break}
  C[f]=ded});
 const path=G3.viterbi(C);const res={};for(const f in path){const d=path[f];const pts=G3.points(d,[0,0]).map(p=>({f:p.f,x:p.x,y:p.y}));res[f]={c:d.c,u:d.u,v:d.v,s:d.s,n:d.n,pts,wcen:d.wcen}}return res}
module.exports={track};
