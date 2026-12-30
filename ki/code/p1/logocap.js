// node logocap.js <v> track.json ct.json out.json : Nacht 2 Stunde 3 - Logo-Kappe als Anker. Wo die Engine ein Logo sieht (lv >= lvmin), wird die Würfelmitte
// auf die Mitte der Logo-Kappe gesetzt (weiße Scheibe mit blauem Aufdruck), gesucht im Umkreis rad*s um die Fusions-Mitte, volle Auflösung. Ganzes Gitter wird verschoben.
// Env LO (JSON) überschreibt Optionen.
const fs=require('fs');const [v,tf,cf,of]=process.argv.slice(2);
const o=Object.assign({lvmin:0.4,rad:0.6,nolv:0,rad2:1.3,minp2:0.15,rp:0.3,rw:0.48,st:2,minp:0.04,minw:0.45,wcol:2,wp:6,wi:0.35,rmax:1},process.env.LO?JSON.parse(process.env.LO):{});
const T=JSON.parse(fs.readFileSync(tf)),C=JSON.parse(fs.readFileSync(cf)).path;
const buf=fs.readFileSync('/home/claude/nv/'+v+'.raw');const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4);
const px=f=>new Uint8Array(buf.buffer,buf.byteOffset+12+f*w*h*4,w*h*4);
function cls(R,G,B){const mx=Math.max(R,G,B),mn=Math.min(R,G,B);if(B>140&&B-R>50&&B-G>15&&R<170)return 1; // Aufdruck blau
 if(mx>150&&mx-mn<0.3*mx)return 2; return 0} // 2 weiß, 0 sonst
let nch=0;const info={};
for(const k in T){const f=+k,t=T[k],e=C[f];if(t.pred)continue;const hasL=e&&(e.lv||0)>=o.lvmin;if(!hasL&&!o.nolv)continue;const s=t.s,P=px(f);
 const R=Math.ceil((hasL?o.rad:o.rad2)*s),rw=o.rw*s,rp=o.rp*s;const x0=Math.round(t.c[0]),y0=Math.round(t.c[1]);
 // Klassenkarte im Suchfenster
 const M=Math.ceil(R+rw+1),Wd=2*M+1;const K=new Int8Array(Wd*Wd).fill(-1);
 for(let y=-M;y<=M;y++)for(let x=-M;x<=M;x++){const X=x0+x,Y=y0+y;if(X<0||Y<0||X>=w||Y>=h)continue;const i=(Y*w+X)*4;K[(y+M)*Wd+x+M]=cls(P[i],P[i+1],P[i+2])}
 let best=null;
 for(let cy=-R;cy<=R;cy+=o.st)for(let cx=-R;cx<=R;cx+=o.st){if(cx*cx+cy*cy>R*R)continue;let np=0,nw=0,no=0,n=0,ni=0,nwi=0,nr=0,npr=0;
  for(let y=-Math.ceil(rw);y<=Math.ceil(rw);y+=2)for(let x=-Math.ceil(rw);x<=Math.ceil(rw);x+=2){const d=x*x+y*y;if(d>rw*rw)continue;const c=K[(cy+y+M)*Wd+cx+x+M];if(c<0)continue;n++;if(d<=rp*rp){ni++;if(c===2)nwi++}else{nr++;if(c===1)npr++}if(c===1&&d<=rp*rp)np++;else if(c===2||(c===1&&!o.bo))nw++;else no++}
  if(!n||!ni||nwi/ni<o.wi||(o.rmax<1&&nr&&npr/nr>o.rmax))continue;const sc=o.wp*np/n+(nw/n)-o.wcol*no/n;if(!best||sc>best.sc)best={sc,cx,cy,p:np/n,w:nw/n,o:no/n}}
 if(!best||best.p<(hasL?o.minp:o.minp2)||best.w<o.minw)continue;
 // Feinlage: Schwerpunkt der Aufdruck-Pixel im Kreis rp um den besten Punkt
 let sx=0,sy=0,sn=0;for(let y=-Math.ceil(rp);y<=Math.ceil(rp);y++)for(let x=-Math.ceil(rp);x<=Math.ceil(rp);x++){if(x*x+y*y>rp*rp)continue;const c=K[(best.cy+y+M)*Wd+best.cx+x+M];if(c===1){sx+=best.cx+x;sy+=best.cy+y;sn++}}
 const um=sn&&!o.nocen;const nx=x0+(um?sx/sn:best.cx),ny=y0+(um?sy/sn:best.cy);const dx=nx-t.c[0],dy=ny-t.c[1];info[f]=[+(Math.hypot(dx,dy)/s).toFixed(2),+best.sc.toFixed(2)];
 t.c=[nx,ny];t.pts=t.pts.map(p=>Object.assign({},p,{x:p.x+dx,y:p.y+dy}));t.cap=1;nch++}
fs.writeFileSync(of,JSON.stringify(T));console.error(v,'Logo-Kappe gesetzt in',nch,'Frames');if(process.env.V)console.error(JSON.stringify(info));
