// Versión 2D: los pies de la pareja vistos desde arriba, sobre la baldosa. Para equipos sin WebGL.
import {sm,mod,PASO} from './pasos.js'
const PIE=PASO.basico
function pieEn(t,claves=PIE,dur=.52){ // devuelve x,z,alto,talon
  t=mod(t-1,8)+1;const n=claves.length;let i=n-1;for(let k=0;k<n;k++)if(t>=claves[k][0])i=k
  const a=claves[i],b=claves[(i+1)%n],tb=b[0]+(i===n-1?8:0),tt=t<claves[0][0]?t+8:t;const d=Math.min(dur,(tb-a[0])*.92),f=(tt-tb+d)/d,u=sm(a[5]>.02?0:.16,b[5]>.02?1:.86,f),w=Math.sin(Math.PI*Math.min(1,Math.max(0,f)))
  return{x:a[1]+(b[1]-a[1])*u,z:a[2]+(b[2]-a[2])*u,alto:a[5]+(b[5]-a[5])*sm(0,1,f)+b[3]*w,talon:a[4]+(b[4]-a[4])*sm(0,1,f)+10*w*(b[5]===0&&a[5]===0?1:.4)}
}
import {huella} from './riel.js'
export function plano(c){const g=c.getContext('2d'),E={sal:.2,golpe:0,baja:true,plano:'',corta(p){this.plano=p},calidad(){},mide(){c.width=innerWidth;c.height=innerHeight},es2D:true}
  E.cuadro=(t,dt,op={})=>{const w=c.width,h=c.height,B=Math.min(w,h)/7;E.golpe*=Math.exp(-dt*7);for(let x=-1;x<w/B+1;x++)for(let y=-1;y<h/B+1;y++){g.fillStyle=(x+y)&1?'#b4402a':'#ead6a6';g.fillRect(x*B,y*B,B+1,B+1)}g.fillStyle=`rgba(20,10,16,${.44-.34*E.sal})`;g.fillRect(0,0,w,h)
    const am=op.amplitud??1,K=Math.min(w*(op.solo?.62:.5),h*.42),cy=E.tapa&&w<h?(E.tapa+h-E.franja-100)/2:h*.40,mx=w/2+(w>h?(E.lado||(E.franja?0:w*.2)):0);const pies=(x0,giro,t0,c1)=>{for(const izq of[1,0]){const p=pieEn(t0+(izq?0:4)),x=(.098+(p.x-.098)*am)*(izq?-1:1),z=-p.z*am,s=K*.34*(1+p.alto*2),a=x*Math.cos(giro)-z*Math.sin(giro),b=x*Math.sin(giro)+z*Math.cos(giro);g.save();g.translate(x0+a*K,cy+b*K);g.rotate(giro);huella(g,6+p.alto*60,8+p.alto*80,s,!!izq,'rgba(10,5,8,.35)');huella(g,0,0,s,!!izq,c1);g.restore()}}
    if(op.solo)pies(mx,0,t,'#f4e7c6');else{pies(mx-K*.55,Math.PI/2,t,'#f4e7c6');pies(mx+K*.55,-Math.PI/2+(op.vuelta||0)*Math.PI*2,t+4,'#e2368a')}}
  E.mide();return E}
