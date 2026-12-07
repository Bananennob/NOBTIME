// Offline-Fahrt des Punkte-Trackings auf dem Test-Video
const fs=require('fs');const src=fs.readFileSync('/home/claude/patch2/cam4.js','utf8');
const a=src.indexOf('<script>')+8,b=src.lastIndexOf('</script>');let code=src.slice(a,b);
const win={};const stubEl={style:{},textContent:'',innerHTML:'',classList:{toggle(){},add(){},remove(){}},getBoundingClientRect:()=>({width:390,height:844})};
const doc={querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>({getContext:()=>null}),addEventListener(){},body:{appendChild(){},style:{}}};
global.window=win;global.document=doc;global.addEventListener=()=>{};global.T=(a)=>a;global.MutationObserver=class{observe(){}};global.performance={now:()=>0};global.NTCube=null;global.history={pushState(){}};global.navigator={};
eval(code);
const {CV3,CE,SYM}=win.NTCam3;const F=win.__camFns;
const off=require('./off.js');const D=JSON.parse(fs.readFileSync('fv3/frames.json'));const S0=CE.run(CE.SOLVED,D.scr);
const bestSym=(I,P,S)=>{let best=null;for(const sy of SYM){const Q={...P,q:CV3.qn(CV3.qm(P.q,sy))};const ag=CV3.agree(I,Q,S);if(!best||ag>best.a)best={P:Q,a:ag}}return best};
let I=CV3.prep(off.frame(200).px,160,120);let r=CV3.init(I);let P=bestSym(I,r.P,S0).P;P=CV3.refine(I,P,{r:5,t:3,s:.05,it:8},S0).P;P.sp=P.s;
const C={ph:'ready',P,state:S0.slice(),start:S0.slice(),moves:[],D:null,turn:null,vbad:0,frame:0,bad:0,gy:[],lastG:0,hist:[]};win.__camSetC(C);win.__camLog=[];
const from=+process.argv[2]||220,to=+process.argv[3]||624;
for(let k=from;k<to;k++){I=CV3.prep(off.frame(k).px,160,120);C.frame++;const now=k*33.3;const cor=F.solveStep(I,now);const obs=F.readCols(I);if(C.turn&&now-C.turn.t>450)C.turn=null;if(!C.turn&&C.frame%2==0)F.verify(obs,now);
 const fr=D.frames[k],tq=fr.q,dd=Math.abs(tq[0]*C.P.q[0]+tq[1]*C.P.q[1]+tq[2]*C.P.q[2]+tq[3]*C.P.q[3]);
 if(process.argv[4])console.log(k,'qe',(2*Math.acos(Math.min(1,dd))*57.3).toFixed(0),'t',(C.P.tx-fr.cx/4).toFixed(1),(C.P.ty-fr.cy/4).toFixed(1),'cor',cor.length,'turn',C.turn?C.turn.a+'/'+C.turn.l+' '+(C.turn.th.slice(-1)[0]||''):'-','st',fr.st==Array.from(C.state).join('')?'OK':'x',win.__camLog.length?win.__camLog.splice(0).map(x=>x[0]+':'+x[1]).join(','):'')}
console.log('final',C.moves.map(m=>m.m).join(' '));console.log('truth',D.truth.join(' '))
