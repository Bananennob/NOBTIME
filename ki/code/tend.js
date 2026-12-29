// node tend.js engine [model]: Endlage (gelöste Seite) für t1,t2,t3
const fs=require('fs');const [eng,model]=process.argv.slice(2);const K=require('/home/claude/ml2/kimodel.js');
K.setModel({det:JSON.parse(fs.readFileSync(model||'/home/claude/ml2/dall.json'))});globalThis.KI=K;
const E=require(eng);
for(const v of ['t1','t2','t3']){const buf=fs.readFileSync(`/home/claude/nv/${v}.raw`);const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
 const F=i=>new Uint8ClampedArray(buf.buffer,buf.byteOffset+12+i*w*h*4,w*h*4);const T=new E.Tracker(w,h);const s=[];for(let i=0;i<n;i+=4)s.push(F(i));
 const t0=Date.now();const f=T.prepare(s,F(n-1));console.log(v,f?JSON.stringify({cx:Math.round(f.cx),cy:Math.round(f.cy),sp:+f.sp.toFixed(1),a:+(f.a*180/Math.PI).toFixed(0)}):'keine',(Date.now()-t0)+'ms')}
