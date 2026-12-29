// node tcolgt.js engine video gt.json -> Farb-Lesung der Engine an der WAHREN Lage (gt grid), gegen gt top
// gt mit Feld ok (gt_s1r.json): nur ok-Frames, top in Gitterreihenfolge (exakt). Sonst (gt_t3.json): alle Frames, beste der 4 Drehungen.
// Env TH = Farbschwellen JSON (wie tfull.js). Ausgabe: richtig/unbekannt/unsicher(-2)/falsch je Sticker, Verwechslungen, Mittel richtig/9.
const fs=require('fs');const [eng,v,gtf]=process.argv.slice(2);const E=require(eng);const TH=process.env.TH?JSON.parse(process.env.TH):undefined;
const G=JSON.parse(fs.readFileSync(gtf)).frames;const buf=fs.readFileSync(`/home/claude/nv/${v}.raw`);
const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);const F=i=>new Uint8ClampedArray(buf.buffer,buf.byteOffset+12+i*w*h*4,w*h*4);
const ROTG=[[0,1,2,3,4,5,6,7,8],[6,3,0,7,4,1,8,5,2],[8,7,6,5,4,3,2,1,0],[2,5,8,1,4,7,0,3,6]];const CL={w:0,y:1,r:2,o:3,g:4,b:5},NM='wyrogb';
const exact=G.some(f=>'ok' in f);let ok=0,unk=0,amb=0,bad=0,tot=0,fr=0,s9=0,full=0;const conf={};
for(let k=0;k<Math.min(n,G.length);k++){const f=G[k];if(exact&&!f.ok)continue;const [cx,cy,ux,uy,vx,vy]=f.grid;const cm=E.classify(F(k),w,h,TH);
 const r=E.cellRead(cm,w,h,cx,cy,ux,uy,vx,vy).cells;const gt=[...f.top].map(c=>CL[c]);
 let R=ROTG[0];if(!exact){let bm=-1;for(const q of ROTG){let m=0;for(let i=0;i<9;i++)if(r[i]===gt[q[i]])m++;if(m>bm){bm=m;R=q}}}
 let m=0;for(let i=0;i<9;i++){const g=gt[R[i]],c=r[i];tot++;if(c===g){ok++;m++}else if(c===-1)unk++;else if(c===-2)amb++;else{bad++;const key=NM[g]+'->'+NM[c];conf[key]=(conf[key]||0)+1}}
 fr++;s9+=m;if(m===9)full++}
const p=x=>+(x/tot).toFixed(3);
console.log(JSON.stringify({v,frames:fr,richtig:p(ok),unbekannt:p(unk),unsicher:p(amb),falsch:p(bad),mittel9:+(s9/fr).toFixed(2),frames9:full}));
console.log('Verwechslungen',Object.entries(conf).sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,v])=>k+' '+v).join(', '))
