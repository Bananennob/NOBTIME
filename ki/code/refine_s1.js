// node refine_s1.js [video=s1] [gt=gt_s1.json] -> gt_s1r.json: Hand-Gitter je Frame farbklassen-unabhängig einrasten
// Wert eines Gitters: Sticker mit gleicher erwarteter Farbe (aus gt top) sollen gleich aussehen, verschiedene verschieden,
// jeder Sticker in sich einheitlich. Nutzt KEINE Farbschwellen der Engine (sonst wären die Labels an sie angepasst).
const fs=require('fs');const v=process.argv[2]||'s1';const gtf=process.argv[3]||'/home/claude/nobtime/ki/gt_s1.json';
const GT=JSON.parse(fs.readFileSync(gtf));const buf=fs.readFileSync(`/home/claude/nv/${v}.raw`);
const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
const F=i=>new Uint8ClampedArray(buf.buffer,buf.byteOffset+12+i*w*h*4,w*h*4);
const ROTG=[[0,1,2,3,4,5,6,7,8],[6,3,0,7,4,1,8,5,2],[8,7,6,5,4,3,2,1,0],[2,5,8,1,4,7,0,3,6]];
const OFF=[];for(const a of [-.25,0,.25])for(const b of [-.25,0,.25])OFF.push([a,b]);
function cellStats(px,g){const M=[];let intra=0;
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){let s=[0,0,0],q=0,c=0;
  for(const [a,b] of OFF){const x=Math.round(g.cx+(j-1+a)*g.ux+(i-1+b)*g.vx),y=Math.round(g.cy+(j-1+a)*g.uy+(i-1+b)*g.vy);
   if(x<0||y<0||x>=w||y>=h)return null;const o=(y*w+x)*4;const r=px[o],gg=px[o+1],bb=px[o+2];s[0]+=r;s[1]+=gg;s[2]+=bb;q+=r*r+gg*gg+bb*bb;c++}
  const m=s.map(t=>t/c);intra+=Math.sqrt(Math.max(0,q/c-(m[0]*m[0]+m[1]*m[1]+m[2]*m[2])));M.push(m)}
 return {M,intra:intra/9}}
const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
// Modus CENT: Abstand jedes Stickers zum Farbmittel seiner erwarteten Farbe (Mittel per EM aus diesem Video gelernt)
const FT=m=>{const x=Math.max(m[0],m[1],m[2])+1;return [m[0]/x*150,m[1]/x*150,m[2]/x*150,x*0.4]};
const DF=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2],a[3]-b[3]);
let CENT=null;const PRIOR={w:[210,210,210],y:[230,220,50],r:[210,40,50],o:[250,130,40],g:[70,200,80],b:[40,100,220]};
if(process.env.MODE==='cent'){CENT={};for(const k in PRIOR)CENT[k]=FT(PRIOR[k])}
function score(px,g,lab){const S=cellStats(px,g);if(!S)return -1e9;
 if(CENT){let d=0;for(let i=0;i<9;i++)d+=Math.min(90,DF(FT(S.M[i]),CENT[lab[i]]));return 100-d/9-0.5*S.intra}
 let ds=0,ns=0,dd=0,nd=0;
 for(let i=0;i<9;i++)for(let j=i+1;j<9;j++){const d=D(S.M[i],S.M[j]);if(lab[i]===lab[j]){ds+=d;ns++}else{dd+=d;nd++}}
 return (nd?dd/nd:0)-(ns?ds/ns:0)-S.intra}
function refine(px,g0,lab,sp){let g={...g0},best=score(px,g,lab);
 for(const st of [sp/6,sp/12,sp/24]){let imp=true,it=0;while(imp&&it++<15){imp=false;
  for(const k of ['cx','cy','ux','uy','vx','vy'])for(const d of [st,-st]){const t={...g};t[k]+=d*(k[0]==='c'?1:0.4);
   const L=Math.hypot(t.ux,t.uy),M=Math.hypot(t.vx,t.vy);if(L<sp*0.8||M<sp*0.8||L>sp*1.25||M>sp*1.25||Math.abs(t.ux*t.vx+t.uy*t.vy)/(L*M)>0.4)continue;
   if(Math.hypot(t.cx-g0.cx,t.cy-g0.cy)>sp*0.6)continue;const s=score(px,t,lab);if(s>best+1e-9){best=s;g=t;imp=true}}}}
 return {g,s:best}}
