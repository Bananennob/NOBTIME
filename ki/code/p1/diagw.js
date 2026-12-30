const fs=require('fs');const v=process.argv[2];const buf=fs.readFileSync('/home/claude/nv/'+v+'.raw');const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4);
const F=k=>new Uint8Array(buf.buffer,buf.byteOffset+12+k*w*h*4,w*h*4);const L=JSON.parse(fs.readFileSync('/home/claude/nobtime/ki/labels/cube3_'+v+'.json')).frames;
function white(px,x,y,r){let n=0,m=0;for(let dy=-r;dy<=r;dy+=2)for(let dx=-r;dx<=r;dx+=2){const X=Math.round(x+dx),Y=Math.round(y+dy);if(X<0||Y<0||X>=w||Y>=h){m++;continue}const i=(Y*w+X)*4;const R=px[i],G=px[i+1],B=px[i+2];const mx=Math.max(R,G,B),mn=Math.min(R,G,B);m++;if(mx>150&&(mx-mn)<0.28*mx)n++}return n/m}
const o=[];for(const f of L){if(!f.top_ok)continue;const px=F(f.frame);const U=f.pts.filter(p=>p[0]==='U');const r=Math.round(0.2*f.sp);
 o.push(f.frame+':'+white(px,f.c[0],f.c[1],r).toFixed(1)+'/'+U.map(p=>white(px,p[1],p[2],r).toFixed(1)).join(','))}
console.log(o.join('  '))
