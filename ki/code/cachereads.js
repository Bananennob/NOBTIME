// node cachereads.js engine model video out.json -> Lesungen je Frame speichern (für schnelle Suche-Tests)
const fs=require('fs');const [eng,model,v,out]=process.argv.slice(2);const K=require('/home/claude/ml2/kimodel.js');
const M=JSON.parse(fs.readFileSync(model));K.setModel(M.det?M:{det:M});globalThis.KI=K;const E=require(eng);
const buf=fs.readFileSync(`/home/claude/nv/${v}.raw`);const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
const F=i=>new Uint8ClampedArray(buf.buffer,buf.byteOffset+12+i*w*h*4,w*h*4);const T=new E.Tracker(w,h,process.env.OPT?JSON.parse(process.env.OPT):{});const s=[];for(let i=0;i<n;i+=4)s.push(F(i));
T.prepare(s,F(n-1));for(let i=0;i<n;i++)T.frame(F(i),i/10);const path=T.finish();
fs.writeFileSync(out,JSON.stringify(path.map(p=>p?{cells:p.cells,q:p.q,cx:p.cx,cy:p.cy,ux:p.ux,uy:p.uy,vx:p.vx,vy:p.vy,sp:p.sp}:null)))
