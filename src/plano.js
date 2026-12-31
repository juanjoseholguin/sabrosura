// Versión 2D: los pies de la pareja vistos desde arriba, sobre la baldosa. Para equipos sin WebGL.
import {pieEn} from './mapa.js'
import {huella} from './riel.js'
export function plano(c){const g=c.getContext('2d'),E={sal:.2,golpe:0,baja:true,plano:'',corta(p){this.plano=p},calidad(){},viste(){},mide(){c.width=innerWidth;c.height=innerHeight},es2D:true}
  E.cuadro=(t,dt,op={})=>{const w=c.width,h=c.height,B=Math.min(w,h)/7;E.golpe*=Math.exp(-dt*7);for(let x=-1;x<w/B+1;x++)for(let y=-1;y<h/B+1;y++){g.fillStyle=(x+y)&1?'#b4402a':'#ead6a6';g.fillRect(x*B,y*B,B+1,B+1)}g.fillStyle=`rgba(20,10,16,${.44-.34*E.sal})`;g.fillRect(0,0,w,h)
    const am=op.amplitud??1,Z=E.zona||[w>h?w*.42:0,0,w,w>h?h:h*.55],zw=Z[2]-Z[0],zh=Z[3]-Z[1],K=Math.min(zw*(op.solo?.8:.52),zh*(op.solo?.9:.62)),cy=(Z[1]+Z[3])/2,mx=(Z[0]+Z[2])/2;const pies=(x0,giro,t0,c1)=>{for(const izq of[1,0]){const p=pieEn(t0+(izq?0:4)),x=(.098+(p.x-.098)*am)*(izq?-1:1),z=-p.z*am,s=K*.34*(1+p.alto*2),a=x*Math.cos(giro)-z*Math.sin(giro),b=x*Math.sin(giro)+z*Math.cos(giro);g.save();g.translate(x0+a*K,cy+b*K);g.rotate(giro);huella(g,6+p.alto*60,8+p.alto*80,s,!!izq,'rgba(10,5,8,.35)');huella(g,0,0,s,!!izq,c1);g.restore()}}
    if(op.solo)pies(mx,0,t,'#f4e7c6');else{pies(mx-K*.55,Math.PI/2,t,'#f4e7c6');pies(mx+K*.55,-Math.PI/2+(op.vuelta||0)*Math.PI*2,t+4,'#e2368a')}}
  E.mide();return E}
