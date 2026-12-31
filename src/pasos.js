// Salsa caleña: dónde va cada pie según el conteo (1 a 8). Izquierda = +x del bailarín, frente = +z.
export const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
export const mod=(a,n)=>((a%n)+n)%n
// claves de un pie: [conteo en que llega, x, z, altura de vuelo, talon, altura final]
export const L0=.098;const ATR=[.175,-.235]
// el pie izquierdo del que guia. El derecho es el mismo, cuatro conteos despues y en espejo.
const PIE=[[1,ATR[0],ATR[1],.035,22,0],[3,L0,0,.03,0,0],[6,L0+.012,.02,.028,0,0],[8,L0-.045,.16,.05,20,.095],[8.42,L0+.01,.03,.02,8,.05]]
// Variantes con los mismos tiempos: así el jugador pisa igual y la pareja adorna distinto
export const PASO={basico:PIE,
  giro:[[1,.062,-.035,.03,14,0],[3,.058,.01,.03,6,0],[6,.066,0,.028,8,0],[8,.05,.06,.035,16,.04],[8.42,.066,.01,.02,8,.02]],
  cruce:[[1,-.055,.165,.05,10,0],[3,.185,.0,.04,4,0],[6,L0,.0,.03,0,0],[8,.03,.30,.08,8,.20],[8.42,.05,.05,.03,10,.07]],
  lado:[[1,.13,-.05,.035,10,0],[3,L0,0,.03,0,0],[6,L0+.03,.01,.03,0,0],[8,.09,.19,.06,16,.12],[8.42,L0+.01,.03,.02,8,.05]]}
// Pie en el marco del cuerpo. En apoyo queda clavado al piso aunque la pareja gire o se desplace.
// s: 1 izquierdo, -1 derecho. que(t): variante. marco(t): sitio del cuerpo {x,z,g}. mide(p,i): escala propia
export function pisada(t,s,que,marco,mide,dur=.52){
  const tt=mod((s>0?t:t+4)-1,8)+1,K=PIE,n=K.length;let i=n-1;for(let k=0;k<n;k++)if(tt>=K[k][0])i=k
  const j=(i+1)%n,ta=t-mod(tt-K[i][0],8),fal=mod(K[j][0]-tt,8)||8,tb=t+fal,a=mide(que(ta+.05)[i],i),b=mide(que(tb+.05)[j],j)
  const d=Math.min(dur,(tb-ta)*.92),f=(d-fal)/d,u=sm(a[5]>.02?0:.16,b[5]>.02?1:.86,f),w=Math.sin(Math.PI*Math.min(1,Math.max(0,f)))
  const pon=(p,m)=>{const c=Math.cos(m.g),q=Math.sin(m.g),x=p[1]*s;return[m.x+x*c+p[2]*q,m.z-x*q+p[2]*c,m.g]},A=pon(a,marco(ta+.12)),B=pon(b,marco(tb+.12)),N=marco(t),x=A[0]+(B[0]-A[0])*u-N.x,z=A[1]+(B[1]-A[1])*u-N.z,c=Math.cos(N.g),q=Math.sin(N.g),ce=g=>mod(g-N.g+Math.PI,Math.PI*2)-Math.PI,ga=ce(A[2]),gb=ce(B[2])
  return{x:x*c-z*q,z:x*q+z*c,g:Math.max(-42,Math.min(42,(ga+(gb-ga)*u)*57.3)),alto:a[5]+(b[5]-a[5])*sm(0,1,f)+b[3]*w,talon:a[4]+(b[4]-a[4])*sm(0,1,f)+10*w*(b[5]===0&&a[5]===0?1:.4)}
}
// figuras: nombre que se canta y cuántos ochos dura
export const FIG={vuelta:['¡Vuelta!',1],doble:['¡Giro doble!',1],el:['¡Ahora él!',1],lado:['De lado a lado',1],rueda:['¡Dense la vuelta!',2],suelta:['¡Suéltense!',2],final:['',1]}
