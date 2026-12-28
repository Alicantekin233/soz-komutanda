import mediapipe as mp,numpy as np,cv2,json
f=mp.solutions.face_mesh
m=f.FaceMesh(static_image_mode=True,refine_landmarks=True,max_num_faces=1,min_detection_confidence=.3)
for a in('asker','kidemli','genc','cavus'):
    im=cv2.cvtColor(cv2.imread(a+'.jpg'),cv2.COLOR_BGR2RGB);r=m.process(im);L=np.array([[p.x,p.y,p.z] for p in r.multi_face_landmarks[0].landmark])*1024;np.save(a+'.npy',L);print(a,L.shape,L.min(0).round(),L.max(0).round())
C=mp.solutions.face_mesh_connections;json.dump({k:sorted(map(list,getattr(C,k))) for k in dir(C) if k.startswith('FACEMESH')},open('bag.json','w'))
print([k for k in dir(C) if k.startswith('FACEMESH')])
