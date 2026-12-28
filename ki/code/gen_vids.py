import sys,struct,json,numpy as np,cv2
from anim import make_video
for s in [int(x) for x in sys.argv[1:]]:
    fr,gt=make_video(s)
    with open(f'sv/v{s}.raw','wb') as f:
        f.write(struct.pack('<3I',432,768,len(fr)))
        for im in fr:f.write(cv2.cvtColor(im,cv2.COLOR_RGB2RGBA).tobytes())
    json.dump(gt,open(f'sv/v{s}.json','w'));print(s,len(fr),round(gt['el']),flush=True)
