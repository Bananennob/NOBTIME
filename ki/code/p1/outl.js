// node outl.js in.json out.json : Ausreißer-Frames (Mitte springt weg, Nachbarn einig) durch Interpolation der Nachbarn ersetzen, als pred markieren.
// Env TH (Sprung in Stickern, Standard 1), AG (Nachbarn einig, Sticker je Frame Abstand, Standard 0.6), SZ (Größensprung Faktor, Standard 1.35)
const fs=require('fs');const [a,b]=process.argv.slice(2);const T=JSON.parse(fs.readFileSync(a));
module.exports=function outl(T,o){o=o||{};const TH=o.TH||1,AG=o.AG||0.6,SZ=o.SZ||1.35;const fs_=Object.keys(T).map(Number).sort((x,y)=>x-y);const out=Object.assign({},T);let n=0;
 for(let t=1;t<fs_.length-1;t++){const f=fs_[t],p=fs_[t-1],q=fs_[t+1];const A=T[p],B=T[q],C=T[f];if(q-p>4)continue;const s=Math.min(A.s,B.s);
  const ag=Math.hypot(A.c[0]-B.c[0],A.c[1]-B.c[1])/s;if(ag>AG*(q-p))continue;const k=(f-p)/(q-p);const L=(x,y)=>x+(y-x)*k;
  const ic=[L(A.c[0],B.c[0]),L(A.c[1],B.c[1])];const dv=Math.hypot(C.c[0]-ic[0],C.c[1]-ic[1])/s;const sz=Math.max(C.s/Math.sqrt(A.s*B.s),Math.sqrt(A.s*B.s)/C.s);
  if(dv<TH&&sz<SZ)continue;
  // Achsen: die von A nehmen (gleiche Nummerierung wie Vorgänger)
  const d=[ic[0]-A.c[0],ic[1]-A.c[1]];const pts=(A.pts||[]).map(P=>({f:P.f,x:P.x+d[0],y:P.y+d[1],c:null}));
  out[f]={c:ic,u:A.u,v:A.v,s:L(A.s,B.s),n:0,err:0,pts,pred:1};n++}
 return {T:out,n}};
if(require.main===module){const r=module.exports(T,{TH:+process.env.TH||1,AG:+process.env.AG||0.6,SZ:+process.env.SZ||1.35});fs.writeFileSync(b,JSON.stringify(r.T));console.error('ersetzt',r.n)}
