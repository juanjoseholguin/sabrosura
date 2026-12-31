// Esqueleto en espacio del personaje. D[n] = giro del hueso respecto a su reposo.
import * as THREE from 'three'
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), Q=()=>new THREE.Quaternion()
export const eje=(x,y,z,g)=>Q().setFromAxisAngle(V(x,y,z).normalize(),g*Math.PI/180)
const marco=(a,b)=>{const c=V().crossVectors(a,b).normalize(),d=V().crossVectors(c,a).normalize();return new THREE.Matrix4().makeBasis(a,d,c)}
const entre=(a1,b1,a0,b0)=>Q().setFromRotationMatrix(marco(a1,b1).multiply(marco(a0,b0).transpose()))
const torsion=(q,e)=>{let t=2*Math.atan2(q.x*e.x+q.y*e.y+q.z*e.z,q.w);return ((t+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI}
export class Cuerpo{
  constructor(raiz,mujer,zapato=/shoes03/){
    this.raiz=raiz;this.mujer=mujer;this.g=new THREE.Group();this.g.add(raiz);raiz.updateMatrixWorld(true)
    this.B={};this.H={};this.R={};this.orden=[];this.padre={};this.D={};this.P={}
    raiz.traverse(o=>{if(o.isBone){this.B[o.name]=o;this.orden.push(o.name);this.H[o.name]=o.getWorldPosition(V());this.R[o.name]=o.getWorldQuaternion(Q());this.padre[o.name]=o.parent.isBone?o.parent.name:null}})
    this.orden.forEach(n=>{this.D[n]=Q();this.P[n]=this.H[n].clone()})
    let y=9;raiz.traverse(o=>{if(o.isMesh&&(mujer?/^SuelaD/.test(o.name)||/^SuelaD/.test(o.parent.name):zapato.test(o.name)||zapato.test(o.parent.name))){o.geometry.computeBoundingBox();y=Math.min(y,o.geometry.boundingBox.min.y)}})
    this.suela=y;this.tacon=mujer?34:0
    this.qPadre=this.B.pelvis.parent.getWorldQuaternion(Q()).invert();this.mPadre=this.B.pelvis.parent.matrixWorld.clone().invert()
    this.largo=n=>this.H[n[0]].distanceTo(this.H[n[1]])
  }
  dir(a,b){return V().subVectors(this.H[b],this.H[a]).normalize()}
  // posicion de un hueso segun su padre
  coloca(n){const p=this.padre[n];if(!p||n==='pelvis')return this.P[n];return this.P[n].copy(this.H[n]).sub(this.H[p]).applyQuaternion(this.D[p]).add(this.P[p])}
  sigue(n,q){this.coloca(n);this.D[n].copy(this.D[this.padre[n]]);if(q)this.D[n].premultiply(q);return this}
  tronco(pos,Qp,q1,q2,q3,qc,qh){
    this.P.pelvis.copy(pos);this.D.pelvis.copy(Qp);this.sigue('spine_01',q1);this.sigue('spine_02',q2);this.sigue('spine_03',q3);this.sigue('neck_01',qc);this.coloca('head');this.D.head.copy(qh)
    for(const s of'lr')this.sigue('clavicle_'+s)
  }
  dosHuesos(a,b,c,meta,polo,adelante){
    this.coloca(a);const h=this.P[a],L1=this.H[a].distanceTo(this.H[b]),L2=this.H[b].distanceTo(this.H[c]);const v=V().subVectors(meta,h),L=v.length(),d=Math.min(L,(L1+L2)*.998),u=v.clone().normalize()
    const x=(L1*L1-L2*L2+d*d)/(2*d),y=Math.sqrt(Math.max(L1*L1-x*x,0)),p=polo.clone();p.addScaledVector(u,-p.dot(u)).normalize()
    const k=h.clone().addScaledVector(u,x).addScaledVector(p,y),f=h.clone().addScaledVector(u,d),d1=k.clone().sub(h).normalize(),d2=f.clone().sub(k).normalize()
    this.D[a].copy(entre(d1,p,this.dir(a,b),adelante));this.D[b].copy(entre(d2,p,this.dir(b,c),adelante));this.P[b].copy(k);this.P[c].copy(f);return L-d
  }
  // pie: metatarso en (x,z), altura, rumbo en grados e inclinacion del talon
  pie(s,x,z,alto,rumbo,inc){
    const q=eje(0,1,0,rumbo),fo=this.H['foot_'+s],ba=this.H['ball_'+s];inc=this.tacon+inc;const qi=q.clone().multiply(eje(1,0,0,inc))
    const t=V(x,ba.y-this.suela+alto+(this.mujer?.004:0),z).add(fo.clone().sub(ba).applyQuaternion(qi)),k=s==='l'?1:-1
    const e=this.dosHuesos('thigh_'+s,'calf_'+s,'foot_'+s,t,V(.14*k,0,1).applyQuaternion(q),V(0,0,1))
    this.D['foot_'+s].copy(qi);this.D['ball_'+s].copy(q.clone().slerp(qi,.45*Math.min(1,Math.max(0,alto/.05))));this.coloca('ball_'+s);return e
  }
  // palma en un punto, dedos hacia d, palma mirando a n
  brazo(s,palma,d,n,polo,curva=10,pulgar=0){
    const k=s==='l'?1:-1,H='hand_'+s,U='upperarm_'+s,F='lowerarm_'+s,d0=this.dir(H,'middle_01_'+s),w0=this.dir('pinky_01_'+s,'index_01_'+s),n0=V().crossVectors(d0,w0).multiplyScalar(k).normalize()
    d=d.clone().normalize();n=n.clone().addScaledVector(d,-n.dot(d)).normalize();const q=entre(d,n,d0,n0),t=palma.clone().addScaledVector(d,-.085).addScaledVector(n,-.02)
    const e=this.dosHuesos(U,F,H,t,polo,V(0,0,-1));this.D[H].copy(q)
    const f0=this.dir(F,H),u0=this.dir(U,F),al=u0.angleTo(u0.clone().applyQuaternion(this.D['clavicle_'+s].clone().invert().multiply(this.D[U])))*57.3,fu=1-Math.min(1,Math.max(0,(al-95)/45)),rel=this.D[F].clone().invert().multiply(q),g=this.sin(s+'g',torsion(rel,f0)),hb=this.sin(s+'h',torsion(this.D['clavicle_'+s].clone().invert().multiply(this.D[U]),u0))
    for(const[m,x]of[[.5,'lowerarm_t1_'],[.92,'lowerarm_t2_']]){if(!this.H[x+s])continue;this.coloca(x+s);this.D[x+s].copy(this.D[F]).multiply(Q().setFromAxisAngle(f0,g*m))}
    for(const[m,x]of[[-.85,'upperarm_t0_'],[-.42,'upperarm_t1_']]){if(!this.H[x+s])continue;this.coloca(x+s);this.D[x+s].copy(this.D[U]).multiply(Q().setFromAxisAngle(u0,hb*m*fu))}
    ;['index','middle','ring','pinky'].forEach((f,i)=>{for(let j=1;j<4;j++){const b=`${f}_0${j}_${s}`,c=(Array.isArray(curva)?curva[i]:curva+i*3)*(j<3?1:.6);this.coloca(b);this.D[b].copy(this.D[this.padre[b]]).multiply(Q().setFromAxisAngle(w0,-k*c*Math.PI/180))}})
    for(let j=1;j<4;j++)this.sigue(`thumb_0${j}_${s}`,j>1&&pulgar?Q().setFromAxisAngle(d.clone().multiplyScalar(k),pulgar*Math.PI/180):null)
    this.ult=this.ult||{};this.ult[s]={falta:e,pronacion:g*57.3,doblez:rel.angleTo(Q().setFromAxisAngle(f0,g))*57.3};return e
  }
  // la torsión no da saltos de una vuelta entera
  sin(k,v){const l=(this.tw??={})[k];if(l!==undefined){while(v-l>Math.PI)v-=2*Math.PI;while(l-v>Math.PI)v+=2*Math.PI;if(Math.abs(v)>4.4)v-=Math.sign(v)*2*Math.PI}return this.tw[k]=v}
  escribe(){
    const W={};for(const n of this.orden){const b=this.B[n],p=this.padre[n];W[n]=this.D[n].clone().multiply(this.R[n]);if(n==='pelvis'){b.quaternion.copy(p?W[p].clone().invert():this.qPadre).multiply(W[n]);b.position.copy(this.P.pelvis).applyMatrix4(this.mPadre)}else if(p&&n!=='Root')b.quaternion.copy(W[p]).invert().multiply(W[n])}
  }
}
