/* NOBTIME Reconstruct KI v1 – Merkmale exakt wie in feat.py (Training), plus Modell-Auswertung.
   Bild: RGBA (Uint8ClampedArray), Breite w, Höhe h. */
(function(root){
'use strict';
const N=48,EXT=1.8;
function warp(px,w,h,cx,cy,ux,uy,vx,vy,out){ // liefert Float32Array N*N*3 (RGB)
 const P=out||new Float32Array(N*N*3);const k=2*EXT/N;let o=0;
 for(let r=0;r<N;r++){const B=(r+0.5)*k-EXT;for(let c=0;c<N;c++){const A=(c+0.5)*k-EXT;
  let X=cx+A*ux+B*vx-0.5,Y=cy+A*uy+B*vy-0.5;if(X<0)X=0;if(Y<0)Y=0;if(X>w-1.001)X=w-1.001;if(Y>h-1.001)Y=h-1.001;
  const x0=X|0,y0=Y|0,fx=X-x0,fy=Y-y0;const i00=(y0*w+x0)*4,i01=i00+4,i10=i00+w*4,i11=i10+4;
  const a=(1-fx)*(1-fy),b=fx*(1-fy),cc=(1-fx)*fy,d=fx*fy;
  P[o++]=px[i00]*a+px[i01]*b+px[i10]*cc+px[i11]*d;P[o++]=px[i00+1]*a+px[i01+1]*b+px[i10+1]*cc+px[i11+1]*d;P[o++]=px[i00+2]*a+px[i01+2]*b+px[i10+2]*cc+px[i11+2]*d}}
 return P}
const G=new Float32Array(N*N),MAG=new Float32Array(N*N),BIN=new Uint8Array(N*N),CELL=new Float32Array(6*6*9);
function feat(P,out){ // 900 HOG + 36 Farbe
 const F=out||new Float32Array(936);
 for(let i=0;i<N*N;i++)G[i]=P[i*3]*0.299+P[i*3+1]*0.587+P[i*3+2]*0.114;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;const gx=(x>0&&x<N-1)?G[i+1]-G[i-1]:0,gy=(y>0&&y<N-1)?G[i+N]-G[i-N]:0;MAG[i]=Math.sqrt(gx*gx+gy*gy);
  let a=Math.atan2(gy,gx)*180/Math.PI;a=((a+180)%180+180)%180;let b=(a/20)|0;if(b>8)b=8;BIN[i]=b}
 CELL.fill(0);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;CELL[((y>>3)*6+(x>>3))*9+BIN[i]]+=MAG[i]}
 let o=0;const v=new Float32Array(36);
 for(let i=0;i<5;i++)for(let j=0;j<5;j++){let n=0;for(let di=0;di<2;di++)for(let dj=0;dj<2;dj++)for(let b=0;b<9;b++)v[n++]=CELL[((i+di)*6+(j+dj))*9+b];
  let s=0;for(let t=0;t<36;t++)s+=v[t]*v[t];s=Math.sqrt(s+1e-3);for(let t=0;t<36;t++){v[t]=Math.min(v[t]/s,0.2)}s=0;for(let t=0;t<36;t++)s+=v[t]*v[t];s=Math.sqrt(s+1e-3);for(let t=0;t<36;t++)F[o++]=v[t]/s}
 for(let a=0;a<3;a++)for(let b=0;b<3;b++){let sS=0,sV=0,n=0,mR=0,mG=0,mB=0;const Sv=[];
  for(let y=10+a*9;y<19+a*9;y++)for(let x=10+b*9;x<19+b*9;x++){const i=(y*N+x)*3;const r=P[i],g=P[i+1],bb=P[i+2];const mx=Math.max(r,g,bb),mn=Math.min(r,g,bb);const s=mx>0?(mx-mn)/Math.max(mx,1):0;Sv.push(s);sS+=s;sV+=mx/255;mR+=r;mG+=g;mB+=bb;n++}
  mR/=n;mG/=n;mB/=n;let vv=0,ss=0;const ms=sS/n;
  for(let y=10+a*9;y<19+a*9;y++)for(let x=10+b*9;x<19+b*9;x++){const i=(y*N+x)*3;vv+=(P[i]-mR)**2+(P[i+1]-mG)**2+(P[i+2]-mB)**2}
  for(const s of Sv)ss+=(s-ms)**2;
  F[o++]=ms;F[o++]=sV/n;F[o++]=Math.sqrt(vv/n)/128;F[o++]=Math.sqrt(ss/n)}
 return F}
function median(a){const s=Array.from(a).sort((x,y)=>x-y);return s[s.length>>1]}
function stickFeat(px,w,h,cx,cy,ux,uy,vx,vy,i,j){
 const R=[],Gg=[],B=[],S=[],MX=[],MN=[],H=[];
 for(const a of [-0.25,0,0.25])for(const b of [-0.25,0,0.25]){const x=Math.min(w-1,Math.max(0,Math.round(cx+(j-1+b)*ux+(i-1+a)*vx))),y=Math.min(h-1,Math.max(0,Math.round(cy+(j-1+b)*uy+(i-1+a)*vy)));const k=(y*w+x)*4;
  const r=px[k]/255,g=px[k+1]/255,bl=px[k+2]/255;const mx=Math.max(r,g,bl),mn=Math.min(r,g,bl);const s=mx>0?(mx-mn)/Math.max(mx,1e-3):0;const d=Math.max(mx-mn,1e-6);
  let hh;if(mx===r)hh=(((g-bl)/d)%6+6)%6;else if(mx===g)hh=(bl-r)/d+2;else hh=(r-g)/d+4;hh*=60;
  R.push(r);Gg.push(g);B.push(bl);S.push(s);MX.push(mx);MN.push(mn);H.push(hh)}
 let hc=0,hs=0;for(let t=0;t<9;t++){const hr=H[t]*Math.PI/180;hc+=Math.cos(hr)*S[t];hs+=Math.sin(hr)*S[t]}
 const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
 return [median(R),median(Gg),median(B),median(S),median(MX),hc/9,hs/9,mean(S),mean(MX),mean(MN)]}
let M=null;
function setModel(m){M=m;API.ready=!!(m&&m.det)}
function detScore(F){const w=M.det.w;let s=M.det.b;for(let i=0;i<w.length;i++)s+=F[i]*w[i];return s}
function stickProbs(f){ // kleines Netz: Standardisierung -> versteckte Schicht (ReLU) -> 6 Klassen
 const S=M.st;const x=f.map((v,i)=>(v-S.mu[i])/S.sd[i]);const hdn=S.b1.map((b,j)=>{let s=b;for(let i=0;i<x.length;i++)s+=x[i]*S.W1[i][j];return s>0?s:0});
 const z=S.b2.map((b,k)=>{let s=b;for(let j=0;j<hdn.length;j++)s+=hdn[j]*S.W2[j][k];return s});const mx=Math.max(...z);const e=z.map(v=>Math.exp(v-mx));const t=e.reduce((a,b)=>a+b,0);
 const p=new Array(6).fill(0);S.cls.forEach((c,k)=>p[c]=e[k]/t);return p}
var API={warp,feat,stickFeat,setModel,detScore,stickProbs,N,EXT};
if(typeof module!=='undefined')module.exports=API;else root.KI=API;
})(typeof self!=='undefined'?self:this);
/* Trainiertes Modell (det_real_v1.json) */
(function(g){g.KI.setModel({det:{"w":[0.11862484022347042,0.17726983596034485,0.31579122188737174,-1.07673183647338,-0.16448522074856803,-1.5228721207343707,-0.19762675559960755,-1.9780572399777467,-0.20558432304917526,-2.955103751684115,-0.7913159557942302,0.3572313811318535,1.033626357612118,0.9357529297582218,0.4767480911365424,1.7207628715830536,1.3131073396420592,1.3654070213278868,-0.00011981583411513341,-0.5898757284353433,-1.0920496788458114,-0.9274826766125132,-0.5088654973789433,-0.7337446734296069,1.3493803131932744,2.1950357590126983,0.7780615879189423,-0.13721689604896287,-1.3146516633567147,-1.3824955275092254,-1.326103971435078,-0.028530658378010425,0.5211840805135177,-1.7405077056266451,0.16517463612636488,0.44615509212453397,1.566586432138208,-0.17181954950582107,0.925004298574511,-0.27604793745064843,-0.12718426519462533,1.9657176821995805,-0.7711475198897866,1.5411601159090378,0.9463041370854699,-0.539269446070731,1.1421167646916641,-0.6764129637814226,0.07588935581843725,-1.217804344726851,-0.41011024551821723,1.7799207755713915,3.456928087045294,-2.2159920789197525,-1.5136905112292778,-0.42594402517519336,0.6603764084816024,-0.9790719391982771,0.7844133266657506,1.2921013830241779,-1.2140189000708448,0.8653531847197007,1.851977044235103,-1.8683137349939372,-1.3939817702337483,-0.7548810645188166,-0.44616251766674553,0.24125817263052643,0.8039327610803101,1.0027957636769422,0.744530031690962,1.1191607188552415,1.623323076261148,1.043255909250165,-0.039186134444514985,0.8536441954741891,1.3081561504074655,-1.1402512923504464,-3.773475786309268,-6.3044384016381185,-0.21556500684155205,0.19033872427912527,-0.7759403631867442,-2.3868681864950516,0.5287057314091579,0.2133516026466226,-0.8322059087293157,-1.6078717857386218,2.9142197261524507,-0.5359542899598612,1.3430499441524884,0.30017921565249694,-0.9252083590379416,-1.3171653788385713,-0.5695488630057453,0.8878859252877955,1.451155346644847,-0.4777442389195175,2.4584176261913617,0.9296619079011451,-1.619510065296588,-0.15286151161309236,1.0489198874799743,-0.47998451673064957,0.07157719517014641,-0.44514989189013754,-0.2430327234860716,1.6191146548454922,-1.8626728473402034,-1.1306681074151548,0.8870426833106838,-0.7437286365742792,0.05863624695275477,-0.1089792863034601,1.5050925658275025,-1.6364737088397692,-1.3492943644798245,0.77410013925113,-2.5180657276164595,0.15177805607484526,0.41002294713034093,2.3503317628395446,1.2257712655579807,0.30417632926057814,1.095409949633101,-0.06091327200302399,1.2017606941843204,0.9705946056500057,-1.2044503050753943,-1.9180228125230607,-0.6664222388499761,0.33337732431124034,-1.2361331049472846,-0.6578342843734262,-0.8556701026807405,-3.1693056814124345,-2.432568580506752,-2.0923364732621397,0.5540388967051663,-0.3427167848189443,0.5861507479506229,0.6125219011619688,0.9078308131696609,0.04595074716067016,1.8152296856106356,1.6368529774402476,-1.5766301027333651,0.41977729825147025,-0.13636983188925345,0.9705006245335684,-2.4263197892320902,-1.8426558057013716,1.3254564360993055,1.9242669434594388,0.03203194064760517,0.6602371362258929,-0.22018215611383152,0.279393605965778,1.7627734720819819,0.556434156951235,1.0308012435235576,0.3510332618908526,0.028336419195504066,-0.03914033273849471,-0.1864001070436619,0.18103503914253247,-1.6502197237031315,-0.0378445850013846,-2.0002532156533617,0.6753301880712488,0.08354616245718083,1.9974034505469538,0.30912179100746184,0.7983482497079344,0.6102014528076899,0.029916724497791147,-0.3332947516807317,0.18319619146984167,-1.9166212251323227,-0.07976341218316185,1.8638148089142748,0.14402897315952834,-1.8958171178601586,0.3766906875753235,1.8899114998252506,0.4169211522433547,-3.4545428958244324,1.1020301091502414,0.9405131655317027,-0.41456815321254553,-1.138859460751253,-0.9408009023429541,1.1664989887118713,-2.3348031329828025,-1.9738605131039697,-1.3842597658100373,0.8138287926108606,-1.249711119898094,1.253478290889598,0.42819625514704196,-0.9428439727120714,-0.5147277312553595,-0.3927094877358103,-0.7958886465489914,0.4173130703108602,-1.3396027786736,1.2307268970958407,0.4044435448875986,-0.3078746215824262,-1.8407848011818038,0.6147178149902806,2.6492549314193274,-1.2906240566479303,0.0751358326322179,1.017113227200468,0.3671457126355929,0.6919279180667368,0.21238983013061785,3.5604816184892747,-0.12550209619692945,-0.7052618271222375,-0.09756789215748529,0.9686444209685331,1.2457052238338522,-3.2835021818411168,2.1777080220561182,-0.2636424369124386,-0.4382238839412723,1.0820325862184863,0.9233623372258737,1.9575327024960842,-0.49921647141782266,-0.4769093971747283,-0.3053220215540098,1.7309644333271124,0.9594750987690119,-1.5241933170984554,-0.09239826917809757,0.2963747633279123,1.3625521641121148,-0.35518613257040843,-0.4579725881825614,1.0678559265303613,-1.190754879868289,-0.16131825180963924,1.6065568303554776,0.2972845699797997,0.34023970608053533,1.034685111422591,3.5595521368837106,0.42449349194837505,0.18605962221925793,0.11015896192795316,1.4206424811614051,-0.5572167786435421,1.204706350485138,0.1559844103226441,-1.1291361035495453,-1.3438780587850303,-0.8761315509538281,-1.1329176080600374,0.821898903064342,0.32366504031504073,-1.387239413028965,1.0314706444458726,0.13499188839540577,0.7625874688225276,2.415816025954466,1.4480648788675325,-1.0452830150851578,-2.39981819360222,0.03447179488224072,0.3168462096990955,1.1063491719585228,-1.8489762939477918,3.170907790188784,-1.3512106119194502,-2.25281063231225,-2.159395091391828,1.3678745936851942,-0.9202607461867279,1.7041530081209657,-0.7122081096822565,0.6058870375256163,0.20603606568844793,0.8783652151889395,-1.4051893265788105,-0.6480230544229691,0.411406552656264,0.8460713090131752,-1.206080284228692,0.4043815689380823,1.0939261723113087,0.8279413631666632,-1.7000446595260903,0.9367065093901765,-1.2332901997222239,-0.2286352291875105,-0.5226024724202926,1.1024358631526248,0.8681438866802311,0.045398838194915525,-1.006614343953896,1.7452489965242803,0.3652351730463328,-3.3168678435089354,0.5619086916310931,1.6109268891511748,1.9510114326271568,0.6326334013483507,0.15353803501509455,-0.829779385781539,1.4850890928205107,1.199666499207895,2.279652216786573,3.006699177289833,0.0701483230352376,-0.10951654014194823,1.5427835572991913,2.972942480211953,2.1253434360521917,-1.9716814311289372,0.11259490534220479,-1.7925532781550078,1.4671962286980218,-0.5087463554893594,0.8163201476616668,0.7791625055820607,0.22768349722872677,-1.5289397288924467,-0.21494940182792033,-0.1678327235469611,0.8492710099272293,-0.34597684671000095,0.9613193241148722,1.447320065792728,-0.32468314036334167,2.1611769862602297,-0.8897583654885077,-1.7499932749852842,0.7229591566898845,1.1184799767295543,-0.5903530185917971,2.0059696442861825,-0.26704848360433947,-2.6205465907006085,-2.7671692937999,-0.9217007564637212,-0.3412236534155386,-0.4529351574575016,1.243948067099888,-1.7269421061752408,0.8089291841708897,0.824998715236203,-0.33517452333463,-1.2848658468269427,1.3320321134176771,-1.6084466923278047,-0.9057363910108427,0.6186920927482595,-1.1140644997410254,0.5781195225945741,0.8225959921790857,0.46222281382763986,-0.8883093758034959,-1.5526091522713878,-1.217042144913923,2.202289343067116,0.37907663838919214,0.3379434968903027,1.1070238449922933,-0.028776211124484308,0.3174536881222973,0.7324974734665222,0.899773198560794,0.1057379689882888,-0.948915542967471,0.2998166016570837,-0.5099389836093013,-2.11823337224229,-2.444950652969145,-1.4574685463172399,1.065185976092542,1.5480225926965958,-0.20316215930834045,0.08445919223916176,1.7726475252010598,-1.5655201579930456,-2.096850531615548,0.015764309973562818,-1.5649639049848603,1.2891693369963177,-0.42790882008445097,1.2259501571810918,0.8543740944039103,-0.6851072379310752,-2.4193663280226954,1.3097259779746675,3.098553961651098,1.1121544487125463,-3.278809756968759,1.4031978921878956,-0.7617409737460251,-2.2785232808784226,-0.9487395051114744,1.0085835197598252,1.7427146962633242,-0.9846119596234002,-1.3713400996137974,-0.7260273016666176,-2.606345960862775,0.4213492330705313,0.9086610057975348,0.23135825784196418,0.4553878108960643,-0.13771818980060496,0.30308948176122313,-0.18691480323001908,-0.5028317439844211,-1.4904821047659365,-0.1755588635015184,-1.1364683104248023,1.1777610965718155,0.20504858273551962,-2.2036085708970017,0.8273529505291832,0.5957114650840213,-2.514801848214308,-0.6881765771910573,1.7627897956089977,2.2232203264292267,-3.640428487344524,1.1616845963834086,-0.08858327095398737,1.3584759842113552,0.30483661650188176,2.1375938125636553,-2.2822108400755146,-2.949535113941521,0.6827623846285629,1.4302064689093086,0.41370236105216285,1.9215622148493945,-1.6148422800758213,0.42207625653692554,0.18120927527229191,0.4553086197797692,-0.18629508569877873,4.208182930935009,-1.701743042222919,1.5232029023819407,0.022891428408947645,-0.8825362543722588,0.09110027056938352,0.950613453448355,1.0417189477104678,1.0626198599466707,0.5195692931718153,-1.0776203174989702,2.2536854708500442,0.0782766818694048,1.7287870159994247,-0.39502812121387804,-0.010947730005822096,2.896283240830345,-1.862443466714022,2.027574621253447,-1.46767536246635,-1.8782891754599245,-0.8502708896162392,-0.9294786561801996,0.4075698838395247,-3.6328886132739417,1.1099028209626314,2.0832702026751067,1.7626515507879228,-2.399955065405797,-0.543059036347254,-1.3961864482579969,-0.21608981884817105,0.29070449587666997,0.9322426830935524,1.1562280672329672,-1.1116644952994326,-1.2085612565684682,1.6759313826563509,-0.9253987284180529,1.9650904736398296,-1.342462736994944,-1.5399034579581647,-0.2625366275556599,-4.940623162774191,-1.217502264119697,1.5381590784023915,1.7993580302630756,1.475194940711197,1.0535698923772803,3.5674982935323176,1.018713047324608,-0.8030160334949977,2.518784174084383,-0.620173446195937,-0.8672415108420931,1.1141925399062507,-0.44313147215788684,-1.8001380328565562,0.21511558863519326,0.632850944438218,0.2862270307726166,-0.6816627293628057,1.882972922111079,-0.25902144461828824,-0.978752726535828,-1.1099836680715067,-1.8281159603877828,-2.7554937378343776,-1.8809529664911402,1.3398579970579227,0.24422440505770426,-1.106167677232281,0.7200847327163604,1.176479747482707,0.6432761774749237,1.5698112226032614,-1.0344744339856147,-1.7939607867984244,1.2740092092814648,1.3460880491067388,0.17311755133257717,0.5758204188006095,-0.18058307192033607,-0.06399474750260498,0.7899412705640207,1.1507587295714083,-0.4893642120972969,0.12924263377227874,0.4028181137894704,-1.7301658267235283,0.6851399780413772,1.2982332381292438,-3.199137146940619,0.9906105102839392,0.5920325186985975,-1.5756657094608575,0.3694915758962055,0.624660721738977,-1.7462013005648431,0.18718140422336815,0.36565301043038523,2.814360057768514,-0.26498112404436724,-0.6432586864331711,-1.3378023940443011,-0.22859704156975588,3.1449476594381314,-1.712859008733343,0.08275905112466436,0.7239229047780898,0.257844071013714,2.2410458957105064,1.4677714983330208,-0.051962673048225716,2.010970632904413,-1.358948253209462,-0.7808478314797742,0.20560330517243974,0.16624973109559202,0.5604246155349167,-1.866018644673887,0.44614147827475137,-0.611369140712091,0.0027238092995194862,-1.30646977243653,-0.01941923182823524,-0.6238234402823486,-1.3289863965355218,-0.26914742446147066,1.6890509759960701,0.2598486027203315,1.6886265122852904,0.9710920288285555,1.8473710803009902,-1.9861753376211233,-1.7095315287973882,-1.0303393284328588,1.619970723256026,-0.22396224201606485,0.8726520127007354,2.7113326938898337,-0.6188179469524533,0.7708242133392295,0.43320159247709017,0.5042656856090653,2.696856029992097,0.27389396290682705,0.5439980589963123,1.839992267761342,1.9733563054231504,-1.116925846616767,-1.5800312905685985,1.3380797737123442,2.419601062043282,-0.25166291709576694,1.900802875153532,0.6050402091374425,-1.5310659592084728,-1.1515784138487377,0.7667157793328534,0.376402516166204,-1.6030179141734917,-0.3021094467647757,-1.857361337490624,-2.4187718589274634,1.4269366827737724,0.4040449698332397,-0.1735723614118836,-0.6489193829485567,-0.4076564710265631,0.901793942945823,0.4650352102249079,-0.21375113318231126,-2.762347174394731,1.3687051189434094,2.369816304093707,1.5134586333865787,-2.4620467261810246,1.1655833986738215,-0.8060201348411904,-0.3421912290338831,-1.5644539086984348,-1.3189483995297056,2.2915454023545765,-1.7938184261144765,-0.9223374460791317,1.0381475886493334,-0.4319927587426192,0.5988269037507356,3.4838643999966012,-1.5531901333477367,-1.0474525277414102,-0.5475205414290848,-1.0682642999073626,0.4398954653190532,-0.07691773769138135,-0.9049907191620592,-0.2828219208621531,-2.0548011267258506,2.1949094360484582,0.07535622761782068,0.16648625253309934,-0.3301046522714334,0.6492702984601308,2.536729630415304,1.2881375408047016,2.7855369119634736,-0.6424929810008294,0.23472848139364116,-1.4114920799108748,-1.6684120231512494,0.7021891700520682,0.15689737457002562,0.014110945822253362,-1.3599680160595204,-0.13978538609965308,-3.75298566755174,1.9820970841926426,2.394360526308173,-1.3443785152658236,-0.2552150533106406,0.49664944217113993,0.35424535525568807,0.5328418021264526,0.0796828258833645,0.6384172633536921,1.6051031963111781,1.085550825492418,-0.5551144390995275,1.8547474838995635,1.4601139710674775,-3.160158110469107,0.7211818123866908,0.6960573471402285,1.6416151281672875,-0.5220707898030361,-0.32391515919179886,-0.046126478631723006,-1.6331035018850895,-0.2926943292620458,0.8518175286316019,-0.10912783843739521,0.354135566169013,-0.7274829800043747,-0.18491099568374564,-0.38279342323602117,1.1533980694532129,-1.2375117841677645,0.2089961618827676,-1.024634348544486,-0.6805426150631225,-0.08941313437135534,0.12422212453408155,1.2354664197885294,0.9038307827413404,0.5711699657382334,-1.225798938908364,-1.5181161689941078,-1.0753343788095528,-2.406085262062066,-2.0810208577700813,0.7496003724085493,-0.5406224169698244,1.9257540467581076,-1.0384633745001424,0.5626591039119512,-0.019648421164362273,3.515324650470112,-1.317606176152732,-1.1337538919800023,1.6722164574474014,0.6915517866907108,1.3360908605841897,-1.2338323802663047,-0.8809933035865201,-0.6960778262036483,1.0446965042015743,0.5076007743153503,-0.25486024010461594,-1.3536121277050854,0.6578360519335202,-0.18202252918434186,-0.5015624919028725,-1.834942773045142,-0.7800138212958885,0.08630167019104595,0.8949435150063637,-1.62389908003424,-0.6409024013180135,0.5326433016066126,1.2772543172671316,-1.6502359066551993,0.8837332222109019,0.45427281067120096,1.0024338256443133,1.1759879932631754,0.47825368928889156,0.8689032677321533,1.0583995039715712,0.5197995760996833,-1.9631398482250728,1.1753044284893737,-0.8820071214636446,0.18560663396111987,0.8732631343582569,-1.2215063785452576,-0.5978893110219441,-0.1181095557778763,-2.1697864520748653,-1.4052031080475083,-0.43277039283713997,0.07491963941937829,-1.574087915466437,0.24817707278001866,-0.9707001783209002,0.655557202859939,-1.391543567480252,1.5821927196934393,-1.5356606015888064,-0.8139084736919107,3.097113887803761,-1.2314904088436895,1.7506176430138267,-0.20202522505371626,-1.1209931565940803,-0.1696927066736742,1.7404058892438252,0.6506313298907741,-0.9482833716558736,1.0148538020280258,1.7305941537735519,0.8238472135030763,-0.05578613084211326,0.4699619508573194,0.6241423082673363,0.7667828649452121,-0.8902495042082013,-1.9862677751338875,-1.6040768676283048,1.091728421371032,0.8030566400446397,-0.5473934993030801,0.08208692930365774,-0.507132777758047,0.089183676590319,1.2964970337812067,-0.3086622784773593,2.588417917733394,-1.554615047468256,0.4063170185721888,-0.3654327525717466,-1.5090996894652235,1.9520770805912264,0.31575984728922124,1.1924488015781782,0.2531433922259668,-1.4942485251950965,-0.7041360477617913,-0.5413249021736276,0.292030176159093,-0.966575096180271,-0.524805722043845,0.5343115317916316,-0.8318094859294598,0.6640102139161534,1.6055665736002485,-0.19221432609763783,-1.0642785083002753,-0.1484572504015716,0.8829000078516751,0.37509475524571056,1.304769642145454,-0.050563687964984005,0.676257475804835,0.08675053741996741,0.6944791933579264,-0.13700044621688806,-1.9548090568819212,-2.2378397649797512,-0.49082625483859055,0.37337609049135484,0.4282864474342041,-1.4555789577825289,1.1450867493818642,-0.37330951591394085,1.5452073120508278,1.4897015267333433,1.075178719006814,-1.357197619132314,-0.5009882481024709,-1.8886106388081338,0.014523796760813168,-0.5999576240790846,0.35346793666690274,1.2742870588553958,-0.2533262501426281,0.011932684410986827,-0.4356064273049971,-0.617140269885695,2.3565100470102838,-0.35915384575454323,-0.4746539695101911,-1.1048157217745198,0.2257182194059436,0.9534407504099495,0.7740808600261947,-0.3016298577493968,1.6765030904394365,-0.32626382462291936,0.45394698149443546,0.22143857066728495,0.7457532545099643,1.3686486830437916,1.147781268615976,0.16844014404395957,0.3674087250761395,-0.215941228776745,1.0218011211812206,0.24506622531609798,0.5507638290170849,2.5369999789445927,2.5810970832496793,-1.9189696481640146,-0.05221038284524135,0.05238977197134326,2.68255192205333,-0.9677524790002987,-2.0422586178010267,0.4885759176796022,-0.29824466978546527,-0.4363972585992103,0.6067251272587888,0.8901057875469173,-1.6353163229273366,-1.682092134421891,-0.6634209081745982,0.10449593637757104,-0.21383227096151128,0.11793335212057499,0.5833626938358293,0.4077877257938778,3.2157589659661143,0.3732505460190932,0.053744740292744675,-0.10733577804770754,0.692176274646612,-0.18068174854972674,0.9017860339302224,-0.39781021978558834,0.6174402599961253,-0.8985476285954395,0.10252528304989195,0.7267201193557012,2.342099857657292,1.7513762578404166,-0.49271578899176915,-1.7948785794720639,0.4768111695908731,0.5165776372016626,0.9395220741862957,0.5563144683670443,1.6758689062644194,1.5404185150170306,-2.5793482101122507,-0.4876617598782335,0.1602475365510303,0.4818070940937104,-1.8153677824320793,-0.4314111204282981,-0.0026502369603246256,-0.011744161445276402,6.797948732737339,-0.766502060055031,0.445011629529111,-0.1992144793496028,0.5941702271235124,0.6709117079474737,2.269834595022819,1.7853001770784103,-0.3464039622045363,-1.0435314568441751,0.10349638259558669,0.15089336805832,-1.666338327374914,-0.7084316824062166,2.935794343549035,0.7688931848600737,-1.4099238444057671],"b":-20.588825117860257}})})(typeof self!=='undefined'?self:this);
/* grid3.js (Plan Tracking, Stunde 4): JS-Port von grid3.py + blobs.seg_blobs, für die App-Engine (ohne optischen Fluss).
   G3.palette(frames,w,h) -> 6 Farbzentren (wie blobs.palette_fair, aus Bewegungsbereich)
   G3.blobs(px,w,h,C)      -> Flecken [{x,y,c}] (Farbtonfächer + Fugen + Abstandstransformation), Hautfilter
   G3.cands(B)             -> bis 24 Gitter-Kandidaten (RANSAC 3x3)
   G3.track(Cs,Bs)         -> Viterbi über alle Frames, je Frame {c,u,v,s,n,pts:[{f,x,y,c}]} (9 oben + Seitenpunkte)
   Node-Test: node code/grid3.js <video> out.json   (Video /home/claude/nv/<video>.raw)  -> Ausgabe wie grid3.py für tstick.js */
