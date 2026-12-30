// node mergect.js ct_<v>.json ctK_<v>.json out.json [lvmin]: Engine-Pfad je Frame aus dem normalen Lauf; nur wo dort kein Logo (lv < lvmin)
// gefunden wurde, die Lage aus dem logoK-Lauf (Logo in 4 Größen) übernehmen. Ergebnis-Format wie ct_<v>.json (für ftq.js über CT=...).
const fs=require('fs');const [a,b,of,lm]=process.argv.slice(2);const lvmin=+(lm||0.4);
const A=JSON.parse(fs.readFileSync(a)),B=JSON.parse(fs.readFileSync(b));const P=A.path.slice?A.path.slice():Object.assign({},A.path);let nk=0,na=0;
for(const f in B.path){const ea=A.path[f],eb=B.path[f];if(!eb)continue;const la=ea?(ea.lv||0):0,lb=eb.lv||0;if(la>=lvmin)na++;else if(lb>=lvmin){P[f]=eb;nk++}}
A.path=P;fs.writeFileSync(of,JSON.stringify(A));console.error('Frames mit Logo normal',na,'aus logoK ergänzt',nk);
