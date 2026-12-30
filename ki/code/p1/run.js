const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:8765/test.html');await p.waitForFunction(()=>window.RES,null,{timeout:590000});const r=await p.evaluate(()=>window.RES);
const o={};r.track&&r.track.forEach((e,i)=>{if(e.pts)o[i]={pts:e.pts.map(q=>({f:q[2]?'U':'S',x:q[0],y:q[1],c:q[3]}))}});require('fs').writeFileSync('/home/claude/p1/browser_t3.json',JSON.stringify(o));
console.log(JSON.stringify({np:r.np,n:r.n,fit:r.fit,moves:r.moves,ms:r.ms,err:r.err,errs}));await b.close()})();
