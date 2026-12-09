import pickle,json,numpy as np,cnn,sys,base64
P=pickle.load(open(sys.argv[1],'rb'));L=[];blob=b''
for (k,ci,co,d,pool),(w,b) in zip(cnn.LAYERS,P):
    w=np.asarray(w,np.float32).reshape(k,k,ci,co)  # check layout below
    sc=np.abs(w).reshape(-1,co).max(0)/127+1e-12;q=np.round(w/sc).astype(np.int8)
    L.append([k,ci,co,d,int(bool(pool))]);blob+=q.tobytes()+sc.astype(np.float32).tobytes()+np.asarray(b,np.float32).tobytes()
open(sys.argv[2],'w').write(json.dumps({'L':L,'b':base64.b64encode(blob).decode()}));print(len(blob))