(function(g){
const PRI={w:[210,210,210],y:[230,220,50],r:[210,40,50],o:[250,130,40],g:[70,200,80],b:[40,100,220]};const NAMES=Object.keys(PRI);
const O={K:24,wj:6,wsz:4,wo:0.5,wmin:5,respx:8,res:0.25,nn:6};
function ft(r,gg,b){const x=Math.max(r,gg,b)+1;return [r/x*150,gg/x*150,b/x*150,x*0.4]}
function d2(a,b){let s=0;for(let i=0;i<4;i++){const d=a[i]-b[i];s+=d*d}return s}
function median(a){if(!a.length)return 0;const s=Float64Array.from(a).sort();const m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2}
function pct(arr,p){const s=Float32Array.from(arr).sort();const k=(s.length-1)*p/100,f=Math.floor(k),c=Math.min(s.length-1,f+1);return s[f]+(s[c]-s[f])*(k-f)}
// Palette aus Pixeln, die sich über die Frames bewegen (Würfel in den Händen)
function palette(frames,w,h){const W=Math.ceil(w/4),H=Math.ceil(h/4),n=frames.length,M=W*H;const act=new Float32Array(M);
 for(let y=0,k=0;y<h;y+=4)for(let x=0;x<w;x+=4,k++){let a=0;for(let c=0;c<3;c++){let s=0,s2=0;for(const F of frames){const v=F[(y*w+x)*4+c];s+=v;s2+=v*v}const m=s/n;a+=Math.sqrt(Math.max(0,s2/n-m*m))}act[k]=a/3}
 const th=pct(act,80);const P=[];
 for(let y=0,k=0;y<h;y+=4)for(let x=0;x<w;x+=4,k++){if(!(act[k]>th))continue;for(const F of frames){const i=(y*w+x)*4;const r=F[i],gg=F[i+1],b=F[i+2];if(Math.max(r,gg,b)>70)P.push(ft(r,gg,b))}}
 const C=NAMES.map(k=>ft(...PRI[k]));if(P.length<60)return C;
 for(let it=0;it<10;it++){const a=new Int8Array(P.length),dm=new Float32Array(P.length);
  for(let i=0;i<P.length;i++){let best=1e18,bj=0;for(let j=0;j<6;j++){const d=d2(P[i],C[j]);if(d<best){best=d;bj=j}}a[i]=bj;dm[i]=best}
  const th2=pct(dm,60);for(let j=0;j<6;j++){const S=[];for(let i=0;i<P.length;i++)if(dm[i]<th2&&a[i]===j)S.push(P[i]);if(S.length>50)for(let q=0;q<4;q++)C[j][q]=median(S.map(p=>p[q]))}}
 return C}
// --- Bildoperationen ---
function gauss(px,w,h,sig){const r=3,K=[];let ks=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/(2*sig*sig));K.push(v);ks+=v}for(let i=0;i<K.length;i++)K[i]/=ks;
 const out=[];for(let c=0;c<3;c++){const t=new Float32Array(w*h),o=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++){let xx=x+i;if(xx<0)xx=-xx;else if(xx>=w)xx=2*w-2-xx;s+=K[i+r]*px[(y*w+xx)*4+c]}t[y*w+x]=s}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++){let yy=y+i;if(yy<0)yy=-yy;else if(yy>=h)yy=2*h-2-yy;s+=K[i+r]*t[yy*w+x]}o[y*w+x]=s}
  out.push(o)}return out}
function ellipse(k){const r=k>>1,c=r,off=[];for(let i=0;i<k;i++){const dy=i-r;const dx=Math.round(c*Math.sqrt(Math.max(0,(r*r-dy*dy)/(r*r))));for(let j=Math.max(c-dx,0);j<Math.min(c+dx+1,k);j++)off.push([j-r,dy])}return off}
function morph(a,w,h,off,isMax){// Ellipse = Zeilenstreifen; je Halbbreite r ein horizontales 1D-Max/Min (schrittweise), dann Zeilen kombinieren
 const N=w*h,rows={};for(const [dx,dy] of off){const r=rows[dy]||[0,0];rows[dy]=[Math.min(r[0],dx),Math.max(r[1],dx)]}
 const R=Math.max(...Object.values(rows).map(r=>r[1]));const hm=[Float32Array.from(a)];
 for(let r=1;r<=R;r++){const p=hm[r-1],o=new Float32Array(N);for(let y=0;y<h;y++){const b=y*w;for(let x=0;x<w;x++){let m=p[b+x];if(x>0){const v=p[b+x-1];if(isMax?v>m:v<m)m=v}if(x<w-1){const v=p[b+x+1];if(isMax?v>m:v<m)m=v}o[b+x]=m}}hm.push(o)}
 const o=new Float32Array(N).fill(isMax?-1e9:1e9);
 for(const dyS in rows){const dy=+dyS,r=rows[dyS][1],H=hm[r];for(let y=0;y<h;y++){const yy=y+dy;if(yy<0||yy>=h)continue;const A=yy*w,B=y*w;for(let x=0;x<w;x++){const v=H[A+x];if(isMax?v>o[B+x]:v<o[B+x])o[B+x]=v}}}
 return o}
function erode3(m,w,h){const o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let ok=1;for(let dy=-1;dy<=1&&ok;dy++){const yy=y+dy;if(yy<0||yy>=h)continue;for(let dx=-1;dx<=1;dx++){const xx=x+dx;if(xx<0||xx>=w)continue;if(!m[yy*w+xx]){ok=0;break}}}o[y*w+x]=ok&&m[y*w+x]}return o}
function cc4(m,w,h){const lab=new Int32Array(w*h);const comps=[];const st=new Int32Array(w*h);
 for(let i=0;i<w*h;i++){if(!m[i]||lab[i])continue;const id=comps.length+1;let sp=0;st[sp++]=i;lab[i]=id;const px=[];
  while(sp){const p=st[--sp];px.push(p);const x=p%w,y=(p/w)|0;
   if(x>0&&m[p-1]&&!lab[p-1]){lab[p-1]=id;st[sp++]=p-1}if(x<w-1&&m[p+1]&&!lab[p+1]){lab[p+1]=id;st[sp++]=p+1}
   if(y>0&&m[p-w]&&!lab[p-w]){lab[p-w]=id;st[sp++]=p-w}if(y<h-1&&m[p+w]&&!lab[p+w]){lab[p+w]=id;st[sp++]=p+w}}
  comps.push(px)}return comps}
function hull(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if(P.length<3)return P;const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const lo=[];for(const p of P){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
 const up=[];for(let i=P.length-1;i>=0;i--){const p=P[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
 up.pop();lo.pop();return lo.concat(up)}
function polyArea(H){let a=0;for(let i=0;i<H.length;i++){const p=H[i],q=H[(i+1)%H.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a)/2}
function minRect(H){if(H.length<3){let xs=H.map(p=>p[0]),ys=H.map(p=>p[1]);return [Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)]}
 let best=null;for(let i=0;i<H.length;i++){const p=H[i],q=H[(i+1)%H.length];let ex=q[0]-p[0],ey=q[1]-p[1];const L=Math.hypot(ex,ey);if(!L)continue;ex/=L;ey/=L;
  let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const r of H){const a=r[0]*ex+r[1]*ey,b=-r[0]*ey+r[1]*ex;if(a<a0)a0=a;if(a>a1)a1=a;if(b<b0)b0=b;if(b>b1)b1=b}
  const A=(a1-a0)*(b1-b0);if(!best||A<best[2])best=[a1-a0,b1-b0,A]}return best?[best[0],best[1]]:[0,0]}
function compact(pts,amin,amax,fill,sol,asp){const A=pts.length;if(A<amin||A>amax)return false;const H=hull(pts);const [rw,rh]=minRect(H);const ra=Math.max((rw+1)*(rh+1),1);const ha=Math.max(polyArea(H),1);
 return A/ra>=fill&&A/ha>=sol&&Math.max(rw,rh)<=asp*Math.max(Math.min(rw,rh),1)}
function distT(sub,bw,bh){// Chamfer 3x3 (wie DIST_L2 Maske 3), Rand = 0
 const W=bw+2,H=bh+2,d=new Float32Array(W*H);const a=0.955,b=1.3693;
 for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)d[(y+1)*W+x+1]=sub[y*bw+x]?1e9:0;
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const k=y*W+x;if(!d[k])continue;d[k]=Math.min(d[k],d[k-1]+a,d[k-W]+a,d[k-W-1]+b,d[k-W+1]+b)}
 for(let y=H-2;y>=1;y--)for(let x=W-2;x>=1;x--){const k=y*W+x;if(!d[k])continue;d[k]=Math.min(d[k],d[k+1]+a,d[k+W]+a,d[k+W+1]+b,d[k+W-1]+b)}
 const o=new Float32Array(bw*bh);for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)o[y*bw+x]=d[(y+1)*W+x+1];return o}
