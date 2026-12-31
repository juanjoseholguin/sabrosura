# Cancion original de Sabrosura, sintetizada aqui. python cancion.py -> barrio.wav y clave.wav
import numpy as np,wave,sys
from functools import lru_cache
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100; LOOP='loop' in sys.argv; BPM=float(sys.argv[-1]) if LOOP else 184.; T=60/BPM; rng=np.random.default_rng(8)
OCH=8*T; PLAN=['conteo']*1+['intro']*3+['tema']*8+['montuno']*8+['mambo']*8+['tema2']*4+['fuego']*6+['fin']*1
PLAN=['montuno']*4 if LOOP else PLAN; N=int((len(PLAN)*OCH+3.5)*SR); pistas={}
def filt(x,f,t='low',o=2): return sosfilt(butter(o,np.array(f)/(SR/2),t,output='sos'),x)
def t_(d): return np.arange(int(d*SR))/SR
def pon(p,x,oc,c,v=1.,hum=.004):
    """oc: compas de ocho; c: conteo 1..8.99"""
    i=int((oc*OCH+(c-1)*T+max(0,rng.normal(0,hum)))*SR); L=pistas.setdefault(p,np.zeros(N)); x=x[:max(0,N-i)]; L[i:i+len(x)]+=x*v*(1+rng.normal(0,.05))
hz=lambda m:440*2**((m-69)/12)
# --- percusion
def clave():
    t=t_(.12); return (np.sin(2*np.pi*2480*t)*np.exp(-t*52)+.4*np.sin(2*np.pi*4100*t)*np.exp(-t*85)+.10*rng.normal(size=len(t))*np.exp(-t*400))*.9
def conga(f,tipo='abierto'):
    if tipo=='abierto': t=t_(.42); g=f*(1+.10*np.exp(-t*60)); ph=2*np.pi*np.cumsum(g)/SR; x=np.sin(ph)*np.exp(-t*9)+.45*np.sin(ph*1.59)*np.exp(-t*19)+.22*np.sin(ph*2.14)*np.exp(-t*27); return x*(1-np.exp(-t*900))+.18*filt(rng.normal(size=len(t)),[700,3500],'band')*np.exp(-t*170)
    if tipo=='slap': t=t_(.12); return filt(rng.normal(size=len(t)),[1100,5200],'band')*np.exp(-t*62)*1.5+.35*np.sin(2*np.pi*f*2.3*t)*np.exp(-t*48)
    t=t_(.12); return np.sin(2*np.pi*f*.72*t)*np.exp(-t*34)*.6+.12*filt(rng.normal(size=len(t)),[300,1600],'band')*np.exp(-t*80)
def campana(f=560,d=.28,ab=1):
    t=t_(d); x=sum(a*np.sin(2*np.pi*f*r*t+k)*np.exp(-t*q) for k,(r,a,q) in enumerate(((1,1,13),(1.503,.8,16),(2.02,.35,24),(2.74,.45,30),(4.1,.25,45)))); return (x+.25*rng.normal(size=len(t))*np.exp(-t*320))*.45*ab
