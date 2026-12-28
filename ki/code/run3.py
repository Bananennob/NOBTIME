import sys,json
from recon3 import *
sc,m=colour_model()
for n in sys.argv[1:]:print(json.dumps(run(n,sc,m)),flush=True)