const ELL11=ellipse(11);
function blobs(px,w,h,C,opt){opt=opt||{};const amin=60,amax=3000,fill=0.7,sol=0.85,asp=4,hb=24,smin=0.22,dark=50,split=5,dtk=0.65,bh=4,gq=80;
 const N=w*h;const [R,Gc,Bc]=gauss(px,w,h,0.7);
 const sob=(A)=>{const gx=new Float32Array(N),gy=new Float32Array(N);for(let y=0;y<h;y++){const y0=y>0?y-1:1,y1=y<h-1?y+1:h-2;for(let x=0;x<w;x++){const x0=x>0?x-1:1,x1=x<w-1?x+1:w-2;
   const p=(yy,xx)=>A[yy*w+xx];gx[y*w+x]=Math.abs(p(y0,x1)+2*p(y,x1)+p(y1,x1)-p(y0,x0)-2*p(y,x0)-p(y1,x0));gy[y*w+x]=Math.abs(p(y1,x0)+2*p(y1,x)+p(y1,x1)-p(y0,x0)-2*p(y0,x)-p(y0,x1))}}return [gx,gy]};
 const S=[sob(R),sob(Gc),sob(Bc)];const gm=new Float32Array(N);for(let i=0;i<N;i++){const gx=Math.max(S[0][0][i],S[1][0][i],S[2][0][i]),gy=Math.max(S[0][1][i],S[1][1][i],S[2][1][i]);gm[i]=Math.hypot(gx,gy)}
 const gth=pct(gm,gq);const lum=new Float32Array(N);for(let i=0;i<N;i++)lum[i]=(R[i]+Gc[i]+Bc[i])/3;
 const clo=morph(morph(lum,w,h,ELL11,true),w,h,ELL11,false);
 const q=new Int8Array(N);
 for(let i=0;i<N;i++){const r=R[i],gg=Gc[i],b=Bc[i];const mx=Math.max(r,gg,b),mn=Math.min(r,gg,b);const s=(mx-mn)/(mx+1);const d=mx-mn+1e-6;
  let hh=mx===r?(((gg-b)/d)%6+6)%6:mx===gg?(b-r)/d+2:(r-gg)/d+4;hh*=60;let qq=Math.floor(hh/360*hb)%hb;if(qq<0)qq+=hb;
  if(s<smin)qq=hb;if(mx<dark)qq=hb+1;if(gm[i]>gth||clo[i]-lum[i]>bh)qq=-1;q[i]=qq}
 const out=[],seen=[];
 // erodierte Gruppenmasken in einem Durchgang: Pixel bleibt in Gruppe [a,a+1], wenn alle 3x3-Nachbarn (im Bild) dort liegen
 const g1=new Int16Array(N).fill(-1),g2=new Int16Array(N).fill(-1);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let b1=-9,b2=-9,bad=0;for(let dy=-1;dy<=1&&!bad;dy++){const yy=y+dy;if(yy<0||yy>=h)continue;for(let dx=-1;dx<=1;dx++){const xx=x+dx;if(xx<0||xx>=w)continue;const v=q[yy*w+xx];if(v<0||v>hb){bad=1;break}if(v===b1||v===b2)continue;if(b1===-9)b1=v;else if(b2===-9)b2=v;else{bad=1;break}}}
  if(bad||b1<0)continue;const k=y*w+x;
  if(b2===-9){if(b1===hb)g1[k]=hb;else{g1[k]=b1;g2[k]=(b1+hb-1)%hb}}
  else{if(b1===hb||b2===hb)continue;if((b1+1)%hb===b2)g1[k]=b1;else if((b2+1)%hb===b1)g1[k]=b2}}
 const me=new Uint8Array(N);
 for(let gi=0;gi<=hb;gi++){for(let i=0;i<N;i++)me[i]=(g1[i]===gi||g2[i]===gi)?1:0;
  for(const comp of cc4(me,w,h)){const A=comp.length;if(A<amin||A>split*amax)continue;
   const pts=comp.map(p=>[p%w,(p/w)|0]);let parts=[pts];
   if(!compact(pts,amin,amax,fill,sol,asp)){let x0=1e9,y0=1e9,x1=-1,y1=-1;for(const [x,y] of pts){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    const bw=x1-x0+1,bhh=y1-y0+1,sub=new Uint8Array(bw*bhh);for(const [x,y] of pts)sub[(y-y0)*bw+x-x0]=1;const dt=distT(sub,bw,bhh);let dmx=0;for(const v of dt)if(v>dmx)dmx=v;
    const core=new Uint8Array(bw*bhh);for(let i=0;i<core.length;i++)core[i]=dt[i]>dtk*dmx?1:0;const r=Math.round(dtk*dmx);const E=ellipse(2*r+1);parts=[];
    for(const cp of cc4(core,bw,bhh)){const pm=new Uint8Array(bw*bhh);for(const p of cp){const cx=p%bw,cy=(p/bw)|0;for(const [dx,dy] of E){const xx=cx+dx,yy=cy+dy;if(xx>=0&&yy>=0&&xx<bw&&yy<bhh&&sub[yy*bw+xx])pm[yy*bw+xx]=1}}
     const pp=[];for(let i=0;i<pm.length;i++)if(pm[i])pp.push([i%bw+x0,((i/bw)|0)+y0]);parts.push(pp)}}
   for(const pp of parts){if(!compact(pp,amin,amax,fill,sol,asp))continue;let sx=0,sy=0;for(const [x,y] of pp){sx+=x;sy+=y}const x=sx/pp.length,y=sy/pp.length;
    if(seen.some(o=>Math.abs(x-o[0])<3&&Math.abs(y-o[1])<3))continue;seen.push([x,y]);
    const col=[0,1,2].map(c=>median(pp.map(([xx,yy])=>px[(yy*w+xx)*4+c])));const f=ft(...col);let bj=0,bd=1e18;for(let j=0;j<6;j++){const d=d2(f,C[j]);if(d<bd){bd=d;bj=j}}
    // Hautfilter (wie grid3.py): Median-HSV 5x5 um die Mitte
    const xi=Math.round(x),yi=Math.round(y),H=[],Sa=[];for(let yy=Math.max(yi-2,0);yy<Math.min(yi+3,h);yy++)for(let xx=Math.max(xi-2,0);xx<Math.min(xi+3,w);xx++){const k=(yy*w+xx)*4;const r=px[k],gg=px[k+1],b=px[k+2];const mx=Math.max(r,gg,b),mn=Math.min(r,gg,b);
     let hu=0;if(mx>mn){hu=mx===r?60*(gg-b)/(mx-mn):mx===gg?120+60*(b-r)/(mx-mn):240+60*(r-gg)/(mx-mn);if(hu<0)hu+=360}H.push(Math.round(hu*256/360)%256);Sa.push(mx?Math.round(255*(mx-mn)/mx):0)}
    const hs=median(H)*360/256,ss=median(Sa)/255;const skin=hs<45&&ss>0.2&&ss<0.62;
    if(skin&&opt.skin!==0)continue;out.push({x,y,c:NAMES[bj]})}}}
 return out}
// --- Gitter-Kandidaten (RANSAC) ---
function inv2(a,b,c,d){const D=a*d-b*c;if(Math.abs(D)<1e-9)return null;return [d/D,-b/D,-c/D,a/D]}
function lstsq3(G,P){// G: [1,i,j], P: [x,y] -> o,u,v (Normalgleichungen 3x3)
 const A=[[0,0,0],[0,0,0],[0,0,0]],bx=[0,0,0],by=[0,0,0];for(let k=0;k<G.length;k++){const g=G[k];for(let a=0;a<3;a++){bx[a]+=g[a]*P[k][0];by[a]+=g[a]*P[k][1];for(let b=0;b<3;b++)A[a][b]+=g[a]*g[b]}}
 const det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);const D=det(A);if(Math.abs(D)<1e-9)return null;
 const sol=bb=>[0,1,2].map(c=>det(A.map((row,r)=>row.map((v,cc)=>cc===c?bb[r]:v)))/D);const sx=sol(bx),sy=sol(by);return [[sx[0],sy[0]],[sx[1],sy[1]],[sx[2],sy[2]]]}
function cands(B,smin=12,smax=80){if(B.length<3)return [];const P=B.map(b=>[b.x,b.y]),N=P.length;const D=P.map(p=>P.map(q=>Math.hypot(p[0]-q[0],p[1]-q[1])));const out=[];
 for(let i=0;i<N;i++){const ord=[...Array(N).keys()].sort((a,b)=>D[i][a]-D[i][b]).slice(1,O.nn+1).filter(j=>D[i][j]>smin&&D[i][j]<smax);
  for(let a=0;a<ord.length;a++)for(let b=a+1;b<ord.length;b++){const u=[P[ord[a]][0]-P[i][0],P[ord[a]][1]-P[i][1]],v=[P[ord[b]][0]-P[i][0],P[ord[b]][1]-P[i][1]];const lu=Math.hypot(...u),lv=Math.hypot(...v);
   if(Math.abs(u[0]*v[0]+u[1]*v[1])/(lu*lv)>0.6||Math.max(lu,lv)>2.2*Math.min(lu,lv))continue;const Mi=inv2(u[0],v[0],u[1],v[1]);if(!Mi)continue;const sq=Math.sqrt(lu*lv);
   const R=[],ok=[];for(let k=0;k<N;k++){const dx=P[k][0]-P[i][0],dy=P[k][1]-P[i][1];const A0=Mi[0]*dx+Mi[1]*dy,A1=Mi[2]*dx+Mi[3]*dy;const r0=Math.round(A0),r1=Math.round(A1);
    const ex=(A0-r0)*u[0]+(A1-r1)*v[0],ey=(A0-r0)*u[1]+(A1-r1)*v[1];const rp=Math.hypot(ex,ey);R.push([r0,r1]);ok.push(rp/sq<O.res&&rp<O.respx&&Math.max(Math.abs(r0),Math.abs(r1))<=2)}
   if(ok.filter(Boolean).length<4)continue;
   for(const oa of [-2,-1,0])for(const ob of [-2,-1,0]){const idx=[];const cells=new Set();for(let k=0;k<N;k++)if(ok[k]&&R[k][0]>=oa&&R[k][0]<=oa+2&&R[k][1]>=ob&&R[k][1]<=ob+2){idx.push(k);cells.add(R[k][0]*10+R[k][1])}
    const nc=cells.size;if(nc<O.wmin)continue;const G=idx.map(k=>[1,R[k][0],R[k][1]]);const sol=lstsq3(G,idx.map(k=>P[k]));if(!sol)continue;const [o,uu,vv]=sol;
    const c=[o[0]+(oa+1)*uu[0]+(ob+1)*vv[0],o[1]+(oa+1)*uu[1]+(ob+1)*vv[1]];const ar=Math.sqrt(Math.abs(uu[0]*vv[1]-uu[1]*vv[0])+1e-6);
    let e=0;for(let t=0;t<idx.length;t++){const g=G[t];e+=Math.hypot(o[0]+g[1]*uu[0]+g[2]*vv[0]-P[idx[t]][0],o[1]+g[1]*uu[1]+g[2]*vv[1]-P[idx[t]][1])}e=e/idx.length/ar;
    const Mi2=inv2(uu[0],vv[0],uu[1],vv[1]);if(!Mi2)continue;let nout=0;
    for(let k=0;k<N;k++){const dx=P[k][0]-c[0],dy=P[k][1]-c[1];const a0=Mi2[0]*dx+Mi2[1]*dy,a1=Mi2[2]*dx+Mi2[3]*dy;if(Math.max(Math.abs(a0),Math.abs(a1))>=1.45)continue;const r0=a0-Math.round(a0),r1=a1-Math.round(a1);
     if(Math.hypot(r0*uu[0]+r1*vv[0],r0*uu[1]+r1*vv[1])/ar>O.res)nout++}
    out.push({c,u:uu,v:vv,n:nc,err:e,out:nout})}}}
 out.sort((a,b)=>(-(a.n-O.wo*a.out))-(-(b.n-O.wo*b.out))||a.err-b.err);const ded=[];
 for(const d of out){const s=Math.sqrt(Math.hypot(...d.u)*Math.hypot(...d.v));if(ded.some(e=>Math.hypot(d.c[0]-e.c[0],d.c[1]-e.c[1])<0.3*s&&Math.abs(Math.log(s/e.s))<0.15))continue;d.s=s;ded.push(d);if(ded.length>=O.K)break}
 return ded}
function gridPts(d){const r=[];for(const i of [-1,0,1])for(const j of [-1,0,1])r.push([d.c[0]+i*d.u[0]+j*d.v[0],d.c[1]+i*d.u[1]+j*d.v[1]]);return r}
function gdist(a,b){const A=gridPts(a),B=gridPts(b);let s=0;for(const p of A){let m=1e9;for(const q of B){const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<m)m=d}s+=m}return s/9/Math.max(a.s,1)}
function viterbi(C){const fs=Object.keys(C).map(Number).filter(f=>C[f]&&C[f].length).sort((a,b)=>a-b);const cost={},back={};
 fs.forEach((f,t)=>{const em=C[f].map(d=>-(d.n-3*d.err-O.wo*(d.out||0)));if(!t){cost[f]=em;return}const p=fs[t-1],gap=f-p;cost[f]=[];back[f]=[];
  C[f].forEach((d,k)=>{let bi=0,bv=1e18;C[p].forEach((q,i)=>{const v=cost[p][i]+O.wj*Math.min(gdist(q,d),3)/gap+O.wsz*Math.abs(Math.log(d.s/q.s));if(v<bv){bv=v;bi=i}});cost[f].push(bv+em[k]);back[f].push(bi)})});
 const path={};if(!fs.length)return path;let k=cost[fs[fs.length-1]].reduce((bi,v,i,a)=>v<a[bi]?i:bi,0);
 for(let t=fs.length-1;t>=0;t--){const f=fs[t];path[f]=C[f][k];if(t)k=back[f][k]}return path}
function points(d,w){const P=[];for(const p of gridPts(d))P.push({f:'U',x:p[0],y:p[1]});const nw=Math.hypot(...w);
 for(const [name,e,t] of [['Pu',d.u,d.v],['Mu',[-d.u[0],-d.u[1]],d.v],['Pv',d.v,d.u],['Mv',[-d.v[0],-d.v[1]],d.u]]){const ne=Math.hypot(...e);
  if(e[0]*w[0]+e[1]*w[1]>0.5*ne*nw+1e-9&&nw>0.12*ne)for(const i of [-1,0,1])for(const j of [1,2,3])P.push({f:name,x:d.c[0]+1.5*e[0]+i*t[0]+(j-0.5)*w[0],y:d.c[1]+1.5*e[1]+i*t[1]+(j-0.5)*w[1]})}
 return P}
function sideW(d,B){let best=null;for(let ad=65;ad<=115;ad+=5){const a=ad*Math.PI/180;for(let li=0;li<(O.lmax!=null?O.lmax:8);li++){const L=(0.3+0.1*li)*d.s;const w=[Math.cos(a)*L,Math.sin(a)*L];
  const pts=points(d,w).filter(p=>p.f!=='U');let sc=0;const th=0.3*Math.min(d.s,L*1.5);if(B.length)for(const p of pts){let m=1e9;for(const b of B){const q=Math.hypot(b.x-p.x,b.y-p.y);if(q<m)m=q}if(m<th)sc++}
  sc-=0.01*Math.abs(ad-90)/5;if(!best||sc>best[0])best=[sc,w]}}return best[1]}
function nearCol(p,B,s){let m=1e9,c=null;for(const b of B){const q=Math.hypot(b.x-p.x,b.y-p.y);if(q<m){m=q;c=b.c}}return m<0.3*s?c:null}
// Ganze Verfolgung: Bs[f] = Flecken je Frame (Index = Frame)
function track(Bs){const C={};Bs.forEach((B,f)=>{if(B)C[f]=cands(B)});const path=viterbi(C);const out={};
 for(const f in path){const d=path[f],B=Bs[f]||[];const w=sideW(d,B);const pts=points(d,w).map(p=>({f:p.f,x:p.x,y:p.y,c:nearCol(p,B,d.s)}));out[f]={c:d.c,u:d.u,v:d.v,s:d.s,n:d.n,err:d.err,pts}}
 return out}

// --- Nacht 2 Phase 1: Fusion (grid3-Flecken + Engine-Logo-Gitter + ruhender Hintergrund + weiße Oberseite) ---
// Q = {w,h,s:4,F:[Uint8Array RGB je Frame, Viertelauflösung]}, EP = Engine-Pfad (TR.finish()). Ergebnis wie track().
const FO={bgw:0.6,bt:22,need:7,bon:0.5,lam:2,cap:2,lvmin:0.4,engn:3,eks:[1,1.12,1.25],snr:0.45,snmin:5,K:30,wth:0.5,uni:5,uq:0.9,ucen:2.5,uct:60,op:2,oag:0.6,lc:1,lrad:0.6,lrad2:0.8,lrw:0.48,lrp:0.35,lwi:0.35,lrmax:0.08,lwp:6,lwc:2,lminp:0.08,lminp2:0.15,lminw:0.45};
function lsq(G,P){return lstsq3(G,P)}
function fuse(Bs,EP,Q,o){o=Object.assign({},FO,o||{});const S=Q.s,W=Q.w,H=Q.h,n=Bs.length;
 const ks=[];for(let k=0;k<n;k+=3)if(Q.F[k])ks.push(k);const med=new Uint8Array(W*H*3);const tmp=new Uint8Array(ks.length);
 for(let p=0;p<W*H*3;p++){for(let t=0;t<ks.length;t++)tmp[t]=Q.F[ks[t]][p];const a=Array.from(tmp).sort((x,y)=>x-y);med[p]=a[a.length>>1]}
 const smp=(k,x,y,r,fn)=>{const px=Q.F[k];let m=0,c=0;const st=Math.max(1,S/2);for(let dy=-r;dy<=r;dy+=st)for(let dx=-r;dx<=r;dx+=st){const X=Math.round((x+dx)/S),Y=Math.round((y+dy)/S);m++;if(X<0||Y<0||X>=W||Y>=H){c+=fn(-1);continue}c+=fn((Y*W+X)*3,px)}return c/m};
 const isBg=(k,x,y,r)=>smp(k,x,y,r,(i,px)=>i<0?1:(Math.abs(px[i]-med[i])<o.bt&&Math.abs(px[i+1]-med[i+1])<o.bt&&Math.abs(px[i+2]-med[i+2])<o.bt?1:0))>0.6;
 const white=(k,x,y,r)=>smp(k,x,y,r,(i,px)=>{if(i<0)return 0;const R=px[i],G=px[i+1],B=px[i+2];const mx=Math.max(R,G,B),mn=Math.min(R,G,B);return mx>150&&(mx-mn)<0.28*mx?1:0});
 const cnt=(d,B)=>{let k=0;for(const i of [-1,0,1])for(const j of [-1,0,1]){const x=d.c[0]+i*d.u[0]+j*d.v[0],y=d.c[1]+i*d.u[1]+j*d.v[1];for(const q of B)if(Math.hypot(q.x-x,q.y-y)<0.3*d.s){k++;break}}return k};
 function upC(d,B,f){const ax=[d.u,[-d.u[0],-d.u[1]],d.v,[-d.v[0],-d.v[1]]];const e=ax.slice().sort((a,b)=>a[1]-b[1])[0];if(e[1]>-0.5*Math.hypot(...e))return [];const isU=(e===ax[0]||e===ax[1]);const res=[];
  for(const k of [1,0.8,0.65]){const c=[d.c[0]+1.5*e[0]+1.5*e[0]*k,d.c[1]+1.5*e[1]+1.5*e[1]*k];const uu=isU?[d.u[0]*k,d.u[1]*k]:d.u,vv=isU?d.v:[d.v[0]*k,d.v[1]*k];let m=0;
   for(const i of [-1,0,1])for(const j of [-1,0,1]){const x=c[0]+i*uu[0]+j*vv[0],y=c[1]+i*uu[1]+j*vv[1];let hit=false;for(const q of B)if(Math.hypot(q.x-x,q.y-y)<0.3*d.s){hit=true;break}if(hit||white(f,x,y,Math.max(2,Math.round(0.18*d.s)))>o.wth)m++}
   if(m>=o.need)res.push({c,u:uu,v:vv,s:Math.sqrt(Math.hypot(...uu)*Math.hypot(...vv)),n:Math.min(9,d.n+o.bon),err:d.err,out:d.out||0})}return res}
 function snap(d,B){let g=d;for(let it=0;it<3;it++){const G=[],P=[];for(const i of [-1,0,1])for(const j of [-1,0,1]){const x=g.c[0]+i*g.u[0]+j*g.v[0],y=g.c[1]+i*g.u[1]+j*g.v[1];let bm=1e9,bq=null;for(const q of B){const t=Math.hypot(q.x-x,q.y-y);if(t<bm){bm=t;bq=q}}if(bq&&bm<o.snr*g.s){G.push([1,i,j]);P.push([bq.x,bq.y])}}
  if(G.length<o.snmin)return it?g:null;const A=lsq(G,P);if(!A)return it?g:null;const s=Math.sqrt(Math.hypot(...A[1])*Math.hypot(...A[2]));if(!(s>0.6*d.s&&s<1.6*d.s))return it?g:null;g={c:A[0],u:A[1],v:A[2],s,err:0,out:0};g.n=cnt(g,B)}return g}
 const C={};
 Bs.forEach((B,f)=>{if(!B||!Q.F[f])return;let cs=cands(B);const ex=[];for(const d of cs.slice(0,o.K))for(const u of upC(d,B,f))ex.push(u);
  const ep=EP&&EP[f];const hasL=ep&&(ep.lv||0)>=o.lvmin;
  if(hasL)for(const k of o.eks){const e={c:[ep.cx,ep.cy],u:[ep.ux*k,ep.uy*k],v:[ep.vx*k,ep.vy*k],s:ep.sp*k,err:0,out:0};e.n=Math.max(cnt(e,B),o.engn*(ep.q||0));ex.push(e);const r=snap(e,B);if(r)ex.push(r)}
  if(o.uni&&ep&&!hasL&&ep.cells&&ep.cells.length===9&&ep.cells.every(c=>c===ep.cells[0])&&(ep.q||0)>=o.uq){const e={c:[ep.cx,ep.cy],u:[ep.ux,ep.uy],v:[ep.vx,ep.vy],s:ep.sp,err:0,out:0};e.n=o.uni;
   if(o.ucen){const px=Q.F[f];const X0=Math.round(ep.cx/S),Y0=Math.round(ep.cy/S),R=Math.round(o.ucen*ep.sp/S);const i0=(Y0*W+X0)*3;if(X0>=0&&Y0>=0&&X0<W&&Y0<H){const m=[px[i0],px[i0+1],px[i0+2]];let sx=0,sy=0,sn=0;
    for(let y=Y0-R;y<=Y0+R;y++)for(let x=X0-R;x<=X0+R;x++){if(x<0||y<0||x>=W||y>=H)continue;const i=(y*W+x)*3;if(Math.abs(px[i]-m[0])+Math.abs(px[i+1]-m[1])+Math.abs(px[i+2]-m[2])<o.uct){sx+=x;sy+=y;sn++}}
    if(sn>4)e.c=[(sx/sn)*S,(sy/sn)*S]}}
   ex.push(e)}
  cs=cs.concat(ex);
  for(const d of cs){let nb=0;for(const i of [-1,0,1])for(const j of [-1,0,1])if(isBg(f,d.c[0]+i*d.u[0]+j*d.v[0],d.c[1]+i*d.u[1]+j*d.v[1],Math.max(2,Math.round(0.2*d.s))))nb++;
   d.n=d.n-o.bgw*nb;if(hasL)d.n-=o.lam*Math.min(Math.hypot(d.c[0]-ep.cx,d.c[1]-ep.cy)/d.s,o.cap)}C[f]=cs});
 const path=viterbi(C);const out={};
 for(const f in path){const d=path[f],B=Bs[f]||[];const w=sideW(d,B);const pts=points(d,w).map(p=>({f:p.f,x:p.x,y:p.y,c:nearCol(p,B,d.s)}));out[f]={c:d.c,u:d.u,v:d.v,s:d.s,n:d.n,err:d.err,pts}}
 // Stunde 2: Ausreißer (Mitte springt >= op Sticker weg, Nachbarn einig) -> aus Nachbarn vorhergesagt, markiert pred
 if(o.op){const ks=Object.keys(out).map(Number).sort((a,b)=>a-b);const src=Object.assign({},out);for(let t=1;t<ks.length-1;t++){const f=ks[t],p=ks[t-1],q=ks[t+1];if(q-p>4)continue;const A=src[p],B=src[q],Cc=src[f];const s=Math.min(A.s,B.s);
  if(Math.hypot(A.c[0]-B.c[0],A.c[1]-B.c[1])/s>o.oag*(q-p))continue;const k=(f-p)/(q-p);const ic=[A.c[0]+(B.c[0]-A.c[0])*k,A.c[1]+(B.c[1]-A.c[1])*k];if(Math.hypot(Cc.c[0]-ic[0],Cc.c[1]-ic[1])/s<o.op)continue;
  const dx=ic[0]-A.c[0],dy=ic[1]-A.c[1];out[f]={c:ic,u:A.u,v:A.v,s:A.s+(B.s-A.s)*k,n:0,err:0,pred:1,pts:A.pts.map(P=>({f:P.f,x:P.x+dx,y:P.y+dy,c:null}))}}}
 if(o.lc)logoCap(out,EP,Q,o);
 return out}

