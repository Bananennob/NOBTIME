// node tcolor.js '[{th...},...]' -> Farb-Lesung an der wahren Lage (gt_t3.json): richtig/unbekannt/falsch/Weiss-Blau-unsicher
const fs=require('fs');const E=require('/home/claude/nobtime/ki/code/recon-engine3.js');
const GT=JSON.parse(fs.readFileSync('/home/claude/nobtime/ki/gt_t3.json')).frames;
const buf=fs.readFileSync(`/home/claude/nv/t3.raw`);const w=buf.readUInt32LE(0),h=buf.readUInt32LE(4),n=buf.readUInt32LE(8);
const F=i=>new Uint8ClampedArray(buf.buffer,buf.byteOffset+12+i*w*h*4,w*h*4);
const CLS={w:0,y:1,r:2,o:3,g:4,b:5};const ROTG=[[0,1,2,3,4,5,6,7,8],[6,3,0,7,4,1,8,5,2],[8,7,6,5,4,3,2,1,0],[2,5,8,1,4,7,0,3,6]];
const ths=JSON.parse(process.argv[2]);
for(const th of ths){let ok=0,unk=0,bad=0,amb=0,ambx=0;
for(let i=0;i<n;i++){const g=GT[i].grid;const cm=E.classify(F(i),w,h,th);const r=E.cellRead(cm,w,h,...g);
 let b=-1e9,bR;for(const R of ROTG){let m=0,x=0;for(let k=0;k<9;k++){if(r.cells[k]===CLS[GT[i].top[R[k]]])m++;else if(r.cells[k]>=0)x++}m+=r.cells.filter((c,k)=>c===-2&&[0,5].includes(CLS[GT[i].top[R[k]]])).length*0.4;if(m-1.6*x>b){b=m-1.6*x;bR=R}}
 for(let k=0;k<9;k++){const c=r.cells[k];if(c===-2){if([0,5].includes(CLS[GT[i].top[bR[k]]]))amb++;else ambx++}else if(c<0)unk++;else if(c===CLS[GT[i].top[bR[k]]])ok++;else bad++}}
console.log(JSON.stringify(th),'richtig',(ok/n/9).toFixed(3),'unbekannt',(unk/n/9).toFixed(3),"falsch",(bad/n/9).toFixed(3),"wb-unsicher passend",(amb/n/9).toFixed(3),"unpassend",(ambx/n/9).toFixed(3))}
