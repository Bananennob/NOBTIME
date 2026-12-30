// Trennt Weiß-Scheibe+Ring die Kappe (Label-Mitte) von weißen Nachbarstickern? s1 Frames 68-127
const fs=require('fs');const v=process.argv[2]||'s1';const buf=fs.readFileSync('/home/claude/nv/'+v+'.raw');const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4);
const isW=(P,x,y)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=w||y>=h)return 0;const i=(y*w+x)*4,R=P[i],G=P[i+1],B=P[i+2],mx=Math.max(R,G,B),mn=Math.min(R,G,B);return mx>150&&mx-mn<0.3*mx?1:0};
function feat(P,c,s,ang){let wi=0,ni=0,wr=0,nr=0;for(let r=0;r<=0.62*s;r+=1)for(let a=0;a<64;a++){const t=a/64*2*Math.PI,x=c[0]+r*Math.cos(t),y=c[1]+r*Math.sin(t);if(r<=0.28*s){ni++;wi+=isW(P,x,y)}else if(r>=0.42*s){nr++;wr+=isW(P,x,y)}}return [wi/ni,wr/nr]}
const C=[],N=[];for(const f of JSON.parse(fs.readFileSync('/home/claude/nobtime/ki/labels/cube3_'+v+'.json')).frames){if(!f.top_ok||f.frame<+(process.env.F0||68))continue;const P=new Uint8Array(buf.buffer,buf.byteOffset+12+f.frame*w*h*4,w*h*4);
 C.push([f.frame,...feat(P,f.c,f.sp)]);const U=f.pts.filter(p=>p[0]==='U');for(const p of U){if(Math.hypot(p[1]-f.c[0],p[2]-f.c[1])<0.3*f.sp)continue;const ft=feat(P,[p[1],p[2]],f.sp);if(ft[0]>0.8)N.push([f.frame,...ft])}}
console.log('Kappe (inner, ring):',C.map(c=>c[0]+':'+c[1].toFixed(2)+'/'+c[2].toFixed(2)).join(' '));console.log('weiße Nachbarn:',N.map(c=>c[0]+':'+c[1].toFixed(2)+'/'+c[2].toFixed(2)).join(' '))
