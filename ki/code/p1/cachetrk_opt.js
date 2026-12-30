// node code/cachetrk.js <video> out.json: App-Lauf bis vor die Zugsuche (24 Proben, cal, wie tdots.js); speichert Gitter-Pfad (TR.finish) und grid3-Verfolgung (G3.track).
// Danach Zugsuche schnell mit code/tmoves.js auf dem Zwischenstand.
const fs=require('fs');const [v,of,model]=process.argv.slice(2);const D='/home/claude/nobtime/ki/code/';
require(D+'grid3.js');const K=require(D+'kimodel.js');const M=JSON.parse(fs.readFileSync(model||'/home/claude/nobtime/ki/models/det_real_v1.json'));K.setModel(M.det?M:{det:M});globalThis.KI=K;const E=require(D+'recon-engine3.js');
const buf=fs.readFileSync(`/home/claude/nv/${v}.raw`);const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
const F=i=>new Uint8ClampedArray(buf.buffer,buf.byteOffset+12+i*w*h*4,w*h*4);
const T=new E.Tracker(w,h,Object.assign({cal:true,keepCm:true},process.env.OPT?JSON.parse(process.env.OPT):{}));const s=[];for(let i=0;i<24;i++)s.push(F(Math.min(n-1,Math.floor(n*(i+0.5)/24))));
const t0=Date.now();T.prepare(s,F(n-1));for(let i=0;i<n;i++)T.frame(F(i),i/10);
const path=T.finish();const G=G3.track(T.g3B);
const cmb=Buffer.alloc(T.cms.length*T.cms[0].length);T.cms.forEach((c,i)=>Buffer.from(c.buffer).copy(cmb,i*c.length));fs.writeFileSync(of.replace('.json','.cm'),cmb);
fs.writeFileSync(of,JSON.stringify({v,n,w,h,end:T.end||null,logo:!!T.logo,path,g3:G}));console.error(v,'fertig',Math.round((Date.now()-t0)/1000),'s')
