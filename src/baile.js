// La pareja: figuras, cadera, torso, brazos y manos sobre los pasos
import * as THREE from 'three'
import {Cuerpo,eje} from './cuerpo.js'
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z)
import {sm,mod,pisada,PASO} from './pasos.js'
export {sm}
// figuras: nombre que se canta y cuántos ochos dura
import {FIG} from './pasos.js'
export {FIG}
// peso: +1 todo en la izquierda
const PESO=[[1,.25],[2,-.8],[3,.75],[4,1],[5,-.25],[6,.8],[7,-.75],[8,-1]]
const curva=(K,t)=>{t=mod(t-1,8)+1;let i=Math.floor(t)-1;const a=K[i],b=K[(i+1)%8];return a[1]+(b[1]-a[1])*sm(.35,1,t-a[0])}
const giraY=(v,g)=>v.applyAxisAngle(V(0,1,0),g),R=Math.PI/180,SEP=.315,mez=(a,b,u)=>a+(b-a)*u
const QUIETA={ab:0,orb:0,gE:0,gL:0,aE:0,aL:0,dx:0,alz:0,pE:'basico',pL:'basico'}
export class Pareja{
  constructor(ella,el){this.ella=new Cuerpo(ella,true);this.el=new Cuerpo(el,false);this.grupo=new THREE.Group();this.grupo.add(this.ella.g,this.el.g);this.figs={}}
  // pone una figura desde el ocho k
  pon(k,f){const d=FIG[f][1];for(let i=0;i<d;i++)this.figs[k+i]=[f,i,d]}
  libre(k){return!this.figs[k]}
  estado(t){
    const k=Math.floor((t-1)/8),q=this.figs[k];if(!q||this.solo)return QUIETA;const u=((t-1)/8-k+q[1])/q[2],o={...QUIETA}
    if(q[0]==='vuelta'||q[0]==='doble'){const d=q[0]==='doble';o.gE=sm(.05,d?.90:.84,u)*Math.PI*(d?4:2);o.aE=sm(0,.17,u)*(1-sm(.84,1,u));if(u>.06&&u<.86)o.pE='giro'}
    else if(q[0]==='el'){o.gL=-sm(.06,.84,u)*Math.PI*2;o.aL=sm(0,.17,u)*(1-sm(.84,1,u));if(u>.06&&u<.86)o.pL='giro'}
    else if(q[0]==='rueda'){const e=u<.1?u*u*5:u>.9?1-(1-u)**2*5-.1+.0:.05+(u-.1);o.orb=Math.PI*2*Math.min(1,Math.max(0,u<.1?e/.9:u>.9?1-(1-u)**2*5/.9:(u-.05)/.9))}
    else if(q[0]==='lado'){o.dx=.21*Math.sin(Math.PI*2*u)*sm(0,.14,u)*(1-sm(.86,1,u));o.pE=o.pL='lado'}
    else if(q[0]==='suelta'){o.ab=sm(0,.16,u)*(1-sm(.85,1,u));if(u>.11&&u<.86)o.pE=o.pL='cruce'}
    else if(q[0]==='final'){o.ab=sm(0,.25,u);o.alz=sm(.15,.5,u)}
    return o}
  // sitio de cada uno en el piso, sin contar el giro sobre su eje
  marco(mu,t){const e=this.estado(t);if(this.solo)return{x:0,z:-.02,g:0};const m=mu?1:-1,x=m*(SEP+.055*e.ab),z=-.02,c=Math.cos(e.orb),s=Math.sin(e.orb);return{x:x*c+z*s+e.dx,z:-x*s+z*c,g:m*mez(-52,-15,e.ab)*R+e.orb}}
  // t: conteo continuo. op.solo: solo el, de espaldas (modo Aprende)
  pose(t,dt=0,op={}){
    this.solo=!!op.solo;const am=op.amplitud??1,e=this.e=this.estado(t),w=Math.PI*2,re=.014*Math.sin(w*t/2+.6)
    this.grupo.position.x=e.dx;this.grupo.rotation.y=e.orb;const sep=SEP+.055*e.ab
    this.ella.g.position.set(this.solo?0:sep,0,-.02);this.ella.g.rotation.y=this.solo?0:mez(-52,-15,e.ab)*R+e.gE;this.el.g.position.set(this.solo?0:-sep,0,-.02);this.el.g.rotation.y=this.solo?0:mez(52,15,e.ab)*R+e.gL
    // manos unidas: descansan a la altura del pecho, suben en las vueltas y bajan al abrirse
    const J=V(.012*Math.sin(w*t/8),1.10+re,.235).lerp(V(0,1.0+re,.20),e.ab).lerp(V(SEP-.135,1.80,.07),e.aE),Jl=J.clone().lerp(V(-.10,1.86,.10),e.aL),Je=J.clone().lerp(V(.09,1.13+re,.30),e.aL) // en la vuelta de él se sueltan
    if(!op.solo||!op.sigue)this.cuerpo(this.el,t,am,Jl,{hombre:true,e,solo:op.solo,patada:op.patada})
    if(!op.solo||op.sigue)this.cuerpo(this.ella,t+4,am,Je,{e,solo:op.solo,patada:op.patada})
  }
  cuerpo(c,t,am,J,o){
    const m=c.mujer,k=m?.94:1,w=Math.PI*2,pe=curva(PESO,t)*am,peT=curva(PESO,t-.16)*am,pa=o.patada??1,e=o.e,ab=e.ab,arr=m?e.aE:e.aL,otro=m?e.aL:e.aE,dt=m?4:0
    // escala del paso: amplitud del bailarín y altura de la patadita
    const mide=(p,i)=>{const v=[...p];v[1]=(.098+(p[1]-.098)*am)*(m?.86:1);v[2]*=am*k*(i>2?.35+.65*pa:1);if(i>2){v[3]*=.3+.7*pa;v[5]*=.3+.7*pa}return v}
    const que=x=>PASO[this.estado(x-dt)[m?'pE':'pL']],mar=x=>this.marco(m,x-dt),l=pisada(t,1,que,mar,mide),r=pisada(t,-1,que,mar,mide)
    // cadera: cae sobre la pierna de apoyo, cuenta con el piso y no flota
    const reb=.011*Math.cos(w*t)*am,abre=Math.hypot(l.x-r.x,l.z-r.z),alto=c.H.pelvis.y+(m?Math.sin(34*R)*.125-.050:-.048)+reb-.012*Math.abs(l.z-r.z)-.10*Math.max(0,abre-.36),zc=.42*(l.z*(l.alto<.03?1:.2)+r.z*(r.alto<.03?1:.2))/2,xc=.30*((l.x+r.x)/2)
    const pel=V(pe*(m?.062:.050)+xc,alto,c.H.pelvis.z+zc-.012),lad=pe*(m?9.5:6.5),gy=Math.max(-24,Math.min(24,(l.z-r.z)*-46*(m?1.15:.9))),hom=ab*5*Math.sin(w*t)*am
    const Qp=eje(0,1,0,gy).multiply(eje(0,0,1,-lad)).multiply(eje(1,0,0,m?5:4))
    const cy=-gy*.62,cl=peT*(m?6:4.2),q=(a,b,x)=>eje(0,1,0,a).multiply(eje(0,0,1,b)).multiply(eje(1,0,0,x))
    // la cabeza queda estable y mira a la pareja (o al frente en Aprende y cuando se abren)
    const mira=o.solo?0:(m?16:-16)*-1*(1-arr)*(1-.55*ab),qh=eje(0,1,0,mira+gy*.10).multiply(eje(0,0,1,-peT*2.2)).multiply(eje(1,0,0,m?-3:arr*-8+2))
    c.tronco(pel,Qp,q(cy*.5,cl*.7,-2),q(cy*.6+hom*.5,cl,-3),q(cy*.5+hom*.5,cl*.8,-3),q(-cy*.25-hom*.6,-cl*.4,2),qh)
    const ik={l:c.pie('l',l.x,l.z,l.alto,(m?9:13)+l.g,l.talon*am),r:c.pie('r',r.x,r.z,r.alto,(m?-9:-13)+r.g,r.talon*am)};c.pasos={l,r,e:ik}
    // brazos: el que agarra y el libre, con retraso hombro, codo, muñeca
    const inv=-c.g.rotation.y,loc=p=>giraY(p.clone().sub(c.g.position),inv),dir=(x,y,z)=>giraY(V(x,y,z),inv)
    const on=(f,a)=>Math.sin(w*(t/f)+a)*am,z3=(a,b,u)=>V(...a).lerp(V(...b),u)
    if(o.solo){for(const s of'lr'){const z=s==='l'?1:-1,b=on(4,s==='l'?0:Math.PI);c.brazo(s,V(.27*z,1.10+.03*on(2,z),.23+.09*b),V(-.25*z,.25,1),V(-.9*z,-.35,0),V(.8*z,-.7,-.7),24)}return c.escribe()}
    const a=arr,S=m?1:-1,li=m?'l':'r'
    // brazo libre: al pecho, abierto al lado o arriba en el remate
    const libre=(p,d,n)=>{const u=ab*(1-e.alz),v=ab*e.alz,oy=.05*on(4,.9),P=V(...p).lerp(V(S*(.56+oy*.6),1.27+oy+.05*on(2,.3),.16),u).lerp(V(S*.36,m?1.74:1.86,.12),v),D=V(...d).lerp(V(S*.80,.30+.18*on(2,-.8),.42),u).lerp(V(S*.22,1,.05),v),N=V(...n).lerp(V(S*.25,-.85,.35),u).lerp(V(-S*.55,.0,.80),v);return[P,D,N]}
    if(o.hombre){
      // en su vuelta la mano va con el cuerpo; en la de ella, sube y guía
      const d=dir(.92,.05+.75*otro-.30*ab,.30-.2*otro).lerp(V(.05,1,.05),a),n=dir(-.05,1-.8*otro,.10-.4*otro).lerp(V(-.35,.05,.92),a)
      c.brazo('l',loc(J.clone().add(V(-.018,-.012,.0))),d,n,V(.45+.5*a,-1+.9*a,-.35),[16,18,22,26],0)
      c.brazo('r',...libre([-.40-.05*on(4,.4),1.12+.06*on(2,.2)+.10*Math.max(a,otro),.24+.05*on(4,1.4)],[-.28,.42+.14*on(2,-.7),.85],[.30,-.85,.30]),V(-.75,-.85,-.45),13)
    }else{
      // al girar, la mano va con el cuerpo y resbala en la de él
      const d=dir(-.92,-.10+.30*otro,.30+.5*otro).lerp(V(.08,1,.06),a),n=dir(-.08,-1,.12).lerp(V(.42,-.05,.90),a)
      c.brazo('r',loc(J.clone().add(V(.030,.020,.004))),d,n,V(-.55-.4*a,-1+.95*a,-.2),[20,24,24,20],0)
      const sube=.10*on(8,.6);c.brazo('l',...libre([.50-.14*a+.05*on(4,.9),1.27+sube+.09*on(2,.1)-.10*a,.12+.10*a+.09*(1-.6*a)*on(4,1.8)],[.62-.4*a,.42+.24*on(2,-.8),.58],[.15,-.80,.50]),V(.7+.5*a,-.8+.6*a,-.6),[4,9,14,18])
    }
    c.escribe()
  }
}
