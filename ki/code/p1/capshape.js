// node capshape.js <v> : Form der weißen Logo-Kappe am Engine-Logo (ct_<v>.json) je Frame: Achsenverhältnis (klein/groß), Fläche/sp^2,
// und Abstand Engine-Logo zur Label-Mitte (Sticker). Zeigt, ob verkürzte Kappe = Logo auf der Nachbarseite.
const fs=require('fs');const v=process.argv[2];const S=2;
const CT=JSON.parse(fs.readFileSync(process.env.CT||'/home/claude/p1/ct_'+v+'.json'));
const L={};try{for(const f of JSON.parse(fs.readFileSync('/home/claude/nobtime/ki/labels/cube3_'+v+'.json')).frames)if(f.top_ok)L[f.frame]=f}catch(e){}
const buf=fs.readFileSync('/home/claude/nv/'+v+'.raw');const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
const px=k=>new Uint8Array(buf.buffer,buf.byteOffset+12+k*w*h*4,w*h*4);
function shape(k,ep){const P=px(k);const sp=ep.sp,R=Math.round(0.9*sp);const cx=Math.round(ep.cx),cy=Math.round(ep.cy);
 const cl=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return 0;const i=(y*w+x)*4,r=P[i],g=P[i+1],b=P[i+2];const mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(b>140&&b-r>50&&b-g>15&&r<170)return 1;if(mx>150&&mx-mn<0.3*mx)return 2;return 0};
 // Flutfüllung ab dem nächsten Kappen-Pixel nahe der Mitte
 let sx=-1,sy=-1,bd=1e9;for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)if(cl(cx+x,cy+y)&&x*x+y*y<bd){bd=x*x+y*y;sx=cx+x;sy=cy+y}
 if(sx<0)return null;const seen=new Set([sy*w+sx]);const st=[[sx,sy]];let m=0,mx=0,my=0,mxx=0,myy=0,mxy=0,edge=0;
 while(st.length){const [x,y]=st.pop();if((x-cx)**2+(y-cy)**2>R*R){edge=1;continue}m++;mx+=x;my+=y;mxx+=x*x;myy+=y*y;mxy+=x*y;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,id=Y*w+X;if(seen.has(id))continue;seen.add(id);if(cl(X,Y))st.push([X,Y])}}
 mx/=m;my/=m;const a=mxx/m-mx*mx,b=myy/m-my*my,c=mxy/m-mx*my;const t=(a+b)/2,d=Math.sqrt(((a-b)/2)**2+c*c);const l1=t+d,l2=Math.max(0,t-d);
 return {ar:+Math.sqrt(l2/l1).toFixed(2),area:+(m/(sp*sp)).toFixed(2),edge,ang:+(Math.atan2(l1-a,c)*180/Math.PI).toFixed(0)}}
const rows=[];for(let k=0;k<n;k++){const ep=CT.path[k];if(!ep||(ep.lv||0)<0.4)continue;const s=shape(k,ep);const lb=L[k];
 const d=lb?+(Math.hypot(ep.cx-lb.c[0],ep.cy-lb.c[1])/lb.sp).toFixed(2):'';rows.push([k,ep.lv.toFixed(2),s?s.ar:'-',s?s.area:'-',s?s.edge:'-',d].join(' '))}
console.log('frame lv ar area edge dLabel');console.log(rows.join('\n'))
