// node t12.js engine vid  -> Lage-Genauigkeit gegen echte Daten
const fs=require('fs');const [eng,vid,model]=process.argv.slice(2);const K=require('/home/claude/ml2/kimodel.js');
if(model){K.setModel({det:JSON.parse(fs.readFileSync(model))});globalThis.KI=K}
const E=require('./'+eng);const buf=fs.readFileSync(`h${vid}.raw`);const w=432,h=768,n=buf.readUInt32LE(8);const F=i=>buf.subarray(12+i*w*h*4,12+(i+1)*w*h*4);
const GT=JSON.parse(fs.readFileSync(`/home/claude/ml2/fr${vid}.json`)).gt;
const T=new E.Tracker(w,h);const s=[];for(let i=0;i<n;i+=4)s.push(F(i));T.prepare(s,F(n-1));const t0=Date.now();for(let i=0;i<n;i++)T.frame(F(i),i/10);const ms=Date.now()-t0;
const path=T.finish();let ok=0,tot=0,line='';
for(let k=0;k<n;k++){const g=GT[k];if(!g||g[6]<0.6){line+=' ';continue}const p=path[k];tot++;const sp=(Math.hypot(g[2],g[3])+Math.hypot(g[4],g[5]))/2;const good=p&&Math.hypot(p.cx-g[0],p.cy-g[1])<0.6*sp;ok+=good;line+=good?'#':'.'}
console.log(`${eng} ${model||'ohne KI'} video${vid}: ${ok}/${tot} Frames auf dem Würfel (${Math.round(ok/tot*100)}%), ${(ms/n)|0} ms/Frame`);console.log(line);
