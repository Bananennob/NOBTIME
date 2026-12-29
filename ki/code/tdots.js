// node code/tdots.js <video> out_reads.json [model]: ganzer App-Lauf (wie index.html: 24 Proben, cal, 10 fps) mit Punkten je Sticker (grid3.js in der Engine);
// schreibt die Punkte im Format für tstick.js ({frame:{pts:[{f,x,y,c}]}}) und eine Zeile mit fit/Zügen/Zeit.
const fs=require('fs');const [v,of,model]=process.argv.slice(2);const D='/home/claude/nobtime/ki/code/';
require(D+'grid3.js');const K=require(D+'kimodel.js');const M=JSON.parse(fs.readFileSync(model||'/home/claude/nobtime/ki/models/det_real_v1.json'));K.setModel(M.det?M:{det:M});globalThis.KI=K;const E=require(D+'recon-engine3.js');
const buf=fs.readFileSync(`/home/claude/nv/${v}.raw`);const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
const F=i=>new Uint8ClampedArray(buf.buffer,buf.byteOffset+12+i*w*h*4,w*h*4);
const T=new E.Tracker(w,h,Object.assign({cal:true},process.env.OPT?JSON.parse(process.env.OPT):{}));const s=[];for(let i=0;i<24;i++)s.push(F(Math.min(n-1,Math.floor(n*(i+0.5)/24))));
const t0=Date.now();T.prepare(s,F(n-1));const times=[];let tf=0;for(let i=0;i<n;i++){T.frame(F(i),i/10);times.push(i/10)}const t1=Date.now();
const r=E.finishRun(T,times,process.env.SCR||'',{},()=>{});const o={};let np=0;
r.track.forEach((e,i)=>{if(e.pts){o[i]={pts:e.pts.map(p=>({f:p[2]?'U':'S',x:p[0],y:p[1],c:p[3]}))};np++}});fs.writeFileSync(of,JSON.stringify(o));
console.log(JSON.stringify({v,frames_mit_punkten:np,n,fit:+(r.fit||0).toFixed(2),solved:!!r.solvedOk,zuege:(r.moves||[]).length,ms_frame:Math.round((t1-t0)/n),s:Math.round((Date.now()-t0)/1000)}))
