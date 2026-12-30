const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('http://localhost:8766/index.html');await p.waitForTimeout(4000);const v=await p.evaluate(()=>{const e=document.getElementById('ver');return e?e.textContent:''});
await p.goto('http://localhost:8766/recon-view.html');await p.waitForTimeout(2000);console.log(JSON.stringify({ver:v.slice(0,40),errs}));await b.close()})();