// Nacht 2 Stunde 3: Logo-Kappe als Anker. Mitte der Oberseite auf die weiße Kappe mit blauem Aufdruck setzen (Suche im Umkreis lrad*s, mit Engine-Logo lv,
// sonst lrad2*s), ganzes Gitter verschieben. Aufdruck darf den Ring um die Kappe nicht berühren (sonst blauer Nachbarsticker). Q in Auflösung 1/Q.s.
function logoCap(out,EP,Q,o){const S=Q.s,W=Q.w,H=Q.h;const cls=(R,G,B)=>{const mx=Math.max(R,G,B),mn=Math.min(R,G,B);if(B>140&&B-R>50&&B-G>15&&R<170)return 1;if(mx>150&&mx-mn<0.3*mx)return 2;return 0};
 for(const k in out){const f=+k,t=out[k],e=EP&&EP[f];if(t.pred||!Q.F[f])continue;const hasL=e&&(e.lv||0)>=o.lvmin;const s=t.s/S,px=Q.F[f];
  const R=Math.ceil((hasL?o.lrad:o.lrad2)*s),rw=o.lrw*s,rp=o.lrp*s,x0=Math.round(t.c[0]/S),y0=Math.round(t.c[1]/S),M=Math.ceil(R+rw+1),Wd=2*M+1,K=new Int8Array(Wd*Wd).fill(-1);
  for(let y=-M;y<=M;y++)for(let x=-M;x<=M;x++){const X=x0+x,Y=y0+y;if(X<0||Y<0||X>=W||Y>=H)continue;const i=(Y*W+X)*3;K[(y+M)*Wd+x+M]=cls(px[i],px[i+1],px[i+2])}
  const st=Math.max(1,Math.round(2/S)),rc=Math.ceil(rw);let best=null;
  for(let cy=-R;cy<=R;cy+=st)for(let cx=-R;cx<=R;cx+=st){if(cx*cx+cy*cy>R*R)continue;let np=0,nw=0,no=0,n=0,ni=0,nwi=0,nr=0,npr=0;
   for(let y=-rc;y<=rc;y+=st)for(let x=-rc;x<=rc;x+=st){const d=x*x+y*y;if(d>rw*rw)continue;const c=K[(cy+y+M)*Wd+cx+x+M];if(c<0)continue;n++;
    if(d<=rp*rp){ni++;if(c===2)nwi++}else{nr++;if(c===1)npr++}if(c===1&&d<=rp*rp)np++;else if(c===2)nw++;else no++}
   if(!n||!ni||nwi/ni<o.lwi||(nr&&npr/nr>o.lrmax))continue;const sc=o.lwp*np/n+nw/n-o.lwc*no/n;if(!best||sc>best.sc)best={sc,cx,cy,p:np/n,w:nw/n}}
  if(!best||best.p<(hasL?o.lminp:o.lminp2)||best.w<o.lminw)continue;
  let sx=0,sy=0,sn=0;const rq=Math.ceil(rp);for(let y=-rq;y<=rq;y++)for(let x=-rq;x<=rq;x++){if(x*x+y*y>rp*rp)continue;if(K[(best.cy+y+M)*Wd+best.cx+x+M]===1){sx+=best.cx+x;sy+=best.cy+y;sn++}}
  const nx=(x0+(sn?sx/sn:best.cx))*S,ny=(y0+(sn?sy/sn:best.cy))*S,dx=nx-t.c[0],dy=ny-t.c[1];t.c=[nx,ny];t.pts=t.pts.map(p=>Object.assign({},p,{x:p.x+dx,y:p.y+dy}));t.cap=1}
 return out}
// Viertelauflösung RGB eines Frames für fuse
function quarter(px,w,h,S){S=S||4;const W=Math.floor(w/S),H=Math.floor(h/S),q=new Uint8Array(W*H*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=((y*S)*w+x*S)*4,j=(y*W+x)*3;q[j]=px[i];q[j+1]=px[i+1];q[j+2]=px[i+2]}return {q,W,H}}
g.G3={palette,blobs,cands,viterbi,track,points,fuse,logoCap,quarter,opt:O,fopt:FO};
})(typeof self!=='undefined'?self:(typeof globalThis!=='undefined'?globalThis:this));
/* NOBTIME Reconstruct Engine v1
   Laeuft im Web Worker und in Node. Keine Abhaengigkeiten.
   Eingabe: Frames (RGBA, klein skaliert), Scramble. Ausgabe: Zuege, Zeiten, Schritte, Tracking. */
(function(root){
'use strict';
const FACES='URFDLB';
const COLS='wrgyob';            // Farbe der Seite im gelösten Zustand (WCA): U w, R r, F g, D y, L o, B b
const CLS={w:0,y:1,r:2,o:3,g:4,b:5};
const FACECLS=[...COLS].map(c=>CLS[c]);   // Seitenindex -> Farbklasse
// ---------- Würfelmodell (54 Sticker, Reihenfolge URFDLB, Zeilen wie Standard-Netz)
const NRM={U:[0,1,0],R:[1,0,0],F:[0,0,1],D:[0,-1,0],L:[-1,0,0],B:[0,0,-1]};
const RT={U:[1,0,0],R:[0,0,-1],F:[1,0,0],D:[1,0,0],L:[0,0,1],B:[-1,0,0]};
const DN={U:[0,0,1],R:[0,-1,0],F:[0,-1,0],D:[0,0,-1],L:[0,-1,0],B:[0,-1,0]};
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const ST=[];const KEY={};
for(let f=0;f<6;f++){const F=FACES[f];for(let r=0;r<3;r++)for(let c=0;c<3;c++){const p=add(add(NRM[F],RT[F],c-1),DN[F],r-1);const i=f*9+r*3+c;ST.push({p,n:NRM[F]});KEY[p.join()+'|'+NRM[F].join()]=i}}
function rot90(v,a){const c=cross(a,v),d=dot(a,v);return [-c[0]+d*a[0],-c[1]+d*a[1],-c[2]+d*a[2]]} // -90° um a (im Uhrzeigersinn von aussen)
function permFor(axis,layerTest){const P=new Int16Array(54);for(let i=0;i<54;i++)P[i]=i;
 for(let i=0;i<54;i++){const s=ST[i];if(!layerTest(s.p))continue;const np=rot90(s.p,axis),nn=rot90(s.n,axis);const j=KEY[np.join()+'|'+nn.join()];P[j]=i}return P}
const BASE={};
for(const F of FACES){const a=NRM[F];BASE[F]=permFor(a,p=>dot(p,a)===1)}
BASE.x=permFor(NRM.R,()=>true);BASE.y=permFor(NRM.U,()=>true);BASE.z=permFor(NRM.F,()=>true);
function compose(P,Q){const R=new Int16Array(54);for(let i=0;i<54;i++)R[i]=P[Q[i]];return R} // erst P, dann Q
const MOVES={};const MOVE_NAMES=[];
for(const F of [...FACES,'x','y','z']){const p1=BASE[F],p2=compose(p1,p1),p3=compose(p2,p1);MOVES[F]=p1;MOVES[F+'2']=p2;MOVES[F+"'"]=p3;if(FACES.includes(F))MOVE_NAMES.push(F,F+'2',F+"'")}
function wide(face,suffix){ // r = L + x usw.
 const m={r:['L','x'],l:['R',"x'"],u:['D','y'],d:['U',"y'"],f:['B','z'],b:['F',"z'"]}[face];const k={'':1,'2':2,"'":3}[suffix];
 let P=MOVES[m[0]+(suffix)];const rot=m[1].length>1?3:1;for(let i=0;i<k*rot%4;i++)P=compose(P,MOVES[m[1][0]]);return P}
function slice(face,suffix){const k={'':1,'2':2,"'":3}[suffix];const inv={'':"'",'2':'2',"'":''}[suffix];
 if(face==='M'){let P=compose(MOVES['R'+suffix],MOVES['L'+inv]);for(let i=0;i<(4-k)%4;i++)P=compose(P,MOVES.x);return P}
 if(face==='E'){let P=compose(MOVES['U'+suffix],MOVES['D'+inv]);for(let i=0;i<(4-k)%4;i++)P=compose(P,MOVES.y);return P}
 if(face==='S'){let P=compose(MOVES['F'+inv],MOVES['B'+suffix]);for(let i=0;i<k;i++)P=compose(P,MOVES.z);return P}}
function permOf(tok){if(MOVES[tok])return MOVES[tok];const f=tok[0],s=tok.slice(1);if('rludfb'.includes(f))return wide(f,s);if('MES'.includes(f))return slice(f,s);throw new Error('Zug unbekannt: '+tok)}
function solved(){const s=new Uint8Array(54);for(let i=0;i<54;i++)s[i]=Math.floor(i/9);return s}
function apply(s,tok){const P=typeof tok==='string'?permOf(tok):tok;const o=new Uint8Array(54);for(let i=0;i<54;i++)o[i]=s[P[i]];return o}
function applySeq(s,seq){for(const t of seq.trim().split(/\s+/).filter(Boolean))s=apply(s,t);return s}
function isSolved(s){for(let f=0;f<6;f++)for(let i=1;i<9;i++)if(s[f*9+i]!==s[f*9])return false;return true}
function inv(tok){return tok.endsWith("'")?tok.slice(0,-1):tok.endsWith('2')?tok:tok+"'"}
function invSeq(seq){return seq.trim().split(/\s+/).filter(Boolean).reverse().map(inv).join(' ')}
// ---------- Farberkennung
function classify(px,w,h,th){ // px RGBA -> Int8Array Klassen
 th=th||{};const out=new Int8Array(w*h);const ro=th.ro||12,oy=th.oy||38,yg=th.yg||75,gb=th.gb||170,bp=th.bp||262;
 for(let i=0,j=0;i<w*h;i++,j+=4){const r=px[j],g=px[j+1],b=px[j+2];const mx=Math.max(r,g,b),mn=Math.min(r,g,b);const v=mx,s=mx?255*(mx-mn)/mx:0;
  let c=-1;
  let hw=-1;if(mx>mn){const d=mx-mn;if(mx===r)hw=60*(((g-b)/d)%6);else if(mx===g)hw=60*((b-r)/d+2);else hw=60*((r-g)/d+4);if(hw<0)hw+=360}
  const wsm=(hw>=(th.wbh0||165)&&hw<=(th.wbh1||250))?(th.wsb!=null?th.wsb:(th.wsmax||70)):(th.wsmax||70);
  if(s<wsm&&v>(th.wv||150))c=0;
  else if(th.amb!==0&&hw>=(th.wbh0||165)&&hw<=(th.wbh1||250)&&v>(th.wv||150)&&s<(th.amb||200))c=-2; // hell und bläulich: Weiß im Schatten oder Blau, unsicher
  else if(s>(th.smin||95)&&v>70){let hh;const d=mx-mn;if(mx===r)hh=60*(((g-b)/d)%6);else if(mx===g)hh=60*((b-r)/d+2);else hh=60*((r-g)/d+4);if(hh<0)hh+=360;
   if((hh<ro||hh>330)&&s>(th.rs||120))c=2;else if(hh>=ro&&hh<oy&&s>(th.rs||120))c=3;else if(hh<oy||hh>330)c=-1;else if(hh<yg)c=1;else if(hh<gb)c=4;else if(hh<bp)c=5}
  out[i]=c}
 return out}
// ---------- Gitter-Erkennung (eine Seite mit 3x3 Stickern)
const SAMP=[[0,0],[.24,.24],[.24,-.24],[-.24,.24],[-.24,-.24]];
function readGrid(cm,w,h,cx,cy,ux,uy,vx,vy){ // liefert {cells:[9 Klassen|-1], cons:Anzahl stimmiger Felder, score}
 const cells=new Array(9);let cons=0,score=0;
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){const cnt=[0,0,0,0,0,0];let n=0;
  for(const [a,b] of SAMP){const x=Math.round(cx+(j-1+b)*ux+(i-1+a)*vx),y=Math.round(cy+(j-1+b)*uy+(i-1+a)*vy);if(x<0||y<0||x>=w||y>=h)continue;const c=cm[y*w+x];if(c>=0){cnt[c]++;n++}}
  let best=-1,bc=0;for(let k=0;k<6;k++)if(cnt[k]>bc){bc=cnt[k];best=k}
  const ok=bc>=4||(i===1&&j===1&&bc>=3);cells[i*3+j]=ok?best:-1;if(ok){cons++;score+=bc}else score+=bc*0.3}
 // Nachbarfelder sollten sich meist unterscheiden oder gleich sein: kein Strafterm, Konsistenz reicht
 const set=new Set(cells.filter(c=>c>=0));if(set.size===1&&cons>=8&&!cells.every(c=>c===0))score-=12;
 return {cells,cons,score}}
function searchGrid(cm,w,h,prev,spGuess,spBase){
 const spMin=(spBase||spGuess)*0.55,spMax=(spBase||spGuess)*1.7;
 // Grobsuche (ganzes Bild) oder lokale Suche um den letzten Treffer
 let best=null;const angs=[];for(let a=0;a<90;a+=7.5)angs.push(a*Math.PI/180);
 const scales=[];const sp0=prev?prev.sp:spGuess;for(const k of (prev?[0.85,0.93,1,1.08,1.17]:[0.6,0.75,0.9,1.05,1.25,1.5]))scales.push(sp0*k);
 let x0,x1,y0,y1,st;
 if(prev){const R=prev.sp*1.6;x0=prev.cx-R;x1=prev.cx+R;y0=prev.cy-R;y1=prev.cy+R;st=Math.max(2,prev.sp/7)}
 else{x0=w*0.08;x1=w*0.92;y0=h*0.1;y1=h*0.9;st=Math.max(3,sp0/4)}
 for(const sp of scales)for(const a of angs){const ux=Math.cos(a)*sp,uy=Math.sin(a)*sp,vx=-uy,vy=ux;
  for(let cy=y0;cy<=y1;cy+=st)for(let cx=x0;cx<=x1;cx+=st){const g=readGrid(cm,w,h,cx,cy,ux,uy,vx,vy);
   if(!best||g.score>best.score){best={...g,cx,cy,ux,uy,vx,vy,sp,a}}}}
 if(!best)return null;
 // Feinsuche
 let improved=true,step=st/2;
 while(step>0.6){improved=false;for(const [dx,dy,ds,da] of [[step,0,0,0],[-step,0,0,0],[0,step,0,0],[0,-step,0,0],[0,0,step/3,0],[0,0,-step/3,0],[0,0,0,0.04],[0,0,0,-0.04]]){
   const sp=best.sp+ds,a=best.a+da,cx=best.cx+dx,cy=best.cy+dy;if(sp<spMin||sp>spMax)continue;const ux=Math.cos(a)*sp,uy=Math.sin(a)*sp;const g=readGrid(cm,w,h,cx,cy,ux,uy,-uy,ux);
   if(g.score>best.score+1e-9){best={...g,cx,cy,ux,uy,vx:-uy,vy:ux,sp,a};improved=true}}
  if(!improved)step/=2}
 return best}
function estimateSp(cm,w,h){ // typische Stickergrösse aus zusammenhängenden Farbflächen
 const seen=new Uint8Array(w*h);const sizes=[];const st=[];
 for(let i=0;i<w*h;i++){if(seen[i]||cm[i]<0)continue;const c=cm[i];let n=0,minx=1e9,maxx=-1,miny=1e9,maxy=-1;st.length=0;st.push(i);seen[i]=1;
  while(st.length){const k=st.pop();n++;const x=k%w,y=(k/w)|0;if(x<minx)minx=x;if(x>maxx)maxx=x;if(y<miny)miny=y;if(y>maxy)maxy=y;
   for(const q of [k-1,k+1,k-w,k+w]){if(q<0||q>=w*h||seen[q]||cm[q]!==c)continue;if(Math.abs((q%w)-x)>1)continue;seen[q]=1;st.push(q)}}
  const bw=maxx-minx+1,bh=maxy-miny+1;if(n>20&&bw<w/4&&bh<h/4&&n>0.55*bw*bh&&bw/bh<1.6&&bh/bw<1.6)sizes.push(Math.sqrt(n))}
 if(!sizes.length)return Math.min(w,h)/10;sizes.sort((a,b)=>a-b);return sizes[Math.floor(sizes.length*0.6)]*1.12}
// ---------- Beobachtung gegen Zustand bewerten
const ROTG=[[0,1,2,3,4,5,6,7,8],[6,3,0,7,4,1,8,5,2],[8,7,6,5,4,3,2,1,0],[2,5,8,1,4,7,0,3,6]];
function obsScore(s,ob){ // beste Übereinstimmung über die Seite mit passender Mitte und 4 Drehungen
 const cc=ob.cells[4];if(cc<0)return {sc:0,rot:-1,face:-1};let f=-1;for(let k=0;k<6;k++)if(FACECLS[s[k*9+4]]===cc){f=k;break}
 if(f<0)return {sc:0,rot:-1,face:-1};let best=-1e9,br=0;
 for(let r=0;r<4;r++){let m=0,x=0;const R=ROTG[r];for(let i=0;i<9;i++){if(i===4)continue;const o=ob.cells[i];if(o<0)continue;if(FACECLS[s[f*9+R[i]]]===o)m++;else x++}const sc=m-1.6*x;if(sc>best){best=sc;br=r}}
 return {sc:best,rot:br,face:f}}
// ---------- Hauptablauf: Beam-Suche, die Beobachtung wird mit den erwarteten Farben gesucht
const SAMP9=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(const [a,b] of SAMP)SAMP9.push([j-1+b,i-1+a,i*3+j]);
function patScore(cm,w,h,g,pat){let m=0,n=0;for(const [a,b,k] of SAMP9){const x=Math.round(g.cx+a*g.ux+b*g.vx),y=Math.round(g.cy+a*g.uy+b*g.vy);n++;if(x<0||y<0||x>=w||y>=h)continue;const c=cm[y*w+x];if(c===pat[k])m++;else if(c>=0)m-=0.5}return m/n}
function rotPat(p,r){const R=ROTG[r];return R.map(i=>p[i])}
function refine(cm,w,h,g0,pat,sp0){let g={...g0},best=patScore(cm,w,h,g,pat);
 for(const st of [3,1.5,0.75]){let imp=true,it=0;while(imp&&it++<12){imp=false;
  for(const k of ['cx','cy','ux','uy','vx','vy'])for(const d of [st,-st]){const t={...g};t[k]+=d*(k[0]==='c'?1:0.5);const L=Math.hypot(t.ux,t.uy),M=Math.hypot(t.vx,t.vy);if(L<sp0*0.6||M<sp0*0.6||L>sp0*1.6||M>sp0*1.6||L/M>1.8||M/L>1.8||Math.abs(t.ux*t.vx+t.uy*t.vy)/(L*M)>0.45)continue;if(Math.abs(t.ux*t.vy-t.uy*t.vx)<1e-6||(t.ux*t.vy-t.uy*t.vx)*(g0.ux*g0.vy-g0.uy*g0.vx)<0)continue;const v=patScore(cm,w,h,t,pat);if(v>best+1e-9){best=v;g=t;imp=true}}}}
 return {g,s:best}}
function globalSearch(cm,w,h,pats,spG){ // pats: [{pat,face}] -> bestes {g,s,face,rot}
 let best=null;const angs=[];for(let a=0;a<90;a+=7.5)angs.push(a*Math.PI/180);const st=Math.max(3,spG/4);
 const PR=[];for(const p of pats)for(let r=0;r<4;r++)PR.push({pat:rotPat(p.pat,r),face:p.face,rot:r});
 for(const k of [0.75,0.9,1.05,1.25,1.5])for(const a of angs){const sp=spG*k,ux=Math.cos(a)*sp,uy=Math.sin(a)*sp;
  for(let cy=h*0.08;cy<h*0.92;cy+=st)for(let cx=w*0.06;cx<w*0.94;cx+=st){const g={cx,cy,ux,uy,vx:-uy,vy:ux};
   // schneller Vortest mit der Mitte
   for(const q of PR){const v=patScore(cm,w,h,g,q.pat);if(!best||v>best.s)best={g,s:v,face:q.face,rot:q.rot,pat:q.pat}}}}
 if(best){const r=refine(cm,w,h,best.g,best.pat,spG);best.g=r.g;best.s=r.s}return best}
function finish(s,d){if(isSolved(s))return [];if(d===0)return null;for(const m of MOVE_NAMES){const t=apply(s,m);const r=finish(t,d-1);if(r)return [m].concat(r)}return null}
function activity(frames,w,h){ // Pixel, die sich im Video verändern (Würfel, Hände); Statisches (Matte, Logo, Timer) fällt raus
 const n=Math.min(48,frames.length);const idx=[];for(let i=0;i<n;i++)idx.push(Math.floor(i*(frames.length-1)/Math.max(1,n-1)));
 const S1=new Float32Array(w*h),S2=new Float32Array(w*h);
 for(const i of idx){const px=frames[i].px;for(let p=0;p<w*h;p++){const v=(px[p*4]+px[p*4+1]+px[p*4+2])/3;S1[p]+=v;S2[p]+=v*v}}
 const sd=new Float32Array(w*h);for(let p=0;p<w*h;p++){const m=S1[p]/n;sd[p]=Math.sqrt(Math.max(0,S2[p]/n-m*m))}
 const m=new Uint8Array(w*h);for(let p=0;p<w*h;p++)m[p]=sd[p]>22?1:0;
 // dilatieren (Kastenfilter)
 const R=Math.round(Math.min(w,h)/40);const o=new Uint8Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!m[y*w+x])continue;for(let dy=-R;dy<=R;dy++){const yy=y+dy;if(yy<0||yy>=h)continue;for(let dx=-R;dx<=R;dx++){const xx=x+dx;if(xx>=0&&xx<w)o[yy*w+xx]=1}}}
 return o}