function run(){const out=[];const rotWin=[0,0,0,0];
for(let k=0;k<Math.min(n,GT.frames.length);k++){const f=GT.frames[k];const [cx,cy,ux,uy,vx,vy]=f.grid;const sp=(Math.hypot(ux,uy)+Math.hypot(vx,vy))/2;const px=F(k);
 const s0=score(px,{cx,cy,ux,uy,vx,vy},[...f.top]);let best=null;
 for(let r=0;r<4;r++){const lab=ROTG[r].map(i=>f.top[i]);
  for(let dy=-1.25;dy<=1.251;dy+=0.25)for(let dx=-1.25;dx<=1.251;dx+=0.25)for(const sc of (process.env.SC?JSON.parse(process.env.SC):[0.65,0.75,0.85,1,1.15]))for(const da of [-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.3,0.4]){
   const c=Math.cos(da),s=Math.sin(da);const g={cx:cx+dx*ux+dy*vx,cy:cy+dx*uy+dy*vy,ux:sc*(c*ux-s*uy),uy:sc*(s*ux+c*uy),vx:sc*(c*vx-s*vy),vy:sc*(s*vx+c*vy)};
   const v=score(px,g,lab);if(!best||v>best.v)best={g,v,r,lab}}}
 const spb=(Math.hypot(best.g.ux,best.g.uy)+Math.hypot(best.g.vx,best.g.vy))/2;const R=refine(px,best.g,best.lab,spb);rotWin[best.r]++;
 const g=R.g;const shift=Math.hypot(g.cx-cx,g.cy-cy)/sp;
 // Eindeutigkeit: wie viel besser als das beste um >=0.5 Sticker verschobene Gitter (gleiche Farben)?
 let alt=-1e9;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[.5,0],[-.5,0],[0,.5],[0,-.5]]){const t={...g,cx:g.cx+dx*g.ux+dy*g.vx,cy:g.cy+dx*g.uy+dy*g.vy};alt=Math.max(alt,score(px,t,best.lab))}
 out.push({grid:[g.cx,g.cy,g.ux,g.uy,g.vx,g.vy].map(x=>+x.toFixed(2)),top:best.lab.join(''),rot:best.r,s0:+s0.toFixed(1),s:+R.s.toFixed(1),margin:+(R.s-alt).toFixed(1),shift:+shift.toFixed(2),conf:f.conf,uni:new Set(f.top).size})}
 return {out,rotWin}}
let {out,rotWin}=run();const TH=CENT?{s:55,m:12}:{s:30,m:10};
for(let it=0;CENT&&it<(+process.env.EM||2);it++){const acc={};for(const k in PRIOR)acc[k]=[];
 out.forEach((o,k)=>{if(o.s<TH.s||o.margin<TH.m)return;const S=cellStats(F(k),{cx:o.grid[0],cy:o.grid[1],ux:o.grid[2],uy:o.grid[3],vx:o.grid[4],vy:o.grid[5]});if(S)S.M.forEach((m,i)=>acc[o.top[i]].push(FT(m)))});
 for(const k in acc)if(acc[k].length>=5)CENT[k]=[0,1,2,3].map(j=>{const a=acc[k].map(x=>x[j]).sort((p,q)=>p-q);return a[a.length>>1]});
 console.log('EM',it,JSON.stringify(Object.fromEntries(Object.entries(CENT).map(([k,v])=>[k,v.map(Math.round)]))),'n',Object.values(acc).map(a=>a.length).join(','));({out,rotWin}=run())}
const outf=process.env.OUT||gtf.replace('.json','r.json');
fs.writeFileSync(outf,JSON.stringify({note:'Gitter je Frame aus '+gtf+' eingerastet mit refine_s1.js (farbklassen-unabhängig). top = Farben in Gitterreihenfolge. good = s>=30 und margin>=10',scramble:GT.scramble,ori:GT.ori,time:GT.time,frames:out.map(o=>({...o,good:o.s>=TH.s&&o.margin>=TH.m}))}));
console.log('Rotation gewählt',rotWin.join(' '),'| gut',out.filter(o=>o.s>=30&&o.margin>=10).length,'/',out.length);
console.log(out.map((o,k)=>k+':'+o.s0+'>'+o.s+'/'+o.margin+'/'+o.shift).join(' '))
