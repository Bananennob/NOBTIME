// node ttrack.js engine model [out.json] -> Tracking t3 je Frame gegen gt_t3.json
const fs=require('fs');const [eng,model,outp]=process.argv.slice(2);const K=require('/home/claude/ml2/kimodel.js');
const M=JSON.parse(fs.readFileSync(model));K.setModel(M.det?M:{det:M});globalThis.KI=K;const E=require(eng);
const GT=JSON.parse(fs.readFileSync('/home/claude/nobtime/ki/gt_t3.json')).frames;
const buf=fs.readFileSync(`/home/claude/nv/t3.raw`);const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
const F=i=>new Uint8ClampedArray(buf.buffer,buf.byteOffset+12+i*w*h*4,w*h*4);const TH=process.env.TH?JSON.parse(process.env.TH):undefined;const T=new E.Tracker(w,h,{th:TH});const s=[];for(let i=0;i<n;i+=4)s.push(F(i));
const CLS={w:0,y:1,r:2,o:3,g:4,b:5};const ROTG=[[0,1,2,3,4,5,6,7,8],[6,3,0,7,4,1,8,5,2],[8,7,6,5,4,3,2,1,0],[2,5,8,1,4,7,0,3,6]];
const cellAcc=(cells,top)=>{let b=0;for(const R of ROTG){let m=0;for(let i=0;i<9;i++)if(cells[i]===CLS[top[R[i]]])m++;b=Math.max(b,m)}return b};
const t0=Date.now();T.prepare(s,F(n-1));const rows=[];
for(let i=0;i<n;i++){const out=T.frame(F(i),i/10);const g=GT[i];const gs=Math.hypot(g.grid[2],g.grid[3]);
 const cm=E.classify(F(i),w,h,TH);const rg=E.cellRead(cm,w,h,g.grid[0],g.grid[1],g.grid[2],g.grid[3],g.grid[4],g.grid[5]);
 const dist=o=>Math.hypot(o.cx-g.grid[0],o.cy-g.grid[1])/gs;
 rows.push({i,gs,gtRead:cellAcc(rg.cells,g.top),cands:out.map(o=>({cx:o.cx,cy:o.cy,a:o.a,sp:o.sp,sc:o.sc,q:o.q,d:o.d,lv:o.lv,cells:o.cells,ux:o.ux,uy:o.uy,vx:o.vx,vy:o.vy,e:dist(o),acc:cellAcc(o.cells,g.top)}))})}
const path=T.finish();
let near=0,pick=0,accP=0,accB=0,accG=0,top1=0;
rows.forEach((r,i)=>{const p=path[i];const pe=p?Math.hypot(p.cx-GT[i].grid[0],p.cy-GT[i].grid[1])/r.gs:9;r.pe=pe;r.pacc=p?cellAcc(p.cells,GT[i].top):0;
 if(r.cands.some(c=>c.e<0.5))near++;if(pe<0.5)pick++;if(r.cands[0]&&r.cands[0].e<0.5)top1++;accP+=r.pacc;accG+=r.gtRead;accB+=Math.max(0,...r.cands.filter(c=>c.e<0.5).map(c=>c.acc))});
console.log(JSON.stringify({n,kandidat_nahe:near,top1_nahe:top1,viterbi_nahe:pick,sticker_pfad:+(accP/n/9).toFixed(3),sticker_bester_naher:+(accB/n/9).toFixed(3),sticker_an_gt_lage:+(accG/n/9).toFixed(3),s:Math.round((Date.now()-t0)/1000)}));
if(outp)fs.writeFileSync(outp,JSON.stringify(rows));
console.log(rows.map(r=>`${r.i}:${r.pe<0.5?'+':r.cands.some(c=>c.e<0.5)?'o':'-'}`).join(' '));
