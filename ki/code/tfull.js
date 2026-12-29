// node tfull.js engine model video -> ganzer Lauf, Übereinstimmung (fit) und Züge
const fs=require('fs');const [eng,model,v]=process.argv.slice(2);const K=require('/home/claude/ml2/kimodel.js');
const M=JSON.parse(fs.readFileSync(model));K.setModel(M.det?M:{det:M});globalThis.KI=K;const E=require(eng);
const buf=fs.readFileSync(`/home/claude/nv/${v}.raw`);const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
const F=i=>new Uint8ClampedArray(buf.buffer,buf.byteOffset+12+i*w*h*4,w*h*4);const TH=process.env.TH?JSON.parse(process.env.TH):undefined;const T=new E.Tracker(w,h,Object.assign({th:TH,cal:!!process.env.CAL},process.env.OPT?JSON.parse(process.env.OPT):{}));const s=[];for(let i=0;i<n;i+=4)s.push(F(i));
const t0=Date.now();const e=T.prepare(s,F(n-1));const times=[];for(let i=0;i<n;i++){T.frame(F(i),i/10);times.push(i/10)}
const r=E.finishRun(T,times,process.env.SCR||'',{th:TH},()=>{});
console.log(JSON.stringify({v,model:model.split('/').pop(),end:e?[e.cx|0,e.cy|0,+e.sp.toFixed(1)]:null,fit:+(r.fit||0).toFixed(2),cov:+(r.coverage||0).toFixed(2),solved:!!r.solvedOk,n:(r.moves||[]).length,scr:r.scramble||'',s:Math.round((Date.now()-t0)/1000)}))
const GTF={t3:'gt_t3.json',s1:'gt_s1.json'}[v];if(GTF&&r.states&&r.moves){ // Oberseite je Frame gegen gt (t3, s1)
 const GT=JSON.parse(fs.readFileSync('/home/claude/nobtime/ki/'+GTF)).frames;const COLS='wrgyob';
 let s=Uint8Array.from([...r.states[0]].map(c=>COLS.indexOf(c)));let j=0;const mv=r.moves;let ok=0,ok7=0;const ROTG=[[0,1,2,3,4,5,6,7,8],[6,3,0,7,4,1,8,5,2],[8,7,6,5,4,3,2,1,0],[2,5,8,1,4,7,0,3,6]];
 for(let k=0;k<Math.min(n,GT.length);k++){while(j<mv.length&&Math.round(mv[j].t0*10)<=k){s=E.apply(s,mv[j].m);j++}
  const top=[...Array(9)].map((_,i)=>COLS[s[i]]);let b=0;for(const R of ROTG){let m=0;for(let i=0;i<9;i++)if(top[R[i]]===GT[k].top[i])m++;b=Math.max(b,m)}if(b===9)ok++;if(b>=7)ok7++}
 console.log(JSON.stringify({v,oben_exakt:+(ok/n).toFixed(3),oben_7v9:+(ok7/n).toFixed(3),zuege:mv.map(x=>x.m).join(' ')}))}