def cascara(v=1): t=t_(.06); return filt(rng.normal(size=len(t)),[2600,8200],'band')*np.exp(-t*110)*1.1*v+.35*np.sin(2*np.pi*1750*t)*np.exp(-t*130)
def timbal(f): t=t_(.5); g=f*(1+.18*np.exp(-t*45)); ph=2*np.pi*np.cumsum(g)/SR; return (np.sin(ph)+.5*np.sin(ph*1.51)+.3*np.sin(ph*2.2))*np.exp(-t*8.5)*.7+.45*filt(rng.normal(size=len(t)),[1500,7000],'band')*np.exp(-t*40)
def maraca(v): t=t_(.055); return filt(rng.normal(size=len(t)),6200,'high')*np.minimum(1,t*140)*np.exp(-t*75)*v
def guiro(d): t=t_(d); r=(np.sin(2*np.pi*(64 if d>.2 else 85)*t)>.25)*1.; return filt(rng.normal(size=len(t))*filt(r,900),[2300,7600],'band')*np.sin(np.pi*np.minimum(1,t/d))**.5
def platillo(): t=t_(2.4); return filt(rng.normal(size=len(t)),4200,'high')*np.exp(-t*2.2)*(1-np.exp(-t*900))
def bongo(f,v=1): t=t_(.16); g=f*(1+.12*np.exp(-t*90)); ph=2*np.pi*np.cumsum(g)/SR; return ((np.sin(ph)+.4*np.sin(ph*1.6))*np.exp(-t*30)+.5*filt(rng.normal(size=len(t)),[1500,6000],'band')*np.exp(-t*190))*v
def palmas():
    t=t_(.16); x=np.zeros(len(t))
    for i in range(7):
        a=int(abs(rng.normal(0,.009))*SR); n=filt(rng.normal(size=len(t)),[850+rng.uniform(0,500),3300],'band')*np.exp(-t*rng.uniform(60,95)); x[a:]+=n[:len(t)-a]*rng.uniform(.5,1)
    return x*.5
def aguja(d): # la aguja cae en el acetato
    t=t_(d); x=filt(rng.normal(size=len(t)),[300,5000],'band')*.012
    for i in rng.integers(0,len(t)-200,int(d*17)): x[i:i+60]+=rng.normal()*.35*np.exp(-np.arange(60)/9)
    x+=.9*np.sin(2*np.pi*58*t)*np.exp(-t*16)+filt(rng.normal(size=len(t)),[600,4200],'band')*np.exp(-t*45)*.7; return x
# --- armonia
def bajo(m,d):
    t=t_(d+.09); f=hz(m); x=sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(1.6+k*1.9))/k**1.15 for k in range(1,9)); e=np.minimum(1,t*260)*np.clip((d+.09-t)/.07,0,1); return filt(x*e,1300)+.05*filt(rng.normal(size=len(t)),[400,1800],'band')*np.exp(-t*140)
_p={}
def piano(m,d,v=1.):
    k=(m,round(d,3))
    if k not in _p:
        t=t_(d+.22); f=hz(m); x=np.zeros(len(t)); B=.00035
        for de in(-.0006,.0005):
            for n in range(1,15):
                fn=f*(1+de)*n*np.sqrt(1+B*n*n)
                if fn<15000: x+=np.sin(2*np.pi*fn*t+n*1.3)*np.exp(-t*(1.1+n*.75+f/900))*np.exp(-n*.23)*abs(np.sin(np.pi*n/7.3)+.25)
        g=filt(rng.normal(size=len(t)),[250,2600],'band')*np.exp(-t*85)*.6; e=np.clip((d+.22-t)/.18,0,1)**1.5; _p[k]=(x+g)*e*np.minimum(1,t*900)*.35
    return _p[k]*v
@lru_cache(None)
def metal(m,d,tipo='trompeta',cae=0):
    """aditiva: el brillo crece con el ataque, como en un metal real"""
    t=t_(d+.06); f=hz(m); L=len(t); out=np.zeros(L)
    for voz in range(2):
        de=rng.normal(0,.0016); vib=.0055*np.clip((t-.16)*5,0,1)*np.sin(2*np.pi*(5.3+voz*.4)*t+voz*2); g=f*(1+de+vib-.030*np.exp(-t*48))*(1-cae*np.clip((t-d*.55)/(d*.5),0,1)**2*.22); ph=2*np.pi*np.cumsum(g)/SR
        at=1-np.exp(-t*(65 if tipo=='trompeta' else 48)); so=at*(.80+.20*np.exp(-t*9)); br=so*(1.0+.5*np.exp(-t*14)); c0=(1500 if tipo=='trompeta' else 780)
        for n in range(1,22):
            fn=f*n
            if fn>14500: break
            form=1/(1+(fn/(c0*2.1))**2.0)+.35*np.exp(-((fn-c0)/600)**2); out+=np.sin(ph*n+voz*n*.7)*form*br**(1+n*.17)
    e=np.clip((d+.06-t)/.055,0,1); air=filt(rng.normal(size=L),[1800,6000],'band')*.035*np.exp(-t*20); return (out*.17+air)*e
