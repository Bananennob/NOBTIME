// gt für solve-01 (s1.raw, 10 fps, 432x768) aus _recon/solve-01.json: Gitter (track*0.4) + Oberseite je Frame, Züge je Frame
const fs=require('fs');const K=require('/home/claude/ml2/kimodel.js');globalThis.KI=K;const E=require('/home/claude/ml2/recon-engine3.js');
const R=JSON.parse(fs.readFileSync('/home/claude/nobtime/_recon/solve-01.json'));const n=Math.floor(R.nframes/3);const sc=432/R.vw;
let ori=null;for(const a of ['','y','y2',"y'",'x','x2',"x'",'z',"z'"])for(const b of ['','y','y2',"y'"]){const o=(a+' '+b).trim();if(ori==null&&E.facelets(E.applySeq(E.applySeq(E.solved(),R.scramble),o))===R.states[0])ori=o}
console.log('Startlage: Scramble +',JSON.stringify(ori));
let s=E.applySeq(E.solved(),R.scramble);s=E.applySeq(s,ori);for(let i=0;i<R.moves.length;i++){s=E.apply(s,R.moves[i].m);if(E.facelets(s)!==R.states[i+1]){console.log('Zugkette weicht ab bei',i);break}}
const mv=R.moves.map(x=>({m:x.m,k:Math.round((x.a+x.b)/2/3)}));const S=E.statesAtFrames(E.applySeq(E.solved(),R.scramble),ori,mv,n);
const frames=S.map((st,k)=>{const t=R.track[Math.min(R.track.length-1,3*k)];return {grid:t.slice(0,6).map(v=>v*sc),conf:t[6],top:E.facelets(st).slice(0,9)}});
fs.writeFileSync('/home/claude/nobtime/ki/gt_s1.json',JSON.stringify({note:'solve-01 (s1), 10 fps, 432x768: Oberseite (grid cx,cy,ux,uy,vx,vy) und 9 Farben je Frame aus Hand-Rekonstruktion _recon/solve-01.json',scramble:R.scramble,ori,time:String(R.time),frames}));
fs.writeFileSync('/home/claude/nobtime/ki/labels/gt_moves_s1.json',JSON.stringify(mv));console.log('Frames',n,'Züge',mv.length,'conf>0',frames.filter(f=>f.conf>0).length)