function localSearch(cm,w,h,g0,pats,spRef){ // breitere Suche um die letzte Lage
 const a0=Math.atan2(g0.uy,g0.ux),sp0=(Math.hypot(g0.ux,g0.uy)+Math.hypot(g0.vx,g0.vy))/2;const st=Math.max(2,spRef/3.2),R=spRef*1.9;let best=null;
 for(const da of [-0.2,0,0.2])for(const k of [0.9,1.1]){const a=a0+da,sp=Math.min(spRef*1.4,Math.max(spRef*0.75,sp0*k)),ux=Math.cos(a)*sp,uy=Math.sin(a)*sp;
  for(let cy=g0.cy-R;cy<=g0.cy+R;cy+=st)for(let cx=g0.cx-R;cx<=g0.cx+R;cx+=st){const g={cx,cy,ux,uy,vx:-uy,vy:ux};for(const p of pats){const v=patScore(cm,w,h,g,p);if(!best||v>best.s)best={g,s:v,p}}}}
 if(best){const r=refine(cm,w,h,best.g,best.p,spRef);best.g=r.g;best.s=r.s}return best}
function motionStartEnd(frames,w,h){ // Start/Ende über Bewegung im Bild
 const act=activity(frames,w,h);const m=[0];for(let k=1;k<frames.length;k++){const a=frames[k].px,b=frames[k-1].px;let d=0,n=0;for(let p=0;p<w*h;p+=3){if(!act[p])continue;d+=Math.abs(a[p*4]-b[p*4])+Math.abs(a[p*4+1]-b[p*4+1]);n++}m.push(n?d/n:0)}
 const srt=[...m].sort((x,y)=>x-y);const thr=srt[Math.floor(srt.length*0.35)]*2.2+2;let s=0,e=frames.length-1;
 for(let k=1;k<m.length-3;k++)if(m[k]>thr&&m[k+1]>thr&&m[k+2]>thr){s=k;break}
 for(let k=m.length-1;k>s;k--)if(m[k]>thr&&m[k-1]>thr){e=k;break}
 return {start:frames[s].t,end:frames[e].t}}
function facePat(s,f){const p=new Array(9);for(let i=0;i<9;i++)p[i]=FACECLS[s[f*9+i]];return p}
function beamRun(frames,w,h,start,opt,progress){
 const B=opt.beam||120,LAM=opt.lam||1.2,WT=opt.wt||7,TH=opt.obsTh||0.42;
 const ROTS=['y','y2',"y'",'x','x2',"x'",'z',"z'"];
 const singles=MOVE_NAMES.map(n=>({n:[n],P:MOVES[n],c:1})).concat(ROTS.map(n=>({n:[n],P:MOVES[n],c:0.55})));
 const doubles=[];for(const a of MOVE_NAMES)for(const b of MOVE_NAMES)if(a[0]!==b[0])doubles.push({n:[a,b],P:compose(MOVES[a],MOVES[b])});
 const ests=[];for(let i=0;i<frames.length;i+=Math.max(1,Math.floor(frames.length/12)))ests.push(estimateSp(classify(frames[i].px,w,h,opt.th),w,h));ests.sort((a,b)=>a-b);
 const spG=opt.sp||ests[ests.length>>1]*1.2;
 const act=opt.noAct?null:activity(frames,w,h);
 const ORI=['','y','y2',"y'",'x','x y','x y2',"x y'",'x2','x2 y','x2 y2',"x2 y'","x'","x' y","x' y2","x' y'",'z','z y','z y2',"z y'","z'","z' y","z' y2","z' y'"];
 let hyps=ORI.map(o=>({s:o?applySeq(start,o):start,ll:0,mv:[],ori:o}));let grid=null,up=0,sp=spG,spRef=spG,lost=99;const track=[];
 const keyOf=s=>String.fromCharCode.apply(null,s);
 for(let k=0;k<frames.length;k++){const cm=classify(frames[k].px,w,h,opt.th);if(act)for(let p=0;p<w*h;p++)if(!act[p])cm[p]=-1;
  // Kinder erzeugen
  const map=new Map();const push=(s,ll,mv)=>{const key=keyOf(s);const o=map.get(key);if(!o||o.ll<ll)map.set(key,{s,ll,mv})};
  for(const hp of hyps){push(hp.s,hp.ll,hp.mv);for(const m of singles)push(apply(hp.s,m.P),hp.ll-LAM*m.c,hp.mv.concat([{m:m.n[0],k}]));
   if(lost<3)for(const m of doubles)push(apply(hp.s,m.P),hp.ll-2.3*LAM,hp.mv.concat([{m:m.n[0],k},{m:m.n[1],k}]))}
  let cand=[...map.values()].sort((a,b)=>b.ll-a.ll).slice(0,B*3);
  // Gitter finden
  if(!grid||lost>4){const pats=[];for(const c of cand.slice(0,8))pats.push({pat:facePat(c.s,0),face:0});const gs=globalSearch(cm,w,h,pats,spRef);
   if(gs&&gs.s>TH&&(!grid||gs.s>(opt._last||0)+0.05||lost>4)){grid=gs.g;up=gs.face;lost=0}}
  let obsOk=false;const pscore=new Map();
  if(grid){// beste Lage für die vorderen Muster
   const seen=new Set();const pl=[];for(const c of cand.slice(0,80)){const p=facePat(c.s,up);const key=p.join('');if(seen.has(key))continue;seen.add(key);for(let r=0;r<4;r++)pl.push(rotPat(p,r));if(seen.size>=6)break}
   const ls=localSearch(cm,w,h,grid,pl,spRef);let bestG=ls?ls.g:grid,bestS=ls?ls.s:-9;
   opt._last=bestS;if(bestS>TH){grid=bestG;sp=(Math.hypot(grid.ux,grid.uy)+Math.hypot(grid.vx,grid.vy))/2;spRef=spRef*0.97+Math.max(sp,spRef*0.85)*0.03;obsOk=true;lost=0}else lost++;
   if(obsOk)for(const c of cand){const p=facePat(c.s,up);const key=p.join('');let v=pscore.get(key);if(v===undefined){v=-9;for(let r=0;r<4;r++)v=Math.max(v,patScore(cm,w,h,grid,rotPat(p,r)));pscore.set(key,v)}c.ll+=WT*(v-0.5)}}
  if(opt.gt){if(!opt._g)opt._g={s:applySeq(start,opt.gtOri||''),ll:0};const G=opt._g;for(const x of opt.gt)if(x.k===k){G.s=apply(G.s,x.m);G.ll-=LAM*(/^[xyz]/.test(x.m)?0.55:1)}
   if(grid){const p=facePat(G.s,0);let v=-9,vo=-9;for(let r=0;r<4;r++){v=Math.max(v,patScore(cm,w,h,grid,rotPat(p,r)));vo=Math.max(vo,refine(cm,w,h,G.g||grid,rotPat(p,r),spRef).s)}if(obsOk)G.ll+=WT*(v-0.5);G.v=v;G.vo=vo}
   if(k%5===0){const b=cand.reduce((a,c)=>c.ll>a.ll?c:a,cand[0]);const pb=facePat(b.s,0);let vb=-9;if(grid)for(let r=0;r<4;r++)vb=Math.max(vb,patScore(cm,w,h,grid,rotPat(pb,r)));console.error('k',k,'gt',G.ll.toFixed(1),'v',(G.v||0).toFixed(2),'own',(G.vo||0).toFixed(2),'| best',b.ll.toFixed(1),'v',vb.toFixed(2),'ok',obsOk)}}
  track.push(grid?{...grid,ok:obsOk}:null);
  hyps=cand.sort((a,b)=>b.ll-a.ll).slice(0,B);
  if(progress&&k%3===0)progress('beam',k/frames.length)}
 let fin=hyps.filter(h=>isSolved(h.s));
 if(!fin.length){for(const hp of hyps.slice(0,40)){const r=finish(hp.s,3);if(r)fin.push({s:solved(),ll:hp.ll-LAM*r.length-3,mv:hp.mv.concat(r.map(m=>({m,k:frames.length-1}))),fixed:r.length})}fin.sort((a,b)=>b.ll-a.ll)}
 return {best:fin[0]||hyps[0],solvedOk:!!fin.length,track,up}}
// ---------- Züge zusammenfassen (U U -> U2, U U' -> nichts)
function merge(mv){const out=[];for(const x of mv){const l=out[out.length-1];if(l&&l.m[0]===x.m[0]){const q=v=>({'':1,'2':2,"'":3})[v.slice(1)];const t=(q(l.m)+q(x.m))%4;if(t===0)out.pop();else{l.m=l.m[0]+['','','2',"'"][t];l.k2=x.k}}else out.push({m:x.m,k:x.k,k2:x.k})}return out}
// ---------- Schritte erkennen
const EDGES_OF={}; // Kanten-Sticker pro Seite (Mitte oben/unten/links/rechts) mit Partner
function partner(i){const s=ST[i];const pos=s.p;for(let j=0;j<54;j++){if(j===i)continue;const t=ST[j];if(t.p.join()===pos.join())return j}return -1}
function partners(i){const s=ST[i];const r=[];for(let j=0;j<54;j++){if(j!==i&&ST[j].p.join()===s.p.join())r.push(j)}return r}
function crossDone(s,f){for(const i of [1,3,5,7]){const a=f*9+i;if(s[a]!==s[f*9+4])return false;for(const p of partners(a)){const pf=Math.floor(p/9);if(s[p]!==s[pf*9+4])return false}}return true}
function pieceOK(s,i){if(s[i]!==s[Math.floor(i/9)*9+4])return false;for(const p of partners(i))if(s[p]!==s[Math.floor(p/9)*9+4])return false;return true}
const OPP=[3,4,5,0,1,2];
function slotsSolved(s,f){ // Anzahl gelöster F2L-Slots für Kreuzseite f
 const c=NRM[FACES[f]];let n=0;const done=[];
 // Slot = Ecke an Kreuzseite + Mittelkante darüber, je Seitenpaar
 const sides=[0,1,2,3,4,5].filter(k=>k!==f&&k!==OPP[f]);
 for(let a=0;a<sides.length;a++)for(let b=a+1;b<sides.length;b++){const A=NRM[FACES[sides[a]]],Bv=NRM[FACES[sides[b]]];if(dot(A,Bv)!==0)continue;
  const corner=add(add(c,A),Bv),edge=add(A,Bv);let ok=true;
  for(let i=0;i<54;i++){const p=ST[i].p;if((p.join()===corner.join()||p.join()===edge.join())&&s[i]!==s[Math.floor(i/9)*9+4]){ok=false;break}}
  if(ok){n++;done.push(FACES[sides[a]]+FACES[sides[b]])}}
 return {n,done}}
function llOriented(s,f){const t=OPP[f];for(let i=0;i<9;i++)if(s[t*9+i]!==s[t*9+4])return false;return true}
function rotTo(s,f){ // dreht den Würfel so, dass Seite f unten ist, Rückgabe [zustand, rotationsfolge]
 const seqs={3:'',0:'x2',1:"z",2:"x'",4:"z'",5:'x'};const q=seqs[f];return [q?applySeq(s,q):s,q]}
let ALGS={"oll":{"1":"R U2 R2 F R F' U2 R' F R F'","2":"F R U R' U' F' f R U R' U' f'","3":"r' R2 U R' U r U2 r' U M'","4":"M U' r U2 r' U' R U' R' M'","5":"l' U2 L U L' U l","6":"r U2 R' U' R U' r'","7":"r U R' U R U2 r'","8":"l' U' L U' L' U2 l","9":"R U R' U' R' F R2 U R' U' F'","10":"R U R' U R' F R F' R U2 R'","11":"r U R' U R' F R F' R U2 r'","12":"M' R' U' R U' R' U2 R U' R r'","13":"F U R U' R2 F' R U R U' R'","14":"R' F R U R' F' R F U' F'","15":"l' U' l L' U' L U l' U l","16":"r U r' R U R' U' r U' r'","17":"F R' F' R2 r' U R U' R' U' M'","18":"r U R' U R U2 r2 U' R U' R' U2 r","19":"r' R U R U R' U' M' R' F R F'","20":"r U R' U' M2 U R U' R' U' M'","21":"R U2 R' U' R U R' U' R U' R'","22":"R U2 R2 U' R2 U' R2 U2 R","23":"R2 D' R U2 R' D R U2 R","24":"r U R' U' r' F R F'","25":"F' r U R' U' r' F R","26":"R U2 R' U' R U' R'","27":"R U R' U R U2 R'","28":"r U R' U' M U R U' R'","29":"R U R' U' R U' R' F' U' F R U R'","30":"F R' F R2 U' R' U' R U R' F2","31":"R' U' F U R U' R' F' R","32":"L U F' U' L' U L F L'","33":"R U R' U' R' F R F'","34":"R U R2 U' R' F R U R U' F'","35":"R U2 R2 F R F' R U2 R'","36":"L' U' L U' L' U L U L F' L' F","37":"F R' F' R U R U' R'","38":"R U R' U R U' R' U' R' F R F'","39":"L F' L' U' L U F U' L'","40":"R' F R U R' U' F' U R","41":"R U R' U R U2 R' F R U R' U' F'","42":"R' U' R U' R' U2 R F R U R' U' F'","43":"F' U' L' U L F","44":"F U R U' R' F'","45":"F R U R' U' F'","46":"R' U' R' F R F' U R","47":"R' U' R' F R F' R' F R F' U R","48":"F R U R' U' R U R' U' F'","49":"r U' r2 U r2 U r2 U' r","50":"r' U r2 U' r2 U' r2 U r'","51":"F U R U' R' U R U' R' F'","52":"R U R' U R U' B U' B' R'","53":"l' U2 L U L' U' L U L' U l","54":"r U2 R' U' R U R' U' R U' r'","55":"R' F R U R U' R2 F' R2 U' R' U R U R'","56":"r' U' r U' R' U R U' R' U R r' U r","57":"R U R' U' M' U R U' r'"},"pll":{"Aa":"x R' U R' D2 R U' R' D2 R2 x'","Ab":"x R2 D2 R U R' D2 R U' R x'","E":"x' R U' R' D R U R' D' R U R' D R U' R' D' x","F":"R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R","Ga":"R2 U R' U R' U' R U' R2 U' D R' U R D'","Gb":"R' U' R U D' R2 U R' U R U' R U' R2 D","Gc":"R2 U' R U' R U R' U R2 U D' R U' R' D","Gd":"R U R' U' D R2 U' R U' R' U R' U R2 D'","H":"M2 U M2 U2 M2 U M2","Ja":"x R2 F R F' R U2 r' U r U2 x'","Jb":"R U R' F' R U R' U' R' F R2 U' R'","Na":"R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'","Nb":"R' U R U' R' F' U' F R U R' F R' F' R U' R","Ra":"R U' R' U' R U R D R' U' R D' R' U2 R'","Rb":"R2 F R U R U' R' F' R U2 R' U2 R","T":"R U R' U' R' F R2 U' R' U' R U R' F'","Ua":"M2 U M U2 M' U M2","Ub":"M2 U' M U2 M' U' M2","V":"R' U R' U' y R' F' R2 U' R' U R' F R F","Y":"F R U' R' U' R U R' F' R U R' U' R' F R F'","Z":"M' U M2 U M2 U M' U2 M2"}};
function nameCase(s,f,kind){ // kind 'oll' oder 'pll': sucht Alg aus der Bibliothek
 if(!ALGS)return null;const [r0]=rotTo(s,f);const lib=ALGS[kind];const A=['','U','U2',"U'"];
 for(const y of ['','y','y2',"y'"]){const r=y?applySeq(r0,y):r0;for(const [nm,alg] of Object.entries(lib))for(const u of A){const t=applySeq(r,(u+' '+alg).trim());
   if(kind==='oll'){let ok=true;for(let i=0;i<9;i++)if(t[i]!==t[4]){ok=false;break}if(ok)return {name:nm,alg,auf:u}}
   else{for(const u2 of A){if(isSolved(u2?apply(t,u2):t))return {name:nm,alg,auf:u,auf2:u2}}}}}
 return null}