VOC={'o':((470,1.),(860,.75),(2450,.13),(3300,.05)),'e':((500,1.),(1780,.42),(2500,.30),(3400,.08)),'a':((760,1.),(1220,.75),(2600,.20),(3400,.07))}
@lru_cache(None)
def coro(m,d,v0,v1):
    """grupo de cinco voces: pulso de garganta con las resonancias de cada vocal"""
    t=t_(d+.10); L=len(t); out=np.zeros(L); u=np.clip(t/max(.05,d*.35),0,1)
    for z in range(5):
        oct=-12 if z<3 else 0; f=hz(m+oct)*(1+rng.normal(0,.0045)); g=f*(1-.05*np.exp(-t*26)+.007*np.clip((t-.18)*4,0,1)*np.sin(2*np.pi*(5+z*.25)*t+z)); ph=2*np.pi*np.cumsum(g)/SR+z; ta=rng.uniform(.93,1.08)*(1.0 if z<3 else 1.13); x=np.zeros(L)
        for n in range(1,int(5200/f)):
            G=lambda v:sum(a*np.exp(-.5*((f*n-c*ta)/(75+c*.055))**2) for c,a in VOC[v])+.015
            x+=np.sin(ph*n)*(G(v0)*(1-u)+G(v1)*u)*n**-.35
        r=int(abs(rng.normal(0,.012))*SR); x=np.r_[np.zeros(r),x[:L-r]]; out+=x*(1-np.exp(-t*38))+filt(rng.normal(size=L),[1500,5000],'band')*.02
    return out*np.clip((d+.10-t)/.09,0,1)*.42
CORO=[(0,1.5,69,.85,'o','o'),(0,2.5,72,.95,'e','e'),(0,4.5,74,.85,'o','o'),(0,5.5,77,.95,'e','e'),(0,6.5,76,.85,'o','a'),(0,7.5,74,1.5,'a','a')]
PREGON=[[(1.5,71,.4),(2,74,.4),(2.5,76,.9),(3.5,80,.9),(5,81,1.4),(6.5,79,.45),(7,76,.45),(7.5,72,1.)],[(2,83,.45),(2.5,80,.45),(3,76,.45),(3.5,74,.9),(4.5,72,.45),(5,76,.45),(5.5,81,2.2)],[(1,76,.3),(1.33,77,.3),(1.66,76,.3),(2,74,.45),(3,71,.45),(3.5,74,.45),(4,76,.7),(5,84,.9),(6,81,.45),(6.5,79,.45),(7,76,1.4)]]
AC={'Am':(45,[57,60,64,69]),'Dm':(50,[57,62,65,69]),'E7':(40,[56,59,62,68]),'F':(41,[57,60,65,69]),'G':(43,[55,59,62,67]),'C':(48,[55,60,64,67])}
VUELTA={'intro':['Am','E7'],'tema':['Am','Dm','G','C','F','Dm','E7','E7'],'tema2':['Am','Dm','E7','Am'],'montuno':['Am','Dm','E7','Am'],'mambo':['Am','Dm','E7','Am'],'fuego':['Am','Dm','E7','Am'],'fin':['Am'],'conteo':['Am']}
def acordes(s,k): # dos acordes por ocho
    V=VUELTA[s]; return V[(2*k)%len(V)],V[(2*k+1)%len(V)]
