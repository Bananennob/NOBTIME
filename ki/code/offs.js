// node offs.js reads.json gt_s1r.json -> Versatz Engine-Mitte gegen gt-Gitter in Gitterkoordinaten (u,v) je ok-Frame
const fs=require('fs');const [rf,gf]=process.argv.slice(2);const R=JSON.parse(fs.readFileSync(rf)),G=JSON.parse(fs.readFileSync(gf)).frames;
const out=[];const hist={};G.forEach((f,k)=>{if(!f.ok)return;const r=R[k];if(!r)return;const [cx,cy,ux,uy,vx,vy]=f.grid;const dx=r.cx-cx,dy=r.cy-cy;const det=ux*vy-uy*vx;const a=(dx*vy-dy*vx)/det,b=(ux*dy-uy*dx)/det;
 const key=Math.round(a)+','+Math.round(b);hist[key]=(hist[key]||0)+1;out.push([k,+a.toFixed(2),+b.toFixed(2),r.sp?+(r.sp/Math.hypot(ux,uy)).toFixed(2):null])});
console.log(JSON.stringify(hist));if(process.env.V)console.log(out.map(x=>x.join(':')).join(' '))
