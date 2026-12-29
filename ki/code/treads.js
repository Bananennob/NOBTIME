// node code/treads.js <cache.json>: Lesungen der Oberseite je Frame gegen gt (t3/s1), für alt und die grid3-Varianten.
// Je Variante: richtig / falsch / unbekannt je Sticker (beste der 4 Drehungen), Frames mit >= 8/9 richtig und 0 falsch.
const fs=require('fs');const D='/home/claude/nobtime/ki/code/';require(D+'grid3.js');const E=require(D+'recon-engine3.js');
const C=JSON.parse(fs.readFileSync(process.argv[2]));{const b=fs.readFileSync(process.argv[2].replace('.json','.cm'));const L=(C.w>>1)*(C.h>>1);C.cms=[];for(let i=0;i<C.n;i++)C.cms.push(new Int8Array(b.buffer,b.byteOffset+i*L,L))}const v=C.v,n=C.n;const GT=JSON.parse(fs.readFileSync('/home/claude/nobtime/ki/gt_'+v+'.json')).frames;
const CLS={w:0,y:1,r:2,o:3,g:4,b:5};const ROTG=[[0,1,2,3,4,5,6,7,8],[6,3,0,7,4,1,8,5,2],[8,7,6,5,4,3,2,1,0],[2,5,8,1,4,7,0,3,6]];
const reads0=C.path.map(p=>p?{cells:p.cells,q:p.q}:null);
for(const mode of (process.env.MODES||'alt,rep,mixg,cm,cmb').split(',')){const R=mode==='alt'?reads0:E._g3Reads(reads0,C.path,C.g3,mode,C.cms,C.w,C.h);let ok=0,bad=0,unk=0,good=0,used=0,tot=0;
 for(let k=0;k<Math.min(n,GT.length);k++){const g=GT[k].top;if(!g)continue;tot++;const r=R[k];if(!r||r.q<0.55||r.cells.filter(c=>c>=0).length<6){unk+=9;continue}used++;
  let best=null;for(const P of ROTG){let a=0,b=0,u=0;for(let i=0;i<9;i++){const c=r.cells[P[i]];if(c<0)u++;else if(c===CLS[g[i]])a++;else b++}if(!best||a-b>best[0]-best[1])best=[a,b,u]}
  ok+=best[0];bad+=best[1];unk+=best[2];if(best[0]>=8&&best[1]===0)good++}
 console.log(v,mode.padEnd(5),'genutzt',used+'/'+tot,'richtig',(ok/tot/9).toFixed(3),'falsch',(bad/tot/9).toFixed(3),'unbek',(unk/tot/9).toFixed(3),'gut(>=8,0 falsch)',good)}
