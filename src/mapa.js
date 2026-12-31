// Los pies vistos desde arriba: cuál se mueve, a dónde va y cuál carga el peso
import {sm,mod,PASO} from './pasos.js'
import {huella,COL} from './riel.js'
export function pieEn(t,claves=PASO.basico,dur=.52){t=mod(t-1,8)+1;const n=claves.length;let i=n-1;for(let k=0;k<n;k++)if(t>=claves[k][0])i=k
  const a=claves[i],b=claves[(i+1)%n],tb=b[0]+(i===n-1?8:0),tt=t<claves[0][0]?t+8:t,d=Math.min(dur,(tb-a[0])*.92),f=(tt-tb+d)/d,u=sm(a[5]>.02?0:.16,b[5]>.02?1:.86,f),w=Math.sin(Math.PI*Math.min(1,Math.max(0,f)))
  return{x:a[1]+(b[1]-a[1])*u,z:a[2]+(b[2]-a[2])*u,alto:a[5]+(b[5]-a[5])*sm(0,1,f)+b[3]*w}}
// quién carga: pies del que guía por tiempo; en 4 y 8 sigue cargando el que pisó de último
const APOYO=['i','d','i','i','d','i','d','d']
export function mapa(cv,t,am,pat,sigue){const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;if(!w)return;if(cv.width!==Math.round(w*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h)
  const K=Math.min(w*1.55,h*1.45),cx=w/2,cy=h*.47,tt=sigue?t+4:t,c=mod(Math.floor(tt)-1,8),carga=t<1?'':APOYO[c];g.strokeStyle='rgba(33,20,15,.25)';g.lineWidth=2;g.setLineDash([5,5]);g.beginPath();g.moveTo(cx,6);g.lineTo(cx,h-6);g.stroke();g.setLineDash([])
  for(const izq of[1,0]){const q=x=>{const p=pieEn(x+(izq?0:4)),v=p.alto>.03?pat:1;return[cx+(.098+(p.x-.098)*am)*(izq?-1:1)*K,cy-p.z*am*v*K,p.alto]},A=q(tt),yo=izq?'i':'d',s=K*.33;huella(g,cx+.098*(izq?-1:1)*K,cy,s,!!izq,'rgba(33,20,15,.10)')
    const l=A[2]*(A[2]>.05?pat:1);if(l>.012)huella(g,A[0]+3+l*40,A[1]+4+l*60,s,!!izq,'rgba(33,20,15,.18)');g.globalAlpha=carga===yo?1:.42;huella(g,A[0],A[1],s*(1+l*1.2),!!izq,COL[yo]);g.globalAlpha=1}}