function segment(start,moves){
 // Zustände nach jedem Zug
 const states=[start];let s=start;for(const m of moves){s=apply(s,m.m);states.push(s)}
 const n=moves.length;let crossFace=-1,crossEnd=n;
 for(let f=0;f<6;f++){let i=n;while(i>=0&&crossDone(states[i],f))i--;if(i+1<crossEnd){crossEnd=i+1;crossFace=f}}
 if(crossFace<0)return {segs:[{de:'Lösung',en:'Solution',from:0,to:n}],crossFace:-1};
 const segs=[{de:'Kreuz',en:'Cross',from:0,to:crossEnd,kind:'cross'}];
 // F2L: Zeitpunkte, ab denen k Slots dauerhaft gelöst sind
 let last=crossEnd;
 for(let k=1;k<=4;k++){let i=n;while(i>=last&&slotsSolved(states[i],crossFace).n>=k&&crossDone(states[i],crossFace))i--;const end=i+1;if(end>n)break;
  if(end<=last&&k>1){segs[segs.length-1].pairs=(segs[segs.length-1].pairs||1)+1;continue}
  segs.push({de:'F2L '+k,en:'F2L '+k,from:last,to:Math.max(end,last),kind:'f2l'});last=Math.max(end,last)}
 // OLL
 let i=n;while(i>=last&&llOriented(states[i],crossFace))i--;const ollEnd=i+1;
 const oc=nameCase(states[last],crossFace,'oll');
 if(ollEnd>last)segs.push({de:oc?'OLL '+oc.name:'OLL',en:oc?'OLL '+oc.name:'OLL',from:last,to:ollEnd,kind:'oll',case:oc});
 const pc=nameCase(states[ollEnd],crossFace,'pll');
 if(n>ollEnd)segs.push({de:pc?'PLL '+pc.name:'PLL',en:pc?'PLL '+pc.name:'PLL',from:ollEnd,to:n,kind:'pll',case:pc});
 // Paare zusammenfassen (X-Cross etc.) und Namen nachziehen
 let p=0;for(const sg of segs)if(sg.kind==='f2l'){p++;sg.de=sg.en=(sg.pairs>1?'F2L '+p+'+'+(p+sg.pairs-1):'F2L '+p);p+=(sg.pairs||1)-1}
 return {segs,crossFace,states}}
// ---------- Start/Ende automatisch
function findStartEnd(obs,moves,fps){
 if(!moves.length)return {start:0,end:obs.length-1};const first=moves[0].k,last=moves[moves.length-1].k2;
 return {start:Math.max(0,first-1),end:Math.min(obs.length-1,last+1)}}
// ---------- Gesamtablauf
const facelets=s=>[...s].map(v=>COLS[v]).join('');
function reconstruct(input,progress){
 const {frames,w,h,scramble,opt={}}=input;ALGS=input.algs||ALGS;const t0=Date.now();
 if(!scramble){const se=motionStartEnd(frames,w,h);return {error:'noscramble',start:se.start,end:se.end,moves:[],segs:[],track:[],states:[facelets(solved())],ms:Date.now()-t0}}
 const start=applySeq(solved(),scramble);
 const res=beamRun(frames,w,h,start,opt,progress);progress&&progress('steps',1);
 const mv=merge(res.best.mv.map(x=>({m:x.m,k:x.k})));
 const ORI2=['','y','y2',"y'",'x','x y','x y2',"x y'",'x2','x2 y','x2 y2',"x2 y'","x'","x' y","x' y2","x' y'",'z','z y','z y2',"z y'","z'","z' y","z' y2","z' y'"];
 let ori='';for(const o of ORI2){let t=o?applySeq(start,o):start;for(const x of mv)t=apply(t,x.m);if(isSolved(t)){ori=o;break}}
 const s0=ori?applySeq(start,ori):start;const states=[facelets(s0)];{let t=s0;for(const x of mv){t=apply(t,x.m);states.push(facelets(t))}}
 const sg=segment(s0,mv);
 const T=i=>frames[Math.max(0,Math.min(frames.length-1,i))].t;
 const ok=res.track.filter(g=>g&&g.ok).length;
 return {moves:mv.map(x=>({m:x.m,t0:T(x.k),t1:T(x.k2)})),segs:sg.segs.map(s=>({de:s.de,en:s.en,from:s.from,to:s.to,kind:s.kind,case:s.case||null})),crossFace:sg.crossFace,
  solvedOk:res.solvedOk,fixed:res.best.fixed||0,start:mv.length?T(mv[0].k-1):0,end:mv.length?T(mv[mv.length-1].k2+1):0,
  states,scrNet:facelets(start),ori,track:res.track.map((g,i)=>g?{t:frames[i].t,cx:g.cx,cy:g.cy,ux:g.ux,uy:g.uy,vx:g.vx,vy:g.vy,ok:g.ok}:{t:frames[i].t}),coverage:ok/frames.length,ms:Date.now()-t0}}

// ================= v2: Tracker (Logo-Anker, Viterbi) + Suche auf gelesenen Stickern =================
/* Tracker v2: Logo-Anker + Gitter-Konsistenz + Viterbi über den ganzen Solve.
   Streaming-fähig: prepare(samples) einmal, dann frame(px) pro Frame, am Ende finish(). */
function gray(px,w,h,f){ // f=Verkleinerung (1 oder 2)
 const W=Math.floor(w/f),H=Math.floor(h/f),g=new Float32Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0;for(let dy=0;dy<f;dy++)for(let dx=0;dx<f;dx++){const j=((y*f+dy)*w+(x*f+dx))*4;s+=px[j]*0.3+px[j+1]*0.59+px[j+2]*0.11}g[y*W+x]=s/(f*f)}
 return {g,W,H}}
function activityT(samples,w,h){const n=samples.length;const C=new Uint16Array(w*h);
 for(let i=1;i<n;i++){const A=samples[i],B=samples[i-1];for(let p=0;p<w*h;p++){const d=Math.abs(A[p*4]-B[p*4])+Math.abs(A[p*4+1]-B[p*4+1])+Math.abs(A[p*4+2]-B[p*4+2]);if(d>60)C[p]++}}
 const m=new Uint8Array(w*h);for(let p=0;p<w*h;p++)m[p]=C[p]>=Math.max(2,(n-1)*0.18)?1:0;
 // Dilatation über Zeilen/Spalten-Laufmaximum
 const R=Math.round(Math.min(w,h)/25);const t=new Uint8Array(w*h),o=new Uint8Array(w*h);
 for(let y=0;y<h;y++){let last=-1e9;for(let x=0;x<w;x++){if(m[y*w+x])last=x;if(x-last<=R)t[y*w+x]=1}last=1e9;for(let x=w-1;x>=0;x--){if(m[y*w+x])last=x;if(last-x<=R)t[y*w+x]=1}}
 for(let x=0;x<w;x++){let last=-1e9;for(let y=0;y<h;y++){if(t[y*w+x])last=y;if(y-last<=R)o[y*w+x]=1}last=1e9;for(let y=h-1;y>=0;y--){if(t[y*w+x])last=y;if(last-y<=R)o[y*w+x]=1}}
 return o}
const SM=[[0,0],[.26,.26],[.26,-.26],[-.26,.26],[-.26,-.26],[0,.3],[0,-.3],[.3,0],[-.3,0]];
function cellRead(cm,w,h,cx,cy,ux,uy,vx,vy){const cells=new Array(9),cons=new Array(9);let tot=0;
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){const cnt=[0,0,0,0,0,0];let n=0;
  let amb=0;for(const [a,b] of SM){const x=Math.round(cx+(j-1+b)*ux+(i-1+a)*vx),y=Math.round(cy+(j-1+b)*uy+(i-1+a)*vy);if(x<0||y<0||x>=w||y>=h){continue}const c=cm[y*w+x];n++;if(c>=0)cnt[c]++;else if(c===-2)amb++}
  let best=-1,bc=0;for(let k=0;k<6;k++)if(cnt[k]>bc){bc=cnt[k];best=k}const q=bc/SM.length;cells[i*3+j]=q>=0.6?best:((amb+cnt[0]+cnt[5])/SM.length>=0.7&&amb>0?-2:-1);cons[i*3+j]=q;tot+=q}
 // Fläche, die sich gleichfarbig nach außen fortsetzt (Matte, Hand), ist keine Würfelseite
 const cnt={};for(const c of cells)if(c>=0)cnt[c]=(cnt[c]||0)+1;let mc=-1,mn=0;for(const k in cnt)if(cnt[k]>mn){mn=cnt[k];mc=+k}
 let pen=0;if(mn>=6){let same=0,n=0;for(let k=0;k<12;k++){const an=k/12*Math.PI*2;const a=Math.cos(an)*2.1,b=Math.sin(an)*2.1;const x=Math.round(cx+a*ux+b*vx),y=Math.round(cy+a*uy+b*vy);if(x<0||y<0||x>=w||y>=h)continue;n++;if(cm[y*w+x]===mc)same++}if(n&&same/n>0.5)pen=0.35*(same/n)}
 return {cells,cons,score:tot/9-pen}}
function gridAt(cx,cy,a,sp){const ux=Math.cos(a)*sp,uy=Math.sin(a)*sp;return {cx,cy,ux,uy,vx:-uy,vy:ux,a,sp}}
function seam(G,w,g){ // Fugen zwischen Stickern dunkler als Stickermitten?
 let c=0,sm=0,nc=0,ns=0;const at=(a,b)=>{const x=Math.round(g.cx+a*g.ux+b*g.vx),y=Math.round(g.cy+a*g.uy+b*g.vy);return G[y*w+x]};
 for(const a of [-1,0,1])for(const b of [-1,0,1]){const v=at(a,b);if(v!==undefined){c+=v;nc++}}
 for(const s of [-0.5,0.5])for(const t of [-1,0,1]){const v1=at(s,t),v2=at(t,s);if(v1!==undefined){sm+=v1;ns++}if(v2!==undefined){sm+=v2;ns++}}
 return nc&&ns?c/nc-sm/ns:0}
function findSolvedFace(cm,act,w,h,G,rej,px){ // gleichfarbige 3x3-Seite (gelöster Würfel am Ende)
 let best=null;const list=[];
 for(let sp=Math.min(w,h)/30;sp<Math.min(w,h)/5;sp*=1.12)for(let ad=0;ad<90;ad+=6){const a=ad*Math.PI/180;const st=Math.max(2,sp/4);
  for(let cy=sp*1.6;cy<h-sp*1.6;cy+=st)for(let cx=sp*1.6;cx<w-sp*1.6;cx+=st){if(act&&!act[Math.round(cy)*w+Math.round(cx)])continue;const g=gridAt(cx,cy,a,sp);const r=cellRead(cm,w,h,g.cx,g.cy,g.ux,g.uy,g.vx,g.vy);
   const cnt={};let u=0;for(let k=0;k<9;k++){if(k===4)continue;const c=r.cells[k];if(c>=0)cnt[c]=(cnt[c]||0)+1}for(const k in cnt)u=Math.max(u,cnt[k]);
   const sc=u/8*0.6+r.score*0.4+sp/Math.min(w,h)*0.4+Math.min(1,(G?seam(G,w,g):0)/40)*0.5; // größere bevorzugen (ganze Seite statt Teilfläche)
   if(u<7)continue;const fc=+Object.keys(cnt).find(k=>cnt[k]===u);let same=0,rn=0;
   for(let k=0;k<16;k++){const ang=k/16*Math.PI*2;const rx=Math.round(cx+Math.cos(ang)*sp*2.05),ry=Math.round(cy+Math.sin(ang)*sp*2.05);if(rx<0||ry<0||rx>=w||ry>=h)continue;rn++;if(cm[ry*w+rx]===fc)same++}
   if(rn&&same/rn>0.65)continue;const sm=G?seam(G,w,g):20;if(sm<10)continue;
   list.push({...g,sc,cells:r.cells,cls:+Object.keys(cnt).find(k=>cnt[k]===u)})}}
 // Kandidaten mit Abstand; eigene KI (Seiten-Erkenner) entscheidet mit (v287: Hintergrundflächen fielen sonst als gelöste Seite durch)
 list.sort((a,b)=>b.sc-a.sc);const pick=[];
 for(const c of list){if(pick.length>=24)break;if(pick.some(p=>Math.hypot(p.cx-c.cx,p.cy-c.cy)<Math.max(p.sp,c.sp)*1.2))continue;if(rej&&rej(c))continue;pick.push(c)}
 const K=px&&KIref();
 if(K&&K.ready){const P=new Float32Array(48*48*3),F=new Float32Array(936);
  const dt=g=>{K.warp(px,w,h,g.cx,g.cy,g.ux,g.uy,g.vx,g.vy,P);K.feat(P,F);return K.detScore(F)};
  for(const c of pick){let b={g:gridAt(c.cx,c.cy,c.a,c.sp)};b.d=dt(b.g); // Feinlage nach KI-Wert: Lage, dann Größe/Winkel, dann fein
   for(const [st,ks,das] of [[0.33,[1],[0]],[0,[0.85,1,1.15],[-0.14,0,0.14]],[0.15,[1],[0]],[0,[0.94,1,1.06],[-0.06,0,0.06]]]){const g0=b.g;
    for(const k of ks)for(const da of das)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){if(st===0&&(i||j))continue;if(st>0&&!i&&!j)continue;const g=gridAt(g0.cx+i*st*g0.sp,g0.cy+j*st*g0.sp,g0.a+da,g0.sp*k);const d=dt(g);if(d>b.d)b={g,d}}}
   c.sc0=c.sc;c.d=b.d;if(b.d>-1){const r=cellRead(cm,w,h,b.g.cx,b.g.cy,b.g.ux,b.g.uy,b.g.vx,b.g.vy);Object.assign(c,b.g,{cells:r.cells})}c.sc+=0.12*Math.max(-6,Math.min(6,b.d))}
  pick.sort((a,b)=>b.sc-a.sc)}
 if(typeof process!=='undefined'&&process.env&&process.env.DBGEND)console.log(pick.slice(0,12).map(c=>[c.cx|0,c.cy|0,+c.sp.toFixed(1),+(c.sc0||c.sc).toFixed(2),+(c.d||0).toFixed(1),c.cls].join(',')).join(' | '));
 best=pick[0]||null;
 if(best&&G){ // Feinlage
  const ev=g=>{const r=cellRead(cm,w,h,g.cx,g.cy,g.ux,g.uy,g.vx,g.vy);let u=0;for(let k=0;k<9;k++)if(k!==4&&r.cells[k]===best.cls)u++;return u/8*0.6+r.score*0.4+Math.min(1,seam(G,w,g)/40)*0.5+g.sp/Math.min(w,h)*0.4};
  let cur=best,cv=ev(best);for(let it=0;it<40;it++){let imp=false;for(const [dx,dy,ds,da] of [[2,0,1,0],[-2,0,1,0],[0,2,1,0],[0,-2,1,0],[0,0,1.04,0],[0,0,0.96,0],[0,0,1,0.03],[0,0,1,-0.03]]){const g=gridAt(cur.cx+dx,cur.cy+dy,cur.a+da,cur.sp*ds);const v=ev(g);if(v>cv+1e-6){cv=v;cur={...best,...g};imp=true}}if(!imp)break}
  best=cur}
 return best}
function makeTemplates(G,cx,cy,r,ks){ // Logo-Vorlagen (gedreht) aus Graubild; ks = Größenfaktor (Würfel näher an der Kamera als am Ende)
 ks=ks||1;r=r*ks;const T=[];const R=Math.ceil(r);
 for(let ad=0;ad<360;ad+=15){const a=ad*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);const pts=[];let mu=0;
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){if(x*x+y*y>r*r)continue;const sx=cx+(ca*x-sa*y)/ks,sy=cy+(sa*x+ca*y)/ks;const xi=Math.round(sx),yi=Math.round(sy);if(xi<0||yi<0||xi>=G.W||yi>=G.H)continue;const v=G.g[yi*G.W+xi];pts.push([x,y,v]);mu+=v}
  mu/=pts.length;let sd=0;for(const p of pts){p[2]-=mu;sd+=p[2]*p[2]}sd=Math.sqrt(sd);T.push({a,pts,sd,k:ks})}
 return T}
function ncc(G,T,cx,cy){let s=0,s1=0,s2=0;const n=T.pts.length;for(const [x,y,t] of T.pts){const xi=cx+x,yi=cy+y;if(xi<0||yi<0||xi>=G.W||yi>=G.H)return -1;const v=G.g[yi*G.W+xi];s+=v*t;s1+=v;s2+=v*v}
 const mu=s1/n,var_=s2-n*mu*mu;if(var_<1e-3||T.sd<1e-3)return -1;return s/(Math.sqrt(var_)*T.sd)}
function KIref(){const g=typeof self!=='undefined'?self:(typeof globalThis!=='undefined'?globalThis:null);if(g&&g.KI)return g.KI;try{return require('/home/claude/ml2/kimodel.js')}catch(e){return null}}
function hueCal(samples,w,h){ // Farbtongrenzen Rot/Orange/Gelb/Grün je Video ohne Labels: Gipfel im Farbton-Histogramm der bewegten, gesättigten Pixel
 const n=samples.length;if(n<4)return null;const idx=[];for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)idx.push(y*w+x);
 const sd=new Float32Array(idx.length);for(let q=0;q<idx.length;q++){const o=idx[q]*4;let s=0,s2=0;for(const px of samples){const v=(px[o]+px[o+1]+px[o+2])/3;s+=v;s2+=v*v}sd[q]=Math.sqrt(Math.max(0,s2/n-(s/n)*(s/n)))}
 const srt=Float32Array.from(sd).sort();const thr=srt[Math.floor(srt.length*0.85)];const hist=new Float64Array(120);
 for(let q=0;q<idx.length;q++){if(sd[q]<=thr)continue;const o=idx[q]*4;for(const px of samples){const r=px[o],g=px[o+1],b=px[o+2];const mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx<=120||255*(mx-mn)/mx<=140)continue;const d=mx-mn;
  let hh=mx===r?60*(((g-b)/d)%6):mx===g?60*((b-r)/d+2):60*((r-g)/d+4);if(hh<0)hh+=360;if(hh>300)hh-=360;const bi=Math.floor((hh+60)/2);if(bi>=0&&bi<120)hist[bi]++}}
 const hs=new Float64Array(120);for(let i=0;i<120;i++){let t=0;for(let j=i-1;j<=i+1;j++)if(j>=0&&j<120)t+=hist[j];hs[i]=t/3}
 let mxh=0;for(const v of hs)mxh=Math.max(mxh,v);if(!mxh)return null;const X=i=>-59+2*i;
 const pk=[];for(let i=1;i<119;i++)if(hs[i]>=hs[i-1]&&hs[i]>hs[i+1]&&hs[i]>0.01*mxh)pk.push(i);pk.sort((a,b)=>hs[b]-hs[a]);
 const ch=[];for(const i of pk){if(X(i)>=-40&&X(i)<=140&&ch.every(j=>Math.abs(X(i)-X(j))>=10))ch.push(i);if(ch.length===4)break}
 ch.sort((a,b)=>a-b);const P=ch.map(X);if(typeof process!=="undefined"&&process.env.HCDBG)console.log("peaks",P.join(","));if(ch.length<4)return null;
 if(!(P[0]>=-30&&P[0]<=30&&P[1]>=10&&P[1]<=50&&P[2]>=45&&P[2]<=75&&P[3]>=75&&P[3]<=140))return null;
 let ro=Math.round((P[0]+P[1])/2);if(ro<0)ro+=360; // Grenze = Mitte zwischen den Gipfeln (stabiler als das Tal)
 return {ro,oy:Math.round((P[1]+P[2])/2),yg:Math.round((P[2]+P[3])/2),peaks:P}}
