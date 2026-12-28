// node t20.js <engine> <model> <video-basename> [mitScramble=1]  -> Vergleich mit bekannter Lösung
const fs=require('fs');const [eng,model,name,ws]=process.argv.slice(2);
const K=require('/home/claude/ml2/kimodel.js');K.setModel(JSON.parse(fs.readFileSync(model)).det?JSON.parse(fs.readFileSync(model)):{det:JSON.parse(fs.readFileSync(model))});globalThis.KI=K;
const E=require('./'+eng);const GT=JSON.parse(fs.readFileSync(name+'.json'));
const buf=fs.readFileSync(name+'.raw');const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
const F=i=>new Uint8ClampedArray(buf.buffer,buf.byteOffset+12+i*w*h*4,w*h*4);const T=new E.Tracker(w,h);const s=[];for(let i=0;i<n;i+=4)s.push(F(i));
T.prepare(s,F(n-1));const times=[];for(let i=0;i<n;i++){T.frame(F(i),i/10);times.push(i/10)}
const r=E.finishRun(T,times,ws==='0'?'':GT.scramble,{},()=>{});
const a=r.moves.map(m=>m.m),b=GT.solution.split(' ');
const L=Array.from({length:a.length+1},()=>new Array(b.length+1).fill(0));for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)L[i][j]=a[i-1]===b[j-1]?L[i-1][j-1]+1:Math.max(L[i-1][j],L[i][j-1]);
console.log(JSON.stringify({fit:+(r.fit||0).toFixed(2),video:name.split('/').pop(),el:Math.round(GT.el),cov:+(r.coverage||0).toFixed(2),solved:!!r.solvedOk,richtig:L[a.length][b.length],soll:b.length,ist:a.length,exakt:a.join(' ')===b.join(' ')}));
