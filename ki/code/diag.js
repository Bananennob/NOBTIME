// node diag.js engine reads.json [mode] -> gt-Rang im Strahl je Frame (t3), Lesungen gegen gt
const fs=require('fs');const [eng,rf,mode]=process.argv.slice(2);const K=require('/home/claude/ml2/kimodel.js');globalThis.KI=K;const E=require(eng);
const reads=JSON.parse(fs.readFileSync(rf));const GTM=JSON.parse(fs.readFileSync('/home/claude/nobtime/ki/labels/gt_moves_t3.json'));
const SCR=JSON.parse(fs.readFileSync('/home/claude/nobtime/ki/gt_t3.json')).scramble;const n=reads.length;
// Lesungen gegen gt-Zustand
const start=E.applySeq(E.solved(),SCR);const SK=E.statesAtFrames(start,"y'",GTM,n);const ag=E.agreement(SK,reads);
console.log('gt-fit (Obergrenze)',ag.frac.toFixed(3),'per', ag.per.map(x=>x<0?'.':Math.round(x*9)).join(''));
const opt=JSON.parse(process.env.OPT||'{}');
if(mode==='fwd'){const r=E.beamReadings(reads,start,{...opt,gt:GTM,gtOri:"y'"},()=>{});console.log('solved',r.solvedOk,'n',r.best.mv.length,r.best.mv.map(x=>x.m).join(' '))}
if(mode==='sum'){let lost=-1;const o={...opt,gt:GTM,gtOri:"y'"};const ce=console.error;let last=null;console.error=(...a)=>{if(a[0]==='k'){if(a[5]===-1&&lost<0)lost=a[1];last=a}};
 const r=E.beamReadings(reads,start,o,()=>{});console.error=ce;
 const COLS='wrgyob',GT=JSON.parse(fs.readFileSync('/home/claude/nobtime/ki/gt_t3.json')).frames;const ROTG=[[0,1,2,3,4,5,6,7,8],[6,3,0,7,4,1,8,5,2],[8,7,6,5,4,3,2,1,0],[2,5,8,1,4,7,0,3,6]];
 const ex=st=>{let ok=0;for(let k=0;k<n;k++){const top=[...Array(9)].map((_,i)=>COLS[st[k][i]]);let b=0;for(const R of ROTG){let m=0;for(let i=0;i<9;i++)if(top[R[i]]===GT[k].top[i])m++;b=Math.max(b,m)}if(b===9)ok++}return ok/n};
 const S=E.statesAtFrames(start,'',r.best.mv,n);console.log(JSON.stringify({opt,lost,solved:r.solvedOk,n:r.best.mv.length,oben_exakt:+ex(S).toFixed(3),gt_oben:+ex(SK).toFixed(3)}))}
