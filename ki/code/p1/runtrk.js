// node runtrk.js <v> out.json [modul]: Verfolgung auf gespeicherten Flecken. Env OPT (G3.opt). modul = alternative track-Funktion (exportiert track(Bs,ctx))
require('/home/claude/nobtime/ki/code/grid3.js');const fs=require('fs');const [v,of,mod]=process.argv.slice(2);
if(process.env.OPT)Object.assign(G3.opt,JSON.parse(process.env.OPT));const D=JSON.parse(fs.readFileSync('/home/claude/p1/blobs_'+v+'.json'));
const T=mod?require(require('path').resolve(mod)).track(D.Bs,D):G3.track(D.Bs);fs.writeFileSync(of,JSON.stringify(T));
