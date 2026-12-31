# pasa las fotos propias a grabado en linoleo: python grabado.py -> web/public/a/*.webp
import numpy as np,cv2,os
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); O=H+'/web/public/a/'; os.makedirs(O,exist_ok=True)
def graba(n,sal,recorte=None,paso=9.,ang=.6,osc=.30,cla=.60):
    a=cv2.imread(f'{H}/out/r_{n}.png').astype(np.float32)/255; g=a[...,1]-np.maximum(a[...,0],a[...,2]); m=(g<.25).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    k,l,st,_=cv2.connectedComponentsWithStats(m); m=np.isin(l,[i for i in range(1,k) if st[i,4]>4000]).astype(np.uint8)
    y,x=np.where(m); x0,x1,y0,y1=max(0,x.min()-6),x.max()+6,max(0,y.min()-6),y.max()+6; a=a[y0:y1,x0:x1]; m=m[y0:y1,x0:x1]; e=1500/max(m.shape); a=cv2.resize(a,None,fx=e,fy=e,interpolation=cv2.INTER_CUBIC); m=cv2.resize(m.astype(np.float32),(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC); m=(cv2.GaussianBlur(m,(0,0),2.2)>.5)
    L=(a@np.array([.12,.45,.43],np.float32)); L=np.where(m,L,np.median(L[m])); L=cv2.createCLAHE(3.0,(6,6)).apply((np.clip(L/np.percentile(L[m],98.5),0,1)**.8*255).astype(np.uint8)); L=cv2.bilateralFilter(L,11,45,9); L=cv2.GaussianBlur(L,(0,0),2.0).astype(np.float32)/255
    h,w=L.shape; Y,X=np.mgrid[0:h,0:w].astype(np.float32); G=cv2.GaussianBlur(L,(0,0),14); rng=np.random.default_rng(3); ru=cv2.GaussianBlur(rng.normal(size=(h,w)).astype(np.float32),(0,0),9)*9
    f=(X*np.sin(ang)+Y*np.cos(ang)+G*70+ru*1.6)/paso; s=.5+.5*np.sin(f*2*np.pi/1.6); t=np.clip((L-osc)/(cla-osc),0,1) # gubia: rayas que engordan con la luz
    ink=(L<osc)|((L<cla)&(s>t)); D=cv2.morphologyEx(L,cv2.MORPH_BLACKHAT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17))); ink|=D>.13
    b=m&~cv2.erode(m.astype(np.uint8),np.ones((7,7),np.uint8)).astype(bool); ink=(ink|b)&m; ink=cv2.GaussianBlur(ink.astype(np.float32),(0,0),1.7); ink=np.clip((ink-.5)*4+.5,0,1)
    r=np.dstack([np.full((h,w),255,np.uint8)]*3+[(ink*255).astype(np.uint8)]); q=np.dstack([np.full((h,w),255,np.uint8)]*3+[(np.clip((cv2.GaussianBlur(m.astype(np.float32),(0,0),1.5)-.5)*4+.5,0,1)*255).astype(np.uint8)])
    T=900/max(h,w)
    for z,v in((sal,r),(sal+'_m',q)): Image.fromarray(v,'RGBA').resize((round(w*T),round(h*T)),Image.LANCZOS).save(O+z+'.webp',quality=70,alpha_quality=80)
    c=np.full((h,w,3),(63,178,247),np.uint8); c[m]=(228,241,250); return (c*(1-ink[...,None])+np.array([32,18,24])*ink[...,None]).astype(np.uint8)
R=[('p1','baile'),('p2','vuelta'),('p3','sueltos'),('p4','remate'),('ella','ella'),('el','el'),('v0','afro'),('v4','sombrero'),('v7','cola'),('v2','alto')]
o=np.zeros((1000,2500,3),np.uint8)
for i,(n,s) in enumerate(R):
    c=graba(n,s,paso=9 if n[0]!='p' else 6.5); k=500/max(c.shape[:2]); c=cv2.resize(c,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); y,x=500*(i//5),500*(i%5); o[y:y+c.shape[0],x:x+c.shape[1]]=c
cv2.imwrite(H+'/out/ret.jpg',o,[1,88])
