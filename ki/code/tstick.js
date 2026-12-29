// node code/tstick.js reads.json labels/cube3_<v>.json [out.json]
// Misst Engine-Stickerpunkte gegen Labels (Stickerfehler in Stickerbreiten der Oberseite, sp).
// Oberseite: Engine-3x3 (aus pts mit f='U' oder aus cx,cy,ux,uy,vx,vy) streng zugeordnet: beste der 8 Drehungen/Spiegelungen.
// Seiten: je Label-Punkt der nächste Engine-Seitenpunkt (pts mit f!='U'); fehlt einer -> Fehler 9 (= nicht gefunden).
// Ausgabe: alle_ok = Anteil Frames, in denen ALLE geprüften Punkte < 0.3; dazu Oberseite allein, Trefferquoten, Mittelwerte.
const fs=require('fs');const [rf,lf,of]=process.argv.slice(2);const R=JSON.parse(fs.readFileSync(rf));const L=JSON.parse(fs.readFileSync(lf)).frames;
const TH=+(process.env.TH||0.3);
function engPts(r){if(!r)return null;let top=null,side=[];
 if(r.pts){top=r.pts.filter(p=>p.f==='U').map(p=>[p.x,p.y]);side=r.pts.filter(p=>p.f!=='U').map(p=>[p.x,p.y]);if(top.length!==9)top=null}
 if(!top&&r.ux!==undefined){top=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)top.push([r.cx+i*r.ux+j*r.vx,r.cy+i*r.uy+j*r.vy])}
 return {top,side}}
// 8 Symmetrien des 3x3-Gitters (Index i*3+j, i,j in 0..2)
const SYM=[];for(const sw of [0,1])for(const fi of [0,1])for(const fj of [0,1]){SYM.push(k=>{let i=(k/3|0),j=k%3;if(sw)[i,j]=[j,i];if(fi)i=2-i;if(fj)j=2-j;return i*3+j})}
const st={n:0,all:0,top:0,topPts:0,topN:0,sidePts:0,sideN:0,errTop:0,errSide:0,nTopFr:0,nSideFr:0,sideAll:0};const per=[];
for(const f0 of L){const f=Object.assign({},f0);if(f.side_ok&&!f.pts.some(p=>p[0]!=='U'))f.side_ok=false;if(!f.top_ok&&!f.side_ok)continue;const r=R[f.frame];const E=engPts(r);const sp=f.sp;
 const lt=f.pts.filter(p=>p[0]==='U').map(p=>[p[1],p[2]]),ls=f.pts.filter(p=>p[0]!=='U').map(p=>[p[1],p[2]]);
 let et=Array(9).fill(9);
 if(f.top_ok&&E&&E.top){let best=null;for(const s of SYM){const e=lt.map((p,k)=>{const q=E.top[s(k)];return Math.hypot(p[0]-q[0],p[1]-q[1])/sp});const m=e.reduce((a,b)=>a+Math.min(b,3),0);if(!best||m<best.m)best={m,e}}et=best.e}
 let es=[];if(f.side_ok)es=ls.map(p=>{let b=9;if(E)for(const q of E.side)b=Math.min(b,Math.hypot(p[0]-q[0],p[1]-q[1])/sp);return b});
 const okTop=!f.top_ok||et.every(e=>e<TH),okSide=!f.side_ok||es.every(e=>e<TH);
 st.n++;if(okTop&&okSide)st.all++;
 if(f.top_ok){st.nTopFr++;if(okTop)st.top++;et.forEach(e=>{st.topN++;if(e<TH)st.topPts++;st.errTop+=Math.min(e,3)})}
 if(f.side_ok){st.nSideFr++;if(okSide)st.sideAll++;es.forEach(e=>{st.sideN++;if(e<TH)st.sidePts++;st.errSide+=Math.min(e,3)})}
 per.push({frame:f.frame,top:f.top_ok?+(Math.max(...et)).toFixed(2):null,side:f.side_ok?+(Math.max(...es)).toFixed(2):null})}
const out={frames:st.n,alle_ok:+(st.all/st.n).toFixed(3),oben_alle_ok:+(st.top/st.nTopFr).toFixed(3),seiten_alle_ok:st.nSideFr?+(st.sideAll/st.nSideFr).toFixed(3):null,
 punkte_oben_ok:+(st.topPts/st.topN).toFixed(3),punkte_seite_ok:st.sideN?+(st.sidePts/st.sideN).toFixed(3):null,
 fehler_oben_mittel:+(st.errTop/st.topN).toFixed(2),fehler_seite_mittel:st.sideN?+(st.errSide/st.sideN).toFixed(2):null,n_oben:st.nTopFr,n_seite:st.nSideFr};
console.log(JSON.stringify(out));if(of)fs.writeFileSync(of,JSON.stringify({sum:out,per}));
