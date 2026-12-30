// node smooth.js in.json out.json : Mitte je Frame gegen Median der Nachbarn (+-K Frames); Sprung > TH Sticker -> Lage verschoben auf Median, pred=true
const fs=require('fs');const [i,o]=process.argv.slice(2);const T=JSON.parse(fs.readFileSync(i));const K=+(process.env.K||3),TH=+(process.env.TH||0.8);
const fr=Object.keys(T).map(Number).sort((a,b)=>a-b);const med=a=>{const s=[...a].sort((x,y)=>x-y);return s[s.length>>1]};const out={};let np=0;
for(const f of fr){const r=T[f];const nb=fr.filter(g=>g!==f&&Math.abs(g-f)<=K);const c=r.c;if(nb.length<2){out[f]=r;continue}
 const mx=med(nb.map(g=>T[g].c[0])),my=med(nb.map(g=>T[g].c[1]));const spread=med(nb.map(g=>Math.hypot(T[g].c[0]-mx,T[g].c[1]-my)))/r.s;
 const e=Math.hypot(c[0]-mx,c[1]-my)/r.s;if(e>TH&&spread<0.5){const dx=mx-c[0],dy=my-c[1];out[f]=Object.assign({},r,{c:[mx,my],pred:true,pts:r.pts.map(p=>Object.assign({},p,{x:p.x+dx,y:p.y+dy}))});np++}else out[f]=r}
fs.writeFileSync(o,JSON.stringify(out));console.error('vorhergesagt',np,'von',fr.length);
