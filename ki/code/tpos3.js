const fs=require('fs');const K=require('/home/claude/ml2/kimodel.js');globalThis.KI=K;const E=require('/home/claude/ml2/recon-engine3.js');
const reads=JSON.parse(fs.readFileSync('/home/claude/ml2/reads_t3.json'));const GT=JSON.parse(fs.readFileSync('/home/claude/nobtime/ki/gt_t3.json')).frames;
const ROTG=[[0,1,2,3,4,5,6,7,8],[6,3,0,7,4,1,8,5,2],[8,7,6,5,4,3,2,1,0],[2,5,8,1,4,7,0,3,6]];const COLS='wrgyob';
const S={near:{n:0,ok:0,c:0},far:{n:0,ok:0,c:0}};const far=[];
reads.forEach((r,k)=>{if(!r||!r.cells)return;const g=GT[k];const [cx,cy,ux,uy]=g.grid;const sp=Math.hypot(ux,uy)/ (Math.hypot(ux,uy)>20?1:1);
 const d=Math.hypot(r.cx-cx,r.cy-cy)/Math.hypot(ux,uy);const gc=[...g.top].map(c=>E.FACECLS[COLS.indexOf(c)]);let best=0;
 for(let q=0;q<4;q++){let m=0;for(let i=0;i<9;i++)if(r.cells[i]===gc[ROTG[q][i]])m++;best=Math.max(best,m)}
 const B=d<0.5?S.near:S.far;B.n++;B.c+=best;if(best>=8)B.ok++;if(d>=0.5)far.push(k+':'+d.toFixed(1))});
console.log('gt grid u-Länge Beispiel',Math.hypot(GT[0].grid[2],GT[0].grid[3]).toFixed(1));
for(const [k,v] of Object.entries(S))console.log(k,'Frames',v.n,'mittel richtig/9',(v.c/v.n).toFixed(2),'>=8/9',v.ok);console.log('weit weg:',far.join(' '))
