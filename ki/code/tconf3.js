const fs=require('fs');const K=require('/home/claude/ml2/kimodel.js');globalThis.KI=K;const E=require('/home/claude/ml2/recon-engine3.js');
const reads=JSON.parse(fs.readFileSync('/home/claude/ml2/reads_t3.json'));const GT=JSON.parse(fs.readFileSync('/home/claude/nobtime/ki/gt_t3.json')).frames;
const ROTG=[[0,1,2,3,4,5,6,7,8],[6,3,0,7,4,1,8,5,2],[8,7,6,5,4,3,2,1,0],[2,5,8,1,4,7,0,3,6]];const COLS='wrgyob';
const C={};let tot=0;const bad=[];
reads.forEach((r,k)=>{if(!r||!r.cells)return;const g=GT[k].top;const gc=[...g].map(c=>E.FACECLS[COLS.indexOf(c)]);let best=-1,bq=0;
 for(let q=0;q<4;q++){let m=0;for(let i=0;i<9;i++)if(r.cells[i]===gc[ROTG[q][i]])m++;if(m>best){best=m;bq=q}}
 for(let i=0;i<9;i++){const key=g[ROTG[bq][i]]+'>'+r.cells[i];C[key]=(C[key]||0)+1}if(best<7)bad.push(k+':'+best+':q'+r.q.toFixed(2))});
console.log('FACECLS',JSON.stringify(E.FACECLS));console.log(JSON.stringify(Object.entries(C).sort()));console.log(bad.join(' '))
