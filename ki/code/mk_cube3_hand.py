# python3 code/mk_cube3_hand.py -> labels/cube3_t1.json: t1-Labels aus Hand-Ablesungen
# - Vierecke (4 Ecken im Umlauf) -> 9 Punkte bilinear (Seite 'U' = die große Seite)
# - Ecke P + 3 Kantenenden (end_poses) -> 3 Seiten; größte Seite heißt 'U', die anderen 'S1','S2'
import json,numpy as np
def quad_pts(C):
    C=np.array(C,float);P=[]
    for i in range(3):
        for j in range(3):
            s=(j+0.5)/3;t=(i+0.5)/3
            P.append((1-s)*(1-t)*C[0]+s*(1-t)*C[1]+s*t*C[2]+(1-s)*t*C[3])
    return P
def side_pts(P,a,b):
    return [P+(i+0.5)/3*a+(j+0.5)/3*b for i in range(3) for j in range(3)]
def entry(k,faces,note):
    # faces: Liste (name, Punkte); sp = mittlere Stickerbreite der U-Seite
    U=[p for n,ps in faces if n=='U' for p in ps];U=np.array(U)
    sp=float(np.mean([np.linalg.norm(U[1]-U[0]),np.linalg.norm(U[3]-U[0]),np.linalg.norm(U[5]-U[4]),np.linalg.norm(U[7]-U[4])]))
    pts=[[n,round(float(p[0]),1),round(float(p[1]),1)] for n,ps in faces for p in ps]
    c=U[4];return {'frame':k,'c':c.round(1).tolist(),'sp':round(sp,2),'pts':pts,'nside':sum(1 for n,_ in faces if n!='U'),'top_ok':True,'side_ok':any(n!='U' for n,_ in faces),'note':note}
F=json.load(open('labels/faces_t1.json'));E=json.load(open('labels/end_poses.json'))['t1']['X']
out=[]
q={f['frame']:f['corners'] for f in F['faces']}
out.append(entry(0,[('U',quad_pts(q[0]))],'Hand faces_t1 Frame 0'))
for k in range(3,25):  # Würfel liegt still (static 3-24, Label von Frame 10)
    if k%3==0: out.append(entry(k,[('U',quad_pts(q[10]))],'Hand faces_t1 Frame 10 (still)'))
out.append(entry(55,[('U',quad_pts([[138,438],[280,440],[288,590],[137,592]]))],'Hand Frame 55 (große Seite, ca. 3 px)'))
# Frame 70: große Seite von Hand abgelesen (Zoombild mit 10-px-Gitter, 29.12. Stunde 1), Seitenstreifen nur 2-3 px -> nicht gelabelt
out.append(entry(70,[('U',quad_pts([[113,437],[250,417],[288,557],[153,577]]))],'Hand Frame 70 (große Seite, ca. 3 px)'))
P=np.array(E[0:2],float);a=np.array(E[2:4],float)-P;b=np.array(E[4:6],float)-P;cc=np.array(E[6:8],float)-P
for k in range(122,132,3):
    out.append(entry(k,[('U',side_pts(P,a,b)),('S1',side_pts(P,a,cc)),('S2',side_pts(P,b,cc))],'Hand end_poses t1 (gelöst, still 122-131)'))
json.dump({'note':'t1-Labels aus Hand-Ablesungen (faces_t1.json, end_poses.json, Frame 70 neu). U = größte sichtbare Seite. Nur saubere Frames (kein halber Zug). Wenige Frames: t1 während des Solves fehlt noch weitgehend.','frames':out},open('labels/cube3_t1.json','w'))
out.sort(key=lambda f:f['frame']);json.dump({'note':'t1-Labels aus Hand-Ablesungen (faces_t1.json, end_poses.json, Frames 55 und 70 neu am 29.12.). U = größte sichtbare Seite. Nur saubere Frames (kein halber Zug; verworfen 35 Hand verdeckt, 85/90 angeschnitten, 40/60 mitten im Zug). t1 während des Solves hat erst 2 Frames.','frames':out},open('labels/cube3_t1.json','w'));print(len(out),'Frames')
