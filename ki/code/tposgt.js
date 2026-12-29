// node tposgt.js reads.json gt.json -> Lage der Engine-Lesungen gegen gt-Gitter: nahe (<0.5 Sticker), Sticker richtig/9 an naher Lage, Größenverhältnis Engine/gt.
// gt mit Feld ok (gt_s1r.json): nur ok-Frames; ohne ok (gt_t3.json): alle Frames.
const fs=require('fs');const [rf,gf]=process.argv.slice(2);const R=JSON.parse(fs.readFileSync(rf)),G=JSON.parse(fs.readFileSync(gf)).frames;
const ROTG=[[0,1,2,3,4,5,6,7,8],[6,3,0,7,4,1,8,5,2],[8,7,6,5,4,3,2,1,0],[2,5,8,1,4,7,0,3,6]];const CL={w:0,y:1,r:2,o:3,g:4,b:5};const hasOk=G.some(f=>f&&'ok' in f);
let n=0,near=0,c9=0,none=0;const rat=[];G.forEach((f,k)=>{if(!f||!f.grid||(hasOk&&!f.ok))return;n++;const r=R[k];if(!r||r.cx==null){none++;return}const [cx,cy,ux,uy]=f.grid;const d=Math.hypot(r.cx-cx,r.cy-cy)/Math.hypot(ux,uy);
 if(r.ux!=null)rat.push(Math.hypot(r.ux,r.uy)/Math.hypot(ux,uy));
 if(d<0.5){near++;let b=0;for(const q of ROTG){let m=0;for(let i=0;i<9;i++)if(r.cells[i]===CL[f.top[q[i]]])m++;b=Math.max(b,m)}c9+=b}});
rat.sort((a,b)=>a-b);
console.log(JSON.stringify({frames:n,ohne_lesung:none,lage_nahe:near,richtig9_nahe:near?+(c9/near).toFixed(2):null,groesse_median:rat.length?+rat[rat.length>>1].toFixed(2):null}))