class Tracker{
 constructor(w,h,opt={}){this.w=w;this.h=h;this.opt=opt;this.cands=[];this.f=2}
 prepare(samples,endPx){const {w,h}=this;
  /* Stunde 4 Plan Tracking: Punkte je Sticker (grid3.js, G3) */if(this.opt.dots!==false&&typeof G3!=='undefined'){try{this.g3C=G3.palette(samples,w,h);this.g3B=[]}catch(e){this.g3B=null}}
  if(this.opt.cal){const c=hueCal(samples,w,h);this.cal=c;if(c)this.opt.th=Object.assign({},this.opt.th||{},{ro:c.ro,oy:c.oy,yg:c.yg});if(this.opt.dbg)console.log('hueCal',JSON.stringify(c))}const mid=samples.slice(Math.floor(samples.length*0.25),Math.ceil(samples.length*0.8));this.act=activityT(mid.length>4?mid:samples,w,h);
  // Pixel, deren Farbklasse fast immer gleich ist (Timer, Matten-Logo, Schrift), sind kein Würfel
  const cnt=new Uint16Array(w*h*7);for(const px of samples){const c=classify(px,w,h,this.opt.th);for(let p=0;p<w*h;p++)cnt[p*7+(c[p]<0?0:c[p]+1)]++}
  this.stat=new Uint8Array(w*h);for(let p=0;p<w*h;p++){let mx=0;for(let k=1;k<7;k++)mx=Math.max(mx,cnt[p*7+k]);if(mx>samples.length*0.6)this.stat[p]=1}
  const cm=classify(endPx,w,h,this.opt.th);const GG=new Float32Array(w*h);for(let p=0;p<w*h;p++)GG[p]=endPx[p*4]*0.3+endPx[p*4+1]*0.59+endPx[p*4+2]*0.11;const clsFrac=new Array(8).fill(0);for(let p=0;p<w*h;p+=3){const c=cm[p];if(c>=0&&c<8)clsFrac[c]++}for(let k=0;k<8;k++)clsFrac[k]/=(w*h/3);
  if(this.opt.dbg)console.log("clsFrac",clsFrac.map(x=>+x.toFixed(3)).join(" "));
  const rejStatic=g=>{const pts=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const x=Math.round(g.cx+j*g.ux+i*g.vx),y=Math.round(g.cy+j*g.uy+i*g.vy);if(x<0||y<0||x>=w||y>=h)return true;pts.push((y*w+x)*4)}
   let same=0,n=0;for(let k=0;k<samples.length-1;k++){const px=samples[k];let d=0;for(const q of pts)d+=Math.abs(px[q]-endPx[q])+Math.abs(px[q+1]-endPx[q+1])+Math.abs(px[q+2]-endPx[q+2]);d/=pts.length*3;n++;if(d<22)same++}
   if(n>2&&same/n>0.6)return true;
   // Farbe der Seite bedeckt viel vom Bild (Matte, Wand) -> Hintergrund
   let fc=-1;{const r=cellRead(cm,w,h,g.cx,g.cy,g.ux,g.uy,g.vx,g.vy);const c={};for(const x of r.cells)if(x>=0)c[x]=(c[x]||0)+1;let mx=0;for(const k in c)if(c[k]>mx){mx=c[k];fc=+k}}
   if(fc>=0){let same=0,nn=0;for(let rr=2.1;rr<=3.6;rr+=0.5)for(let k=0;k<24;k++){const an=k/24*Math.PI*2;const x=Math.round(g.cx+Math.cos(an)*g.sp*rr),y=Math.round(g.cy+Math.sin(an)*g.sp*rr);if(x<0||y<0||x>=w||y>=h)continue;nn++;if(cm[y*w+x]===fc)same++}
    if(nn&&same/nn>0.45)return true;
    if(fc!==0&&clsFrac[fc]>0.12)return true}
   return false};
  let face=findSolvedFace(cm,this.act,w,h,GG,rejStatic,endPx)||findSolvedFace(cm,null,w,h,GG,null,endPx);this.end=face;if(!face){this.sp=Math.min(w,h)/12;return null}
  this.sp=face.sp;const G=gray(endPx,w,h,this.f);const r=face.sp*0.42/this.f;this.T=makeTemplates(G,face.cx/this.f,face.cy/this.f,r);if(this.opt.logoK){this.TK=this.opt.logoK.map(k=>makeTemplates(G,face.cx/this.f,face.cy/this.f,r,k));this.kRun=1}
  // Hat die Mitte ein Logo? (Kontrast in der Mitte)
  this.logo=this.T[0].sd/Math.sqrt(this.T[0].pts.length)>9;return face}
 frame(px,t){const {w,h,f}=this;if(this.g3B){let B=null;try{B=G3.blobs(px,w,h,this.g3C)}catch(e){}this.g3B.push(B);if(this.opt.fuse!==false&&G3.fuse){try{const r=G3.quarter(px,w,h,2);this.g3Q=this.g3Q||{w:r.W,h:r.H,s:2,F:[]};this.g3Q.F.push(r.q)}catch(e){}}}const cm=classify(px,w,h,this.opt.th);if(this.act)for(let p=0;p<w*h;p++)if(!this.act[p]||this.stat[p])cm[p]=-1;
  if(this.g3B&&this.opt.keepCm){const W2=w>>1,H2=h>>1,c2=new Int8Array(W2*H2);for(let y=0;y<H2;y++)for(let x=0;x<W2;x++)c2[y*W2+x]=cm[(2*y)*w+2*x];(this.cms||(this.cms=[])).push(c2)}
  const G=gray(px,w,h,f);const peaks=[];
  if(this.logo){ // Logo-Suche: im Fenster um die letzten Kandidaten, sonst im aktiven Bereich
   const prev=this.cands.length?this.cands[this.cands.length-1]:[];const wins=[];
   if(prev.length)for(const c of prev.slice(0,3))wins.push([c.cx/f,c.cy/f,this.sp*2.4/f]);
   if(!wins.length||this.lostN>3)wins.push([G.W/2,G.H/2,Math.max(G.W,G.H)]);
   const seen=new Map();
   for(const [wx,wy,R] of wins){const st=R>this.sp*3/f?2:1;for(let y=Math.max(0,Math.round(wy-R));y<Math.min(G.H,wy+R);y+=st)for(let x=Math.max(0,Math.round(wx-R));x<Math.min(G.W,wx+R);x+=st){
    if(this.act&&!this.act[(y*f)*w+x*f])continue;const key=y*G.W+x;if(seen.has(key))continue;let b=-1,ba=0,bs=-1;if(this.TK){for(let si=0;si<this.TK.length;si++){const TT=this.TK[si];for(let k=0;k<TT.length;k+=2){const v=ncc(G,TT[k],x,y);if(v>b){b=v;ba=k;bs=si}}}}else for(let k=0;k<this.T.length;k+=2){const v=ncc(G,this.T[k],x,y);if(v>b){b=v;ba=k}}seen.set(key,[b,ba,bs])}}
   const arr=[...seen.entries()].sort((a,b)=>b[1][0]-a[1][0]);
   for(const [key,[v,k0,s0]] of arr){if(peaks.length>=4||v<0.25)break;const x=key%G.W,y=(key/G.W)|0;if(peaks.some(p=>Math.hypot(p.x-x,p.y-y)<this.sp*0.8/f))continue;
    const TT=s0>=0?this.TK[s0]:this.T;let b=v,bk=k0,bx=x,by=y;for(const kk of [k0-1,k0,k0+1])for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const k=(kk+24)%24;const vv=ncc(G,TT[k],x+dx,y+dy);if(vv>b){b=vv;bk=k;bx=x+dx;by=y+dy}}
    peaks.push({x:bx,y:by,v:b,a:TT[bk].a,k:TT[bk].k||1})}
   if(this.TK&&peaks.length&&peaks[0].v>0.5)this.kRun=this.kRun*0.7+peaks[0].k*0.3}
  // Kandidaten: an jedem Peak Gitter (Winkel, Größe) über Zellkonsistenz einpassen
  const out=[];
  const FK=this.opt.fitK||[0.8,0.9,1,1.1,1.22],SB=this.opt.sizeBonus||0,SW=this.opt.seamW||0;let GF=null;if(SW){GF=new Float32Array(w*h);for(let p=0;p<w*h;p++)GF[p]=px[p*4]*0.3+px[p*4+1]*0.59+px[p*4+2]*0.11}const sb2=g=>SW?SW*Math.max(-1,Math.min(1,seam(GF,w,g)/30)):0; // Fugen-Bonus: echte Stickerkanten an den Zellgrenzen
  const fitAt=(cx,cy,a0,lv,km)=>{km=km||this.kRun||1;let best=null;for(const k0 of FK){const k=k0*km;for(let da=-12;da<=12;da+=4){const a=a0+da*Math.PI/180;const g=gridAt(cx,cy,a,this.sp*k);const r=cellRead(cm,w,h,g.cx,g.cy,g.ux,g.uy,g.vx,g.vy);const sc=r.score+lv+SB*Math.log(k)+sb2(g);if(!best||sc>best.sc)best={...g,sc,cells:r.cells,cons:r.cons,q:r.score,lv}}}
   // Feinlage
   for(const d of [[2,0],[-2,0],[0,2],[0,-2],[1,0],[-1,0],[0,1],[0,-1]]){const g=gridAt(best.cx+d[0],best.cy+d[1],best.a,best.sp);const r=cellRead(cm,w,h,g.cx,g.cy,g.ux,g.uy,g.vx,g.vy);const sb=SB*Math.log(best.sp/this.sp)+sb2(g);if(r.score+lv+sb>best.sc)best={...g,sc:r.score+lv+sb,cells:r.cells,cons:r.cons,q:r.score,lv}}
   if(this.opt.shrink&&SB){const b0=best;for(const k of [0.86,0.93]){const g=gridAt(b0.cx,b0.cy,b0.a,b0.sp*k);const r=cellRead(cm,w,h,g.cx,g.cy,g.ux,g.uy,g.vx,g.vy);if(r.score>best.q+0.02)best={...g,sc:b0.sc+(r.score-b0.q),cells:r.cells,cons:r.cons,q:r.score,lv}}} // Größe ohne Bonus nachziehen (nur kleiner, Mitte bleibt)
   return best};
  for(const p of peaks)out.push(fitAt(p.x*f,p.y*f,p.a,p.v*0.8,p.k));
  // Allgemeine Suche: beste Stickergitter im Bild (unabhängig vom Logo)
  {const gen=[];const st=Math.max(4,this.sp/3.5);for(const k of [0.85,1,1.15])for(let ad=0;ad<90;ad+=15){const a=ad*Math.PI/180,sp=this.sp*k,ux=Math.cos(a)*sp,uy=Math.sin(a)*sp;
    for(let cy=sp*1.5;cy<h-sp*1.5;cy+=st)for(let cx=sp*1.5;cx<w-sp*1.5;cx+=st){if(this.act&&!this.act[Math.round(cy)*w+Math.round(cx)])continue;const r=cellRead(cm,w,h,cx,cy,ux,uy,-uy,ux);if(r.score>0.6)gen.push([r.score,cx,cy,a])}}
   gen.sort((x,y)=>y[0]-x[0]);const pick=[];for(const g of gen){if(pick.length>=3)break;if(pick.some(p=>Math.hypot(p[1]-g[1],p[2]-g[2])<this.sp*1.2))continue;pick.push(g)}
   for(const g of pick){const c=fitAt(g[1],g[2],g[3],0);if(!out.some(o=>Math.hypot(o.cx-c.cx,o.cy-c.cy)<this.sp*0.5))out.push(c)}}
  // Fortsetzung: um jede vorherige Lage weitersuchen, auch ohne Logo-Treffer
  if(this.cands.length)for(const pr of this.cands[this.cands.length-1].slice(0,4)){if(!pr)continue;let b=null;for(const [dx,dy] of [[0,0],[this.sp*.35,0],[-this.sp*.35,0],[0,this.sp*.35],[0,-this.sp*.35]]){const c=fitAt(pr.cx+dx,pr.cy+dy,pr.a,0);if(!b||c.sc>b.sc)b=c}if(!out.some(o=>Math.hypot(o.cx-b.cx,o.cy-b.cy)<this.sp*0.5))out.push(b)}
  else if(this.end)out.push(fitAt(this.end.cx,this.end.cy,this.end.a,0));
  // Eigene KI: erkennt Würfelseiten (gelernt aus echten Solves) und bewertet jede Lage
  const K=KIref();if(K&&K.ready){this.fi=(this.fi||0)+1;if(!this._P){this._P=new Float32Array(48*48*3);this._F=new Float32Array(936)}
   const det=(cx,cy,ux,uy)=>{K.warp(px,w,h,cx,cy,ux,uy,-uy,ux,this._P);K.feat(this._P,this._F);return K.detScore(this._F)};
   const kc=[];const prev=this.kiPrev;const sp0=this.sp;
   const scan=(x0,y0,x1,y1,st,angs,scales)=>{for(const k of scales){const s2=sp0*k;for(const a of angs){const ux=Math.cos(a)*s2,uy=Math.sin(a)*s2;
     for(let cy=Math.max(s2*1.5,y0);cy<=Math.min(h-s2*1.5,y1);cy+=st)for(let cx=Math.max(s2*1.5,x0);cx<=Math.min(w-s2*1.5,x1);cx+=st){const d=det(cx,cy,ux,uy);kc.push([d,cx,cy,a,s2])}}}};
   const A6=[0,1,2,3,4,5].map(i=>i*Math.PI/12);
   if(!prev||prev.d<0||this.fi%8===1)scan(0,0,w,h,sp0*0.6,[0,Math.PI/8,Math.PI/4,3*Math.PI/8],[1]);
   if(prev){const R=sp0*1.3;scan(prev.cx-R,prev.cy-R,prev.cx+R,prev.cy+R,sp0/3,[prev.a-0.2,prev.a,prev.a+0.2],[prev.sp/sp0*0.9,prev.sp/sp0,prev.sp/sp0*1.1])}
   kc.sort((a,b)=>b[0]-a[0]);const pick=[];for(const c of kc){if(pick.length>=3||c[0]<-2)break;if(pick.some(p=>Math.hypot(p[1]-c[1],p[2]-c[2])<sp0*0.8))continue;pick.push(c)}
   for(const c of pick){// Feinlage über Stickerfarben, dann KI-Wert
    const g=fitAt(c[1],c[2],c[3],0);if(!out.some(o=>Math.hypot(o.cx-g.cx,o.cy-g.cy)<sp0*0.5))out.push(g)}
   for(const o of out){o.d=det(o.cx,o.cy,o.ux,o.uy);o.sc+=0.15*Math.max(-5,Math.min(5,o.d))}
   out.sort((a,b)=>b.sc-a.sc);this.kiPrev=out.length?{cx:out[0].cx,cy:out[0].cy,a:out[0].a,sp:out[0].sp||sp0,d:out[0].d}:null}
  this.lostN=(out.length&&out[0].lv>0.3)?0:(this.lostN||0)+1;
  out.sort((a,b)=>b.sc-a.sc);out.forEach(o=>o.t=t);this.cands.push(out);return out}
 finish(){ // Viterbi
  const C=this.cands;const N=C.length;const sp=this.sp;const cost=(a,b)=>{const d=Math.hypot(a.cx-b.cx,a.cy-b.cy)/sp;const da=Math.abs(((a.a-b.a)%(Math.PI/2)+Math.PI*2.25)%(Math.PI/2)-Math.PI/4);return 0.8*Math.max(0,d-0.6)+0.6*Math.max(0,Math.PI/4-da)*0+0.5*Math.abs(Math.log(a.sp/b.sp))};
  const L=C.map(c=>c.length?c:[null]);let best=L[0].map(c=>c?-c.sc*4:0);const back=[];
  for(let i=1;i<N;i++){const row=[],bk=[];for(const c of L[i]){let bv=1e9,bj=0;L[i-1].forEach((p,j)=>{const v=best[j]+(c&&p?cost(c,p):0.5);if(v<bv){bv=v;bj=j}});row.push(bv-(c?c.sc*4:0));bk.push(bj)}best=row;back.push(bk)}
  let j=best.indexOf(Math.min(...best));if(this.end){let bd=1e9;L[N-1].forEach((c,k)=>{if(!c)return;const d=Math.hypot(c.cx-this.end.cx,c.cy-this.end.cy)/sp+best[k]*0.02;if(d<bd){bd=d;j=k}})}const path=[j];for(let i=N-1;i>0;i--){j=back[i-1][j];path.push(j)}path.reverse();
  return L.map((c,i)=>c[path[i]])}}

function beamReadings(reads,start,opt,progress){ // reads: [{cells,q}] pro Frame
 const B=opt.beam||3000,LAM=opt.lam||1.0,WT=opt.wt||0.55,QMIN=opt.qmin||0.55;
 const ROTS=['y','y2',"y'",'x','x2',"x'",'z',"z'"];
 const WIDE=[];for(const f of ['r','l','u','d','f','b','M'])for(const x of ['',"'",'2'])WIDE.push(f+x);
 const singles=MOVE_NAMES.map(n=>({n,P:MOVES[n],c:1})).concat(ROTS.map(n=>({n,P:MOVES[n],c:0.5}))).concat(WIDE.map(n=>({n,P:permOf(n),c:1.15})));
 const ORI=['','y','y2',"y'",'x','x y','x y2',"x y'",'x2','x2 y','x2 y2',"x2 y'","x'","x' y","x' y2","x' y'",'z','z y','z y2',"z y'","z'","z' y","z' y2","z' y'"];
 let hyps=ORI.map(o=>({s:o?applySeq(start,o):start,ll:0,mv:[],o}));let G=opt.gt?{s:applySeq(start,opt.gtOri||''),ll:0}:null;const keyOf=s=>String.fromCharCode.apply(null,s);
 for(let k=0;k<reads.length;k++){const rd=reads[k];const use=rd&&rd.q>=QMIN&&rd.cells.filter(c=>c>=0).length>=6;const ob=use?{cells:rd.cells}:null;
  const map=new Map();let curO='';const push=(s,ll,mv)=>{const key=keyOf(s);const o=map.get(key);if(!o||o.ll<ll)map.set(key,{s,ll,mv,o:curO})};
  const CAP=opt.cap||6,XP=opt.xpen||1.6;const sc=s=>use?WT*Math.max(-CAP,obsScoreU(s,ob,XP)):0;
  const frozen=(opt.k0!=null&&k<opt.k0)||(opt.k1!=null&&k>opt.k1);
  hyps.forEach((hp,idx)=>{curO=hp.o;push(hp.s,hp.ll+sc(hp.s),hp.mv);for(const m of singles){if(frozen&&!/^[xyz]/.test(m.n))continue;const s=apply(hp.s,m.P);push(s,hp.ll-LAM*m.c+sc(s),hp.mv.concat([{m:m.n,k}]))}
   if(!frozen&&idx<(opt.dbl||400))for(const a of MOVE_NAMES){const s1=apply(hp.s,a);for(const b of MOVE_NAMES){if(a[0]===b[0])continue;const s=apply(s1,b);push(s,hp.ll-2.2*LAM+sc(s),hp.mv.concat([{m:a,k},{m:b,k}]))}}});
  const all=[...map.values()].sort((a,b)=>b.ll-a.ll);
  if(G){for(const x of opt.gt)if(x.k===k){G.s=apply(G.s,permOf(x.m));G.ll-=LAM*(/^[xyz]/.test(x.m)?0.5:(/^[rludfbM]/.test(x.m)?1.15:1))}G.ll+=sc(G.s);const key=keyOf(G.s);const rank=all.findIndex(h=>keyOf(h.s)===key);if(k%5===0||rank<0||rank>=B)console.error('k',k,'gt ll',G.ll.toFixed(1),'rank',rank,'best',all[0].ll.toFixed(1))}
  hyps=all.slice(0,B);if(progress&&k%2===0)progress('moves',k/reads.length)}
 let fin=hyps.filter(h=>isSolved(h.s));
 if(!fin.length){for(const hp of hyps.slice(0,80)){const r=finish(hp.s,3);if(r)fin.push({s:solved(),ll:hp.ll-LAM*r.length-2,mv:hp.mv.concat(r.map(m=>({m,k:reads.length-1}))),fixed:r.length})}fin.sort((a,b)=>b.ll-a.ll)}
 return {best:fin[0]||hyps[0],solvedOk:!!fin.length}}
function obsScoreU(s,ob,XP){XP=XP||1.6; // oben liegende Seite (Position U), 4 Drehungen
 let best=-1e9;for(let r=0;r<4;r++){let m=0,x=0;const R=ROTG[r];for(let i=0;i<9;i++){const o=ob.cells[i];if(o===-2){const f=FACECLS[s[R[i]]];if(f===0||f===5)m+=0.4;else x+=0.6;continue}if(o<0)continue;if(FACECLS[s[R[i]]]===o)m++;else x++}const v=m-XP*x;if(v>best)best=v}return best}
