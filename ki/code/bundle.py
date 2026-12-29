# python3 bundle.py <modell.json> <ausgabe>: recon-engine.js für die App = kimodel.js + Modell + recon-engine3.js
import json,sys,os
d=os.path.dirname(os.path.abspath(__file__))
km=open(os.path.join(d,'kimodel.js')).read().rstrip('\n')+'\n'
M=json.load(open(sys.argv[1]));M=M.get('det',M)
mod='/* Trainiertes Modell (%s) */\n(function(g){g.KI.setModel({det:%s})})(typeof self!==\'undefined\'?self:this);\n'%(os.path.basename(sys.argv[1]),json.dumps(M,separators=(',',':')))
eng=open(os.path.join(d,'recon-engine3.js')).read()
open(sys.argv[2],'w').write(km+mod+eng)
