// node mkblobs.js <video> : Flecken je Frame wie in der App (Palette aus 24 Proben) -> blobs_<v>.json
require('/home/claude/nobtime/ki/code/grid3.js');const fs=require('fs');const v=process.argv[2];
const buf=fs.readFileSync('/home/claude/nv/'+v+'.raw');const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
const get=k=>new Uint8ClampedArray(buf.buffer,buf.byteOffset+12+k*w*h*4,w*h*4);
const ks=[...Array(24).keys()].map(i=>Math.floor(n*(i+0.5)/24));const C=G3.palette(ks.map(get),w,h);
const Bs=[];for(let k=0;k<n;k++)Bs.push(G3.blobs(get(k),w,h,C));fs.writeFileSync('blobs_'+v+'.json',JSON.stringify({w,h,n,C,Bs}));console.error(v,'ok',n);
