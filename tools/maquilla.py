# Pinta sobre la textura de piel (UV de MakeHuman): cejas, ojos, labios, rubor y sombra de barba. Imagen con y hacia arriba, 0..1.
import numpy as np
def _g(a):
    n=a.shape[0]; y,x=np.mgrid[0:n,0:n]; return x/n*1024,1024-y/n*1024   # coordenadas de la plantilla de 1024, y hacia abajo
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mez(a,m,c,k=1.): a[...,:3]=a[...,:3]*(1-m[...,None]*k)+np.array(c)*m[...,None]*k; return a
def linea(X,Y,P,w0,w1):   # trazo que se adelgaza
    P=np.array(P,float); M=np.zeros_like(X); n=60; t=np.linspace(0,1,n); k=len(P)-1
    B=(1-t)[:,None]**2*P[0]+2*((1-t)*t)[:,None]*P[1]+(t**2)[:,None]*P[2]
    c=(X>P[:,0].min()-14)&(X<P[:,0].max()+14)&(Y>P[:,1].min()-14)&(Y<P[:,1].max()+14); xs,ys=X[c],Y[c]; m=np.zeros(len(xs))
    for i in range(n): w=w0+(w1-w0)*t[i]; m=np.maximum(m,1-sm(w*.45,w,np.hypot(xs-B[i,0],ys-B[i,1])))
    M[c]=m; return M
def pelitos(X,Y,m,s=0): r=np.random.default_rng(4+s).random(X.shape); return m*(.62+.38*r)
E0=529.
def dos(f): return np.maximum(f(1),f(-1))
def cejas(a,X,Y,c,g,k): m=dos(lambda q:linea(X,Y,[(844,E0-q*15),(828,E0-q*36),(843,E0-q*66)],g,g*.35)); return mez(a,pelitos(X,Y,m),c,k)
def ella(a):
    X,Y=_g(a); cejas(a,X,Y,(.07,.04,.035),4.2,.80)
    o=dos(lambda q:np.exp(-(((X-851)/7.5)**2+((Y-(E0-q*39))/21)**2))); mez(a,np.clip(o*1.25,0,1),(.34,.13,.15),.55)            # sombra de ojos
    d=dos(lambda q:linea(X,Y,[(860,E0-q*21),(850,E0-q*38),(857,E0-q*60)],2.6,2.0)); mez(a,d,(.03,.02,.025),.85)                    # delineado
    l=np.clip(1.25-np.sqrt(((X-932)/18.5)**2+((Y-E0+1)/23)**2),0,1); mez(a,sm(.12,.42,l),(.60,.06,.12),.72)                          # labios
    r=dos(lambda q:np.exp(-(((X-900)/19)**2+((Y-(E0-q*66))/20)**2))); mez(a,r,(.72,.24,.18),.26); return a
def el(a):
    X,Y=_g(a); cejas(a,X,Y,(.06,.04,.03),5.2,.78)
    j=sm(905,940,X)*sm(130,85,np.abs(Y-E0))*(1-sm(985,1010,X)); b=np.exp(-(((X-918)/7)**2+((Y-E0)/30)**2)); rng=np.random.default_rng(2).random(X.shape); lab=np.clip(1.15-np.sqrt(((X-932)/17)**2+((Y-E0)/24)**2),0,1)
    m=np.clip(j*.8+b*.8,0,1)*(1-sm(0,.3,lab))*(.45+.55*rng); mez(a,m,(.13,.09,.075),.42); mez(a,sm(.1,.5,lab),(.48,.23,.18),.30); return a
