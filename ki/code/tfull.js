// node tfull.js engine model video -> ganzer Lauf, Übereinstimmung (fit) und Züge
const fs=require('fs');const [eng,model,v]=process.argv.slice(2);const K=require('/home/claude/ml2/kimodel.js');
const M=JSON.parse(fs.readFileSync(model));K.setModel(M.det?M:{det:M});globalThis.KI=K;const E=require(eng);
const buf=fs.readFileSync(`/home/claude/nv/${v}.raw`);const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
const F=i=>new Uint8ClampedArray(buf.buffer,buf.byteOffset+12+i*w*h*4,w*h*4);const T=new E.Tracker(w,h);const s=[];for(let i=0;i<n;i+=4)s.push(F(i));
const t0=Date.now();const e=T.prepare(s,F(n-1));const times=[];for(let i=0;i<n;i++){T.frame(F(i),i/10);times.push(i/10)}
const r=E.finishRun(T,times,'',{},()=>{});
console.log(JSON.stringify({v,model:model.split('/').pop(),end:e?[e.cx|0,e.cy|0,+e.sp.toFixed(1)]:null,fit:+(r.fit||0).toFixed(2),cov:+(r.coverage||0).toFixed(2),solved:!!r.solvedOk,n:(r.moves||[]).length,scr:r.scramble||'',s:Math.round((Date.now()-t0)/1000)}))
