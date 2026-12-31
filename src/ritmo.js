// Notas y jurado. Pie izquierdo: 1, 3, 6. Derecho: 2, 5, 7. Patadita: 4 y 8.
export const TUNING={
  eso:.055,      // segundos de margen para "¡Eso!"
  bien:.115,     // margen normal, a favor del jugador
  arranca:.38,   // sabrosura inicial (0 a 1)
  sube:{eso:.011,bien:.005,patada:.020}, baja:.030, // lo que mueve cada nota
  puntos:{eso:100,bien:60,patada:160},
  escalon:16,    // aciertos seguidos para subir el multiplicador
  tope:4,        // multiplicador máximo
  vuelta:8       // racha con la que la pareja empieza a sacar figuras
}
export const PIE={1:'i',2:'d',3:'i',4:'p',5:'d',6:'i',7:'d',8:'p'}
const PASOS=[1,2,3,5,6,7],TODO=[1,2,3,4,5,6,7,8]
export function notasDe(plan){const o=[];let ant='',k=0;plan.forEach((s,oc)=>{k=s===ant?k+1:0;ant=s;const c=s==='conteo'?[]:s==='intro'?(k?PASOS:[1,5]):s==='tema'?(k<4?PASOS:[...PASOS,8]):s==='tema2'?PASOS:s==='fin'?[1,4]:TODO;for(const n of c)o.push({b:oc*8+n-1,c:n,p:PIE[n],oc})});return o.sort((a,b)=>a.b-b.b)}
export class Jurado{
  constructor(notas,T,cb){this.n=notas;this.T=T;this.cb=cb;this.i=0;this.racha=0;this.mejor=0;this.puntos=0;this.sal=TUNING.arranca;this.cu={eso:0,bien:0,fue:0,patada:0,patadas:0};this.err=[];this.v=Math.min(TUNING.bien,T*.36);this.e=Math.min(TUNING.eso,T*.2)}
  get mult(){return Math.min(TUNING.tope,1+Math.floor(this.racha/TUNING.escalon))}
  falla(n,m){this.racha=0;this.cu.fue++;this.sal=Math.max(0,this.sal-TUNING.baja);n.r='fue';this.cb('fue',n,m)}
  avanza(t){while(this.i<this.n.length){const n=this.n[this.i];if(n.r){this.i++;continue}if(t>n.b*this.T+this.v){if(n.p==='p')this.cu.patadas++;this.falla(n,n.p==='p'?`Te faltó el ${n.c}`:'Se fue');this.i++}else break}}
  toca(p,t){let m=null,d=9;for(let k=this.i;k<this.n.length;k++){const n=this.n[k],x=t-n.b*this.T;if(x<-this.v)break;if(!n.r&&Math.abs(x)<=this.v&&Math.abs(x)<d){d=Math.abs(x);m=n}}
    if(!m){const s=this.n.find((n,k)=>k>=this.i&&!n.r);this.cb('nada',null,s&&s.b*this.T-t<this.T*.8?'Vas antes':'');return}
    const x=t-m.b*this.T;this.err.push(x);if(m.p==='p')this.cu.patadas++
    if(p!==m.p&&p!=='x'){this.falla(m,m.p==='p'?'Ahí iba la patadita':m.p==='i'?'Ese era el izquierdo':'Ese era el derecho');return}
    const r=d<=this.e?'eso':'bien',pat=m.p==='p';m.r=r;this.racha++;this.mejor=Math.max(this.mejor,this.racha);this.cu[r]++;if(pat)this.cu.patada++
    this.puntos+=Math.round((pat&&r==='eso'?TUNING.puntos.patada:TUNING.puntos[r])*this.mult);this.sal=Math.min(1,this.sal+(pat?TUNING.sube.patada:TUNING.sube[r]));this.cb(r,m,r==='eso'?(pat?'¡Sabor!':'¡Eso!'):x<0?'Bien, un pelo antes':'Bien, un pelo tarde')}
}
