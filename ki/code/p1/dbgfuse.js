require('/home/claude/nobtime/ki/code/grid3.js');const fs=require('fs');const v=process.argv[2],fr=process.argv[3].split(',').map(Number);const QS=2;
const D=JSON.parse(fs.readFileSync('/home/claude/p1/blobs_'+v+'.json'));const CT=JSON.parse(fs.readFileSync('/home/claude/p1/ct_'+v+'.json'));
const buf=fs.readFileSync('/home/claude/nv/'+v+'.raw');const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
const F=[];let W,H;for(let k=0;k<n;k++){const r=G3.quarter(new Uint8Array(buf.buffer,buf.byteOffset+12+k*w*h*4,w*h*4),w,h,QS);F.push(r.q);W=r.W;H=r.H}
const Q={w:W,h:H,s:QS,F,dbg:[]};const T=G3.fuse(D.Bs,CT.path,Q,JSON.parse(process.env.FO||'{}'));console.log('dbg',JSON.stringify(Q.dbg));
for(const f of fr)console.log(f,T[f]&&T[f].c.map(x=>x|0),T[f]&&T[f].n,T[f]&&T[f].cap)
