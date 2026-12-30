// node tcube.js track.json labels/cube3_<v>.json : Phase 1 - Würfelmitte (Mitte der Oberseite) gegen Labels (top_ok-Frames).
// Fehler in Stickerbreiten (sp des Labels). ok < 0.3; daneben >= 1.5 (Mitte nicht mehr auf der Oberseite = Hintergrund/anderes Objekt); fehlt = kein Ergebnis im Frame.
const fs=require('fs');const [tf,lf]=process.argv.slice(2);const T=JSON.parse(fs.readFileSync(tf));const L=JSON.parse(fs.readFileSync(lf)).frames;
function cen(r){if(!r)return null;if(r.c)return r.c;if(r.pts){const u=r.pts.filter(p=>p.f==='U');if(u.length===9)return [u.reduce((a,p)=>a+p.x,0)/9,u.reduce((a,p)=>a+p.y,0)/9]}if(r.cx!==undefined)return [r.cx,r.cy];return null}
let n=0,ok=0,bad=0,miss=0,se=0;const per=[];
for(const f of L){if(!f.top_ok)continue;n++;const c=cen(T[f.frame]);if(!c){miss++;per.push([f.frame,null]);continue}
 const e=Math.hypot(c[0]-f.c[0],c[1]-f.c[1])/f.sp;se+=Math.min(e,3);if(e<0.3)ok++;if(e>=1.5)bad++;per.push([f.frame,+e.toFixed(2),T[f.frame].pred?'P':''])}
const o={frames:n,mitte_ok:+(ok/n).toFixed(3),daneben:bad,fehlt:miss,fehler_mittel:+(se/n).toFixed(2)};console.log(JSON.stringify(o));
if(process.env.V)console.log(per.map(p=>p.join(':')).join(' '));
