// gt-Züge t3 aus _recon/solve-02.json (30 fps) -> {m,k} in 10-fps-Frames; Prüfung gegen gt_t3.json (Oberseite)
const fs=require('fs');const K=require('/home/claude/ml2/kimodel.js');globalThis.KI=K;const E=require('/home/claude/ml2/recon-engine3.js');
const R=JSON.parse(fs.readFileSync('/home/claude/nobtime/_recon/solve-02.json'));const GT=JSON.parse(fs.readFileSync('/home/claude/nobtime/ki/gt_t3.json'));
const off=+(process.env.OFF||0);const COLS='wrgyob';const ROTG=[[0,1,2,3,4,5,6,7,8],[6,3,0,7,4,1,8,5,2],[8,7,6,5,4,3,2,1,0],[2,5,8,1,4,7,0,3,6]];
const mk=f=>R.moves.map(x=>({m:x.m,k:f(x)}));
function test(mv){let s=E.applySeq(E.applySeq(E.solved(),R.scramble),"y'");let j=0,ok=0;const bad=[];for(let k=0;k<GT.frames.length;k++){while(j<mv.length&&mv[j].k<=k){s=E.apply(s,mv[j].m);j++}
 const top=[...Array(9)].map((_,i)=>COLS[s[i]]);let b=0;for(const Q of ROTG){let m=0;for(let i=0;i<9;i++)if(top[Q[i]]===GT.frames[k].top[i])m++;b=Math.max(b,m)}if(b===9)ok++;else bad.push(k)}return {ok,bad}}
for(const [nm,f] of [['b/3',x=>Math.round((x.b+off)/3)],['a/3',x=>Math.round((x.a+off)/3)],['mid',x=>Math.round(((x.a+x.b)/2+off)/3)],['ceilb',x=>Math.ceil((x.b+off)/3)]]){const r=test(mk(f));console.log(nm,r.ok,JSON.stringify(r.bad))}
if(process.env.OUT){const f=x=>Math.round(((x.a+x.b)/2+off)/3);fs.writeFileSync(process.env.OUT,JSON.stringify(mk(f)))}
