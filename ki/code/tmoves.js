// node code/tmoves.js <cache.json> : Zugsuche wie finishRun auf dem Zwischenstand aus cachetrk.js.
// Env G3R = '' (alt, nur Gitter) | rep | mix | mixg | pref ; SCR = Scramble (sonst Rückwärts-System wie die App); OPT = JSON weitere Optionen.
// Ausgabe: fit, gelöst, Züge, oben_exakt / oben_7v9 gegen gt (t3, s1), Zugfolge-Übereinstimmung.
const fs=require('fs');const D='/home/claude/nobtime/ki/code/';require(D+'grid3.js');const E=require(D+'recon-engine3.js');
const C=JSON.parse(fs.readFileSync(process.argv[2]));{const b=fs.readFileSync(process.argv[2].replace('.json','.cm'));const L=(C.w>>1)*(C.h>>1);C.cms=[];for(let i=0;i<C.n;i++)C.cms.push(new Int8Array(b.buffer,b.byteOffset+i*L,L))}const v=C.v,n=C.n;const times=[...Array(n).keys()].map(i=>i/10);
const TR={finish:()=>C.path,g3B:null,end:C.end,logo:C.logo};const opt=Object.assign({g3D:C.g3,g3cms:C.cms,w:C.w,h:C.h,g3r:process.env.G3R||''},process.env.OPT?JSON.parse(process.env.OPT):{});
const t0=Date.now();const r=E.finishRun(TR,times,process.env.SCR||'',opt,()=>{});
const o={v,g3r:opt.g3r||'alt',scr:!!process.env.SCR,fit:+(r.fit||0).toFixed(3),solved:!!r.solvedOk,mode:r.mode,n:(r.moves||[]).length,s:Math.round((Date.now()-t0)/1000)};
const GTF={t3:'gt_t3.json',s1:'gt_s1.json'}[v];if(GTF&&r.states&&r.moves){const GT=JSON.parse(fs.readFileSync('/home/claude/nobtime/ki/'+GTF)).frames;const COLS='wrgyob';
 let s=Uint8Array.from([...r.states[0]].map(c=>COLS.indexOf(c)));let j=0;const mv=r.moves;let ok=0,ok7=0;const ROTG=[[0,1,2,3,4,5,6,7,8],[6,3,0,7,4,1,8,5,2],[8,7,6,5,4,3,2,1,0],[2,5,8,1,4,7,0,3,6]];
 for(let k=0;k<Math.min(n,GT.length);k++){while(j<mv.length&&Math.round(mv[j].t0*10)<=k){s=E.apply(s,mv[j].m);j++}
  const top=[...Array(9)].map((_,i)=>COLS[s[i]]);let b=0;for(const R of ROTG){let m=0;for(let i=0;i<9;i++)if(top[R[i]]===GT[k].top[i])m++;b=Math.max(b,m)}if(b===9)ok++;if(b>=7)ok7++}
 o.oben_exakt=+(ok/n).toFixed(3);o.oben_7v9=+(ok7/n).toFixed(3)}
console.log(JSON.stringify(o));if(process.env.ZUEGE)console.log((r.moves||[]).map(x=>x.m).join(' '))
