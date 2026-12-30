// node ftq.js <v> out.json : G3.fuse (App-Version, Viertelauflösung) auf gespeicherten Flecken + Engine-Pfad ct_<v>.json. Env FO (JSON) überschreibt Fusions-Optionen, CT=Datei
const QS=+(process.env.QS||4);require('/home/claude/nobtime/ki/code/grid3.js');if(process.env.OPT)Object.assign(G3.opt,JSON.parse(process.env.OPT));const fs=require('fs');const [v,of]=process.argv.slice(2);
const D=JSON.parse(fs.readFileSync('/home/claude/p1/blobs_'+v+'.json'));const CT=JSON.parse(fs.readFileSync(process.env.CT||'/home/claude/p1/ct_'+v+'.json'));
const buf=fs.readFileSync('/home/claude/nv/'+v+'.raw');const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
const F=[];let W,H;for(let k=0;k<n;k++){const r=G3.quarter(new Uint8Array(buf.buffer,buf.byteOffset+12+k*w*h*4,w*h*4),w,h,QS);F.push(r.q);W=r.W;H=r.H}
const t0=Date.now();const T=G3.fuse(D.Bs,CT.path,{w:W,h:H,s:QS,F},process.env.FO?JSON.parse(process.env.FO):{});console.error(v,'fuse ms',Date.now()-t0);fs.writeFileSync(of,JSON.stringify(T));
