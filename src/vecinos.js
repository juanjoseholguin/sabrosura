// Los vecinos: el mismo esqueleto de la pareja, con pasos sencillos propios
import * as THREE from 'three'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
import {Cuerpo,eje} from './cuerpo.js'
import {sm} from './baile.js'
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),W=Math.PI*2
export class Vecino{
  constructor(gltf,i,lugar){const r=clone(gltf.scene);r.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=true;const n=o.material.name;if(/Pelo|Ceja/.test(n)){o.material.alphaTest=.35;o.material.transparent=false;o.material.depthWrite=true;o.material.side=2;o.material.color.setHex(/Pelo/.test(n)?0x8a7568:0x3a2a20);if(/Ceja/.test(n))o.castShadow=false}if(/Ropa|Sombrero/.test(n))o.material.side=2;if(/Sombrero/.test(n))o.material.color.setHex(0xffe9c0);if(/Ojo/.test(n)){o.material.alphaTest=.5;o.material.transparent=false;o.material.depthWrite=true};o.material.roughness=/Ojo/.test(n)?.15:/Piel/.test(n)?.55:.85;o.material.metalness=0;if(/Ropa/.test(n)){o.material=o.material.clone();if(i>7){o.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 tz=texture2D(map,vMapUv);diffuseColor*=vec4(tz.gbr,tz.a);')};o.material.customProgramCacheKey=()=>'tinta'}o.material.color.setHex(0xf4eee6)}}})
    this.c=new Cuerpo(r,false,/Zapato/);this.i=i;this.lugar=lugar;this.lado=lugar[0]<0?-1:1;this.g=this.c.g;this.x=this.lado*(8.5+i*.35);this.g.position.set(this.x,0,lugar[1]);this.dentro=false;this.g.visible=false;this.andado=0;this.modo=i%3;this.am=.55+.12*(i%4)}
  llega(si){this.dentro=si;if(si)this.g.visible=true}
  paso(t,dt){const m=this.dentro?this.lugar[0]:this.lado*10,d=m-this.x;const c=this.c
    if(Math.abs(d)>.02){const v=Math.sign(d)*Math.min(1.5,Math.abs(d)/Math.max(dt,.001));this.x+=v*dt;this.andado+=Math.abs(v*dt);this.g.position.x=this.x;const r=Math.sign(d)*Math.PI/2;this.g.rotation.y+=(r-this.g.rotation.y)*Math.min(1,dt*9);this.camina();return}
    if(!this.dentro){this.g.visible=false;return}
    const f=Math.atan2(-this.g.position.x,.6-this.g.position.z);this.g.rotation.y+=(f-this.g.rotation.y)*Math.min(1,dt*5);this.baila(t)}
  base(pe,alto,gy,l,r,qh,inc=2){const c=this.c;c.tronco(V(pe*.045,c.H.pelvis.y-alto,c.H.pelvis.z),eje(0,1,0,gy).multiply(eje(0,0,1,-pe*5)).multiply(eje(1,0,0,inc)),eje(0,0,1,pe*2),eje(0,1,0,-gy*.7).multiply(eje(0,0,1,pe*2.5)),eje(0,1,0,-gy*.5),eje(1,0,0,2),qh);c.pie('l',l[0],l[1],l[2],9,l[3]);c.pie('r',r[0],r[1],r[2],-9,r[3])}
  camina(){const S=.62,u=this.andado/(2*S),p=k=>{const x=((u+k)%1+1)%1;return x<.6?[S*(.5-x/.6)*1.2,0,x>.42?(x-.42)*110:0]:[S*1.2*(-.5+sm(0,1,(x-.6)/.4)),.09*Math.sin(Math.PI*(x-.6)/.4),20*(1-(x-.6)/.4)-10]},a=p(0),b=p(.5),s=Math.sin(W*u)
    this.base(0,.035,a[0]*14,[.09,a[0],a[1],a[2]],[-.09,b[0],b[1],b[2]],eje(0,1,0,0),4);for(const k of[1,-1])this.c.brazo(k>0?'l':'r',V(.25*k,.92,.10+.24*(k>0?b[0]:a[0])),V(-.05*k,-.75,.6),V(-1*k,0,0),V(.4*k,-.2,-1),18);this.c.escribe()}
  baila(t){t+=(this.i%2)*4;const A=this.am,h=t/2,q=Math.floor(h),f=h-q,izq=q%2===0,pe=(izq?1:-1)*(-1+2*sm(.1,.75,f)),toca=Math.sin(Math.PI*sm(.1,.8,f)),l=[.12,0,izq?0:.05*toca*A,izq?0:16*toca],r=[-.12,0,izq?.05*toca*A:0,izq?16*toca:0],reb=.03+.014*Math.cos(W*t/2)
    this.base(pe*A,reb,pe*-6*A,l,r,eje(0,1,0,pe*4).multiply(eje(1,0,0,3+3*Math.cos(W*t/2)*A)))
    if(this.modo===0){const c=.055+.12*Math.abs(Math.sin(W*(t-2)/4))**.8;for(const k of[1,-1])this.c.brazo(k>0?'l':'r',V(c*k,1.23+.02*Math.cos(W*t/2),.33),V(-.12*k,.75,.55),V(-k,0,.05),V(.75*k,-1,-.2),6)}
    else{const z=Math.sin(W*t/4),alza=this.modo===2?.24+.05*Math.cos(W*t/2):0;for(const k of[1,-1]){const u=k>0?alza:0;this.c.brazo(k>0?'l':'r',V(.29*k,1.08+u*1.6+.03*Math.cos(W*t/2+k),.25+.10*z*k*A),V(-.22*k,.35+u*1.6,.9),V(-.9*k,-.25,.05),V(.75*k,-1,-.6),26)}}
    this.c.escribe()}
}