MONT=[(1,'g'),(2,'a'),(2.5,'g'),(3.5,'a'),(4.5,'g'),(5.5,'a'),(6.5,'g'),(7.5,'a'),(8.5,'g')]
# melodias propias: (compas dentro de la frase, conteo, nota, duracion en conteos)
TEMA=[(0,1.5,76,.9),(0,2.5,74,.9),(0,3.5,72,.9),(0,4.5,74,1.4),(0,6.5,77,.9),(0,7.5,76,.9),(0,8.5,74,1.6),(1,3,71,.8),(1,4,74,.8),(1,5,76,2.2),(1,8,72,.9),
 (2,1.5,72,.9),(2,2.5,69,.9),(2,3.5,72,.9),(2,4.5,77,1.6),(2,6.5,76,.9),(2,7.5,74,.9),(2,8.5,71,1.8),(3,3.5,68,.9),(3,4.5,71,.9),(3,5.5,74,.9),(3,6.5,76,2.)]
MAMBO=[(0,1,69,.4),(0,1.5,72,.4),(0,2.5,76,.45),(0,4,76,.4),(0,4.5,74,1.2),(0,6.5,77,.4),(0,7,76,.4),(0,8,74,.45),(1,1,74,.4),(1,1.5,71,.4),(1,2.5,68,.45),(1,4,71,.4),(1,4.5,72,1.3),(1,6.5,69,.4),(1,7.5,72,.4),(1,8.5,76,.4)]
GOLPES=[(0,2.5,.4),(0,4.5,1.1),(1,2.5,.4),(1,4,.4),(1,6.5,.9)]
def bloque(a,m): return [m]+[n for n in sorted(a[1]+[x+12 for x in a[1]],reverse=True) if n<m][:2]
sec=None; k=0
for oc,s in enumerate(PLAN):
    k=k+1 if s==sec else 0; sec=s; A1,A2=acordes(s,k); fuerte=s in('montuno','mambo','fuego'); ult=oc+1<len(PLAN) and PLAN[oc+1]!=s
    ac=lambda c:AC[A1 if c<4.75 else A2]
    if s=='fin':
        for c in(1,2.5,4): pon('timbal',timbal(300),oc,c,.7)
        for c,d in((1,.35),(2.5,.35),(4,2.6)):
            for m in(57,64,69,72,76,81): pon('metal',metal(m,d*T,'trompeta' if m>68 else 'trombon',cae=c==4),oc,c,.42)
            for m in(45,57,60,64,69): pon('piano',piano(m,d*T*1.6),oc,c,.7)
            pon('bajo',bajo(45,d*T),oc,c,.9)
        pon('plat',platillo(),oc,4,.35); continue
    for c in(2,3,5,6.5,8): pon('clave',clave(),oc,c,.55 if s!='conteo' else .8,.002)
    if s=='conteo':
        pon('aguja',aguja(OCH*2.6),oc,1,1.,0)
        for c in(5,6,7,8): pon('campana',campana(560,.12),oc,c,.4)
        continue
    for c in np.arange(1,9,.5): pon('maraca',maraca(.9 if c%1==0 else .5),oc,c,.30)
    if s!='intro' or k>0:
        for c,tp,v in((1,'talon',.5),(1.5,'talon',.4),(2,'slap',.62),(2.5,'talon',.4),(3,'talon',.5),(3.5,'talon',.4),(4,'abierto',.85),(4.5,'abierto',.9),(5,'talon',.5),(5.5,'talon',.4),(6,'slap',.65),(6.5,'talon',.4),(7,'baja' if fuerte else 'talon',.8 if fuerte else .5),(7.5,'baja' if fuerte else 'talon',.7 if fuerte else .4),(8,'abierto',.85),(8.5,'abierto',.92)): pon('conga',conga(148 if tp=='baja' else 206,'abierto' if tp=='baja' else tp),oc,c,v)
    if fuerte:
        for c in(1,3,5,7): pon('campana',campana(410,.34),oc,c,.62)
        for c in(2.5,4.5,6,8.5): pon('campana',campana(560,.12),oc,c,.30)
        for c in(1,2,2.5,3.5,4.5,5,6,6.5,7.5,8.5): pon('timbal',campana(880,.10),oc,c,.17)
    else:
        for c in(1,2,3,3.5,4.5,5.5,6.5,7,8,8.5): pon('cascara',cascara(),oc,c,.34)
        for c in(1,3,5,7): pon('guiro',guiro(.27),oc,c,.16); pon('guiro',guiro(.09),oc,c+1,.13); pon('guiro',guiro(.09),oc,c+1.5,.13)
    if s!='intro' or k>0:
        for i,c in enumerate(np.arange(1,9,.5)): pon('bongo',bongo(265 if c in(4,8,8.5) else 392,{0:1.,2:.5}.get(i%4,.32)),oc,c,.62 if not fuerte else .34)
    if s in('montuno','fuego') and not LOOP:
        for c in(2,3,5,6.5,8): pon('palmas',palmas(),oc,c,.55)
        for q,c,m,d,a,b in CORO:
            if q==k%2:
                n=ac(c)[1]; pon('coro',coro(m,round(d*T,3),a,b),oc,c,.60,.007); ba=max([x+j for x in n for j in(0,12) if x+j<m-2]); pon('coro',coro(ba,round(d*T,3),a,b),oc,c,.40,.007)
        if k%2:
            for c,m,d in PREGON[(k//2)%3]: pon('solo',metal(m,round(d*T,3),'trompeta'),oc,c,.62,.008)
    # bajo: tumbao anticipado
    nx=acordes(PLAN[oc+1],0 if ult else k+1)[0] if oc+1<len(PLAN) else 'Am'
    r1,r2,r3=AC[A1][0],AC[A2][0],AC[nx][0]
    if k==0: pon('bajo',bajo(r1,1.3*T),oc,1,.8)
    for c,m,d in((2.5,r1+7 if r1<48 else r1-5,1.4),(4,r2,2.3),(6.5,r2+7 if r2<48 else r2-5,1.4),(8,r3,2.3)): pon('bajo',bajo(m,d*T*.92),oc,c,.95)
    if s!='intro':
        for i,(c,q) in enumerate(MONT):
            n=ac(c)[1]
            if q=='g': no=[n[0],n[0]+12] if i%4 else [n[0],n[0]+12,n[3]+12-0]
            else: no=[n[1],n[2]] if i%4==1 else [n[2],n[1]+12]
            for m in no: pon('piano',piano(m,.42*T if q=='g' else .55*T,.95 if fuerte else .75),oc,c,.62)
    elif k:
        for m in AC[A1][1]: pon('piano',piano(m,3*T),oc,1,.45)
    if s in('tema','tema2'):
        for q,c,m,d in TEMA:
            if q==k%4: pon('trombon',metal(m-12,d*T,'trombon'),oc,c,.62); pon('trombon',metal(m-12-(3 if m in(77,74,71) else 4),d*T,'trombon'),oc,c,.34)
        if k>=4:
            for c in(5.5,6): [pon('metal',metal(m+12,.35*T),oc,c,.22) for m in ac(c)[1][1:]]
    if s in('mambo','fuego'):
        for q,c,m,d in MAMBO:
            if q==k%2:
                for j,x in enumerate(bloque(ac(c),m)): pon('metal',metal(x,d*T),oc,c,(.42,.27,.24)[j])
                if k>=4 or s=='fuego': pon('metal',metal(m+12 if m<72 else m,d*T),oc,c,.22); pon('trombon',metal(m-12,d*T,'trombon'),oc,c,.34)
                pon('bari',metal(m-24,d*T,'trombon'),oc,c,.5)
    if s=='montuno' and k>=4:
        for q,c,d in GOLPES:
            if q==k%2: [pon('metal',metal(m+12,d*T),oc,c,.27) for m in ac(c)[1][1:]]
    if ult: # redoble que avisa el cambio
        for i,c in enumerate(np.arange(7,8,.125)): pon('timbal',timbal(330),oc,c,.10+.06*i,.001) # abanico
        pon('timbal',timbal(330),oc,8,.85); pon('timbal',timbal(235),oc,8.5,.6)
        if fuerte and not LOOP:
            for c in(5,5.5,6.5): [pon('metal',metal(m+12,.32*T),oc,c,.30) for m in ac(c)[1][1:]]; pon('bari',metal(AC[A2][0],.32*T,'trombon'),oc,c,.6); pon('timbal',timbal(300),oc,c,.5)
        pon('plat',platillo(),oc+1,1,.30)
# --- mezcla: un cuarto con paredes, paneo y calor
VOL=dict(clave=1.15,maraca=1.05,conga=.76,campana=.95,cascara=1.5,timbal=.95,guiro=1.2,bajo=.72,piano=.36,trombon=1.12,metal=1.22,plat=.6,bongo=.85,palmas=2.8,coro=.78,solo=1.15,bari=.9,aguja=.7)
PAN=dict(clave=-.35,maraca=.45,conga=.18,campana=-.22,cascara=.28,timbal=.32,guiro=-.5,bajo=0,piano=-.28,trombon=.25,metal=-.12,plat=.3,bongo=-.4,palmas=.1,coro=.05,solo=.12,bari=.35,aguja=0); REV=dict(coro=.30,solo=.30,bari=.15,palmas=.3,bongo=.12,clave=.22,conga=.12,trombon=.22,metal=.26,piano=.10,timbal=.18,campana=.10)
L=np.zeros(N);R=np.zeros(N);W=np.zeros(N)
for p,x in pistas.items():
    if p in('metal','trombon','bari','solo'): x=np.tanh(x*1.4)/1.4
    x=x*VOL[p]; a=(PAN[p]+1)*np.pi/4; L+=x*np.cos(a)*1.41; R+=x*np.sin(a)*1.41; W+=x*REV.get(p,.04)
    print(p,'pico',round(float(abs(x).max()),2),'rms dB',round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1))
t=t_(1.1); ir=lambda:filt(rng.normal(size=len(t)),[250,5200],'band')*np.exp(-t*6.2)*np.minimum(1,t*120)*.05
L+=fftconvolve(W,ir())[:N]; R+=fftconvolve(W,ir())[:N]
def master(x): x=filt(x,34,'high'); return x
L,R=master(L),master(R); env=np.sqrt(np.maximum(filt((L**2+R**2)/2,6,o=1),1e-9)); g=np.minimum(1,(.30/np.maximum(env,1e-6))**.35); L,R=L*g,R*g; k=1.25/np.percentile(abs(np.r_[L,R]),99.7); L,R=np.tanh(L*k)*.86,np.tanh(R*k)*.86
if LOOP: # la cola cae sobre el principio: bucle sin corte
    M=round(len(PLAN)*OCH*SR); L,R=[np.r_[x[:N-M]+x[M:],x[N-M:M]]*.9 for x in(L,R)]; N=M; f=1
else: i=N-int(1.2*SR); f=np.r_[np.ones(i),np.linspace(1,0,N-i)]; L*=f;R*=f
def guarda(n,a):
    w=wave.open(n,'wb'); w.setnchannels(a.shape[1]); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes()); w.close()
import os; D=os.path.dirname(os.path.abspath(__file__)); guarda(D+(f'/loop{BPM:.0f}.wav' if LOOP else '/barrio.wav'),np.c_[L,R]); m=(L+R)/2
print('dura',round(N/SR,1),'ochos',len(PLAN),'pico',round(float(abs(np.r_[L,R]).max()),2),'rms',round(20*np.log10(np.sqrt((m**2).mean())),1))
S=np.abs(np.fft.rfft(m))**2; F=np.fft.rfftfreq(N,1/SR); tot=S.sum(); print('energia %',{n:round(100*S[(F>=a)&(F<b)].sum()/tot,1) for n,a,b in(('grave',30,150),('medio-bajo',150,500),('medio',500,2000),('alto',2000,6000),('brillo',6000,16000))})