const facelets2=s=>[...s].map(v=>COLS[v]).join('');
// Plan Tracking Stunde 5: Lesungen der Oberseite aus den grid3-Punkten (Farbe je Sticker) statt/zusätzlich zum Gitter
function g3Cells(d){const cr=d.u[0]*d.v[1]-d.u[1]*d.v[0];const top=d.pts.filter(p=>p.f==='U');const out=new Array(9).fill(-1);if(top.length!==9)return out;
 for(let r=0;r<3;r++)for(let c=0;c<3;c++){const p=cr>0?top[c*3+r]:top[r*3+c];out[r*3+c]=p.c&&CLS[p.c]!=null?CLS[p.c]:-1}return out}
function g3Grid(d){const cr=d.u[0]*d.v[1]-d.u[1]*d.v[0];const u=cr>0?d.u:d.v,v=cr>0?d.v:d.u;return {cx:d.c[0],cy:d.c[1],ux:u[0],uy:u[1],vx:v[0],vy:v[1]}}
function g3Reads(reads,path,D,mode,cms,w,h){const out=reads.slice();const QM=0.6;
 if(mode==='cm'||mode==='cmb'||mode==='cmf'||mode==='cmn'){if(!cms)return out;const W2=w>>1,H2=h>>1;
  for(let k=0;k<reads.length;k++){const d=D[k];if(!d||!cms[k])continue;const g=g3Grid(d);const r=cellRead(cms[k],W2,H2,g.cx/2,g.cy/2,g.ux/2,g.uy/2,g.vx/2,g.vy/2);
   if(mode==='cm'||!reads[k]||(mode==='cmb'&&r.score>=reads[k].q)||(mode==='cmf'&&reads[k].q<0.55&&r.score>=0.55)||(mode==='cmn'&&path[k]&&Math.hypot(path[k].cx-d.c[0],path[k].cy-d.c[1])<0.5*d.s))out[k]={cells:r.cells,q:r.score}}return out}
 for(let k=0;k<reads.length;k++){const d=D[k];if(!d)continue;const gc=g3Cells(d);const ng=gc.filter(c=>c>=0).length;if(ng<5)continue;const r=reads[k],p=path[k];
  const near=p&&Math.hypot(p.cx-d.c[0],p.cy-d.c[1])<0.5*d.s;
  if(mode==='rep'||!r||!near){if(mode==='rep'||!r||(r.q<QM)||mode==='pref'){out[k]={cells:gc,q:1};continue}continue}
  // mix: gleiche Lage -> Zellen zusammenführen
  const cells=r.cells.map((c,i)=>{const g=gc[i];if(g<0)return c;if(c===g)return c;if(c===-1)return g;if(c===-2)return (g===0||g===5)?g:-2;return mode==='mixg'?g:-1});out[k]={cells,q:Math.max(r.q,0.6)}}
 return out}
function finishRun(TR,times,scramble,opt,progress){
 const path=TR.finish();let reads=path.map(p=>p?{cells:p.cells,q:p.q}:null);
 const track=path.map((p,i)=>p?{t:times[i],cx:p.cx,cy:p.cy,ux:p.ux,uy:p.uy,vx:p.vx,vy:p.vy,q:p.q,cells:p.cells}:{t:times[i]});
 let D3=opt.g3D||null;if(!D3&&TR.g3B){if(TR.g3Q&&TR.g3Q.F.length===TR.g3B.length){try{D3=G3.fuse(TR.g3B,path,TR.g3Q)}catch(e){D3=null}TR.g3Q=null} /* Nacht 2 Phase 1: Fusion */
  if(!D3){try{D3=G3.track(TR.g3B)}catch(e){D3=null}}}
 if(D3){for(const f in D3){const e=track[+f];if(e)e.pts=D3[f].pts.map(p=>[Math.round(p.x*10)/10,Math.round(p.y*10)/10,p.f==='U'?1:0,p.c||''])}}
 const reads0=reads;if(D3&&opt.g3r)reads=g3Reads(reads,path,D3,opt.g3r,opt.g3cms||TR.cms,TR.w||opt.w,TR.h||opt.h);
 // Start/Ende: erste und letzte Bewegung des Gitters bzw. der Lesung
 let s0=0,e0=reads.length-1;const chg=k=>reads0[k]&&reads0[k-1]&&reads0[k].cells.some((c,i)=>c>=0&&reads0[k-1].cells[i]>=0&&c!==reads0[k-1].cells[i]);
 for(let k=1;k<reads.length-2;k++)if(chg(k)&&chg(k+1)){s0=Math.max(0,k-1);break}
 for(let k=reads.length-1;k>s0;k--)if(chg(k)){e0=k;break}
 const base={track,start:times[s0],end:times[e0],coverage:path.filter(p=>p&&p.q>=0.55).length/path.length,endFace:!!TR.end,logo:!!TR.logo};
 const T=i=>times[Math.max(0,Math.min(times.length-1,i))];
 const build=(st0,mv,extra)=>{const states=[facelets2(st0)];{let t=st0;for(const x of mv){t=apply(t,x.m);states.push(facelets2(t))}}
  const sg=segment(st0,mv);progress&&progress('steps',1);let fit=0;try{fit=agreement(statesAtFrames(st0,'',mv,reads.length),reads).frac}catch(e){fit=0}
  return {...base,...extra,moves:mv.map(x=>({m:x.m,t0:T(x.k),t1:T(x.k2)})),segs:sg.segs.map(s=>({de:s.de,en:s.en,from:s.from,to:s.to,kind:s.kind,case:s.case||null})),
   states,fit,start:mv.length?T(mv[0].k-1):base.start,end:mv.length?T(mv[mv.length-1].k2+1):base.end}};
 if(!scramble){ // Rückwärts-System: vom gelösten Würfel am Ende rückwärts durch alle gelesenen Frames bis zum Start
  progress&&progress('moves',0);const hy=backBeam(reads,e0,Math.max(0,s0-1),opt,progress);const h=hy[0];
  if(!h||!h.mv.length)return {...base,error:'noscramble',moves:[],segs:[],states:[facelets2(solved())]};
  const mv=merge(h.mv.map(x=>({m:x.m,k:x.k})));
  const scrAuto=invSeq(mv.map(x=>x.m).join(' '));
  return build(h.s,mv,{scrNet:facelets2(h.s),scrAuto,mode:'back',solvedOk:false,fixed:0})}
 const start=applySeq(solved(),scramble);progress&&progress('moves',0);
 const ORI2=['','y','y2',"y'",'x','x y','x y2',"x y'",'x2','x2 y','x2 y2',"x2 y'","x'","x' y","x' y2","x' y'",'z','z y','z y2',"z y'","z'","z' y","z' y2","z' y'"];
 // 1. Rückwärts vom Ende + Treffen in der Mitte mit dem Scramble
 let bi=null;try{bi=solveBidirectional(reads,scramble,{...opt,k0:s0},progress)}catch(e){bi=null}
 if(bi&&bi.ok){const mv=merge(bi.mv.map(x=>({m:x.m,k:x.k})));const st0=bi.ori?applySeq(start,bi.ori):start;let t=st0;for(const x of mv)t=apply(t,x.m);
  if(isSolved(t))return build(st0,mv,{scrNet:facelets2(start),solvedOk:true,fixed:0,mode:'bi'})}
 // 2. Vorwärts vom Scramble
 const res=beamReadings(reads,start,opt,progress);
 const mv=merge(res.best.mv.map(x=>({m:x.m,k:x.k})));
 let ori='';for(const o of ORI2){let t=o?applySeq(start,o):start;for(const x of mv)t=apply(t,x.m);if(isSolved(t)){ori=o;break}}
 const st0=ori?applySeq(start,ori):start;
 return build(st0,mv,{scrNet:facelets2(start),solvedOk:res.solvedOk,fixed:res.best.fixed||0,mode:'fwd'})}

// ---------- Runde 2+: Tracking mit erwarteten Farben aus der besten Lösung
function statesAtFrames(start,ori,mv,nFrames){ // Zustand (oben liegende Seite) je Frame
 let s=ori?applySeq(start,ori):start;const out=[];let j=0;
 for(let k=0;k<nFrames;k++){while(j<mv.length&&mv[j].k<=k){s=apply(s,mv[j].m);j++}out.push(s)}return out}
function expectedFit(cm,w,h,prev,pat,sp){ // beste Lage, an der die erwarteten Farben sitzen
 const P=[0,1,2,3].map(r=>rotPat(pat,r));let best=null;
 const cx0=prev?prev.cx:w/2,cy0=prev?prev.cy:h/2,R=prev?sp*1.6:Math.max(w,h),st=prev?Math.max(2,sp/5):Math.max(4,sp/3);
 const a0=prev?Math.atan2(prev.uy,prev.ux):0;const angs=prev?[-0.3,-0.15,0,0.15,0.3].map(d=>a0+d):[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17].map(i=>i*5*Math.PI/180);
 for(const k of [0.85,1,1.15])for(const a of angs){const s2=sp*k,ux=Math.cos(a)*s2,uy=Math.sin(a)*s2;
  for(let cy=Math.max(s2*1.5,cy0-R);cy<=Math.min(h-s2*1.5,cy0+R);cy+=st)for(let cx=Math.max(s2*1.5,cx0-R);cx<=Math.min(w-s2*1.5,cx0+R);cx+=st){const g={cx,cy,ux,uy,vx:-uy,vy:ux};
   for(const p of P){const v=patScore(cm,w,h,g,p);if(!best||v>best.v)best={g,v,p}}}}
 if(!best)return null;const r=refine(cm,w,h,best.g,best.p,sp);return {g:r.g,v:r.s}}
function roundTrack(cmOf,w,h,nFrames,expPats,prevTrack,sp,progress){ // liefert neue Lesungen
 const out=[];for(let k=0;k<nFrames;k++){const cm=cmOf(k);const prev=prevTrack[k]&&prevTrack[k].cx!=null?prevTrack[k]:(out[k-1]&&out[k-1].cx!=null?out[k-1]:null);
  const f=expectedFit(cm,w,h,prev,expPats[k],sp);
  if(!f){out.push({});continue}const r=cellRead(cm,w,h,f.g.cx,f.g.cy,f.g.ux,f.g.uy,f.g.vx,f.g.vy);
  out.push({cx:f.g.cx,cy:f.g.cy,ux:f.g.ux,uy:f.g.uy,vx:f.g.vx,vy:f.g.vy,cells:r.cells,q:r.score,fit:f.v});if(progress&&k%5===0)progress(k/nFrames)}
 return out}
function agreement(statesK,reads){ // Anteil gut sichtbarer Frames, deren Lesung zum Zustand passt
 let ok=0,n=0;const per=[];for(let k=0;k<reads.length;k++){const r=reads[k];if(!r||!r.cells||r.q<0.6){per.push(-1);continue}let best=0,c=0;
  for(let q=0;q<4;q++){let m=0,cc=0;for(let i=0;i<9;i++){const o=r.cells[i];if(o<0)continue;cc++;if(FACECLS[statesK[k][ROTG[q][i]]]===o)m++}if(m>best){best=m;c=cc}}
  const fr=c?best/c:0;per.push(fr);n++;if(fr>=0.89)ok++}return {frac:n?ok/n:0,per}}
function solveReads(reads,scramble,opt,progress){ // Züge aus Lesungen, mit Orientierung und Zustand je Frame
 const start=applySeq(solved(),scramble);const res=beamReadings(reads,start,opt,progress);const raw=res.best.mv;
 const ORI2=['','y','y2',"y'",'x','x y','x y2',"x y'",'x2','x2 y','x2 y2',"x2 y'","x'","x' y","x' y2","x' y'",'z','z y','z y2',"z y'","z'","z' y","z' y2","z' y'"];
 let ori='';for(const o of ORI2){let t=o?applySeq(start,o):start;for(const x of raw)t=apply(t,x.m);if(isSolved(t)){ori=o;break}}
 const SK=statesAtFrames(start,ori,raw,reads.length);return {raw,ori,SK,solvedOk:res.solvedOk,start}}

// ---------- Rückwärts-Suche vom gelösten Ende + Verbindung zum Scramble (Treffen in der Mitte)
function backBeam(reads,kEnd,kJoin,opt,progress){ // von kEnd rückwärts bis kJoin; Hypothese = Zustand bei Frame k
 const B=opt.beam||2500,LAM=opt.lam||1.0,WT=opt.wt||0.55,QMIN=opt.qmin||0.55;
 const ROTS=['y','y2',"y'",'x','x2',"x'",'z',"z'"];const WIDE=[];for(const f of ['r','l','u','d','f','b','M'])for(const x of ['',"'",'2'])WIDE.push(f+x);
 const singles=MOVE_NAMES.map(n=>({n,c:1})).concat(ROTS.map(n=>({n,c:0.5}))).concat(WIDE.map(n=>({n,c:1.15})));for(const m of singles){m.P=permOf(inv(m.n))}
 const ORI=['','y','y2',"y'",'x','x y','x y2',"x y'",'x2','x2 y','x2 y2',"x2 y'","x'","x' y","x' y2","x' y'",'z','z y','z y2',"z y'","z'","z' y","z' y2","z' y'"];
 const keyOf=s=>String.fromCharCode.apply(null,s);
 const ok=k=>{const rd=reads[k];return rd&&rd.cells&&rd.q>=QMIN&&rd.cells.filter(c=>c>=0).length>=6};
 const sc=(s,k)=>ok(k)?WT*Math.max(-6,obsScoreU(s,{cells:reads[k].cells})):0;
 let hyps=ORI.map(o=>{const s=o?applySeq(solved(),o):solved();return {s,ll:sc(s,kEnd),mv:null}});
 for(let k=kEnd;k>kJoin;k--){ // Zug zwischen k-1 und k: Zustand(k-1) = Zustand(k) mit inversem Zug
  const frozen=opt.k1!=null&&k>opt.k1;const map=new Map();const push=(s,ll,mv)=>{const key=keyOf(s);const o=map.get(key);if(!o||o.ll<ll)map.set(key,{s,ll,mv})};
  hyps.forEach((hp,idx)=>{push(hp.s,hp.ll+sc(hp.s,k-1),hp.mv);for(const m of singles){if(frozen&&!/^[xyz]/.test(m.n))continue;const s=apply(hp.s,m.P);push(s,hp.ll-LAM*m.c+sc(s,k-1),{m:m.n,k,next:hp.mv})}
   if(!frozen&&idx<(opt.dbl||300))for(const a of MOVE_NAMES)for(const b of MOVE_NAMES){if(a[0]===b[0])continue;const s=apply(apply(hp.s,inv(b)),inv(a));push(s,hp.ll-2.2*LAM+sc(s,k-1),{m:a,k,next:{m:b,k,next:hp.mv}})}});
  hyps=[...map.values()].sort((a,b)=>b.ll-a.ll).slice(0,B);if(progress&&k%2===0)progress('moves',(kEnd-k)/(kEnd-kJoin)*0.8)}
 for(const h of hyps){const a=[];let p=h.mv;while(p){a.push({m:p.m,k:p.k});p=p.next}h.mv=a}
 return hyps}
function joinToStart(starts,cands,depth,progress){ // starts: [{s,pre}] Zustände am Anfang; cands: Rückwärts-Hypothesen bei kJoin
 const keyOf=s=>String.fromCharCode.apply(null,s);const half=Math.ceil(depth/2);const T=new Map();
 let layer=starts.map(x=>({s:x.s,p:[],pre:x.pre}));for(const x of layer)T.set(keyOf(x.s),x);
 for(let d=1;d<=half;d++){const nl=[];for(const x of layer)for(const m of MOVE_NAMES){if(x.p.length&&x.p[x.p.length-1][0]===m[0])continue;const s=apply(x.s,m);const key=keyOf(s);if(T.has(key))continue;const y={s,p:x.p.concat([m]),pre:x.pre};T.set(key,y);nl.push(y)}layer=nl}
 let best=null;const lim=depth-half;
 cands.forEach((c,ci)=>{ // von c rückwärts bis lim Züge, Treffer in T
  const dfs=(s,path,d)=>{const hit=T.get(keyOf(s));if(hit){const tot=hit.p.length+path.length;const v=c.ll-1.1*tot;if(!best||v>best.v)best={v,first:hit.p,second:path.slice().reverse().map(inv).reverse(),c,pre:hit.pre}}
   if(d===lim)return;for(const m of MOVE_NAMES){if(path.length&&path[path.length-1][0]===m[0])continue;path.push(m);dfs(apply(s,inv(m)),path,d+1);path.pop()}};
  dfs(c.s,[],0);if(progress&&ci%20===0)progress('moves',0.8+0.2*ci/cands.length)});
 return best}
function solveBidirectional(reads,scramble,opt,progress){
 const n=reads.length;const QMIN=opt.qmin||0.55;const ok=k=>{const rd=reads[k];return rd&&rd.cells&&rd.q>=QMIN&&rd.cells.filter(c=>c>=0).length>=6};
 const k0=opt.k0!=null?opt.k0:0;
 // Verbindungsstelle: Ende der ersten großen Lücke nach k0 (Kreuz ist meist verdeckt)
 let kJoin=k0,run=0,gapEnd=-1;for(let k=k0;k<n;k++){if(!ok(k))run++;else{if(run>=4&&gapEnd<0)gapEnd=k;run=0}}if(gapEnd>0)kJoin=gapEnd;kJoin=Math.min(kJoin,n-2);
 const cands=backBeam(reads,n-1,kJoin,opt,progress);
 const start=applySeq(solved(),scramble);const ORI=['','y','y2',"y'",'x','x y','x y2',"x y'",'x2','x2 y','x2 y2',"x2 y'","x'","x' y","x' y2","x' y'",'z','z y','z y2',"z y'","z'","z' y","z' y2","z' y'"];
 const WT=opt.wt||0.55;const oscore=o=>{const st=o?applySeq(start,o):start;let v=0;for(let k=0;k<=Math.min(k0,n-1);k++)if(ok(k))v+=Math.max(-6,obsScoreU(st,{cells:reads[k].cells}));return v};
 const starts=ORI.map(o=>({s:o?applySeq(start,o):start,pre:o,v:oscore(o)})).sort((a,b)=>b.v-a.v).slice(0,opt.nOri||4);
 let J=null;for(const d of [6,8,9]){J=joinToStart(starts,cands.slice(0,d>8?40:(d>6?150:400)),d,progress);if(J)break}
 if(!J)return {ok:false,kJoin,cands};
 // Zeiten: Verbindungszüge gleichmäßig zwischen k0 und kJoin verteilen
 const mid=J.first.concat(J.second);const span=Math.max(1,kJoin-k0);
 const mv=mid.map((m,i)=>({m,k:Math.min(kJoin,k0+Math.floor((i+1)*span/(mid.length+1)))})).concat(J.c.mv);
 return {ok:true,mv,ori:J.pre,kJoin,start}}

const API={_g3Reads:g3Reads,hueCal,cellRead,gridAt,solveBidirectional,backBeam,roundTrack,agreement,solveReads,statesAtFrames,facePat,FACECLS,Tracker,finishRun,beamReadings,reconstruct,apply,applySeq,solved,isSolved,invSeq,MOVES,FACES,COLS,classify,estimateSp,segment,merge,setAlgs:a=>{ALGS=a},facelets:s=>[...s].map(v=>COLS[v]).join('')};
if(typeof module!=='undefined')module.exports=API;else root.ReconEngine=API;
if(typeof self!=='undefined'&&typeof window==='undefined'&&typeof importScripts==='function'){
 let TR=null,times=[],t0=0;
 self.onmessage=e=>{const d=e.data;try{
  if(d.cmd==='prepare'){TR=new Tracker(d.w,d.h,d.opt||{});times=[];t0=Date.now();const f=TR.prepare(d.samples.map(b=>new Uint8ClampedArray(b)),new Uint8ClampedArray(d.end));self.postMessage({type:'prepared',face:!!f,logo:!!TR.logo,sp:TR.sp,cal:TR.cal||null})}
  else if(d.cmd==='frame'){const out=TR.frame(new Uint8ClampedArray(d.px),d.t);times.push(d.t);const b=out[0];self.postMessage({type:'frame',i:d.i,q:b?b.q:0})}
  else if(d.cmd==='finish'){const r=finishRun(TR,times,d.scramble,d.opt||{},(ph,p)=>self.postMessage({type:'progress',ph,p}));r.ms=Date.now()-t0;self.postMessage({type:'done',r})}
 }catch(err){self.postMessage({type:'error',msg:String(err&&err.stack||err)})}}}
})(typeof self!=='undefined'?self:this);
